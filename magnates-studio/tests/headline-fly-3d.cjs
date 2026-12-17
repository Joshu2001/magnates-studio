const assert=require('node:assert/strict');
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../public');
const THREE=require(path.join(root,'vendor/three-r128/three.min.js'));
function context(){return {clearRect(){},fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},save(){},restore(){},drawImage(){},createPattern(){return {};},createRadialGradient(){return {addColorStop(){}};},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){},measureText(t){return {width:String(t).length*50};}};}
const fakeCanvas=()=>({width:0,height:0,getContext:context,style:{}});
global.document={createElement:fakeCanvas};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=400;this.naturalHeight=436;}};
class Renderer {
 constructor(){this.domElement=fakeCanvas();this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8};}
 setPixelRatio(){}setSize(w,h){this.domElement.width=w;this.domElement.height=h;}setClearColor(){}
 render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);}
 dispose(){}forceContextLoss(){}
}
global.window={THREE:Object.assign({},THREE,{WebGLRenderer:Renderer})};
vm.runInThisContext(fs.readFileSync(path.join(root,'js/headline-fly-3d-engine.js'),'utf8'));
const data={headline5:'The $40B Accounting Black Hole Exposed',highlight5:'$40B Accounting Black Hole',source5:'THE WALL STREET INVESTIGATOR',paperCurvature:32,paperCurl:28,paperFlutter:15,visible5:true};
const api=window.FlyingPaper3D,s=api.build(1280,720);
assert.equal(s.cards.length,5);
api.step(s,0,data,3);
const cameraStart=s.camera.position.clone();
const z=s.cards.map(c=>c.mesh.position.z), pos=s.cards[4].geom.attributes.position.array.slice();
assert.ok(new Set(z).size>=4,'Independent depth');
api.step(s,2.4,data,3);
assert.ok(s.camera.position.distanceTo(cameraStart)>.5,'Camera travel');
assert.notDeepEqual(s.cards[4].geom.attributes.position.array,pos,'Animated mesh');
const geom=s.cards[4].geom.attributes.position;
assert.ok(geom.count>1000,'Subdivided mesh');
assert.ok(Math.max(...Array.from({length:geom.count},(_,i)=>geom.getZ(i)))-Math.min(...Array.from({length:geom.count},(_,i)=>geom.getZ(i)))>.1,'Actual curved Z');
const normal=s.cards[4].geom.attributes.normal.array;
assert.ok(normal.every(Number.isFinite),'Finite vertex normals');
const saved=s.cards[4].geom.attributes.position.array.slice(), camera=s.camera.position.clone();
api.step(s,1.0,data,3);api.step(s,2.4,data,3);
assert.deepEqual(s.cards[4].geom.attributes.position.array,saved,'Deterministic scrubbing');
assert.deepEqual(s.camera.position,camera);
const edit={...data,headline5:'Edited headline',paperCurvature:0,paperCurl:0,paperFlutter:0,visible2:false,z5:50,pitch5:15};
const oldSig=s.cards[4].signature;api.step(s,2.4,edit,3);
assert.notEqual(s.cards[4].signature,oldSig,'Editable texture');
assert.equal(s.cards[1].mesh.visible,false);
assert.ok(Math.abs(s.cards[4].mesh.position.z-1.25)<.2,'Depth control');
assert.ok(s.cards[4].geom.attributes.position.array.filter((_,i)=>i%3===2).every(x=>x===0),'Flat setting reaches zero');
api.step(s,2.4,data,3,{yaw:35,pitch:10,zoom:1.2});assert.ok(s.camera.position.x>2,'Real camera orbit');
assert.equal(api.drawClip(context(),{duration:3,fxScene:{entry:{contextualData:data,fx:{speed:1}}}},2.4,1280,720),true);
api.dispose(s);
console.log('PASS: geometry, positioning, editability, deterministic seeking, orbit and timeline draw path (renderer stub; not a GPU render).');

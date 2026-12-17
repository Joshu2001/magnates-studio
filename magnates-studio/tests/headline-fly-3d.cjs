const assert=require('node:assert/strict');
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../public');
const THREE=require(path.join(root,'vendor/three-r128/three.min.js'));
function context(){return {clearRect(){},fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},closePath(){},fill(){},save(){},restore(){},drawImage(){},createPattern(){return {};},createRadialGradient(){return {addColorStop(){}};},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){},measureText(t){return {width:String(t).length*50};}};}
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
const data={paperSimulation:'procedural',headline5:'The $40B Accounting Black Hole Exposed',highlight5:'$40B Accounting Black Hole',source5:'THE WALL STREET INVESTIGATOR',paperCurvature:32,paperCurl:28,paperFlutter:15,visible5:true};
const api=window.FlyingPaper3D,s=api.build(1280,720);
assert.equal(s.cards.length,6);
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
const cloth={...data,paperSimulation:'cloth'};
api.step(s,0,cloth,3);const clothStart=s.cards[4].geom.attributes.position.array.slice();
api.step(s,2.4,cloth,3);const clothEnd=s.cards[4].geom.attributes.position.array.slice();
assert.notDeepEqual(clothStart,clothEnd,'Cloth responds to forces');
assert.ok(clothEnd.every(Number.isFinite),'Cloth positions finite');
assert.ok(s.cards[4].cloth.edges.length>1000,'Structural, shear and bend constraints');
const sim=s.cards[4].cloth;
let maxStretch=0;
for(const [a,b,l,type] of sim.edges){if(type!==0)continue;const i=a*3,j=b*3,p=sim.q;maxStretch=Math.max(maxStretch,Math.abs(Math.hypot(p[i]-p[j],p[i+1]-p[j+1],p[i+2]-p[j+2])/l-1));}
assert.ok(maxStretch<.15,'Stretch bounded: '+maxStretch);
api.step(s,.5,cloth,3);api.step(s,2.4,cloth,3);
assert.deepEqual(s.cards[4].geom.attributes.position.array,clothEnd,'Cloth deterministic scrubbing');
api.step(s,2.4,{...cloth,clothWind:90},3);
assert.notDeepEqual(s.cards[4].geom.attributes.position.array,clothEnd,'Wind is editable');
api.step(s,2.4,data,3);assert.equal(s.cards[4].cloth,null,'Return to procedural mode');
console.log('PASS: cloth dynamics, constraints, deterministic rewind, physics controls and procedural fallback; max stretch '+maxStretch.toFixed(4));
api.step(s,2.4,{...data,paperKeyLight:0,curl5:0,wave5:0,flutter5:0,visible6:false},3);
assert.equal(s.key.intensity,0,'Editable key light');assert.equal(s.cards[5].mesh.visible,false,'Editable sixth sheet');
assert.ok(s.cards[4].geom.attributes.position.array.filter((_,i)=>i%3===2).every(x=>x===0),'Individual sheet deformation controls');
api.step(s,2.4,{...data,paperLightAngle:45,paperLightColor:'#a1b2c3',paperBeam:0},3);
assert.ok(s.key.position.x>0,'Editable light direction');
assert.equal(s.key.color.getHexString(),'a1b2c3','Editable light tint');
// Subject, material, timing and keyframe regressions.
const authored={...data,mainPaper:2,headline2:'Edited new focal newspaper',paperMaterial2:'magazine',motionKeys2:[{t:0,x:0,z:0,scale:1},{t:100,x:40,z:60,scale:1.2,ease:'linear'}]};
api.step(s,0,authored,6);assert.equal(s.mainPaper,2);assert.equal(s.markProgress[1],0);
assert.equal(s.cards[1].materialProps.name,'magazine');assert.equal(s.cards[1].mat.roughness,.52);
assert.ok(s.cards[1].mesh.position.x<1,'Promoted subject occupies central slot');
assert.equal(api.poseAt(authored,2,.5).x,20);assert.equal(api.poseAt(authored,2,1).z,60);
api.step(s,3.96,authored,6);const settled=s.cards[1].mesh.position.clone(),settledGeom=s.cards[1].geom.attributes.position.array.slice();assert.equal(s.markProgress[1],0);
api.step(s,4.8,authored,6);assert.ok(s.markProgress[1]>0&&s.markProgress[1]<1);assert.deepEqual(s.cards[1].mesh.position,settled);assert.deepEqual(s.cards[1].geom.attributes.position.array,settledGeom);
api.step(s,6,authored,6);assert.equal(s.markProgress[1],1);assert.deepEqual(s.cards[1].mesh.position,settled);
assert.equal(s.depthInfo[1].blur,0,'Focal subject is sharp');
assert.equal(api.subject({...authored,visible2:false}),1);
const drag=api.dragPatch(authored,2,{z:88},.5);assert.equal(drag.motionKeys2.find(k=>k.t===50).z,88);
assert.equal(api.dragPatch(data,5,{x:30},.5).x5,30);
assert.ok(api.gizmoPoints(s,2).every(p=>Number.isFinite(p.end.x)&&Number.isFinite(p.end.y)),'Projection of three axes');
const portrait=api.build(360,640);api.step(portrait,6,authored,6);assert.ok(portrait.camera.aspect<1);assert.ok(portrait.cards[1].geom.attributes.position.array.every(Number.isFinite));api.dispose(portrait);
assert.equal(Object.keys(api.paperPresets).length,6);assert.ok(new Set(Object.values(api.paperPresets).map(p=>p.roughness)).size>=5);
assert.equal(api.timing({paperSettle:90,paperHighlightStart:20,paperHighlightEnd:30},6).start,.9);
api.dispose(s);
console.log('PASS: geometry, positioning, editability, deterministic seeking, orbit and timeline draw path (renderer stub; not a GPU render).');

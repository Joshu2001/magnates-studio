const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../public'),THREE=require(path.join(root,'vendor/three-r128/three.min.js'));
const {createCanvas}=require('@napi-rs/canvas');
global.document={createElement:()=>createCanvas(1,1)};global.Image=class{constructor(){this.complete=false}};
class Renderer{constructor(){this.domElement=createCanvas(1,1);this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8}}setPixelRatio(){}setSize(){}setClearColor(){}render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld(true)}}
global.window={THREE:{...THREE,WebGLRenderer:Renderer}};
const source=fs.readFileSync(path.join(root,'js/tpl-contextual-inspector.js'),'utf8'),match=source.match(/'headline-fly': (\{\n[\s\S]*?\n    \})\n  \};/);assert.ok(match);
const data=vm.runInThisContext('('+match[1]+')');
vm.runInThisContext(fs.readFileSync(path.join(root,'js/headline-fly-3d-engine.js'),'utf8'));
const api=window.FlyingPaper3D,stage=api.build(640,360),duration=6,timing=api.timing(data,duration);
let prev,records=[];
for(const p of [0,.2,.4,.6,timing.settle,.70,timing.start,.8,.87,.94,1]){
 api.step(stage,p*duration,data,duration);
 const c=stage.cards[stage.mainPaper-1],matrix=c.mesh.matrixWorld.elements.slice(),pos=c.geom.attributes.position.array;
 const arr=[...matrix,...pos,...stage.camera.matrixWorld.elements];
 const delta=prev?Math.sqrt(arr.reduce((s,v,i)=>s+(v-prev[i])**2,0)/arr.length):null;
 records.push({second:+(p*duration).toFixed(3),normalized:p,highlight:stage.markProgress[stage.mainPaper-1],motionRMS:delta});prev=arr;
}
const settled=records.filter(r=>r.normalized>timing.settle);
assert.ok(settled.every(r=>r.motionRMS===0),'No hero or camera motion after settling');
assert.ok(records.filter(r=>r.normalized<=timing.start).every(r=>r.highlight===0),'No early highlight');
assert.equal(records.at(-1).highlight,1);
console.log(JSON.stringify({timing,records},null,2));

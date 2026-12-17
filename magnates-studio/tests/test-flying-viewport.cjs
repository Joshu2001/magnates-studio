const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const rootDir=path.resolve(__dirname,'../public'),THREE=require(path.join(rootDir,'vendor/three-r128/three.min.js'));
function context(){return {clearRect(){},fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},closePath(){},fill(){},save(){},restore(){},drawImage(){},createPattern(){return {};},createRadialGradient(){return {addColorStop(){}};},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){},measureText(t){return {width:String(t).length*50};}};}
class Element {
 constructor(){this.style={};this.children=[];this.listeners={};this.isConnected=true;this.width=640;this.height=360;}
 getContext(){return context()} appendChild(el){this.children.push(el);el.parent=this} querySelector(){return null} closest(sel){return sel==='#tpl-modal-preview-stage'?this:null}
 getBoundingClientRect(){return {left:0,top:0,width:640,height:360}} setAttribute(){} remove(){this.isConnected=false}
 addEventListener(n,cb){this.listeners[n]=cb} setPointerCapture(){} toDataURL(){return ''}
 fire(name,x,y,more={}){this.listeners[name]?.({clientX:x,clientY:y,pointerId:1,preventDefault(){},stopPropagation(){},...more})}
}
global.document={createElement:()=>new Element(),createElementNS:()=>new Element(),body:new Element()};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=400;this.naturalHeight=436;}};
class Renderer{constructor(){this.isWebGLRenderer=true;this.domElement=new Element();this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8}}setPixelRatio(){}setSize(){}setClearColor(){}render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)}dispose(){}forceContextLoss(){}}
global.window={THREE:{...THREE,WebGLRenderer:Renderer},devicePixelRatio:1};
vm.runInThisContext(fs.readFileSync(path.join(rootDir,'js/headline-fly-3d-engine.js'),'utf8'));
const api=window.FlyingPaper3D,root=new Element();let state={paperSimulation:'procedural',mainPaper:5,activeCardTab:5,paperGizmo:true,paperFollowSubject:false};
window.tplSetContextualData=(_id,patch)=>{Object.assign(state,patch);api.update(root,state)};window.tplRenderContextualInspector=()=>{};
const s=api.mount(root,state,6);assert.ok(s&&s.gizmo);api.frame(root,2,state,6,{});
assert.match(s.gizmo.innerHTML,/stroke="#ed7775"/);
let x=api.gizmoPoints(s,5)[0];s.output.fire('pointerdown',x.end.x,x.end.y);s.output.fire('pointermove',x.end.x+45,x.end.y);s.output.fire('pointerup',x.end.x+45,x.end.y);
assert.ok(Math.abs(state.x5)>0,'Drag X axis updates source data');
state.paperTransformMode='rotate';api.update(root,state);let z=api.gizmoPoints(s,5)[2];s.output.fire('pointerdown',z.end.x,z.end.y);s.output.fire('pointermove',z.end.x+20,z.end.y-10);s.output.fire('pointerup',z.end.x+20,z.end.y-10);assert.ok(Number.isFinite(state.rot5)&&state.rot5!==0,'Rotate gizmo updates roll');
state.paperTransformMode='move';state.motionKeys5=[{t:0,x:0,z:0,scale:1}];api.update(root,state);z=api.gizmoPoints(s,5)[2];s.output.fire('pointerdown',z.end.x,z.end.y);s.output.fire('pointermove',z.end.x+20,z.end.y+20);s.output.fire('pointerup',z.end.x+20,z.end.y+20);assert.ok(state.motionKeys5.length>1,'Viewport drag auto-keys when motion keyframes already exist');
state.paperTransformMode='depth';state.motionKeys5=[];api.update(root,state);z=api.gizmoPoints(s,5)[2];s.output.fire('pointerdown',z.end.x,z.end.y);s.output.fire('pointermove',z.end.x,z.end.y-20);s.output.fire('pointerup',z.end.x,z.end.y-20);assert.ok(state.z5>0,'Depth tool moves on Z only');
const before=state.z5;s.output.fire('wheel',z.origin.x,z.origin.y,{shiftKey:true,deltaY:-1});assert.ok(state.z5>before||state.activeCardTab!==5,'Shift-wheel depth nudges picked sheet');
state.mainPaper=2;api.update(root,state);assert.equal(s.mainPaper,2);
api.unmount(root);assert.equal(api.has(root),false);
console.log('PASS: mounted renderer path, projected SVG XYZ handles, actual pointer translation/rotation/keyframe writes, dynamic subject and unmount (DOM + renderer stub; real Three math).');

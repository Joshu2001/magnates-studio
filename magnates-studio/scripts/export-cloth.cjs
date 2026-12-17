const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'../public');
const {createCanvas,loadImage}=require('@napi-rs/canvas'),THREE=require(path.join(root,'vendor/three-r128/three.min.js'));
const loaded=new Map();
global.document={createElement:()=>{const c=createCanvas(1,1),ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx),pat=ctx.createPattern.bind(ctx);ctx.drawImage=(im,...args)=>draw(im.actual||im,...args);ctx.createPattern=(im,...args)=>pat(im.actual||im,...args);return c;}};
global.Image=class{set src(v){this.actual=loaded.get(v);this.complete=!!this.actual;this.naturalWidth=this.actual?.width||0;this.naturalHeight=this.actual?.height||0;}};
(async()=>{for(const v of ['/assets/broadsheet-wall/paper-fiber-cinematic.png',...['newsprint','archive','recycled','creased'].map(name=>'/assets/broadsheet-wall/scans/'+name+'.jpg'),'/assets/broadsheet-wall/photos/cinematic-city.webp',...Array.from({length:5},(_,i)=>'/assets/broadsheet-wall/photos/press-photo-'+(i+1)+'.webp')])loaded.set(v,await loadImage(path.join(root,v.replace(/^\//,''))));
class Renderer{constructor(){this.domElement=createCanvas(1,1);this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8}}setPixelRatio(){}setSize(){}setClearColor(){}render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld(true)}}
global.window={THREE:{...THREE,WebGLRenderer:Renderer}};
const source=fs.readFileSync(path.join(root,'js/tpl-contextual-inspector.js'),'utf8');
const match=source.match(/'headline-fly': (\{\n[\s\S]*?\n    \})\n  \};/);
if(!match)throw Error('Cannot locate headline-fly defaults');
window.demoData=vm.runInThisContext('('+match[1]+')');
vm.runInThisContext(fs.readFileSync(path.join(root,'js/headline-fly-3d-engine.js'),'utf8'));
const options=JSON.parse(process.argv[3]||'{}'),{_width=640,_height=360,_duration=6,_time=_duration,...patch}=options;
const data={...window.demoData,paperSimulation:'cloth',...patch},api=window.FlyingPaper3D,s=api.build(_width,_height);
api.step(s,_time,data,_duration);
const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true});
const bg=createCanvas(_width,_height);api.drawBackground(bg.getContext('2d'),data,_width,_height,_time);fs.writeFileSync(path.join(dir,'atmosphere.png'),bg.toBuffer('image/png'));
const payload={width:_width,height:_height,main:s.mainPaper,clock:s.clock,marks:s.markProgress,depthInfo:s.depthInfo,camera:s.camera.matrixWorld.toArray(),fov:s.camera.fov,light:{position:s.key.position.toArray(),color:s.key.color.toArray(),intensity:s.key.intensity,fill:s.ambient.intensity,rim:s.rim.intensity,radius:s.key.shadow.radius},cards:s.cards.map((c,i)=>{
fs.writeFileSync(path.join(dir,'tex'+i+'.png'),c.c.toBuffer('image/png'));fs.writeFileSync(path.join(dir,'bump'+i+'.png'),c.mat.bumpMap.image.toBuffer('image/png'));
return {thickness:c.edgeThickness,castShadow:c.mesh.castShadow,receiveShadow:c.mesh.receiveShadow,shadowStrength:c.shadowStrength.value,shadowSoftness:c.shadowSoft.value,lightGain:c.lightGain.value,roughness:c.mat.roughness,bumpScale:c.mat.bumpScale,reflectivity:c.materialProps.reflectivity,material:c.materialProps.name,surface:c.materialProps.surface.mode,scan:c.materialProps.surface.preset,selfShadow:c.selfShadow.value,visible:c.mesh.visible,position:c.mesh.position.toArray(),rotation:c.mesh.rotation.toArray(),vertices:Array.from(c.geom.attributes.position.array),uv:Array.from(c.geom.attributes.uv.array),indices:Array.from(c.geom.index.array),matrix:c.mesh.matrixWorld.toArray(),bounds:(()=>{let xs=[],ys=[];for(let j=0;j<c.geom.attributes.position.count;j++){const p=new THREE.Vector3().fromBufferAttribute(c.geom.attributes.position,j).applyMatrix4(c.mesh.matrixWorld).project(s.camera);xs.push((p.x+1)/2);ys.push((1-p.y)/2)}return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})()};
})};fs.writeFileSync(path.join(dir,'mesh.json'),JSON.stringify(payload));console.log(payload.cards.map(c=>c.bounds));

})().catch(e=>{console.error(e);process.exitCode=1});

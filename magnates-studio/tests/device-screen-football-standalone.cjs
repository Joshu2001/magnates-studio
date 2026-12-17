const fs=require('fs'),vm=require('vm'),assert=require('assert');let drawn=[];
class FakeImage{constructor(){this.naturalWidth=960;this.naturalHeight=540}set src(v){this._src=v}get src(){return this._src}}
const grad={addColorStop(){}};const ctx=new Proxy({canvas:{},globalAlpha:1,drawImage(i){drawn.push(i._src)},createLinearGradient(){return grad},createRadialGradient(){return grad}},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const s={window:{},Image:FakeImage,document:{createElement(){return {getContext(){return ctx}}}},AbortController,Map,WeakMap,Math,Number,Object,console};
vm.runInNewContext(fs.readFileSync(process.env.ENGINE_PATH || require('path').join(__dirname,'../public/js/device-screen-mockup-engine.js'),'utf8'),s);
const draw=(config)=>{drawn=[];s.window.DeviceScreenMockup.draw(ctx,960,540,config,1,6);return drawn};
let tv=draw({});assert(tv.some(x=>x?.endsWith('regaarder-santa-purple.webp')));assert(tv.some(x=>x?.endsWith('/tv.webp')));
for(const preset of ['finish','net']){let football=draw({footballStandalone:true,screenPreset:preset,screenUrl:''});assert(football.some(x=>x?.endsWith(`${preset}-ball-original.webp`)));assert(!football.some(x=>x?.endsWith('/tv.webp')))}
console.log('TV default image and both standalone football scenes render');

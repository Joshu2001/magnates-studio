const fs = require('fs'), vm = require('vm'), assert = require('assert');
const calls=[];
class FakeImage { constructor(){this.naturalWidth=100;this.naturalHeight=100;} set src(v){this._src=v} get src(){return this._src} }
const gradient={addColorStop(){}};
const ctx=new Proxy({canvas:{},globalAlpha:1,drawImage(...a){calls.push({url:a[0]._src,args:a.slice(1)})},translate(x,y){calls.push({translate:[x,y]})},createLinearGradient(){return gradient},createRadialGradient(){return gradient}}, {get(o,k){return k in o?o[k]:(()=>{})},set(o,k,v){o[k]=v;return true}});
const sandbox={window:{},Image:FakeImage,document:{createElement(){return {getContext(){return ctx}}}},AbortController,Map,WeakMap,Math,Number,Object,console};
vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../public/js/device-screen-mockup-engine.js'),'utf8'),sandbox);
const engine=sandbox.window.DeviceScreenMockup;
for(const preset of ['finish','net']){
 calls.length=0;engine.draw(ctx,960,540,{screenPreset:preset,move:'push'},1,6);
 const urls=calls.filter(x=>x.url).map(x=>x.url);
 for(const key of ['background','player','goalkeeper'])assert(urls.some(x=>x.includes(`${preset}-${key}.webp`)),`${preset} ${key}`);
 assert(urls.some(x=>x.endsWith('ball.webp')));if(preset==='net')assert(urls.some(x=>x.endsWith('net.webp')));
 const position=()=>{calls.length=0;engine.draw(ctx,960,540,{screenPreset:preset,move:'push'},0,6);let a=calls.findIndex(x=>x.url?.endsWith('ball.webp'));return calls.slice(0,a).filter(x=>x.translate).at(-1).translate};
 const start=position();calls.length=0;engine.draw(ctx,960,540,{screenPreset:preset,move:'push'},6,6);let a=calls.findIndex(x=>x.url?.endsWith('ball.webp'));const end=calls.slice(0,a).filter(x=>x.translate).at(-1).translate;assert.notDeepEqual(start,end);
 calls.length=0;engine.draw(ctx,960,540,{screenPreset:preset,move:'push',footballLayers:{[preset]:{ball:{hidden:true}}}},2,6);assert(!calls.some(x=>x.url?.endsWith('ball.webp')));
}
console.log('Football scene layer, movement, visibility and shared canvas rendering checks passed');

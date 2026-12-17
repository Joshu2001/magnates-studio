const fs = require('fs'), vm = require('vm'), assert = require('assert');
const calls=[];
class FakeImage { constructor(){this.naturalWidth=100;this.naturalHeight=100;} set src(v){this._src=v} get src(){return this._src} }
const gradient={addColorStop(){}};
const ctx=new Proxy({canvas:{},globalAlpha:1,drawImage(...a){calls.push({url:a[0]._src,args:a.slice(1)})},translate(x,y){calls.push({translate:[x,y]})},scale(x,y){calls.push({scale:[x,y]})},createLinearGradient(){return gradient},createRadialGradient(){return gradient}}, {get(o,k){return k in o?o[k]:(()=>{})},set(o,k,v){o[k]=v;return true}});
const sandbox={window:{},Image:FakeImage,document:{createElement(){return {getContext(){return ctx}}}},AbortController,Map,WeakMap,Math,Number,Object,console};
vm.runInNewContext(fs.readFileSync(process.env.ENGINE_PATH || require('path').join(__dirname, '../public/js/device-screen-mockup-engine.js'),'utf8'),sandbox);
const engine=sandbox.window.DeviceScreenMockup;
for(const preset of ['finish','net']){
 const draw=(time,patch={})=>{calls.length=0;engine.draw(ctx,960,540,{screenPreset:preset,move:'pull',...patch},time,6);return [...calls]};
 const layer=(events,part)=>{const i=events.findIndex(x=>x.url?.endsWith(`${preset}-${part}-original.webp`));assert(i>=0,`${preset} ${part}`);return events.slice(0,i).filter(x=>x.translate).at(-1).translate};
 const start=draw(0), action=draw(1), complete=draw(3.48), hold=draw(3.7), end=draw(6);
 assert(action.some(x=>x.url?.endsWith(`${preset}-background-v2.webp`)));
 assert(action.some(x=>x.url?.endsWith(`${preset}-goalkeeper-original.webp`)));
 assert.notDeepEqual(layer(start,'ball'),layer(action,'ball'),'ball moves during action');
 assert.deepEqual(layer(complete,'ball'),layer(hold,'ball'),'ball is settled during the hold');
 assert.deepEqual(start.filter(x=>x.scale)[1],complete.filter(x=>x.scale)[1],'camera waits until the action completes');
 assert.notDeepEqual(complete.filter(x=>x.scale)[1],end.filter(x=>x.scale)[1],'camera pulls back after the action');
 const still=draw(1,{footballLayers:{[preset]:{ball:{trajectory:'still'}}}});
 assert.deepEqual(layer(start,'ball'),layer(still,'ball'),'still setting disables selected object motion');
 const hidden=draw(1,{footballLayers:{[preset]:{ball:{hidden:true}}}});
 assert(!hidden.some(x=>x.url?.endsWith(`${preset}-ball-original.webp`)));
}
console.log('Football action completion, delayed camera pullback, selectable movement and layer visibility passed');

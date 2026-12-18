const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(process.env.SHELL_PATH || require('path').join(__dirname,'../public/js/regaarder-shell.js'),'utf8');
const code=source.slice(source.indexOf(' const hydrateGallery=()=>{'),source.indexOf(' function apply(){'));
function run(renderer, fallback){
 const skeleton={};let card=false, errorState=false, skeletons=true;
 const grid={dataset:{hydration:'pending'}, get children(){return card||skeletons||errorState?[1]:[]},querySelector(sel){if(sel==='.home-tpl-card')return card?{}:null;if(sel==='.rm-gallery-skeleton,.rm-library-load-error')return skeletons||errorState?{}:null;return null},removeAttribute(){},replaceChildren(){skeletons=false;errorState=true}};
 const doc={createElement(){return {setAttribute(){},addEventListener(){},append(){},textContent:''}}};
 const box={grid,window:{renderHomepageTemplates:renderer},console:{error(){}},document:doc,fallbackRender(){if(fallback){skeletons=false;card=true;grid.dataset.hydration="ready";return true}return false}};
 vm.runInNewContext(code+';this.hydrate=hydrateGallery;this.fail=showGalleryLoadError;',box);
 return {grid,hydrate:box.hydrate,fail:box.fail,hasCard:()=>card,hasError:()=>errorState};
}
let s=run(()=>{throw Error('renderer failed')},true);assert(s.hydrate());assert(s.hasCard());assert.equal(s.grid.dataset.hydration,'ready');
s=run(()=>{},false);assert.equal(s.hydrate(),false);s.fail();assert.equal(s.grid.dataset.hydration,'failed');assert(s.hasError());
console.log('Gallery placeholders trigger fallback or visible retry instead of reporting ready');

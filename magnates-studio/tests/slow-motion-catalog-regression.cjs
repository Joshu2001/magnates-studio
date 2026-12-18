const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=process.env.PUBLIC_DIR||path.join(__dirname,'../public');
const get=(env,name)=>fs.readFileSync(process.env[env]||path.join(root,name),'utf8');
const app=get('APP_PATH','js/app.js'),context=get('CONTEXT_PATH','js/tpl-contextual-inspector.js'),engine=get('ENGINE_PATH','js/device-screen-mockup-engine.js'),ui=get('REDESIGN_PATH','js/regaarder-redesign.js');
assert(app.includes("id:'slow-motion-action'"),'catalog entry');
assert((app.match(/'slow-motion-action'/g)||[]).length>=8,'render, preview, apply and playback registrations');
assert(context.includes("'slow-motion-action': Object.assign"),'template defaults');
assert((context.match(/tplId === 'slow-motion-action'/g)||[]).length>=2,'context inspector wiring');
const line=engine.split('\n').find(x=>x.includes("select('livingScene'"));assert(line.includes("data.slowMotionStandalone ? [['gunshot'")&&line.includes(": [['santa'"),'action and living photo choices are separated');
const start=ui.indexOf('    const isSectionActive = (el) => {'),end=ui.indexOf('\n    const dynEl =',start);assert(start>=0&&end>start);
const stagingPool={},body={};const box={stagingPool,document:{body}};vm.runInNewContext(ui.slice(start,end)+';this.active=isSectionActive;',box);
const control={style:{},parentElement:{style:{},hidden:true,parentElement:stagingPool}};assert.equal(box.active(control),false,'hidden ancestor must not be surfaced in redesigned inspector');control.parentElement.hidden=false;assert.equal(box.active(control),true);control.parentElement.style.display='none';assert.equal(box.active(control),false);
for(const name of ['action-preview.webp','action-alley.webp','action-detective.webp','action-steps.webp','action-pusher.webp','action-hoodie.webp']){const file=process.env.ASSET_DIR?path.join(process.env.ASSET_DIR,name):path.join(root,'assets/living-photo',name);assert(fs.statSync(file).size>1000,`${name} asset exists`)}
console.log('Template registrations, scenario isolation, hidden inspector fields, and action assets passed');

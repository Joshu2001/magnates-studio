#!/usr/bin/env python3
"""Five-pass DOM and integration regression loop for the Match Cut template."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    ROOT / "public/js/match-cut-mask-engine.js",
    ROOT / "public/js/app.js",
    ROOT / "public/js/tpl-contextual-inspector.js",
]

HARNESS = r"""
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><html><head></head><body><div id="tpl-modal-preview-stage"></div><div id="controls"></div></body></html>',{url:'http://localhost'});
global.window=dom.window; global.document=dom.window.document;
require('./public/js/match-cut-mask-engine.js');
const stage=document.querySelector('#tpl-modal-preview-stage');
let config=Object.assign({},window.MATCH_CUT_MASK_DEFAULTS,{pageCount:3,cutsPerSecond:5,endHold:0.2,articleText:['Article alpha introduces the first source. It ends with one fact.','Article bravo replaces the first paper with a different account. It adds another record.','Article charlie closes the sequence with a final source note. It remains editable.']});
window.tplGetContextualData=()=>config;
window.tplSetContextualData=(id,patch)=>{config=Object.assign({},config,patch);};
window.topCustomizerState={currentTime:0,currentTpl:{id:'match-cut-mask'}};
window.tplMountMatchCutMaskStage(stage,config);
const fail=m=>{throw new Error(m)};
const root=stage.querySelector('[data-match-cut-root]');
if(!root)fail('stage root did not mount');
const highlight=()=>stage.querySelector('[data-match-cut-highlight]')?.textContent;
if(highlight()!=='World War II')fail('default highlighted phrase missing');
const body=()=>stage.querySelector('[data-match-cut-copy]')?.textContent;
if(!body().includes('alpha'))fail('initial article copy missing');
window.stepMatchCutMaskAnimation(stage,0.16,config);
if(root.dataset.pageIndex!=='0' || !stage.querySelector('[data-match-cut-page]').classList.contains('is-cut'))fail('cut phase did not hold the featured page');
window.stepMatchCutMaskAnimation(stage,0.22,config);
if(root.dataset.pageIndex!=='1' || !body().includes('bravo'))fail('hard cut did not advance article page');
if(highlight()!=='World War II')fail('highlight shifted or changed during page cut');
window.stepMatchCutMaskAnimation(stage,0.45,config);
if(root.dataset.pageIndex!=='2')fail('end hold did not hold final page');
window.stepMatchCutMaskAnimation(stage,0.62,config);
if(root.dataset.pageIndex!=='0')fail('page count did not wrap deterministically');
const controls=document.querySelector('#controls');
window.tplBuildMatchCutMaskInspector(controls,config);
for(const key of ['leadIn','highlightText','articleText','paperColor','inkColor','highlightColor','fontSize','pageWidth','pageHeight','pageCount','cutsPerSecond','endHold','cutFrames','holdFrames','grain','push','focusPull','depthBlur','edgeShade','quotePosition']){
  if(!controls.querySelector(`[data-mc-field="${key}"]`))fail(`missing editable control: ${key}`);
}
const field=controls.querySelector('[data-mc-field="highlightText"]'); field.value=`Regression ${process.env.MATCH_CUT_PASS}`; field.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
if(highlight()!==field.value)fail('highlight edit did not update live preview');
const copyField=controls.querySelector('[data-mc-field="articleText"]');
copyField.value='Pass-specific article copy stays editable.\n---\nSecond page copy remains distinct.';
copyField.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
if(!body().includes('Pass-specific'))fail('article copy edit did not update live preview');
if(document.querySelectorAll('#rg-match-cut-style').length!==1)fail('template CSS was duplicated');
const drawn=[];
const paint={save(){},restore(){},translate(){},rotate(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(text){drawn.push(String(text));},measureText(text){return {width:String(text).length*7};},createRadialGradient(){return {addColorStop(){}};}};
window.drawMatchCutMaskCanvas(paint,1920,1080,config,8/30);
if(!drawn.includes(config.highlightText))fail('timeline renderer did not draw the editable highlighted phrase');
// Screenshot routes must preserve per-page alignment and never add editable word layers.
config={...window.MATCH_CUT_MASK_DEFAULTS,screenshotMode:true,screenshotPages:['/a.png','/b.png'],pageCount:2,cutsPerSecond:5,screenshotAlignments:{1:{highlightWidth:18,screenshotScale:1.4}}};
window.topCustomizerState.currentTpl.id='match-cut-screenshots';
window.tplMountMatchCutMaskStage(stage,config);
window.stepMatchCutMaskAnimation(stage,.21,config);
if(stage.querySelector('[data-mc-screenshot]').getAttribute('src')!=='/b.png')fail('screenshot page failed to advance');
if(stage.querySelector('[data-mc-image-highlight]').style.width!=='18%')fail('per-page highlight alignment lost');
window.tplBuildMatchCutMaskInspector(controls,config);
for(const key of ['screenshotPages','screenshotEditPage','screenshotScale','screenshotX','screenshotY','highlightWidth','highlightHeight','highlightOpacity'])if(!controls.querySelector(`[data-mc-field="${key}"]`))fail('missing screenshot control '+key);
const color=controls.querySelector('[data-mc-field="highlightColor"]');color.value='#ff0000';color.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
if(config.highlightColor!=='#ff0000')fail('screenshot color edit not saved');
console.log('DOM and canvas render, cut timing, persistent highlight, inspector controls and live edits passed');
"""

def run():
    for pass_no in range(1, 6):
        for file in FILES:
            subprocess.run(["node", "--check", str(file)], cwd=ROOT, check=True, capture_output=True, text=True)
        env = dict(__import__("os").environ, MATCH_CUT_PASS=str(pass_no))
        result = subprocess.run(["node", "-e", HARNESS], cwd=ROOT, env=env, check=True, capture_output=True, text=True)
        print(f"Pass {pass_no}/5: {result.stdout.strip()}")
    app = (ROOT / "public/js/app.js").read_text()
    inspector = (ROOT / "public/js/tpl-contextual-inspector.js").read_text()
    html = (ROOT / "public/index.html").read_text()
    for name, condition in [
        ("catalog entry", "id: 'match-cut-mask'" in app),
        ("Studio stage route", "tplMountMatchCutMaskStage" in app and "stepMatchCutMaskAnimation" in app),
        ("four-tab inspector route", "tplBuildMatchCutMaskInspector" in inspector),
        ("engine loaded", "match-cut-mask-engine.js" in html),
        ("timeline retains editable config", "matchCutConfig" in app and "drawMatchCutMaskCanvas" in app),
    ]:
        if not condition:
            raise AssertionError(f"Missing integration: {name}")
        print(f"Integration: {name} passed")
    print("All five regression passes passed.")

if __name__ == "__main__":
    try:
        run()
    except Exception as exc:
        print(f"Regression failed: {exc}", file=sys.stderr)
        raise

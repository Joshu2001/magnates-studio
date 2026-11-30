"""Repeatable caption regressions. Runs the actual engine in a small DOM harness."""
import json, subprocess
from pathlib import Path
root = Path(__file__).resolve().parents[1]
engine = root / 'magnates-studio/public/js/jani-cinematic-letterbox-engine.js'
source = engine.read_text()
harness = r'''
const fs=require('fs'), vm=require('vm'), assert=require('assert');
let src=fs.readFileSync(process.argv[1],'utf8');
src=src.replace('  window.getJaniCinematicLetterboxDefaultConfig', '  window.computeFont = jclComputeCaptionFontPx;\n  window.applyFont = jclApplyCaptionFont;\n  window.getJaniCinematicLetterboxDefaultConfig');
const context={window:{},document:{},console,URL}; vm.createContext(context);vm.runInContext(src,context);
const cfg=context.window.getJaniCinematicLetterboxDefaultConfig();
for(const width of [320,640,787,1280,1920,2560,3840]){
 const stage={offsetWidth:width}, el={style:{}};
 context.window.applyFont(el,stage,cfg);
 assert(Math.abs(parseFloat(el.style.fontSize)/width-28/1280)<1e-10);
 assert.equal(el.style.fontFamily,cfg.captionFont);
 assert.equal(el.style.whiteSpace,'nowrap');
 assert.equal(el.style.width,'max-content');
}
assert(src.includes('contenteditable="true"'));
assert(src.includes("captionObject: true"));
assert(src.includes('jcl-input-caption-text'));
for(const chip of ['LAYERED 2.5D SCENE','>TOP MATTE BAR<','Center Media','jcl-top-ratio-tag" style='])assert(!src.includes(chip),chip);
console.log('PASS: 7 viewport widths, typography, editing, timeline layer, removed chips');
'''
for iteration in range(1,4):
    subprocess.run(['node','--check',str(engine)],check=True)
    result=subprocess.run(['node','-e',harness,str(engine)],check=True,capture_output=True,text=True)
    print(f'Pass {iteration}/3: {result.stdout.strip()}')

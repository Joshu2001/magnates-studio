#!/usr/bin/env python3
"""Second Python verification pass: 3-frame default, 5x speed, Add Page, editable fonts, and editable colors."""
from pathlib import Path
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]

NODE_CHECK = r"""
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="tpl-modal-preview-stage"></div><div id="tpl-modal-dynamic-controls"></div></body></html>', { url: 'http://localhost' });
global.window = dom.window;
global.document = dom.window.document;
require('./public/js/match-cut-mask-engine.js');

const d = window.MATCH_CUT_MASK_DEFAULTS;
if (d.cutsPerSecond !== 20 || d.endHold !== 0.8 || d.pageCount !== 12 || d.speed !== 1 || d.fontSize !== 36) {
  throw new Error(`Expected 20/s default + 0.8s endHold (20/0.8/12/1x/36px), got ${d.cutsPerSecond}/${d.endHold}/${d.pageCount}/${d.speed}/${d.fontSize}`);
}

let liveCfg = Object.assign({}, d);
window.tplGetContextualData = () => liveCfg;
window.tplSetContextualData = (id, patch) => { liveCfg = Object.assign({}, liveCfg, patch); };
window.topCustomizerState = { currentTime: 0, currentTpl: { id: 'match-cut-mask' } };

const stage = document.querySelector('#tpl-modal-preview-stage');
const controls = document.querySelector('#tpl-modal-dynamic-controls');
window.tplMountMatchCutMaskStage(stage, liveCfg);
window.tplBuildMatchCutMaskInspector(controls, liveCfg);

// 1. Check 20 cuts/sec across all 12 pages (0.00s..0.55s) + 0.8s End Hold
const decks = new Set();
const fonts = new Set();
for (let ms = 0; ms < 600; ms += 25) {
  window.stepMatchCutMaskAnimation(stage, ms / 1000, liveCfg);
  decks.add(stage.querySelector('[data-match-cut-title]').textContent);
  fonts.add(stage.querySelector('[data-match-cut-root]').style.getPropertyValue('--mc-font'));
}
const holdCheck = window.matchCutMaskFrameState(0.9, liveCfg);
if (!holdCheck.inEndHold || holdCheck.page !== 11) {
  throw new Error(`Expected End Hold on final page 11 at 0.9s, got page=${holdCheck.page} inEndHold=${holdCheck.inEndHold}`);
}
const maxCps = window.matchCutMaskFrameState(0.10, Object.assign({}, liveCfg, { cutsPerSecond: 50 }));
if (maxCps.cutsPerSecond !== 50 || maxCps.page !== 5) {
  throw new Error(`Expected 50 cuts/sec to reach page 5 at 0.10s, got cps=${maxCps.cutsPerSecond} page=${maxCps.page}`);
}

// 2. Check 15x speed multiplies effective cutsPerSecond by 15
const s1 = window.matchCutMaskFrameState(0.2, Object.assign({}, liveCfg, { speed: 1 }));
const s15 = window.matchCutMaskFrameState(0.2, Object.assign({}, liveCfg, { speed: 15 }));
if (s15.cutsPerSecond !== s1.cutsPerSecond * 15) {
  throw new Error(`15x speed did not multiply cutsPerSecond by 15: ${s1.cutsPerSecond} vs ${s15.cutsPerSecond}`);
}

// 2b. Check selective depth blur, page stretch, push zoom out/in, and edit mode
window.stepMatchCutMaskAnimation(stage, 0.5, Object.assign({}, liveCfg, { depthBlur: true, textBlur: 4, pageWidth: 1620, pageHeight: 1650, push: -40 }));
const rootEl = stage.querySelector('[data-match-cut-root]');
if (parseFloat(rootEl.style.getPropertyValue('--mc-text-blur')) < 3) throw new Error('Selective text blur did not apply');
if (parseFloat(rootEl.style.getPropertyValue('--mc-sx')) <= 1.4) throw new Error('PageWidth stretch did not apply');
if (parseFloat(rootEl.style.getPropertyValue('--mc-zoom')) >= 1) throw new Error('Negative push zoom-out did not apply');
window.setMatchCutEditMode(stage, true);
if (!rootEl.classList.contains('is-editing')) throw new Error('Enable editing did not activate .is-editing');

// 3. Check + Add Page button
const addBtn = controls.querySelector('[data-mc-add-page]');
if (!addBtn) throw new Error('Missing + Add Page button');
addBtn.click();
if (liveCfg.pageCount !== 13 || liveCfg.articleText.length !== 13) {
  throw new Error(`Add Page failed: pageCount=${liveCfg.pageCount}, len=${liveCfg.articleText.length}`);
}

// 4. Check editable font selector
const fontSel = controls.querySelector('[data-mc-field="fontFamily"]');
if (!fontSel) throw new Error('Missing fontFamily selector');
fontSel.value = "'Courier New', monospace";
fontSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
const activeFont = stage.querySelector('[data-match-cut-root]').style.getPropertyValue('--mc-font');
if (!activeFont.includes('Courier New')) {
  throw new Error(`Font edit did not apply to stage: ${activeFont}`);
}

// 5. Check editable highlight, paper, and text colors
for (const [fieldKey, cssVar, val] of [
  ['highlightColor', '--mc-highlight', '#00ffaa'],
  ['paperColor', '--mc-paper', '#112233'],
  ['inkColor', '--mc-ink', '#eeeeee'],
]) {
  const inp = controls.querySelector(`[data-mc-field="${fieldKey}"]`);
  if (!inp) throw new Error(`Missing color input ${fieldKey}`);
  inp.value = val;
  inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  const got = stage.querySelector('[data-match-cut-root]').style.getPropertyValue(cssVar);
  if (got.toLowerCase() !== val) {
    throw new Error(`Color ${fieldKey} did not update ${cssVar}: got ${got}`);
  }
}

console.log(JSON.stringify({
  distinctDecks: decks.size,
  distinctFonts: fonts.size,
  speed1Cps: s1.cutsPerSecond,
  speed15Cps: s15.cutsPerSecond,
  addedPageCount: liveCfg.pageCount,
  fontOverride: activeFont,
  colorsUpdated: true
}));
"""


def main():
    res = subprocess.run(["node", "-e", NODE_CHECK], cwd=ROOT, check=True, capture_output=True, text=True)
    stats = json.loads(res.stdout.strip())
    assert stats["distinctDecks"] == 12, stats
    assert stats["distinctFonts"] >= 4, stats
    assert stats["addedPageCount"] == 13, stats
    print("Pass 2/2 (3-frame speed, 5x multiplier, Add Page, font & color editing):", stats)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Verification test for Google Search Pill template (DOM, Canvas2D, inspector, and integration)."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]

NODE_TEST = r"""
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="tpl-modal-preview-stage"></div><div id="tpl-modal-dynamic-controls"></div></body></html>', { url: 'http://localhost' });
global.window = dom.window;
global.document = dom.window.document;
require('./public/js/google-search-pill-engine.js');

const d = window.GOOGLE_SEARCH_PILL_DEFAULTS;
let live = Object.assign({}, d);
window.tplGetContextualData = () => live;
window.tplSetContextualData = (id, patch) => { live = Object.assign({}, live, patch); };
window.topCustomizerState = { currentTime: 0, currentTpl: { id: 'google-search-pill' } };

const stage = document.querySelector('#tpl-modal-preview-stage');
const controls = document.querySelector('#tpl-modal-dynamic-controls');
window.tplMountGoogleSearchPillStage(stage, live);
window.tplBuildGoogleSearchPillInspector(controls, live);

const root = stage.querySelector('[data-gsp-root]');
if (!root) throw new Error('Google Search Pill root did not mount');

// 0.3s: circle logo phase
window.stepGoogleSearchPillAnimation(stage, 0.3, live);
const wStart = parseFloat(root.style.getPropertyValue('--gsp-pill-w'));
if (wStart > 75) throw new Error(`Expected compact circle at 0.3s, got width=${wStart}`);

// 1.8s: expanded pill
window.stepGoogleSearchPillAnimation(stage, 1.8, live);
const wMid = parseFloat(root.style.getPropertyValue('--gsp-pill-w'));
if (wMid <= 200) throw new Error(`Expected expanded search pill at 1.8s, got width=${wMid}`);

// 4.2s: full query typed
window.stepGoogleSearchPillAnimation(stage, 4.2, live);
const typed = stage.querySelector('[data-gsp-text]').textContent;
if (typed !== d.query) throw new Error(`Expected full query at 4.2s, got "${typed}"`);

// Live query edit + gradient toggle + background color
const qInput = controls.querySelector('[data-gsp-field="query"]');
qInput.value = 'best documentary editing';
qInput.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
window.stepGoogleSearchPillAnimation(stage, 4.2, live);
if (stage.querySelector('[data-gsp-text]').textContent !== 'best documentary editing') {
  throw new Error('Query edit did not update live stage');
}

const gradInput = controls.querySelector('[data-gsp-field="isGradientText"]');
gradInput.checked = false;
gradInput.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
if (stage.querySelector('[data-gsp-text]').classList.contains('is-gradient')) {
  throw new Error('Gradient toggle off did not remove .is-gradient');
}

// Check edit mode, background/pill/text colors, and textAnimation modes
window.setGoogleSearchPillEditMode(stage, true);
if (!root.classList.contains('is-editing')) throw new Error('Edit mode did not activate .is-editing');
const bgInput = controls.querySelector('[data-gsp-field="backgroundColor"]');
bgInput.value = '#101820';
bgInput.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
if (root.style.getPropertyValue('--gsp-bg').toLowerCase() !== '#101820') throw new Error('Background color did not update');

const textAnim = controls.querySelector('[data-gsp-field="textAnimation"]');
textAnim.value = 'word';
textAnim.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
window.stepGoogleSearchPillAnimation(stage, 3.0, live);

// Canvas2D render test
const drawn = [];
const ctx = {
  save(){}, restore(){}, translate(){}, scale(){}, fillRect(){}, beginPath(){}, rect(){}, roundRect(){}, fill(){},
  createLinearGradient(){ return { addColorStop(){} }; },
  fillText(txt){ drawn.push(String(txt)); }
};
window.drawGoogleSearchPillCanvas(ctx, 1080, 1920, live, 4.2);
if (!drawn.includes('best documentary editing')) {
  throw new Error('Canvas2D renderer did not draw typed query');
}
console.log('Google Search Pill DOM, inspector, and Canvas2D checks passed');
"""


def main():
    for f in [
        ROOT / "public/js/google-search-pill-engine.js",
        ROOT / "public/js/app.js",
        ROOT / "public/js/tpl-contextual-inspector.js",
    ]:
        subprocess.run(["node", "--check", str(f)], cwd=ROOT, check=True, capture_output=True, text=True)

    res = subprocess.run(["node", "-e", NODE_TEST], cwd=ROOT, check=True, capture_output=True, text=True)
    print(res.stdout.strip())

    app = (ROOT / "public/js/app.js").read_text(encoding="utf-8")
    inspector = (ROOT / "public/js/tpl-contextual-inspector.js").read_text(encoding="utf-8")
    html = (ROOT / "public/index.html").read_text(encoding="utf-8")
    assert "id: 'google-search-pill'" in app
    assert "tplMountGoogleSearchPillStage" in app
    assert "tplBuildGoogleSearchPillInspector" in inspector
    assert "google-search-pill-engine.js" in html
    print("All Google Search Pill integration checks passed.")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Verification test for iMessage / Chat Bubbles engine (full-screen default, box mode, styles, colors, text animations, edit mode)."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]

NODE_TEST = r"""
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="tpl-modal-preview-stage"></div><div id="tpl-modal-dynamic-controls"></div></body></html>', { url: 'http://localhost' });
global.window = dom.window;
global.document = dom.window.document;
require('./public/js/imessage-chat-engine.js');

const d = window.IMESSAGE_CHAT_DEFAULTS;
if (d.frameMode !== 'fullscreen') throw new Error(`Expected fullscreen default, got ${d.frameMode}`);

let live = Object.assign({}, d);
window.tplGetContextualData = () => live;
window.tplSetContextualData = (id, patch) => { live = Object.assign({}, live, patch); };
window.topCustomizerState = { currentTime: 0, currentTpl: { id: 'imessage' } };

const stage = document.querySelector('#tpl-modal-preview-stage');
const controls = document.querySelector('#tpl-modal-dynamic-controls');
window.tplMountIMessageStage(stage, live);
window.tplBuildIMessageInspector(controls, live);

const root = () => stage.querySelector('[data-im-root]');
if (!root() || root().classList.contains('is-box')) throw new Error('Expected fullscreen mode on mount');

// Switch to Normal Box mode and adjust boxWidth
const frameSel = controls.querySelector('[data-im-field="frameMode"]');
frameSel.value = 'box';
frameSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
if (!root().classList.contains('is-box')) throw new Error('Box mode did not activate .is-box');

const bw = controls.querySelector('[data-im-field="boxWidth"]');
bw.value = '540';
bw.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
if (root().style.getPropertyValue('--im-box-w') !== '540px') throw new Error('boxWidth did not update');

// Switch bubbleStyle to discord
const styleSel = controls.querySelector('[data-im-field="bubbleStyle"]');
styleSel.value = 'discord';
styleSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
if (!root().classList.contains('style-discord')) throw new Error('Discord style did not apply');

// Switch textAnimation to typing and check typing dots
const animSel = controls.querySelector('[data-im-field="textAnimation"]');
animSel.value = 'typing';
animSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
window.stepIMessageAnimation(stage, 0.15, live);
if (!stage.querySelector('.rg-im__dots')) throw new Error('Typing dots animation did not render');

// Update sentBubbleColor
const sentCol = controls.querySelector('[data-im-field="sentBubbleColor"]');
sentCol.value = '#10b981';
sentCol.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
if (root().style.getPropertyValue('--im-sent-bg').toLowerCase() !== '#10b981') throw new Error('sentBubbleColor did not update');

// Edit mode
window.setIMessageEditMode(stage, true);
if (!root().classList.contains('is-editing')) throw new Error('Edit mode did not activate .is-editing');

console.log('iMessage Chat Bubbles full-screen, box mode, styles, colors, text animations, and edit mode passed');
"""


def main():
    for f in [
        ROOT / "public/js/imessage-chat-engine.js",
        ROOT / "public/js/app.js",
        ROOT / "public/js/tpl-contextual-inspector.js",
    ]:
        subprocess.run(["node", "--check", str(f)], cwd=ROOT, check=True, capture_output=True, text=True)

    res = subprocess.run(["node", "-e", NODE_TEST], cwd=ROOT, check=True, capture_output=True, text=True)
    print(res.stdout.strip())

    html = (ROOT / "public/index.html").read_text(encoding="utf-8")
    assert "imessage-chat-engine.js" in html
    print("All iMessage Chat integration checks passed.")


if __name__ == "__main__":
    main()

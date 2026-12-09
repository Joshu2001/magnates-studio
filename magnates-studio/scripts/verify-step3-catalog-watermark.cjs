'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'regaarder-shell.css'), 'utf8');
const entJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'regaarder-entitlements.js'), 'utf8');
const draftJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'regaarder-draft-watermark.js'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');

// 1. Script & CSS wiring
assert(html.includes('js/regaarder-entitlements.js'), 'index.html should load regaarder-entitlements.js');
assert(html.includes('js/regaarder-draft-watermark.js'), 'index.html should load regaarder-draft-watermark.js');
for (const cls of [
  '.rm-tier-badge--free',
  '.rm-tier-badge--creator',
  '.rm-tier-badge--pro',
  '.rm-tier-badge--pack',
  '.rm-tpl-license-note',
  '.rm-media-license-tag',
  '.rm-stage-watermark-overlay',
  '.rm-stage-watermark-diagonal',
  '.rm-stage-watermark-corner',
  '.rm-stage-draft-pill',
  '.rm-pro-gate-badge'
]) {
  assert(css.includes(cls), `Missing CSS rule ${cls} in regaarder-shell.css`);
}

// 2. Catalog badge & stock media tag rendering in app.js
assert(appJs.includes('rm-tier-badge--${tierBadgeClass}'), 'app.js should render tier badge on template cards');
assert(appJs.includes('rm-tpl-license-note'), 'app.js should render concise license note on template cards');
assert(appJs.includes('rm-media-license-tag'), 'app.js should render media license tag in media library');

// 3. Evaluate regaarder-entitlements.js and regaarder-draft-watermark.js in a minimal browser stub
function makeMockEl(tag = 'div') {
  const children = [];
  const attrs = {};
  const classSet = new Set();
  return {
    tagName: tag.toUpperCase(),
    className: '',
    classList: {
      add: (c) => classSet.add(c),
      remove: (c) => classSet.delete(c),
      contains: (c) => classSet.has(c)
    },
    dataset: {},
    style: {},
    children,
    _innerHTML: '',
    set innerHTML(v) { this._innerHTML = String(v); },
    get innerHTML() { return this._innerHTML; },
    setAttribute: (k, v) => { attrs[k] = String(v); },
    getAttribute: (k) => attrs[k],
    appendChild: (c) => { children.push(c); return c; },
    remove: () => {},
    querySelector: (sel) => {
      if (sel.includes('.rm-stage-watermark-overlay')) return children.find((c) => c.className === 'rm-stage-watermark-overlay') || null;
      if (sel.includes('.rm-stage-draft-pill')) return children.find((c) => c.className === 'rm-stage-draft-pill') || null;
      if (sel.includes('[data-draft-plan-btn]')) return { onclick: null };
      if (sel === 'summary') return makeMockEl('summary');
      return null;
    },
    addEventListener: () => {}
  };
}

const listeners = {};
const stageEl = makeMockEl('div');
const globalMock = {
  localStorage: { getItem: () => null, setItem: () => {} },
  document: {
    readyState: 'complete',
    body: makeMockEl('body'),
    createElement: (tag) => makeMockEl(tag),
    getElementById: (id) => (id === 'tpl-modal-preview-stage' ? stageEl : null),
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => { listeners[ev] = fn; }
  },
  getComputedStyle: () => ({ position: 'relative' }),
  MutationObserver: class { observe() {} },
  CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
  fetch: async () => ({ ok: false }),
  EFFECT_TEMPLATES_DATA: [
    { id: 'match-cut-mask', title: 'Masked Editorial Match Cut' },
    { id: 'jani-forbes-fraud-reveal', title: 'Forbes Fraud Reveal' },
    { id: 'spatial-3d-motion-suite', title: 'Spatial 3D Motion Suite' }
  ],
  topCustomizerState: {
    currentTpl: { id: 'spatial-3d-motion-suite', title: 'Spatial 3D Motion Suite' }
  },
  addEventListener: (ev, fn) => { listeners[ev] = fn; },
  dispatchEvent: () => {}
};
globalMock.window = globalMock;

const runEnt = new Function('window', 'document', 'localStorage', 'fetch', 'CustomEvent', entJs);
runEnt(globalMock, globalMock.document, globalMock.localStorage, globalMock.fetch, globalMock.CustomEvent);

globalMock.RegaarderEntitlements.enrichCatalog();
assert.strictEqual(globalMock.EFFECT_TEMPLATES_DATA[0].tier, 'free');
assert.strictEqual(globalMock.EFFECT_TEMPLATES_DATA[1].tier, 'creator');
assert.strictEqual(globalMock.EFFECT_TEMPLATES_DATA[2].tier, 'pro');

const runDraft = new Function('window', 'document', 'getComputedStyle', 'MutationObserver', draftJs);
runDraft(globalMock, globalMock.document, globalMock.getComputedStyle, globalMock.MutationObserver);

const draftState = globalMock.RegaarderDraftMode.getDraftState();
assert.strictEqual(draftState.isPaidTemplateDraft, true);
assert.strictEqual(draftState.showCornerWatermark, true);
assert.strictEqual(draftState.showDiagonalDraft, true);

globalMock.RegaarderDraftMode.sync();
const overlay = stageEl.children.find((c) => c.className === 'rm-stage-watermark-overlay');
assert(overlay, 'Expected .rm-stage-watermark-overlay to be mounted on stage');
assert(overlay.innerHTML.includes('REGAARDER MOTION · DRAFT'), 'Expected diagonal draft text');
assert(overlay.innerHTML.includes('Made with'), 'Expected corner Made with Regaarder Motion text');

const pill = stageEl.children.find((c) => c.className === 'rm-stage-draft-pill');
assert(pill, 'Expected .rm-stage-draft-pill to be mounted on stage');
assert(pill.innerHTML.includes('Pro Draft'), 'Expected Pro Draft notice in pill');

console.log('ALL STEP 3 VERIFICATION CHECKS PASSED!');

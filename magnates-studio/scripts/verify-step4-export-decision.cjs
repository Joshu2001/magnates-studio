'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const exportJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'regaarder-export-decision.js'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');

assert(html.includes('js/regaarder-export-decision.js'), 'index.html should load regaarder-export-decision.js');
assert(appJs.includes('function drawExportWatermark('), 'app.js should define drawExportWatermark');
assert(appJs.includes('window.__rgExportWatermarkActive'), 'app.js should wire __rgExportWatermarkActive in render() and startStudioExport()');

// 1. Test drawExportWatermark canvas calls
const fnMatch = appJs.match(/function drawExportWatermark[\s\S]*?\r?\n\}\r?\n/);
assert(fnMatch, 'Expected drawExportWatermark function body');
const drawWatermark = new Function(`return (${fnMatch[0]})`)();
const drawnTexts = [];
const mockCtx = {
  save: () => {},
  restore: () => {},
  translate: () => {},
  rotate: () => {},
  beginPath: () => {},
  roundRect: () => {},
  rect: () => {},
  fill: () => {},
  fillText: (txt) => drawnTexts.push(txt)
};
drawWatermark(mockCtx, 1280, 720, true);
assert(drawnTexts.includes('Made with Regaarder Motion'), 'Expected Made with Regaarder Motion corner watermark text');
assert(drawnTexts.includes('REGAARDER MOTION · DRAFT'), 'Expected diagonal REGAARDER MOTION · DRAFT text');

// 2. Test RegaarderExportDecision in minimal DOM stub
const store = {};
const panelEl = { id: 'rm-export-decision-panel', style: {}, _html: '', set innerHTML(v) { this._html = String(v); }, get innerHTML() { return this._html; }, querySelector: () => null };
const modalBodyEl = { insertBefore: () => {}, appendChild: () => {} };
const modalEl = { style: { display: 'flex' } };
const globalMock = {
  localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
  exportStudioConfig: { aspectRatio: '16:9', resolution: 1080 },
  duration: 24,
  topCustomizerState: { currentTpl: { id: 'spatial-3d-motion-suite', title: 'Spatial 3D', tier: 'pro' } },
  timelineClips: {},
  RegaarderEntitlements: {
    getEntitlements: () => ({ isAuthenticated: false, planId: 'free', planName: 'Free', watermarkRequired: true, maxResolution: 720, remainingExports: 5 }),
    evaluateExport: async () => null
  },
  document: {
    getElementById: (id) => (id === 'rm-export-decision-panel' ? panelEl : id === 'export-studio-modal' ? modalEl : null),
    querySelector: (sel) => (sel.includes('.export-modal-body') ? modalBodyEl : null),
    createElement: () => panelEl
  },
  addEventListener: () => {}
};
globalMock.window = globalMock;

const runExportModule = new Function('window', 'document', 'localStorage', exportJs);
runExportModule(globalMock, globalMock.document, globalMock.localStorage);

async function run() {
  const evalResult = await globalMock.RegaarderExportDecision.refresh();
  assert.strictEqual(evalResult.canExportClean, false);
  assert.strictEqual(evalResult.watermarkRequired, true);
  assert(panelEl.innerHTML.includes('Regaarder Watermark Included'), 'Expected watermark indicator in export panel');
  assert(panelEl.innerHTML.includes('Sign in to sync &amp; unlock'), 'Expected sign-in CTA for signed-out user');
  assert(panelEl.innerHTML.includes('Export Free (720p · Watermarked)'), 'Expected free watermarked export option');

  globalMock.RegaarderExportDecision.recordExportHistory({ filename: 'Doc_720p.mp4', resolution: 720, aspectRatio: '16:9', watermarked: true });
  assert.strictEqual(globalMock.RegaarderExportDecision.getHistory().length, 1);
  assert(panelEl.innerHTML.includes('Recent Exports (1)'), 'Expected export history section');

  // 3. Test POST /api/entitlements/record-export on live Express app
  process.env.VERCEL = '1';
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const reqJson = (method, urlPath, body, cookie = '') =>
    new Promise((resolve, reject) => {
      const payload = body ? JSON.stringify(body) : null;
      const req = http.request(
        new URL(urlPath, baseUrl),
        {
          method,
          headers: {
            ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
            ...(cookie ? { Cookie: cookie } : {})
          }
        },
        (res) => {
          let data = '';
          res.on('data', (c) => { data += c; });
          res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) }));
        }
      );
      req.on('error', reject);
      if (payload) req.write(payload);
      req.end();
    });

  try {
    const signup = await reqJson('POST', '/api/auth/signup', {
      name: 'Export Tester',
      email: `exp_${Date.now()}@regaarder.test`,
      password: 'password123'
    });
    const cookie = (signup.headers['set-cookie']?.[0] || '').split(';')[0];
    const rec = await reqJson('POST', '/api/entitlements/record-export', { watermarked: true }, cookie);
    assert.strictEqual(rec.status, 200);
    assert.strictEqual(rec.body.recorded, true);
    assert.strictEqual(rec.body.usage.exportsThisMonth, 1);
    assert.strictEqual(rec.body.entitlements.remainingExports, 4);
  } finally {
    server.close();
  }

  console.log('ALL STEP 4 VERIFICATION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('Step 4 verification failed:', err);
  process.exit(1);
});

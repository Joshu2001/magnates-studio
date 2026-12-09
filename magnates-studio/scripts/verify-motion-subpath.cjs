'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

function requestRaw(baseUrl, method, urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(new URL(urlPath, baseUrl), { method }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => resolve({ status: res.statusCode, text: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  // 1. Validate vercel.json
  const vercel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf8'));
  assert(vercel.routes.some((r) => r.src === '/motion'), 'Expected /motion route in vercel.json');
  assert(vercel.routes.some((r) => r.src === '/motion/(.*)'), 'Expected /motion/(.*) route in vercel.json');

  // 2. Test regaarder-basepath.js URL rewriting
  const baseJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'regaarder-basepath.js'), 'utf8');
  let fetchedUrl = null;
  const mockWin = {
    location: { pathname: '/motion/pricing', origin: 'https://regaarder.com' },
    fetch: async (u) => { fetchedUrl = u; return { ok: true }; },
    document: { readyState: 'complete', documentElement: { matches: () => false, querySelectorAll: () => [] }, addEventListener: () => {} },
    MutationObserver: class { observe() {} }
  };
  mockWin.window = mockWin;
  new Function('window', 'document', 'MutationObserver', baseJs)(mockWin, mockWin.document, mockWin.MutationObserver);
  assert.strictEqual(mockWin.__RG_BASE_PATH, '/motion');
  assert.strictEqual(mockWin.rgUrl('/pricing'), '/motion/pricing');
  assert.strictEqual(mockWin.rgUrl('/motion/pricing'), '/motion/pricing');
  await mockWin.fetch('/api/pricing/plans');
  assert.strictEqual(fetchedUrl, '/motion/api/pricing/plans');

  // 3. Test live Express server for both / and /motion
  process.env.VERCEL = '1';
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    for (const route of ['/', '/motion', '/motion/', '/pricing', '/motion/pricing', '/privacy', '/motion/privacy', '/api/pricing/plans', '/motion/api/pricing/plans', '/js/regaarder-basepath.js', '/motion/js/regaarder-basepath.js']) {
      const res = await requestRaw(baseUrl, 'GET', route);
      assert.strictEqual(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
    }
  } finally {
    server.close();
  }

  console.log('ALL /motion SUBPATH & ROOT VERIFICATION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('Subpath verification failed:', err);
  process.exit(1);
});

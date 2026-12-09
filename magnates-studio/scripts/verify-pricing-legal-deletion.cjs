'use strict';

const assert = require('assert');
const http = require('http');

function requestRaw(baseUrl, method, urlPath, body = null, cookie = '') {
  return new Promise((resolve, reject) => {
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
        res.on('end', () => {
          let json = null;
          try { json = JSON.parse(data); } catch (_) {}
          resolve({ status: res.statusCode, headers: res.headers, text: data, body: json });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  process.env.VERCEL = '1';
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Verify /pricing and legal pages
    for (const [route, expectedText] of [
      ['/pricing', 'Start editing free'],
      ['/terms', 'Terms of Service'],
      ['/privacy', 'Privacy Policy'],
      ['/refunds', 'Cancellation &amp; Refund Policy'],
      ['/licensing', 'Template &amp; Stock Asset Licensing Terms']
    ]) {
      const res = await requestRaw(baseUrl, 'GET', route);
      assert.strictEqual(res.status, 200, `Expected 200 for ${route}`);
      assert(res.text.includes(expectedText), `Expected "${expectedText}" in ${route}`);
    }

    // 2. Verify unauthenticated export/delete blocked
    const unauthExport = await requestRaw(baseUrl, 'GET', '/api/auth/export-data');
    assert.strictEqual(unauthExport.status, 401);
    const unauthDel = await requestRaw(baseUrl, 'DELETE', '/api/auth/account');
    assert.strictEqual(unauthDel.status, 401);

    // 3. Signup, sync a cloud project, export data, then delete account
    const email = `del_${Date.now()}@regaarder.test`;
    const signup = await requestRaw(baseUrl, 'POST', '/api/auth/signup', {
      name: 'Delete Tester',
      email,
      password: 'password123'
    });
    assert.strictEqual(signup.status, 200);
    const cookie = (signup.headers['set-cookie']?.[0] || '').split(';')[0];

    const sync = await requestRaw(baseUrl, 'POST', '/api/cloud/projects/sync', { projectId: 'proj_del_1', projectName: 'Temp Scene' }, cookie);
    assert.strictEqual(sync.status, 200);

    const exported = await requestRaw(baseUrl, 'GET', '/api/auth/export-data', null, cookie);
    assert.strictEqual(exported.status, 200);
    assert.strictEqual(exported.body.data.account.email, email);
    assert.strictEqual(exported.body.data.cloudProjects.length, 1);

    const del = await requestRaw(baseUrl, 'DELETE', '/api/auth/account', null, cookie);
    assert.strictEqual(del.status, 200);
    assert.strictEqual(del.body.success, true);

    // 4. Confirm session & account are permanently gone
    const meAfter = await requestRaw(baseUrl, 'GET', '/api/auth/me', null, cookie);
    assert.strictEqual(meAfter.body.authenticated, false);

    const cloudAfter = await requestRaw(baseUrl, 'GET', '/api/cloud/projects', null, cookie);
    assert.strictEqual(cloudAfter.status, 401);

    const loginAfter = await requestRaw(baseUrl, 'POST', '/api/auth/login', { email, password: 'password123' });
    assert.strictEqual(loginAfter.status, 401);
  } finally {
    server.close();
  }

  console.log('ALL PRICING, LEGAL & DATA DELETION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});

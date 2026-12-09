'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const { getPlanCatalog, getBillingDisclosure, getAssetRightsMetadata } = require('../lib/pricing-config');
const { resolveUserEntitlements, evaluateProjectExportEntitlement } = require('../lib/entitlements');
const { AuthStore } = require('../lib/auth-store');

function requestJson(baseUrl, method, urlPath, body = null, cookie = '') {
  return new Promise((resolve, reject) => {
    const url = new URL(urlPath, baseUrl);
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(cookie ? { Cookie: cookie } : {})
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          let parsed = null;
          try { parsed = JSON.parse(data); } catch (_) {}
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  // 1. Pricing config & billing disclosures
  const plans = getPlanCatalog();
  assert(plans.length === 5, 'Expected 5 plan tiers (free, creator monthly/annual, pro monthly/annual)');
  const creatorAnnual = getBillingDisclosure('creator_annual');
  assert.strictEqual(creatorAnnual.billedToday, '$120');
  assert.strictEqual(creatorAnnual.monthlyEquivalent, '$10/mo');
  assert(creatorAnnual.discountPercent >= 15, 'Annual plan should have >= 15% discount');

  const proAsset = getAssetRightsMetadata({ id: 'spatial-3d-motion-suite', title: 'Spatial 3D', tier: 'pro' });
  assert.strictEqual(proAsset.previewMode, 'watermarked_draft');
  assert.strictEqual(proAsset.licenseType, 'pro_included');

  // 2. Entitlement resolution & export evaluation
  const anonEnt = resolveUserEntitlements(null, {});
  assert.strictEqual(anonEnt.planId, 'free');
  assert.strictEqual(anonEnt.watermarkRequired, true);
  assert.strictEqual(anonEnt.maxResolution, 720);

  const proUserEnt = resolveUserEntitlements({ id: 'u1', planId: 'pro_annual' }, { exportsThisMonth: 2 });
  assert.strictEqual(proUserEnt.watermarkRequired, false);
  assert.strictEqual(proUserEnt.maxResolution, 2160);
  assert.strictEqual(proUserEnt.advanced3dControls, true);
  assert.strictEqual(proUserEnt.remainingExports, 118);

  const anonEval = evaluateProjectExportEntitlement(null, {}, {
    requestedResolution: 1080,
    assets: [{ id: 'spatial-3d-motion-suite', title: 'Spatial 3D', tier: 'pro' }]
  });
  assert.strictEqual(anonEval.canExportClean, false);
  assert.strictEqual(anonEval.canExportFreeWatermarked, true);
  assert.strictEqual(anonEval.requiresAuth, true);
  assert.strictEqual(anonEval.recommendedPlan, 'pro_annual');
  assert.strictEqual(anonEval.missingEntitlements.length, 1);

  // 3. AuthStore unit tests (isolated temp store)
  const tmpStorePath = path.join(os.tmpdir(), `rg-auth-test-${Date.now()}.json`);
  const store = new AuthStore(tmpStorePath);

  const signup = store.signupWithEmail({ name: 'Test Creator', email: 'test@regaarder.com', password: 'password123' });
  assert.strictEqual(signup.ok, true);
  assert.strictEqual(signup.user.planId, 'free');

  const dupSignup = store.signupWithEmail({ name: 'Dup', email: 'test@regaarder.com', password: 'password123' });
  assert.strictEqual(dupSignup.ok, false);
  assert.strictEqual(dupSignup.status, 409);

  const badLogin = store.loginWithEmail({ email: 'test@regaarder.com', password: 'wrong' });
  assert.strictEqual(badLogin.ok, false);

  const goodLogin = store.loginWithEmail({ email: 'test@regaarder.com', password: 'password123' });
  assert.strictEqual(goodLogin.ok, true);
  assert.strictEqual(store.getUserBySessionToken(goodLogin.token).email, 'test@regaarder.com');

  const magic = store.requestMagicLink({ email: 'magic@regaarder.com', name: 'Magic User' });
  assert.strictEqual(magic.ok, true);
  const verified = store.verifyMagicLink({ token: magic.token });
  assert.strictEqual(verified.ok, true);
  assert.strictEqual(verified.user.email, 'magic@regaarder.com');

  const saved = store.saveUserProject(verified.user.id, { projectId: 'proj_1', projectName: 'Doc Scene', text: [] });
  assert.strictEqual(saved.ok, true);
  assert.strictEqual(store.listUserProjects(verified.user.id).length, 1);

  try { fs.unlinkSync(tmpStorePath); } catch (_) {}

  // 4. Live HTTP integration test against Express server
  process.env.VERCEL = '1'; // prevent server.js from auto-listening on DEFAULT_PORT
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const plansRes = await requestJson(baseUrl, 'GET', '/api/pricing/plans');
    assert.strictEqual(plansRes.status, 200);
    assert.strictEqual(plansRes.body.success, true);
    assert.strictEqual(plansRes.body.plans.length, 5);

    const entRes = await requestJson(baseUrl, 'GET', '/api/entitlements');
    assert.strictEqual(entRes.status, 200);
    assert.strictEqual(entRes.body.entitlements.planId, 'free');

    const unauthSync = await requestJson(baseUrl, 'POST', '/api/cloud/projects/sync', { projectId: 'p1' });
    assert.strictEqual(unauthSync.status, 401);

    const uniqueEmail = `creator_${Date.now()}@regaarder.test`;
    const httpSignup = await requestJson(baseUrl, 'POST', '/api/auth/signup', {
      name: 'Launch Tester',
      email: uniqueEmail,
      password: 'secretpassword'
    });
    assert.strictEqual(httpSignup.status, 200);
    assert.strictEqual(httpSignup.body.success, true);
    const setCookie = httpSignup.headers['set-cookie']?.[0] || '';
    const sessionCookie = setCookie.split(';')[0];
    assert(sessionCookie.startsWith('rg_session='), 'Expected rg_session cookie');

    const syncRes = await requestJson(
      baseUrl,
      'POST',
      '/api/cloud/projects/sync',
      { projectId: 'proj_local_to_cloud', projectName: 'Migrated Project', duration: 15 },
      sessionCookie
    );
    assert.strictEqual(syncRes.status, 200);
    assert.strictEqual(syncRes.body.project.projectName, 'Migrated Project');

    const listRes = await requestJson(baseUrl, 'GET', '/api/cloud/projects', null, sessionCookie);
    assert.strictEqual(listRes.status, 200);
    assert.strictEqual(listRes.body.projects.length, 1);
    assert.strictEqual(listRes.body.projects[0].projectId, 'proj_local_to_cloud');

    const evalRes = await requestJson(
      baseUrl,
      'POST',
      '/api/entitlements/evaluate',
      { requestedResolution: 1080, assets: [{ id: 'match-cut-mask', title: 'Match Cut', tier: 'free' }] },
      sessionCookie
    );
    assert.strictEqual(evalRes.status, 200);
    assert.strictEqual(evalRes.body.canExportClean, false);
    assert.strictEqual(evalRes.body.canExportFreeWatermarked, true);

    const logoutRes = await requestJson(baseUrl, 'POST', '/api/auth/logout', {}, sessionCookie);
    assert.strictEqual(logoutRes.status, 200);
    const afterLogoutMe = await requestJson(baseUrl, 'GET', '/api/auth/me', null, sessionCookie);
    assert.strictEqual(afterLogoutMe.body.authenticated, false);
  } finally {
    server.close();
  }

  console.log('ALL STEP 1 & STEP 2 VERIFICATION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});

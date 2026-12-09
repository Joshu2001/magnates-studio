'use strict';

const assert = require('assert');
const crypto = require('crypto');
const http = require('http');

const { getAssetPackCatalog } = require('../lib/pricing-config');
const { verifyStripeWebhookSignature } = require('../lib/stripe-billing');

function requestJson(baseUrl, method, urlPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      new URL(urlPath, baseUrl),
      {
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers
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
}

async function run() {
  // 1. Asset pack catalog check
  const packs = getAssetPackCatalog();
  assert(packs.length === 2, 'Expected 2 one-time asset packs');

  // 2. Stripe HMAC-SHA256 webhook signature verification
  const secret = 'whsec_test_secret_123';
  const raw = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });
  const ts = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${raw}`, 'utf8').digest('hex');
  assert.strictEqual(verifyStripeWebhookSignature(raw, `t=${ts},v1=${sig}`, secret).ok, true);
  assert.strictEqual(verifyStripeWebhookSignature(raw, `t=${ts},v1=deadbeef`, secret).ok, false);

  // 3. Live HTTP tests for Step 5 & Step 6
  process.env.VERCEL = '1';
  delete process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_WEBHOOK_SECRET;
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const plansRes = await requestJson(baseUrl, 'GET', '/api/pricing/plans');
    assert.strictEqual(plansRes.status, 200);
    assert.strictEqual(plansRes.body.packs.length, 2);

    const unauthCheckout = await requestJson(baseUrl, 'POST', '/api/billing/checkout', { planId: 'creator_annual' });
    assert.strictEqual(unauthCheckout.status, 401);

    const signup = await requestJson(baseUrl, 'POST', '/api/auth/signup', {
      name: 'Buyer',
      email: `buyer_${Date.now()}@regaarder.test`,
      password: 'password123'
    });
    const cookie = (signup.headers['set-cookie']?.[0] || '').split(';')[0];
    const userId = signup.body.user.id;

    // Sandbox checkout flow
    const co = await requestJson(baseUrl, 'POST', '/api/billing/checkout', { planId: 'pro_annual', returnTo: 'export' }, { Cookie: cookie });
    assert.strictEqual(co.status, 200);
    assert.strictEqual(co.body.mode, 'test_sandbox');
    assert.strictEqual(co.body.disclosure.billedToday, '$240');

    const complete = await requestJson(baseUrl, 'POST', '/api/billing/checkout/complete-test', { planId: 'pro_annual' }, { Cookie: cookie });
    assert.strictEqual(complete.status, 200);
    assert.strictEqual(complete.body.entitlements.planId, 'pro_annual');
    assert.strictEqual(complete.body.entitlements.watermarkRequired, false);
    assert.strictEqual(complete.body.entitlements.maxResolution, 2160);

    // Webhook pack grant + subscription cancel
    const whPack = await requestJson(baseUrl, 'POST', '/api/webhooks/stripe', {
      type: 'checkout.session.completed',
      data: { object: { client_reference_id: userId, metadata: { packId: 'doc_investigative_pack' }, customer: 'cus_test_1' } }
    });
    assert.strictEqual(whPack.status, 200);

    const afterPack = await requestJson(baseUrl, 'GET', '/api/entitlements', null, { Cookie: cookie });
    assert(afterPack.body.entitlements.ownedPacks.includes('doc_investigative_pack'));

    // Funnel analytics endpoints
    const ev1 = await requestJson(baseUrl, 'POST', '/api/analytics/event', { event: 'positioning_variant_seen', variant: 'doc' }, { Cookie: cookie });
    assert.strictEqual(ev1.status, 200);
    const ev2 = await requestJson(baseUrl, 'POST', '/api/analytics/event', { event: 'paid_export_completed', variant: 'doc' }, { Cookie: cookie });
    assert.strictEqual(ev2.status, 200);

    const summary = await requestJson(baseUrl, 'GET', '/api/analytics/summary');
    assert.strictEqual(summary.status, 200);
    assert(summary.body.summary.byVariant.doc.positioning_variant_seen >= 1);
    assert(summary.body.summary.byVariant.doc.paid_export_completed >= 1);
  } finally {
    server.close();
  }

  console.log('ALL STEP 5 & STEP 6 VERIFICATION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('Step 5 & 6 verification failed:', err);
  process.exit(1);
});

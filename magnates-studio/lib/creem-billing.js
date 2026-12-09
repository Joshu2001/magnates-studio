'use strict';

const crypto = require('crypto');
const { PLANS, ASSET_PACKS, getBillingDisclosure, getPackDisclosure } = require('./pricing-config');

function isCreemConfigured() {
  return Boolean(process.env.CREEM_API_KEY);
}

function getCreemApiBase() {
  const key = process.env.CREEM_API_KEY || '';
  if (key.startsWith('creem_test_') || process.env.CREEM_TEST_MODE === 'true') {
    return 'https://test-api.creem.io/v1';
  }
  return 'https://api.creem.io/v1';
}

function getCreemProductId(planId, packId) {
  if (packId) {
    const packMap = {
      doc_investigative_pack: process.env.CREEM_PRODUCT_PACK_DOC,
      motion_3d_pack: process.env.CREEM_PRODUCT_PACK_3D
    };
    return packMap[packId] || null;
  }
  const planMap = {
    creator_monthly: process.env.CREEM_PRODUCT_CREATOR_MONTHLY,
    creator_annual: process.env.CREEM_PRODUCT_CREATOR_ANNUAL,
    pro_monthly: process.env.CREEM_PRODUCT_PRO_MONTHLY,
    pro_annual: process.env.CREEM_PRODUCT_PRO_ANNUAL
  };
  return planMap[planId] || null;
}

async function createCreemCheckoutSession({ user, planId = null, packId = null, origin = 'http://localhost:3000', returnTo = 'export' }) {
  const isPack = Boolean(packId && ASSET_PACKS[packId]);
  const plan = !isPack && planId && PLANS[planId] && planId !== 'free' ? PLANS[planId] : null;

  if (!isPack && !plan) {
    return { ok: false, status: 400, error: 'Select a valid paid plan or asset pack.' };
  }

  const disclosure = isPack ? getPackDisclosure(packId) : getBillingDisclosure(plan.id);
  const successUrl = `${origin}/?rg_checkout_status=success&rg_return=${encodeURIComponent(returnTo)}&planId=${encodeURIComponent(plan ? plan.id : '')}&packId=${encodeURIComponent(packId || '')}`;
  const productId = getCreemProductId(plan ? plan.id : null, packId);

  if (!isCreemConfigured() || !productId) {
    const testSessionId = 'ch_test_' + crypto.randomBytes(10).toString('hex');
    return {
      ok: true,
      mode: 'test_sandbox',
      provider: 'creem',
      sessionId: testSessionId,
      planId: plan ? plan.id : null,
      packId: packId || null,
      disclosure,
      checkoutUrl: null
    };
  }

  const resp = await fetch(`${getCreemApiBase()}/checkouts`, {
    method: 'POST',
    headers: {
      'x-api-key': process.env.CREEM_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      product_id: productId,
      success_url: successUrl,
      customer: { email: user.email },
      metadata: {
        userId: user.id,
        planId: plan ? plan.id : '',
        packId: packId || ''
      }
    })
  });

  const data = await resp.json();
  if (!resp.ok) {
    return { ok: false, status: resp.status, error: data?.message || 'Creem checkout creation failed.' };
  }

  return {
    ok: true,
    mode: 'creem',
    provider: 'creem',
    sessionId: data.id,
    checkoutUrl: data.checkout_url,
    planId: plan ? plan.id : null,
    packId: packId || null,
    disclosure
  };
}

function verifyCreemWebhookSignature(rawBody, sigHeader, secret = process.env.CREEM_WEBHOOK_SECRET) {
  if (!secret) return { ok: true, skipped: true };
  if (!sigHeader || !rawBody) return { ok: false, error: 'Missing Creem signature or payload.' };

  const payload = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody);
  const expected = crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(String(sigHeader).trim(), 'hex');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { ok: false, error: 'Invalid Creem webhook signature.' };
  }
  return { ok: true };
}

module.exports = {
  isCreemConfigured,
  getCreemApiBase,
  createCreemCheckoutSession,
  verifyCreemWebhookSignature
};

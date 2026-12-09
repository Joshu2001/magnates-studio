'use strict';

const crypto = require('crypto');
const { PLANS, ASSET_PACKS, getBillingDisclosure, getPackDisclosure } = require('./pricing-config');

const STRIPE_API_BASE = 'https://api.stripe.com/v1';

function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function getStripePriceId(planId) {
  const map = {
    creator_monthly: process.env.STRIPE_PRICE_CREATOR_MONTHLY,
    creator_annual: process.env.STRIPE_PRICE_CREATOR_ANNUAL,
    pro_monthly: process.env.STRIPE_PRICE_PRO_MONTHLY,
    pro_annual: process.env.STRIPE_PRICE_PRO_ANNUAL
  };
  return map[planId] || null;
}

function encodeFormBody(obj) {
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined && val !== null) {
      params.append(key, String(val));
    }
  }
  return params.toString();
}

async function createCheckoutSession({ user, planId = null, packId = null, origin = 'http://localhost:3000', returnTo = 'export' }) {
  const isPack = Boolean(packId && ASSET_PACKS[packId]);
  const plan = !isPack && planId && PLANS[planId] && planId !== 'free' ? PLANS[planId] : null;

  if (!isPack && !plan) {
    return { ok: false, status: 400, error: 'Select a valid paid plan or asset pack.' };
  }

  const disclosure = isPack ? getPackDisclosure(packId) : getBillingDisclosure(plan.id);
  const successUrl = `${origin}/?rg_checkout_status=success&rg_return=${encodeURIComponent(returnTo)}&planId=${encodeURIComponent(plan ? plan.id : '')}&packId=${encodeURIComponent(packId || '')}`;
  const cancelUrl = `${origin}/?rg_checkout_status=canceled&rg_return=${encodeURIComponent(returnTo)}`;

  // Sandbox / test checkout mode when STRIPE_SECRET_KEY is not configured
  if (!isStripeConfigured()) {
    const testSessionId = 'cs_test_' + crypto.randomBytes(10).toString('hex');
    return {
      ok: true,
      mode: 'test_sandbox',
      sessionId: testSessionId,
      planId: plan ? plan.id : null,
      packId: packId || null,
      disclosure,
      checkoutUrl: null
    };
  }

  // Live Stripe Checkout Session creation via REST API
  const priceId = plan ? getStripePriceId(plan.id) : null;
  const payload = {
    mode: isPack ? 'payment' : 'subscription',
    success_url: `${successUrl}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl,
    client_reference_id: user.id,
    customer_email: user.email,
    'automatic_tax[enabled]': 'true',
    'metadata[userId]': user.id,
    'metadata[planId]': plan ? plan.id : '',
    'metadata[packId]': packId || ''
  };

  if (priceId) {
    payload['line_items[0][price]'] = priceId;
    payload['line_items[0][quantity]'] = 1;
  } else {
    const item = isPack ? ASSET_PACKS[packId] : plan;
    payload['line_items[0][price_data][currency]'] = 'usd';
    payload['line_items[0][price_data][unit_amount]'] = item.priceCents;
    payload['line_items[0][price_data][product_data][name]'] = item.name;
    if (!isPack) {
      payload['line_items[0][price_data][recurring][interval]'] = plan.billingInterval;
    }
    payload['line_items[0][quantity]'] = 1;
  }

  const resp = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: encodeFormBody(payload)
  });
  const data = await resp.json();
  if (!resp.ok) {
    return { ok: false, status: resp.status, error: data?.error?.message || 'Stripe Checkout creation failed.' };
  }

  return {
    ok: true,
    mode: 'stripe',
    sessionId: data.id,
    checkoutUrl: data.url,
    planId: plan ? plan.id : null,
    packId: packId || null,
    disclosure
  };
}

async function createCustomerPortalSession({ stripeCustomerId, origin = 'http://localhost:3000' }) {
  if (!isStripeConfigured() || !stripeCustomerId) {
    return { ok: true, mode: 'test_sandbox', portalUrl: null };
  }
  const resp = await fetch(`${STRIPE_API_BASE}/billing_portal/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: encodeFormBody({
      customer: stripeCustomerId,
      return_url: `${origin}/`
    })
  });
  const data = await resp.json();
  if (!resp.ok) {
    return { ok: false, status: resp.status, error: data?.error?.message || 'Could not open billing portal.' };
  }
  return { ok: true, mode: 'stripe', portalUrl: data.url };
}

function verifyStripeWebhookSignature(rawBody, sigHeader, secret = process.env.STRIPE_WEBHOOK_SECRET) {
  if (!secret) return { ok: true, skipped: true };
  if (!sigHeader || !rawBody) return { ok: false, error: 'Missing Stripe signature or payload.' };

  const parts = String(sigHeader)
    .split(',')
    .reduce((acc, part) => {
      const [k, v] = part.split('=');
      if (k && v) acc[k.trim()] = v.trim();
      return acc;
    }, {});

  if (!parts.t || !parts.v1) return { ok: false, error: 'Malformed Stripe-Signature header.' };
  const signedPayload = `${parts.t}.${Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(parts.v1, 'hex');
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { ok: false, error: 'Invalid Stripe webhook signature.' };
  }
  return { ok: true };
}

module.exports = {
  isStripeConfigured,
  createCheckoutSession,
  createCustomerPortalSession,
  verifyStripeWebhookSignature
};

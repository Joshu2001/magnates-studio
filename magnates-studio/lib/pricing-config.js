'use strict';

/**
 * Canonical Regaarder pricing, plan entitlements, and asset-rights definitions.
 * All prices are in USD cents and represent initial launch hypotheses.
 */

const PLANS = Object.freeze({
  free: {
    id: 'free',
    name: 'Free',
    tagline: 'Try the editor, save locally, and export with a Regaarder watermark',
    priceCents: 0,
    monthlyEquivalentCents: 0,
    billingInterval: null,
    discountPercent: 0,
    watermark: true,
    maxResolution: 720,
    monthlyExportAllowance: 5,
    monthlyPremiumAssetAllowance: 0,
    cloudProjectsLimit: 1,
    advanced3dControls: false,
    brandPresets: false,
    commercialRights: 'personal_watermarked',
    badgeLabel: 'Free'
  },
  creator_monthly: {
    id: 'creator_monthly',
    name: 'Creator',
    tagline: 'Clean HD exports, core templates, and cloud sync for solo creators',
    priceCents: 1999,
    monthlyEquivalentCents: 1999,
    billingInterval: 'month',
    discountPercent: 0,
    watermark: false,
    maxResolution: 1080,
    monthlyExportAllowance: 30,
    monthlyPremiumAssetAllowance: 10,
    cloudProjectsLimit: 25,
    advanced3dControls: false,
    brandPresets: false,
    commercialRights: 'creator_commercial',
    badgeLabel: 'Creator'
  },
  creator_annual: {
    id: 'creator_annual',
    name: 'Creator (Annual)',
    tagline: 'Same Creator entitlements, prepaid annually (2 months free)',
    priceCents: 19999,
    monthlyEquivalentCents: 1667,
    billingInterval: 'year',
    discountPercent: 17,
    watermark: false,
    maxResolution: 1080,
    monthlyExportAllowance: 30,
    monthlyPremiumAssetAllowance: 10,
    cloudProjectsLimit: 25,
    advanced3dControls: false,
    brandPresets: false,
    commercialRights: 'creator_commercial',
    badgeLabel: 'Creator'
  },
  pro_monthly: {
    id: 'pro_monthly',
    name: 'Pro',
    tagline: '4K exports, advanced 3D controls, brand presets, and broader asset access',
    priceCents: 3999,
    monthlyEquivalentCents: 3999,
    billingInterval: 'month',
    discountPercent: 0,
    watermark: false,
    maxResolution: 2160,
    monthlyExportAllowance: 120,
    monthlyPremiumAssetAllowance: 50,
    cloudProjectsLimit: 200,
    advanced3dControls: true,
    brandPresets: true,
    commercialRights: 'pro_commercial',
    badgeLabel: 'Pro'
  },
  pro_annual: {
    id: 'pro_annual',
    name: 'Pro (Annual)',
    tagline: 'Same Pro entitlements, prepaid annually (2 months free)',
    priceCents: 39999,
    monthlyEquivalentCents: 3333,
    billingInterval: 'year',
    discountPercent: 17,
    watermark: false,
    maxResolution: 2160,
    monthlyExportAllowance: 120,
    monthlyPremiumAssetAllowance: 50,
    cloudProjectsLimit: 200,
    advanced3dControls: true,
    brandPresets: true,
    commercialRights: 'pro_commercial',
    badgeLabel: 'Pro'
  }
});

const LICENSE_TYPES = Object.freeze({
  free_standard: {
    id: 'free_standard',
    label: 'Free Template',
    commercialRights: true,
    attributionRequired: false,
    summary: 'Editable and exportable for free (watermarked on Free plan; clean on paid plans).'
  },
  creator_included: {
    id: 'creator_included',
    label: 'Included in Creator',
    commercialRights: true,
    attributionRequired: false,
    summary: 'Previewable in draft mode for free. Clean export requires Creator, Pro, or matching pack.'
  },
  pro_included: {
    id: 'pro_included',
    label: 'Included in Pro',
    commercialRights: true,
    attributionRequired: false,
    summary: 'Previewable in draft mode for free. Clean export and 4K controls require Pro.'
  },
  pack_one_time: {
    id: 'pack_one_time',
    label: 'One-Time Asset Pack',
    commercialRights: true,
    attributionRequired: false,
    summary: 'Licensed per pack for commercial YouTube & social exports without a subscription.'
  },
  stock_restricted: {
    id: 'stock_restricted',
    label: 'Bundled Stock Media',
    commercialRights: true,
    attributionRequired: false,
    summary: 'Licensed only as part of an exported Regaarder video. Standalone stock extraction is prohibited.'
  }
});

const TIER_RANK = Object.freeze({
  free: 0,
  creator: 1,
  pro: 2
});

function formatUsd(cents) {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

function getBillingDisclosure(planId) {
  const plan = PLANS[planId] || PLANS.free;
  if (!plan.billingInterval) {
    return {
      planId: plan.id,
      billedToday: '$0',
      monthlyEquivalent: '$0/mo',
      intervalLabel: 'Free forever',
      renewalSummary: 'No automatic charges. Upgrade anytime for clean HD/4K exports.',
      cancellationPolicy: 'No subscription required.',
      refundPolicy: 'Not applicable.'
    };
  }

  const billedToday = formatUsd(plan.priceCents);
  const monthlyEquivalent = `${formatUsd(plan.monthlyEquivalentCents)}/mo`;
  const isAnnual = plan.billingInterval === 'year';

  return {
    planId: plan.id,
    billedToday,
    monthlyEquivalent,
    intervalLabel: isAnnual ? `${billedToday}/year, billed annually` : `${billedToday}/month, billed monthly`,
    discountPercent: plan.discountPercent,
    renewalSummary: isAnnual
      ? `Renews annually at ${billedToday}/year unless canceled before the renewal date.`
      : `Renews monthly at ${billedToday}/month unless canceled before the next billing cycle.`,
    cancellationPolicy: 'Cancel anytime in Account Settings; access continues through the end of the paid period.',
    refundPolicy: 'Taxes calculated at checkout where applicable. Eligible for 7-day refund if no clean exports were consumed.'
  };
}

function getPlanCatalog() {
  return Object.values(PLANS).map((plan) => ({
    ...plan,
    disclosure: getBillingDisclosure(plan.id)
  }));
}

function normalizeTier(tier) {
  if (tier === 'pro' || tier === 'creator' || tier === 'free') return tier;
  return 'free';
}

function getAssetRightsMetadata(item = {}) {
  const tier = normalizeTier(item.tier);
  const defaultLicense =
    tier === 'pro' ? 'pro_included' : tier === 'creator' ? 'creator_included' : 'free_standard';
  const licenseId = LICENSE_TYPES[item.licenseType] ? item.licenseType : defaultLicense;
  const license = LICENSE_TYPES[licenseId];

  return {
    id: item.id || item.tplId || 'unknown',
    title: item.title || item.name || 'Untitled asset',
    tier,
    tierLabel: tier === 'pro' ? 'Pro' : tier === 'creator' ? 'Creator' : 'Free',
    licenseType: license.id,
    licenseLabel: license.label,
    commercialRights: item.commercialRights !== undefined ? Boolean(item.commercialRights) : license.commercialRights,
    attributionRequired:
      item.attributionRequired !== undefined ? Boolean(item.attributionRequired) : license.attributionRequired,
    previewMode: tier === 'free' ? 'full_free' : 'watermarked_draft',
    packId: item.packId || null,
    summary: item.rightsSummary || license.summary
  };
}

const ASSET_PACKS = Object.freeze({
  doc_investigative_pack: {
    id: 'doc_investigative_pack',
    name: 'Documentary & Investigative Pack',
    tagline: 'One-time license for maps, dossiers, evidence boards, and courtroom visuals',
    priceCents: 2900,
    billingInterval: 'one_time',
    licenseType: 'pack_one_time',
    commercialRights: true
  },
  motion_3d_pack: {
    id: 'motion_3d_pack',
    name: 'Spatial 3D Motion Pack',
    tagline: 'One-time license for 3D scene templates and parallax rigs without a subscription',
    priceCents: 3900,
    billingInterval: 'one_time',
    licenseType: 'pack_one_time',
    commercialRights: true
  }
});

function getPackDisclosure(packId) {
  const pack = ASSET_PACKS[packId];
  if (!pack) return null;
  const billedToday = formatUsd(pack.priceCents);
  return {
    packId: pack.id,
    billedToday,
    intervalLabel: `${billedToday} one-time purchase`,
    renewalSummary: 'No recurring charges. Perpetual commercial export license for included pack assets.',
    cancellationPolicy: 'One-time purchase; no subscription to cancel.',
    refundPolicy: 'Taxes calculated at checkout where applicable. Eligible for 7-day refund if no pack assets were exported.'
  };
}

function getAssetPackCatalog() {
  return Object.values(ASSET_PACKS).map((pack) => ({
    ...pack,
    disclosure: getPackDisclosure(pack.id)
  }));
}

module.exports = {
  PLANS,
  ASSET_PACKS,
  LICENSE_TYPES,
  TIER_RANK,
  formatUsd,
  getBillingDisclosure,
  getPlanCatalog,
  getPackDisclosure,
  getAssetPackCatalog,
  normalizeTier,
  getAssetRightsMetadata
};

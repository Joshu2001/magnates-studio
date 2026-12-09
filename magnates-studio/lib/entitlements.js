'use strict';

const {
  PLANS,
  TIER_RANK,
  getBillingDisclosure,
  getAssetRightsMetadata
} = require('./pricing-config');

function getUserTierRank(planId) {
  if (planId === 'pro_monthly' || planId === 'pro_annual') return TIER_RANK.pro;
  if (planId === 'creator_monthly' || planId === 'creator_annual') return TIER_RANK.creator;
  return TIER_RANK.free;
}

/**
 * Resolve a user's effective entitlements from their plan, owned packs, and current monthly usage.
 */
function resolveUserEntitlements(user = null, usage = {}) {
  const isAuthenticated = Boolean(user && user.id);
  const planId = isAuthenticated && PLANS[user.planId] ? user.planId : 'free';
  const plan = PLANS[planId];
  const ownedPacks = Array.isArray(user?.ownedPacks) ? user.ownedPacks : [];

  const exportsUsedThisMonth = Math.max(0, Number(usage?.exportsThisMonth) || 0);
  const premiumAssetsUsedThisMonth = Math.max(0, Number(usage?.premiumAssetsThisMonth) || 0);

  return {
    isAuthenticated,
    userId: isAuthenticated ? user.id : null,
    planId: plan.id,
    planName: plan.name,
    tierRank: getUserTierRank(plan.id),
    watermarkRequired: plan.watermark,
    maxResolution: plan.maxResolution,
    monthlyExportAllowance: plan.monthlyExportAllowance,
    exportsUsedThisMonth,
    remainingExports: Math.max(0, plan.monthlyExportAllowance - exportsUsedThisMonth),
    monthlyPremiumAssetAllowance: plan.monthlyPremiumAssetAllowance,
    premiumAssetsUsedThisMonth,
    remainingPremiumAssets: Math.max(0, plan.monthlyPremiumAssetAllowance - premiumAssetsUsedThisMonth),
    cloudProjectsLimit: isAuthenticated ? plan.cloudProjectsLimit : 0,
    advanced3dControls: plan.advanced3dControls,
    brandPresets: plan.brandPresets,
    commercialRights: plan.commercialRights,
    ownedPacks,
    billingDisclosure: getBillingDisclosure(plan.id)
  };
}

/**
 * Evaluate whether a project (with its used templates/stock assets) can be exported cleanly
 * or in free watermarked mode, and return explicit asset-rights disclosures.
 */
function evaluateProjectExportEntitlement(user = null, usage = {}, options = {}) {
  const entitlements = resolveUserEntitlements(user, usage);
  const requestedResolution = Math.max(480, Number(options.requestedResolution) || 1080);
  const rawAssets = Array.isArray(options.assets) ? options.assets : [];
  const assetRightsSummary = rawAssets.map((asset) => getAssetRightsMetadata(asset));

  const missingEntitlements = [];
  let highestRequiredTier = 'free';

  for (const asset of assetRightsSummary) {
    const requiredRank = TIER_RANK[asset.tier] ?? 0;
    const ownedViaPack = Boolean(asset.packId && entitlements.ownedPacks.includes(asset.packId));

    if (requiredRank > entitlements.tierRank && !ownedViaPack) {
      missingEntitlements.push({
        assetId: asset.id,
        assetTitle: asset.title,
        requiredTier: asset.tier,
        licenseType: asset.licenseType,
        packId: asset.packId,
        reason: `${asset.title} requires ${asset.tierLabel} access${asset.packId ? ` or ${asset.packId}` : ''}.`
      });
      if (TIER_RANK[asset.tier] > TIER_RANK[highestRequiredTier]) {
        highestRequiredTier = asset.tier;
      }
    }
  }

  const resolutionExceedsPlan = requestedResolution > entitlements.maxResolution;
  if (resolutionExceedsPlan && highestRequiredTier !== 'pro') {
    highestRequiredTier = requestedResolution > 1080 ? 'pro' : 'creator';
  }

  const hasRemainingExports = entitlements.remainingExports > 0;
  const requiresAuth = !entitlements.isAuthenticated && (requestedResolution > 720 || missingEntitlements.length > 0);

  // Free watermarked export is allowed when the user has export allowance left
  // and isn't requesting a blocked clean-only output without fallback.
  const canExportFreeWatermarked = hasRemainingExports;
  const canExportClean =
    entitlements.isAuthenticated &&
    !entitlements.watermarkRequired &&
    !resolutionExceedsPlan &&
    missingEntitlements.length === 0 &&
    hasRemainingExports;

  let recommendedPlan = null;
  if (!canExportClean) {
    if (highestRequiredTier === 'pro' || requestedResolution > 1080) {
      recommendedPlan = 'pro_annual';
    } else if (highestRequiredTier === 'creator' || entitlements.watermarkRequired || resolutionExceedsPlan) {
      recommendedPlan = 'creator_annual';
    }
  }

  return {
    entitlements,
    requestedResolution,
    maxAllowedResolution: entitlements.maxResolution,
    watermarkRequired: !canExportClean,
    canExportClean,
    canExportFreeWatermarked,
    requiresAuth,
    resolutionExceedsPlan,
    missingEntitlements,
    recommendedPlan,
    recommendedPlanDisclosure: recommendedPlan ? getBillingDisclosure(recommendedPlan) : null,
    assetRightsSummary
  };
}

module.exports = {
  getUserTierRank,
  resolveUserEntitlements,
  evaluateProjectExportEntitlement
};

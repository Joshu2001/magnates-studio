(() => {
  'use strict';

  const TIER_RANK = { free: 0, creator: 1, pro: 2 };

  function getActiveTemplate() {
    const tpl = window.topCustomizerState?.currentTpl || null;
    if (tpl && window.RegaarderEntitlements?.enrichTemplateMetadata) {
      window.RegaarderEntitlements.enrichTemplateMetadata(tpl);
    }
    return tpl;
  }

  function getDraftState() {
    const entitlements = window.RegaarderEntitlements?.getEntitlements?.() || {
      planId: 'free',
      tierRank: 0,
      watermarkRequired: true,
      advanced3dControls: false
    };
    const tpl = getActiveTemplate();
    const requiredTier = tpl?.tier || 'free';
    const requiredRank = TIER_RANK[requiredTier] ?? 0;
    const userRank = entitlements.tierRank ?? 0;
    const isPaidTemplateDraft = Boolean(tpl && requiredRank > userRank);

    return {
      entitlements,
      template: tpl,
      requiredTier,
      requiredTierLabel: requiredTier === 'pro' ? 'Pro' : requiredTier === 'creator' ? 'Creator' : 'Free',
      isPaidTemplateDraft,
      showCornerWatermark: Boolean(entitlements.watermarkRequired || isPaidTemplateDraft),
      showDiagonalDraft: isPaidTemplateDraft
    };
  }

  let planModal = null;
  function openPlanInfoModal(highlightTier = 'creator') {
    if (!planModal) {
      planModal = document.createElement('div');
      planModal.id = 'rm-plan-info-modal';
      planModal.className = 'rm-auth-backdrop';
      planModal.setAttribute('role', 'dialog');
      planModal.setAttribute('aria-modal', 'true');
      planModal.innerHTML = `
        <div class="rm-auth-card" style="max-width:460px;">
          <button type="button" class="rm-auth-close" data-plan-close aria-label="Close">&times;</button>
          <div class="rm-auth-brand">
            <img src="/assets/regaarder-ribbon.svg" alt="" width="34" height="20">
            <span>REGAARDER <em>PLANS</em></span>
          </div>
          <h3 class="rm-auth-title" data-plan-title>Draft Preview Mode</h3>
          <p class="rm-auth-sub" data-plan-sub>You can explore and edit freely. Clean, unwatermarked exports and Pro controls require a matching plan.</p>
          <div data-plan-cards style="display:grid;gap:10px;margin:14px 0;"></div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
            <button type="button" class="rm-fx-btn-reset" data-plan-close>Continue Editing Draft</button>
          </div>
        </div>
      `;
      document.body.appendChild(planModal);
      planModal.addEventListener('click', (e) => {
        if (e.target === planModal || e.target.closest('[data-plan-close]')) {
          planModal.classList.remove('is-open');
        }
      });
    }

    const tierLabel = highlightTier === 'pro' ? 'Pro' : 'Creator';
    planModal.querySelector('[data-plan-title]').textContent = `${tierLabel} Entitlement`;
    planModal.querySelector('[data-plan-sub]').textContent =
      `Editing and previewing in Draft Mode is free. Clean exports without the Regaarder watermark require ${tierLabel} (or a matching one-time pack).`;

    const cardsEl = planModal.querySelector('[data-plan-cards]');
    const plans = window.RegaarderEntitlements?.getPlans?.() || [];
    const relevant = plans.filter((p) => p.id.startsWith(highlightTier === 'pro' ? 'pro_' : 'creator_'));
    const displayPlans = relevant.length
      ? relevant
      : [
          {
            name: `${tierLabel} Monthly`,
            disclosure: {
              intervalLabel: highlightTier === 'pro' ? '$24/month, billed monthly' : '$12/month, billed monthly',
              renewalSummary: 'Cancel anytime.'
            }
          },
          {
            name: `${tierLabel} Annual`,
            disclosure: {
              intervalLabel: highlightTier === 'pro' ? '$240/year ($20/mo, 17% off)' : '$120/year ($10/mo, 17% off)',
              renewalSummary: 'Billed annually. Cancel anytime.'
            }
          }
        ];

    cardsEl.innerHTML = displayPlans
      .map(
        (p) => `
        <div style="padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(167,139,250,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:700;color:#f8fafc;">
            <span>${p.name}</span>
            <span style="color:#c4b5fd;">${p.disclosure?.intervalLabel || ''}</span>
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-top:4px;">${p.disclosure?.renewalSummary || ''}</div>
        </div>
      `
      )
      .join('');

    planModal.classList.add('is-open');
  }

  function applyWatermarkToStage(stageEl, draftState) {
    if (!stageEl) return;
    if (getComputedStyle(stageEl).position === 'static') {
      stageEl.style.position = 'relative';
    }

    let overlay = stageEl.querySelector(':scope > .rm-stage-watermark-overlay');
    if (!draftState.showCornerWatermark) {
      if (overlay) overlay.remove();
    } else {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'rm-stage-watermark-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        stageEl.appendChild(overlay);
      }

      const diagHtml = draftState.showDiagonalDraft
        ? `<div class="rm-stage-watermark-diagonal">
            <span>REGAARDER · PREVIEW</span><span>REGAARDER · PREVIEW</span><span>REGAARDER · PREVIEW</span>
            <span>REGAARDER · PREVIEW</span><span>REGAARDER · PREVIEW</span><span>REGAARDER · PREVIEW</span>
          </div>`
        : '';

      const cornerHtml = `
        <div class="rm-stage-watermark-corner">
          <img src="/assets/regaarder-ribbon.svg" alt="">
          <span>REGAARDER</span>
        </div>
      `;

      overlay.innerHTML = `${diagHtml}${cornerHtml}`;
    }

    let pill = stageEl.querySelector(':scope > .rm-stage-draft-pill');
    if (!draftState.isPaidTemplateDraft) {
      if (pill) pill.remove();
    } else {
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'rm-stage-draft-pill';
        stageEl.appendChild(pill);
      }
      pill.innerHTML = `
        <span>${draftState.requiredTierLabel} Draft · Clean export requires ${draftState.requiredTierLabel}</span>
        <button type="button" data-draft-plan-btn>See plan</button>
      `;
      const btn = pill.querySelector('[data-draft-plan-btn]');
      if (btn) {
        btn.onclick = (e) => {
          e.stopPropagation();
          openPlanInfoModal(draftState.requiredTier);
        };
      }
    }
  }

  function syncStageWatermarks() {
    const draftState = getDraftState();
    const modalStage = document.getElementById('tpl-modal-preview-stage');
    if (modalStage) applyWatermarkToStage(modalStage, draftState);

    const mainCanvasWrap = document.getElementById('previewCanvas')?.parentElement;
    if (mainCanvasWrap) applyWatermarkToStage(mainCanvasWrap, draftState);
  }

  function syncInspectorProGating() {
    const draftState = getDraftState();
    const hasProControls = Boolean(draftState.entitlements.advanced3dControls);

    // Gate Pro-only precision/3D drawers inside the standardized 4-tab inspector
    // without touching RegaarderContextualToolbar or core free editing controls.
    const proTargets = document.querySelectorAll('.rm-precision-drawer, [data-pro-feature]');
    for (const el of proTargets) {
      el.classList.add('rm-pro-gated-control');
      el.dataset.rmProLocked = String(!hasProControls);

      const headerTarget = el.tagName === 'DETAILS' ? el.querySelector('summary') : el;
      if (!headerTarget) continue;

      let badge = headerTarget.querySelector('.rm-pro-gate-badge');
      if (hasProControls) {
        if (badge) badge.remove();
      } else if (!badge) {
        badge = document.createElement('button');
        badge.type = 'button';
        badge.className = 'rm-pro-gate-badge';
        badge.textContent = 'Pro';
        badge.title = 'Advanced 3D & precision controls unlock in Pro';
        badge.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openPlanInfoModal('pro');
        });
        headerTarget.appendChild(badge);
      }
    }
  }

  function sync() {
    syncStageWatermarks();
    syncInspectorProGating();
  }

  window.RegaarderDraftMode = {
    sync,
    getDraftState,
    openPlanInfoModal
  };

  window.addEventListener('regaarder:entitlements-updated', sync);
  document.addEventListener('DOMContentLoaded', () => {
    sync();
    new MutationObserver(() => sync()).observe(document.body, { childList: true, subtree: true });
  });
})();

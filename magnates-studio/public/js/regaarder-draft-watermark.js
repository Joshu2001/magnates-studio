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
  let selectedInterval = 'monthly';

  async function startPlanCheckout(planId) {
    window.RegaarderAnalytics?.track?.('checkout_started', { planId });
    const proceed = async () => {
      try {
        const res = await fetch('/api/billing/checkout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId, returnTo: 'export' })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          alert(data.error || 'Could not start checkout.');
          return;
        }
        if (data.mode === 'stripe' && data.checkoutUrl) {
          window.location.assign(data.checkoutUrl);
          return;
        }
        // Test sandbox checkout completion
        const compRes = await fetch('/api/billing/checkout/complete-test', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId })
        });
        const compData = await compRes.json();
        if (compRes.ok && compData.success) {
          await window.RegaarderEntitlements?.refresh?.();
          window.RegaarderAnalytics?.track?.('checkout_completed', { planId, mode: 'test_sandbox' });
          if (planModal) planModal.classList.remove('is-open');
          sync();
          if (typeof window.openExportStudioModal === 'function') {
            window.openExportStudioModal();
          } else {
            window.RegaarderExportDecision?.refresh?.();
          }
        }
      } catch (err) {
        console.error('[RegaarderBilling] Checkout error:', err);
      }
    };

    if (!window.RegaarderEntitlements?.getUser?.()) {
      window.RegaarderEntitlements?.requireAuthForAction?.(
        'Create an account to complete checkout and keep your plan synced across devices.',
        proceed
      );
      return;
    }
    await proceed();
  }

  function openPlanInfoModal(highlightTier = 'creator') {
    if (!planModal) {
      planModal = document.createElement('div');
      planModal.id = 'rm-plan-info-modal';
      planModal.className = 'rm-auth-backdrop';
      planModal.setAttribute('role', 'dialog');
      planModal.setAttribute('aria-modal', 'true');
      planModal.innerHTML = `
        <div class="rm-auth-card" style="max-width:480px;">
          <button type="button" class="rm-auth-close" data-plan-close aria-label="Close">&times;</button>
          <div class="rm-auth-brand">
            <img src="/assets/regaarder-ribbon.svg" alt="" width="34" height="20">
            <span>REGAARDER <em>PLANS</em></span>
          </div>
          <h3 class="rm-auth-title" data-plan-title>Draft Preview Mode</h3>
          <p class="rm-auth-sub" data-plan-sub>You can explore and edit freely. Clean, unwatermarked exports and Pro controls require a matching plan.</p>
          <div style="display:flex;gap:6px;margin:10px 0;" data-plan-interval-toggle>
            <button type="button" data-interval="monthly" style="flex:1;padding:6px 10px;border-radius:8px;border:1px solid rgba(167,139,250,0.45);background:rgba(130,60,240,0.22);color:#fff;font-size:11.5px;font-weight:700;cursor:pointer;">Monthly</button>
            <button type="button" data-interval="annual" style="flex:1;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#cbd5e1;font-size:11.5px;font-weight:600;cursor:pointer;">Annual (Save 17%)</button>
          </div>
          <div data-plan-cards style="display:grid;gap:10px;margin:10px 0;"></div>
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

    const renderCards = () => {
      const tierLabel = highlightTier === 'pro' ? 'Pro' : 'Creator';
      planModal.querySelector('[data-plan-title]').textContent = `${tierLabel} Entitlement`;
      planModal.querySelector('[data-plan-sub]').textContent =
        `Editing and previewing in Draft Mode is free. Clean exports without the Regaarder watermark require ${tierLabel} (or a matching one-time pack).`;

      planModal.querySelectorAll('[data-interval]').forEach((btn) => {
        const active = btn.dataset.interval === selectedInterval;
        btn.style.background = active ? 'rgba(130,60,240,0.28)' : 'rgba(255,255,255,0.04)';
        btn.style.borderColor = active ? 'rgba(167,139,250,0.55)' : 'rgba(255,255,255,0.12)';
        btn.style.color = active ? '#ffffff' : '#cbd5e1';
        btn.onclick = () => {
          selectedInterval = btn.dataset.interval;
          renderCards();
        };
      });

      const cardsEl = planModal.querySelector('[data-plan-cards]');
      const plans = window.RegaarderEntitlements?.getPlans?.() || [];
      const suffix = selectedInterval === 'annual' ? '_annual' : '_monthly';
      const targetId = `${highlightTier === 'pro' ? 'pro' : 'creator'}${suffix}`;
      const matched = plans.find((p) => p.id === targetId);
      const p = matched || {
        id: targetId,
        name: `${tierLabel} (${selectedInterval === 'annual' ? 'Annual' : 'Monthly'})`,
        disclosure: {
          billedToday: highlightTier === 'pro' ? (selectedInterval === 'annual' ? '$240' : '$24') : (selectedInterval === 'annual' ? '$120' : '$12'),
          intervalLabel: highlightTier === 'pro'
            ? (selectedInterval === 'annual' ? '$240/year, billed annually' : '$24/month, billed monthly')
            : (selectedInterval === 'annual' ? '$120/year, billed annually' : '$12/month, billed monthly'),
          monthlyEquivalent: highlightTier === 'pro' ? (selectedInterval === 'annual' ? '$20/mo' : '$24/mo') : (selectedInterval === 'annual' ? '$10/mo' : '$12/mo'),
          renewalSummary: 'Cancel anytime before renewal.',
          refundPolicy: 'Taxes calculated at checkout where applicable.'
        }
      };

      cardsEl.innerHTML = `
        <div style="padding:12px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(167,139,250,0.34);display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;color:#f8fafc;">
            <span>${p.name}</span>
            <span style="color:#c4b5fd;">${p.disclosure?.intervalLabel || ''}</span>
          </div>
          <div style="font-size:11.5px;color:#e2e8f0;font-weight:600;">Total billed today: ${p.disclosure?.billedToday || ''}${selectedInterval === 'annual' ? ` (${p.disclosure?.monthlyEquivalent || ''} equivalent · Save 17%)` : ''}</div>
          <div style="font-size:10.5px;color:#94a3b8;">${p.disclosure?.renewalSummary || ''} ${p.disclosure?.refundPolicy || ''}</div>
          <button type="button" data-checkout-plan-btn="${p.id}" style="margin-top:4px;padding:8px 12px;border-radius:8px;border:0;background:linear-gradient(135deg,#8b5cf6 0%,#6d28d9 100%);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Continue to Checkout</button>
        </div>
      `;

      const checkoutBtn = cardsEl.querySelector('[data-checkout-plan-btn]');
      if (checkoutBtn) {
        checkoutBtn.onclick = () => startPlanCheckout(p.id);
      }
    };

    renderCards();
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
          <img src="${window.rgUrl ? window.rgUrl('/assets/regaarder-ribbon.svg') : '/assets/regaarder-ribbon.svg'}" alt="">
          <span>REGAARDER</span>
        </div>
      `;

      const overlaySig = `${draftState.showCornerWatermark}:${draftState.showDiagonalDraft}`;
      if (overlay.dataset.rmDraftSig !== overlaySig) {
        overlay.dataset.rmDraftSig = overlaySig;
        overlay.innerHTML = `${diagHtml}${cornerHtml}`;
      }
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
      const pillSig = `${draftState.requiredTier}`;
      if (pill.dataset.rmPillSig !== pillSig) {
        pill.dataset.rmPillSig = pillSig;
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

  let isSyncing = false;
  function sync() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      syncStageWatermarks();
      syncInspectorProGating();
    } finally {
      isSyncing = false;
    }
  }

  window.RegaarderDraftMode = {
    sync,
    getDraftState,
    openPlanInfoModal
  };

  window.addEventListener('regaarder:entitlements-updated', sync);
  document.addEventListener('DOMContentLoaded', () => {
    sync();
    let syncRaf = 0;
    const obs = new MutationObserver((records) => {
      if (isSyncing) return;
      const relevant = records.some((r) => {
        const t = r.target;
        if (!t || t.nodeType !== 1) return false;
        if (t.closest?.('.rm-stage-watermark-overlay, .rm-stage-draft-pill, .rm-pro-gate-badge')) return false;
        return true;
      });
      if (!relevant || syncRaf) return;
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0;
        sync();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  });
})();

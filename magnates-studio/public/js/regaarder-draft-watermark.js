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
  let selectedTier = 'creator';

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
        if (data.checkoutUrl) {
          window.location.assign(data.checkoutUrl);
          return;
        }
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

  function getPreviewThumbUrl() {
    try {
      const tpl = getActiveTemplate();
      if (tpl) {
        const snap = typeof window.tplGetSnapshot === 'function' ? window.tplGetSnapshot(tpl.id) : null;
        if (snap) return snap;
        if (tpl.defaultImage) return tpl.defaultImage;
      }
      const c = document.getElementById('previewCanvas');
      if (c && typeof c.toDataURL === 'function' && c.width > 0) {
        return c.toDataURL('image/jpeg', 0.75);
      }
    } catch (_) {}
    return window.rgUrl ? window.rgUrl('/boardroom_scene_hd_thumb.jpg') : '/boardroom_scene_hd_thumb.jpg';
  }

  function formatDurationLabel() {
    const sec = Math.max(0, Math.round(Number(window.duration) || 24));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `0:00 / ${m}:${String(s).padStart(2, '0')}`;
  }

  function openPlanInfoModal(highlightTier = 'creator', options = {}) {
    const isWatermarkUpgrade = options?.context === 'watermark';
    selectedTier = highlightTier === 'pro'
      ? 'pro'
      : (!isWatermarkUpgrade && highlightTier === 'free')
      ? 'free'
      : 'creator';
    let compareSplit = 50;
    if (!planModal) {
      planModal = document.createElement('div');
      planModal.id = 'rm-plan-info-modal';
      planModal.className = 'rm-auth-backdrop';
      planModal.setAttribute('role', 'dialog');
      planModal.setAttribute('aria-modal', 'true');
      planModal.innerHTML = `
        <div class="rg-pm-card">
          <button type="button" class="rg-pm-close" data-plan-close aria-label="Close">
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
          </button>
          <div class="rg-pm-header">
            <h3 class="rg-pm-title" data-plan-title>Upgrade to remove watermark</h3>
            <p class="rg-pm-sub" data-plan-sub>Choose a plan for clean, watermark-free exports</p>
          </div>
          <div class="rg-pm-grid">
            <div class="rg-pm-preview-col">
              <div class="rg-pm-compare" data-pm-compare aria-label="Watermark comparison slider">
                <img data-plan-preview-img-clean src="" alt="Clean watermark-free preview">
                <div class="rg-pm-wm-layer" data-pm-wm-layer>
                  <img data-plan-preview-img-wm src="" alt="">
                  <div class="rg-pm-wm-diag" aria-hidden="true"></div>
                  <div class="rg-pm-wm-badge" aria-hidden="true">Made with Regaarder Motion</div>
                </div>
                <div class="rg-pm-wm-divider" data-pm-divider aria-hidden="true"></div>
                <div class="rg-pm-compare-toggle" role="group" aria-label="Preview watermark toggle">
                  <button type="button" class="rg-pm-cmp-btn" data-pm-cmp="with" aria-pressed="false">With Watermark</button>
                  <button type="button" class="rg-pm-cmp-btn is-active" data-pm-cmp="free" aria-pressed="true">Watermark-Free</button>
                </div>
              </div>
              <div class="rg-pm-preview-caption">
                <div class="rg-pm-preview-heading" data-plan-preview-heading>Clean 1080p HD export</div>
                <div class="rg-pm-preview-meta" data-plan-preview-meta>Remove Regaarder Motion watermark</div>
              </div>
            </div>
            <div class="rg-pm-plans-col">
              <div class="rg-pm-interval-wrap">
                <div class="rg-pm-interval-toggle" data-plan-interval-toggle role="group" aria-label="Billing interval">
                  <button type="button" class="rg-pm-interval-btn" data-interval="monthly">Monthly</button>
                  <button type="button" class="rg-pm-interval-btn" data-interval="annual">Annual <span class="rg-pm-save-pill">Save 17%</span></button>
                </div>
              </div>
              <div class="rg-pm-tiers" data-plan-cards></div>
              <button type="button" class="rg-pm-cta" data-plan-primary-cta>Get Creator &middot; $12/mo &rarr;</button>
              <div class="rg-pm-disclosure" data-plan-disclosure>Total billed today: $12/month &middot; Cancel anytime</div>
            </div>
          </div>
          <div class="rg-pm-footer">
            <span class="rg-pm-secure">
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
                <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="#D9A84E" stroke-width="1.4" stroke-linecap="round"/>
                <rect x="3.2" y="7" width="9.6" height="6.8" rx="1.6" fill="#D9A84E" fill-opacity="0.22" stroke="#D9A84E" stroke-width="1.3"/>
              </svg>
              <span>Secure 256-bit SSL checkout</span>
            </span>
            <span data-plan-auth-footer>Already have an account? <button type="button" class="rg-pm-signin-btn" data-plan-signin>Sign in</button></span>
          </div>
        </div>
      `;
      document.body.appendChild(planModal);
      planModal.addEventListener('click', (e) => {
        if (e.target === planModal || e.target.closest('[data-plan-close]')) {
          planModal.classList.remove('is-open');
        }
      });

      const cmpEl = planModal.querySelector('[data-pm-compare]');
      const setSplit = (pct, activeSide) => {
        const clamped = Math.max(0, Math.min(100, pct));
        compareSplit = clamped;
        const wmLayer = planModal.querySelector('[data-pm-wm-layer]');
        const divider = planModal.querySelector('[data-pm-divider]');
        if (wmLayer) wmLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
        if (divider) {
          divider.style.left = `${clamped}%`;
          divider.style.opacity = (clamped <= 0.5 || clamped >= 99.5) ? '0' : '1';
        }
        const side = activeSide || (clamped > 50 ? 'with' : 'free');
        planModal.querySelectorAll('[data-pm-cmp]').forEach((btn) => {
          const on = btn.dataset.pmCmp === side;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', String(on));
        });
      };
      planModal._setCompareSplit = setSplit;

      planModal.querySelectorAll('[data-pm-cmp]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (btn.dataset.pmCmp === 'with') setSplit(100, 'with');
          else setSplit(0, 'free');
        });
      });

      if (cmpEl) {
        const updateFromClientX = (clientX) => {
          const r = cmpEl.getBoundingClientRect();
          if (!r.width) return;
          setSplit(((clientX - r.left) / r.width) * 100);
        };
        cmpEl.addEventListener('pointerdown', (e) => {
          if (e.target.closest('[data-pm-cmp]')) return;
          cmpEl.setPointerCapture?.(e.pointerId);
          updateFromClientX(e.clientX);
          const onMove = (ev) => updateFromClientX(ev.clientX);
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      }
    }

    const renderModal = () => {
      const titleEl = planModal.querySelector('[data-plan-title]');
      const subEl = planModal.querySelector('[data-plan-sub]');
      if (titleEl) {
        titleEl.textContent = isWatermarkUpgrade
          ? 'Upgrade to remove watermark'
          : (options?.title || 'Upgrade to remove watermark');
      }
      if (subEl) {
        subEl.textContent = isWatermarkUpgrade
          ? 'Choose a plan for clean, watermark-free exports'
          : (options?.subtitle || 'Choose a plan for clean, watermark-free exports');
      }

      const thumbUrl = getPreviewThumbUrl();
      const imgClean = planModal.querySelector('[data-plan-preview-img-clean]');
      const imgWm = planModal.querySelector('[data-plan-preview-img-wm]');
      if (imgClean) imgClean.src = thumbUrl;
      if (imgWm) imgWm.src = thumbUrl;

      const prevHead = planModal.querySelector('[data-plan-preview-heading]');
      const prevMeta = planModal.querySelector('[data-plan-preview-meta]');
      if (prevHead) {
        prevHead.textContent =
          selectedTier === 'free'
            ? 'Free export preview'
            : selectedTier === 'pro'
            ? 'Clean 4K UHD export'
            : 'Clean 1080p HD export';
      }
      if (prevMeta) {
        prevMeta.textContent =
          selectedTier === 'free'
            ? 'Watermark included · 720p export'
            : 'Remove Regaarder Motion watermark';
      }

      planModal.querySelectorAll('[data-interval]').forEach((btn) => {
        const active = btn.dataset.interval === selectedInterval;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
        btn.onclick = () => {
          selectedInterval = btn.dataset.interval;
          renderModal();
        };
      });

      const isAnnual = selectedInterval === 'annual';
      const tiers = [
        {
          key: 'free',
          planId: 'free',
          name: 'Starter<br>Free',
          ctaName: 'Free',
          price: '$0',
          unit: '',
          sub: 'No card required',
          bullets: ['720p export with watermark', 'Basic tools']
        },
        {
          key: 'creator',
          planId: isAnnual ? 'creator_annual' : 'creator_monthly',
          name: 'Creator',
          ctaName: 'Creator',
          recommended: true,
          price: isAnnual ? '$120' : '$12',
          unit: isAnnual ? '/yr' : '/mo',
          sub: isAnnual ? 'Billed annually ($10/mo eq.)' : '$12/mo, billed monthly',
          bullets: ['No watermark', '1080p HD exports', 'Prioritized rendering', 'All motion effects']
        },
        {
          key: 'pro',
          planId: isAnnual ? 'pro_annual' : 'pro_monthly',
          name: 'Pro',
          ctaName: 'Pro',
          price: isAnnual ? '$240' : '$24',
          unit: isAnnual ? '/yr' : '/mo',
          sub: isAnnual ? 'Billed annually ($20/mo eq.)' : '$24/mo, billed monthly',
          bullets: ['4K exports', 'No watermark', 'Advanced 3D tools']
        }
      ];

      const cardsEl = planModal.querySelector('[data-plan-cards]');
      cardsEl.innerHTML = tiers
        .map((t) => {
          const active = t.key === selectedTier;
          return `
            <button type="button" class="rg-pm-tier${t.recommended ? ' is-recommended' : ''}${active ? ' is-selected' : ''}" data-tier-card="${t.key}">
              ${t.recommended ? '<span class="rg-pm-rec-badge">RECOMMENDED</span>' : ''}
              <div class="rg-pm-tier-name">${t.name}</div>
              <div class="rg-pm-price-block">
                <div class="rg-pm-price-line">
                  <span class="rg-pm-price">${t.price}</span>
                  ${t.unit ? `<span class="rg-pm-unit">${t.unit}</span>` : ''}
                </div>
                <div class="rg-pm-price-sub">${t.sub}</div>
              </div>
              <div class="rg-pm-bullets">
                ${t.bullets.map((b) => `<div class="rg-pm-bullet"><span class="rg-pm-check">&#10003;</span><span>${b}</span></div>`).join('')}
              </div>
            </button>
          `;
        })
        .join('');

      cardsEl.querySelectorAll('[data-tier-card]').forEach((card) => {
        card.onclick = () => {
          selectedTier = card.dataset.tierCard;
          if (selectedTier === 'free') planModal._setCompareSplit?.(100, 'with');
          else planModal._setCompareSplit?.(50, 'free');
          renderModal();
        };
      });

      const chosen = tiers.find((t) => t.key === selectedTier) || tiers[1];
      const ctaBtn = planModal.querySelector('[data-plan-primary-cta]');
      const discEl = planModal.querySelector('[data-plan-disclosure]');
      if (ctaBtn) {
        ctaBtn.innerHTML =
          chosen.key === 'free'
            ? 'Continue Free with Watermark &rarr;'
            : `Get ${chosen.ctaName} &middot; ${chosen.price}${chosen.unit} &rarr;`;
        ctaBtn.onclick = () => {
          if (chosen.key === 'free') {
            planModal.classList.remove('is-open');
            return;
          }
          startPlanCheckout(chosen.planId);
        };
      }
      if (discEl) {
        discEl.textContent =
          chosen.key === 'free'
            ? 'Core editing is free. Upgrade anytime for clean HD or 4K exports.'
            : `Total billed today: ${chosen.price}${chosen.unit === '/yr' ? '/year' : '/month'} · Cancel anytime`;
      }

      const authFooter = planModal.querySelector('[data-plan-auth-footer]');
      const user = window.RegaarderEntitlements?.getUser?.();
      if (authFooter) {
        if (user) {
          authFooter.innerHTML = `Signed in as <strong style="color:#e2e8f0;">${user.email}</strong>`;
        } else {
          authFooter.innerHTML = `Already have an account? <button type="button" class="rg-pm-signin-btn" data-plan-signin>Sign in</button>`;
          authFooter.querySelector('[data-plan-signin]')?.addEventListener('click', () => {
            window.openRegaarderAuthModal?.('login', 'Sign in to sync your projects and manage your plan.');
          });
        }
      }
    };

    planModal._setCompareSplit?.(selectedTier === 'free' ? 100 : compareSplit, selectedTier === 'free' ? 'with' : 'free');
    renderModal();
    planModal.classList.add('is-open');
  }

  function applyWatermarkToStage(stageEl, draftState) {
    if (!stageEl) return;
    // Mount on the outer stage container when available so the watermark and its red X
    // stay strictly above #tpl-modal-player-hud instead of vanishing when hovering near the bottom.
    const hostEl = (stageEl.id === 'tpl-modal-preview-stage' && stageEl.parentElement?.id === 'tpl-modal-preview-stage-container')
      ? stageEl.parentElement
      : stageEl;
    if (hostEl !== stageEl) {
      const stale = stageEl.querySelector(':scope > .rm-stage-watermark-overlay');
      if (stale) stale.remove();
      const stalePill = stageEl.querySelector(':scope > .rm-stage-draft-pill');
      if (stalePill) stalePill.remove();
    }
    if (getComputedStyle(hostEl).position === 'static') {
      hostEl.style.position = 'relative';
    }

    let overlay = hostEl.querySelector(':scope > .rm-stage-watermark-overlay');
    if (!draftState.showCornerWatermark) {
      if (overlay) overlay.remove();
    } else {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'rm-stage-watermark-overlay';
        hostEl.appendChild(overlay);
      }

      const cornerHtml = `
        <div class="rm-stage-watermark-corner">
          <button type="button" class="rm-stage-watermark-remove" data-watermark-remove-btn aria-label="Remove watermark (upgrade required)" title="Upgrade to remove watermark">
            <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
          <svg class="rm-stage-watermark-mark" viewBox="0 8 268 100" fill="none" aria-hidden="true">
            <path d="M 112 13 C 127 13 134 26 145 50 C 156 77 158 92 171 95 C 157 104 146 105 138 92 C 125 74 119 38 105 17 Z" fill="currentColor" opacity="0.45"/>
            <path d="M 216 13 C 232 14 238 33 246 56 L 264 103 L 238 103 C 225 89 217 54 206 19 Z" fill="currentColor" opacity="0.45"/>
            <path d="M 4 103 C 25 100 35 79 47 56 C 64 23 68 13 94 13 L 119 13 C 106 17 96 41 84 66 C 69 96 60 103 36 103 Z" fill="currentColor"/>
            <path d="M 132 103 C 152 101 160 79 174 50 C 188 20 192 13 217 13 L 232 13 C 219 18 212 41 199 69 C 187 94 176 103 153 103 Z" fill="currentColor"/>
          </svg>
          <span>Regaarder</span>
        </div>
      `;

      const overlaySig = `${draftState.showCornerWatermark}:${draftState.requiredTier || ''}`;
      if (overlay.dataset.rmDraftSig !== overlaySig) {
        overlay.dataset.rmDraftSig = overlaySig;
        overlay.innerHTML = cornerHtml;
        const rmBtn = overlay.querySelector('[data-watermark-remove-btn]');
        if (rmBtn) {
          rmBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            openPlanInfoModal(draftState.requiredTier, { context: 'watermark' });
          };
        }
      }
    }

    let pill = hostEl.querySelector(':scope > .rm-stage-draft-pill');
    if (!draftState.isPaidTemplateDraft) {
      if (pill) pill.remove();
    } else {
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'rm-stage-draft-pill';
        hostEl.appendChild(pill);
      }
      const pillSig = `${draftState.requiredTier}:${draftState.showCornerWatermark}`;
      if (pill.dataset.rmPillSig !== pillSig) {
        pill.dataset.rmPillSig = pillSig;
        pill.innerHTML = `
          <span>${draftState.showCornerWatermark ? 'Preview with watermark' : `Watermark-free export requires ${draftState.requiredTierLabel}`}</span>
          <button type="button" data-draft-plan-btn>See plan</button>
        `;
        const btn = pill.querySelector('[data-draft-plan-btn]');
        if (btn) {
          btn.onclick = (e) => {
            e.stopPropagation();
            openPlanInfoModal(draftState.requiredTier, { context: 'watermark' });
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
    try {
      const qp = new URLSearchParams(window.location.search || '');
      const planModalTier = qp.get('rg_open_plan_modal');
      if (planModalTier) {
        setTimeout(() => openPlanInfoModal(planModalTier), 200);
      }
    } catch (_) {}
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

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

  function openPlanInfoModal(highlightTier = 'creator') {
    selectedTier = highlightTier === 'pro' ? 'pro' : highlightTier === 'free' ? 'free' : 'creator';
    if (!planModal) {
      planModal = document.createElement('div');
      planModal.id = 'rm-plan-info-modal';
      planModal.className = 'rm-auth-backdrop';
      planModal.setAttribute('role', 'dialog');
      planModal.setAttribute('aria-modal', 'true');
      planModal.innerHTML = `
        <div class="rm-auth-card rm-plan-modal-wide" style="max-width:900px;width:min(900px,94vw);padding:26px 28px 20px;background:#11121c;border:1px solid rgba(255,255,255,0.12);border-radius:18px;box-shadow:0 28px 80px rgba(0,0,0,0.85);">
          <button type="button" class="rm-auth-close" data-plan-close aria-label="Close">&times;</button>
          <div style="text-align:center;margin-bottom:20px;">
            <h3 class="rm-auth-title" data-plan-title style="font-size:26px;font-weight:800;margin:0 0 4px;color:#ffffff;letter-spacing:-0.02em;">Your video is ready</h3>
            <p class="rm-auth-sub" data-plan-sub style="margin:0;font-size:13.5px;color:#94a3b8;">Choose how to export</p>
          </div>
          <div class="rm-plan-modal-grid" style="display:grid;grid-template-columns:1.05fr 1.25fr;gap:24px;align-items:start;">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);background:#07080f;">
                <img data-plan-preview-img src="" alt="Export preview" style="width:100%;height:100%;object-fit:cover;display:block;">
                <div data-plan-preview-wm style="position:absolute;right:12px;bottom:34px;color:rgba(255,255,255,0.88);font-family:'Montserrat','Space Grotesk',sans-serif;font-size:11.5px;font-weight:600;letter-spacing:0.02em;text-shadow:0 1px 6px rgba(0,0,0,0.85);">Made with Regaarder Motion</div>
                <div style="position:absolute;left:0;right:0;bottom:0;padding:7px 12px;background:linear-gradient(180deg,transparent,rgba(0,0,0,0.82));display:flex;align-items:center;gap:10px;font-size:11px;color:#e2e8f0;">
                  <span>&#9654;</span>
                  <span data-plan-duration>0:00 / 0:24</span>
                  <div style="flex:1;height:3px;border-radius:99px;background:rgba(255,255,255,0.22);overflow:hidden;"><div style="width:28%;height:100%;background:#ffffff;"></div></div>
                </div>
              </div>
              <div>
                <div data-plan-preview-heading style="font-size:14px;font-weight:700;color:#f8fafc;">Clean 1080p HD export</div>
                <div data-plan-preview-meta style="font-size:12px;color:#94a3b8;margin-top:2px;">No watermark &middot; 1080p (HD)</div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;justify-content:flex-end;">
                <div data-plan-interval-toggle style="display:inline-flex;gap:4px;padding:3px;border-radius:9px;background:#181a28;border:1px solid rgba(255,255,255,0.1);">
                  <button type="button" data-interval="monthly" style="padding:6px 14px;border-radius:7px;border:0;font-size:12px;font-weight:600;cursor:pointer;">Monthly</button>
                  <button type="button" data-interval="annual" style="padding:6px 14px;border-radius:7px;border:0;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">Annual <span style="padding:1px 6px;border-radius:999px;background:rgba(255,255,255,0.16);color:#f3e8ff;font-size:10px;font-weight:700;">Save 17%</span></button>
                </div>
              </div>
              <div data-plan-cards style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;"></div>
              <button type="button" data-plan-primary-cta style="width:100%;padding:12px 18px;border-radius:10px;border:0;background:linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%);color:#ffffff;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(124,58,237,0.35);">Choose Creator &rarr;</button>
              <div data-plan-disclosure style="font-size:11px;color:#94a3b8;text-align:center;"></div>
            </div>
          </div>
          <div style="margin-top:18px;padding-top:13px;border-top:1px solid rgba(255,255,255,0.08);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:12px;color:#94a3b8;">
            <span>&#128274; Cancel anytime &middot; Secure checkout</span>
            <span data-plan-auth-footer>Already have an account? <button type="button" data-plan-signin style="border:0;background:transparent;color:#a78bfa;font-weight:600;cursor:pointer;padding:0;font-size:12px;">Sign in</button></span>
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

    const renderModal = () => {
      const previewImg = planModal.querySelector('[data-plan-preview-img]');
      if (previewImg) previewImg.src = getPreviewThumbUrl();
      const durEl = planModal.querySelector('[data-plan-duration]');
      if (durEl) durEl.textContent = formatDurationLabel();

      const wmEl = planModal.querySelector('[data-plan-preview-wm]');
      const prevHead = planModal.querySelector('[data-plan-preview-heading]');
      const prevMeta = planModal.querySelector('[data-plan-preview-meta]');
      if (wmEl) wmEl.style.display = selectedTier === 'free' ? 'block' : 'none';
      if (prevHead) {
        prevHead.textContent =
          selectedTier === 'free'
            ? 'Free export preview'
            : selectedTier === 'pro'
            ? 'Clean 4K UHD export'
            : 'Clean 1080p HD export';
      }
      if (prevMeta) {
        prevMeta.innerHTML =
          selectedTier === 'free'
            ? 'Watermark included &middot; 720p'
            : selectedTier === 'pro'
            ? 'No watermark &middot; 2160p (4K UHD)'
            : 'No watermark &middot; 1080p (HD)';
      }

      planModal.querySelectorAll('[data-interval]').forEach((btn) => {
        const active = btn.dataset.interval === selectedInterval;
        btn.style.background = active ? '#823cf0' : 'transparent';
        btn.style.color = active ? '#ffffff' : '#94a3b8';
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
          name: 'Free',
          price: '$0',
          unit: '',
          sub: 'No card required',
          bullets: ['Export with Regaarder Motion watermark', '720p (HD)']
        },
        {
          key: 'creator',
          planId: isAnnual ? 'creator_annual' : 'creator_monthly',
          name: 'Creator',
          price: isAnnual ? '$120' : '$12',
          unit: isAnnual ? '/yr' : '/mo',
          sub: isAnnual ? 'Billed annually ($10/mo eq.)' : '$12/mo, billed monthly',
          bullets: ['Clean 1080p HD export', 'No watermark']
        },
        {
          key: 'pro',
          planId: isAnnual ? 'pro_annual' : 'pro_monthly',
          name: 'Pro',
          price: isAnnual ? '$240' : '$24',
          unit: isAnnual ? '/yr' : '/mo',
          sub: isAnnual ? 'Billed annually ($20/mo eq.)' : '$24/mo, billed monthly',
          bullets: ['Clean 4K export', 'No watermark']
        }
      ];

      const cardsEl = planModal.querySelector('[data-plan-cards]');
      cardsEl.innerHTML = tiers
        .map((t) => {
          const active = t.key === selectedTier;
          return `
            <button type="button" data-tier-card="${t.key}" style="text-align:left;padding:13px 12px;border-radius:12px;background:${active ? 'rgba(130,60,240,0.14)' : 'rgba(255,255,255,0.03)'};border:1.5px solid ${active ? '#823cf0' : 'rgba(255,255,255,0.1)'};color:#f8fafc;cursor:pointer;display:flex;flex-direction:column;gap:8px;min-height:178px;">
              <div style="font-size:13.5px;font-weight:700;color:#ffffff;">${t.name}</div>
              <div>
                <span style="font-family:'Space Grotesk',Inter,sans-serif;font-size:24px;font-weight:800;color:#ffffff;">${t.price}</span>
                <span style="font-size:12px;color:#cbd5e1;">${t.unit}</span>
                <div style="font-size:10.5px;color:#94a3b8;margin-top:2px;min-height:26px;">${t.sub}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;font-size:11px;color:#cbd5e1;margin-top:auto;">
                ${t.bullets.map((b) => `<div style="display:flex;gap:5px;align-items:flex-start;"><span style="color:#a78bfa;">&#10003;</span><span>${b}</span></div>`).join('')}
              </div>
            </button>
          `;
        })
        .join('');

      cardsEl.querySelectorAll('[data-tier-card]').forEach((card) => {
        card.onclick = () => {
          selectedTier = card.dataset.tierCard;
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
            : `Choose ${chosen.name} &rarr;`;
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
            : `Total billed today: ${chosen.price}${chosen.unit === '/yr' ? '/year, billed annually' : '/month, billed monthly'} · Taxes calculated at checkout.`;
      }

      const authFooter = planModal.querySelector('[data-plan-auth-footer]');
      const user = window.RegaarderEntitlements?.getUser?.();
      if (authFooter) {
        if (user) {
          authFooter.innerHTML = `Signed in as <strong style="color:#e2e8f0;">${user.email}</strong>`;
        } else {
          authFooter.innerHTML = `Already have an account? <button type="button" data-plan-signin style="border:0;background:transparent;color:#a78bfa;font-weight:600;cursor:pointer;padding:0;font-size:12px;">Sign in</button>`;
          authFooter.querySelector('[data-plan-signin]')?.addEventListener('click', () => {
            window.openRegaarderAuthModal?.('login', 'Sign in to sync your projects and manage your plan.');
          });
        }
      }
    };

    renderModal();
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

      const cornerHtml = `
        <div class="rm-stage-watermark-corner">
          <svg viewBox="0 8 268 100" fill="none" aria-hidden="true">
            <path d="M 112 13 C 127 13 134 26 145 50 C 156 77 158 92 171 95 C 157 104 146 105 138 92 C 125 74 119 38 105 17 Z" fill="currentColor" opacity="0.45"/>
            <path d="M 216 13 C 232 14 238 33 246 56 L 264 103 L 238 103 C 225 89 217 54 206 19 Z" fill="currentColor" opacity="0.45"/>
            <path d="M 4 103 C 25 100 35 79 47 56 C 64 23 68 13 94 13 L 119 13 C 106 17 96 41 84 66 C 69 96 60 103 36 103 Z" fill="currentColor"/>
            <path d="M 132 103 C 152 101 160 79 174 50 C 188 20 192 13 217 13 L 232 13 C 219 18 212 41 199 69 C 187 94 176 103 153 103 Z" fill="currentColor"/>
          </svg>
          <span>Regaarder</span>
        </div>
      `;

      const overlaySig = `${draftState.showCornerWatermark}`;
      if (overlay.dataset.rmDraftSig !== overlaySig) {
        overlay.dataset.rmDraftSig = overlaySig;
        overlay.innerHTML = cornerHtml;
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

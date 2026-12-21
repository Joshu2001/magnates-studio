/* ============================================================================
   Regaarder Motion — Public Landing Page (Signed-Out Visitors Only)
   - Always displays on refresh for signed-out visitors until they click
     Get started, Sign in, or Create free account.
   - Real pricing synced with /api/pricing/plans (canonical fallback from
     lib/pricing-config.js) + in-page Plan & Checkout overlay right on the
     landing page (POST /api/billing/checkout).
   - Interactive layered 2.5D hover parallax on "What you can create" cards.
   ============================================================================ */
(function () {
  'use strict';

  const SCENES = [
    {
      id: 'parallax',
      label: 'Depth Parallax Multi-Layer',
      durationMs: 6500,
      kicker: 'The Rise Of',
      title: 'An Empire',
      headline: ['Turn still photos into'],
      accent: 'cinematic videos.',
      subtitle: 'Pick a scene, drop in your images, and get the documentary look. No editing theory or complex tools required.',
      layers: [
        { src: '/clean_mountain_backdrop.png', cls: 'is-bg' },
        { src: '/parallax_cloud_wisps.png', cls: 'is-clouds' },
        { src: '/parallax_mountain_ridge_cutout.png', cls: 'is-mid' },
        { src: '/parallax_hiker_cutout.png', cls: 'is-fg' },
      ],
    },
    {
      id: 'portrait',
      label: 'Live Background Swap',
      durationMs: 9000,
      kicker: 'One Cutout · Any World',
      title: 'Motion Stories',
      headline: ['Cinematic edits,'],
      accent: 'already built for you.',
      subtitle: 'Swap in your photos and text. No effects, layers, or guesswork to figure out.',
      hasWipe: true,
      layers: [
        { src: '/boardroom_scene_hd.jpg', cls: 'is-bg is-swap-base' },
        { src: '/tokyo_1987_cinematic.jpg', cls: 'is-bg is-swap-alt' },
        { src: '/ceo_portrait_alpha_cutout.png', cls: 'is-fg is-ceo' },
      ],
    },
    {
      id: 'dossier',
      label: 'Archive Pull-Back Reveal',
      durationMs: 16500,
      hideTitle: true,
      headline: ['Make videos that', 'look hard,'],
      accent: 'the easy way.',
      subtitle: 'Start with ready-made cinematic scenes and customize them in minutes. No experience needed.',
      archiveStack: [
        { src: '/assets/landing/hero-archive-back.webp', cls: 'is-card-1', alt: 'Ancient canyon citadel at twilight' },
        { src: '/assets/landing/hero-archive-mid.webp', cls: 'is-card-2', alt: 'Historic grand library and observatory' },
        {
          src: '/assets/landing/hero-archive-front.webp',
          cls: 'is-card-3',
          alt: 'Renaissance coastal colonnade at sunset',
          cast: {
            title: 'EMPIRES & LEGENDS',
            subject: '/assets/landing/royal-king-concept-01.png',
            // Exact 8-spectator lineup mirrored from carnival-archive.js
            crowd: [
              { src: '/assets/carnival-archive/spectator-hat.webp',   cls: 'is-sp-1' }, // left-hat     (.300, .440, .51)
              { src: '/assets/carnival-archive/spectator-hat.webp',   cls: 'is-sp-2' }, // right-hat    (.695, .445, .50, mirror)
              { src: '/assets/carnival-archive/spectator-small.webp', cls: 'is-sp-3' }, // distant      (.385, .490, .56)
              { src: '/assets/carnival-archive/spectator-1.webp',     cls: 'is-sp-4' }, // left-middle  (.195, .365, .76)
              { src: '/assets/carnival-archive/spectator-3.webp',     cls: 'is-sp-5' }, // right-middle (.825, .395, .67, mirror)
              { src: '/assets/carnival-archive/spectator-2.webp',     cls: 'is-sp-6' }, // near-woman   (.605, .385, .76)
              { src: '/assets/carnival-archive/spectator-1.webp',     cls: 'is-sp-7' }, // left-edge    (.065, .235, 1.02, mirror)
              { src: '/assets/carnival-archive/spectator-3.webp',     cls: 'is-sp-8' }, // right-edge   (.935, .215, 1.14)
            ],
          },
        },
      ],
      layers: [
        { src: '/assets/classified-stamp/archive-walnut.webp', cls: 'is-bg is-archive-bg' },
      ],
    },
  ];

  // Layered showcase cards with real hover 2.5D parallax
  const CREATE_CARDS = [
    {
      title: 'Documentary Portraits',
      kicker: 'Depth Cutout',
      tag: '4K Ready',
      bg: '/creator_background_plate.png',
      fg: '/portrait_cutout_clean.png',
      fgCls: 'is-fg-portrait',
      query: 'portrait',
    },
    {
      title: 'Historical Scenes',
      kicker: 'Parallax World',
      tag: 'Multi-Layer',
      bg: '/clean_mountain_backdrop.png',
      mid: '/parallax_mountain_ridge_cutout.png',
      fg: '/parallax_cloud_wisps.png',
      fgCls: 'is-fg-clouds',
      query: 'documentary',
    },
    {
      title: 'Business Storytelling',
      kicker: 'Press Reveal',
      tag: '3D Motion',
      bg: '/countdown_warroom_clean_bg.png',
      fg: '/forbes_article_reference.png',
      fgCls: 'is-fg-card',
      query: 'forbes',
    },
    {
      title: 'Cinematic Reveals',
      kicker: '2.5D Camera',
      tag: 'Auto Depth',
      bg: '/clean_mountain_backdrop.png',
      mid: '/parallax_mountain_ridge_cutout.png',
      fg: '/parallax_hiker_cutout.png',
      fgCls: 'is-fg-hiker',
      titleOverlay: 'THE HIDDEN PEAK',
      query: 'parallax',
    },
  ];

  // Canonical fallback matching magnates-studio/lib/pricing-config.js exactly
  let CATALOG_PLANS = [
    {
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
    },
    {
      id: 'creator_monthly',
      name: 'Creator',
      tagline: 'Clean HD exports, core templates, and cloud sync for solo creators',
      priceCents: 1200,
      monthlyEquivalentCents: 1200,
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
    },
    {
      id: 'creator_annual',
      name: 'Creator (Annual)',
      tagline: 'Same Creator entitlements, prepaid with 17% annual savings',
      priceCents: 12000,
      monthlyEquivalentCents: 1000,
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
    },
    {
      id: 'pro_monthly',
      name: 'Pro',
      tagline: '4K exports, advanced 3D controls, brand presets, and broader asset access',
      priceCents: 2400,
      monthlyEquivalentCents: 2400,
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
    },
    {
      id: 'pro_annual',
      name: 'Pro (Annual)',
      tagline: 'Same Pro entitlements, prepaid with 17% annual savings',
      priceCents: 24000,
      monthlyEquivalentCents: 2000,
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
    },
  ];

  let activeIdx = 0;
  let cycleTimer = null;
  let playToken = 0;
  let isPausedByHover = false;
  let billingCycle = 'month'; // 'month' | 'year'

  function fmtUsd(cents) {
    const d = (Number(cents) || 0) / 100;
    return Number.isInteger(d) ? `$${d}` : `$${d.toFixed(2)}`;
  }

  function resLabel(px) {
    if (px >= 2160) return '4K';
    if (px >= 1080) return '1080p HD';
    return '720p';
  }

  function getPlanById(id) {
    return CATALOG_PLANS.find((p) => p.id === id) || CATALOG_PLANS[0];
  }

  function getTierFeatures(plan) {
    const list = [
      `${resLabel(plan.maxResolution)} exports${plan.watermark ? ' (watermarked)' : ' · No watermark'}`,
      `${plan.monthlyExportAllowance} exports / month`,
      `${plan.cloudProjectsLimit} cloud ${plan.cloudProjectsLimit === 1 ? 'project' : 'projects'}`,
    ];
    if (plan.monthlyPremiumAssetAllowance > 0) list.push(`${plan.monthlyPremiumAssetAllowance} premium assets / month`);
    if (plan.advanced3dControls) list.push('Advanced 3D camera & depth controls');
    if (plan.brandPresets) list.push('Saved brand presets');
    return list;
  }

  async function refreshLivePlans(overlay) {
    try {
      const res = await fetch('/api/pricing/plans', { credentials: 'same-origin' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && Array.isArray(data.plans) && data.plans.length) {
        CATALOG_PLANS = data.plans;
        if (overlay) renderPricingCards(overlay);
      }
    } catch (_) {}
  }

  function isSignedIn() {
    try {
      return Boolean(window.RegaarderEntitlements?.getUser?.());
    } catch (_) {
      return false;
    }
  }

  function hideLanding() {
    const el = document.getElementById('rg-landing-overlay');
    if (!el) return;
    if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
    playToken++;
    el.classList.add('is-leaving');
    setTimeout(() => el.classList.add('is-hidden'), 260);
  }

  function scheduleNext(overlay, delayMs) {
    if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
    if (isPausedByHover) return;
    cycleTimer = setTimeout(() => {
      if (document.hidden || overlay.classList.contains('is-hidden') || isPausedByHover) return;
      setActiveScene(overlay, activeIdx + 1);
    }, delayMs);
  }

  function waitForSceneImages(sceneEl, maxWaitMs) {
    if (!sceneEl) return Promise.resolve();
    const imgs = Array.from(sceneEl.querySelectorAll('img'));
    const tasks = imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) {
        return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
      }
      return new Promise((res) => {
        const done = () => {
          img.removeEventListener('load', done);
          img.removeEventListener('error', done);
          res();
        };
        img.addEventListener('load', done);
        img.addEventListener('error', done);
      });
    });
    const cap = new Promise((res) => setTimeout(res, maxWaitMs));
    return Promise.race([Promise.all(tasks), cap]);
  }

  function setActiveScene(overlay, idx) {
    const token = ++playToken;
    activeIdx = (idx + SCENES.length) % SCENES.length;
    const scMeta = SCENES[activeIdx];
    const sceneEls = overlay.querySelectorAll('.rg-lp-scene');
    let activeEl = null;

    sceneEls.forEach((sc, i) => {
      const isAct = i === activeIdx;
      sc.classList.remove('is-playing');
      sc.classList.toggle('is-active', isAct);
      if (isAct) activeEl = sc;
    });

    const revBtn = overlay.querySelector('#rg-lp-rev-toggle');
    const motionDemo = overlay.querySelector('#rg-lp-motion-demo');
    revBtn?.addEventListener('click', () => {
      const next = revBtn.getAttribute('aria-pressed') !== 'true';
      revBtn.setAttribute('aria-pressed', String(next));
      revBtn.classList.toggle('is-on', next);
      motionDemo?.classList.toggle('is-reversed', next);
    });

    const dotsWrap = overlay.querySelector('.rg-lp-dots');
    dotsWrap?.classList.remove('is-progress-running', 'is-paused');

    overlay.querySelectorAll('.rg-lp-copy-slide').forEach((cp, i) => {
      const active = i === activeIdx;
      cp.classList.remove('is-playing');
      cp.classList.toggle('is-active', active);
      cp.setAttribute('aria-hidden', String(!active));
    });
    overlay.querySelectorAll('.rg-lp-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === activeIdx);
      d.setAttribute('aria-current', String(i === activeIdx));
    });
    const badge = overlay.querySelector('#rg-lp-scene-badge');
    if (badge) badge.textContent = `Scene: ${scMeta.label}`;

    if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
    const duration = scMeta.durationMs || 6500;
    dotsWrap?.style.setProperty('--rg-lp-dur', `${duration}ms`);

    // Gate playback on decoded images so slow connections never cut off Act 1
    waitForSceneImages(activeEl, 1800).then(() => {
      if (token !== playToken || !activeEl) return;
      void activeEl.offsetWidth; // restart CSS keyframe animations cleanly
      activeEl.classList.add('is-playing');
      const activeCopy = overlay.querySelector('.rg-lp-copy-slide.is-active');
      if (activeCopy) {
        void activeCopy.offsetWidth;
        activeCopy.classList.add('is-playing');
      }
      if (dotsWrap) {
        void dotsWrap.offsetWidth;
        dotsWrap.classList.add('is-progress-running');
        dotsWrap.classList.toggle('is-paused', isPausedByHover);
      }
      scheduleNext(overlay, duration);
    });
  }

  function startCycle(overlay) {
    isPausedByHover = false;
    setActiveScene(overlay, activeIdx);
  }

  function triggerAuth(mode, message, onAuthed) {
    if (typeof window.openRegaarderAuthModal === 'function') {
      if (onAuthed && window.RegaarderEntitlements?.requireAuthForAction) {
        window.RegaarderEntitlements.requireAuthForAction(message, onAuthed);
        return;
      }
      window.openRegaarderAuthModal(mode === 'signup' ? 'signup' : 'login', message);
      return;
    }
    hideLanding();
    setTimeout(() => {
      if (mode === 'signup') {
        const su = document.getElementById('btn-auth-signup');
        if (su) { su.click(); return; }
      }
      document.getElementById('btn-auth-login')?.click();
    }, 120);
  }

  function enterTemplatesHome(optionalQuery) {
    hideLanding();
    setTimeout(() => {
      if (optionalQuery) {
        const inp = document.getElementById('home-template-search-input');
        if (inp) {
          inp.value = optionalQuery;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      document.getElementById('home-templates-grid')?.scrollIntoView({ behavior: 'smooth' });
    }, 200);
  }

  const CHECK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><polyline points="3.5 8.5 6.8 11.8 12.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderPricingCards(overlay) {
    const grid = overlay.querySelector('#rg-lp-pricing-grid');
    if (!grid) return;
    const isYear = billingCycle === 'year';
    const free = getPlanById('free');
    const creator = getPlanById(isYear ? 'creator_annual' : 'creator_monthly');
    const pro = getPlanById(isYear ? 'pro_annual' : 'pro_monthly');

    const cardHtml = (plan, opts) => {
      const priceText = plan.priceCents === 0 ? '$0' : fmtUsd(plan.monthlyEquivalentCents);
      const unitText = plan.priceCents === 0 ? 'forever' : '/month';
      const billedNote = plan.priceCents === 0
        ? 'No credit card required'
        : (plan.billingInterval === 'year'
          ? `Billed ${fmtUsd(plan.priceCents)}/year · Save ${plan.discountPercent}%`
          : `Billed ${fmtUsd(plan.priceCents)} monthly · Cancel anytime`);

      return `
        <div class="rg-lp-price-card${opts.featured ? ' is-pro' : ''}">
          <div class="rg-lp-price-head">
            <h3>${opts.title}</h3>
            ${opts.tag ? `<span class="rg-lp-pro-tag">${opts.tag}</span>` : ''}
          </div>
          <div class="rg-lp-price-row">
            <span class="rg-lp-price-val">${priceText}</span>
            <span class="rg-lp-price-unit">${unitText}</span>
          </div>
          <p class="rg-lp-price-note">${billedNote}</p>
          <p class="rg-lp-price-sub">${plan.tagline}</p>
          <button type="button" class="rg-lp-price-btn ${opts.featured ? 'is-pro' : 'is-neutral'}" data-lp-view-plan="${plan.id}">${opts.cta}</button>
          <ul class="rg-lp-price-list">
            ${getTierFeatures(plan).map((f) => `<li>${CHECK_SVG}<span>${f}</span></li>`).join('')}
          </ul>
        </div>
      `;
    };

    grid.innerHTML =
      cardHtml(free, { title: 'Free', cta: 'Create free account', featured: false }) +
      cardHtml(creator, { title: 'Creator', cta: 'View Creator plan', featured: false }) +
      cardHtml(pro, { title: 'Pro', tag: 'Most capable', cta: 'View Pro plan', featured: true });

    grid.querySelectorAll('[data-lp-view-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.lpViewPlan;
        if (pid === 'free') {
          triggerAuth('signup', 'Create your free Regaarder Motion account to get started.');
          return;
        }
        openPlanOverlay(overlay, pid);
      });
    });
  }

  function closePlanOverlay() {
    document.getElementById('rg-lp-plan-overlay')?.remove();
  }

  async function startCheckout(planId, statusEl, payBtn) {
    if (!isSignedIn()) {
      if (statusEl) {
        statusEl.textContent = 'Sign in or create a free account first to complete checkout.';
        statusEl.className = 'rg-lp-plan-status is-info';
      }
      triggerAuth('signup', 'Create or sign into your account to continue to checkout.', () => {
        startCheckout(planId, statusEl, payBtn);
      });
      return;
    }

    if (payBtn) { payBtn.disabled = true; payBtn.textContent = 'Starting checkout…'; }
    if (statusEl) { statusEl.textContent = ''; statusEl.className = 'rg-lp-plan-status'; }

    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, returnTo: 'home' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.url || data.checkoutUrl) {
          window.location.href = data.url || data.checkoutUrl;
          return;
        }
        if (statusEl) {
          statusEl.textContent = 'Checkout session ready. Completing activation…';
          statusEl.className = 'rg-lp-plan-status is-ok';
        }
        // Fallback test completion only when backend enables it (non-live Stripe)
        const testRes = await fetch('/api/billing/checkout/complete-test', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId }),
        });
        if (testRes.ok) {
          if (statusEl) statusEl.textContent = 'Plan activated! Opening studio…';
          setTimeout(() => { closePlanOverlay(); hideLanding(); window.location.reload(); }, 900);
          return;
        }
      }
      if (statusEl) {
        statusEl.textContent = data?.error || 'Could not start checkout right now. Please try again.';
        statusEl.className = 'rg-lp-plan-status is-err';
      }
    } catch (_) {
      if (statusEl) {
        statusEl.textContent = 'Unable to reach billing server. Please try again in a moment.';
        statusEl.className = 'rg-lp-plan-status is-err';
      }
    } finally {
      if (payBtn) { payBtn.disabled = false; payBtn.textContent = 'Continue to checkout'; }
    }
  }

  function openPlanOverlay(landingOverlay, initialPlanId) {
    closePlanOverlay();
    let selectedId = initialPlanId || (billingCycle === 'year' ? 'pro_annual' : 'pro_monthly');

    const modal = document.createElement('div');
    modal.id = 'rg-lp-plan-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Choose your Regaarder Motion plan');

    const renderBody = () => {
      const plan = getPlanById(selectedId);
      const isYear = plan.billingInterval === 'year';
      const tierBase = plan.id.startsWith('creator') ? 'creator' : 'pro';
      const billedToday = fmtUsd(plan.priceCents);
      const renewText = isYear
        ? `Renews annually at ${billedToday}/year unless canceled before renewal.`
        : `Renews monthly at ${billedToday}/month unless canceled before the next billing cycle.`;

      modal.innerHTML = `
        <div class="rg-lp-plan-dialog">
          <header class="rg-lp-plan-head">
            <div>
              <h2>${tierBase === 'pro' ? 'Pro' : 'Creator'} plan</h2>
              <p>${plan.tagline}</p>
            </div>
            <button type="button" class="rg-lp-plan-close" id="rg-lp-plan-close" aria-label="Close">&times;</button>
          </header>

          <div class="rg-lp-plan-switches">
            <div class="rg-lp-seg" role="group" aria-label="Plan tier">
              <button type="button" data-tier="creator" class="${tierBase === 'creator' ? 'is-active' : ''}">Creator</button>
              <button type="button" data-tier="pro" class="${tierBase === 'pro' ? 'is-active' : ''}">Pro</button>
            </div>
            <div class="rg-lp-seg" role="group" aria-label="Billing interval">
              <button type="button" data-int="month" class="${!isYear ? 'is-active' : ''}">Monthly</button>
              <button type="button" data-int="year" class="${isYear ? 'is-active' : ''}">Annual <em>-17%</em></button>
            </div>
          </div>

          <div class="rg-lp-plan-summary">
            <div class="rg-lp-plan-price">
              <strong>${fmtUsd(plan.monthlyEquivalentCents)}</strong><span>/month</span>
            </div>
            <div class="rg-lp-plan-billed">Billed today: <strong>${billedToday}</strong>${isYear ? ' (annual)' : ' (monthly)'}</div>
          </div>

          <ul class="rg-lp-price-list rg-lp-plan-feats">
            ${getTierFeatures(plan).map((f) => `<li>${CHECK_SVG}<span>${f}</span></li>`).join('')}
          </ul>

          <p class="rg-lp-plan-legal">${renewText} Cancel anytime in Account Settings. Eligible for 7-day refund if no clean exports were consumed.</p>

          <div id="rg-lp-plan-status" class="rg-lp-plan-status" role="status"></div>

          <div class="rg-lp-plan-foot">
            <button type="button" class="rg-lp-plan-cancel" id="rg-lp-plan-cancel">Close</button>
            <button type="button" class="rg-lp-cta is-pay" id="rg-lp-plan-pay">Continue to checkout</button>
          </div>
        </div>
      `;

      modal.querySelector('#rg-lp-plan-close')?.addEventListener('click', closePlanOverlay);
      modal.querySelector('#rg-lp-plan-cancel')?.addEventListener('click', closePlanOverlay);
      modal.querySelectorAll('[data-tier]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedId = `${b.dataset.tier}_${isYear ? 'annual' : 'monthly'}`;
          renderBody();
        });
      });
      modal.querySelectorAll('[data-int]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedId = `${tierBase}_${b.dataset.int === 'year' ? 'annual' : 'monthly'}`;
          billingCycle = b.dataset.int;
          renderPricingCards(landingOverlay);
          landingOverlay.querySelectorAll('[data-lp-cycle]').forEach((x) => {
            x.classList.toggle('is-active', x.dataset.lpCycle === billingCycle);
          });
          renderBody();
        });
      });
      const payBtn = modal.querySelector('#rg-lp-plan-pay');
      const statusEl = modal.querySelector('#rg-lp-plan-status');
      payBtn?.addEventListener('click', () => startCheckout(selectedId, statusEl, payBtn));
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePlanOverlay();
    });

    landingOverlay.appendChild(modal);
    renderBody();
  }

  function wireHoverParallaxCards(overlay) {
    overlay.querySelectorAll('.rg-lp-create-card').forEach((card) => {
      const media = card.querySelector('.rg-lp-create-media');
      if (!media) return;
      card.addEventListener('mousemove', (e) => {
        const r = media.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2; // -1..1
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2; // -1..1
        media.style.setProperty('--px', nx.toFixed(3));
        media.style.setProperty('--py', ny.toFixed(3));
        media.classList.add('is-hover-parallax');
      });
      card.addEventListener('mouseleave', () => {
        media.style.setProperty('--px', '0');
        media.style.setProperty('--py', '0');
        media.classList.remove('is-hover-parallax');
      });
    });
  }

  function mountLanding() {
    let overlay = document.getElementById('rg-landing-overlay');
    if (overlay) {
      overlay.classList.remove('is-hidden', 'is-leaving');
      startCycle(overlay);
      return overlay;
    }

    overlay = document.createElement('div');
    overlay.id = 'rg-landing-overlay';
    overlay.setAttribute('role', 'region');
    overlay.setAttribute('aria-label', 'Regaarder Motion');

    const scenesHtml = SCENES.map((sc, i) => `
      <div class="rg-lp-scene${i === 0 ? ' is-active is-playing' : ''}" data-scene="${sc.id}">
        <div class="rg-lp-scene-stage">
          ${sc.layers.map((l) => `<img class="rg-lp-layer ${l.cls}" src="${l.src}" alt="" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">`).join('')}
          ${sc.hasWipe ? '<span class="rg-lp-wipe-line" aria-hidden="true"></span>' : ''}
          ${sc.archiveStack ? `
            <div class="rg-lp-archive-stack" aria-hidden="true">
              ${sc.archiveStack.map((c) => `
                <figure class="rg-lp-archive-card ${c.cls}">
                  <div class="rg-lp-archive-viewport">
                    <img class="rg-lp-arch-bg" src="${c.src}" alt="" loading="lazy" decoding="async">
                    ${c.cast ? `
                      <div class="rg-lp-arch-streak"></div>
                      <div class="rg-lp-arch-title">${c.cast.title}</div>
                      <img class="rg-lp-arch-subject" src="${c.cast.subject}" alt="" loading="lazy" decoding="async">
                      ${c.cast.crowd.map((m) => `<img class="rg-lp-arch-crowd ${m.cls}" src="${m.src}" alt="" loading="lazy" decoding="async">`).join('')}
                    ` : ''}
                  </div>
                </figure>
              `).join('')}
            </div>
          ` : ''}
        </div>
        ${sc.hideTitle ? '' : `
          <div class="rg-lp-scene-title" aria-hidden="true">
            <span class="ornament"></span>
            <small>${sc.kicker}</small>
            <strong>${sc.title}</strong>
          </div>
        `}
      </div>
    `).join('');

    const createCardsHtml = CREATE_CARDS.map((c) => `
      <button type="button" class="rg-lp-create-card" data-lp-query="${c.query}">
        <div class="rg-lp-create-media is-layered" style="--px:0;--py:0;">
          <img class="rg-lp-px-bg" src="${c.bg}" alt="" loading="lazy" decoding="async">
          ${c.mid ? `<img class="rg-lp-px-mid" src="${c.mid}" alt="" loading="lazy" decoding="async">` : ''}
          ${c.titleOverlay ? `<span class="rg-lp-px-title" aria-hidden="true">${c.titleOverlay}</span>` : ''}
          <img class="rg-lp-px-fg ${c.fgCls || ''}" src="${c.fg}" alt="${c.title}" loading="lazy" decoding="async">
          <span class="rg-lp-px-tag">${c.tag}</span>
          <span class="rg-lp-create-play" aria-hidden="true">
            <svg viewBox="0 0 16 16"><polygon points="5,3 13,8 5,13"/></svg>
          </span>
          <span class="rg-lp-px-hint">Hover to preview motion</span>
        </div>
        <div class="rg-lp-create-meta">
          <span class="rg-lp-create-title">${c.title}</span>
          <span class="rg-lp-create-kicker">${c.kicker}</span>
        </div>
      </button>
    `).join('');

    const copySlidesHtml = SCENES.map((sc, i) => {
      const tag = i === 0 ? 'h1' : 'div';
      return `
        <div class="rg-lp-copy-slide${i === 0 ? ' is-active is-playing' : ''}" data-copy="${sc.id}" aria-hidden="${i !== 0}">
          <${tag} class="rg-lp-headline">
            <span class="rg-lp-hl-lead">${sc.headline.join('<br>')}</span>
            <span class="is-accent">${sc.accent}</span>
          </${tag}>
          <p class="rg-lp-sub">${sc.subtitle}</p>
        </div>
      `;
    }).join('');

    overlay.innerHTML = `
      <nav class="rg-lp-nav" id="rg-lp-nav" aria-label="Primary navigation">
        <a href="#rg-lp-top" class="rg-lp-brand" id="rg-lp-brand-link">
          <img src="/assets/regaarder-ribbon.svg" alt="" width="30" height="20">
          <span class="rg-lp-brand-word"><strong>REGAARDER</strong><span>MOTION</span></span>
        </a>
        <div class="rg-lp-links">
          <button type="button" class="rg-lp-link" data-lp-act="create-sec">Templates</button>
          <button type="button" class="rg-lp-link" data-lp-act="how">How it works</button>
          <button type="button" class="rg-lp-link" data-lp-act="pricing-sec">Pricing</button>
        </div>
        <div class="rg-lp-auth">
          <button type="button" class="rg-lp-signin" data-lp-act="signin">Sign in</button>
          <button type="button" class="rg-lp-cta" data-lp-act="signup">Create free account</button>
        </div>
      </nav>

      <!-- HERO -->
      <section class="rg-lp-hero" id="rg-lp-top">
        <div class="rg-lp-scenes" aria-hidden="true">${scenesHtml}</div>
        <div class="rg-lp-scrim" aria-hidden="true"></div>

        <div class="rg-lp-content">
          <div class="rg-lp-copy-stack" aria-live="polite">
            ${copySlidesHtml}
          </div>
          <div class="rg-lp-actions">
            <button type="button" class="rg-lp-cta is-lg" data-lp-act="signup">Create free account</button>
            <button type="button" class="rg-lp-showcase-btn" data-lp-act="get-started">
              <span>Get started</span>
              <svg viewBox="0 0 16 16" class="rg-lp-arrow" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </div>

        <div class="rg-lp-dots" role="tablist" aria-label="Featured scenes">
          ${SCENES.map((sc, i) => `<button type="button" class="rg-lp-dot${i === 0 ? ' is-active' : ''}" data-lp-dot="${i}" aria-label="${sc.label}" aria-current="${i === 0}"></button>`).join('')}
        </div>

        <span class="rg-lp-scene-badge" id="rg-lp-scene-badge">Scene: ${SCENES[0].label}</span>
      </section>

      <!-- WHAT YOU CAN CREATE (Live 2.5D Hover Parallax!) -->
      <section class="rg-lp-section" id="rg-lp-create">
        <div class="rg-lp-section-inner">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>What you can <span class="is-accent">create</span></h2>
            <p>Move your cursor over any scene to preview layered 2.5D motion.</p>
          </header>
          <div class="rg-lp-create-grid">${createCardsHtml}</div>
          <div class="rg-lp-sec-foot">
            <button type="button" class="rg-lp-link-accent" data-lp-act="get-started">Browse all templates →</button>
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS (Dual-path: Start with templates OR Start with your own media) -->
      <section class="rg-lp-section is-alt" id="rg-lp-how">
        <div class="rg-lp-section-inner">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>How it <span class="is-accent">works</span></h2>
            <p>Choose how you want to create</p>
          </header>

          <!-- Path A: Start with templates (Primary beginner workflow) -->
          <div class="rg-lp-how-group">
            <div class="rg-lp-how-head">
              <h3>Start with templates</h3>
              <p>Use a ready-made cinematic template and make it your own in minutes.</p>
            </div>
            <div class="rg-lp-pipeline">
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-ui">
                  <div class="rg-lp-ui-tabs"><span class="is-on">Templates</span><span>Editor</span></div>
                  <div class="rg-lp-ui-split">
                    <div class="rg-lp-ui-col">
                      <span class="rg-lp-ui-kicker">Cinematic templates</span>
                      <div class="rg-lp-ui-tpl-card"><img src="/assets/landing/hero-archive-front.webp" alt="" loading="lazy" decoding="async"><small>Documentary</small></div>
                      <div class="rg-lp-ui-tpl-card"><img src="/assets/landing/hero-archive-back.webp" alt="" loading="lazy" decoding="async"><small>Ancient World</small></div>
                    </div>
                    <div class="rg-lp-ui-col is-sb">
                      <span class="rg-lp-ui-kicker">Storyboard</span>
                      <div class="rg-lp-ui-sb-row"><img src="/clean_mountain_backdrop.png" alt="" loading="lazy" decoding="async"><span>Scene 01<br><small>0:05</small></span></div>
                      <div class="rg-lp-ui-sb-row"><img src="/tokyo_1987_cinematic.jpg" alt="" loading="lazy" decoding="async"><span>Scene 02<br><small>0:06</small></span></div>
                    </div>
                  </div>
                </div>
                <span class="rg-lp-step-pill">01</span>
                <h3>Choose your scenes</h3>
                <p>Browse cinematic templates and select the scenes you want to use in your story.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-ui">
                  <div class="rg-lp-ui-tabs"><span class="is-on">Edit</span><span>Text</span><span>Media</span><span>Layers</span></div>
                  <div class="rg-lp-ui-swap">
                    <div class="rg-lp-ui-face"><img src="/ceo_portrait_alpha_cutout.png" alt="" loading="lazy" decoding="async"></div>
                    <span class="rg-lp-ui-swap-arrow" aria-hidden="true">→</span>
                    <div class="rg-lp-ui-face is-on"><img src="/portrait_cutout_clean.png" alt="" loading="lazy" decoding="async"></div>
                  </div>
                  <div class="rg-lp-ui-text-row"><span class="is-t">T</span><span class="is-val">The Human Journey</span></div>
                </div>
                <span class="rg-lp-step-pill">02</span>
                <h3>Make it yours</h3>
                <p>Replace content like portraits and update the headline to fit your story.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-ui">
                  <div class="rg-lp-ui-tabs"><span>Edit</span><span class="is-on">Motion</span><span>Color</span><span>Export</span></div>
                  <div class="rg-lp-ui-mini-preview" id="rg-lp-motion-demo">
                    <img src="/clean_mountain_backdrop.png" alt="" loading="lazy" decoding="async">
                    <div class="rg-lp-ui-scrubber"><i></i></div>
                  </div>
                  <div class="rg-lp-ui-presets">
                    <span class="is-chip is-on">Push In</span>
                    <span class="is-chip">Parallax</span>
                    <span class="is-chip">Orbit</span>
                    <button type="button" class="rg-lp-ui-rev" id="rg-lp-rev-toggle" aria-pressed="false" title="Preview Reverse motion">
                      <span>Reverse</span>
                      <i class="is-switch"></i>
                    </button>
                  </div>
                </div>
                <span class="rg-lp-step-pill">03</span>
                <h3>Shape the motion</h3>
                <p>Apply a motion preset, fine-tune the movement, and reverse it when needed.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-ui">
                  <div class="rg-lp-ui-tabs"><span>Edit</span><span class="is-on">Storyboard</span><span>Audio</span><span>Export</span></div>
                  <div class="rg-lp-ui-join">
                    <div class="rg-lp-ui-join-card"><img src="/clean_mountain_backdrop.png" alt="" loading="lazy" decoding="async"><small>Scene 01</small></div>
                    <span class="rg-lp-ui-bowtie" aria-hidden="true">⋈</span>
                    <div class="rg-lp-ui-join-card"><img src="/assets/landing/hero-archive-back.webp" alt="" loading="lazy" decoding="async"><small>Scene 02</small></div>
                  </div>
                  <div class="rg-lp-ui-wave" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <div class="rg-lp-ui-exp-btn">Export video</div>
                </div>
                <span class="rg-lp-step-pill">04</span>
                <h3>Finish your story</h3>
                <p>Arrange your scenes, add a smooth transition and audio, then export a polished video.</p>
              </div>
            </div>
          </div>

          <div class="rg-lp-how-or" role="separator"><span>OR</span></div>

          <!-- Path B: Start with your own media (Existing 4-step pipeline) -->
          <div class="rg-lp-how-group">
            <div class="rg-lp-how-head">
              <h3>Start with your own media</h3>
              <p>Turn your footage and images into a cinematic scene with motion.</p>
            </div>
            <div class="rg-lp-pipeline">
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-upload">
                  <div class="rg-lp-card-stack is-back"><img src="/clean_mountain_backdrop.png" alt="" loading="lazy" decoding="async"><span>scene.png</span></div>
                  <div class="rg-lp-card-stack is-front"><img src="/portrait_cutout_clean.png" alt="" loading="lazy" decoding="async"><span>portrait.png</span></div>
                </div>
                <span class="rg-lp-step-pill">01</span>
                <h3>Upload media</h3>
                <p>Add a portrait, background, or other assets.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-layers">
                  <div class="rg-lp-layer-plane is-bg"><img src="/clean_mountain_backdrop.png" alt="" loading="lazy" decoding="async"></div>
                  <div class="rg-lp-layer-plane is-fg"><img src="/portrait_cutout_clean.png" alt="" loading="lazy" decoding="async"></div>
                </div>
                <span class="rg-lp-step-pill">02</span>
                <h3>Separate layers</h3>
                <p>Cut out the subject and split foreground from background.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-animate">
                  <img class="rg-lp-ghost-a" src="/portrait_cutout_clean.png" alt="" loading="lazy" decoding="async">
                  <img class="rg-lp-ghost-b" src="/portrait_cutout_clean.png" alt="" loading="lazy" decoding="async">
                  <div class="rg-lp-mini-tl">
                    <span class="is-dot"></span><span class="is-line"></span><span class="is-dot is-on"></span><span class="is-line"></span><span class="is-dot"></span>
                  </div>
                </div>
                <span class="rg-lp-step-pill">03</span>
                <h3>Animate</h3>
                <p>Bring your scene to life with motion, depth, and camera effects.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-export">
                  <img class="is-exp-bg" src="/clean_mountain_backdrop.png" alt="" loading="lazy" decoding="async">
                  <img class="is-exp-fg" src="/portrait_cutout_clean.png" alt="" loading="lazy" decoding="async">
                  <span class="rg-lp-mini-badge">MP4</span>
                  <div class="rg-lp-mini-player">
                    <span class="is-play">▶</span>
                    <span class="is-bar"><i></i></span>
                    <span class="is-4k">4K</span>
                  </div>
                </div>
                <span class="rg-lp-step-pill">04</span>
                <h3>Export video</h3>
                <p>Render a polished, cinematic video ready to share.</p>
              </div>
            </div>
          </div>

          <div class="rg-lp-how-cta">
            <button type="button" class="rg-lp-cta is-lg" data-lp-act="get-started">Explore templates</button>
          </div>
        </div>
      </section>

      <!-- SIMPLE PRICING (REAL PLANS + IN-PAGE CHECKOUT OVERLAY!) -->
      <section class="rg-lp-section" id="rg-lp-pricing">
        <div class="rg-lp-section-inner is-pricing">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>Simple <span class="is-accent">pricing</span></h2>
            <p>Choose the plan that fits your creative workflow.</p>
            <div class="rg-lp-billing-toggle" role="group" aria-label="Billing cycle">
              <button type="button" data-lp-cycle="month" class="is-active">Monthly</button>
              <button type="button" data-lp-cycle="year">Annual <em>Save 17%</em></button>
            </div>
          </header>

          <div class="rg-lp-pricing-grid is-three" id="rg-lp-pricing-grid"></div>
        </div>
      </section>

      <footer class="rg-lp-footer">
        <span>© ${new Date().getFullYear()} Regaarder Motion</span>
        <div class="rg-lp-footer-links">
          <button type="button" data-lp-act="get-started">Open Studio</button>
          <button type="button" data-lp-act="pricing-sec">Plans &amp; Billing</button>
          <button type="button" data-lp-act="signin">Sign in</button>
        </div>
      </footer>
    `;

    document.body.appendChild(overlay);
    renderPricingCards(overlay);
    refreshLivePlans(overlay);
    wireHoverParallaxCards(overlay);

    const nav = overlay.querySelector('#rg-lp-nav');
    overlay.addEventListener('scroll', () => {
      nav?.classList.toggle('is-scrolled', overlay.scrollTop > 24);
    }, { passive: true });

    overlay.querySelectorAll('[data-lp-dot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        isPausedByHover = false;
        setActiveScene(overlay, Number(dot.dataset.lpDot));
      });
    });

    overlay.querySelectorAll('[data-lp-cycle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        billingCycle = btn.dataset.lpCycle === 'year' ? 'year' : 'month';
        overlay.querySelectorAll('[data-lp-cycle]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderPricingCards(overlay);
      });
    });

    overlay.querySelector('#rg-lp-brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      overlay.scrollTo({ top: 0, behavior: 'smooth' });
    });

    overlay.querySelectorAll('[data-lp-query]').forEach((card) => {
      card.addEventListener('click', () => enterTemplatesHome(card.dataset.lpQuery));
    });

    overlay.querySelectorAll('[data-lp-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.lpAct;
        if (act === 'signin') triggerAuth('signin');
        else if (act === 'signup') triggerAuth('signup');
        else if (act === 'get-started') enterTemplatesHome('');
        else if (act === 'create-sec') overlay.querySelector('#rg-lp-create')?.scrollIntoView({ behavior: 'smooth' });
        else if (act === 'how') overlay.querySelector('#rg-lp-how')?.scrollIntoView({ behavior: 'smooth' });
        else if (act === 'pricing-sec') overlay.querySelector('#rg-lp-pricing')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    const revBtn = overlay.querySelector('#rg-lp-rev-toggle');
    const motionDemo = overlay.querySelector('#rg-lp-motion-demo');
    revBtn?.addEventListener('click', () => {
      const next = revBtn.getAttribute('aria-pressed') !== 'true';
      revBtn.setAttribute('aria-pressed', String(next));
      revBtn.classList.toggle('is-on', next);
      motionDemo?.classList.toggle('is-reversed', next);
    });

    const dotsWrap = overlay.querySelector('.rg-lp-dots');
    const setPaused = (paused) => {
      isPausedByHover = paused;
      dotsWrap?.classList.toggle('is-paused', paused);
      if (paused) {
        if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
      } else {
        scheduleNext(overlay, 3200);
      }
    };

    const heroContent = overlay.querySelector('.rg-lp-content');
    heroContent?.addEventListener('mouseenter', () => setPaused(true));
    heroContent?.addEventListener('mouseleave', () => setPaused(false));
    dotsWrap?.addEventListener('mouseenter', () => setPaused(true));
    dotsWrap?.addEventListener('mouseleave', () => setPaused(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePlanOverlay();
    });

    const preloadOtherScenes = () => {
      const seen = new Set();
      const push = (url) => {
        if (!url || seen.has(url)) return;
        seen.add(url);
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
      };
      SCENES.slice(1).forEach((sc) => {
        sc.layers.forEach((l) => push(l.src));
        (sc.archiveStack || []).forEach((c) => {
          push(c.src);
          if (c.cast) {
            push(c.cast.subject);
            (c.cast.crowd || []).forEach((m) => push(m.src));
          }
        });
      });
    };
    if (document.readyState === 'complete') setTimeout(preloadOtherScenes, 800);
    else window.addEventListener('load', () => setTimeout(preloadOtherScenes, 800), { once: true });

    startCycle(overlay);
    return overlay;
  }

  function releaseBootCurtain() {
    document.documentElement.classList.remove('rg-lp-boot');
  }

  function init() {
    if (isSignedIn()) {
      releaseBootCurtain();
      return;
    }
    mountLanding();
    requestAnimationFrame(releaseBootCurtain);
  }

  window.RegaarderLanding = {
    show: mountLanding,
    hide: hideLanding,
    openPlan: (planId) => {
      const ov = mountLanding();
      openPlanOverlay(ov, planId);
    },
    setScene: (i) => {
      const ov = document.getElementById('rg-landing-overlay');
      if (ov) setActiveScene(ov, i);
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

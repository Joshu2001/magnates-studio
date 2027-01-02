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

  const isDesktopMac = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints <= 1;
  document.documentElement.classList.toggle('rg-mac-rendering', isDesktopMac);

  const SCENES = [
    {
      id: 'parallax',
      label: 'Depth Parallax Multi-Layer',
      durationMs: 6500,
      isDemoHero: true,
      kicker: 'The Rise Of',
      title: 'An Empire',
      headline: ['Cinematic video'],
      accent: 'from flat photos.',
      subtitle: 'Animate depth, cut out subjects, and build 3D parallax scenes in minutes. The power of After Effects, simplified.',
      layers: [
        { src: '/hiker_background_inpainted.png', cls: 'is-bg' },
        { src: '/parallax_cloud_wisps.webp', cls: 'is-clouds' },
        { src: '/parallax_mountain_ridge_cutout.webp', cls: 'is-mid' },
        { src: '/parallax_hiker_cutout.webp', cls: 'is-fg' },
      ],
    },
  ];

  // Five interactive showcase occasions ("What you can create" carousel)
  const OCCASIONS = [
    {
      id: 'portraits',
      num: 1,
      tabTitle: 'Documentary Portraits',
      tabSub: 'Depth cutouts',
      sideTitle: 'Documentary Portraits',
      tag: '4K Ready',
      effect: 'Subject Cutout + Depth Separation',
      mode: 'portrait',
      bg: '/creator_background_plate.webp',
      fg: '/portrait_cutout_clean.webp',
      fgCls: 'is-fg-portrait',
      query: 'portrait',
    },
    {
      id: 'historical',
      num: 2,
      tabTitle: 'Historical & Epic',
      tabSub: 'Active layered motion',
      sideTitle: 'Historical Scenes',
      tag: 'Multi-Layer',
      effect: '3D Camera Parallax + Depth Text',
      mode: 'alpine',
      bg: '/clean_mountain_backdrop.webp',
      mid: '/parallax_mountain_ridge_cutout.webp',
      fg: '/parallax_cloud_wisps.webp',
      fgCls: 'is-fg-clouds',
      query: 'documentary',
    },
    {
      id: 'business',
      num: 3,
      tabTitle: 'Business & News',
      tabSub: 'Documentary storytelling',
      sideTitle: 'Business Storytelling',
      tag: '3D Motion',
      effect: '3D Press Card + Camera Push',
      mode: 'card',
      bg: '/countdown_warroom_clean_bg.webp',
      fg: '/forbes_article_reference.webp',
      fgCls: 'is-fg-card',
      query: 'forbes',
    },
    {
      id: 'titles',
      num: 4,
      tabTitle: 'Cinematic Titles',
      tabSub: 'Book & film reveals',
      sideTitle: 'Cinematic Reveals',
      tag: 'Auto Depth',
      effect: 'Depth Text Behind Subject',
      mode: 'hikerTitle',
      bg: '/hiker_background_inpainted.png',
      mid: '/parallax_mountain_ridge_cutout.webp',
      fg: '/parallax_hiker_cutout.webp',
      fgCls: 'is-fg-hiker',
      titleSmall: 'THE HIDDEN',
      titleMain: 'PEAK',
      query: 'parallax',
    },
    {
      id: 'travel',
      num: 5,
      tabTitle: 'Travel & Nature',
      tabSub: 'Sweeping landscape motion',
      sideTitle: 'Travel & Nature',
      tag: 'Multi-Layer',
      effect: 'Multi-Layer Sky & Ridge Drift',
      mode: 'landscape',
      bg: '/clean_mountain_backdrop.webp',
      mid: '/parallax_mountain_ridge_cutout.webp',
      fg: '/parallax_cloud_wisps.webp',
      fgCls: 'is-fg-clouds',
      query: 'landscape',
    },
  ];
  let activeOccasionIdx = 1; // Default active: "2 Historical & Epic" matching Image 2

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
    },
    {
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
    },
    {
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
    },
    {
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
    },
  ];

  let activeIdx = 0;
  let cycleTimer = null;
  let playToken = 0;
  let isPausedByHover = false;
  let billingCycle = 'month'; // 'month' | 'year'
  let archiveRafId = null;

  // True 3D pinhole corridor rig mirrored from carnival-archive.js for the King & 8 spectators
  const LP_ARCH_ZOOM_KEYS = [
    [0.00, 1.00], [1.60, 1.06], [3.20, 1.15], [4.65, 1.18],
    [5.85, 1.09], [7.35, 1.03], [8.90, 1.00], [10.0, 0.98],
  ];
  const LP_CAM_Z_KEYS = [
    [0.00, 0.50], [2.40, 0.56], [4.65, 0.58],
    [5.60, 0.44], [6.60, 0.28], [7.70, 0.12], [8.90, 0.00], [10.0, -0.02],
  ];
  const LP_CROWD_RIG = [
    { cls: 'is-sp-1', ex: 0.300, ey: 0.455, h: 0.50, z: 0.695, mx: 1,  maxMag: 2.8, delay: 0.05 },
    { cls: 'is-sp-2', ex: 0.695, ey: 0.458, h: 0.49, z: 0.705, mx: -1, maxMag: 2.8, delay: 0.10 },
    { cls: 'is-sp-3', ex: 0.388, ey: 0.495, h: 0.54, z: 0.675, mx: 1,  maxMag: 3.1, delay: 0.22 },
    { cls: 'is-sp-4', ex: 0.195, ey: 0.380, h: 0.74, z: 0.485, mx: 1,  maxMag: 2.5, delay: 0.65 },
    { cls: 'is-sp-5', ex: 0.822, ey: 0.398, h: 0.67, z: 0.450, mx: -1, maxMag: 2.4, delay: 0.80 },
    { cls: 'is-sp-6', ex: 0.602, ey: 0.395, h: 0.74, z: 0.585, mx: 1,  maxMag: 2.7, delay: 0.70 },
    { cls: 'is-sp-7', ex: 0.068, ey: 0.265, h: 0.98, z: 0.340, mx: -1, maxMag: 2.1, delay: 1.05 },
    { cls: 'is-sp-8', ex: 0.932, ey: 0.245, h: 1.08, z: 0.305, mx: 1,  maxMag: 2.1, delay: 1.15 },
  ];

  function lpClamp(x) { return Math.max(0, Math.min(1, x)); }
  function lpEase(x) { const p = lpClamp(x); return p * p * (3 - 2 * p); }
  function lpMix(a, b, p) { return a + (b - a) * p; }
  function lpPchip(keys, t) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const [t0, y0] = keys[i], [t1, y1] = keys[i + 1];
    const h = Math.max(1e-5, t1 - t0);
    const u = (t - t0) / h;
    const sl = (k) => (keys[k + 1][1] - keys[k][1]) / Math.max(1e-5, keys[k + 1][0] - keys[k][0]);
    const d0 = i === 0 ? sl(0) : (sl(i - 1) * sl(i) <= 0 ? 0 : (sl(i - 1) + sl(i)) * 0.5);
    const d1 = i === n - 2 ? sl(n - 2) : (sl(i) * sl(i + 1) <= 0 ? 0 : (sl(i) + sl(i + 1)) * 0.5);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * d0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * d1;
  }

  function stopArchiveRig() {
    if (archiveRafId) {
      cancelAnimationFrame(archiveRafId);
      archiveRafId = null;
    }
  }

  const archiveRigCache = new WeakMap();

  function getArchiveRigRefs(sceneEl) {
    let refs = archiveRigCache.get(sceneEl);
    if (refs) return refs;
    const bgEl = sceneEl.querySelector('.rg-lp-archive-card.is-card-3 .rg-lp-arch-bg');
    const subjEl = sceneEl.querySelector('.rg-lp-arch-subject');
    const crowd = LP_CROWD_RIG.map((sp) => {
      const el = sceneEl.querySelector(`.rg-lp-arch-crowd.${sp.cls}`);
      if (el) el.style.height = `${(sp.h * 100).toFixed(2)}%`;
      return { sp, el, lastBlur: -1, lastOp: '' };
    });
    refs = { bgEl, subjEl, crowd };
    archiveRigCache.set(sceneEl, refs);
    return refs;
  }

  function applyArchiveRigAt(sceneEl, elapsedSec) {
    if (!sceneEl) return;
    const { bgEl, subjEl, crowd } = getArchiveRigRefs(sceneEl);
    // Map 16.5s landing duration cleanly into the 9.6s Act 1..pull-back corridor + relaxed settled hold
    const pNorm = lpClamp(elapsedSec / 16.5);
    const at = pNorm <= 0.78 ? lpMix(0, 9.2, pNorm / 0.78) : lpMix(9.2, 10.0, (pNorm - 0.78) / 0.22);
    const zCam = lpPchip(LP_CAM_Z_KEYS, at);
    const stageZoom = lpPchip(LP_ARCH_ZOOM_KEYS, at);
    const vanishY = 0.44;

    // 1. Background viewport counter-parallax (never static!)
    if (bgEl) {
      const bgScale = lpMix(1.03, 1.11, lpClamp((stageZoom - 1) / 0.18));
      const bgY = lpMix(0.6, -1.2, lpEase(pNorm));
      bgEl.style.transform = `translate3d(0, ${bgY.toFixed(2)}%, 0) scale(${bgScale.toFixed(3)})`;
    }

    // 2. King subject — gently pushes in during Act 1 with crown/head kept cleanly inside viewport!
    if (subjEl) {
      const subScale = lpMix(0.95, 1.07, lpClamp((stageZoom - 1) / 0.18)) * lpMix(1.0, 1.02, lpEase(at / 9.0));
      const subY = lpMix(2.2, 0.0, lpEase(lpClamp(at / 7.5)));
      subjEl.style.transform = `translate3d(-50%, ${subY.toFixed(2)}%, 0) scale(${subScale.toFixed(3)})`;
    }

    // 3. All 8 spectators — cached DOM refs + bucketed blur updates to avoid 60fps layout/filter thrash
    for (let i = 0; i < crowd.length; i++) {
      const entry = crowd[i];
      const { sp, el } = entry;
      if (!el) continue;
      const zWorld = lpClamp(sp.z - sp.delay * 0.06);
      const dist = zWorld - zCam;
      if (dist <= 0.045) {
        if (entry.lastOp !== '0') { el.style.opacity = '0'; entry.lastOp = '0'; }
        continue;
      }
      const rawMag = zWorld / dist;
      if (rawMag > sp.maxMag * 1.48) {
        if (entry.lastOp !== '0') { el.style.opacity = '0'; entry.lastOp = '0'; }
        continue;
      }
      const mag = Math.min(sp.maxMag, rawMag);
      const xPct = (0.5 + (sp.ex - 0.5) * mag) * 100;
      const yPct = (vanishY + (sp.ey - vanishY) * mag) * 100;
      const opacity = lpEase((sp.maxMag * 1.42 - rawMag) / Math.max(0.38, sp.maxMag * 0.45)) * lpEase((at - 0.6 - sp.delay * 1.4) / 0.45);
      const opStr = opacity.toFixed(3);
      const blurBucket = Math.round(4.2 * lpClamp((mag - 1.32) / 1.6) * 2) / 2;

      el.style.left = `${xPct.toFixed(2)}%`;
      el.style.top = `${yPct.toFixed(2)}%`;
      if (opStr !== entry.lastOp) {
        el.style.opacity = opStr;
        entry.lastOp = opStr;
      }
      el.style.transform = `translate3d(-50%, 0%, 0) scale(${mag.toFixed(3)}) scaleX(${sp.mx})`;
      if (blurBucket !== entry.lastBlur) {
        entry.lastBlur = blurBucket;
        el.style.filter = blurBucket > 0.2
          ? `blur(${blurBucket.toFixed(1)}px) brightness(0.86) contrast(1.06) drop-shadow(0 8px 16px rgba(0,0,0,0.72))`
          : 'brightness(0.86) contrast(1.06) drop-shadow(0 8px 16px rgba(0,0,0,0.72))';
      }
    }
  }

  function startArchiveRig(sceneEl, token) {
    stopArchiveRig();
    if (!sceneEl || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      applyArchiveRigAt(sceneEl, 12.0);
      return;
    }
    const t0 = performance.now();
    const tick = (now) => {
      if (token !== playToken || !sceneEl.classList.contains('is-active')) {
        stopArchiveRig();
        return;
      }
      if (!isPausedByHover && !document.hidden) {
        applyArchiveRigAt(sceneEl, (now - t0) / 1000);
      }
      archiveRafId = requestAnimationFrame(tick);
    };
    applyArchiveRigAt(sceneEl, 0);
    archiveRafId = requestAnimationFrame(tick);
  }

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
    stopArchiveRig();
    playToken++;
    el.dispatchEvent(new Event('rg:stop-demo'));
    el.classList.add('is-leaving');
    document.body.classList.remove('rg-has-landing');
    document.body.classList.add('rg-app-mounted');
    setTimeout(() => el.classList.add('is-hidden'), 260);
    window.RegaarderEngineLoader?.loadAll();
  }

  function scheduleNext(overlay, delayMs) {
    if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
    if (isPausedByHover || SCENES.length <= 1) return;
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
    const heroEl = overlay.querySelector('.rg-lp-hero');
    if (heroEl) heroEl.classList.toggle('is-demo-hero', Boolean(scMeta.isDemoHero));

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
      if (scMeta.id === 'dossier') {
        startArchiveRig(activeEl, token);
      } else {
        stopArchiveRig();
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

  /* Calm 60–30–10 unblur/spotlight guide triggered when clicking "Get started". */
  function startGettingStartedGuide() {
    document.getElementById('rg-guide-layer')?.remove();

    const styleId = 'rg-guide-styles';
    if (!document.getElementById(styleId)) {
      const st = document.createElement('style');
      st.id = styleId;
      st.textContent = `
        #rg-guide-layer { position: fixed; inset: 0; z-index: 120000; pointer-events: none; font-family: inherit; }
        .rg-guide-shade { position: fixed; background: rgba(10, 10, 18, 0.72); pointer-events: auto; transition: all .22s ease; }
        .rg-guide-ring { position: fixed; border-radius: 12px; border: 1.5px solid #9668DB; pointer-events: none; transition: all .22s ease; box-shadow: 0 0 0 1px rgba(150,104,219,0.28); }
        .rg-guide-card {
          position: fixed; z-index: 120002; width: min(296px, calc(100vw - 24px));
          background: #14131C; border: 1px solid #262332; border-radius: 12px;
          padding: 14px 16px; color: #EAE7F2; pointer-events: auto;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.48); transition: top .2s ease, left .2s ease;
        }
        .rg-guide-step { font-size: 11px; color: #9D99AD; margin-bottom: 6px; font-weight: 500; }
        .rg-guide-title { font-size: 14px; font-weight: 600; color: #F5F3FA; margin: 0 0 4px; line-height: 1.35; }
        .rg-guide-desc { font-size: 12.5px; color: #B8B4C6; margin: 0 0 12px; line-height: 1.45; }
        .rg-guide-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .rg-guide-skip { background: transparent; border: 0; color: #9D99AD; font-size: 12px; padding: 6px 4px; cursor: pointer; }
        .rg-guide-skip:hover { color: #EAE7F2; }
        .rg-guide-next { background: #532F6D; border: 0; color: #F8F6FC; font-size: 12px; font-weight: 600; padding: 7px 14px; border-radius: 999px; cursor: pointer; }
        .rg-guide-next:hover { background: #643982; }
      `;
      document.head.appendChild(st);
    }

    const layer = document.createElement('div');
    layer.id = 'rg-guide-layer';
    layer.innerHTML = `
      <div class="rg-guide-shade" data-pane="t"></div>
      <div class="rg-guide-shade" data-pane="r"></div>
      <div class="rg-guide-shade" data-pane="b"></div>
      <div class="rg-guide-shade" data-pane="l"></div>
      <div class="rg-guide-ring"></div>
      <div class="rg-guide-card" role="dialog" aria-live="polite">
        <div class="rg-guide-step"></div>
        <h4 class="rg-guide-title"></h4>
        <p class="rg-guide-desc"></p>
        <div class="rg-guide-actions">
          <button type="button" class="rg-guide-skip">Skip</button>
          <button type="button" class="rg-guide-next">Next</button>
        </div>
      </div>
    `;
    document.body.appendChild(layer);

    const panes = {
      t: layer.querySelector('[data-pane="t"]'),
      r: layer.querySelector('[data-pane="r"]'),
      b: layer.querySelector('[data-pane="b"]'),
      l: layer.querySelector('[data-pane="l"]'),
    };
    const ring = layer.querySelector('.rg-guide-ring');
    const card = layer.querySelector('.rg-guide-card');
    const stepEl = layer.querySelector('.rg-guide-step');
    const titleEl = layer.querySelector('.rg-guide-title');
    const descEl = layer.querySelector('.rg-guide-desc');
    const nextBtn = layer.querySelector('.rg-guide-next');
    const skipBtn = layer.querySelector('.rg-guide-skip');

    let step = 0;
    let pollTimer = null;
    let disposed = false;

    const steps = [
      {
        label: 'Step 1 of 3',
        title: 'Choose a template to start',
        desc: 'Click any template card to open it in the editor with your scene already set up.',
        cta: 'Got it',
        getTarget: () => document.querySelector('#home-templates-grid .home-tpl-card'),
      },
      {
        label: 'Step 2 of 3',
        title: 'Add more scenes',
        desc: 'Use Add scene in the storyboard strip to stack multiple templates into one video.',
        cta: 'Next',
        getTarget: () => document.querySelector('#modal-top-template-customizer .rg-sb-add, #btn-storyboard-add-scene'),
      },
      {
        label: 'Step 3 of 3',
        title: 'Customize in the inspector',
        desc: 'Use the inspector panel to edit text, replace media, and adjust style or motion.',
        cta: 'Done',
        getTarget: () => document.querySelector('#modal-top-template-customizer .rg-inspector-shell'),
      },
    ];

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      clearInterval(pollTimer);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDocClick, true);
      layer.remove();
    };

    const position = () => {
      if (disposed) return;
      const cfg = steps[step];
      if (step === 0) {
        const modal = document.getElementById('modal-top-template-customizer');
        if (modal && getComputedStyle(modal).display !== 'none') {
          modal.style.display = 'none';
          document.body.classList.remove('rg-blank-project-mode');
        }
        const homeView = document.getElementById('home-templates-discovery');
        if (homeView && getComputedStyle(homeView).display === 'none') {
          homeView.style.display = 'block';
        }
      }
      const target = cfg?.getTarget();
      if (!target) {
        layer.style.display = 'none';
        return;
      }
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        layer.style.display = 'none';
        return;
      }
      layer.style.display = 'block';
      const pad = 8;
      const x1 = Math.max(0, rect.left - pad);
      const y1 = Math.max(0, rect.top - pad);
      const x2 = Math.min(window.innerWidth, rect.right + pad);
      const y2 = Math.min(window.innerHeight, rect.bottom + pad);
      panes.t.style.cssText = `top:0;left:0;right:0;height:${y1}px;`;
      panes.b.style.cssText = `top:${y2}px;left:0;right:0;bottom:0;`;
      panes.l.style.cssText = `top:${y1}px;left:0;width:${x1}px;height:${Math.max(0, y2 - y1)}px;`;
      panes.r.style.cssText = `top:${y1}px;left:${x2}px;right:0;height:${Math.max(0, y2 - y1)}px;`;
      ring.style.cssText = `top:${y1}px;left:${x1}px;width:${Math.max(0, x2 - x1)}px;height:${Math.max(0, y2 - y1)}px;`;

      stepEl.textContent = cfg.label;
      titleEl.textContent = cfg.title;
      descEl.textContent = cfg.desc;
      nextBtn.textContent = cfg.cta;

      const cardW = card.offsetWidth || 296;
      const cardH = card.offsetHeight || 138;
      let cx = x2 + 16;
      let cy = y1;
      if (cx + cardW > window.innerWidth - 12) cx = x1 - cardW - 16;
      if (cx < 12) {
        cx = Math.max(12, Math.min(window.innerWidth - cardW - 12, x1));
        cy = y2 + 14;
      }
      if (cy + cardH > window.innerHeight - 12) cy = Math.max(12, y1 - cardH - 14);
      card.style.left = `${cx}px`;
      card.style.top = `${cy}px`;
    };

    const waitForEditorThenStep2 = () => {
      layer.style.display = 'none';
      clearInterval(pollTimer);
      let tries = 0;
      pollTimer = setInterval(() => {
        if (disposed || ++tries > 120) { clearInterval(pollTimer); return; }
        const modal = document.getElementById('modal-top-template-customizer');
        if (modal && getComputedStyle(modal).display !== 'none') {
          clearInterval(pollTimer);
          step = 1;
          setTimeout(position, 280);
        }
      }, 250);
    };

    const onKey = (e) => { if (e.key === 'Escape') cleanup(); };
    const onDocClick = (e) => {
      if (step === 0 && e.target.closest?.('#home-templates-grid .home-tpl-card')) {
        waitForEditorThenStep2();
      }
    };

    skipBtn.addEventListener('click', cleanup);
    Object.values(panes).forEach((p) => p.addEventListener('click', cleanup));
    nextBtn.addEventListener('click', () => {
      if (step === 0) {
        waitForEditorThenStep2();
        return;
      }
      if (step < steps.length - 1) {
        step++;
        position();
        return;
      }
      cleanup();
    });

    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onDocClick, true);
    position();
  }

  function forceTemplatesGalleryVisible() {
    document.body.classList.remove('rg-blank-project-mode');
    if (typeof window.closeTopTemplateCustomizer === 'function') {
      try { window.closeTopTemplateCustomizer(); } catch (_) {}
    }
    const modal = document.getElementById('modal-top-template-customizer');
    if (modal) modal.style.display = 'none';
    document.querySelectorAll('.vector-export-modal').forEach((m) => {
      if (m.style.display !== 'none') m.style.display = 'none';
    });
    const editorView = document.getElementById('editor-workspace');
    if (editorView) editorView.style.display = 'none';
    if (typeof window.switchStudioView === 'function') {
      try { window.switchStudioView('home'); } catch (_) {}
    }
    const homeView = document.getElementById('home-templates-discovery');
    if (homeView) homeView.style.display = 'block';
  }

  function enterTemplatesHome(optionalQuery) {
    // Land directly on the Templates view (no slow scrolling from Home hero).
    forceTemplatesGalleryVisible();
    hideLanding();
    const jumpToTemplates = () => {
      forceTemplatesGalleryVisible();
      if (optionalQuery) {
        const inp = document.getElementById('home-template-search-input');
        if (inp) {
          inp.value = optionalQuery;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      if (typeof window.RegaarderUnifiedEditor?.goToTemplates === 'function') {
        window.RegaarderUnifiedEditor.goToTemplates(true);
      } else {
        const target = document.querySelector('#home-templates-discovery .rm-library-controls')
          || document.getElementById('home-templates-grid');
        target?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
      }
    };
    jumpToTemplates();
    setTimeout(() => {
      jumpToTemplates();
      if (!optionalQuery) {
        setTimeout(startGettingStartedGuide, 180);
      }
    }, 120);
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
              <button type="button" data-int="year" class="${isYear ? 'is-active' : ''}">Annual <em>2 months free</em></button>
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
    if (isDesktopMac) return;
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

  function buildSidePreviewCard(occ, idx) {
    return `
      <button type="button" class="rg-lp-occ-side-card" data-occ-idx="${idx}" aria-label="Preview ${occ.sideTitle}">
        <div class="rg-lp-occ-side-media">
          <img class="rg-lp-px-bg" src="${occ.bg}" alt="" loading="lazy" decoding="async">
          ${occ.mid ? `<img class="rg-lp-px-mid" src="${occ.mid}" alt="" loading="lazy" decoding="async">` : ''}
          ${occ.titleMain ? `<span class="rg-lp-occ-side-title-overlay">${occ.titleSmall ? `<small>${occ.titleSmall}</small>` : ''}${occ.titleMain}</span>` : ''}
          <img class="rg-lp-px-fg ${occ.fgCls || ''}" src="${occ.fg}" alt="${occ.sideTitle}" loading="lazy" decoding="async">
          <span class="rg-lp-occ-side-tag">${occ.tag}</span>
          <span class="rg-lp-occ-side-play" aria-hidden="true">
            <svg viewBox="0 0 16 16"><polygon points="5,3 13,8 5,13"/></svg>
          </span>
        </div>
        <span class="rg-lp-occ-side-label">${occ.sideTitle}</span>
      </button>
    `;
  }

  function buildShowcaseSlideHtml(occ) {
    if (occ.mode === 'alpine') {
      return `
        <div class="rg-lp-demo-pane is-still" aria-hidden="true">
          <div class="rg-lp-demo-still-sky"></div>
          <img class="rg-lp-demo-still-clouds" src="/parallax_cloud_wisps.webp" alt="" loading="eager" decoding="async">
          <img class="rg-lp-demo-still-ridge" src="/parallax_mountain_ridge_cutout.webp" alt="" loading="eager" decoding="async">
          <div class="rg-lp-demo-still-haze"></div>
          <img class="rg-lp-demo-still-ledge" src="/parallax_foreground_ledge_cutout.png" alt="" loading="eager" decoding="async">
          <span class="rg-lp-demo-contact-shadow is-left"></span>
          <img class="rg-lp-demo-still-hiker" src="/parallax_hiker_cutout.webp" alt="" loading="eager" decoding="async">
          <span class="rg-lp-demo-pill is-left">STILL PHOTO</span>
        </div>
        <div class="rg-lp-demo-pane is-video" aria-hidden="true">
          <div class="rg-lp-demo-video-sky"></div>
          <img class="rg-lp-demo-mid" src="/parallax_mountain_ridge_cutout.webp" alt="" loading="eager" decoding="async">
          <div class="rg-lp-demo-sky-haze"></div>
          <img class="rg-lp-demo-clouds" src="/parallax_cloud_wisps.webp" alt="" loading="eager" decoding="async">
          <svg class="rg-lp-demo-wireframe" viewBox="0 0 1000 620" preserveAspectRatio="none">
            <line x1="500" y1="0"   x2="608" y2="108" stroke="rgba(255,255,255,0.78)" stroke-width="1.3" stroke-dasharray="5 5"/>
            <line x1="1000" y1="0"  x2="928" y2="108" stroke="rgba(255,255,255,0.78)" stroke-width="1.3" stroke-dasharray="5 5"/>
            <line x1="500" y1="620" x2="608" y2="492" stroke="rgba(255,255,255,0.70)" stroke-width="1.3" stroke-dasharray="5 5"/>
            <line x1="1000" y1="620" x2="928" y2="492" stroke="rgba(255,255,255,0.70)" stroke-width="1.3" stroke-dasharray="5 5"/>
            <rect x="608" y="108" width="320" height="384" fill="none" stroke="rgba(255,255,255,0.66)" stroke-width="1.25" stroke-dasharray="4 4"/>
          </svg>
          <div class="rg-lp-demo-title">
            <small>THE RISE OF</small>
            <strong>AN EMPIRE</strong>
          </div>
          <img class="rg-lp-demo-ledge" src="/parallax_foreground_ledge_cutout.png" alt="" loading="eager" decoding="async">
          <span class="rg-lp-demo-contact-shadow is-right"></span>
          <img class="rg-lp-demo-hiker" src="/parallax_hiker_cutout.webp" alt="" loading="eager" decoding="async">
          <span class="rg-lp-demo-pill is-right">3D PARALLAX VIDEO</span>
          <span class="rg-lp-occ-effect-pill">Effect: ${occ.effect}</span>
        </div>
      `;
    }
    return `
      <div class="rg-lp-demo-pane is-still is-generic-still" aria-hidden="true">
        <img class="rg-lp-occ-gen-bg is-flat" src="${occ.bg}" alt="" loading="lazy" decoding="async">
        ${occ.mid ? `<img class="rg-lp-occ-gen-mid is-flat" src="${occ.mid}" alt="" loading="lazy" decoding="async">` : ''}
        <img class="rg-lp-occ-gen-fg ${occ.fgCls || ''} is-flat" src="${occ.fg}" alt="" loading="lazy" decoding="async">
        <span class="rg-lp-demo-pill is-left">STILL PHOTO</span>
      </div>
      <div class="rg-lp-demo-pane is-video is-generic-video" aria-hidden="true">
        <img class="rg-lp-occ-gen-bg is-depth" src="${occ.bg}" alt="" loading="lazy" decoding="async">
        ${occ.mid ? `<img class="rg-lp-occ-gen-mid is-depth" src="${occ.mid}" alt="" loading="lazy" decoding="async">` : ''}
        ${occ.titleMain ? `<div class="rg-lp-occ-gen-title"><small>${occ.titleSmall || ''}</small><strong>${occ.titleMain}</strong></div>` : ''}
        <img class="rg-lp-occ-gen-fg ${occ.fgCls || ''} is-depth" src="${occ.fg}" alt="" loading="lazy" decoding="async">
        <svg class="rg-lp-demo-wireframe" viewBox="0 0 1000 620" preserveAspectRatio="none">
          <line x1="500" y1="0"   x2="608" y2="108" stroke="rgba(255,255,255,0.52)" stroke-width="1.2" stroke-dasharray="5 5"/>
          <line x1="1000" y1="0"  x2="928" y2="108" stroke="rgba(255,255,255,0.52)" stroke-width="1.2" stroke-dasharray="5 5"/>
          <line x1="500" y1="620" x2="608" y2="492" stroke="rgba(255,255,255,0.46)" stroke-width="1.2" stroke-dasharray="5 5"/>
          <line x1="1000" y1="620" x2="928" y2="492" stroke="rgba(255,255,255,0.46)" stroke-width="1.2" stroke-dasharray="5 5"/>
          <rect x="608" y="108" width="320" height="384" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.1" stroke-dasharray="4 4"/>
        </svg>
        <span class="rg-lp-demo-pill is-right">3D PARALLAX VIDEO</span>
        <span class="rg-lp-occ-effect-pill">Effect: ${occ.effect}</span>
      </div>
    `;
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

    const occTabsHtml = OCCASIONS.map((occ, i) => `
      <button type="button" class="rg-lp-occ-tab${i === activeOccasionIdx ? ' is-active' : ''}" data-occ-idx="${i}" role="tab" aria-selected="${i === activeOccasionIdx}">
        <span class="rg-lp-occ-num">${occ.num}</span>
        <span class="rg-lp-occ-tab-text">
          <strong>${occ.tabTitle}</strong>
          <small>${occ.tabSub}</small>
        </span>
      </button>
    `).join('');

    const occDotsHtml = OCCASIONS.map((occ, i) => `
      <button type="button" class="rg-lp-occ-dot${i === activeOccasionIdx ? ' is-active' : ''}" data-occ-idx="${i}" aria-label="${occ.tabTitle}" aria-current="${i === activeOccasionIdx}"></button>
    `).join('');

    const leftSideHtml = [buildSidePreviewCard(OCCASIONS[0], 0), buildSidePreviewCard(OCCASIONS[2], 2)].join('');
    const rightSideHtml = [buildSidePreviewCard(OCCASIONS[1], 1), buildSidePreviewCard(OCCASIONS[3], 3)].join('');

    const copySlidesHtml = SCENES.map((sc, i) => {
      const tag = i === 0 ? 'h1' : 'div';
      let wIdx = 0;
      const wrapWords = (text) => text
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => `<span class="rg-lp-word-clip"><span class="rg-lp-word" style="--w:${wIdx++}">${word}</span></span>`)
        .join(' ');
      const leadHtml = sc.headline.map((line) => wrapWords(line)).join('<br>');
      const accentHtml = wrapWords(sc.accent);
      return `
        <div class="rg-lp-copy-slide${i === 0 ? ' is-active is-playing' : ''}" data-copy="${sc.id}" aria-hidden="${i !== 0}">
          <${tag} class="rg-lp-headline">
            <span class="rg-lp-hl-lead">${leadHtml}</span>
            <span class="is-accent">${accentHtml}</span>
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
          <button type="button" class="rg-lp-nav-cta" data-lp-act="signup">Create free account</button>
        </div>
      </nav>

      <!-- HERO -->
      <section class="rg-lp-hero is-demo-hero" id="rg-lp-top">
        <div class="rg-lp-scenes" aria-hidden="true">${scenesHtml}</div>
        <div class="rg-lp-scrim" aria-hidden="true"></div>
        <div class="rg-lp-demo-aura" aria-hidden="true"></div>

        <div class="rg-lp-hero-grid">
          <div class="rg-lp-content">
            <div class="rg-lp-copy-stack" aria-live="polite">
              ${copySlidesHtml}
            </div>
            <div class="rg-lp-actions">
              <button type="button" class="rg-lp-cta is-lg" data-lp-act="signup">Create free account</button>
              <button type="button" class="rg-lp-showcase-btn is-demo-secondary" data-lp-act="how">
                <svg viewBox="0 0 16 16" class="rg-lp-play-outline" aria-hidden="true"><polygon points="4.5,2.8 12.8,8 4.5,13.2" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>
                <span>See how it works (0:45)</span>
              </button>
              <button type="button" class="rg-lp-showcase-btn is-alt-secondary" data-lp-act="get-started">
                <span>Get started</span>
                <svg viewBox="0 0 16 16" class="rg-lp-arrow" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </div>
            <p class="rg-lp-hero-note">Free to start &middot; Instant 4K exports</p>
          </div>

          <div class="rg-lp-demo-stage" id="rg-lp-demo-stage">
            <div class="rg-lp-demo-card" id="rg-lp-demo-card" style="--split:50%;--depth:0.54;--px:0;--py:0;--progress:0.133;">
              <div class="rg-lp-demo-viewport" id="rg-lp-demo-viewport">
                <!-- Left half: Flat Still Photo (matched alpine horizon, cool daylight) -->
                <div class="rg-lp-demo-pane is-still" aria-hidden="true">
                  <div class="rg-lp-demo-still-sky"></div>
                  <img class="rg-lp-demo-still-clouds" src="/parallax_cloud_wisps.webp" alt="" loading="eager" decoding="async">
                  <img class="rg-lp-demo-still-ridge" src="/parallax_mountain_ridge_cutout.webp" alt="" loading="eager" decoding="async">
                  <div class="rg-lp-demo-still-haze"></div>
                  <img class="rg-lp-demo-still-ledge" src="/parallax_foreground_ledge_cutout.png" alt="" loading="eager" decoding="async">
                  <span class="rg-lp-demo-contact-shadow is-left"></span>
                  <img class="rg-lp-demo-still-hiker" src="/parallax_hiker_cutout.webp" alt="" loading="eager" decoding="async">
                  <span class="rg-lp-demo-pill is-left">STILL PHOTO</span>
                </div>

                <!-- Right half: Layered 3D Parallax Video (same horizon, atmospheric depth) -->
                <div class="rg-lp-demo-pane is-video" aria-hidden="true">
                  <div class="rg-lp-demo-video-sky"></div>
                  <img class="rg-lp-demo-mid" src="/parallax_mountain_ridge_cutout.webp" alt="" loading="eager" decoding="async">
                  <div class="rg-lp-demo-sky-haze"></div>
                  <img class="rg-lp-demo-clouds" src="/parallax_cloud_wisps.webp" alt="" loading="eager" decoding="async">
                  <svg class="rg-lp-demo-wireframe" viewBox="0 0 1000 620" preserveAspectRatio="none">
                    <line x1="500" y1="0"   x2="608" y2="108" stroke="rgba(255,255,255,0.65)" stroke-width="1.25" stroke-dasharray="5 5"/>
                    <line x1="1000" y1="0"  x2="928" y2="108" stroke="rgba(255,255,255,0.65)" stroke-width="1.25" stroke-dasharray="5 5"/>
                    <line x1="500" y1="620" x2="608" y2="492" stroke="rgba(255,255,255,0.55)" stroke-width="1.25" stroke-dasharray="5 5"/>
                    <line x1="1000" y1="620" x2="928" y2="492" stroke="rgba(255,255,255,0.55)" stroke-width="1.25" stroke-dasharray="5 5"/>
                    <rect x="608" y="108" width="320" height="384" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="1.2" stroke-dasharray="4 4"/>
                  </svg>
                  <div class="rg-lp-demo-title">
                    <small>THE RISE OF</small>
                    <strong>AN EMPIRE</strong>
                  </div>
                  <img class="rg-lp-demo-ledge" src="/parallax_foreground_ledge_cutout.png" alt="" loading="eager" decoding="async">
                  <span class="rg-lp-demo-contact-shadow is-right"></span>
                  <img class="rg-lp-demo-hiker" src="/parallax_hiker_cutout.webp" alt="" loading="eager" decoding="async">
                  <span class="rg-lp-demo-pill is-right">3D PARALLAX VIDEO</span>
                </div>

                <!-- Interactive Split Divider -->
                <div class="rg-lp-demo-divider" id="rg-lp-demo-divider" role="slider" tabindex="0" aria-label="Compare still photo and 3D parallax video" aria-valuemin="18" aria-valuemax="82" aria-valuenow="50"></div>

                <!-- Top Floating Depth Slider + Layer Planes Widget -->
                <div class="rg-lp-demo-hud" aria-label="Depth intensity preview">
                  <div class="rg-lp-demo-ruler">
                    <div class="rg-lp-demo-ticks" aria-hidden="true"></div>
                    <div class="rg-lp-demo-track">
                      <span class="rg-lp-demo-fill"></span>
                      <span class="rg-lp-demo-thumb"></span>
                    </div>
                    <input type="range" class="rg-lp-demo-range" id="rg-lp-demo-depth" min="0" max="100" value="54" aria-label="Adjust 3D parallax depth">
                  </div>
                  <div class="rg-lp-demo-stack-icon" aria-hidden="true">
                    <svg viewBox="0 0 48 40" fill="none">
                      <path d="M21 5l13-3 9 27-13 3L21 5z" fill="rgba(116,74,218,0.42)" stroke="rgba(237,233,254,0.68)" stroke-width="0.95"/>
                      <path d="M13 8l13-3 9 27-13 3L13 8z" fill="rgba(139,92,246,0.58)" stroke="rgba(237,233,254,0.68)" stroke-width="0.95"/>
                      <path d="M5 11l13-3 9 27-13 3L5 11z" fill="rgba(167,139,250,0.78)" stroke="rgba(245,243,255,0.82)" stroke-width="0.95"/>
                    </svg>
                  </div>
                </div>

                <!-- Center Play Demo Pill -->
                <button type="button" class="rg-lp-demo-play-btn" id="rg-lp-demo-play" aria-pressed="false">
                  <svg class="is-play" viewBox="0 0 16 16" aria-hidden="true"><polygon points="4.2,2.6 13,8 4.2,13.4" fill="currentColor"/></svg>
                  <svg class="is-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.8" width="3.2" height="10.4" rx="0.8" fill="currentColor"/><rect x="9.3" y="2.8" width="3.2" height="10.4" rx="0.8" fill="currentColor"/></svg>
                  <span id="rg-lp-demo-play-label">Play Demo (1:00)</span>
                </button>

                <!-- Bottom Video Control Bar -->
                <div class="rg-lp-demo-bar">
                  <div class="rg-lp-demo-scrubber" id="rg-lp-demo-scrubber" role="slider" tabindex="0" aria-label="Demo playback progress" aria-valuemin="0" aria-valuemax="60" aria-valuenow="8">
                    <span class="rg-lp-demo-scrubber-fill"></span>
                    <span class="rg-lp-demo-scrubber-knob"></span>
                  </div>
                  <div class="rg-lp-demo-bar-row">
                    <div class="rg-lp-demo-bar-left">
                      <button type="button" class="rg-lp-demo-icon-btn" id="rg-lp-demo-bar-play" aria-label="Play or pause demo">
                        <svg class="is-play" viewBox="0 0 16 16"><polygon points="4,2.5 13,8 4,13.5" fill="currentColor"/></svg>
                        <svg class="is-pause" viewBox="0 0 16 16"><rect x="3.5" y="2.8" width="3" height="10.4" rx="0.8" fill="currentColor"/><rect x="9.5" y="2.8" width="3" height="10.4" rx="0.8" fill="currentColor"/></svg>
                      </button>
                      <span class="rg-lp-demo-icon-static" aria-hidden="true">
                        <svg viewBox="0 0 16 16"><path d="M2.5 6.2h2.6l3.4-2.8v9.2L5.1 9.8H2.5z" fill="currentColor"/><path d="M10.8 5.6a3.2 3.2 0 0 1 0 4.8M12.5 4a5.4 5.4 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
                      </span>
                      <span class="rg-lp-demo-time" id="rg-lp-demo-time">0:08 / 1:00</span>
                    </div>
                    <div class="rg-lp-demo-bar-right" aria-hidden="true">
                      <span class="rg-lp-demo-icon-static">
                        <svg viewBox="0 0 16 16"><path d="M2.5 6.2h2.6l3.4-2.8v9.2L5.1 9.8H2.5z" fill="currentColor"/><path d="M10.8 5.6a3.2 3.2 0 0 1 0 4.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
                      </span>
                      <span class="rg-lp-demo-icon-static">
                        <svg viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="M6.9 1.6h2.2l.4 1.6c.4.1.8.3 1.1.5l1.4-.9 1.5 1.5-.9 1.4c.2.3.4.7.5 1.1l1.6.4v2.2l-1.6.4c-.1.4-.3.8-.5 1.1l.9 1.4-1.5 1.5-1.4-.9c-.3.2-.7.4-1.1.5l-.4 1.6H6.9l-.4-1.6c-.4-.1-.8-.3-1.1-.5l-1.4.9-1.5-1.5.9-1.4c-.2-.3-.4-.7-.5-1.1L1.3 9.1V6.9l1.6-.4c.1-.4.3-.8.5-1.1l-.9-1.4L4 2.5l1.4.9c.3-.2.7-.4 1.1-.5l.4-1.3zM8 5.9a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2z"/></svg>
                      </span>
                      <span class="rg-lp-demo-icon-static">
                        <svg viewBox="0 0 16 16"><path d="M2.5 5.8V2.8h3M13.5 5.8V2.8h-3M2.5 10.2v3h3M13.5 10.2v3h-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${SCENES.length > 1 ? `
        <div class="rg-lp-dots" role="tablist" aria-label="Featured scenes">
          ${SCENES.map((sc, i) => `<button type="button" class="rg-lp-dot${i === 0 ? ' is-active' : ''}" data-lp-dot="${i}" aria-label="${sc.label}" aria-current="${i === 0}"></button>`).join('')}
        </div>` : ''}

        <span class="rg-lp-scene-badge" id="rg-lp-scene-badge">Scene: ${SCENES[0].label}</span>
      </section>

      <!-- WHAT YOU CAN CREATE (Interactive 5-Occasion Showcase Carousel matching Image 2) -->
      <section class="rg-lp-section rg-lp-create-showcase" id="rg-lp-create">
        <div class="rg-lp-occ-aura" aria-hidden="true"></div>
        <header class="rg-lp-occ-head">
          <div class="rg-lp-occ-eyebrow">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.2 3.3L12.5 6l-3.3 1.2L8 10.5 6.8 7.2 3.5 6l3.3-1.2L8 1.5zM12.6 10.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z" fill="currentColor"/></svg>
            <span>WHAT YOU CAN CREATE</span>
          </div>
          <h2>Cinematic parallax <span class="is-accent">for every story</span></h2>
          <p>Explore how creators, editors, and filmmakers use 2.5D depth across different occasions.</p>
        </header>

        <div class="rg-lp-occ-tabs" role="tablist" aria-label="Parallax showcase occasions">
          ${occTabsHtml}
        </div>

        <div class="rg-lp-occ-stage">
          <div class="rg-lp-occ-wing is-left" aria-label="More scenes">${leftSideHtml}</div>

          <div class="rg-lp-occ-center" id="rg-lp-occ-center" style="--split:50%;--depth:0.54;--px:0;--py:0;">
            <div class="rg-lp-occ-panes" id="rg-lp-occ-panes">
              ${buildShowcaseSlideHtml(OCCASIONS[activeOccasionIdx])}
            </div>

            <div class="rg-lp-demo-divider rg-lp-occ-divider" id="rg-lp-occ-divider" role="slider" tabindex="0" aria-label="Compare still photo and 3D parallax video" aria-valuemin="18" aria-valuemax="82" aria-valuenow="50"></div>

            <div class="rg-lp-demo-hud rg-lp-occ-hud" aria-label="Depth intensity preview">
              <div class="rg-lp-demo-ruler">
                <div class="rg-lp-demo-ticks" aria-hidden="true"></div>
                <div class="rg-lp-demo-track">
                  <span class="rg-lp-demo-fill"></span>
                  <span class="rg-lp-demo-thumb"></span>
                </div>
                <input type="range" class="rg-lp-demo-range" id="rg-lp-occ-depth" min="0" max="100" value="54" aria-label="Adjust showcase 3D parallax depth">
              </div>
              <div class="rg-lp-demo-stack-icon" aria-hidden="true">
                <svg viewBox="0 0 48 40" fill="none">
                  <path d="M21 5l13-3 9 27-13 3L21 5z" fill="rgba(116,74,218,0.42)" stroke="rgba(237,233,254,0.68)" stroke-width="0.95"/>
                  <path d="M13 8l13-3 9 27-13 3L13 8z" fill="rgba(139,92,246,0.58)" stroke="rgba(237,233,254,0.68)" stroke-width="0.95"/>
                  <path d="M5 11l13-3 9 27-13 3L5 11z" fill="rgba(167,139,250,0.78)" stroke="rgba(245,243,255,0.82)" stroke-width="0.95"/>
                </svg>
              </div>
            </div>

            <button type="button" class="rg-lp-demo-play-btn rg-lp-occ-play" id="rg-lp-occ-play" aria-pressed="false">
              <svg class="is-play" viewBox="0 0 16 16" aria-hidden="true"><polygon points="4.2,2.6 13,8 4.2,13.4" fill="currentColor"/></svg>
              <svg class="is-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.8" width="3.2" height="10.4" rx="0.8" fill="currentColor"/><rect x="9.3" y="2.8" width="3.2" height="10.4" rx="0.8" fill="currentColor"/></svg>
              <span id="rg-lp-occ-play-label">Watch effect (0:12)</span>
            </button>
          </div>

          <div class="rg-lp-occ-wing is-right" aria-label="More scenes">${rightSideHtml}</div>
        </div>

        <div class="rg-lp-occ-nav">
          <button type="button" class="rg-lp-occ-arrow" id="rg-lp-occ-prev">← Previous</button>
          <div class="rg-lp-occ-dots" role="tablist" aria-label="Occasion slides">${occDotsHtml}</div>
          <button type="button" class="rg-lp-occ-arrow" id="rg-lp-occ-next">Next →</button>
        </div>

        <div class="rg-lp-occ-foot">
          <button type="button" class="rg-lp-occ-browse" data-lp-act="get-started">Browse all templates →</button>
        </div>
      </section>

      <!-- HOW IT WORKS (Dual-path in the exact original clean visual style) -->
      <section class="rg-lp-section is-alt" id="rg-lp-how">
        <div class="rg-lp-section-inner">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>How it <span class="is-accent">works</span></h2>
            <p>Choose how you want to create.</p>
          </header>

          <!-- Path A: Start with templates -->
          <div class="rg-lp-how-group">
            <div class="rg-lp-how-head">
              <h3>Start with templates</h3>
              <p>Pick one or more ready-made scenes and make them your own.</p>
            </div>
            <div class="rg-lp-pipeline">
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-tpl-pick">
                  <div class="rg-lp-card-stack is-back"><img src="/assets/landing/hero-archive-back.webp" alt="" loading="lazy" decoding="async"><span>0:06</span></div>
                  <div class="rg-lp-card-stack is-front"><img src="/assets/landing/hero-archive-front.webp" alt="" loading="lazy" decoding="async"><span>0:05</span></div>
                </div>
                <span class="rg-lp-step-pill">01</span>
                <h3>Choose your scenes</h3>
                <p>Select one or more templates to build your story.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-tpl-swap">
                  <div class="rg-lp-swap-plane is-old"><img src="/ceo_portrait_alpha_cutout.webp" alt="" loading="lazy" decoding="async"></div>
                  <span class="rg-lp-swap-mid" aria-hidden="true">→</span>
                  <div class="rg-lp-swap-plane is-new"><img src="/portrait_cutout_clean.webp" alt="" loading="lazy" decoding="async"></div>
                </div>
                <span class="rg-lp-step-pill">02</span>
                <h3>Make it yours</h3>
                <p>Swap images, adjust headlines, and fit your story.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-tpl-motion" id="rg-lp-motion-demo">
                  <img class="rg-lp-m-ghost" src="/clean_mountain_backdrop.webp" alt="" loading="lazy" decoding="async">
                  <img class="rg-lp-m-main" src="/clean_mountain_backdrop.webp" alt="" loading="lazy" decoding="async">
                  <button type="button" class="rg-lp-m-rev-badge" id="rg-lp-rev-toggle" aria-pressed="false" title="Preview Reverse motion">⇄ Reverse</button>
                  <div class="rg-lp-mini-tl">
                    <span class="is-dot"></span><span class="is-line"></span><span class="is-dot is-on"></span><span class="is-line"></span><span class="is-dot"></span>
                  </div>
                </div>
                <span class="rg-lp-step-pill">03</span>
                <h3>Shape the motion</h3>
                <p>Use presets or reverse the movement anytime.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-tpl-finish">
                  <div class="rg-lp-fin-split">
                    <img src="/clean_mountain_backdrop.webp" alt="" loading="lazy" decoding="async">
                    <img src="/assets/landing/hero-archive-back.webp" alt="" loading="lazy" decoding="async">
                  </div>
                  <span class="rg-lp-fin-bowtie" aria-hidden="true">⋈</span>
                  <span class="rg-lp-mini-badge">MP4</span>
                  <div class="rg-lp-mini-player">
                    <span class="is-play">▶</span>
                    <span class="is-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
                    <span class="is-4k">4K</span>
                  </div>
                </div>
                <span class="rg-lp-step-pill">04</span>
                <h3>Finish your story</h3>
                <p>Add transitions and audio, then export in 4K.</p>
              </div>
            </div>
          </div>

          <div class="rg-lp-how-or" role="separator"><span>OR</span></div>

          <!-- Path B: Start with your own media (Existing 4-step pipeline) -->
          <div class="rg-lp-how-group">
            <div class="rg-lp-how-head">
              <h3>Start with your own media</h3>
              <p>From a still image to a cinematic scene.</p>
            </div>
            <div class="rg-lp-pipeline">
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-upload">
                  <div class="rg-lp-card-stack is-back"><img src="/clean_mountain_backdrop.webp" alt="" loading="lazy" decoding="async"><span>scene.png</span></div>
                  <div class="rg-lp-card-stack is-front"><img src="/portrait_cutout_clean.webp" alt="" loading="lazy" decoding="async"><span>portrait.png</span></div>
                </div>
                <span class="rg-lp-step-pill">01</span>
                <h3>Upload media</h3>
                <p>Add a portrait, background, or other assets.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-layers">
                  <div class="rg-lp-layer-plane is-bg"><img src="/clean_mountain_backdrop.webp" alt="" loading="lazy" decoding="async"></div>
                  <div class="rg-lp-layer-plane is-fg"><img src="/portrait_cutout_clean.webp" alt="" loading="lazy" decoding="async"></div>
                </div>
                <span class="rg-lp-step-pill">02</span>
                <h3>Separate layers</h3>
                <p>Cut out the subject and split foreground from background.</p>
              </div>
              <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>
              <div class="rg-lp-pipe-step">
                <div class="rg-lp-pipe-vis is-animate">
                  <img class="rg-lp-ghost-a" src="/portrait_cutout_clean.webp" alt="" loading="lazy" decoding="async">
                  <img class="rg-lp-ghost-b" src="/portrait_cutout_clean.webp" alt="" loading="lazy" decoding="async">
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
                  <img class="is-exp-bg" src="/clean_mountain_backdrop.webp" alt="" loading="lazy" decoding="async">
                  <img class="is-exp-fg" src="/portrait_cutout_clean.webp" alt="" loading="lazy" decoding="async">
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
              <button type="button" data-lp-cycle="year">Annual <em>2 months free</em></button>
            </div>
          </header>

          <div class="rg-lp-pricing-grid is-three" id="rg-lp-pricing-grid"></div>
        </div>
      </section>

      <footer class="rg-lp-footer">
        <span>© ${new Date().getFullYear()} Regaarder-Motion</span>
        <div class="rg-lp-footer-links">
          <a href="/cinematic-video-editor">Cinematic Editor</a>
          <a href="/cutout-animation">Cutout Animation</a>
          <a href="/parallax-photo-animation">Parallax Motion</a>
          <a href="/documentary-video-templates">Templates</a>
          <a href="/pricing">Pricing</a>
          <a href="/licensing">Licensing</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/refunds">Refunds</a>
          <button type="button" data-lp-act="get-started">Open Studio</button>
          <button type="button" data-lp-act="signin">Sign in</button>
        </div>
      </footer>
    `;

    document.body.classList.add('rg-has-landing');
    document.body.appendChild(overlay);
    // Match one container unit to 1% of each demo's own content width on older WebKit.
    if (!window.CSS?.supports('width', '1cqi')) {
      const demos = overlay.querySelectorAll('.rg-lp-demo-viewport, .rg-lp-occ-center');
      const sizeDemo = (el, width) => {
        if (width > 0) el.style.setProperty('--rg-demo-unit', (width / 100) + 'px');
      };
      const measure = () => demos.forEach(el => sizeDemo(el, el.clientWidth));
      measure();
      if (window.ResizeObserver) {
        const observer = new ResizeObserver(entries => {
          entries.forEach(entry => sizeDemo(entry.target, entry.contentRect.width));
        });
        demos.forEach(el => observer.observe(el));
      } else {
        window.addEventListener('resize', measure);
      }
    }
    renderPricingCards(overlay);
    refreshLivePlans(overlay);
    wireHoverParallaxCards(overlay);

    // Interactive 3D Split-Screen Demo Card (Slide 0)
    (function wireDemoCard() {
      const card = overlay.querySelector('#rg-lp-demo-card');
      const viewport = overlay.querySelector('#rg-lp-demo-viewport');
      const divider = overlay.querySelector('#rg-lp-demo-divider');
      const depthInput = overlay.querySelector('#rg-lp-demo-depth');
      const playBtn = overlay.querySelector('#rg-lp-demo-play');
      const barPlayBtn = overlay.querySelector('#rg-lp-demo-bar-play');
      const playLabel = overlay.querySelector('#rg-lp-demo-play-label');
      const timeEl = overlay.querySelector('#rg-lp-demo-time');
      const scrubber = overlay.querySelector('#rg-lp-demo-scrubber');
      if (!card || !viewport) return;

      const heroRendering = new URLSearchParams(window.location.search).get('heroRendering');

      card.classList.toggle('is-flat-rendering', heroRendering === 'flat' || (heroRendering !== '3d' && isDesktopMac));

      const DURATION = 60;
      let elapsed = 8;
      let isPlaying = false;
      let rafId = null;
      let lastTs = 0;

      const fmt = (sec) => {
        const s = Math.max(0, Math.min(DURATION, Math.floor(sec)));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      };

      const renderTime = () => {
        card.style.setProperty('--progress', (elapsed / DURATION).toFixed(4));
        if (timeEl) timeEl.textContent = `${fmt(elapsed)} / 1:00`;
        if (scrubber) scrubber.setAttribute('aria-valuenow', String(Math.round(elapsed)));
      };

      const setPlaying = (next) => {
        isPlaying = next;
        card.classList.toggle('is-demo-playing', isPlaying);
        playBtn?.setAttribute('aria-pressed', String(isPlaying));
        if (playLabel) playLabel.textContent = isPlaying ? 'Pause Demo' : 'Play Demo (1:00)';
        if (isPlaying) {
          isPausedByHover = true;
          if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
          lastTs = performance.now();
          const tick = (now) => {
            if (!isPlaying) return;
            const dt = Math.min(0.1, (now - lastTs) / 1000);
            lastTs = now;
            elapsed += dt;
            if (elapsed >= DURATION) elapsed = 0;
            const wave = Math.sin(elapsed * 0.85);
            card.style.setProperty('--px', (wave * 0.9).toFixed(3));
            card.style.setProperty('--py', (Math.cos(elapsed * 0.55) * 0.45).toFixed(3));
            renderTime();
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        } else {
          if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
          card.style.setProperty('--px', '0');
          card.style.setProperty('--py', '0');
        }
      };

      overlay.addEventListener('rg:stop-demo', () => setPlaying(false));
      playBtn?.addEventListener('click', () => setPlaying(!isPlaying));
      barPlayBtn?.addEventListener('click', () => setPlaying(!isPlaying));

      // Draggable split divider
      const setSplit = (pct) => {
        const clamped = Math.max(18, Math.min(82, pct));
        card.style.setProperty('--split', `${clamped.toFixed(2)}%`);
        divider?.setAttribute('aria-valuenow', String(Math.round(clamped)));
      };
      let draggingSplit = false;
      const moveSplit = (clientX) => {
        const r = viewport.getBoundingClientRect();
        if (!r.width) return;
        setSplit(((clientX - r.left) / r.width) * 100);
      };
      divider?.addEventListener('pointerdown', (e) => {
        draggingSplit = true;
        divider.setPointerCapture?.(e.pointerId);
        moveSplit(e.clientX);
        e.stopPropagation();
      });
      divider?.addEventListener('pointermove', (e) => {
        if (!draggingSplit) return;
        moveSplit(e.clientX);
      });
      divider?.addEventListener('pointerup', () => { draggingSplit = false; });
      divider?.addEventListener('pointercancel', () => { draggingSplit = false; });
      divider?.addEventListener('keydown', (e) => {
        const cur = parseFloat(card.style.getPropertyValue('--split')) || 50;
        if (e.key === 'ArrowLeft') setSplit(cur - 4);
        else if (e.key === 'ArrowRight') setSplit(cur + 4);
      });

      // Depth slider widget
      depthInput?.addEventListener('input', () => {
        const val = Math.max(0, Math.min(1, Number(depthInput.value) / 100));
        card.style.setProperty('--depth', val.toFixed(3));
      });

      // Scrubber seek
      scrubber?.addEventListener('click', (e) => {
        const r = scrubber.getBoundingClientRect();
        if (!r.width) return;
        elapsed = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * DURATION;
        renderTime();
      });

      // Subtle hover 2.5D parallax on demo card
      viewport.addEventListener('pointermove', (e) => {
        if (isDesktopMac || draggingSplit || isPlaying) return;
        const r = viewport.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const py = ((e.clientY - r.top) / r.height - 0.5) * 2;
        card.style.setProperty('--px', Math.max(-1, Math.min(1, px)).toFixed(3));
        card.style.setProperty('--py', Math.max(-1, Math.min(1, py)).toFixed(3));
      });
      viewport.addEventListener('pointerleave', () => {
        if (isPlaying) return;
        card.style.setProperty('--px', '0');
        card.style.setProperty('--py', '0');
      });

      renderTime();
    })();

    // Interactive 5-Occasion Showcase Carousel ("What you can create")
    (function wireOccasionCarousel() {
      const section = overlay.querySelector('#rg-lp-create');
      const center = overlay.querySelector('#rg-lp-occ-center');
      const panes = overlay.querySelector('#rg-lp-occ-panes');
      const divider = overlay.querySelector('#rg-lp-occ-divider');
      const depthInput = overlay.querySelector('#rg-lp-occ-depth');
      const playBtn = overlay.querySelector('#rg-lp-occ-play');
      const playLabel = overlay.querySelector('#rg-lp-occ-play-label');
      const prevBtn = overlay.querySelector('#rg-lp-occ-prev');
      const nextBtn = overlay.querySelector('#rg-lp-occ-next');
      if (!section || !center || !panes) return;

      let playing = false;
      let rafId = null;
      let startTs = 0;

      const setPlaying = (next) => {
        playing = next;
        center.classList.toggle('is-occ-playing', playing);
        playBtn?.setAttribute('aria-pressed', String(playing));
        if (playLabel) playLabel.textContent = playing ? 'Pause effect' : 'Watch effect (0:12)';
        if (playing) {
          startTs = performance.now();
          const tick = (now) => {
            if (!playing) return;
            const sec = ((now - startTs) / 1000) % 12;
            const wave = Math.sin((sec / 12) * Math.PI * 2);
            center.style.setProperty('--px', (wave * 0.95).toFixed(3));
            center.style.setProperty('--py', (Math.cos((sec / 12) * Math.PI * 4) * 0.42).toFixed(3));
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        } else {
          if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
          center.style.setProperty('--px', '0');
          center.style.setProperty('--py', '0');
        }
      };

      const selectOccasion = (idx) => {
        activeOccasionIdx = (idx + OCCASIONS.length) % OCCASIONS.length;
        const occ = OCCASIONS[activeOccasionIdx];
        setPlaying(false);
        center.style.setProperty('--split', '50%');
        divider?.setAttribute('aria-valuenow', '50');
        panes.innerHTML = buildShowcaseSlideHtml(occ);
        section.querySelectorAll('.rg-lp-occ-tab').forEach((t) => {
          const act = Number(t.dataset.occIdx) === activeOccasionIdx;
          t.classList.toggle('is-active', act);
          t.setAttribute('aria-selected', String(act));
        });
        section.querySelectorAll('.rg-lp-occ-dot').forEach((d) => {
          const act = Number(d.dataset.occIdx) === activeOccasionIdx;
          d.classList.toggle('is-active', act);
          d.setAttribute('aria-current', String(act));
        });
      };

      section.querySelectorAll('[data-occ-idx]').forEach((el) => {
        el.addEventListener('click', () => selectOccasion(Number(el.dataset.occIdx)));
      });
      prevBtn?.addEventListener('click', () => selectOccasion(activeOccasionIdx - 1));
      nextBtn?.addEventListener('click', () => selectOccasion(activeOccasionIdx + 1));
      overlay.addEventListener('rg:stop-demo', () => setPlaying(false));
      playBtn?.addEventListener('click', () => setPlaying(!playing));

      depthInput?.addEventListener('input', () => {
        const val = Math.max(0, Math.min(1, Number(depthInput.value) / 100));
        center.style.setProperty('--depth', val.toFixed(3));
      });

      let dragging = false;
      const moveSplit = (clientX) => {
        const r = center.getBoundingClientRect();
        if (!r.width) return;
        const pct = Math.max(18, Math.min(82, ((clientX - r.left) / r.width) * 100));
        center.style.setProperty('--split', `${pct.toFixed(2)}%`);
        divider?.setAttribute('aria-valuenow', String(Math.round(pct)));
      };
      divider?.addEventListener('pointerdown', (e) => {
        dragging = true;
        divider.setPointerCapture?.(e.pointerId);
        moveSplit(e.clientX);
        e.stopPropagation();
      });
      divider?.addEventListener('pointermove', (e) => { if (dragging) moveSplit(e.clientX); });
      divider?.addEventListener('pointerup', () => { dragging = false; });
      divider?.addEventListener('pointercancel', () => { dragging = false; });
      divider?.addEventListener('keydown', (e) => {
        const cur = parseFloat(center.style.getPropertyValue('--split')) || 50;
        if (e.key === 'ArrowLeft') center.style.setProperty('--split', `${Math.max(18, cur - 4)}%`);
        else if (e.key === 'ArrowRight') center.style.setProperty('--split', `${Math.min(82, cur + 4)}%`);
      });

      center.addEventListener('pointermove', (e) => {
        if (isDesktopMac || dragging || playing) return;
        const r = center.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const py = ((e.clientY - r.top) / r.height - 0.5) * 2;
        center.style.setProperty('--px', Math.max(-1, Math.min(1, px)).toFixed(3));
        center.style.setProperty('--py', Math.max(-1, Math.min(1, py)).toFixed(3));
      });
      center.addEventListener('pointerleave', () => {
        if (!playing) {
          center.style.setProperty('--px', '0');
          center.style.setProperty('--py', '0');
        }
      });
    })();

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
    const demoStage = overlay.querySelector('#rg-lp-demo-stage');
    heroContent?.addEventListener('mouseenter', () => setPaused(true));
    heroContent?.addEventListener('mouseleave', () => setPaused(false));
    demoStage?.addEventListener('mouseenter', () => setPaused(true));
    demoStage?.addEventListener('mouseleave', () => setPaused(false));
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
    const schedulePreload = () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(preloadOtherScenes, { timeout: 1200 });
      } else {
        setTimeout(preloadOtherScenes, 450);
      }
    };
    if (document.readyState === 'complete') schedulePreload();
    else window.addEventListener('load', schedulePreload, { once: true });

    startCycle(overlay);
    return overlay;
  }

  function releaseBootCurtain() {
    document.documentElement.classList.remove('rg-lp-boot');
  }

  function init() {
    if (isSignedIn()) {
      releaseBootCurtain();
      if (typeof window.RegaarderUnifiedEditor?.hasUsedStudio === 'function'
        && !window.RegaarderUnifiedEditor.hasUsedStudio()) {
        requestAnimationFrame(() => window.RegaarderUnifiedEditor?.goToTemplates?.(true));
      }
      return;
    }
    mountLanding();
    requestAnimationFrame(() => requestAnimationFrame(releaseBootCurtain));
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
    setArchiveTime: (sec) => {
      const sc = document.querySelector('#rg-landing-overlay .rg-lp-scene[data-scene="dossier"]');
      if (sc) applyArchiveRigAt(sc, sec);
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

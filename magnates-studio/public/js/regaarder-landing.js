/* ============================================================================
   Regaarder Motion — Public Landing Page (Signed-Out Visitors Only)
   - Shows Image 2 hero with live layered scenes from bundled templates.
   - Bypasses straight to Image 1 dashboard for signed-in users or when clicking
     Templates / Watch showcase.
   ============================================================================ */
(function () {
  'use strict';

  const DISMISS_KEY = 'rg_landing_dismissed_v1';

  const SCENES = [
    {
      id: 'parallax',
      label: 'Depth Parallax Multi-Layer',
      kicker: 'The Rise Of',
      title: 'An Empire',
      layers: [
        { src: '/clean_mountain_backdrop.png', cls: 'is-bg' },
        { src: '/parallax_cloud_wisps.png', cls: 'is-clouds' },
        { src: '/parallax_mountain_ridge_cutout.png', cls: 'is-mid' },
        { src: '/parallax_hiker_cutout.png', cls: 'is-fg' },
      ],
    },
    {
      id: 'portrait',
      label: '3D Creator Spotlight',
      kicker: 'Documentary Series',
      title: 'Motion Stories',
      layers: [
        { src: '/creator_background_plate.png', cls: 'is-bg' },
        { src: '/creator_portrait_alpha_cutout.png', cls: 'is-fg is-portrait' },
      ],
    },
    {
      id: 'dossier',
      label: 'War Room Reveal',
      kicker: 'Investigation',
      title: 'Inside The Deal',
      layers: [
        { src: '/countdown_warroom_clean_bg.png', cls: 'is-bg' },
        { src: '/countdown_warroom_foreground_papers.png', cls: 'is-fg is-papers' },
      ],
    },
  ];

  let activeIdx = 0;
  let cycleTimer = null;

  function isSignedIn() {
    try {
      return Boolean(window.RegaarderEntitlements?.getUser?.());
    } catch (_) {
      return false;
    }
  }

  function hideLanding(persist) {
    const el = document.getElementById('rg-landing-overlay');
    if (!el) return;
    if (persist) {
      try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (_) {}
    }
    if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; }
    el.classList.add('is-leaving');
    setTimeout(() => el.classList.add('is-hidden'), 260);
  }

  function setActiveScene(overlay, idx) {
    activeIdx = (idx + SCENES.length) % SCENES.length;
    overlay.querySelectorAll('.rg-lp-scene').forEach((sc, i) => {
      sc.classList.toggle('is-active', i === activeIdx);
    });
    overlay.querySelectorAll('.rg-lp-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === activeIdx);
      d.setAttribute('aria-current', String(i === activeIdx));
    });
    const badge = overlay.querySelector('#rg-lp-scene-badge');
    if (badge) badge.textContent = `Scene: ${SCENES[activeIdx].label}`;
  }

  function startCycle(overlay) {
    if (cycleTimer) clearInterval(cycleTimer);
    cycleTimer = setInterval(() => {
      if (document.hidden || overlay.classList.contains('is-hidden')) return;
      setActiveScene(overlay, activeIdx + 1);
    }, 7000);
  }

  function triggerAuth(mode) {
    hideLanding(true);
    setTimeout(() => {
      if (mode === 'signup') {
        const su = document.getElementById('btn-auth-signup');
        if (su) { su.click(); return; }
      }
      document.getElementById('btn-auth-login')?.click();
    }, 120);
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
      <div class="rg-lp-scene${i === 0 ? ' is-active' : ''}" data-scene="${sc.id}">
        ${sc.layers.map((l) => `<img class="rg-lp-layer ${l.cls}" src="${l.src}" alt="" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">`).join('')}
        <div class="rg-lp-scene-title" aria-hidden="true">
          <span class="ornament"></span>
          <small>${sc.kicker}</small>
          <strong>${sc.title}</strong>
        </div>
      </div>
    `).join('');

    overlay.innerHTML = `
      <nav class="rg-lp-nav" id="rg-lp-nav" aria-label="Primary navigation">
        <a href="#top" class="rg-lp-brand" id="rg-lp-brand-link">
          <img src="/assets/regaarder-ribbon.svg" alt="" width="30" height="20">
          <span class="rg-lp-brand-word"><strong>REGAARDER</strong><span>MOTION</span></span>
        </a>
        <div class="rg-lp-links">
          <button type="button" class="rg-lp-link" data-lp-act="templates">Templates</button>
          <button type="button" class="rg-lp-link" data-lp-act="how">How it works</button>
          <button type="button" class="rg-lp-link" data-lp-act="pricing">Pricing</button>
        </div>
        <div class="rg-lp-auth">
          <button type="button" class="rg-lp-signin" data-lp-act="signin">Sign in</button>
          <button type="button" class="rg-lp-cta" data-lp-act="signup">Create free account</button>
        </div>
      </nav>

      <section class="rg-lp-hero" id="rg-lp-top">
        <div class="rg-lp-scenes" aria-hidden="true">${scenesHtml}</div>
        <div class="rg-lp-scrim" aria-hidden="true"></div>

        <div class="rg-lp-content">
          <h1 class="rg-lp-headline">
            Create cinematic<br>
            videos with<br>
            <span class="is-accent">motion cutouts.</span>
          </h1>
          <p class="rg-lp-sub">Layer people, scenes and text into cinematic stories.</p>
          <div class="rg-lp-actions">
            <button type="button" class="rg-lp-cta is-lg" data-lp-act="signup">Create free account</button>
            <button type="button" class="rg-lp-showcase-btn" data-lp-act="showcase">
              <span class="rg-lp-play-ring" aria-hidden="true">
                <svg viewBox="0 0 16 16"><polygon points="5,3 13,8 5,13"/></svg>
              </span>
              <span>Watch showcase</span>
            </button>
          </div>
        </div>

        <div class="rg-lp-dots" role="tablist" aria-label="Featured scenes">
          ${SCENES.map((sc, i) => `<button type="button" class="rg-lp-dot${i === 0 ? ' is-active' : ''}" data-lp-dot="${i}" aria-label="${sc.label}" aria-current="${i === 0}"></button>`).join('')}
        </div>

        <span class="rg-lp-scene-badge" id="rg-lp-scene-badge">Scene: ${SCENES[0].label}</span>
      </section>

      <section class="rg-lp-how" id="rg-lp-how">
        <div class="rg-lp-how-inner">
          <h2>From idea to cinematic scene in minutes</h2>
          <p class="rg-lp-how-lead">No keyframe headaches. Every template is built from editable cutouts, layered text, and smooth 3D camera motion.</p>
          <div class="rg-lp-steps">
            <div class="rg-lp-step">
              <span class="rg-lp-step-num">01</span>
              <h3>Pick a template scene</h3>
              <p>Start with documentary intros, 3D magazine covers, 2.5D parallax reveals, or blank projects.</p>
            </div>
            <div class="rg-lp-step">
              <span class="rg-lp-step-num">02</span>
              <h3>Swap your cutout &amp; text</h3>
              <p>Drop in any portrait or asset, refine edges with the cutout editor, and edit headlines live on stage.</p>
            </div>
            <div class="rg-lp-step">
              <span class="rg-lp-step-num">03</span>
              <h3>Polish &amp; export</h3>
              <p>Adjust timing, depth, and transitions across Storyboard and Timeline, then export ready for YouTube.</p>
            </div>
          </div>
          <div class="rg-lp-how-foot">
            <button type="button" class="rg-lp-cta" data-lp-act="signup">Create free account</button>
            <button type="button" class="rg-lp-link" data-lp-act="templates">Browse templates →</button>
          </div>
        </div>
      </section>
    `;

    document.body.appendChild(overlay);

    const nav = overlay.querySelector('#rg-lp-nav');
    overlay.addEventListener('scroll', () => {
      nav?.classList.toggle('is-scrolled', overlay.scrollTop > 24);
    }, { passive: true });

    overlay.querySelectorAll('[data-lp-dot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        setActiveScene(overlay, Number(dot.dataset.lpDot));
        startCycle(overlay);
      });
    });

    overlay.querySelector('#rg-lp-brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      overlay.scrollTo({ top: 0, behavior: 'smooth' });
    });

    overlay.querySelectorAll('[data-lp-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.lpAct;
        if (act === 'signin') triggerAuth('signin');
        else if (act === 'signup') triggerAuth('signup');
        else if (act === 'templates' || act === 'showcase') {
          hideLanding(true);
          if (act === 'templates') {
            setTimeout(() => document.getElementById('home-templates-grid')?.scrollIntoView({ behavior: 'smooth' }), 180);
          }
        } else if (act === 'how') {
          overlay.querySelector('#rg-lp-how')?.scrollIntoView({ behavior: 'smooth' });
        } else if (act === 'pricing') {
          hideLanding(true);
          setTimeout(() => {
            if (typeof window.openPricingModal === 'function') window.openPricingModal();
            else document.getElementById('btn-open-pricing')?.click();
          }, 150);
        }
      });
    });

    // Pause auto-cycle while hovering the hero content so reading stays calm
    const heroContent = overlay.querySelector('.rg-lp-content');
    heroContent?.addEventListener('mouseenter', () => { if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; } });
    heroContent?.addEventListener('mouseleave', () => startCycle(overlay));

    startCycle(overlay);
    return overlay;
  }

  function init() {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (_) {}
    if (isSignedIn() || dismissed) return;
    // Defer slightly so entitlements hydrate if user is already logged in
    setTimeout(() => {
      if (!isSignedIn()) mountLanding();
    }, 120);
  }

  window.RegaarderLanding = {
    show: mountLanding,
    hide: () => hideLanding(true),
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

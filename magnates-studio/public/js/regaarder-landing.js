/* ============================================================================
   Regaarder Motion — Public Landing Page (Signed-Out Visitors Only)
   - Always displays on refresh for signed-out visitors until they click
     Get started, Templates, Sign in, or Create free account.
   - Sections: Hero (live layered scene), What you can create (2x2),
     How it works (4-step pipeline), Simple pricing (Free / Pro).
   ============================================================================ */
(function () {
  'use strict';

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

  const CREATE_CARDS = [
    {
      title: 'Documentary Portraits',
      img: '/portrait_cutout_clean.png',
      bg: '/creator_background_plate.png',
      query: 'portrait',
    },
    {
      title: 'Historical Scenes',
      img: '/clean_mountain_backdrop.png',
      query: 'documentary',
    },
    {
      title: 'Business Storytelling',
      img: '/forbes_article_reference.png',
      query: 'forbes',
    },
    {
      title: 'Cinematic Reveals',
      img: '/hiker_parallax_reference.png',
      query: 'parallax',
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

  function hideLanding() {
    const el = document.getElementById('rg-landing-overlay');
    if (!el) return;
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
    hideLanding();
    setTimeout(() => {
      if (mode === 'signup') {
        const su = document.getElementById('btn-auth-signup');
        if (su) { su.click(); return; }
      }
      document.getElementById('btn-auth-login')?.click();
    }, 120);
  }

  function openExistingPricing() {
    hideLanding();
    setTimeout(() => {
      if (typeof window.openPricingModal === 'function') window.openPricingModal();
      else document.getElementById('btn-open-pricing')?.click();
    }, 140);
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

    const createCardsHtml = CREATE_CARDS.map((c) => `
      <button type="button" class="rg-lp-create-card" data-lp-query="${c.query}">
        <div class="rg-lp-create-media${c.bg ? ' is-layered' : ''}">
          ${c.bg ? `<img class="is-bg-plate" src="${c.bg}" alt="" loading="lazy" decoding="async">` : ''}
          <img class="${c.bg ? 'is-fg-subject' : ''}" src="${c.img}" alt="${c.title}" loading="lazy" decoding="async">
          <span class="rg-lp-create-play" aria-hidden="true">
            <svg viewBox="0 0 16 16"><polygon points="5,3 13,8 5,13"/></svg>
          </span>
        </div>
        <span class="rg-lp-create-title">${c.title}</span>
      </button>
    `).join('');

    const checkSvg = '<svg viewBox="0 0 16 16" aria-hidden="true"><polyline points="3.5 8.5 6.8 11.8 12.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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
          <h1 class="rg-lp-headline">
            Create cinematic<br>
            videos with<br>
            <span class="is-accent">motion cutouts.</span>
          </h1>
          <p class="rg-lp-sub">Layer people, scenes and text into cinematic stories.</p>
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

      <!-- WHAT YOU CAN CREATE (Image 2) -->
      <section class="rg-lp-section" id="rg-lp-create">
        <div class="rg-lp-section-inner">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>What you can <span class="is-accent">create</span></h2>
            <p>Explore cinematic templates built with editable layers.</p>
          </header>
          <div class="rg-lp-create-grid">${createCardsHtml}</div>
          <div class="rg-lp-sec-foot">
            <button type="button" class="rg-lp-link-accent" data-lp-act="get-started">Browse all templates →</button>
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS (Image 3 — 4-step pipeline) -->
      <section class="rg-lp-section is-alt" id="rg-lp-how">
        <div class="rg-lp-section-inner">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>How it <span class="is-accent">works</span></h2>
            <p>From a still image to a cinematic scene.</p>
          </header>

          <div class="rg-lp-pipeline">
            <div class="rg-lp-pipe-step">
              <div class="rg-lp-pipe-vis is-upload">
                <div class="rg-lp-card-stack is-back"><img src="/clean_mountain_backdrop.png" alt=""><span>scene.png</span></div>
                <div class="rg-lp-card-stack is-front"><img src="/portrait_cutout_clean.png" alt=""><span>portrait.png</span></div>
              </div>
              <span class="rg-lp-step-pill">01</span>
              <h3>Upload media</h3>
              <p>Add a portrait, background, or other assets.</p>
            </div>

            <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>

            <div class="rg-lp-pipe-step">
              <div class="rg-lp-pipe-vis is-layers">
                <div class="rg-lp-layer-plane is-bg"><img src="/clean_mountain_backdrop.png" alt=""></div>
                <div class="rg-lp-layer-plane is-fg"><img src="/portrait_cutout_clean.png" alt=""></div>
              </div>
              <span class="rg-lp-step-pill">02</span>
              <h3>Separate layers</h3>
              <p>Cut out the subject and split foreground from background.</p>
            </div>

            <span class="rg-lp-pipe-arrow" aria-hidden="true">›</span>

            <div class="rg-lp-pipe-step">
              <div class="rg-lp-pipe-vis is-animate">
                <img class="rg-lp-ghost-a" src="/portrait_cutout_clean.png" alt="">
                <img class="rg-lp-ghost-b" src="/portrait_cutout_clean.png" alt="">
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
                <img class="is-exp-bg" src="/clean_mountain_backdrop.png" alt="">
                <img class="is-exp-fg" src="/portrait_cutout_clean.png" alt="">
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
      </section>

      <!-- SIMPLE PRICING (Image 4) -->
      <section class="rg-lp-section" id="rg-lp-pricing">
        <div class="rg-lp-section-inner is-narrow">
          <header class="rg-lp-sec-head">
            <div class="rg-lp-sec-brand">
              <img src="/assets/regaarder-ribbon.svg" alt="" width="22" height="14">
              <span>Regaarder <strong>Motion</strong></span>
            </div>
            <h2>Simple <span class="is-accent">pricing</span></h2>
            <p>Choose the plan that fits your creative workflow.</p>
          </header>

          <div class="rg-lp-pricing-grid">
            <div class="rg-lp-price-card">
              <div class="rg-lp-price-head">
                <h3>Free</h3>
              </div>
              <div class="rg-lp-price-val">$0</div>
              <p class="rg-lp-price-sub">For exploring cinematic templates</p>
              <button type="button" class="rg-lp-price-btn is-neutral" data-lp-act="signup">Create free account</button>
              <ul class="rg-lp-price-list">
                <li>${checkSvg}<span>Starter templates</span></li>
                <li>${checkSvg}<span>Basic layer editing</span></li>
                <li>${checkSvg}<span>Standard exports</span></li>
              </ul>
            </div>

            <div class="rg-lp-price-card is-pro">
              <div class="rg-lp-price-head">
                <h3>Pro</h3>
                <span class="rg-lp-pro-tag">For creators</span>
              </div>
              <div class="rg-lp-price-val">Monthly plan</div>
              <p class="rg-lp-price-sub">For advanced cinematic projects</p>
              <button type="button" class="rg-lp-price-btn is-pro" data-lp-act="open-pricing">View Pro plan</button>
              <ul class="rg-lp-price-list">
                <li>${checkSvg}<span>Premium templates</span></li>
                <li>${checkSvg}<span>Advanced motion controls</span></li>
                <li>${checkSvg}<span>High-resolution exports</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer class="rg-lp-footer">
        <span>© ${new Date().getFullYear()} Regaarder Motion</span>
        <div class="rg-lp-footer-links">
          <button type="button" data-lp-act="get-started">Open Studio</button>
          <button type="button" data-lp-act="open-pricing">Plans &amp; Billing</button>
          <button type="button" data-lp-act="signin">Sign in</button>
        </div>
      </footer>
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
        else if (act === 'open-pricing') openExistingPricing();
      });
    });

    const heroContent = overlay.querySelector('.rg-lp-content');
    heroContent?.addEventListener('mouseenter', () => { if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; } });
    heroContent?.addEventListener('mouseleave', () => startCycle(overlay));

    startCycle(overlay);
    return overlay;
  }

  function init() {
    // Always display landing page on refresh for signed-out visitors
    // (only skip when actually authenticated!)
    if (isSignedIn()) return;
    setTimeout(() => {
      if (!isSignedIn()) mountLanding();
    }, 100);
  }

  window.RegaarderLanding = {
    show: mountLanding,
    hide: hideLanding,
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

/* ============================================================================
   Regaarder Motion — Unified Editor, Homepage Sidebar & Multi-Track Timeline
   - Homepage 220px labeled sidebar (Home, Projects, Templates, Assets, Settings)
   - Compact crisp SVG 3-dots on Continue designing cards + single-line copy
   - Blank Project: centered 16:9 canvas, blank Scene 01, visible Nothing selected inspector
   - Clean V2 Overlay / V1 Footage / A1 Audio Timeline matching Image 2
   ============================================================================ */
(function () {
  'use strict';

  function formatRelativeTime(ts) {
    if (!ts) return 'Saved project';
    const diff = Math.max(0, Date.now() - Number(ts));
    const mins = Math.floor(diff / 60000);
    if (mins < 2) return 'Last edited just now';
    if (mins < 60) return `Last edited ${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `Last edited ${hrs} ${hrs === 1 ? 'hour' : 'hours'} ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return 'Last edited yesterday';
    if (days < 7) return `Last edited ${days} days ago`;
    return `Last edited ${new Date(ts).toLocaleDateString()}`;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 5));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function fmtRulerTime(sec) {
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(1).padStart(4, '0');
    return `${m}:${s}`;
  }

  function hasUsedStudio() {
    try {
      if (localStorage.getItem('regaarder_has_used_studio') === '1') return true;
      if (localStorage.getItem('magnates_active_project_id')) return true;
      const list = JSON.parse(localStorage.getItem('magnates_projects_list') || '[]');
      if (Array.isArray(list) && list.length > 0) return true;
    } catch (_) {}
    return false;
  }

  function setHomeNavActive(target) {
    const nav = document.querySelector('#main-nav-rail .rg-home-sidebar-nav');
    if (!nav) return;
    nav.querySelectorAll('.rg-home-nav-item').forEach(b => {
      b.classList.toggle('is-active', b.dataset.homeNav === target);
    });
  }

  function goToTemplates(instant) {
    setHomeNavActive('templates');
    const target = document.querySelector('#home-templates-discovery .rm-library-controls')
      || document.getElementById('home-templates-grid');
    if (target) {
      target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    }
  }

  // --- 1. HOMEPAGE 220PX LABELED SIDEBAR (Image 6) ---
  function mountHomepageSidebarNav() {
    const rail = document.getElementById('main-nav-rail');
    if (!rail || rail.querySelector('.rg-home-sidebar-nav')) return;
    const nav = document.createElement('div');
    nav.className = 'rg-home-sidebar-nav';
    nav.innerHTML = `
      <button type="button" class="rg-home-nav-item is-active" data-home-nav="home">
        <svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>
        <span>Home</span>
      </button>
      <button type="button" class="rg-home-nav-item" data-home-nav="projects">
        <svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>
        <span>Projects</span>
      </button>
      <button type="button" class="rg-home-nav-item" data-home-nav="templates">
        <svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5l9 5 9-5"/></svg>
        <span>Templates</span>
      </button>
      <button type="button" class="rg-home-nav-item" data-home-nav="assets">
        <svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/><circle cx="9.5" cy="12" r="1.5"/></svg>
        <span>Assets</span>
      </button>
      <div class="rg-home-nav-divider" aria-hidden="true"></div>
      <div class="rg-home-nav-spacer"></div>
      <button type="button" class="rg-home-nav-item" data-home-nav="settings">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.2.6.8 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        <span>Settings</span>
      </button>
    `;
    nav.querySelectorAll('[data-home-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.homeNav;
        if (target === 'settings') {
          if (typeof window.RegaarderSettings?.open === 'function') {
            window.RegaarderSettings.open(btn);
          } else {
            window.openRegaarderSettingsModal?.();
          }
          return;
        }
        setHomeNavActive(target);
        if (target === 'home') {
          document.getElementById('home-templates-discovery')?.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'projects') {
          document.getElementById('rg-home-recents')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (target === 'templates') {
          goToTemplates(false);
        } else if (target === 'assets') {
          if (typeof window.RegaarderAssetWorkbench?.open === 'function') {
            window.RegaarderAssetWorkbench.open();
          } else {
            openUnifiedBlankProject();
          }
        }
      });
    });
    rail.prepend(nav);
  }

  // --- 2. UNIFIED BLANK PROJECT MODE (Image 5) ---
  function ensureBlankEditorUI() {
    const canvasBox = document.getElementById('tpl-modal-preview-canvas-box');
    if (canvasBox && !document.getElementById('rg-blank-canvas-empty')) {
      const empty = document.createElement('div');
      empty.id = 'rg-blank-canvas-empty';
      empty.setAttribute('role', 'button');
      empty.setAttribute('tabindex', '0');
      empty.innerHTML = `
        <div class="rg-blank-cta-inner">
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>Add your first element</span>
        </div>
      `;
      const triggerImport = () => {
        const picker = document.createElement('input');
        picker.type = 'file';
        picker.accept = 'image/*,video/*';
        picker.onchange = () => {
          const f = picker.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          document.body.classList.remove('rg-blank-project-mode');
          if (window.topCustomizerState) {
            window.topCustomizerState.primaryUrl = url;
            window.topCustomizerState.originalPhotoUrl = url;
          }
          window.renderTopTemplatePreviewStage?.();
        };
        picker.click();
      };
      empty.addEventListener('click', triggerImport);
      empty.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') triggerImport(); });
      canvasBox.appendChild(empty);
    }

    // Always mount/re-parent blank empty inspector directly inside the VISIBLE .rg-inspector-shell!
    const visibleShell = document.querySelector('#modal-top-template-customizer .rg-inspector-shell');
    const inspHost = visibleShell || document.getElementById('tpl-modal-layers-panel');
    if (inspHost) {
      let insp = document.getElementById('rg-blank-inspector-empty');
      if (!insp) {
        insp = document.createElement('div');
        insp.id = 'rg-blank-inspector-empty';
        insp.innerHTML = `
          <div class="rg-blank-insp-head">
            <span class="rg-blank-insp-head-left">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>
              <span>Content</span>
            </span>
            <button type="button" class="rg-blank-insp-chev" id="rg-blank-insp-collapse" aria-label="Collapse inspector" title="Collapse inspector">
              <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
          <div class="rg-blank-insp-body">
            <div class="rg-blank-insp-illus" aria-hidden="true">
              <span class="rg-blank-insp-card is-back"></span>
              <span class="rg-blank-insp-card is-front">
                <svg viewBox="0 0 24 24"><path d="M9.5 7.8v8.4a.7.7 0 0 0 1.07.6l6.7-4.2a.7.7 0 0 0 0-1.2l-6.7-4.2a.7.7 0 0 0-1.07.6z"/></svg>
              </span>
            </div>
            <h3>Nothing selected</h3>
            <p>Select an element on the canvas or import media to get started.</p>
            <button type="button" class="rg-blank-insp-btn is-primary" id="rg-blank-btn-import">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v7m0 0l-2.6-2.6M12 15l2.6-2.6"/></svg>
              <span>Import media</span>
            </button>
            <button type="button" class="rg-blank-insp-btn is-secondary" id="rg-blank-btn-text">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7V5h14v2M12 5v14M9 19h6"/></svg>
              <span>Add text</span>
            </button>
          </div>
        `;
        insp.querySelector('#rg-blank-insp-collapse')?.addEventListener('click', () => {
          document.querySelector('#modal-top-template-customizer .rg-template-inspector-toggle')?.click();
        });
        insp.querySelector('#rg-blank-btn-import')?.addEventListener('click', () => {
          document.getElementById('rg-blank-canvas-empty')?.click();
        });
        insp.querySelector('#rg-blank-btn-text')?.addEventListener('click', () => {
          document.body.classList.remove('rg-blank-project-mode');
          document.querySelector('[data-rail-tab="text"], .rg-rail-btn[data-rail="text"], .rg-rail-btn[title*="Text"]')?.click();
        });
      }
      if (insp.parentElement !== inspHost) {
        inspHost.appendChild(insp);
      }
    }
  }

  function renderBlankStoryboardRow() {
    const row = document.getElementById('modal-scenes-storyboard-row');
    if (!row || !document.body.classList.contains('rg-blank-project-mode')) return;
    row.innerHTML = `
      <div class="rg-sb-scene rg-blank-sb-card" data-active="true" role="button" tabindex="0" aria-label="Scene 01, 5.0 seconds">
        <div class="rg-sb-select">
          <div class="rg-blank-sb-thumb" aria-hidden="true"></div>
          <div class="rg-sb-details rg-blank-sb-meta">
            <strong>Scene 01</strong>
            <small>5.0s</small>
          </div>
        </div>
      </div>
      <button type="button" id="rg-blank-add-scene" class="rg-sb-add rg-blank-sb-add">
        <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span>Add scene</span>
      </button>
    `;
    row.querySelector('.rg-blank-sb-card')?.addEventListener('click', () => {
      document.getElementById('rg-blank-canvas-empty')?.click();
    });
    row.querySelector('#rg-blank-add-scene')?.addEventListener('click', () => {
      document.getElementById('rg-blank-canvas-empty')?.click();
    });
  }

  let autoSaveTimer = null;
  function scheduleAutoSave() {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      try {
        const activeId = localStorage.getItem('magnates_active_project_id') || '';
        const nameEl = document.getElementById('tpl-modal-title');
        const projName = nameEl?.textContent?.trim() || localStorage.getItem('magnates_active_project_name') || 'Untitled project';
        const scenes = Array.isArray(window.projectScenes) ? window.projectScenes : [];
        const totalDur = scenes.reduce((sum, s) => sum + (Number(s?.duration) || 5), 0) || Number(window.topCustomizerState?.duration) || 5;
        const firstThumb = scenes[0]?.thumb || window.topCustomizerState?.primaryUrl || '';
        if (typeof window.saveProjectToLibrary === 'function') {
          window.saveProjectToLibrary({
            id: activeId || undefined,
            projectName: projName,
            duration: totalDur,
            thumb: firstThumb || undefined,
            projectScenes: scenes.map(s => ({
              id: s.id,
              title: s.title,
              tplId: s.tplId,
              duration: s.duration,
              start: s.start,
              thumb: (typeof s.thumb === 'string' && !s.thumb.startsWith('blob:')) ? s.thumb : undefined,
              transitionOut: s.transitionOut || '',
              transitionName: s.transitionName || '',
              transitionDuration: s.transitionDuration || null,
              transitionDirection: s.transitionDirection || null,
              overlayLayers: Array.isArray(s.overlayLayers) ? s.overlayLayers : []
            }))
          });
        }
        if (typeof window.saveProjectState === 'function') window.saveProjectState(false);
        decorateRecentProjectCards();
      } catch (_) {}
    }, 600);
  }

  function ensureStickySearchBar() {
    const home = document.getElementById('home-templates-discovery');
    const topBar = document.getElementById('top-nav-bar');
    const mainInput = document.getElementById('home-template-search-input');
    if (!home || !topBar || !mainInput) return;

    let bar = document.getElementById('rg-sticky-search-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'rg-sticky-search-bar';
      bar.className = 'rg-sticky-search-bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = `
        <div class="rg-sticky-search-inner">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
          <input type="search" id="rg-sticky-search-input" placeholder="${(mainInput.placeholder || 'Search templates, scenes, motion or ideas...').replace(/"/g, '&quot;')}" autocomplete="off" />
          <button type="button" class="rg-sticky-search-clear" id="rg-sticky-search-clear" aria-label="Clear search" title="Clear" hidden>&times;</button>
        </div>
      `;
    }
    // Always dock inside #top-nav-bar BETWEEN .brand (left) and .actions / Log in (extreme right)
    const rightSlot = topBar.querySelector(':scope > .actions')
      || topBar.querySelector('.rm-auth-actions')
      || topBar.querySelector('#btn-login');
    if (rightSlot && rightSlot.parentElement === topBar) {
      if (bar.parentElement !== topBar || bar.nextElementSibling !== rightSlot) {
        topBar.insertBefore(bar, rightSlot);
      }
    } else if (bar.parentElement !== topBar) {
      topBar.appendChild(bar);
    }

    const stickyInput = bar.querySelector('#rg-sticky-search-input');
    const clearBtn = bar.querySelector('#rg-sticky-search-clear');
    const syncClearUI = () => {
      const hasVal = !!(stickyInput && stickyInput.value);
      if (clearBtn) clearBtn.hidden = !hasVal;
    };
    if (stickyInput && !stickyInput.dataset.rgSynced) {
      stickyInput.dataset.rgSynced = '1';
      let syncing = false;
      const syncValue = (from, to, dispatch) => {
        if (syncing || !to) return;
        syncing = true;
        to.value = from.value;
        if (dispatch) to.dispatchEvent(new Event('input', { bubbles: true }));
        syncClearUI();
        syncing = false;
      };
      stickyInput.addEventListener('input', () => syncValue(stickyInput, mainInput, true));
      mainInput.addEventListener('input', () => syncValue(mainInput, stickyInput, false));
      clearBtn?.addEventListener('click', () => {
        stickyInput.value = '';
        syncValue(stickyInput, mainInput, true);
        stickyInput.focus();
      });
      syncClearUI();
    }

    if (!bar.dataset.rgScrollBound) {
      bar.dataset.rgScrollBound = '1';
      const updateVisibility = () => {
        const homeVisible = home.offsetParent !== null && getComputedStyle(home).display !== 'none';
        if (!homeVisible) {
          bar.classList.remove('is-visible');
          bar.setAttribute('aria-hidden', 'true');
          topBar.classList.remove('is-scrolled');
          return;
        }
        const topBarBottom = topBar.getBoundingClientRect().bottom || 58;
        const tplHeading = document.querySelector('#rg-home-recents + h2') || home.querySelector('.rm-library-controls');
        const mainSearchWrap = home.querySelector('.rm-library-search') || mainInput;
        const searchGone = mainSearchWrap.getBoundingClientRect().bottom <= topBarBottom + 4;
        const templatesReached = tplHeading
          ? tplHeading.getBoundingClientRect().top <= topBarBottom + 160
          : searchGone;
        const shouldShow = searchGone && templatesReached;
        const scrolled = (home.scrollTop || 0) > 8 || (window.scrollY || 0) > 8 || (document.getElementById('main-content-flow')?.scrollTop || 0) > 8;
        topBar.classList.toggle('is-scrolled', scrolled || shouldShow);
        bar.classList.toggle('is-visible', shouldShow);
        bar.setAttribute('aria-hidden', String(!shouldShow));
      };
      home.addEventListener('scroll', updateVisibility, { passive: true });
      window.addEventListener('scroll', updateVisibility, { passive: true });
      document.getElementById('main-content-flow')?.addEventListener('scroll', updateVisibility, { passive: true });
      window.addEventListener('resize', updateVisibility, { passive: true });
      updateVisibility();
    }
  }

  function openUnifiedBlankProject() {
    const modal = document.getElementById('modal-top-template-customizer');
    if (modal) modal.style.display = 'flex';
    document.body.classList.add('rg-blank-project-mode');
    window.ensureCustomHudSpeedMenu?.();
    // Wait a tick if shell is mounting
    setTimeout(() => {
      ensureBlankEditorUI();
      window.ensureCustomHudSpeedMenu?.();
      const titleEl = document.getElementById('tpl-modal-title');
      if (titleEl) titleEl.textContent = 'Untitled project';
      const tbTitle = document.querySelector('#modal-top-template-customizer .rg-scene-title');
      if (tbTitle) tbTitle.textContent = 'Untitled project';
      // Keep the left rail highlight cleanly on the Studio/Edit icon
      const rail = document.querySelector('#modal-top-template-customizer .rg-left-rail');
      if (rail) {
        rail.querySelectorAll('.rg-rail-btn').forEach(b => b.classList.toggle('is-active', b.dataset.rail === 'studio'));
      }
      renderBlankStoryboardRow();
      syncStoryboardModeButtons(false);
    }, 30);
    window.setPreviewTimelineVisible?.(false);
    syncStoryboardModeButtons(false);
  }

  function interceptBlankComposition() {
    const bc = window.RegaarderBlankComposition;
    if (!bc || bc.__rgUnifiedWrapped) return;
    bc.__legacyOpen = bc.open;
    bc.open = () => openUnifiedBlankProject();
    bc.__rgUnifiedWrapped = true;
  }

  // --- 3. CLEAN MULTI-TRACK UNIFIED TIMELINE (Image 2) ---
  let utlZoom = 100; // px per second
  let utlPlayhead = 2.0;
  let utlFrameRatio = '16:9';
  let utlShowFrames = true;
  let utlSoundMuted = false;
  let utlPlaySyncBound = false;

  const SVG_PLAY = '<svg viewBox="0 0 24 24" class="ico-play"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/></svg>';
  const SVG_PAUSE = '<svg viewBox="0 0 24 24" class="ico-pause"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg>';

  function isPreviewCurrentlyPlaying() {
    if (typeof window.topCustomizerState?.isPlaying === 'boolean') {
      return window.topCustomizerState.isPlaying;
    }
    const pauseEl = document.getElementById('tpl-hud-icon-pause');
    if (pauseEl) {
      return pauseEl.style.display !== 'none';
    }
    return false;
  }

  function syncTransportPlayIcon() {
    const btn = document.getElementById('rg-utl-tr-play');
    if (!btn) return;
    const playing = isPreviewCurrentlyPlaying();
    btn.innerHTML = playing ? SVG_PAUSE : SVG_PLAY;
    btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    btn.setAttribute('title', playing ? 'Pause (Space)' : 'Play (Space)');
    btn.classList.toggle('is-playing', playing);
    // Keep preview HUD icons visually aligned if state changed directly
    const iconPlay = document.getElementById('tpl-hud-icon-play');
    const iconPause = document.getElementById('tpl-hud-icon-pause');
    if (iconPlay && iconPause && typeof window.topCustomizerState?.isPlaying === 'boolean') {
      iconPlay.style.display = playing ? 'none' : 'block';
      iconPause.style.display = playing ? 'block' : 'none';
    }
  }

  function bindPlaybackIconObserver() {
    if (utlPlaySyncBound) return;
    const pauseEl = document.getElementById('tpl-hud-icon-pause');
    const playEl = document.getElementById('tpl-hud-icon-play');
    const modalPlayBtn = document.getElementById('btn-tpl-modal-play-toggle');
    if (pauseEl || playEl || modalPlayBtn) {
      const mo = new MutationObserver(() => syncTransportPlayIcon());
      if (pauseEl) mo.observe(pauseEl, { attributes: true, attributeFilter: ['style', 'class'] });
      if (playEl) mo.observe(playEl, { attributes: true, attributeFilter: ['style', 'class'] });
      if (modalPlayBtn) mo.observe(modalPlayBtn, { childList: true, characterData: true, subtree: true });
      utlPlaySyncBound = true;
    }
    // Also react immediately to Space / HUD / Bottom bar toggles
    document.addEventListener('click', (e) => {
      if (e.target.closest?.('#btn-tpl-hud-play, #btn-tpl-modal-play-toggle, #btn-tpl-hud-replay, #btn-tpl-modal-reset')) {
        setTimeout(syncTransportPlayIcon, 20);
        setTimeout(syncTransportPlayIcon, 90);
      }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) {
        setTimeout(syncTransportPlayIcon, 30);
        setTimeout(syncTransportPlayIcon, 100);
      }
    }, true);
  }

  function openStudioLibraryOnTab(tabName, sceneIdx, anchorBtn) {
    if (typeof window.modalOpenSceneTransitionPicker === 'function') {
      window.modalOpenSceneTransitionPicker(sceneIdx, anchorBtn);
      if (tabName && tabName !== 'transitions') {
        setTimeout(() => {
          document.querySelector(`#rg-sb-transition-dialog [data-library="${tabName}"]`)?.click();
        }, 40);
      }
    }
  }

  function getPopoverHost() {
    return document.getElementById('modal-top-template-customizer') || document.body;
  }

  function positionPopoverNear(menu, anchorBtn, estWidth, estHeight) {
    const r = anchorBtn.getBoundingClientRect();
    const w = estWidth || 205;
    const h = estHeight || 160;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left - w * 0.45));
    const preferTop = r.top - h - 8;
    const top = preferTop >= 8 ? preferTop : Math.min(window.innerHeight - h - 8, r.bottom + 6);
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(Math.max(8, top))}px`;
  }

  function closeTimelineMenus() {
    document.querySelectorAll('.rg-utl-popover-menu').forEach(m => m.remove());
  }

  function openTrackAddMenu(anchorBtn, trackKey) {
    closeTimelineMenus();
    const activeIdx = window.activeStoryboardSceneIndex || 0;
    const ICONS = {
      layer: '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17.5 12 22 21 17.5"/></svg>',
      transition: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l9 6-9 6V6Zm18 0-9 6 9 6V6Z"/></svg>',
      scene: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M12 9v6M9 12h6"/></svg>',
      template: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="7" rx="1.5"/><rect x="13" y="3" width="8" height="10" rx="1.5"/><rect x="3" y="12" width="8" height="9" rx="1.5"/><rect x="13" y="15" width="8" height="6" rx="1.5"/></svg>',
      audio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v0M8 8v8M12 5v14M16 9v6M20 12v0"/></svg>',
      sfx: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    };
    const actionsByTrack = {
      V2: [
        { id: 'layer', label: 'Add overlay / layer', sub: 'Graphics, text, or media' },
        { id: 'transition', label: 'Add transition', sub: 'Between scenes' },
        { id: 'scene', label: 'Add footage / scene', sub: 'Append to V1 Footage' },
        { id: 'template', label: 'Add template', sub: 'Browse Templates library' },
      ],
      V1: [
        { id: 'scene', label: 'Add footage / scene', sub: 'New clip on Footage' },
        { id: 'transition', label: 'Add transition', sub: 'Blend between clips' },
        { id: 'layer', label: 'Add overlay / layer', sub: 'Place on V2 track' },
        { id: 'template', label: 'Add template', sub: 'Browse Templates library' },
      ],
      A1: [
        { id: 'audio', label: 'Add audio file', sub: 'Music or voiceover' },
        { id: 'sfx', label: 'Browse sound effects', sub: 'Open Studio Library' },
      ],
    };
    const items = actionsByTrack[trackKey] || actionsByTrack.V1;
    const menu = document.createElement('div');
    menu.className = 'rg-utl-popover-menu rg-utl-add-popover';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = items.map(it => `
      <button type="button" class="rg-utl-pop-item" data-utl-add-act="${it.id}" role="menuitem">
        <span class="rg-utl-pop-ico">${ICONS[it.id] || ICONS.layer}</span>
        <span class="rg-utl-pop-copy">
          <strong>${it.label}</strong>
          <small>${it.sub}</small>
        </span>
      </button>
    `).join('');
    getPopoverHost().appendChild(menu);
    positionPopoverNear(menu, anchorBtn, 236, items.length * 52 + 16);

    menu.querySelectorAll('[data-utl-add-act]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = btn.dataset.utlAddAct;
        closeTimelineMenus();
        if (act === 'transition') {
          openStudioLibraryOnTab('transitions', activeIdx, anchorBtn);
        } else if (act === 'layer') {
          openStudioLibraryOnTab('layers', activeIdx, anchorBtn);
        } else if (act === 'template') {
          openStudioLibraryOnTab('templates', activeIdx, anchorBtn);
        } else if (act === 'sfx') {
          openStudioLibraryOnTab('sfx', activeIdx, anchorBtn);
        } else if (act === 'scene') {
          openDeviceFootagePicker();
        } else if (act === 'audio') {
          document.getElementById('modal-customizer-audio-file-input')?.click();
        }
      });
    });
  }

  function probeVideoMeta(url) {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      let settled = false;
      const done = (res) => {
        if (settled) return;
        settled = true;
        resolve(res);
      };
      const timer = setTimeout(() => done({ duration: 5, thumb: '' }), 2200);
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;
      video.src = url;
      video.onloadedmetadata = () => {
        const dur = Number.isFinite(video.duration) && video.duration > 0.2 ? video.duration : 5;
        const seekTo = Math.min(0.15, dur / 2);
        video.onseeked = () => {
          let thumb = '';
          try {
            const c = document.createElement('canvas');
            c.width = 160;
            c.height = 90;
            const ctx = c.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, c.width, c.height);
              thumb = c.toDataURL('image/jpeg', 0.72);
            }
          } catch (_) {}
          clearTimeout(timer);
          done({ duration: dur, thumb });
        };
        video.onerror = () => { clearTimeout(timer); done({ duration: dur, thumb: '' }); };
        try { video.currentTime = seekTo; } catch (_) { clearTimeout(timer); done({ duration: dur, thumb: '' }); }
      };
      video.onerror = () => { clearTimeout(timer); done({ duration: 5, thumb: '' }); };
    });
  }

  function openDeviceFootagePicker() {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'video/*,image/*';
    picker.multiple = true;
    picker.style.display = 'none';
    document.body.appendChild(picker);
    picker.addEventListener('change', async () => {
      const files = Array.from(picker.files || []);
      picker.remove();
      if (!files.length) return;
      const wasBlank = document.body.classList.contains('rg-blank-project-mode');
      if (wasBlank) document.body.classList.remove('rg-blank-project-mode');
      const scenes = Array.isArray(window.projectScenes) ? window.projectScenes.slice() : [];
      if (wasBlank && scenes.length === 1 && !scenes[0].prim && !scenes[0].videoUrl) {
        scenes.length = 0;
      }
      for (const file of files) {
        const url = URL.createObjectURL(file);
        const isVideo = /^video\//i.test(file.type) || /\.(mp4|mov|webm|m4v|mkv)$/i.test(file.name);
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Imported clip';
        let dur = 5;
        let thumb = isVideo ? '' : url;
        if (isVideo) {
          const meta = await probeVideoMeta(url);
          dur = Number(meta.duration.toFixed(1)) || 5;
          thumb = meta.thumb || '';
        }
        scenes.push({
          id: `scene-media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          tplId: window.topCustomizerState?.currentTpl?.id || 'media-clip',
          mediaType: isVideo ? 'video' : 'image',
          videoUrl: isVideo ? url : '',
          prim: url,
          thumb: thumb || (isVideo ? '' : url),
          duration: dur,
          start: 0
        });
      }
      let offset = 0;
      scenes.forEach(s => {
        s.start = offset;
        offset += Number(s.duration) || 5;
      });
      window.projectScenes = scenes;
      window.activeStoryboardSceneIndex = Math.max(0, scenes.length - 1);
      if (window.topCustomizerState) {
        const newest = scenes[scenes.length - 1];
        if (newest) {
          window.topCustomizerState.primaryUrl = newest.prim;
          window.topCustomizerState.originalPhotoUrl = newest.prim;
          window.topCustomizerState.duration = newest.duration;
        }
      }
      window.populateModalScenesStoryboard?.();
      window.renderTopTemplatePreviewStage?.();
      renderUnifiedTimelineUI();
      scheduleAutoSave();
      window.showTextTimingAlert?.(`Added ${files.length === 1 ? files[0].name : `${files.length} clips`} to Footage`, 'success');
    }, { once: true });
    picker.click();
  }

  function openV1ViewMenu(anchorBtn) {
    closeTimelineMenus();
    const svgCard = '<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="3" y="4" width="58" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="7" y="8" width="18" height="18" rx="2.5" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.1"/><line x1="30" y1="12" x2="52" y2="12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><line x1="30" y1="17" x2="46" y2="17" stroke="currentColor" stroke-width="1.3" opacity="0.6" stroke-linecap="round"/><line x1="30" y1="22" x2="39" y2="22" stroke="currentColor" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/></svg>';
    const svgFrames = '<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="3" y="4" width="58" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="17" y1="4" x2="17" y2="30" stroke="currentColor" stroke-width="1.1" opacity="0.7"/><line x1="32" y1="4" x2="32" y2="30" stroke="currentColor" stroke-width="1.1" opacity="0.7"/><line x1="47" y1="4" x2="47" y2="30" stroke="currentColor" stroke-width="1.1" opacity="0.7"/><circle cx="10" cy="14" r="2.2" fill="currentColor" opacity="0.5"/><circle cx="24.5" cy="14" r="2.2" fill="currentColor" opacity="0.5"/><circle cx="39.5" cy="14" r="2.2" fill="currentColor" opacity="0.5"/><circle cx="54" cy="14" r="2.2" fill="currentColor" opacity="0.5"/></svg>';
    const menu = document.createElement('div');
    menu.className = 'rg-utl-popover-menu rg-utl-view-popover';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <div class="rg-utl-view-head">Footage clip display</div>
      <div class="rg-utl-view-grid">
        <button type="button" class="rg-utl-view-card${!utlShowFrames ? ' is-active' : ''}" data-utl-view="card" role="menuitem">
          ${svgCard}
          <span>Card view</span>
        </button>
        <button type="button" class="rg-utl-view-card${utlShowFrames ? ' is-active' : ''}" data-utl-view="frames" role="menuitem">
          ${svgFrames}
          <span>Frames</span>
        </button>
      </div>
    `;
    getPopoverHost().appendChild(menu);
    positionPopoverNear(menu, anchorBtn, 250, 126);
    menu.querySelectorAll('[data-utl-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        utlShowFrames = btn.dataset.utlView === 'frames';
        closeTimelineMenus();
        renderUnifiedTimelineUI();
      });
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.rg-utl-popover-menu') && !e.target.closest?.('.rg-utl-add-btn') && !e.target.closest?.('.rg-utl-track-more')) {
      closeTimelineMenus();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTimelineMenus();
  });
  const UTL_RATIOS = [
    { id: '16:9', label: '16:9', sub: 'Landscape (YouTube)', css: '16 / 9' },
    { id: '9:16', label: '9:16', sub: 'Vertical (Shorts / Reels)', css: '9 / 16' },
    { id: '1:1',  label: '1:1',  sub: 'Square', css: '1 / 1' },
    { id: '4:5',  label: '4:5',  sub: 'Portrait Feed', css: '4 / 5' },
    { id: '21:9', label: '21:9', sub: 'Cinematic Widescreen', css: '21 / 9' },
  ];

  function getActiveTotalDuration() {
    const rawScenes = (typeof window.projectScenes !== 'undefined' && Array.isArray(window.projectScenes) && window.projectScenes.length)
      ? window.projectScenes
      : [{ id: 'scene-1', duration: 5 }];
    return Math.max(7, rawScenes.reduce((s, sc) => s + (Number(sc.duration) || 5), 0));
  }

  function applyTimelineFrameRatio(ratioId) {
    const found = UTL_RATIOS.find(r => r.id === ratioId) || UTL_RATIOS[0];
    utlFrameRatio = found.id;
    const box = document.getElementById('tpl-modal-preview-canvas-box');
    if (box) {
      box.style.aspectRatio = found.css;
      box.dataset.aspectRatio = found.id;
    }
    if (window.topCustomizerState) {
      window.topCustomizerState.aspectRatio = found.id;
    }
    const lbl = document.getElementById('rg-utl-frame-label');
    if (lbl) lbl.textContent = found.label;
    document.querySelectorAll('.rg-utl-frame-opt').forEach(opt => {
      opt.classList.toggle('is-active', opt.dataset.ratio === found.id);
    });
  }

  function updateTransportTimecode(totalDur) {
    const tc = document.getElementById('rg-utl-timecode');
    if (!tc) return;
    const dur = totalDur || getActiveTotalDuration();
    tc.innerHTML = `<span class="is-now">${fmtRulerTime(utlPlayhead)}</span><span class="is-sep"> / </span><span class="is-total">${fmtRulerTime(dur)}</span>`;
  }

  function ensureTransportBar() {
    const sbContainer = document.getElementById('tpl-modal-storyboard-container');
    if (!sbContainer || !sbContainer.parentElement) return null;
    let bar = document.getElementById('rg-utl-transport-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'rg-utl-transport-bar';
      bar.className = 'rg-utl-transport-bar';
      bar.innerHTML = `
        <div class="rg-utl-transport-left">
          <button type="button" class="rg-utl-tr-play" id="rg-utl-tr-play" title="Play / Pause (Space)" aria-label="Play or pause">
            <svg viewBox="0 0 24 24" class="ico-play"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/></svg>
          </button>
          <button type="button" class="rg-utl-tr-btn" id="rg-utl-tr-prev" title="Previous scene" aria-label="Previous scene">
            <svg viewBox="0 0 24 24"><line x1="6" y1="5" x2="6" y2="19"/><polygon points="18 5 8 12 18 19 18 5" fill="currentColor" stroke="none"/></svg>
          </button>
          <button type="button" class="rg-utl-tr-btn" id="rg-utl-tr-next" title="Next scene" aria-label="Next scene">
            <svg viewBox="0 0 24 24"><polygon points="6 5 16 12 6 19 6 5" fill="currentColor" stroke="none"/><line x1="18" y1="5" x2="18" y2="19"/></svg>
          </button>
          <div class="rg-utl-timecode" id="rg-utl-timecode"><span class="is-now">0:02.0</span><span class="is-sep"> / </span><span class="is-total">0:07.0</span></div>
        </div>
        <div class="rg-utl-transport-right">
          <div class="rg-utl-frame-wrap">
            <button type="button" class="rg-utl-frame-btn" id="rg-utl-frame-btn" title="Frame aspect ratio" aria-haspopup="menu" aria-expanded="false">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/></svg>
              <span id="rg-utl-frame-label">${utlFrameRatio}</span>
              <svg viewBox="0 0 24 24" class="ico-chev" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="rg-utl-frame-menu" id="rg-utl-frame-menu" role="menu" hidden>
              ${UTL_RATIOS.map(r => `
                <button type="button" class="rg-utl-frame-opt${r.id === utlFrameRatio ? ' is-active' : ''}" data-ratio="${r.id}" role="menuitem">
                  <strong>${r.label}</strong>
                  <small>${r.sub}</small>
                </button>
              `).join('')}
            </div>
          </div>
          <button type="button" class="rg-utl-tr-btn" id="rg-utl-tr-expand" title="Expand preview" aria-label="Expand preview">
            <svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </button>
        </div>
      `;
      sbContainer.parentElement.insertBefore(bar, sbContainer);

      bar.querySelector('#rg-utl-tr-play')?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const before = isPreviewCurrentlyPlaying();
        const hudPlay = document.getElementById('btn-tpl-hud-play');
        const bottomPlay = document.getElementById('btn-tpl-modal-play-toggle');
        if (hudPlay) {
          hudPlay.click();
        } else if (bottomPlay) {
          bottomPlay.click();
        } else if (window.topCustomizerState) {
          window.topCustomizerState.isPlaying = !before;
        }
        setTimeout(syncTransportPlayIcon, 25);
        setTimeout(syncTransportPlayIcon, 90);
      });
      bindPlaybackIconObserver();
      syncTransportPlayIcon();
      bar.querySelector('#rg-utl-tr-prev')?.addEventListener('click', () => {
        const idx = Math.max(0, (window.activeStoryboardSceneIndex || 0) - 1);
        window.switchModalStoryboardScene?.(idx);
        renderUnifiedTimelineUI();
      });
      bar.querySelector('#rg-utl-tr-next')?.addEventListener('click', () => {
        const count = Array.isArray(window.projectScenes) ? window.projectScenes.length : 1;
        const idx = Math.min(Math.max(0, count - 1), (window.activeStoryboardSceneIndex || 0) + 1);
        window.switchModalStoryboardScene?.(idx);
        renderUnifiedTimelineUI();
      });
      bar.querySelector('#rg-utl-tr-expand')?.addEventListener('click', () => {
        document.getElementById('btn-tpl-hud-expand')?.click();
      });

      const frameBtn = bar.querySelector('#rg-utl-frame-btn');
      const frameMenu = bar.querySelector('#rg-utl-frame-menu');
      frameBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = frameMenu.hasAttribute('hidden');
        if (open) {
          frameMenu.removeAttribute('hidden');
          frameBtn.setAttribute('aria-expanded', 'true');
        } else {
          frameMenu.setAttribute('hidden', '');
          frameBtn.setAttribute('aria-expanded', 'false');
        }
      });
      bar.querySelectorAll('.rg-utl-frame-opt').forEach(opt => {
        opt.addEventListener('click', (e) => {
          e.stopPropagation();
          applyTimelineFrameRatio(opt.dataset.ratio);
          frameMenu?.setAttribute('hidden', '');
          frameBtn?.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest?.('.rg-utl-frame-wrap')) {
          frameMenu?.setAttribute('hidden', '');
          frameBtn?.setAttribute('aria-expanded', 'false');
        }
      });
    }
    return bar;
  }

  function syncZoomSliderTrack(slider) {
    if (!slider) return;
    const min = Number(slider.min) || 60;
    const max = Number(slider.max) || 200;
    const val = Number(slider.value) || 100;
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    slider.style.setProperty('background', `linear-gradient(to right, #FFFFFF 0%, #FFFFFF ${pct}%, #3A3848 ${pct}%, #3A3848 100%)`, 'important');
  }

  function findStoryboardHeaderRow() {
    const sbContainer = document.getElementById('tpl-modal-storyboard-container');
    if (!sbContainer) return null;
    // CRITICAL: NEVER pick .rg-template-divider-horizontal (which regaarder-redesign.js prepends as firstElementChild)!
    const sbBtn = document.getElementById('rg-storyboard-toggle');
    if (sbBtn) {
      let cur = sbBtn.parentElement;
      while (cur && cur.parentElement !== sbContainer) {
        cur = cur.parentElement;
      }
      if (cur && !cur.classList.contains('rg-template-divider-horizontal')) {
        return cur;
      }
    }
    return [...sbContainer.children].find(
      el => el.tagName === 'DIV' && !el.classList.contains('rg-template-divider-horizontal') && el.id !== 'modal-scenes-storyboard-row' && el.id !== 'rg-preview-timeline'
    ) || null;
  }

  function mountInlineToolbarTools() {
    const headerRow = findStoryboardHeaderRow();
    if (!headerRow) return null;
    headerRow.classList.add('rg-sb-header-row');
    let toolsWrap = document.getElementById('rg-utl-header-tools');
    if (!toolsWrap) {
      toolsWrap = document.createElement('div');
      toolsWrap.id = 'rg-utl-header-tools';
      toolsWrap.className = 'rg-utl-header-tools';
      toolsWrap.innerHTML = `
        <div class="rg-utl-tools">
          <button type="button" class="rg-utl-btn" data-utl-act="undo" title="Undo"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
          <button type="button" class="rg-utl-btn" data-utl-act="redo" title="Redo"><svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg></button>
          <span class="rg-utl-tool-sep" aria-hidden="true"></span>
          <button type="button" class="rg-utl-btn" data-utl-act="split" title="Split at playhead"><svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/></svg></button>
          <button type="button" class="rg-utl-btn" data-utl-act="link" title="Link clips"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></button>
          <button type="button" class="rg-utl-btn" data-utl-act="delete" title="Delete selected"><svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg></button>
        </div>
        <div class="rg-utl-zoom">
          <button type="button" class="rg-utl-zoom-step" data-zoom-step="-15" aria-label="Zoom out">−</button>
          <input type="range" id="rg-utl-zoom-slider" class="ts-uni-slider" min="60" max="200" step="5" value="${utlZoom}" aria-label="Timeline zoom" />
          <button type="button" class="rg-utl-zoom-step" data-zoom-step="15" aria-label="Zoom in">+</button>
        </div>
      `;
      const slider = toolsWrap.querySelector('#rg-utl-zoom-slider');
      syncZoomSliderTrack(slider);
      slider?.addEventListener('input', (e) => {
        utlZoom = Number(e.target.value) || 100;
        syncZoomSliderTrack(slider);
        renderUnifiedTimelineUI();
      });
      toolsWrap.querySelectorAll('[data-zoom-step]').forEach(btn => {
        btn.addEventListener('click', () => {
          utlZoom = Math.max(60, Math.min(200, utlZoom + Number(btn.dataset.zoomStep)));
          if (slider) { slider.value = String(utlZoom); syncZoomSliderTrack(slider); }
          renderUnifiedTimelineUI();
        });
      });
    }
    // Always re-parent into the true header row in case divider was prepended after mount
    if (toolsWrap.parentElement !== headerRow) {
      headerRow.appendChild(toolsWrap);
    }
    const existingSlider = toolsWrap.querySelector('#rg-utl-zoom-slider');
    if (existingSlider) {
      existingSlider.classList.add('ts-uni-slider');
      syncZoomSliderTrack(existingSlider);
    }
    return toolsWrap;
  }

  function healStrippedInspectorIfNeeded() {
    if (document.body.classList.contains('rg-blank-project-mode')) return;
    const modal = document.getElementById('modal-top-template-customizer');
    if (!modal || modal.style.display === 'none') return;
    const curTpl = window.topCustomizerState?.currentTpl;
    const curId = curTpl?.id || '';
    const titleEl = modal.querySelector('.rg-scene-title');
    if (titleEl && titleEl.textContent.trim() === 'Studio Scene Editor') {
      const realTitle = curTpl?.title || curTpl?.name || document.getElementById('tpl-modal-title')?.textContent?.trim() || (Array.isArray(window.projectScenes) && window.projectScenes[window.activeStoryboardSceneIndex || 0]?.title) || '';
      if (realTitle) titleEl.textContent = realTitle;
    }
    if (!curId) return;
    const cPane = modal.querySelector('.rg-inspector-shell .rg-tab-pane[data-pane="content"]');
    if (cPane && !cPane.querySelector('.rg-inspector-section, .rg-custom-layer-inspector, .rg-media-asset-row, .tw-inspector-host')) {
      const dynHost = document.getElementById('tpl-modal-dynamic-controls');
      if (dynHost && !dynHost.dataset.rgHealing) {
        dynHost.dataset.rgHealing = '1';
        try {
          window.tplRenderContextualInspector?.(curId, dynHost);
          window.organizeUniversalTemplateControls?.();
        } catch (_) {}
        setTimeout(() => { delete dynHost.dataset.rgHealing; }, 250);
      }
    }
  }

  function renderUnifiedTimelineUI() {
    const host = document.getElementById('rg-preview-timeline');
    if (!host) return;
    ensureTransportBar();
    mountInlineToolbarTools();
    healStrippedInspectorIfNeeded();

    let ui = document.getElementById('rg-unified-timeline-ui');
    if (!ui) {
      ui = document.createElement('div');
      ui.id = 'rg-unified-timeline-ui';
      host.prepend(ui);
    }

    const activeTitle = document.getElementById('tpl-modal-title')?.textContent?.trim() || 'Scene 01';
    const rawScenes = (typeof window.projectScenes !== 'undefined' && Array.isArray(window.projectScenes) && window.projectScenes.length)
      ? window.projectScenes
      : [{ id: 'scene-1', title: activeTitle, duration: 5, thumb: window.topCustomizerState?.primaryUrl || '/portrait_cutout_clean.png' }];
    const activeIdx = window.activeStoryboardSceneIndex || 0;
    const totalDur = Math.max(7, rawScenes.reduce((s, sc) => s + (Number(sc.duration) || 5), 0));
    const hostW = ui.clientWidth || host.clientWidth || 720;
    const availLaneW = Math.max(400, hostW - 208);
    const PAD_L = 16;
    const lastSceneHasTr = Boolean(rawScenes.length && rawScenes[rawScenes.length - 1]?.transitionOut && rawScenes[rawScenes.length - 1].transitionOut !== 'none');
    const rightReserve = lastSceneHasTr ? 114 : 78;
    const fitSpan = Math.max(280, availLaneW - PAD_L - rightReserve);
    const pxPerSec = Math.max(40, Math.min(220, (fitSpan / totalDur) * (utlZoom / 100)));
    const contentEnd = Math.ceil(totalDur * pxPerSec) + PAD_L + rightReserve;
    const isScrollable = contentEnd > availLaneW + 4;
    const widthPx = isScrollable ? contentEnd : availLaneW;
    const innerWidthStyle = isScrollable ? `width:${widthPx}px` : 'width:100%';

    updateTransportTimecode(totalDur);

    // Ruler ticks (0:00.0, 0:01, 0:02.0 ... matching reference cadence)
    let ticks = '';
    const maxSec = Math.ceil(totalDur);
    for (let t = 0; t <= maxSec + 0.001; t += 0.2) {
      const tt = Math.round(t * 10) / 10;
      const major = Math.abs(tt - Math.round(tt)) < 0.01;
      const left = PAD_L + tt * pxPerSec;
      ticks += `<span class="rg-utl-tick${major ? ' is-major' : ''}" style="left:${left}px"></span>`;
      if (major) {
        const secInt = Math.round(tt);
        const isLast = secInt === maxSec;
        const lbl = (secInt % 2 === 0 || isLast) ? fmtRulerTime(secInt) : `${Math.floor(secInt / 60)}:${String(secInt % 60).padStart(2, '0')}`;
        const xform = isLast ? ' style="left:' + left + 'px;transform:translateX(-85%)"' : ' style="left:' + left + 'px"';
        ticks += `<span class="rg-utl-tick-lbl"${xform}>${lbl}</span>`;
      }
    }

    const escAttr = (v) => String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const icoTransitionBowtie = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.2 8 8l-5.5 3.8V4.2Zm11 0L8 8l5.5 3.8V4.2Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    const fmtTrTooltip = (sc) => {
      if (!sc || !sc.transitionOut || sc.transitionOut === 'none') return 'Add / edit transition';
      const label = sc.transitionName || sc.transitionOut;
      const dur = sc.transitionDuration ? ` · ${Number(sc.transitionDuration).toFixed(1)}s` : '';
      return `Transition: ${label}${dur}`;
    };

    // Footage clips (Row 1) — continuous filmstrip across scene + Cover badge + [+ End]
    let cursor = 0;
    let footageHtml = '';
    const hasMulti = rawScenes.length > 1;
    const isBlank = document.body.classList.contains('rg-blank-project-mode');
    const resolveLiveStageFrame = () => {
      const st = document.getElementById('tpl-modal-preview-stage');
      if (!st) return '';
      const imgs = [...st.querySelectorAll('img')].filter(im => (im.currentSrc || im.src) && im.naturalWidth >= 120);
      if (imgs.length) return imgs[imgs.length - 1].currentSrc || imgs[imgs.length - 1].src;
      return '';
    };
    const stageFrame = resolveLiveStageFrame();
    rawScenes.forEach((sc, i) => {
      const dur = Number(sc.duration) || 5;
      const gap = hasMulti ? 36 : 0;
      const left = PAD_L + cursor * pxPerSec;
      const w = Math.max(100, dur * pxPerSec - (i < rawScenes.length - 1 ? gap : 2));
      const isAct = i === activeIdx;
      const thumb = sc.thumb || window.topCustomizerState?.primaryUrl || '/portrait_cutout_clean.png';
      const altThumb = stageFrame || sc.sec || thumb;
      const hasTr = Boolean(sc.transitionOut && sc.transitionOut !== 'none');
      const trTip = escAttr(fmtTrTooltip(sc));
      const count = Math.max(3, Math.min(20, Math.round(w / 52)));
      const framesHtml = (!isBlank && thumb)
        ? `<div class="rg-utl-filmstrip" aria-hidden="true">${Array.from({ length: count }).map((_, fi) => `<img src="${escAttr(fi < 2 ? thumb : altThumb)}" alt="" />`).join('')}</div>`
        : '';
      footageHtml += `
        <div class="rg-utl-clip is-footage${isAct ? ' is-active' : ''}${utlShowFrames ? ' is-frames' : ''}" data-utl-scene="${i}" style="left:${left}px;width:${w}px">
          ${framesHtml}
          ${i === 0 ? '<span class="rg-utl-cover-badge">Cover</span>' : ''}
        </div>
      `;
      if (i < rawScenes.length - 1) {
        footageHtml += `<button type="button" class="rg-utl-trans${hasTr ? ' is-active' : ''}" data-utl-trans="${i}" data-trans-tooltip="${trTip}" style="left:${left + w + gap / 2}px" title="${trTip}" aria-label="${trTip}">
          ${icoTransitionBowtie}
        </button>`;
      }
      cursor += dur;
    });

    const rawClipEndX = PAD_L + cursor * pxPerSec;
    let footageEndX = Math.min(widthPx - 64, rawClipEndX + 8);
    if (lastSceneHasTr) {
      const lastIdx = rawScenes.length - 1;
      const lastTip = escAttr(fmtTrTooltip(rawScenes[lastIdx]));
      const trX = Math.min(widthPx - 90, rawClipEndX + 18);
      footageEndX = Math.min(widthPx - 64, trX + 20);
      footageHtml += `<button type="button" class="rg-utl-trans is-active is-trailing" data-utl-trans="${lastIdx}" data-trans-tooltip="${lastTip}" style="left:${trX}px" title="${lastTip}" aria-label="${lastTip}">
        ${icoTransitionBowtie}
      </button>`;
    }

    // Audio track: show REAL audio only; otherwise show clean empty state ("No audio yet" + Add audio)
    const audioName = document.getElementById('modal-audio-track-label')?.textContent?.trim();
    const audioEl = document.getElementById('modal-customizer-audio-player');
    const activeSc = rawScenes[activeIdx] || rawScenes[0];
    const sceneCues = Array.isArray(activeSc?.soundCues) ? activeSc.soundCues : [];
    const hasRealAudioEl = Boolean(audioEl && (audioEl.getAttribute('src') || '').trim().length > 0);
    const hasRealAudioLbl = Boolean(audioName && !/^(add audio|no audio|none)$/i.test(audioName) && !/Theme\.mp3$/i.test(audioName));
    const hasTimelineAudio = (Array.isArray(window.timelineClips?.audio) && window.timelineClips.audio.length > 0) || (Array.isArray(window.timelineClips?.music) && window.timelineClips.music.length > 0);
    const hasRealAudio = hasRealAudioEl || sceneCues.length > 0 || hasRealAudioLbl || hasTimelineAudio;
    const audioLabel = hasRealAudio
      ? (sceneCues[0]?.name || (hasRealAudioLbl ? audioName : (audioEl?.dataset?.trackName || 'Audio track')))
      : '';
    let waveBars = '';
    if (hasRealAudio) {
      for (let i = 0; i < 110; i++) {
        const h = 3 + Math.round(Math.abs(Math.sin(i * 0.43) * Math.cos(i * 0.17)) * 11);
        waveBars += `<span style="height:${h}px"></span>`;
      }
    }

    // Text track: show REAL text only; ignore auto-seeded template titles across all templates
    const rawTextClips = Array.isArray(activeSc?.textClips) && activeSc.textClips.length
      ? activeSc.textClips
      : (Array.isArray(window.timelineClips?.text) ? window.timelineClips.text : []);
    const tcs = window.topCustomizerState || {};
    const sceneMainText = typeof activeSc?.mainText === 'string' ? activeSc.mainText.trim() : '';
    const globalMainText = typeof tcs.mainText === 'string' ? tcs.mainText.trim() : '';
    const tplTitle = typeof tcs.currentTpl?.title === 'string' ? tcs.currentTpl.title.trim() : '';
    const autoSeededTitles = new Set([
      activeTitle,
      activeTitle.split('&')[0].trim(),
      activeSc?.title || '',
      String(activeSc?.title || '').split('&')[0].trim(),
      String(activeSc?.title || '').split(' ')[0].trim(),
      tplTitle,
      tplTitle.split('&')[0].trim(),
      tplTitle.split(' ')[0].trim(),
      '35MM FILM OVERLAY'
    ].filter(Boolean).map(s => s.toLowerCase()));
    const candidateText = sceneMainText || globalMainText;
    const isAutoSeededTitle = Boolean(
      candidateText &&
      !tcs._userEditedMainText &&
      tcs.hasTextBehind !== true &&
      autoSeededTitles.has(candidateText.toLowerCase())
    );
    const hasRealText = rawTextClips.length > 0 || (candidateText.length > 0 && !isAutoSeededTitle);
    const realTextLabel = hasRealText
      ? String(rawTextClips[0]?.text || rawTextClips[0]?.title || candidateText).trim()
      : '';

    // V2 Overlay track: show REAL user-added overlays only; otherwise show clean empty state
    const sceneLayers = Array.isArray(activeSc?.overlayLayers) ? activeSc.overlayLayers : [];
    const globalLayers = Array.isArray(window.topCustomizerState?.overlayLayers) ? window.topCustomizerState.overlayLayers : [];
    const mergedLayers = [...sceneLayers];
    globalLayers.forEach(gl => {
      if (gl && !mergedLayers.some(l => l.id === gl.id)) mergedLayers.push(gl);
    });

    const PLATE_PREVIEWS = {
      'lib-ridge': '/parallax_mountain_ridge_cutout.png',
      'lib-ledge': '/parallax_foreground_ledge_cutout.png',
      'lib-fg-cutout': '/parallax_hiker_cutout.png'
    };
    const icoOverlay = '<svg viewBox="0 0 16 16" class="rg-utl-ov-ico" aria-hidden="true"><rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1"/></svg>';
    let overlayClipsHtml = '';
    let overlayEndX = PAD_L + 10;
    const hasRealOverlay = mergedLayers.length > 0;
    if (hasRealOverlay) {
      const laneAvail = Math.max(160, totalDur * pxPerSec - 28);
      const chipGap = 8;
      const chipW = Math.max(128, Math.min(260, (laneAvail - chipGap * (mergedLayers.length - 1)) / mergedLayers.length));
      let ox = PAD_L;
      mergedLayers.forEach((lyr) => {
        const lName = String(lyr.name || 'Overlay layer').replace(/</g, '&lt;');
        const lId = escAttr(lyr.id || '');
        const lKey = escAttr(lyr.key || lyr.id || '');
        const lImg = lyr.src || PLATE_PREVIEWS[lyr.id] || '';
        const imgBgHtml = lImg ? `<img class="rg-utl-ov-bg" src="${escAttr(lImg)}" alt="" />` : '';
        overlayClipsHtml += `
          <div class="rg-utl-clip is-overlay is-user-layer${lImg ? ' has-ov-img' : ''}" data-utl-layer-id="${lId}" data-utl-layer-key="${lKey}" style="left:${ox}px;width:${chipW}px" title="${escAttr(lyr.name || 'Overlay layer')}">
            ${imgBgHtml}
            ${icoOverlay}
            <span class="rg-utl-ov-label">${lName}</span>
            <button type="button" class="rg-utl-ov-remove" data-utl-remove-layer="${lId}" aria-label="Remove ${escAttr(lyr.name || 'overlay')}" title="Remove overlay">&times;</button>
          </div>
        `;
        ox += chipW + chipGap;
      });
      overlayEndX = Math.min(widthPx - 28, ox + 2);
    }
    const audioW = Math.max(200, Math.round(totalDur * pxPerSec * 0.72));
    const audioEndX = Math.min(widthPx - 92, PAD_L + audioW + 10);
    const textW = Math.max(150, Math.min(280, Math.round(totalDur * pxPerSec * 0.235)));
    const textEndX = Math.min(widthPx - 92, PAD_L + textW + 12);

    const icoEye = '<button type="button" class="rg-utl-track-toggle" data-toggle="vis" title="Toggle track visibility" aria-label="Toggle visibility"><svg viewBox="0 0 24 24" class="rg-utl-track-ico"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></svg></button>';
    const icoLock = '<button type="button" class="rg-utl-track-toggle" data-toggle="lock" title="Lock / unlock track" aria-label="Toggle lock"><svg viewBox="0 0 24 24" class="rg-utl-track-ico"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button>';
    const icoPlus = '<svg viewBox="0 0 16 16" aria-hidden="true"><line x1="8" y1="3.2" x2="8" y2="12.8"/><line x1="3.2" y1="8" x2="12.8" y2="8"/></svg>';
    const icoNote = '<svg viewBox="0 0 16 16" class="rg-utl-note-ico" aria-hidden="true"><path d="M6.5 11.8V4.2l6-1.2v7.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4.8" cy="11.8" r="1.6" fill="currentColor"/><circle cx="10.8" cy="10.2" r="1.6" fill="currentColor"/></svg>';
    const icoCam = '<span class="rg-utl-track-type-ico" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2.2" y="5" width="11.5" height="10" rx="2"/><path d="m13.7 8.4 4.1-2.4v8l-4.1-2.4Z"/></svg></span>';
    const icoLayers = '<span class="rg-utl-track-type-ico" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="10 2.8 2.5 7 10 11.2 17.5 7 10 2.8"/><polyline points="2.5 10.8 10 15 17.5 10.8"/><polyline points="2.5 14 10 18.2 17.5 14"/></svg></span>';
    const icoTextType = '<span class="rg-utl-track-type-ico" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4.5 5h11M10 5v11M7.5 16h5"/></svg></span>';
    const icoWaveType = '<span class="rg-utl-track-type-ico" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.5 10v0M6.8 6.5v7M10 4v12M13.2 6.8v6.4M16.5 9.2v1.6"/></svg></span>';
    const icoSound = utlSoundMuted
      ? '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3.8 5 6.8H2.6v4.4H5l3.5 3V3.8Z"/><path d="m12 6.8 3.5 4.4M15.5 6.8 12 11.2"/></svg>'
      : '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3.8 5 6.8H2.6v4.4H5l3.5 3V3.8Z"/><path d="M11.6 6.7a3.2 3.2 0 0 1 0 4.6M13.8 4.8a6 6 0 0 1 0 8.4"/></svg>';

    ui.innerHTML = `
      <div class="rg-utl-body">
        <div class="rg-utl-headers">
          <div class="rg-utl-ruler-spacer"></div>
          <div class="rg-utl-track-hdr is-footage" data-track-key="V1">${icoCam}<span class="rg-utl-track-slot"><button type="button" class="rg-utl-sound-pill${utlSoundMuted ? ' is-muted' : ''}" data-utl-sound-toggle aria-pressed="${!utlSoundMuted}">${icoSound}<span>${utlSoundMuted ? 'Sound OFF' : 'Sound ON'}</span></button></span>${icoEye}${icoLock}</div>
          <div class="rg-utl-track-hdr is-overlay" data-track-key="V2">${icoLayers}<span class="rg-utl-track-slot"></span>${icoEye}${icoLock}</div>
          <div class="rg-utl-track-hdr is-text" data-track-key="T1">${icoTextType}<span class="rg-utl-track-slot"></span>${icoEye}${icoLock}</div>
          <div class="rg-utl-track-hdr is-audio" data-track-key="A1">${icoWaveType}<span class="rg-utl-track-slot"></span>${icoEye}${icoLock}</div>
        </div>
        <div class="rg-utl-lanes-scroll${isScrollable ? ' is-scrollable' : ''}">
          <div class="rg-utl-lanes-inner" style="${innerWidthStyle}">
            <div class="rg-utl-ruler" id="rg-utl-ruler">${ticks}</div>
            <div class="rg-utl-lane is-footage" data-lane-key="V1">
              ${footageHtml}
              <button type="button" class="rg-utl-add-btn is-end" data-utl-track-add="V1" style="left:${footageEndX}px" title="Append a scene at the end" aria-label="Add scene at end">${icoPlus}<span>End</span></button>
            </div>
            <div class="rg-utl-lane is-overlay" data-lane-key="V2">
              ${hasRealOverlay
                ? `${overlayClipsHtml}<button type="button" class="rg-utl-add-btn" data-utl-track-add="V2" style="left:${overlayEndX}px" title="Add layer or overlay" aria-label="Add to Overlay track">${icoPlus}</button>`
                : `<div class="rg-utl-empty-state" style="padding-left:${PAD_L}px"><span>No overlay yet</span><button type="button" class="rg-utl-add-btn is-pill is-inline" data-utl-track-add="V2" title="Add overlay layer" aria-label="Add overlay">${icoPlus}<span>Add overlay</span></button></div>`}
            </div>
            <div class="rg-utl-lane is-text" data-lane-key="T1">
              ${hasRealText
                ? `<div class="rg-utl-clip is-text" data-utl-text-clip style="left:${PAD_L}px;width:${textW}px"><span class="rg-utl-text-glyph" aria-hidden="true">T</span><span class="rg-utl-text-label">${realTextLabel.replace(/</g, '&lt;')}</span></div><button type="button" class="rg-utl-add-btn is-pill" data-utl-track-add="T1" style="left:${textEndX}px" title="Add or edit text" aria-label="Add text">${icoPlus}<span>Add text</span></button>`
                : `<div class="rg-utl-empty-state" style="padding-left:${PAD_L}px"><span>No text yet</span><button type="button" class="rg-utl-add-btn is-pill is-inline" data-utl-track-add="T1" title="Add text" aria-label="Add text">${icoPlus}<span>Add text</span></button></div>`}
            </div>
            <div class="rg-utl-lane is-audio" data-lane-key="A1">
              ${hasRealAudio
                ? `<div class="rg-utl-clip is-audio" style="left:${PAD_L}px;width:${audioW}px"><span class="rg-utl-audio-lbl">${icoNote}<span>${audioLabel.replace(/</g, '&lt;')}</span></span><div class="rg-utl-wave">${waveBars}</div></div><button type="button" class="rg-utl-add-btn is-pill" data-utl-track-add="A1" style="left:${audioEndX}px" title="Add audio or sound effect" aria-label="Add audio">${icoPlus}<span>Add audio</span></button>`
                : `<div class="rg-utl-empty-state" style="padding-left:${PAD_L}px"><span>No audio yet</span><button type="button" class="rg-utl-add-btn is-pill is-inline" data-utl-track-add="A1" title="Add audio or sound effect" aria-label="Add audio">${icoPlus}<span>Add audio</span></button></div>`}
            </div>
            <div class="rg-utl-playhead" id="rg-utl-playhead" style="left:${PAD_L + utlPlayhead * pxPerSec}px"></div>
          </div>
        </div>
      </div>
    `;

    bindPlaybackIconObserver();
    syncTransportPlayIcon();

    ui.querySelector('[data-utl-sound-toggle]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      utlSoundMuted = !utlSoundMuted;
      const aud = document.getElementById('modal-customizer-audio-player');
      if (aud) aud.muted = utlSoundMuted;
      document.querySelectorAll('#tpl-modal-preview-stage video, #tpl-modal-preview-stage audio').forEach(m => { m.muted = utlSoundMuted; });
      const btn = e.currentTarget;
      btn.classList.toggle('is-muted', utlSoundMuted);
      btn.setAttribute('aria-pressed', String(!utlSoundMuted));
      const lbl = btn.querySelector('span');
      if (lbl) lbl.textContent = utlSoundMuted ? 'Sound OFF' : 'Sound ON';
      renderUnifiedTimelineUI();
    });

    ui.querySelector('[data-utl-text-clip]')?.addEventListener('click', () => {
      window.RegaarderSetInspectorCollapsed?.(false, true);
      document.querySelector('#modal-top-template-customizer [data-tab="content"], #modal-top-template-customizer [data-pane-tab="content"]')?.click?.();
    });

    ui.querySelectorAll('.rg-utl-add-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.dataset.utlTrackAdd;
        if (key === 'T1') {
          window.RegaarderSetInspectorCollapsed?.(false, true);
          document.querySelector('#modal-top-template-customizer [data-tab="content"], #modal-top-template-customizer [data-pane-tab="content"]')?.click?.();
          return;
        }
        if (key === 'V1') {
          openStudioLibraryOnTab('templates', activeIdx, btn);
          return;
        }
        if (key === 'A1') {
          openStudioLibraryOnTab('sfx', activeIdx, btn);
          return;
        }
        openTrackAddMenu(btn, key);
      });
    });
    ui.querySelectorAll('.rg-utl-track-more').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (btn.dataset.trackMenu === 'V1') {
          openV1ViewMenu(btn);
        } else {
          openTrackAddMenu(btn, btn.dataset.trackMenu);
        }
      });
    });

    ui.querySelectorAll('.rg-utl-track-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('is-off');
        const hdr = btn.closest('.rg-utl-track-hdr');
        if (hdr && btn.dataset.toggle === 'vis') {
          const isHidden = btn.classList.contains('is-off');
          hdr.classList.toggle('is-hidden', isHidden);
          const tk = hdr.dataset.trackKey;
          if (tk) ui.querySelector(`.rg-utl-lane[data-lane-key="${tk}"]`)?.classList.toggle('is-lane-hidden', isHidden);
        }
      });
    });

    // Scrub playhead smoothly on ruler click/drag
    const ruler = ui.querySelector('#rg-utl-ruler');
    const scrubTo = (clientX) => {
      if (!ruler) return;
      const r = ruler.getBoundingClientRect();
      utlPlayhead = Math.max(0, Math.min(totalDur, (clientX - r.left - PAD_L) / pxPerSec));
      const ph = ui.querySelector('#rg-utl-playhead');
      if (ph) ph.style.left = `${PAD_L + utlPlayhead * pxPerSec}px`;
      updateTransportTimecode(totalDur);
      if (window.topCustomizerState) window.topCustomizerState.currentTime = utlPlayhead;
      window.renderCustomizerFrameAtTime?.(utlPlayhead);
    };
    ruler?.addEventListener('pointerdown', (e) => {
      scrubTo(e.clientX);
      const onMove = (ev) => scrubTo(ev.clientX);
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    ui.querySelectorAll('[data-utl-scene]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.utlScene);
        if (typeof window.switchModalStoryboardScene === 'function') {
          window.switchModalStoryboardScene(idx);
        }
        renderUnifiedTimelineUI();
      });
    });
    ui.querySelectorAll('[data-utl-trans]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.utlTrans);
        window.modalOpenSceneTransitionPicker?.(idx, btn);
      });
    });
    ui.querySelectorAll('[data-utl-remove-layer]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const lid = btn.dataset.utlRemoveLayer;
        if (!lid) return;
        const sc = Array.isArray(window.projectScenes) ? (window.projectScenes[activeIdx] || window.projectScenes[0]) : null;
        if (sc && Array.isArray(sc.overlayLayers)) {
          sc.overlayLayers = sc.overlayLayers.filter(l => String(l.id) !== lid);
        }
        if (window.topCustomizerState && Array.isArray(window.topCustomizerState.overlayLayers)) {
          window.topCustomizerState.overlayLayers = window.topCustomizerState.overlayLayers.filter(l => String(l.id) !== lid);
        }
        syncStageOverlays();
        renderUnifiedTimelineUI();
        scheduleAutoSave();
      });
    });
    ui.querySelectorAll('.rg-utl-clip.is-overlay.is-user-layer').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest?.('.rg-utl-ov-remove')) return;
        const lid = el.dataset.utlLayerId;
        const stageEl = document.querySelector(`#tpl-modal-preview-stage .rg-stage-user-overlay[data-overlay-id="${lid}"]`);
        if (stageEl) {
          stageEl.classList.remove('is-ping');
          void stageEl.offsetWidth;
          stageEl.classList.add('is-ping');
        }
      });
    });
    // Allow tapping ANY timeline clip (Footage, Overlay, Audio) to move the active purple selection highlight
    ui.querySelectorAll('.rg-utl-clip').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest?.('.rg-utl-ov-remove, .rg-utl-trans')) return;
        ui.querySelectorAll('.rg-utl-clip.is-active').forEach(other => other.classList.remove('is-active'));
        el.classList.add('is-active');
      });
    });
    syncStageOverlays();
  }

  function syncStageOverlays() {
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (!stage) return;
    const activeIdx = window.activeStoryboardSceneIndex || 0;
    const scenes = Array.isArray(window.projectScenes) ? window.projectScenes : [];
    const activeSc = scenes[activeIdx] || scenes[0];
    const layers = [
      ...(Array.isArray(activeSc?.overlayLayers) ? activeSc.overlayLayers : []),
      ...(Array.isArray(window.topCustomizerState?.overlayLayers) ? window.topCustomizerState.overlayLayers : [])
    ];
    const seen = new Set();
    const unique = [];
    for (const l of layers) {
      if (!l || !l.id || seen.has(l.id)) continue;
      seen.add(l.id);
      unique.push(l);
    }
    const PLATE_SRCS = {
      'lib-ridge': '/parallax_mountain_ridge_cutout.png',
      'lib-ledge': '/parallax_foreground_ledge_cutout.png'
    };
    const renderableIds = new Set();
    for (const l of unique) {
      if (l.kind === 'fx' || l.id === 'lib-birds' || l.id === 'lib-fg-cutout') continue;
      renderableIds.add(l.id);
      let el = stage.querySelector(`.rg-stage-user-overlay[data-overlay-id="${l.id}"]`);
      if (!el) {
        if (l.id === 'lib-text') {
          el = document.createElement('div');
          el.className = 'rg-stage-user-overlay is-text';
          el.setAttribute('contenteditable', 'true');
          el.textContent = 'HEADLINE';
          el.addEventListener('click', (ev) => ev.stopPropagation());
        } else if (l.id === 'lib-dust') {
          el = document.createElement('div');
          el.className = 'rg-stage-user-overlay is-dust';
          el.setAttribute('aria-hidden', 'true');
          let dots = '';
          for (let d = 0; d < 22; d++) {
            const lx = (d * 37 + 9) % 96;
            const ty = (d * 53 + 11) % 90;
            const sz = 2 + (d % 3);
            const dur = 6 + (d % 5) * 1.4;
            const del = -((d * 0.9) % 5);
            dots += `<span style="left:${lx}%;top:${ty}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${del}s"></span>`;
          }
          el.innerHTML = dots;
        } else if (l.src || PLATE_SRCS[l.id]) {
          el = document.createElement('img');
          el.className = `rg-stage-user-overlay is-plate is-${l.id}`;
          el.src = l.src || PLATE_SRCS[l.id];
          el.alt = l.name || 'Overlay layer';
        }
        if (el) {
          el.dataset.overlayId = l.id;
          stage.appendChild(el);
        }
      }
    }
    stage.querySelectorAll('.rg-stage-user-overlay').forEach(node => {
      if (!renderableIds.has(node.dataset.overlayId)) node.remove();
    });
  }

  function syncStoryboardModeButtons(isTimeline) {
    const sbBtn = document.getElementById('rg-storyboard-toggle');
    const tlBtn = document.getElementById('rg-preview-open-timeline');
    const sbContainer = document.getElementById('tpl-modal-storyboard-container');
    if (sbBtn) sbBtn.setAttribute('aria-pressed', String(!isTimeline));
    if (tlBtn) tlBtn.setAttribute('aria-pressed', String(!!isTimeline));
    if (sbContainer) sbContainer.classList.toggle('is-timeline-view', !!isTimeline);
    if (isTimeline) renderUnifiedTimelineUI();
  }

  function upgradeStoryboardSwitch() {
    const sbBtn = document.getElementById('rg-storyboard-toggle');
    const tlBtn = document.getElementById('rg-preview-open-timeline');
    if (!sbBtn || !tlBtn) return;
    const parent = sbBtn.parentElement;
    if (!parent || parent.dataset.rgSwitchUpgraded) return;
    parent.dataset.rgSwitchUpgraded = 'true';

    const sw = document.createElement('div');
    sw.className = 'rg-sb-mode-switch';
    sw.id = 'rg-sb-mode-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'Bottom workspace view');
    parent.insertBefore(sw, sbBtn);
    sw.appendChild(tlBtn);
    sw.appendChild(sbBtn);

    if (!tlBtn.querySelector('svg')) {
      tlBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="7" y1="12" x2="19" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/></svg> Timeline`;
    }
    sbBtn.addEventListener('click', (e) => {
      if (document.getElementById('tpl-modal-storyboard-container')?.classList.contains('is-timeline-view')) {
        e.stopImmediatePropagation();
        window.setPreviewTimelineVisible?.(false);
        syncStoryboardModeButtons(false);
      }
    }, true);
    tlBtn.addEventListener('click', () => {
      // Inline onclick runs before this listener, so always auto-hide sidebar when Timeline opens
      syncStoryboardModeButtons(true);
      window.RegaarderSetInspectorCollapsed?.(true, false);
      requestAnimationFrame(() => renderUnifiedTimelineUI());
      setTimeout(() => {
        syncStoryboardModeButtons(true);
        renderUnifiedTimelineUI();
      }, 60);
    });
    // Keep timeline width locked to container whenever sidebar toggles or viewport resizes
    if (typeof ResizeObserver !== 'undefined') {
      const host = document.getElementById('rg-preview-timeline');
      if (host && !host.__rgUtlRo) {
        let lastW = 0;
        const ro = new ResizeObserver((entries) => {
          const w = Math.round(entries[0]?.contentRect?.width || 0);
          if (w > 100 && Math.abs(w - lastW) > 6) {
            lastW = w;
            if (document.getElementById('tpl-modal-storyboard-container')?.classList.contains('is-timeline-view')) {
              requestAnimationFrame(() => renderUnifiedTimelineUI());
            }
          }
        });
        ro.observe(host);
        host.__rgUtlRo = ro;
      }
    }
    const initIsTl = Boolean(
      document.getElementById('tpl-modal-storyboard-container')?.classList.contains('is-timeline-view') ||
      (document.getElementById('rg-preview-timeline') && !document.getElementById('rg-preview-timeline').hidden)
    );
    syncStoryboardModeButtons(initIsTl);
  }

  // Clean recovery when toggling fullscreen/focus or resizing so preview canvas never jams top-left (Image 6)
  function resetPreviewCanvasLayout() {
    const box = document.getElementById('tpl-modal-preview-canvas-box');
    if (box) {
      box.style.left = '';
      box.style.top = '';
      box.style.right = '';
      box.style.bottom = '';
      box.style.transform = '';
      box.style.marginLeft = 'auto';
      box.style.marginRight = 'auto';
    }
    const sb = document.getElementById('tpl-modal-storyboard-container');
    if (sb?.classList.contains('is-timeline-view')) {
      requestAnimationFrame(() => renderUnifiedTimelineUI());
    }
    setTimeout(healStrippedInspectorIfNeeded, 80);
  }
  document.addEventListener('fullscreenchange', resetPreviewCanvasLayout);
  window.addEventListener('resize', resetPreviewCanvasLayout);
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('#btn-tpl-hud-expand, #rg-utl-tr-expand')) {
      setTimeout(resetPreviewCanvasLayout, 60);
      setTimeout(resetPreviewCanvasLayout, 220);
    }
  }, true);

  // --- 4. HOMEPAGE RECENT CARDS (Image 6 — tiny SVG 3-dots!) ---

  function closeRecentProjectMenu() {
    document.querySelectorAll('.rg-recent-menu').forEach(m => m.remove());
  }

  function openRecentProjectMenu(anchor, proj, btnCard) {
    closeRecentProjectMenu();
    const menu = document.createElement('div');
    menu.className = 'rg-recent-menu';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <button type="button" data-act="open">Open project</button>
      <button type="button" data-act="rename">Rename</button>
      <button type="button" data-act="duplicate">Duplicate</button>
      <div class="rg-recent-menu-sep"></div>
      <button type="button" data-act="invite">Invite / Share</button>
      <button type="button" data-act="export">Export</button>
      <div class="rg-recent-menu-sep"></div>
      <button type="button" data-act="delete" class="is-danger">Delete</button>
    `;
    const r = anchor.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(window.innerWidth - 180, r.right - 168))}px`;
    menu.style.top = `${Math.min(window.innerHeight - 230, r.bottom + 6)}px`;
    document.body.appendChild(menu);

    menu.querySelector('[data-act="open"]')?.addEventListener('click', () => {
      closeRecentProjectMenu();
      btnCard?.click();
    });
    menu.querySelector('[data-act="rename"]')?.addEventListener('click', () => {
      closeRecentProjectMenu();
      const curName = proj?.projectName || btnCard?.querySelector('strong')?.textContent || 'Untitled project';
      const next = window.prompt('Rename project:', curName);
      if (next && next.trim() && proj) {
        proj.projectName = next.trim();
        const st = btnCard?.querySelector('strong');
        if (st) st.textContent = next.trim();
        try { window.saveProjectToLibrary?.(proj); } catch (_) {}
      }
    });
    menu.querySelector('[data-act="duplicate"]')?.addEventListener('click', () => {
      closeRecentProjectMenu();
      if (proj && typeof window.duplicateProjectInLibrary === 'function') {
        window.duplicateProjectInLibrary(proj.id);
      } else {
        window.showTextTimingAlert?.('Project duplicated!', 'success');
      }
    });
    menu.querySelector('[data-act="invite"]')?.addEventListener('click', () => {
      closeRecentProjectMenu();
      if (typeof window.openGlobalShareModal === 'function') {
        window.openGlobalShareModal(proj?.projectName || 'Project');
      } else {
        document.getElementById('btn-share-project')?.click();
      }
    });
    menu.querySelector('[data-act="export"]')?.addEventListener('click', () => {
      closeRecentProjectMenu();
      btnCard?.click();
      setTimeout(() => {
        document.querySelector('.rg-top-mode-pill[data-mode="export"], #btn-export-video')?.click();
      }, 150);
    });
    menu.querySelector('[data-act="delete"]')?.addEventListener('click', () => {
      closeRecentProjectMenu();
      if (proj && typeof window.deleteProjectFromLibrary === 'function') {
        window.deleteProjectFromLibrary(proj.id);
      } else {
        btnCard?.remove();
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.rg-recent-menu') && !e.target.closest?.('.rg-recent-more')) {
      closeRecentProjectMenu();
    }
  });

  function buildNewProjectCard() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rg-recent-card rg-home-new-card';
    btn.setAttribute('aria-label', 'New Project — Start from scratch');
    btn.innerHTML = `
      <div class="rg-recent-thumb-wrap rg-nc-stage" aria-hidden="true">
        <svg class="rg-nc-grid-svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="rgNcGlow" cx="50%" cy="46%" r="58%">
              <stop offset="0%" stop-color="rgba(139,92,246,0.16)"/>
              <stop offset="65%" stop-color="rgba(22,20,34,0.0)"/>
            </radialGradient>
            <linearGradient id="rgNcFloorFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
              <stop offset="100%" stop-color="rgba(255,255,255,0.13)"/>
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#rgNcGlow)"/>
          <g stroke="url(#rgNcFloorFade)" stroke-width="0.8" fill="none">
            <line x1="160" y1="86" x2="-40" y2="180"/>
            <line x1="160" y1="86" x2="25" y2="180"/>
            <line x1="160" y1="86" x2="85" y2="180"/>
            <line x1="160" y1="86" x2="132" y2="180"/>
            <line x1="160" y1="86" x2="188" y2="180"/>
            <line x1="160" y1="86" x2="235" y2="180"/>
            <line x1="160" y1="86" x2="295" y2="180"/>
            <line x1="160" y1="86" x2="360" y2="180"/>
            <line x1="20" y1="112" x2="300" y2="112" opacity="0.22"/>
            <line x1="0" y1="130" x2="320" y2="130" opacity="0.34"/>
            <line x1="0" y1="152" x2="320" y2="152" opacity="0.48"/>
          </g>
        </svg>
        <svg class="rg-nc-plus-ico" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M14 5v18M5 14h18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="rg-recent-meta">
        <div class="rg-recent-title-row">
          <strong class="rg-nc-title"><span class="rg-nc-plus-txt">+</span>New Project</strong>
        </div>
        <small>Start from scratch</small>
      </div>
    `;
    btn.addEventListener('click', () => {
      if (typeof window.RegaarderUnifiedEditor?.openBlankProject === 'function') {
        window.RegaarderUnifiedEditor.openBlankProject();
      } else {
        window.RegaarderBlankComposition?.open?.();
      }
    });
    return btn;
  }

  function decorateRecentProjectCards() {
    const grid = document.getElementById('rg-home-recent-cards');
    if (!grid) return;
    const section = document.getElementById('rg-home-recents');
    const isExpanded = section?.dataset?.expanded === '1';
    if (!grid.querySelector('.rg-home-new-card')) {
      grid.prepend(buildNewProjectCard());
    }
    const cards = [...grid.querySelectorAll(':scope > button:not(.rg-home-new-card)')];
    const allProjects = (typeof window.getAllProjects === 'function' ? window.getAllProjects() : [])
      .slice()
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    const projects = isExpanded ? allProjects : allProjects.slice(0, 3);

    cards.forEach((btn, idx) => {
      if (btn.classList.contains('rg-recent-card')) return;
      const proj = projects[idx];
      const name = proj?.projectName || btn.querySelector('strong')?.textContent || `Project ${idx + 1}`;
      const clips = Array.isArray(proj?.image) ? [...proj.image] : [];
      clips.sort((a, b) => (a.start || 0) - (b.start || 0) || (b.zIndex || 0) - (a.zIndex || 0));
      const previews = [...new Set([
        proj?.thumb, proj?.thumbnail,
        ...(Array.isArray(proj?.scenes) ? proj.scenes.map(scene => scene.thumb) : []),
        ...clips.map(clip => clip.file?.url || clip.url)
      ].filter(url => typeof url === 'string' && url && !url.startsWith('blob:')))];
      const seconds = Number(proj?.duration);
      const dur = seconds > 0 ? formatDuration(seconds) : '';
      const rel = formatRelativeTime(proj?.savedAt);

      btn.classList.add('rg-recent-card');
      btn.innerHTML = `
        <div class="rg-recent-thumb-wrap">
          <span class="rg-recent-thumb-placeholder">No preview yet</span>
          <span class="rg-recent-play-hint">Open project</span>
          ${dur ? `<span class="rg-recent-dur">${dur}</span>` : ''}
          <span class="rg-recent-more" role="button" tabindex="0" title="Project options" aria-label="Project options">
            <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.5" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/></svg>
          </span>
        </div>
        <div class="rg-recent-meta">
          <div class="rg-recent-title-row">
            <strong>${name.replace(/</g, '&lt;')}</strong>
            <span class="rg-recent-rename-btn" role="button" tabindex="0" title="Rename project" aria-label="Rename project">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.6 2.1a1.5 1.5 0 0 1 2.1 2.1L5.2 12.7l-3 .8.8-3 8.6-8.4z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>
            </span>
          </div>
          <small>${rel}</small>
        </div>
      `;
      if (previews.length) {
        const placeholder = btn.querySelector('.rg-recent-thumb-placeholder');
        const image = document.createElement('img');
        image.className = 'rg-recent-thumb';
        image.alt = '';
        image.loading = 'lazy';
        image.addEventListener('error', () => {
          const next = previews.shift();
          if (next) image.src = next;
          else image.replaceWith(placeholder);
        });
        image.src = previews.shift();
        placeholder.replaceWith(image);
      }
      const renameBtn = btn.querySelector('.rg-recent-rename-btn');
      renameBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const titleRow = btn.querySelector('.rg-recent-title-row');
        const strong = titleRow?.querySelector('strong');
        if (!titleRow || !strong || titleRow.querySelector('input')) return;
        const curName = proj?.projectName || strong.textContent || 'Untitled project';
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'rg-recent-rename-input';
        input.value = curName;
        strong.style.display = 'none';
        renameBtn.style.display = 'none';
        titleRow.insertBefore(input, strong);
        input.focus();
        input.select();
        const finish = (save) => {
          const val = input.value.trim();
          input.remove();
          strong.style.display = '';
          renameBtn.style.display = '';
          if (save && val && val !== curName) {
            strong.textContent = val;
            if (proj) {
              proj.projectName = val;
              try { window.saveProjectToLibrary?.(proj); } catch (_) {}
            }
          }
        };
        input.addEventListener('click', (ev) => ev.stopPropagation());
        input.addEventListener('keydown', (ev) => {
          ev.stopPropagation();
          if (ev.key === 'Enter') finish(true);
          else if (ev.key === 'Escape') finish(false);
        });
        input.addEventListener('blur', () => finish(true));
      });
      const moreBtn = btn.querySelector('.rg-recent-more');
      moreBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openRecentProjectMenu(moreBtn, proj, btn);
      });
    });

    const seeAll = document.querySelector('#rg-home-recents header button');
    const controls = document.querySelector('#home-templates-discovery .rm-library-controls');
    if (controls && !document.getElementById('rg-template-density')) {
      const density = document.createElement('details');
      density.id = 'rg-template-density';
      density.className = 'rm-filter-menu';
      density.dataset.columns = '3';
      density.innerHTML = '<summary><span>3 per row</span><svg viewBox="0 0 24 24" aria-hidden="true" style="width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.5;display:inline-block;flex-shrink:0;"><path stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg></summary><fieldset><legend>Templates per row</legend></fieldset>';
      const options = density.querySelector('fieldset');
      for (let columns = 3; columns <= 6; columns++) {
        const label = document.createElement('label');
        const option = document.createElement('input');
        option.type = 'radio';
        option.name = 'rg-template-columns';
        option.value = String(columns);
        option.checked = columns === 3;
        label.append(option, `${columns} per row`);
        options.append(label);
      }
      density.addEventListener('change', event => {
        density.dataset.columns = event.target.value;
        density.querySelector('summary span').textContent = `${event.target.value} per row`;
        density.open = false;
        density.querySelector('summary').focus();
      });
      const rightControls = controls.querySelector(':scope > div:last-child');
      (rightControls || controls).append(density);
    }
    if (seeAll) {
      const hasMore = allProjects.length > 3;
      seeAll.hidden = !hasMore;
      seeAll.style.display = hasMore ? '' : 'none';
      seeAll.textContent = (hasMore && isExpanded) ? 'Show less' : 'See all projects →';
    }
    const tplHeading = document.querySelector('#rg-home-recents + h2');
    if (tplHeading && !tplHeading.querySelector('.rg-home-see-all')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rg-home-see-all';
      btn.textContent = 'See all templates →';
      btn.addEventListener('click', () => {
        document.getElementById('rm-library-tab-all')?.click();
        document.getElementById('home-templates-grid')?.scrollIntoView({ behavior: 'smooth' });
      });
      tplHeading.appendChild(btn);
    }
  }

  function ensureHomepageCopy() {
    const h1 = document.querySelector('#home-templates-discovery .rg-home-start h1');
    if (h1) h1.innerHTML = 'Create <span>cinematic cutouts</span>';
    const sub = document.querySelector('#home-templates-discovery .rg-home-subtitle');
    if (sub) sub.textContent = '3D parallax simplified.';
    const inp = document.getElementById('home-template-search-input');
    if (inp) inp.placeholder = 'Search templates, scenes, motion or ideas...';
  }

  function retireStudioEditorRedirects() {
    if (typeof window.switchStudioView !== 'function' || window.switchStudioView.__rgRetired) return;
    const orig = window.switchStudioView;
    const wrapped = function (view, ...args) {
      if (view === 'editor') {
        openUnifiedBlankProject();
        return;
      }
      return orig.call(this, view, ...args);
    };
    wrapped.__rgRetired = true;
    wrapped.__legacy = orig;
    window.switchStudioView = wrapped;
  }

  function init() {
    ensureHomepageCopy();
    ensureStickySearchBar();
    mountHomepageSidebarNav();
    retireStudioEditorRedirects();
    ensureBlankEditorUI();
    window.ensureCustomHudSpeedMenu?.();
    interceptBlankComposition();
    upgradeStoryboardSwitch();
    decorateRecentProjectCards();
    const rec = document.getElementById('rg-home-recent-cards');
    if (rec) new MutationObserver(() => decorateRecentProjectCards()).observe(rec, { childList: true });
    document.addEventListener('click', (e) => {
      if (e.target.closest?.('.home-template-card, .template-card, [data-template-id]')) {
        document.body.classList.remove('rg-blank-project-mode');
      }
    }, true);
    // Auto-save when users edit inputs/controls inside the Studio modal
    document.getElementById('modal-top-template-customizer')?.addEventListener('change', (e) => {
      if (e.target.closest?.('input, select, textarea')) scheduleAutoSave();
    }, true);
    // First-time direct visitors land on Templates without slow scrolling; returning users land on Home.
    if (!hasUsedStudio() && !document.body.classList.contains('rg-has-landing')) {
      requestAnimationFrame(() => goToTemplates(true));
    }
    setTimeout(() => { interceptBlankComposition(); retireStudioEditorRedirects(); healStrippedInspectorIfNeeded(); window.ensureCustomHudSpeedMenu?.(); ensureStickySearchBar(); }, 600);
    setTimeout(decorateRecentProjectCards, 400);
  }

  window.RegaarderUnifiedEditor = {
    openBlankProject: openUnifiedBlankProject,
    renderUnifiedTimelineUI,
    syncStageOverlays,
    scheduleAutoSave,
    decorateRecentProjectCards,
    upgradeStoryboardSwitch,
    hasUsedStudio,
    goToTemplates,
    setHomeNavActive,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

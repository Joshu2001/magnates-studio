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
        nav.querySelectorAll('.rg-home-nav-item').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const target = btn.dataset.homeNav;
        if (target === 'home') {
          document.getElementById('home-templates-discovery')?.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'projects') {
          document.getElementById('rg-home-recents')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (target === 'templates') {
          document.getElementById('home-templates-grid')?.scrollIntoView({ behavior: 'smooth' });
        } else if (target === 'assets') {
          if (typeof window.RegaarderAssetWorkbench?.open === 'function') {
            window.RegaarderAssetWorkbench.open();
          } else {
            openUnifiedBlankProject();
          }
        } else if (target === 'settings') {
          window.openRegaarderSettingsModal?.();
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
            <svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>
            <span>Content</span>
          </div>
          <div class="rg-blank-insp-body">
            <div class="rg-blank-insp-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" style="width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.6;"><rect x="3" y="5" width="18" height="14" rx="2"/><polygon points="10 9 15 12 10 15 10 9"/></svg>
            </div>
            <h3>Nothing selected</h3>
            <p>Select an element on the canvas or import media to get started.</p>
            <button type="button" class="rg-blank-insp-btn is-primary" id="rg-blank-btn-import">
              <svg viewBox="0 0 24 24" style="width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
              <span>Import media</span>
            </button>
            <button type="button" class="rg-blank-insp-btn is-secondary" id="rg-blank-btn-text">
              <span style="font-weight:700;">T</span>
              <span>Add text</span>
            </button>
          </div>
        `;
        insp.querySelector('#rg-blank-btn-import')?.addEventListener('click', () => {
          document.getElementById('rg-blank-canvas-empty')?.click();
        });
        insp.querySelector('#rg-blank-btn-text')?.addEventListener('click', () => {
          document.body.classList.remove('rg-blank-project-mode');
          document.querySelector('[data-rail-tab="text"], .rg-rail-btn[title*="Text"]')?.click();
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
      <div class="rg-blank-sb-card">
        <div class="rg-blank-sb-thumb"></div>
        <div class="rg-blank-sb-meta"><strong>Scene 01</strong><small>5.0s</small></div>
      </div>
      <button type="button" id="rg-blank-add-scene" style="height:46px;padding:0 16px;border-radius:9px;background:#171620;border:1px solid #262332;color:#C9C3D6;font-size:12px;font-weight:500;cursor:pointer;">+ Add scene</button>
    `;
    row.querySelector('#rg-blank-add-scene')?.addEventListener('click', () => {
      document.getElementById('rg-blank-canvas-empty')?.click();
    });
  }

  function openUnifiedBlankProject() {
    const modal = document.getElementById('modal-top-template-customizer');
    if (modal) modal.style.display = 'flex';
    document.body.classList.add('rg-blank-project-mode');
    // Wait a tick if shell is mounting
    setTimeout(() => {
      ensureBlankEditorUI();
      const titleEl = document.getElementById('tpl-modal-title');
      if (titleEl) titleEl.textContent = 'Untitled project';
      const tbTitle = document.querySelector('#modal-top-template-customizer .rg-scene-title');
      if (tbTitle) tbTitle.textContent = 'Untitled project';
      renderBlankStoryboardRow();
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

  function renderUnifiedTimelineUI() {
    const host = document.getElementById('rg-preview-timeline');
    if (!host) return;
    let ui = document.getElementById('rg-unified-timeline-ui');
    if (!ui) {
      ui = document.createElement('div');
      ui.id = 'rg-unified-timeline-ui';
      host.prepend(ui);
    }

    const rawScenes = (typeof window.projectScenes !== 'undefined' && Array.isArray(window.projectScenes) && window.projectScenes.length)
      ? window.projectScenes
      : [{ id: 'scene-1', title: document.getElementById('tpl-modal-title')?.textContent?.trim() || 'Scene 01', duration: 5, thumb: window.topCustomizerState?.primaryUrl || '/portrait_cutout_clean.png' }];
    const activeIdx = window.activeStoryboardSceneIndex || 0;
    const totalDur = Math.max(7, rawScenes.reduce((s, sc) => s + (Number(sc.duration) || 5), 0));
    const pxPerSec = Math.max(60, Math.min(200, utlZoom));
    const PAD_L = 20;
    const widthPx = Math.max(680, Math.ceil(totalDur * pxPerSec) + PAD_L + 40);

    // Ruler ticks (shifted by PAD_L so 0:00.0 is never clipped at the left edge)
    let ticks = '';
    for (let t = 0; t <= Math.ceil(totalDur); t += 0.2) {
      const tt = Math.round(t * 10) / 10;
      const major = Math.abs(tt - Math.round(tt)) < 0.01;
      const left = PAD_L + tt * pxPerSec;
      ticks += `<span class="rg-utl-tick${major ? ' is-major' : ''}" style="left:${left}px"></span>`;
      if (major) ticks += `<span class="rg-utl-tick-lbl" style="left:${left}px">${fmtRulerTime(tt)}</span>`;
    }

    // Footage clips (V1)
    let cursor = 0;
    let footageHtml = '';
    rawScenes.forEach((sc, i) => {
      const dur = Number(sc.duration) || 5;
      const left = PAD_L + cursor * pxPerSec;
      const w = Math.max(90, dur * pxPerSec - 6);
      const isAct = i === activeIdx;
      const thumb = sc.thumb || '/portrait_cutout_clean.png';
      footageHtml += `
        <div class="rg-utl-clip is-footage${isAct ? ' is-active' : ''}" data-utl-scene="${i}" style="left:${left}px;width:${w}px">
          ${document.body.classList.contains('rg-blank-project-mode') ? '' : `<img src="${thumb}" alt="" />`}
          <div class="rg-utl-clip-text">
            <strong>Scene ${String(i + 1).padStart(2, '0')} · ${(sc.title || 'Scene').replace(/</g, '&lt;')}</strong>
            <small>${dur.toFixed(1)}s</small>
          </div>
        </div>
      `;
      if (i < rawScenes.length - 1) {
        footageHtml += `<div class="rg-utl-trans" style="left:${left + w + 3}px" title="Transition">⋈</div>`;
      }
      cursor += dur;
    });

    // Audio waveform bars
    let waveBars = '';
    for (let i = 0; i < 95; i++) {
      const h = 3 + Math.round(Math.abs(Math.sin(i * 0.43) * Math.cos(i * 0.17)) * 12);
      waveBars += `<span style="height:${h}px"></span>`;
    }
    const audioName = document.getElementById('modal-audio-track-label')?.textContent?.trim();
    const audioLabel = (audioName && audioName !== 'Add audio') ? audioName : 'Scene Audio Track.mp3';
    const overlayW = Math.max(120, Math.min(widthPx - 80, totalDur * pxPerSec * 0.65));

    const icoEye = '<svg viewBox="0 0 24 24" class="rg-utl-track-ico"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
    const icoLock = '<svg viewBox="0 0 24 24" class="rg-utl-track-ico"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

    ui.innerHTML = `
      <div class="rg-utl-toolbar">
        <div class="rg-utl-tools">
          <button type="button" class="rg-utl-btn" title="Undo"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
          <button type="button" class="rg-utl-btn" title="Redo"><svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg></button>
          <button type="button" class="rg-utl-btn" title="Split at playhead"><svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/></svg></button>
          <button type="button" class="rg-utl-btn" title="Link clips"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></button>
          <button type="button" class="rg-utl-btn" title="Delete selected"><svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg></button>
        </div>
        <div class="rg-utl-zoom">
          <span>−</span>
          <input type="range" id="rg-utl-zoom-slider" min="60" max="200" step="5" value="${utlZoom}" />
          <span>+</span>
        </div>
      </div>
      <div class="rg-utl-body">
        <div class="rg-utl-headers">
          <div class="rg-utl-ruler-spacer"></div>
          <div class="rg-utl-track-hdr">${icoEye}${icoLock}<span class="rg-utl-track-badge">V2</span><span class="rg-utl-track-name">Overlay</span></div>
          <div class="rg-utl-track-hdr">${icoEye}${icoLock}<span class="rg-utl-track-badge">V1</span><span class="rg-utl-track-name">Footage</span></div>
          <div class="rg-utl-track-hdr">${icoEye}${icoLock}<span class="rg-utl-track-badge">A1</span><span class="rg-utl-track-name">Audio</span></div>
        </div>
        <div class="rg-utl-lanes-scroll">
          <div class="rg-utl-lanes-inner" style="width:${widthPx}px">
            <div class="rg-utl-ruler" id="rg-utl-ruler">${ticks}</div>
            <div class="rg-utl-lane">
              <div class="rg-utl-clip is-overlay" style="left:${Math.round(PAD_L + pxPerSec * 1.1)}px;width:${overlayW}px">
                <span>Overlay Layer</span>
              </div>
            </div>
            <div class="rg-utl-lane">${footageHtml}</div>
            <div class="rg-utl-lane">
              <div class="rg-utl-clip is-audio" style="left:${PAD_L}px;width:${Math.max(200, totalDur * pxPerSec - 4)}px">
                <span style="white-space:nowrap;font-size:10px;opacity:0.9;">♪ ${audioLabel.replace(/</g, '&lt;')}</span>
                <div class="rg-utl-wave">${waveBars}</div>
              </div>
            </div>
            <div class="rg-utl-playhead" id="rg-utl-playhead" style="left:${PAD_L + utlPlayhead * pxPerSec}px"></div>
          </div>
        </div>
      </div>
    `;

    ui.querySelector('#rg-utl-zoom-slider')?.addEventListener('input', (e) => {
      utlZoom = Number(e.target.value) || 100;
      renderUnifiedTimelineUI();
    });
    ui.querySelector('#rg-utl-ruler')?.addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      utlPlayhead = Math.max(0, Math.min(totalDur, (e.clientX - r.left - PAD_L) / pxPerSec));
      const ph = ui.querySelector('#rg-utl-playhead');
      if (ph) ph.style.left = `${PAD_L + utlPlayhead * pxPerSec}px`;
      if (window.topCustomizerState) window.topCustomizerState.currentTime = utlPlayhead;
      window.renderCustomizerFrameAtTime?.(utlPlayhead);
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
  }

  function syncStoryboardModeButtons(isTimeline) {
    const sbBtn = document.getElementById('rg-storyboard-toggle');
    const tlBtn = document.getElementById('rg-preview-open-timeline');
    if (sbBtn) sbBtn.setAttribute('aria-pressed', String(!isTimeline));
    if (tlBtn) tlBtn.setAttribute('aria-pressed', String(!!isTimeline));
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
    sw.appendChild(sbBtn);
    sw.appendChild(tlBtn);

    if (!tlBtn.querySelector('svg')) {
      tlBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="7" y1="12" x2="19" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/></svg> Timeline`;
    }
    sbBtn.addEventListener('click', () => {
      window.setPreviewTimelineVisible?.(false);
      syncStoryboardModeButtons(false);
    });
    tlBtn.addEventListener('click', () => {
      setTimeout(() => syncStoryboardModeButtons(true), 20);
    });
    syncStoryboardModeButtons(false);
  }

  // --- 4. HOMEPAGE RECENT CARDS (Image 6 — tiny SVG 3-dots!) ---
  const FALLBACK_THUMBS = [
    '/portrait_cutout_clean.png',
    '/printer_hero_cutout.png',
    '/hiker_parallax_reference.png',
  ];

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

  function decorateRecentProjectCards() {
    const grid = document.getElementById('rg-home-recent-cards');
    if (!grid) return;
    const cards = [...grid.querySelectorAll(':scope > button')];
    const projects = (typeof window.getAllProjects === 'function' ? window.getAllProjects() : [])
      .slice()
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
      .slice(0, 3);

    cards.forEach((btn, idx) => {
      if (btn.classList.contains('rg-recent-card')) return;
      const proj = projects[idx];
      const name = proj?.projectName || btn.querySelector('strong')?.textContent || `Project ${idx + 1}`;
      const thumb = proj?.thumb || proj?.thumbnail || FALLBACK_THUMBS[idx % FALLBACK_THUMBS.length];
      const dur = formatDuration(proj?.duration || (idx === 0 ? 5 : idx === 1 ? 7 : 5));
      const rel = formatRelativeTime(proj?.savedAt);

      btn.classList.add('rg-recent-card');
      btn.innerHTML = `
        <div class="rg-recent-thumb-wrap">
          <img class="rg-recent-thumb" src="${thumb}" alt="${name.replace(/"/g, '&quot;')}" loading="lazy" />
          <span class="rg-recent-play-hint">Open project</span>
          <span class="rg-recent-dur">${dur}</span>
          <span class="rg-recent-more" role="button" tabindex="0" title="Project options" aria-label="Project options">
            <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.5" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.5" cy="8" r="1.2"/></svg>
          </span>
        </div>
        <div class="rg-recent-meta">
          <strong>${name.replace(/</g, '&lt;')}</strong>
          <small>${rel}</small>
        </div>
      `;
      const moreBtn = btn.querySelector('.rg-recent-more');
      moreBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openRecentProjectMenu(moreBtn, proj, btn);
      });
    });

    const seeAll = document.querySelector('#rg-home-recents header button');
    if (seeAll && !seeAll.textContent.includes('→')) seeAll.textContent = 'See all projects →';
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
    const sub = document.querySelector('#home-templates-discovery .rg-home-subtitle');
    if (sub) sub.textContent = 'Design, edit, and bring your stories to life with Regaarder Motion.';
    const inp = document.getElementById('home-template-search-input');
    if (inp) inp.placeholder = 'Search projects, templates, or assets';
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
    mountHomepageSidebarNav();
    retireStudioEditorRedirects();
    ensureBlankEditorUI();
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
    setTimeout(() => { interceptBlankComposition(); retireStudioEditorRedirects(); }, 600);
    setTimeout(decorateRecentProjectCards, 400);
  }

  window.RegaarderUnifiedEditor = {
    openBlankProject: openUnifiedBlankProject,
    renderUnifiedTimelineUI,
    decorateRecentProjectCards,
    upgradeStoryboardSwitch,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

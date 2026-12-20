/* ============================================================================
   Regaarder Motion — Unified Blank Project, Homepage Polish & Storyboard/Timeline
   - Retires legacy Blank Composition Studio UI while keeping backup reference
   - Opens blank projects inside the SAME unified preview editor (#modal-top-template-customizer)
   - Upgrades Continue designing cards on Homepage with 16:9 thumbs, durations, and ... menus
   - Keeps Storyboard | Timeline switch in sync inside #tpl-modal-storyboard-container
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
    const s = Math.max(0, Math.round(Number(sec) || 15));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  // --- 1. UNIFIED BLANK PROJECT MODE ---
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
          if (typeof window.renderTopTemplatePreviewStage === 'function') {
            window.renderTopTemplatePreviewStage();
          }
        };
        picker.click();
      };
      empty.addEventListener('click', triggerImport);
      empty.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') triggerImport(); });
      canvasBox.appendChild(empty);
    }

    const layersPanel = document.getElementById('tpl-modal-layers-panel');
    if (layersPanel && !document.getElementById('rg-blank-inspector-empty')) {
      const insp = document.createElement('div');
      insp.id = 'rg-blank-inspector-empty';
      insp.innerHTML = `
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
      `;
      insp.querySelector('#rg-blank-btn-import')?.addEventListener('click', () => {
        document.getElementById('rg-blank-canvas-empty')?.click();
      });
      insp.querySelector('#rg-blank-btn-text')?.addEventListener('click', () => {
        document.body.classList.remove('rg-blank-project-mode');
        const textBtn = document.querySelector('[data-rail-tab="text"], .rg-rail-btn[title*="Text"]');
        textBtn?.click();
      });
      layersPanel.appendChild(insp);
    }
  }

  function openUnifiedBlankProject() {
    ensureBlankEditorUI();
    const modal = document.getElementById('modal-top-template-customizer');
    if (modal) {
      modal.style.display = 'flex';
    }
    document.body.classList.add('rg-blank-project-mode');

    const titleEl = document.getElementById('tpl-modal-title');
    if (titleEl) titleEl.textContent = 'Untitled project';
    const tbTitle = document.querySelector('#modal-top-template-customizer .rg-scene-title');
    if (tbTitle) tbTitle.textContent = 'Untitled project';

    if (typeof window.projectScenes !== 'undefined') {
      window.projectScenes = [{
        id: 'scene-1',
        title: 'Scene 01',
        tplId: 'blank',
        start: 0,
        duration: 5,
        thumb: ''
      }];
      if (typeof window.populateModalScenesStoryboard === 'function') {
        window.populateModalScenesStoryboard();
      }
    }
    if (typeof window.setPreviewTimelineVisible === 'function') {
      window.setPreviewTimelineVisible(false);
    }
    syncStoryboardModeButtons(false);
  }

  function interceptBlankComposition() {
    const bc = window.RegaarderBlankComposition;
    if (!bc || bc.__rgUnifiedWrapped) return;
    bc.__legacyOpen = bc.open;
    bc.open = function () {
      openUnifiedBlankProject();
    };
    bc.__rgUnifiedWrapped = true;
  }

  // Clear blank-project mode whenever a real template modal opens
  function watchTemplateSelection() {
    document.addEventListener('click', (e) => {
      if (e.target.closest?.('.home-template-card, .template-card, [data-template-id]')) {
        document.body.classList.remove('rg-blank-project-mode');
      }
    }, true);
  }

  // --- 2. STORYBOARD | TIMELINE SWITCH SYNC ---
  function syncStoryboardModeButtons(isTimeline) {
    const sbBtn = document.getElementById('rg-storyboard-toggle');
    const tlBtn = document.getElementById('rg-preview-open-timeline');
    if (sbBtn) sbBtn.setAttribute('aria-pressed', String(!isTimeline));
    if (tlBtn) tlBtn.setAttribute('aria-pressed', String(!!isTimeline));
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
      if (typeof window.setPreviewTimelineVisible === 'function') window.setPreviewTimelineVisible(false);
      syncStoryboardModeButtons(false);
    });
    tlBtn.addEventListener('click', () => {
      syncStoryboardModeButtons(true);
    });
    syncStoryboardModeButtons(false);
  }

  // --- 3. UPGRADE HOMEPAGE RECENT CARDS (Image 3) ---
  const FALLBACK_THUMBS = [
    '/portrait_cutout_clean.png',
    '/printer_hero_cutout.png',
    '/hiker_parallax_reference.png',
  ];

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
      const dur = formatDuration(proj?.duration || (idx === 0 ? 168 : idx === 1 ? 7 : 201));
      const rel = formatRelativeTime(proj?.savedAt);

      btn.classList.add('rg-recent-card');
      btn.innerHTML = `
        <div class="rg-recent-thumb-wrap">
          <img class="rg-recent-thumb" src="${thumb}" alt="${name.replace(/"/g, '&quot;')}" loading="lazy" />
          <span class="rg-recent-dur">${dur}</span>
          <span class="rg-recent-more" role="button" tabindex="0" title="Project options" aria-label="Project options">•••</span>
        </div>
        <div class="rg-recent-meta">
          <strong>${name.replace(/</g, '&lt;')}</strong>
          <small>${rel}</small>
        </div>
      `;
    });

    const seeAll = document.querySelector('#rg-home-recents header button');
    if (seeAll && !seeAll.textContent.includes('→')) {
      seeAll.textContent = 'See all projects →';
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

  function init() {
    ensureBlankEditorUI();
    interceptBlankComposition();
    watchTemplateSelection();
    upgradeStoryboardSwitch();
    decorateRecentProjectCards();
    // Re-decorate whenever renderRecentProjectsOnHome() updates #rg-home-recent-cards
    const rec = document.getElementById('rg-home-recent-cards');
    if (rec) {
      new MutationObserver(() => decorateRecentProjectCards()).observe(rec, { childList: true });
    }
    // Re-check lazy-initialized BlankComposition
    setTimeout(interceptBlankComposition, 600);
    setTimeout(decorateRecentProjectCards, 400);
  }

  window.RegaarderUnifiedEditor = {
    openBlankProject: openUnifiedBlankProject,
    decorateRecentProjectCards,
    upgradeStoryboardSwitch,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

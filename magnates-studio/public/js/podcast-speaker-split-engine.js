/**
 * Active-Speaker Podcast & Debate Split Engine
 * Template ID: 'podcast-speaker-split'
 *
 * Multi-speaker split-screen template with active-speaker spotlight dimming,
 * reactive audio waveform bars, topic pill, word-by-word kinetic captions,
 * 16:9 / 9:16 aspect reflow, and Universal Contextual Toolbar integration.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'podcast-speaker-split';

  const THEMES = {
    'dark-studio': {
      bg: '#0d0d14',
      gridColor: 'rgba(130, 60, 240, 0.08)',
      cardBg: '#161622',
      pillBg: 'rgba(23, 23, 34, 0.86)',
      pillBorder: 'rgba(255, 255, 255, 0.14)',
      textColor: '#f8fafc',
      mutedText: '#94a3b8',
      defaultAccent: '#823CF0'
    },
    'editorial-paper': {
      bg: '#f2ede2',
      gridColor: 'rgba(24, 24, 27, 0.06)',
      cardBg: '#ffffff',
      pillBg: 'rgba(24, 24, 27, 0.92)',
      pillBorder: 'rgba(24, 24, 27, 0.2)',
      textColor: '#18181b',
      mutedText: '#52525b',
      defaultAccent: '#d97706'
    },
    'crimson-debate': {
      bg: '#11080c',
      gridColor: 'rgba(239, 68, 68, 0.08)',
      cardBg: '#1c1015',
      pillBg: 'rgba(28, 16, 21, 0.88)',
      pillBorder: 'rgba(239, 68, 68, 0.25)',
      textColor: '#fef2f2',
      mutedText: '#fda4af',
      defaultAccent: '#ef4444'
    }
  };

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
  }

  function buildSpeakerPlaceholder(name, bgTop, bgBottom, shirtColor, skinColor, hairColor) {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${bgTop}"/>
            <stop offset="100%" stop-color="${bgBottom}"/>
          </linearGradient>
          <radialGradient id="rim" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stop-color="rgba(155,107,255,0.28)"/>
            <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
          </radialGradient>
        </defs>
        <rect width="640" height="480" fill="url(#bg)"/>
        <rect width="640" height="480" fill="url(#rim)"/>
        <!-- Studio acoustic panels -->
        <g opacity="0.18" stroke="#94a3b8" stroke-width="2">
          <line x1="80" y1="0" x2="80" y2="480"/>
          <line x1="160" y1="0" x2="160" y2="480"/>
          <line x1="480" y1="0" x2="480" y2="480"/>
          <line x1="560" y1="0" x2="560" y2="480"/>
        </g>
        <!-- Shoulders / Torso -->
        <path d="M160 480 C168 370 230 330 320 330 C410 330 472 370 480 480 Z" fill="${shirtColor}"/>
        <!-- Neck -->
        <rect x="292" y="275" width="56" height="65" rx="22" fill="${skinColor}"/>
        <!-- Head -->
        <ellipse cx="320" cy="215" rx="68" ry="82" fill="${skinColor}"/>
        <!-- Hair -->
        <path d="M250 198 C250 125 390 125 390 198 C375 162 265 162 250 198 Z" fill="${hairColor}"/>
        <!-- Headphones -->
        <path d="M242 215 C242 135 398 135 398 215" fill="none" stroke="#1e293b" stroke-width="12" stroke-linecap="round"/>
        <rect x="230" y="192" width="24" height="54" rx="10" fill="#0f172a" stroke="#475569" stroke-width="2"/>
        <rect x="386" y="192" width="24" height="54" rx="10" fill="#0f172a" stroke="#475569" stroke-width="2"/>
        <!-- Studio Mic Boom -->
        <path d="M110 480 L235 348" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
        <rect x="224" y="316" width="34" height="54" rx="16" transform="rotate(28 241 343)" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
        <!-- Subtle name watermark -->
        <text x="24" y="454" fill="rgba(255,255,255,0.45)" font-family="system-ui, sans-serif" font-size="16" font-weight="700" letter-spacing="2">${name}</text>
      </svg>
    `);
  }

  function getDefaultConfig() {
    return {
      type: TEMPLATE_ID,
      aspectMode: '16:9',
      theme: 'dark-studio',
      speakerCount: 2,
      activeSpeakerIndex: 'auto',
      switchIntervalSec: 3.0,
      accentColor: '#823CF0',
      inactiveDim: 0.56,
      showTopicPill: true,
      topicPillText: '02 • THE $4B QUESTION',
      showCaptions: true,
      captionText: 'THEY NEVER CHECKED THE LEDGER.',
      showWaveform: true,
      vignetteStrength: 0.42,
      editingEnabled: true,
      selectedObjectKey: null,
      duration: 6.0,
      speakers: [
        {
          id: 'speaker-1',
          name: 'Host Frame',
          role: 'HOST',
          handle: 'ALEX MERCER',
          mediaType: 'image',
          src: buildSpeakerPlaceholder('HOST', '#171726', '#0b0c14', '#1e293b', '#e2b89b', '#1e1b2e')
        },
        {
          id: 'speaker-2',
          name: 'Guest Frame',
          role: 'GUEST',
          handle: 'ELENA ROSTOVA',
          mediaType: 'image',
          src: buildSpeakerPlaceholder('GUEST', '#131b26', '#090d14', '#312e81', '#f1c7ad', '#3f2318')
        },
        {
          id: 'speaker-3',
          name: 'Analyst Frame',
          role: 'ANALYST',
          handle: 'MARCUS VANCE',
          mediaType: 'image',
          src: buildSpeakerPlaceholder('ANALYST', '#1b1626', '#0b0a12', '#0f172a', '#c89270', '#0f172a')
        }
      ]
    };
  }

  function cloneConfig(cfg) {
    const base = getDefaultConfig();
    const merged = Object.assign({}, base, cfg || {});
    const srcSpeakers = Array.isArray(cfg && cfg.speakers) && cfg.speakers.length ? cfg.speakers : base.speakers;
    merged.speakers = base.speakers.map((defSpk, idx) => Object.assign({}, defSpk, srcSpeakers[idx] || {}));
    return merged;
  }

  function getLiveData() {
    if (typeof window.tplGetContextualData === 'function') {
      return cloneConfig(window.tplGetContextualData(TEMPLATE_ID));
    }
    return getDefaultConfig();
  }

  function commitData(patch, opts) {
    const next = Object.assign(getLiveData(), patch || {});
    if (typeof window.tplSetContextualData === 'function') {
      window.tplSetContextualData(TEMPLATE_ID, next);
    }
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      tplMountPodcastSpeakerSplitStage(stage, next);
    }
    if (opts && opts.rebuildInspector && typeof window.tplBuildPodcastSpeakerSplitInspector === 'function') {
      const dyn = document.getElementById('tpl-modal-dynamic-controls');
      if (dyn) window.tplBuildPodcastSpeakerSplitInspector(dyn, next);
    }
  }

  function resolveActiveIndex(cfg, t) {
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));
    if (cfg.activeSpeakerIndex === 'auto' || cfg.activeSpeakerIndex === undefined) {
      const interval = Math.max(0.8, Number(cfg.switchIntervalSec) || 3.0);
      return Math.floor(Math.max(0, t) / interval) % count;
    }
    return Math.max(0, Math.min(count - 1, Number(cfg.activeSpeakerIndex) || 0));
  }

  function syncToolbar(anchorEl, objectKey, label, variant) {
    const toolbar = window.RegaarderContextualToolbar;
    if (!toolbar) return;
    if (!anchorEl || !objectKey) {
      if (typeof toolbar.hide === 'function') toolbar.hide();
      return;
    }
    if (typeof toolbar.showForObject === 'function') {
      toolbar.showForObject({
        contextType: 'template',
        objectKey: objectKey,
        label: label,
        variant: variant || 'media',
        anchorElement: anchorEl
      });
    }
  }

  function buildCaptionHtml(text, progress, accentColor, textColor) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    const activeWordIdx = Math.min(words.length - 1, Math.floor(Math.max(0, Math.min(0.999, progress)) * words.length));
    return words.map((w, idx) => {
      const isCurrent = idx === activeWordIdx;
      const color = isCurrent ? accentColor : textColor;
      const shadow = isCurrent ? `0 0 18px ${accentColor}88` : '0 2px 10px rgba(0,0,0,0.65)';
      return `<span style="color:${color}; text-shadow:${shadow}; transition:color 0.12s ease;">${escapeHtml(w)}</span>`;
    }).join(' ');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function tplMountPodcastSpeakerSplitStage(container, customData) {
    if (!container) return;
    const cfg = cloneConfig(customData || getLiveData());
    const theme = THEMES[cfg.theme] || THEMES['dark-studio'];
    const accent = cfg.accentColor || theme.defaultAccent;
    const isVertical = cfg.aspectMode === '9:16';
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));
    const activeIdx = resolveActiveIndex(cfg, 0);
    const isModalStage = container.id === 'tpl-modal-preview-stage';

    container.innerHTML = '';

    const root = document.createElement('div');
    root.id = 'pss-stage-root';
    root.style.cssText = `
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${theme.bg};
      background-image:
        linear-gradient(${theme.gridColor} 1px, transparent 1px),
        linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px);
      background-size: 36px 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      user-select: none;
    `;

    // Ambient radial glow behind active speaker
    const glow = document.createElement('div');
    glow.id = 'pss-ambient-glow';
    glow.style.cssText = `
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(circle at 35% 48%, ${accent}2e 0%, transparent 58%);
      transition: background 0.35s ease;
    `;
    root.appendChild(glow);

    // Viewport frame (full 16:9 or centered 9:16 card)
    const viewport = document.createElement('div');
    viewport.id = 'pss-viewport';
    viewport.style.cssText = isVertical ? `
      position: relative;
      height: 92%;
      aspect-ratio: 9 / 16;
      max-width: 92%;
      border-radius: 18px;
      overflow: hidden;
      background: ${theme.bg};
      border: 1px solid ${theme.pillBorder};
      box-shadow: 0 24px 60px rgba(0,0,0,0.65);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px 14px;
      box-sizing: border-box;
    ` : `
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 22px 34px 20px;
      box-sizing: border-box;
    `;

    // Top Topic Pill
    const topZone = document.createElement('div');
    topZone.style.cssText = 'display:flex; justify-content:center; align-items:center; z-index:4; min-height: 32px;';
    if (cfg.showTopicPill) {
      const pill = document.createElement('div');
      pill.id = 'pss-topic-pill';
      pill.dataset.objectKey = 'topic-pill';
      const isSelected = isModalStage && cfg.selectedObjectKey === 'topic-pill';
      pill.style.cssText = `
        padding: 7px 16px;
        border-radius: 999px;
        background: ${theme.pillBg};
        border: 1px solid ${isSelected ? '#9B6BFF' : theme.pillBorder};
        box-shadow: ${isSelected ? '0 0 0 2px rgba(155,107,255,0.45)' : '0 8px 24px rgba(0,0,0,0.35)'};
        backdrop-filter: blur(10px);
        color: #f8fafc;
        font-size: ${isVertical ? '11px' : '12px'};
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        cursor: ${isModalStage ? 'pointer' : 'default'};
      `;
      pill.textContent = cfg.topicPillText || '02 • THE $4B QUESTION';
      topZone.appendChild(pill);
    }
    viewport.appendChild(topZone);

    // Speaker Grid
    const grid = document.createElement('div');
    grid.id = 'pss-speaker-grid';
    grid.style.cssText = `
      display: flex;
      flex-direction: ${isVertical ? 'column' : 'row'};
      align-items: center;
      justify-content: center;
      gap: ${isVertical ? '12px' : (count === 3 ? '16px' : '24px')};
      flex: 1;
      width: 100%;
      min-height: 0;
      z-index: 3;
      padding: 8px 0;
    `;

    for (let i = 0; i < count; i++) {
      const spk = cfg.speakers[i];
      const isActive = i === activeIdx;
      const isSelected = isModalStage && cfg.selectedObjectKey === spk.id;

      const cardWrap = document.createElement('div');
      cardWrap.className = 'pss-speaker-card';
      cardWrap.dataset.speakerIndex = String(i);
      cardWrap.dataset.objectKey = spk.id;
      cardWrap.style.cssText = `
        position: relative;
        flex: 1;
        width: ${isVertical ? '100%' : 'auto'};
        height: ${isVertical ? '100%' : (count === 3 ? '74%' : '82%')};
        max-width: ${isVertical ? '100%' : (count === 3 ? '32%' : '46%')};
        border-radius: 16px;
        overflow: hidden;
        background: ${theme.cardBg};
        border: 2px solid ${isSelected ? '#9B6BFF' : (isActive ? accent : 'rgba(255,255,255,0.08)')};
        box-shadow: ${isActive ? `0 0 32px ${accent}55, 0 18px 40px rgba(0,0,0,0.6)` : '0 10px 28px rgba(0,0,0,0.4)'};
        transform: scale(${isActive ? 1.03 : 0.97});
        opacity: ${isActive ? 1 : cfg.inactiveDim};
        filter: ${isActive ? 'none' : 'saturate(0.45) brightness(0.78)'};
        transition: transform 0.28s cubic-bezier(0.22,1,0.36,1), opacity 0.28s ease, filter 0.28s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        cursor: ${isModalStage ? 'pointer' : 'default'};
      `;

      if (spk.mediaType === 'video') {
        const vid = document.createElement('video');
        vid.src = spk.src;
        vid.muted = true;
        vid.loop = true;
        vid.autoplay = true;
        vid.playsInline = true;
        vid.style.cssText = 'width:100%; height:100%; object-fit:cover; display:block; pointer-events:none;';
        cardWrap.appendChild(vid);
      } else {
        const img = document.createElement('img');
        img.src = spk.src;
        img.alt = spk.name || `Speaker ${i + 1}`;
        img.draggable = false;
        img.style.cssText = 'width:100%; height:100%; object-fit:cover; display:block; pointer-events:none;';
        cardWrap.appendChild(img);
      }

      // Speaker Handle Badge
      const badge = document.createElement('div');
      badge.style.cssText = `
        position: absolute;
        left: 12px;
        bottom: ${cfg.showWaveform ? '34px' : '12px'};
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(10, 10, 18, 0.78);
        border: 1px solid rgba(255,255,255,0.12);
        color: #f8fafc;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
        pointer-events: none;
      `;
      badge.textContent = spk.handle || spk.role;
      cardWrap.appendChild(badge);

      // Reactive Waveform Bar inside bottom of card
      if (cfg.showWaveform) {
        const wave = document.createElement('div');
        wave.className = 'pss-waveform';
        wave.dataset.speakerIndex = String(i);
        wave.style.cssText = `
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 10px;
          height: 18px;
          display: flex;
          align-items: flex-end;
          gap: 3px;
          opacity: ${isActive ? 1 : 0.18};
          pointer-events: none;
          transition: opacity 0.25s ease;
        `;
        const barCount = isVertical ? 18 : 24;
        for (let b = 0; b < barCount; b++) {
          const bar = document.createElement('div');
          bar.className = 'pss-wave-bar';
          const h = isActive ? (30 + ((b * 37) % 65)) : 20;
          bar.style.cssText = `
            flex: 1;
            height: ${h}%;
            border-radius: 999px;
            background: ${isActive ? accent : 'rgba(255,255,255,0.45)'};
          `;
          wave.appendChild(bar);
        }
        cardWrap.appendChild(wave);
      }

      grid.appendChild(cardWrap);
    }

    viewport.appendChild(grid);

    // Bottom Kinetic Captions
    const bottomZone = document.createElement('div');
    bottomZone.style.cssText = 'display:flex; justify-content:center; align-items:center; z-index:4; min-height: 36px; text-align:center;';
    if (cfg.showCaptions) {
      const cap = document.createElement('div');
      cap.id = 'pss-captions';
      cap.dataset.objectKey = 'captions';
      const isSelected = isModalStage && cfg.selectedObjectKey === 'captions';
      cap.style.cssText = `
        padding: 4px 12px;
        border-radius: 8px;
        font-size: ${isVertical ? '16px' : '22px'};
        font-weight: 900;
        letter-spacing: 0.04em;
        line-height: 1.2;
        text-transform: uppercase;
        outline: ${isSelected ? '2px solid #9B6BFF' : 'none'};
        cursor: ${isModalStage ? 'pointer' : 'default'};
      `;
      cap.innerHTML = buildCaptionHtml(cfg.captionText, 0.25, accent, theme.textColor);
      bottomZone.appendChild(cap);
    }
    viewport.appendChild(bottomZone);

    root.appendChild(viewport);

    // Subtle Vignette
    if ((cfg.vignetteStrength || 0) > 0) {
      const vig = document.createElement('div');
      vig.style.cssText = `
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 6;
        background: radial-gradient(circle at center, transparent 52%, rgba(0,0,0,${Math.min(0.85, cfg.vignetteStrength)}) 100%);
      `;
      root.appendChild(vig);
    }

    container.appendChild(root);

    // Stage selection + Universal Contextual Toolbar wiring
    if (isModalStage && cfg.editingEnabled) {
      root.addEventListener('pointerdown', (e) => {
        const spkEl = e.target.closest('.pss-speaker-card');
        const pillEl = e.target.closest('#pss-topic-pill');
        const capEl = e.target.closest('#pss-captions');

        if (spkEl) {
          const idx = Number(spkEl.dataset.speakerIndex) || 0;
          const spk = cfg.speakers[idx];
          commitData({ selectedObjectKey: spk.id });
          const nextEl = document.querySelector(`#pss-stage-root .pss-speaker-card[data-object-key="${spk.id}"]`);
          syncToolbar(nextEl, spk.id, spk.name, 'media');
          return;
        }
        if (pillEl) {
          commitData({ selectedObjectKey: 'topic-pill' });
          const nextEl = document.getElementById('pss-topic-pill');
          syncToolbar(nextEl, 'topic-pill', 'Topic Pill', 'text');
          return;
        }
        if (capEl) {
          commitData({ selectedObjectKey: 'captions' });
          const nextEl = document.getElementById('pss-captions');
          syncToolbar(nextEl, 'captions', 'Captions', 'text');
          return;
        }
        if (cfg.selectedObjectKey) {
          commitData({ selectedObjectKey: null });
        }
        syncToolbar(null, null, null, null);
      });
    }
  }

  function stepPodcastSpeakerSplitAnimation(stage, tplId, t, customData) {
    if (!stage) return;
    const root = stage.querySelector('#pss-stage-root');
    if (!root) return;

    const cfg = cloneConfig(customData || getLiveData());
    const theme = THEMES[cfg.theme] || THEMES['dark-studio'];
    const accent = cfg.accentColor || theme.defaultAccent;
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));
    const activeIdx = resolveActiveIndex(cfg, t);

    // Update ambient glow position toward active speaker
    const glow = root.querySelector('#pss-ambient-glow');
    if (glow) {
      const xPct = count === 2 ? (activeIdx === 0 ? 30 : 70) : (activeIdx === 0 ? 22 : activeIdx === 1 ? 50 : 78);
      glow.style.background = `radial-gradient(circle at ${xPct}% 48%, ${accent}33 0%, transparent 58%)`;
    }

    // Update speaker spotlight states
    root.querySelectorAll('.pss-speaker-card').forEach((card) => {
      const idx = Number(card.dataset.speakerIndex) || 0;
      const isActive = idx === activeIdx;
      const isSelected = cfg.selectedObjectKey === card.dataset.objectKey;
      card.style.transform = `scale(${isActive ? 1.03 : 0.97})`;
      card.style.opacity = isActive ? '1' : String(cfg.inactiveDim);
      card.style.filter = isActive ? 'none' : 'saturate(0.45) brightness(0.78)';
      card.style.borderColor = isSelected ? '#9B6BFF' : (isActive ? accent : 'rgba(255,255,255,0.08)');
      card.style.boxShadow = isActive
        ? `0 0 32px ${accent}55, 0 18px 40px rgba(0,0,0,0.6)`
        : '0 10px 28px rgba(0,0,0,0.4)';
    });

    // Animate waveform bars deterministically with t
    root.querySelectorAll('.pss-waveform').forEach((wave) => {
      const idx = Number(wave.dataset.speakerIndex) || 0;
      const isActive = idx === activeIdx;
      wave.style.opacity = isActive ? '1' : '0.16';
      const bars = wave.querySelectorAll('.pss-wave-bar');
      bars.forEach((bar, bIdx) => {
        if (!isActive) {
          bar.style.height = '18%';
          bar.style.background = 'rgba(255,255,255,0.35)';
          return;
        }
        const waveVal = Math.abs(Math.sin(t * 7.5 + bIdx * 0.65) * 0.65 + Math.cos(t * 11.2 - bIdx * 0.4) * 0.35);
        const pct = Math.round(22 + waveVal * 78);
        bar.style.height = `${pct}%`;
        bar.style.background = accent;
      });
    });

    // Update word-by-word caption highlight
    const cap = root.querySelector('#pss-captions');
    if (cap && cfg.showCaptions) {
      const dur = Math.max(0.5, Number(cfg.duration) || 6.0);
      const progress = (t % dur) / dur;
      cap.innerHTML = buildCaptionHtml(cfg.captionText, progress, accent, theme.textColor);
    }
  }

  function tplBuildPodcastSpeakerSplitInspector(container, data) {
    if (!container) return;
    const cfg = cloneConfig(data || getLiveData());
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));

    let speakersHtml = '';
    for (let i = 0; i < count; i++) {
      const spk = cfg.speakers[i];
      speakersHtml += `
        <div style="background:rgba(20,20,32,0.85); border:1px solid rgba(59,42,95,0.8); border-radius:10px; padding:10px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:12px; font-weight:700; color:#f3effe;">${escapeHtml(spk.name)}</span>
            <label style="font-size:11px; color:#c4b5fd; cursor:pointer; background:rgba(130,60,240,0.2); border:1px solid rgba(155,107,255,0.4); padding:3px 8px; border-radius:6px;">
              Replace Media
              <input type="file" accept="image/*,video/*" class="pss-speaker-file" data-idx="${i}" style="display:none;" />
            </label>
          </div>
          <input type="text" class="pss-speaker-handle" data-idx="${i}" value="${escapeHtml(spk.handle)}" placeholder="Speaker Name"
            style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:6px; padding:6px 8px; color:#f8fafc; font-size:12px;" />
        </div>
      `;
    }

    container.innerHTML = `
      <div class="rg-custom-layer-inspector" style="display:flex; flex-direction:column; gap:12px; width:100%; color:#f3effe;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Layout Aspect</label>
            <select id="pss-aspect" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="16:9" ${cfg.aspectMode === '16:9' ? 'selected' : ''}>16:9 Widescreen</option>
              <option value="9:16" ${cfg.aspectMode === '9:16' ? 'selected' : ''}>9:16 Vertical</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Theme Preset</label>
            <select id="pss-theme" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="dark-studio" ${cfg.theme === 'dark-studio' ? 'selected' : ''}>Dark Studio</option>
              <option value="editorial-paper" ${cfg.theme === 'editorial-paper' ? 'selected' : ''}>Editorial Paper</option>
              <option value="crimson-debate" ${cfg.theme === 'crimson-debate' ? 'selected' : ''}>Crimson Debate</option>
            </select>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Speakers</label>
            <select id="pss-speaker-count" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="2" ${count === 2 ? 'selected' : ''}>2 Speakers (Split)</option>
              <option value="3" ${count === 3 ? 'selected' : ''}>3 Speakers (Panel)</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Active Spotlight</label>
            <select id="pss-active-speaker" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="auto" ${cfg.activeSpeakerIndex === 'auto' ? 'selected' : ''}>Auto-Switch</option>
              <option value="0" ${String(cfg.activeSpeakerIndex) === '0' ? 'selected' : ''}>Speaker 1</option>
              <option value="1" ${String(cfg.activeSpeakerIndex) === '1' ? 'selected' : ''}>Speaker 2</option>
              ${count === 3 ? `<option value="2" ${String(cfg.activeSpeakerIndex) === '2' ? 'selected' : ''}>Speaker 3</option>` : ''}
            </select>
          </div>
        </div>

        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Topic Pill</span>
            <input type="checkbox" id="pss-show-pill" ${cfg.showTopicPill ? 'checked' : ''} />
          </label>
          <input type="text" id="pss-topic-text" value="${escapeHtml(cfg.topicPillText)}"
            style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px 9px; color:#f8fafc; font-size:12px;" />
        </div>

        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Kinetic Captions</span>
            <input type="checkbox" id="pss-show-captions" ${cfg.showCaptions ? 'checked' : ''} />
          </label>
          <input type="text" id="pss-caption-text" value="${escapeHtml(cfg.captionText)}"
            style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px 9px; color:#f8fafc; font-size:12px;" />
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; gap:6px;">
            <input type="checkbox" id="pss-show-wave" ${cfg.showWaveform ? 'checked' : ''} />
            Waveform Bar
          </label>
          <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; gap:6px;">
            Accent
            <input type="color" id="pss-accent" value="${cfg.accentColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
          </label>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${speakersHtml}
        </div>
      </div>
    `;

    container.querySelector('#pss-aspect').onchange = (e) => commitData({ aspectMode: e.target.value });
    container.querySelector('#pss-theme').onchange = (e) => {
      const nextTheme = e.target.value;
      const preset = THEMES[nextTheme] || THEMES['dark-studio'];
      commitData({ theme: nextTheme, accentColor: preset.defaultAccent }, { rebuildInspector: true });
    };
    container.querySelector('#pss-speaker-count').onchange = (e) => commitData({ speakerCount: Number(e.target.value) }, { rebuildInspector: true });
    container.querySelector('#pss-active-speaker').onchange = (e) => {
      const v = e.target.value;
      commitData({ activeSpeakerIndex: v === 'auto' ? 'auto' : Number(v) });
    };
    container.querySelector('#pss-show-pill').onchange = (e) => commitData({ showTopicPill: e.target.checked });
    container.querySelector('#pss-topic-text').oninput = (e) => commitData({ topicPillText: e.target.value });
    container.querySelector('#pss-show-captions').onchange = (e) => commitData({ showCaptions: e.target.checked });
    container.querySelector('#pss-caption-text').oninput = (e) => commitData({ captionText: e.target.value });
    container.querySelector('#pss-show-wave').onchange = (e) => commitData({ showWaveform: e.target.checked });
    container.querySelector('#pss-accent').oninput = (e) => commitData({ accentColor: e.target.value });

    container.querySelectorAll('.pss-speaker-handle').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.idx);
        const latest = getLiveData();
        latest.speakers[idx].handle = inp.value;
        commitData({ speakers: latest.speakers });
      };
    });

    container.querySelectorAll('.pss-speaker-file').forEach((inp) => {
      inp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.idx);
        const latest = getLiveData();
        latest.speakers[idx].src = URL.createObjectURL(file);
        latest.speakers[idx].mediaType = file.type && file.type.startsWith('video/') ? 'video' : 'image';
        commitData({ speakers: latest.speakers });
      };
    });
  }

  window.getPodcastSpeakerSplitDefaultConfig = getDefaultConfig;
  window.tplMountPodcastSpeakerSplitStage = tplMountPodcastSpeakerSplitStage;
  window.stepPodcastSpeakerSplitAnimation = stepPodcastSpeakerSplitAnimation;
  window.tplBuildPodcastSpeakerSplitInspector = tplBuildPodcastSpeakerSplitInspector;
})();

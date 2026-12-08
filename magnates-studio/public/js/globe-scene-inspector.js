/**
 * Granular Inspector & Live Stage Engine for Spinning Earth Globe
 * (magnates-media-globe-wavy-nothing).
 */
(function () {
  'use strict';

  const TPL_ID = 'magnates-media-globe-wavy-nothing';

  const BG_PRESETS = {
    crimson: { label: 'Crimson Radial', bgColor1: '#a51616', bgColor2: '#5f0a0a', bgColor3: '#050101' },
    obsidian: { label: 'Deep Obsidian', bgColor1: '#1e293b', bgColor2: '#0f172a', bgColor3: '#020617' },
    midnight: { label: 'Midnight Blue', bgColor1: '#1d4ed8', bgColor2: '#0f172a', bgColor3: '#020617' },
    emerald: { label: 'Emerald Dark', bgColor1: '#047857', bgColor2: '#064e3b', bgColor3: '#020c09' },
    amber: { label: 'Burnt Amber', bgColor1: '#b45309', bgColor2: '#451a03', bgColor3: '#090300' }
  };

  const DEFAULTS = {
    globeHeadline: 'FOR ALMOST NOTHING.',
    showText: true,
    textSize: 100,
    textY: 38.5,
    textColor: '#f20d0d',
    textGlowColor: '#ef1414',
    textGlowIntensity: 70,
    textAnim: 'wavy-flat',
    textWaveSpeed: 1.0,
    showGlobe: true,
    globeUrl: '/globe_atlantic_clean.svg',
    globeSpinDir: 'cw',
    globeSpinSpeed: 22,
    globeScale: 100,
    globeY: 50.5,
    includeLeadIn: true,
    leadInSec: 1.0,
    prod1Price: '$2.00',
    prod2Price: '$5.00',
    bgPreset: 'crimson',
    bgColor1: '#a51616',
    bgColor2: '#5f0a0a',
    bgColor3: '#050101',
    bgCenterX: 22,
    bgCenterY: 28,
    haloColor: '#ffffff',
    haloIntensity: 90,
    haloSize: 22,
    vignette: 35,
    vignetteSize: 62,
    globeBrightness: 100,
    globeContrast: 105,
    globeShade: 15
  };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#ffffff').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(255,255,255,${clamp(alpha, 0, 1)})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
  }

  function getConfig() {
    const stored = (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TPL_ID) : {}) || {};
    return Object.assign({}, DEFAULTS, stored);
  }

  function setPatch(patch) {
    const next = Object.assign({}, getConfig(), patch);
    window.tplSetContextualData?.(TPL_ID, next);
    if (typeof window.magnatesBPState !== 'undefined' && window.magnatesBPState) {
      if (patch.globeHeadline !== undefined) window.magnatesBPState.globeHeadline = next.globeHeadline;
      if (patch.globeSpinDir !== undefined) window.magnatesBPState.globeSpinDir = next.globeSpinDir;
      if (patch.globeSpinSpeed !== undefined) window.magnatesBPState.globeSpinSpeed = next.globeSpinSpeed;
      if (patch.globeUrl !== undefined) window.magnatesBPState.globeUrl = next.globeUrl;
    }
    if (window.topCustomizerState?.currentTpl?.id === TPL_ID) {
      const lead = next.includeLeadIn ? clamp(Number(next.leadInSec) || 0, 0, 2.0) : 0;
      window.topCustomizerState.duration = Number((3.6 + lead).toFixed(1));
    }
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage && typeof window.stepTemplateHoverPreview === 'function') {
      const t = Number(window.topCustomizerState?.currentTime) || 1.5;
      window.stepTemplateHoverPreview(stage, TPL_ID, t);
    }
    document.querySelectorAll(`[data-globe-key]`).forEach(el => {
      const k = el.dataset.globeKey;
      if (Object.prototype.hasOwnProperty.call(patch, k) && document.activeElement !== el) {
        if (el.type === 'checkbox') el.checked = Boolean(next[k]);
        else el.value = next[k];
        const out = el.closest('.rg-slider-row')?.querySelector(`[data-globe-out="${k}"]`);
        if (out) out.textContent = next[k] + (el.dataset.globeUnit || '');
      }
    });
    return next;
  }

  function renderHeadline(el, text, elapsedText, cfg, easeOut) {
    if (!el) return;
    const raw = String(text || 'FOR ALMOST NOTHING.').trim() || 'FOR ALMOST NOTHING.';
    const mode = cfg.textAnim || 'wavy-flat';
    const spd = clamp(Number(cfg.textWaveSpeed) || 1, 0.4, 2.5);

    if (mode === 'static') {
      el.textContent = raw;
      return;
    }
    if (mode === 'slide-up') {
      const p = easeOut(clamp(elapsedText * spd / 0.45, 0, 1));
      el.textContent = raw;
      el.style.transform = `translateY(calc(-50% + ${((1 - p) * 26).toFixed(1)}px))`;
      return;
    }
    if (mode === 'fade') {
      el.textContent = raw;
      return;
    }

    const words = raw.split(/\s+/);
    const key = raw + '|' + mode;
    if (el.dataset.rgWaveKey !== key) {
      el.dataset.rgWaveKey = key;
      el.innerHTML = words.map(w => `<span style="display:inline-block;margin:0 0.22em;will-change:transform;">${w.replace(/</g, '&lt;')}</span>`).join('');
    }
    const spans = el.children;
    for (let i = 0; i < spans.length; i++) {
      if (mode === 'wave-loop') {
        const dy = Math.sin(elapsedText * 4.2 * spd - i * 0.9) * 7;
        spans[i].style.transform = `translateY(${dy.toFixed(1)}px)`;
        spans[i].style.opacity = '1';
      } else {
        const stagger = i * (0.12 / spd);
        const p = easeOut(clamp((elapsedText - stagger) / (0.42 / spd), 0, 1));
        const dy = (1 - p) * 16 + Math.sin(p * Math.PI) * (i % 2 === 0 ? -9 : 9) * (1 - p * 0.85);
        spans[i].style.transform = `translateY(${dy.toFixed(1)}px)`;
        spans[i].style.opacity = p.toFixed(2);
      }
    }
  }

  function applyStage(fxContainer, tplId, t, runSceneAHover, easeOut, easeIn) {
    const cfg = getConfig();
    const bgEl = fxContainer?.querySelector(`#fx-bp-bg-${tplId}`);
    const vigEl = fxContainer?.querySelector(`#fx-bp-vignette-${tplId}`);
    const globeEl = fxContainer?.querySelector(`#fx-bp-globe-${tplId}`);
    const globeTxtEl = fxContainer?.querySelector(`#fx-bp-globe-txt-${tplId}`);
    const prod1Pill = fxContainer?.querySelector(`#fx-bp-prod1-pill-${tplId}`);
    const prod2Pill = fxContainer?.querySelector(`#fx-bp-prod2-pill-${tplId}`);

    if (prod1Pill && cfg.prod1Price) prod1Pill.textContent = cfg.prod1Price;
    if (prod2Pill && cfg.prod2Price) prod2Pill.textContent = cfg.prod2Price;

    if (bgEl) {
      bgEl.style.background = `radial-gradient(circle at ${clamp(cfg.bgCenterX, 0, 100)}% ${clamp(cfg.bgCenterY, 0, 100)}%, ${cfg.bgColor1} 0%, ${cfg.bgColor2} 44%, ${cfg.bgColor3} 92%)`;
    }
    if (vigEl) {
      const vigAlpha = clamp(cfg.vignette, 0, 100) / 100;
      const shadeAlpha = clamp(cfg.globeShade, 0, 80) / 100;
      const innerClear = clamp(cfg.vignetteSize, 25, 90);
      vigEl.style.background = `radial-gradient(ellipse at 50% 50%, transparent ${innerClear * 0.45}%, rgba(0,0,0,${(vigAlpha * 0.88).toFixed(3)}) 100%), linear-gradient(180deg, rgba(0,0,0,${(shadeAlpha * 0.35).toFixed(3)}) 0%, transparent 45%, rgba(0,0,0,${(shadeAlpha * 0.65).toFixed(3)}) 100%)`;
    }

    const lead = cfg.includeLeadIn ? clamp(Number(cfg.leadInSec) || 0, 0, 2.0) : 0;
    const totalCycle = 3.5 + lead;
    const startAt = 4.90 - lead;
    const c = startAt + (t % totalCycle);

    runSceneAHover(c);

    if (globeEl) {
      if (cfg.globeUrl && globeEl.getAttribute('src') !== cfg.globeUrl) {
        globeEl.src = cfg.globeUrl;
      }
      if (!cfg.showGlobe) {
        globeEl.style.opacity = '0';
      } else {
        const gInP = easeOut((c - 4.95) / 0.55);
        const gOutP = easeIn((c - 7.35) / 0.55);
        const gActive = c >= 4.90 && c <= 7.95;
        globeEl.style.opacity = gActive ? Math.max(0, Math.min(1, gInP * 1.4) * (1 - gOutP * 1.1)).toFixed(2) : '0';
        const gy = (1 - gInP) * 58 + gOutP * 65;
        const spinSign = cfg.globeSpinDir === 'ccw' ? -1 : 1;
        const rot = Math.max(0, c - 4.90) * (Number(cfg.globeSpinSpeed) || 0) * spinSign;
        const gScale = clamp(cfg.globeScale, 50, 140) / 100;
        globeEl.style.top = `${clamp(cfg.globeY, 30, 80)}%`;
        globeEl.style.transform = `translate(-50%, ${gy.toFixed(1)}%) scale(${gScale.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`;

        const haloAmt = clamp(cfg.haloIntensity, 0, 200) / 100;
        const haloPx = clamp(cfg.haloSize, 0, 48);
        const bright = clamp(cfg.globeBrightness, 40, 160);
        const contrast = clamp(cfg.globeContrast, 60, 170);
        const haloFilter = haloAmt > 0 && haloPx > 0
          ? `drop-shadow(0 0 ${(haloPx * haloAmt).toFixed(1)}px ${hexToRgba(cfg.haloColor, Math.min(0.95, 0.45 * haloAmt))})`
          : '';
        globeEl.style.filter = `${haloFilter} brightness(${bright}%) contrast(${contrast}%)`.trim();
      }
    }

    if (globeTxtEl) {
      if (!cfg.showText) {
        globeTxtEl.style.opacity = '0';
      } else {
        const gActive = c >= 4.90 && c <= 7.95;
        const txtOp = gActive && c >= 5.35 ? Math.max(0, 1 - easeIn((c - 7.45) / 0.45)) : 0;
        globeTxtEl.style.opacity = txtOp.toFixed(2);
        globeTxtEl.style.top = `${clamp(cfg.textY, 15, 65)}%`;
        globeTxtEl.style.fontSize = `${(13.5 * clamp(cfg.textSize, 55, 190) / 100).toFixed(1)}px`;
        globeTxtEl.style.color = cfg.textColor || '#f20d0d';
        const tGlow = clamp(cfg.textGlowIntensity, 0, 150) / 100;
        globeTxtEl.style.textShadow = tGlow > 0
          ? `0 0 ${(18 * tGlow).toFixed(1)}px ${hexToRgba(cfg.textGlowColor, Math.min(0.95, 0.75 * tGlow))}`
          : 'none';
        globeTxtEl.style.transform = 'translateY(-50%)';
        renderHeadline(globeTxtEl, cfg.globeHeadline, Math.max(0, c - 5.35), cfg, easeOut);
      }
    }

    if (fxContainer && !fxContainer._rgGlobeStageWired) {
      fxContainer._rgGlobeStageWired = true;
      fxContainer.addEventListener('click', (e) => {
        const hitTxt = e.target.closest('[data-layer-id="globe-headline"]');
        const hitGlobe = e.target.closest('[data-layer-id="globe-sphere"]');
        if (hitTxt) {
          const inp = document.querySelector('#modal-top-template-customizer [data-globe-key="globeHeadline"]');
          if (inp) { inp.focus(); inp.select?.(); }
        } else if (hitGlobe) {
          const sel = document.querySelector('#modal-top-template-customizer [data-globe-key="globeSpinDir"]');
          if (sel) sel.focus();
        }
      });
      fxContainer.addEventListener('dblclick', (e) => {
        const hitTxt = e.target.closest('[data-layer-id="globe-headline"]');
        if (!hitTxt) return;
        const cur = getConfig().globeHeadline || 'FOR ALMOST NOTHING.';
        const edited = window.prompt('Edit Headline Text:', cur);
        if (edited !== null) setPatch({ globeHeadline: edited });
      });
    }
  }

  function makeCard(title, subtitle, bodyHtml) {
    const card = document.createElement('div');
    card.className = 'rg-inspector-section';
    card.innerHTML = `
      <div class="rg-section-header">
        <span class="rg-section-title">${title}</span>
        ${subtitle ? `<span class="rg-section-subtitle">${subtitle}</span>` : ''}
      </div>
      ${bodyHtml}
    `;
    return card;
  }

  function sliderHtml(key, label, value, min, max, step, unit) {
    return `
      <div class="rg-slider-row">
        <div class="rg-slider-header">
          <span>${label}</span>
          <span class="rg-slider-val" data-globe-out="${key}">${value}${unit}</span>
        </div>
        <input type="range" class="rg-range" data-globe-key="${key}" data-globe-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}">
      </div>
    `;
  }

  function wireControls(root) {
    root.querySelectorAll('[data-globe-key]').forEach(el => {
      const key = el.dataset.globeKey;
      const unit = el.dataset.globeUnit || '';
      const evt = (el.type === 'text' || el.type === 'range' || el.type === 'color') ? 'input' : 'change';
      el.addEventListener(evt, () => {
        let val;
        if (el.type === 'checkbox') val = el.checked;
        else if (el.type === 'range' || el.type === 'number') val = Number(el.value);
        else val = el.value;
        const out = root.querySelector(`[data-globe-out="${key}"]`);
        if (out) out.textContent = val + unit;
        setPatch({ [key]: val });
      });
    });

    root.querySelectorAll('[data-globe-bg-preset]').forEach(sel => {
      sel.addEventListener('change', () => {
        const p = BG_PRESETS[sel.value] || BG_PRESETS.crimson;
        const next = setPatch({ bgPreset: sel.value, bgColor1: p.bgColor1, bgColor2: p.bgColor2, bgColor3: p.bgColor3 });
        ['bgColor1', 'bgColor2', 'bgColor3'].forEach(k => {
          const inp = root.querySelector(`[data-globe-key="${k}"]`);
          if (inp) inp.value = next[k];
        });
      });
    });

    const upload = root.querySelector('[data-globe-upload]');
    upload?.addEventListener('change', () => {
      const file = upload.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setPatch({ globeUrl: reader.result, showGlobe: true });
      };
      reader.readAsDataURL(file);
    });

    root.querySelector('[data-globe-reset-img]')?.addEventListener('click', () => {
      setPatch({ globeUrl: DEFAULTS.globeUrl, showGlobe: true });
    });
  }

  function inspectorPanes(panes) {
    const cfg = getConfig();

    const quickSpinAndStyleCard = makeCard(
      'Spin, Headline & Quick Style',
      'Tap any element on stage or adjust spin, text, halo, and backdrop here.',
      `
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Headline Text</span>
          <input type="text" class="rg-input" data-globe-key="globeHeadline" value="${String(cfg.globeHeadline || '').replace(/"/g, '&quot;')}">
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Spin Direction</span>
            <select class="rg-select" data-globe-key="globeSpinDir">
              <option value="cw" ${cfg.globeSpinDir === 'cw' ? 'selected' : ''}>Left → Right</option>
              <option value="ccw" ${cfg.globeSpinDir === 'ccw' ? 'selected' : ''}>Right → Left</option>
            </select>
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Text Animation</span>
            <select class="rg-select" data-globe-key="textAnim">
              <option value="wavy-flat" ${cfg.textAnim === 'wavy-flat' ? 'selected' : ''}>Wavy-to-Flat</option>
              <option value="wave-loop" ${cfg.textAnim === 'wave-loop' ? 'selected' : ''}>Wave Loop</option>
              <option value="slide-up" ${cfg.textAnim === 'slide-up' ? 'selected' : ''}>Slide Up</option>
              <option value="fade" ${cfg.textAnim === 'fade' ? 'selected' : ''}>Fade</option>
              <option value="static" ${cfg.textAnim === 'static' ? 'selected' : ''}>Static</option>
            </select>
          </label>
        </div>
        ${sliderHtml('globeSpinSpeed', 'Spin Speed', cfg.globeSpinSpeed, 0, 90, 1, '°/s')}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:8px 0;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Text Color</span>
            <input type="color" data-globe-key="textColor" value="${cfg.textColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Globe Halo</span>
            <input type="color" data-globe-key="haloColor" value="${cfg.haloColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Background</span>
            <input type="color" data-globe-key="bgColor1" value="${cfg.bgColor1}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
        </div>
        ${sliderHtml('haloIntensity', 'Globe Halo Intensity', cfg.haloIntensity, 0, 200, 5, '%')}
        ${sliderHtml('vignette', 'Edge Vignette', cfg.vignette, 0, 100, 1, '%')}
      `
    );
    panes.content.appendChild(quickSpinAndStyleCard);
    wireControls(quickSpinAndStyleCard);

    const contentCard = makeCard(
      'Globe & Preceding Transition',
      'Customize headline sizing, globe image, and unified lead-in beat.',
      `
        <label style="display:flex;align-items:center;justify-content:space-between;margin:6px 0 8px;font-size:12px;color:#e2e8f0;cursor:pointer;">
          <span>Show Headline</span>
          <input type="checkbox" data-globe-key="showText" ${cfg.showText ? 'checked' : ''}>
        </label>
        ${sliderHtml('textSize', 'Headline Size', cfg.textSize, 55, 190, 5, '%')}
        ${sliderHtml('textY', 'Headline Vertical Position', cfg.textY, 15, 65, 0.5, '%')}
        <label style="display:flex;align-items:center;justify-content:space-between;margin:10px 0 8px;font-size:12px;color:#e2e8f0;cursor:pointer;">
          <span>Show Spinning Globe</span>
          <input type="checkbox" data-globe-key="showGlobe" ${cfg.showGlobe ? 'checked' : ''}>
        </label>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
          <label style="flex:1;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#e2e8f0;font-size:11.5px;font-weight:600;text-align:center;cursor:pointer;">
            Replace Globe Image
            <input type="file" data-globe-upload accept="image/*" style="display:none;">
          </label>
          <button type="button" data-globe-reset-img style="padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);background:transparent;color:#94a3b8;font-size:11.5px;cursor:pointer;">Reset</button>
        </div>
        <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:10px;margin-top:6px;">
          <label style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:12px;color:#e2e8f0;cursor:pointer;">
            <span>Include Preceding Transition Beat</span>
            <input type="checkbox" data-globe-key="includeLeadIn" ${cfg.includeLeadIn ? 'checked' : ''}>
          </label>
          ${sliderHtml('leadInSec', 'Preceding Lead-In Duration', cfg.leadInSec, 0, 2.0, 0.1, 's')}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
            <label style="display:grid;gap:4px;">
              <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Left Tag</span>
              <input type="text" class="rg-input" data-globe-key="prod1Price" value="${String(cfg.prod1Price || '').replace(/"/g, '&quot;')}">
            </label>
            <label style="display:grid;gap:4px;">
              <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Right Tag</span>
              <input type="text" class="rg-input" data-globe-key="prod2Price" value="${String(cfg.prod2Price || '').replace(/"/g, '&quot;')}">
            </label>
          </div>
        </div>
      `
    );
    panes.content.appendChild(contentCard);
    wireControls(contentCard);

    const motionCard = makeCard(
      'Spin & Text Animation',
      'Control spin direction (Left/Right), velocity, and headline animation.',
      `
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Globe Spin Direction</span>
          <select class="rg-select" data-globe-key="globeSpinDir">
            <option value="cw" ${cfg.globeSpinDir === 'cw' ? 'selected' : ''}>Left to Right (Clockwise)</option>
            <option value="ccw" ${cfg.globeSpinDir === 'ccw' ? 'selected' : ''}>Right to Left (Counter-Clockwise)</option>
          </select>
        </label>
        ${sliderHtml('globeSpinSpeed', 'Spin Speed', cfg.globeSpinSpeed, 0, 90, 1, '°/s')}
        ${sliderHtml('globeScale', 'Globe Size', cfg.globeScale, 50, 140, 2, '%')}
        ${sliderHtml('globeY', 'Globe Vertical Position', cfg.globeY, 30, 80, 0.5, '%')}
        <label class="rg-field-row" style="display:grid;gap:4px;margin:10px 0 8px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Headline Animation</span>
          <select class="rg-select" data-globe-key="textAnim">
            <option value="wavy-flat" ${cfg.textAnim === 'wavy-flat' ? 'selected' : ''}>Wavy-to-Flat Reveal</option>
            <option value="wave-loop" ${cfg.textAnim === 'wave-loop' ? 'selected' : ''}>Continuous Wave</option>
            <option value="slide-up" ${cfg.textAnim === 'slide-up' ? 'selected' : ''}>Slide Up</option>
            <option value="fade" ${cfg.textAnim === 'fade' ? 'selected' : ''}>Clean Fade</option>
            <option value="static" ${cfg.textAnim === 'static' ? 'selected' : ''}>Static</option>
          </select>
        </label>
        ${sliderHtml('textWaveSpeed', 'Text Animation Speed', cfg.textWaveSpeed, 0.4, 2.5, 0.1, 'x')}
      `
    );
    panes.motion.appendChild(motionCard);
    wireControls(motionCard);

    const lookCard = makeCard(
      'Background, Halo & Text Style',
      'Customize backdrop gradient, globe halo glow, and headline colors.',
      `
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Background Preset</span>
          <select class="rg-select" data-globe-bg-preset>
            ${Object.entries(BG_PRESETS).map(([k, v]) => `<option value="${k}" ${cfg.bgPreset === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Inner</span>
            <input type="color" data-globe-key="bgColor1" value="${cfg.bgColor1}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Mid</span>
            <input type="color" data-globe-key="bgColor2" value="${cfg.bgColor2}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Outer</span>
            <input type="color" data-globe-key="bgColor3" value="${cfg.bgColor3}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
        </div>
        ${sliderHtml('bgCenterX', 'Backdrop Glow X', cfg.bgCenterX, 0, 100, 1, '%')}
        ${sliderHtml('bgCenterY', 'Backdrop Glow Y', cfg.bgCenterY, 0, 100, 1, '%')}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Halo</span>
            <input type="color" data-globe-key="haloColor" value="${cfg.haloColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Text</span>
            <input type="color" data-globe-key="textColor" value="${cfg.textColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:10.5px;color:#cbd5e1;">Text Glow</span>
            <input type="color" data-globe-key="textGlowColor" value="${cfg.textGlowColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;cursor:pointer;">
          </label>
        </div>
        ${sliderHtml('haloIntensity', 'Globe Halo Intensity', cfg.haloIntensity, 0, 200, 5, '%')}
        ${sliderHtml('haloSize', 'Globe Halo Spread', cfg.haloSize, 0, 48, 1, 'px')}
        ${sliderHtml('textGlowIntensity', 'Text Glow Intensity', cfg.textGlowIntensity, 0, 150, 5, '%')}
      `
    );
    panes.look.appendChild(lookCard);
    wireControls(lookCard);

    const fxCard = makeCard(
      'Vignette & Shading',
      'Fine-tune edge vignette, backdrop shade, and globe contrast.',
      `
        ${sliderHtml('vignette', 'Edge Vignette', cfg.vignette, 0, 100, 1, '%')}
        ${sliderHtml('vignetteSize', 'Vignette Radius', cfg.vignetteSize, 25, 90, 1, '%')}
        ${sliderHtml('globeShade', 'Top/Bottom Shade', cfg.globeShade, 0, 80, 1, '%')}
        ${sliderHtml('globeBrightness', 'Globe Brightness', cfg.globeBrightness, 40, 160, 2, '%')}
        ${sliderHtml('globeContrast', 'Globe Contrast', cfg.globeContrast, 60, 170, 2, '%')}
      `
    );
    panes.effects.appendChild(fxCard);
    wireControls(fxCard);
  }

  window.RegaarderGlobeScene = {
    TPL_ID,
    DEFAULTS,
    getConfig,
    setPatch,
    applyStage,
    inspectorPanes
  };
})();

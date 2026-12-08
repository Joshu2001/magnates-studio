/**
 * Granular 4-Tab Inspector & Continuous 5-Scene Stage Engine for Paper-Based
 * (magnates-media-paper-blueprint).
 */
(function () {
  'use strict';

  const TPL_ID = 'magnates-media-paper-blueprint';

  const BG_PRESETS = {
    crimson: { label: 'Crimson Radial', bgColor1: '#a51616', bgColor2: '#5f0a0a', bgColor3: '#050101' },
    obsidian: { label: 'Deep Obsidian', bgColor1: '#1e293b', bgColor2: '#0f172a', bgColor3: '#020617' },
    midnight: { label: 'Midnight Blue', bgColor1: '#1d4ed8', bgColor2: '#0f172a', bgColor3: '#020617' },
    emerald: { label: 'Emerald Dark', bgColor1: '#047857', bgColor2: '#064e3b', bgColor3: '#020c09' }
  };

  const DEFAULTS = {
    wavyLine1: 'ONE OF THE STRANGEST BUSINESSES',
    wavyLine2: 'ON THE INTERNET.',
    prod1Price: '$2.00',
    prod2Price: '$5.00',
    globeHeadline: 'FOR ALMOST NOTHING.',
    counterTarget: '$1,000,000',
    subcaption: 'Advertising Those Product.',
    articleKicker: 'Global Business',
    articleLine1: 'Temu Emerges as the Biggest',
    articleHighlight: 'Shopping App in the U.S.',
    logoUrl: '/temu_logo_cutout.png',
    prod1Url: '/temu_product_left.png',
    prod2Url: '/temu_product_right.png',
    globeUrl: '/globe_atlantic_clean.svg',
    leftSilUrl: '/silhouette_standing_phone.png',
    rightSilUrl: '/silhouette_sitting_phone.png',
    capitolUrl: '/capitol_dome_cutout.png',
    officeUrl: '/temu_boardroom_office.png',
    textScale: 125,
    seqSpeed: 1.0,
    logoDir: 'up',
    unfurlDir: 'center',
    globeSpinDir: 'cw',
    globeSpinSpeed: 22,
    silDir: 'split',
    hlDir: 'ltr',
    bgPreset: 'crimson',
    bgColor1: '#a51616',
    bgColor2: '#5f0a0a',
    bgColor3: '#050101',
    textColor: '#f20d0d',
    hlColor: '#b91c1c',
    hlOpacity: 88,
    cardOuterColor: '#5a0001',
    cardInnerColor: '#800001',
    glowColor: '#ff1e1e',
    glowIntensity: 85,
    shadowDepth: 75,
    vignette: 36,
    vignetteSize: 60,
    noiseGrain: 14,
    prodVeil: 32,
    backdropShade: 15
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
    if (window.topCustomizerState?.currentTpl?.id === TPL_ID) {
      const spd = clamp(Number(next.seqSpeed) || 1, 0.4, 2.5);
      window.topCustomizerState.duration = Number((16.0 / spd).toFixed(1));
    }
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage && typeof window.stepTemplateHoverPreview === 'function') {
      const t = Number(window.topCustomizerState?.currentTime) || 0.5;
      window.stepTemplateHoverPreview(stage, TPL_ID, t);
    }
    document.querySelectorAll('[data-pb-key]').forEach(el => {
      const k = el.dataset.pbKey;
      if (Object.prototype.hasOwnProperty.call(patch, k) && document.activeElement !== el) {
        if (el.type === 'checkbox') el.checked = Boolean(next[k]);
        else el.value = next[k];
        const out = el.closest('.rg-slider-row')?.querySelector(`[data-pb-out="${k}"]`);
        if (out) out.textContent = next[k] + (el.dataset.pbUnit || '');
      }
    });
    return next;
  }

  function syncTextAndAssets(fxContainer, tplId, cfg) {
    const q = sel => fxContainer?.querySelector(sel);
    const scale = clamp(Number(cfg.textScale) || 125, 70, 180) / 100;

    const w1 = q(`#fx-bp-wavy1-${tplId}`);
    const w2 = q(`#fx-bp-wavy2-${tplId}`);
    if (w1) {
      w1.textContent = cfg.wavyLine1 || DEFAULTS.wavyLine1;
      w1.style.fontSize = `${(12 * scale).toFixed(1)}px`;
      w1.style.color = cfg.textColor || '#ef4444';
    }
    if (w2) {
      w2.textContent = cfg.wavyLine2 || DEFAULTS.wavyLine2;
      w2.style.fontSize = `${(12 * scale).toFixed(1)}px`;
      w2.style.color = cfg.textColor || '#ef4444';
    }

    const p1 = q(`#fx-bp-prod1-pill-${tplId}`);
    const p2 = q(`#fx-bp-prod2-pill-${tplId}`);
    if (p1) { p1.textContent = cfg.prod1Price; p1.style.fontSize = `${(10 * scale).toFixed(1)}px`; p1.style.color = cfg.textColor; }
    if (p2) { p2.textContent = cfg.prod2Price; p2.style.fontSize = `${(10 * scale).toFixed(1)}px`; p2.style.color = cfg.textColor; }

    const gt = q(`#fx-bp-globe-txt-${tplId}`);
    if (gt) {
      gt.style.fontSize = `${(15.5 * scale).toFixed(1)}px`;
      gt.style.color = cfg.textColor;
    }

    const cnt = q(`#fx-bp-counter-${tplId}`);
    const sub = q(`#fx-bp-sub-${tplId}`);
    if (cnt) { cnt.style.fontSize = `${(32 * scale).toFixed(1)}px`; cnt.style.color = cfg.textColor; }
    if (sub) { sub.textContent = cfg.subcaption; sub.style.fontSize = `${(11 * scale).toFixed(1)}px`; }

    const art = q(`#fx-bp-article-${tplId}`);
    if (art) {
      const kickerEl = art.querySelector('[data-pb-art-kicker]');
      const line1El = art.querySelector('[data-pb-art-line1]');
      const hlTxtEl = art.querySelector('[data-pb-art-hltext]');
      const hlBar = q(`#fx-bp-hl-${tplId}`);
      if (kickerEl) { kickerEl.textContent = cfg.articleKicker; kickerEl.style.fontSize = `${(9.5 * scale).toFixed(1)}px`; }
      if (line1El) { line1El.textContent = cfg.articleLine1; line1El.style.fontSize = `${(13.5 * scale).toFixed(1)}px`; }
      if (hlTxtEl) { hlTxtEl.textContent = cfg.articleHighlight; hlTxtEl.style.fontSize = `${(13.5 * scale).toFixed(1)}px`; }
      if (hlBar) hlBar.style.background = hexToRgba(cfg.hlColor, clamp(cfg.hlOpacity, 10, 100) / 100);
    }

    const setImg = (sel, url) => {
      const el = q(sel);
      if (el && url && el.getAttribute('src') !== url) el.src = url;
    };
    setImg(`#fx-bp-logo-${tplId}`, cfg.logoUrl);
    setImg(`#fx-bp-prod1-${tplId} img`, cfg.prod1Url);
    setImg(`#fx-bp-prod2-${tplId} img`, cfg.prod2Url);
    setImg(`#fx-bp-globe-${tplId}`, cfg.globeUrl);
    setImg(`#fx-bp-left-${tplId}`, cfg.leftSilUrl);
    setImg(`#fx-bp-right-${tplId}`, cfg.rightSilUrl);
    setImg(`#fx-bp-capitol-${tplId}`, cfg.capitolUrl);
    setImg(`#fx-bp-office-${tplId}`, cfg.officeUrl);

    const p1Card = q(`#fx-bp-prod1-img-${tplId}`);
    const p2Card = q(`#fx-bp-prod2-img-${tplId}`);
    if (p1Card) {
      p1Card.style.background = cfg.cardOuterColor;
      if (p1Card.firstElementChild) p1Card.firstElementChild.style.background = cfg.cardInnerColor;
    }
    if (p2Card) {
      p2Card.style.background = cfg.cardOuterColor;
      if (p2Card.firstElementChild) p2Card.firstElementChild.style.background = cfg.cardInnerColor;
    }
    const veilEl = q(`#fx-bp-prod1-veil-${tplId}`);
    if (veilEl) veilEl.style.opacity = (clamp(cfg.prodVeil, 0, 85) / 100).toFixed(2);

    const bgEl = q(`#fx-bp-bg-${tplId}`);
    if (bgEl) {
      bgEl.style.background = `radial-gradient(circle at 22% 28%, ${cfg.bgColor1} 0%, ${cfg.bgColor2} 44%, ${cfg.bgColor3} 92%)`;
    }
    const vigEl = q(`#fx-bp-vignette-${tplId}`);
    if (vigEl) {
      const vigA = clamp(cfg.vignette, 0, 100) / 100;
      const shadeA = clamp(cfg.backdropShade, 0, 80) / 100;
      const rad = clamp(cfg.vignetteSize, 25, 90);
      vigEl.style.background = `radial-gradient(ellipse at 50% 50%, transparent ${rad * 0.45}%, rgba(0,0,0,${(vigA * 0.88).toFixed(3)}) 100%), linear-gradient(180deg, rgba(0,0,0,${(shadeA * 0.35).toFixed(3)}) 0%, transparent 45%, rgba(0,0,0,${(shadeA * 0.65).toFixed(3)}) 100%)`;
    }
    const grainEl = q(`#fx-bp-grain-${tplId}`);
    if (grainEl) {
      grainEl.style.opacity = (clamp(cfg.noiseGrain, 0, 100) / 100 * 0.48).toFixed(3);
    }
  }

  function applyStage(fxContainer, tplId, t, helpers) {
    const cfg = getConfig();
    syncTextAndAssets(fxContainer, tplId, cfg);

    const {
      easeOut, easeIn, logoEl, wavyWrapEl, wavy1El, wavy2El,
      prod1Wrap, prod1Img, prod1Pill, prod2Wrap, prod2Img, prod2Pill,
      globeEl, globeTxtEl, counterWrapEl, counterEl, leftEl, rightEl,
      officeEl, artEl, hlEl, capEl, renderGlobeWavyHeadlineSpans
    } = helpers;

    const spd = clamp(Number(cfg.seqSpeed) || 1, 0.4, 2.5);
    const c = (t * spd) % 16.0;
    const glowAmt = clamp(cfg.glowIntensity, 0, 150) / 100;
    const shadowAmt = clamp(cfg.shadowDepth, 0, 150) / 100;
    const shadowStr = shadowAmt > 0 ? `drop-shadow(0 ${(10 * shadowAmt).toFixed(1)}px ${(20 * shadowAmt).toFixed(1)}px rgba(0,0,0,${Math.min(0.95, 0.65 * shadowAmt).toFixed(2)}))` : '';
    const glowStr = glowAmt > 0 ? `drop-shadow(0 0 ${(18 * glowAmt).toFixed(1)}px ${hexToRgba(cfg.glowColor, Math.min(0.95, 0.72 * glowAmt))})` : '';
    const combinedFilter = [glowStr, shadowStr].filter(Boolean).join(' ') || 'none';

    // Scene 1: Logo & Wavy Hook (0 .. 4.9s)
    const riseP = easeOut((c - 0.20) / 0.40);
    const shiftLeftP = easeOut((c - 0.90) / 0.45);
    const shiftRightP = easeOut((c - 2.35) / 0.45);
    const moveUpOutP = easeIn((c - 4.85) / 0.55);

    if (logoEl) {
      const netLeft = shiftLeftP * (1 - shiftRightP);
      let entryX = 0;
      let entryY = 0;
      let entryScale = 1;
      const d = 1 - riseP;
      if (cfg.logoDir === 'down') entryY = -d * 180;
      else if (cfg.logoDir === 'ltr') entryX = -d * 220;
      else if (cfg.logoDir === 'rtl') entryX = d * 220;
      else if (cfg.logoDir === 'zoom') entryScale = 0.35 + riseP * 0.65;
      else entryY = d * 180;

      const tx = -50 - netLeft * 136 + entryX;
      const ty = -50 + entryY - moveUpOutP * 220;
      const op = Math.max(0, Math.min(1, (c < 0.20 ? 0 : riseP * 1.3) * (1 - moveUpOutP * 1.1)));
      logoEl.style.transform = `translate(${tx.toFixed(1)}%, ${ty.toFixed(1)}%) scale(${entryScale.toFixed(2)})`;
      logoEl.style.opacity = op.toFixed(2);
      logoEl.style.filter = combinedFilter;
    }

    if (wavyWrapEl && wavy1El && wavy2El) {
      const l1P = easeOut((c - 1.05) / 0.40);
      const l2P = easeOut((c - 1.45) / 0.50);
      wavyWrapEl.style.opacity = (Math.min(1, l1P) * (1 - shiftRightP)).toFixed(2);
      wavyWrapEl.style.clipPath = shiftRightP > 0.01 ? `inset(0% 0% 0% ${(shiftRightP * 65).toFixed(1)}%)` : 'none';
      wavy1El.style.transform = `translateX(${((1 - l1P) * 16).toFixed(1)}px)`;
      wavy2El.style.transform = `translateY(${((1 - l2P) * 18 + Math.sin(l2P * Math.PI) * -4).toFixed(1)}px)`;
      wavy2El.style.opacity = l2P.toFixed(2);
    }

    // Scene 2: Products Unfurl (2.75 .. 5.4s)
    const unfurlClip = (p) => {
      const r = (1 - p) * 100;
      if (cfg.unfurlDir === 'ltr') return `inset(0% ${r.toFixed(1)}% 0% 0% round 8px)`;
      if (cfg.unfurlDir === 'rtl') return `inset(0% 0% 0% ${r.toFixed(1)}% round 8px)`;
      if (cfg.unfurlDir === 'ttb') return `inset(0% 0% ${r.toFixed(1)}% 0% round 8px)`;
      if (cfg.unfurlDir === 'btt') return `inset(${r.toFixed(1)}% 0% 0% 0% round 8px)`;
      return `inset(${(r * 0.5).toFixed(1)}% 0% ${(r * 0.5).toFixed(1)}% 0% round 8px)`;
    };
    if (prod1Wrap && prod1Img && prod1Pill) {
      const c1P = easeOut((c - 2.80) / 0.38);
      const p1P = easeOut((c - 3.20) / 0.35);
      prod1Wrap.style.opacity = (c > 2.75 ? Math.max(0, 1 - moveUpOutP * 1.15) : 0).toFixed(2);
      prod1Wrap.style.transform = `translateY(${(-moveUpOutP * 135).toFixed(1)}%)`;
      prod1Wrap.style.filter = shadowStr || 'none';
      prod1Img.style.clipPath = unfurlClip(c1P);
      prod1Pill.style.clipPath = `inset(0% ${((1 - p1P) * 50).toFixed(1)}% 0% ${((1 - p1P) * 50).toFixed(1)}% round 999px)`;
    }
    if (prod2Wrap && prod2Img && prod2Pill) {
      const c2P = easeOut((c - 3.65) / 0.38);
      const p2P = easeOut((c - 4.05) / 0.35);
      prod2Wrap.style.opacity = (c > 3.60 ? Math.max(0, 1 - moveUpOutP * 1.15) : 0).toFixed(2);
      prod2Wrap.style.transform = `translateY(${(-moveUpOutP * 135).toFixed(1)}%)`;
      prod2Wrap.style.filter = shadowStr || 'none';
      prod2Img.style.clipPath = unfurlClip(c2P);
      prod2Pill.style.clipPath = `inset(0% ${((1 - p2P) * 50).toFixed(1)}% 0% ${((1 - p2P) * 50).toFixed(1)}% round 999px)`;
    }

    // Scene 3: Spinning Earth Globe & Headline (4.90 .. 7.95s)
    if (globeEl && globeTxtEl) {
      const gInP = easeOut((c - 4.95) / 0.55);
      const gOutP = easeIn((c - 7.35) / 0.55);
      const gActive = c >= 4.90 && c <= 7.95;
      globeEl.style.opacity = gActive ? Math.max(0, Math.min(1, gInP * 1.4) * (1 - gOutP * 1.1)).toFixed(2) : '0';
      const gy = (1 - gInP) * 58 + gOutP * 65;
      const spinSign = cfg.globeSpinDir === 'ccw' ? -1 : 1;
      const rot = Math.max(0, c - 4.90) * (Number(cfg.globeSpinSpeed) || 22) * spinSign;
      globeEl.style.transform = `translate(-50%, ${gy.toFixed(1)}%) rotate(${rot.toFixed(1)}deg)`;
      globeEl.style.filter = combinedFilter;

      if (typeof renderGlobeWavyHeadlineSpans === 'function') {
        renderGlobeWavyHeadlineSpans(globeTxtEl, cfg.globeHeadline || DEFAULTS.globeHeadline, Math.max(0, c - 5.45));
      }
      globeTxtEl.style.opacity = (gActive && c >= 5.45 ? Math.max(0, 1 - easeIn((c - 7.45) / 0.45)) : 0).toFixed(2);
    }

    // Scene 4: $1M Counter & Silhouettes (7.45 .. 12.2s)
    if (c >= 7.45 && c < 12.25) {
      const sb = c - 7.45;
      const fadeP = easeIn((sb - 4.05) / 0.65);
      if (counterWrapEl && counterEl) {
        counterWrapEl.style.opacity = (1 - fadeP).toFixed(2);
        const rawTarget = String(cfg.counterTarget || '$1,000,000');
        const numMatch = rawTarget.replace(/[^0-9]/g, '');
        const maxNum = numMatch ? parseInt(numMatch, 10) : 1000000;
        const startNum = Math.round(maxNum * 0.85);
        const val = Math.floor(startNum + easeOut(Math.min(1, sb / 1.05)) * (maxNum - startNum));
        counterEl.textContent = (rawTarget.startsWith('$') ? '$' : '') + val.toLocaleString('en-US');
      }
      const silMove = (el, inP, outP, isLeft) => {
        if (!el) return;
        let tx = 0;
        let ty = 0;
        if (cfg.silDir === 'ltr') {
          tx = (1 - inP) * -140 + outP * 140;
        } else if (cfg.silDir === 'rtl') {
          tx = (1 - inP) * 140 + outP * -140;
        } else if (cfg.silDir === 'down') {
          ty = (1 - inP) * -120 + outP * 120;
        } else if (cfg.silDir === 'up') {
          ty = (1 - inP) * 120 + outP * -120;
        } else {
          tx = isLeft ? ((1 - inP) * -130 + outP * -140) : (outP * 240);
          ty = isLeft ? 0 : ((1 - inP) * 120);
        }
        el.style.transform = `translate(${tx.toFixed(1)}%, ${ty.toFixed(1)}%)`;
        el.style.opacity = Math.max(0, Math.min(1, inP * (1 - outP))).toFixed(2);
        el.style.filter = combinedFilter;
      };
      silMove(leftEl, easeOut((sb - 0.70) / 0.42), easeIn((sb - 3.30) / 0.45), true);
      silMove(rightEl, easeOut((sb - 0.82) / 0.42), easeIn((sb - 3.55) / 0.45), false);
    } else {
      if (counterWrapEl) counterWrapEl.style.opacity = '0';
      if (leftEl) leftEl.style.opacity = '0';
      if (rightEl) rightEl.style.opacity = '0';
    }

    // Scene 5: Article Highlight, Capitol Rise & Office Zoom-Out (12.1 .. 16.0s)
    if (c >= 12.10) {
      const s5 = c - 12.10;
      const inP = easeOut(s5 / 0.45);
      const tCut = 2.15;
      const inArticle = s5 < tCut;
      if (officeEl) {
        if (inArticle) {
          officeEl.style.opacity = '0';
        } else {
          const zProg = Math.min(1, (s5 - tCut) / 1.45);
          const sc = 3.2 - zProg * 2.2;
          officeEl.style.opacity = Math.min(1, (s5 - tCut) / 0.25).toFixed(2);
          officeEl.style.transform = `scale(${sc.toFixed(3)})`;
        }
      }
      if (artEl) {
        const exitP = easeIn((s5 - tCut) / 1.1);
        artEl.style.opacity = (inP * (1 - exitP * 0.65)).toFixed(2);
        artEl.style.transform = `translate(-50%, ${(-exitP * 28).toFixed(1)}%)`;
      }
      if (hlEl) {
        const hlP = easeOut((s5 - 0.45) / 0.65);
        if (cfg.hlDir === 'rtl') {
          hlEl.style.left = 'auto';
          hlEl.style.right = '-2px';
        } else if (cfg.hlDir === 'center') {
          hlEl.style.left = `${((1 - hlP) * 50).toFixed(1)}%`;
        } else {
          hlEl.style.right = 'auto';
          hlEl.style.left = '-2px';
        }
        hlEl.style.width = `${(hlP * 102).toFixed(1)}%`;
      }
      if (capEl) {
        const capRise = easeOut((s5 - 0.25) / 0.65);
        const capExit = easeIn((s5 - tCut) / 1.1);
        capEl.style.opacity = (capRise * (1 - capExit * 0.45)).toFixed(2);
        capEl.style.transform = `translateY(${((1 - capRise) * 45 + capExit * 105).toFixed(1)}%)`;
        capEl.style.filter = shadowStr || 'none';
      }
    } else {
      if (officeEl) officeEl.style.opacity = '0';
      if (artEl) artEl.style.opacity = '0';
      if (capEl) capEl.style.opacity = '0';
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
          <span class="rg-slider-val" data-pb-out="${key}">${value}${unit}</span>
        </div>
        <input type="range" class="rg-range" data-pb-key="${key}" data-pb-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}">
      </div>
    `;
  }

  function replaceRow(assetKey, label) {
    return `
      <div style="display:flex;gap:6px;align-items:center;">
        <label style="flex:1;padding:5px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#e2e8f0;font-size:11px;font-weight:600;text-align:center;cursor:pointer;">
          Replace ${label}
          <input type="file" data-pb-upload="${assetKey}" accept="image/*" style="display:none;">
        </label>
        <button type="button" data-pb-reset-asset="${assetKey}" style="padding:5px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.1);background:transparent;color:#94a3b8;font-size:11px;cursor:pointer;">Reset</button>
      </div>
    `;
  }

  function wireControls(root) {
    root.querySelectorAll('[data-pb-key]').forEach(el => {
      const key = el.dataset.pbKey;
      const unit = el.dataset.pbUnit || '';
      const evt = (el.type === 'text' || el.type === 'range' || el.type === 'color') ? 'input' : 'change';
      el.addEventListener(evt, () => {
        let val;
        if (el.type === 'checkbox') val = el.checked;
        else if (el.type === 'range' || el.type === 'number') val = Number(el.value);
        else val = el.value;
        const out = root.querySelector(`[data-pb-out="${key}"]`);
        if (out) out.textContent = val + unit;
        setPatch({ [key]: val });
      });
    });

    root.querySelectorAll('[data-pb-bg-preset]').forEach(sel => {
      sel.addEventListener('change', () => {
        const p = BG_PRESETS[sel.value] || BG_PRESETS.crimson;
        const next = setPatch({ bgPreset: sel.value, bgColor1: p.bgColor1, bgColor2: p.bgColor2, bgColor3: p.bgColor3 });
        ['bgColor1', 'bgColor2', 'bgColor3'].forEach(k => {
          const inp = root.querySelector(`[data-pb-key="${k}"]`);
          if (inp) inp.value = next[k];
        });
      });
    });

    root.querySelectorAll('[data-pb-upload]').forEach(upload => {
      upload.addEventListener('change', () => {
        const file = upload.files?.[0];
        const key = upload.dataset.pbUpload;
        if (!file || !key) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') setPatch({ [key]: reader.result });
        };
        reader.readAsDataURL(file);
      });
    });

    root.querySelectorAll('[data-pb-reset-asset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pbResetAsset;
        if (key && DEFAULTS[key]) setPatch({ [key]: DEFAULTS[key] });
      });
    });
  }

  function inspectorPanes(panes) {
    const cfg = getConfig();
    const esc = v => String(v || '').replace(/"/g, '&quot;');

    const copyCard = makeCard(
      'Story Copy & Text Size',
      'Edit all headlines, prices, counter, and article text across the continuous flow.',
      `
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Hook Line 1</span>
          <input type="text" class="rg-input" data-pb-key="wavyLine1" value="${esc(cfg.wavyLine1)}">
        </label>
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Hook Line 2</span>
          <input type="text" class="rg-input" data-pb-key="wavyLine2" value="${esc(cfg.wavyLine2)}">
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Left Price</span>
            <input type="text" class="rg-input" data-pb-key="prod1Price" value="${esc(cfg.prod1Price)}">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Right Price</span>
            <input type="text" class="rg-input" data-pb-key="prod2Price" value="${esc(cfg.prod2Price)}">
          </label>
        </div>
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Globe Headline</span>
          <input type="text" class="rg-input" data-pb-key="globeHeadline" value="${esc(cfg.globeHeadline)}">
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Counter Target</span>
            <input type="text" class="rg-input" data-pb-key="counterTarget" value="${esc(cfg.counterTarget)}">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Subcaption</span>
            <input type="text" class="rg-input" data-pb-key="subcaption" value="${esc(cfg.subcaption)}">
          </label>
        </div>
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Article Kicker</span>
          <input type="text" class="rg-input" data-pb-key="articleKicker" value="${esc(cfg.articleKicker)}">
        </label>
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Article Line 1</span>
          <input type="text" class="rg-input" data-pb-key="articleLine1" value="${esc(cfg.articleLine1)}">
        </label>
        <label style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Highlighted Phrase</span>
          <input type="text" class="rg-input" data-pb-key="articleHighlight" value="${esc(cfg.articleHighlight)}">
        </label>
        ${sliderHtml('textScale', 'Text Size Scale', cfg.textScale, 70, 180, 5, '%')}
      `
    );
    panes.content.appendChild(copyCard);
    wireControls(copyCard);

    const assetsCard = makeCard(
      'Replaceable Cutouts & Assets',
      'Swap any logo, product, globe, silhouette, or backdrop.',
      `<div style="display:grid;gap:6px;">
        ${replaceRow('logoUrl', 'Brand Logo')}
        ${replaceRow('prod1Url', 'Left Product')}
        ${replaceRow('prod2Url', 'Right Product')}
        ${replaceRow('globeUrl', 'Earth Globe')}
        ${replaceRow('leftSilUrl', 'Left Silhouette')}
        ${replaceRow('rightSilUrl', 'Right Silhouette')}
        ${replaceRow('capitolUrl', 'Landmark Cutout')}
        ${replaceRow('officeUrl', 'Office Backdrop')}
      </div>`
    );
    panes.content.appendChild(assetsCard);
    wireControls(assetsCard);

    const motionCard = makeCard(
      'Directional Movements & Pacing',
      'Choose Left/Right/Up/Down directions for every scene.',
      `
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Logo Entry Direction</span>
          <select class="rg-select" data-pb-key="logoDir">
            <option value="up" ${cfg.logoDir === 'up' ? 'selected' : ''}>Bottom → Up</option>
            <option value="down" ${cfg.logoDir === 'down' ? 'selected' : ''}>Top → Down</option>
            <option value="ltr" ${cfg.logoDir === 'ltr' ? 'selected' : ''}>Left → Right</option>
            <option value="rtl" ${cfg.logoDir === 'rtl' ? 'selected' : ''}>Right → Left</option>
            <option value="zoom" ${cfg.logoDir === 'zoom' ? 'selected' : ''}>Zoom In</option>
          </select>
        </label>
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Product Unfurl Direction</span>
          <select class="rg-select" data-pb-key="unfurlDir">
            <option value="center" ${cfg.unfurlDir === 'center' ? 'selected' : ''}>Center-Out Split</option>
            <option value="ltr" ${cfg.unfurlDir === 'ltr' ? 'selected' : ''}>Left → Right</option>
            <option value="rtl" ${cfg.unfurlDir === 'rtl' ? 'selected' : ''}>Right → Left</option>
            <option value="ttb" ${cfg.unfurlDir === 'ttb' ? 'selected' : ''}>Top → Down</option>
            <option value="btt" ${cfg.unfurlDir === 'btt' ? 'selected' : ''}>Bottom → Up</option>
          </select>
        </label>
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Globe Spin Direction</span>
          <select class="rg-select" data-pb-key="globeSpinDir">
            <option value="cw" ${cfg.globeSpinDir === 'cw' ? 'selected' : ''}>Left → Right (Clockwise)</option>
            <option value="ccw" ${cfg.globeSpinDir === 'ccw' ? 'selected' : ''}>Right → Left (Counter-Clockwise)</option>
          </select>
        </label>
        ${sliderHtml('globeSpinSpeed', 'Globe Spin Speed', cfg.globeSpinSpeed, 0, 90, 1, '°/s')}
        <label style="display:grid;gap:4px;margin:8px 0;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Silhouette Movement</span>
          <select class="rg-select" data-pb-key="silDir">
            <option value="split" ${cfg.silDir === 'split' ? 'selected' : ''}>Outward Split</option>
            <option value="ltr" ${cfg.silDir === 'ltr' ? 'selected' : ''}>Left → Right</option>
            <option value="rtl" ${cfg.silDir === 'rtl' ? 'selected' : ''}>Right → Left</option>
            <option value="down" ${cfg.silDir === 'down' ? 'selected' : ''}>Top → Down</option>
            <option value="up" ${cfg.silDir === 'up' ? 'selected' : ''}>Bottom → Up</option>
          </select>
        </label>
        <label style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Article Highlight Sweep</span>
          <select class="rg-select" data-pb-key="hlDir">
            <option value="ltr" ${cfg.hlDir === 'ltr' ? 'selected' : ''}>Left → Right</option>
            <option value="rtl" ${cfg.hlDir === 'rtl' ? 'selected' : ''}>Right → Left</option>
            <option value="center" ${cfg.hlDir === 'center' ? 'selected' : ''}>Center Out</option>
          </select>
        </label>
        ${sliderHtml('seqSpeed', 'Sequence Speed', cfg.seqSpeed, 0.4, 2.5, 0.1, 'x')}
      `
    );
    panes.motion.appendChild(motionCard);
    wireControls(motionCard);

    const lookCard = makeCard(
      'Background, Text & Highlight Colors',
      'Customize backdrop palette, highlight color, cards, and glow.',
      `
        <label style="display:grid;gap:4px;margin-bottom:8px;">
          <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Background Preset</span>
          <select class="rg-select" data-pb-bg-preset>
            ${Object.entries(BG_PRESETS).map(([k, v]) => `<option value="${k}" ${cfg.bgPreset === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;">
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">BG Inner</span><input type="color" data-pb-key="bgColor1" value="${cfg.bgColor1}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">BG Mid</span><input type="color" data-pb-key="bgColor2" value="${cfg.bgColor2}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">BG Outer</span><input type="color" data-pb-key="bgColor3" value="${cfg.bgColor3}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;">
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">Text Color</span><input type="color" data-pb-key="textColor" value="${cfg.textColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">Highlight</span><input type="color" data-pb-key="hlColor" value="${cfg.hlColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">Object Glow</span><input type="color" data-pb-key="glowColor" value="${cfg.glowColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">Card Frame</span><input type="color" data-pb-key="cardOuterColor" value="${cfg.cardOuterColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
          <label style="display:grid;gap:4px;"><span style="font-size:10.5px;color:#cbd5e1;">Card Inner</span><input type="color" data-pb-key="cardInnerColor" value="${cfg.cardInnerColor}" style="width:100%;height:28px;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:transparent;"></label>
        </div>
        ${sliderHtml('hlOpacity', 'Highlight Opacity', cfg.hlOpacity, 15, 100, 1, '%')}
        ${sliderHtml('glowIntensity', 'Object Glow Intensity', cfg.glowIntensity, 0, 150, 5, '%')}
      `
    );
    panes.look.appendChild(lookCard);
    wireControls(lookCard);

    const fxCard = makeCard(
      'Shadow, Vignette & Noise Grain',
      'Adjust drop shadow depth, edge vignette, noise grain, and veil.',
      `
        ${sliderHtml('shadowDepth', 'Drop Shadow Depth', cfg.shadowDepth, 0, 150, 5, '%')}
        ${sliderHtml('vignette', 'Edge Vignette', cfg.vignette, 0, 100, 1, '%')}
        ${sliderHtml('vignetteSize', 'Vignette Radius', cfg.vignetteSize, 25, 90, 1, '%')}
        ${sliderHtml('noiseGrain', 'Noise Grain', cfg.noiseGrain, 0, 100, 1, '%')}
        ${sliderHtml('prodVeil', 'Product Dark Veil', cfg.prodVeil, 0, 85, 1, '%')}
        ${sliderHtml('backdropShade', 'Backdrop Shade', cfg.backdropShade, 0, 80, 1, '%')}
      `
    );
    panes.effects.appendChild(fxCard);
    wireControls(fxCard);
  }

  window.RegaarderPaperBlueprint = {
    TPL_ID,
    DEFAULTS,
    getConfig,
    setPatch,
    applyStage,
    inspectorPanes
  };
})();

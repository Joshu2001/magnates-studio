/**
 * WHIP PAN TRANSITION ENGINE — Regaarder Studio
 * Template ID: 'whip-pan'
 * Features:
 *   - True Scene A -> Whip Pan -> Scene B transition (using existing studio backdrops + upload replace)
 *   - Foreground person cutout layer on top (whips out, briefly vanishes at peak blur, whips back in)
 *   - Selectable moving layer: Cutout Only (default), Background Only, or Alternating Both
 *   - 2.5s default duration (2.0s - 5.0s adjustable)
 */
(function (global) {
  'use strict';

  const DEFAULT_CONFIG = {
    type: 'whip-pan',
    backdropImg: '/assets/whip-pan-skyline.jpg',
    backdropImgB: '/assets/ponzi-min7/opening/office.jpg',
    cutoutImg: '/portrait_cutout_clean.png',
    showCutout: true,
    cutoutScale: 100,
    motionTarget: 'cutout', // 'cutout' | 'background' | 'both'
    direction: 'left-to-right',
    whipIntensity: 1.0,
    blurAmount: 26,
    duration: 2.5
  };

  function getWhipPanDefaultConfig() {
    return Object.assign({}, DEFAULT_CONFIG);
  }
  global.getWhipPanDefaultConfig = getWhipPanDefaultConfig;

  function ensureConfig(cfg) {
    return Object.assign({}, DEFAULT_CONFIG, cfg || {});
  }

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const t = Math.max(0, Math.min(1, x));
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeInCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * t;
  }

  function easeOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - t, 3);
  }

  function tplMountWhipPanStage(stage, config) {
    if (!stage) return;
    const cfg = ensureConfig(config);

    let root = stage.querySelector('#wp-stage-root');
    if (!root) {
      stage.innerHTML = '';
      root = document.createElement('div');
      root.id = 'wp-stage-root';
      root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;background:#07090f;display:flex;align-items:flex-end;justify-content:center;';
      root.innerHTML = `
        <div id="wp-camera-rig" style="position:absolute;inset:-8%;will-change:transform,filter;">
          <img id="wp-backdrop-a" src="${cfg.backdropImg}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;" />
          <img id="wp-backdrop-b" src="${cfg.backdropImgB}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;opacity:0;" />
          <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%, rgba(8,12,24,0.08) 0%, rgba(4,6,14,0.52) 100%);pointer-events:none;"></div>
        </div>
        <div id="wp-streak-overlay" style="position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.24) 50%, transparent 100%);mix-blend-mode:screen;"></div>
        <div id="wp-cutout-wrap" style="position:relative;z-index:5;height:88%;display:flex;align-items:flex-end;justify-content:center;pointer-events:none;will-change:transform,filter,opacity;">
          <img id="wp-cutout-img" src="${cfg.cutoutImg}" alt="" style="height:100%;width:auto;max-width:100%;object-fit:contain;display:block;filter:drop-shadow(0 18px 34px rgba(0,0,0,0.68));" />
        </div>
      `;
      stage.appendChild(root);
    }

    const bgA = root.querySelector('#wp-backdrop-a');
    if (bgA && bgA.getAttribute('src') !== cfg.backdropImg) bgA.src = cfg.backdropImg;
    const bgB = root.querySelector('#wp-backdrop-b');
    if (bgB && bgB.getAttribute('src') !== cfg.backdropImgB) bgB.src = cfg.backdropImgB;
    const cut = root.querySelector('#wp-cutout-img');
    if (cut && cut.getAttribute('src') !== cfg.cutoutImg) cut.src = cfg.cutoutImg;
    stepWhipPanAnimation(stage, 0.4, cfg);
  }
  global.tplMountWhipPanStage = tplMountWhipPanStage;

  function stepWhipPanAnimation(stage, tSec, config) {
    if (!stage) return;
    const root = stage.querySelector('#wp-stage-root');
    if (!root) return;
    const cfg = ensureConfig(config);
    const dur = Math.max(2.0, cfg.duration || 2.5);
    const t = ((tSec || 0) % dur + dur) % dur;
    const normT = t / dur; // 0..1 across full transition
    const dir = cfg.direction === 'right-to-left' ? -1 : 1;
    const intensity = cfg.whipIntensity || 1.0;
    const maxBlur = cfg.blurAmount !== undefined ? cfg.blurAmount : 26;
    const target = cfg.motionTarget || 'cutout';

    const cam = root.querySelector('#wp-camera-rig');
    const bgA = root.querySelector('#wp-backdrop-a');
    const bgB = root.querySelector('#wp-backdrop-b');
    const streak = root.querySelector('#wp-streak-overlay');
    const cutoutWrap = root.querySelector('#wp-cutout-wrap');
    const cutoutImg = root.querySelector('#wp-cutout-img');

    if (cutoutWrap) cutoutWrap.style.display = cfg.showCutout === false ? 'none' : 'flex';
    if (cutoutImg && cfg.cutoutImg && cutoutImg.getAttribute('src') !== cfg.cutoutImg) cutoutImg.src = cfg.cutoutImg;
    if (bgA && cfg.backdropImg && bgA.getAttribute('src') !== cfg.backdropImg) bgA.src = cfg.backdropImg;
    if (bgB && cfg.backdropImgB && bgB.getAttribute('src') !== cfg.backdropImgB) bgB.src = cfg.backdropImgB;

    // 2.5s Scene A -> Whip Out (0.34..0.48) -> Peak Swap (0.48..0.52) -> Whip Back In on Scene B (0.52..0.68)
    let sweepNorm = 0; // 0 = centered, -1..+1 = offscreen
    let blurNorm = 0;
    let subjectOp = 1;
    let streakOp = 0;
    let showSceneB = false;

    if (normT >= 0.34 && normT < 0.49) {
      // Whip backwards/offscreen
      const p = easeInCubic((normT - 0.34) / 0.15);
      sweepNorm = p;
      blurNorm = p;
      subjectOp = 1 - Math.max(0, (p - 0.65) / 0.35);
      streakOp = p * 0.85;
    } else if (normT >= 0.49 && normT <= 0.52) {
      // Split-second disappearance at peak blur as Scene A swaps to Scene B
      sweepNorm = 1;
      blurNorm = 1;
      subjectOp = 0;
      streakOp = 0.9;
      showSceneB = normT >= 0.505;
    } else if (normT > 0.52 && normT <= 0.68) {
      // Reappear & whip back in on Scene B
      const p = easeOutBack((normT - 0.52) / 0.16);
      sweepNorm = -(1 - p);
      blurNorm = 1 - easeOutCubic((normT - 0.52) / 0.14);
      subjectOp = Math.min(1, (normT - 0.52) / 0.05);
      streakOp = (1 - (normT - 0.52) / 0.16) * 0.85;
      showSceneB = true;
    } else if (normT > 0.68) {
      showSceneB = true;
    }

    if (bgA) bgA.style.opacity = showSceneB ? '0' : '1';
    if (bgB) bgB.style.opacity = showSceneB ? '1' : '0';

    const moveBg = target === 'background' || target === 'both';
    const moveCutout = target === 'cutout' || target === 'both';

    if (cam) {
      const bgX = moveBg ? sweepNorm * 35 * dir * intensity : 0;
      const bgBlur = moveBg ? Math.abs(blurNorm) * maxBlur * intensity : 0;
      const bgScale = 1.04 + normT * 0.03;
      cam.style.transform = `translate3d(${bgX.toFixed(2)}%, 0, 0) scale(${bgScale.toFixed(3)})`;
      cam.style.filter = bgBlur > 0.3 ? `blur(${bgBlur.toFixed(1)}px)` : 'none';
    }

    if (cutoutWrap) {
      const cutDir = target === 'both' ? -dir : dir;
      const cutX = moveCutout ? sweepNorm * 95 * cutDir * intensity : 0;
      const cutBlur = moveCutout ? Math.abs(blurNorm) * maxBlur * intensity : 0;
      const cutSkew = moveCutout ? sweepNorm * 14 * cutDir : 0;
      const cScale = (cfg.cutoutScale || 100) / 100;
      cutoutWrap.style.opacity = subjectOp.toFixed(2);
      cutoutWrap.style.transform = `translate3d(${cutX.toFixed(2)}%, 0, 0) skewX(${cutSkew.toFixed(1)}deg) scale(${cScale.toFixed(2)})`;
      cutoutWrap.style.filter = cutBlur > 0.3 ? `blur(${cutBlur.toFixed(1)}px)` : 'none';
    }

    if (streak) streak.style.opacity = streakOp.toFixed(2);
  }
  global.stepWhipPanAnimation = stepWhipPanAnimation;

  function tplBuildWhipPanInspector(container, data) {
    if (!container) return;
    const cfg = ensureConfig(data);
    const btnStyle = (active) =>
      `padding:6px 8px;border-radius:7px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid ${active ? '#818cf8' : 'rgba(255,255,255,0.1)'};background:${active ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)'};color:${active ? '#fff' : '#cbd5e1'};`;

    container.innerHTML = `
      <div class="rg-inspector-section rg-custom-layer-inspector" data-rm-preserve="true" data-rm-always-open="true" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Moving Layer</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;">
            <button type="button" data-wp-target="cutout" style="${btnStyle(cfg.motionTarget === 'cutout')}">Cutout</button>
            <button type="button" data-wp-target="background" style="${btnStyle(cfg.motionTarget === 'background')}">Background</button>
            <button type="button" data-wp-target="both" style="${btnStyle(cfg.motionTarget === 'both')}">Alternate</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            <button type="button" data-wp-dir="left-to-right" style="${btnStyle(cfg.direction === 'left-to-right')}">Left → Right</button>
            <button type="button" data-wp-dir="right-to-left" style="${btnStyle(cfg.direction === 'right-to-left')}">Right → Left</button>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Duration</span><span id="wp-val-dur">${cfg.duration.toFixed(1)}s</span></div>
          <input type="range" id="wp-inp-dur" min="2.0" max="5.0" step="0.1" value="${cfg.duration}" style="width:100%;accent-color:#818cf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Motion Blur</span><span id="wp-val-blur">${cfg.blurAmount}px</span></div>
          <input type="range" id="wp-inp-blur" min="0" max="48" value="${cfg.blurAmount}" style="width:100%;accent-color:#818cf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Whip Intensity</span><span id="wp-val-intensity">${cfg.whipIntensity.toFixed(1)}x</span></div>
          <input type="range" id="wp-inp-intensity" min="0.4" max="1.8" step="0.1" value="${cfg.whipIntensity}" style="width:100%;accent-color:#818cf8;" />
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Foreground Cutout</div>
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#cbd5e1;margin-bottom:7px;cursor:pointer;">
            <input type="checkbox" id="wp-inp-showcut" ${cfg.showCutout !== false ? 'checked' : ''} /> Show Cutout Subject
          </label>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Cutout Scale</span><span id="wp-val-cutscale">${cfg.cutoutScale}%</span></div>
          <input type="range" id="wp-inp-cutscale" min="50" max="140" value="${cfg.cutoutScale}" style="width:100%;accent-color:#818cf8;margin-bottom:8px;" />
          <label style="display:block;width:100%;padding:7px;border-radius:7px;font-size:11px;font-weight:600;text-align:center;cursor:pointer;background:rgba(99,102,241,0.2);border:1px solid rgba(129,140,248,0.4);color:#e0e7ff;">
            Replace Cutout Image
            <input type="file" id="wp-inp-cutout" accept="image/*" style="display:none;" />
          </label>
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Scene A &amp; Scene B Backdrops</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:7px;">
            <label style="padding:7px;border-radius:7px;font-size:10px;font-weight:600;text-align:center;cursor:pointer;background:rgba(15,23,42,0.8);border:1px solid rgba(255,255,255,0.14);color:#cbd5e1;">
              Replace Scene A
              <input type="file" id="wp-inp-bga" accept="image/*" style="display:none;" />
            </label>
            <label style="padding:7px;border-radius:7px;font-size:10px;font-weight:600;text-align:center;cursor:pointer;background:rgba(15,23,42,0.8);border:1px solid rgba(255,255,255,0.14);color:#cbd5e1;">
              Replace Scene B
              <input type="file" id="wp-inp-bgb" accept="image/*" style="display:none;" />
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            <button type="button" data-wp-bgbpreset="/assets/ponzi-min7/opening/office.jpg" style="${btnStyle(cfg.backdropImgB === '/assets/ponzi-min7/opening/office.jpg')}">Office (Scene B)</button>
            <button type="button" data-wp-bgbpreset="/assets/regaarder-motion/outdoor.png" style="${btnStyle(cfg.backdropImgB === '/assets/regaarder-motion/outdoor.png')}">City (Scene B)</button>
          </div>
        </div>
      </div>
    `;

    const refresh = () => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) stepWhipPanAnimation(stage, 0.4, data);
    };

    container.querySelectorAll('[data-wp-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tgt = btn.getAttribute('data-wp-target');
        if (data) data.motionTarget = tgt;
        container.querySelectorAll('[data-wp-target]').forEach(b => {
          const act = b.getAttribute('data-wp-target') === tgt;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
        refresh();
      });
    });

    container.querySelectorAll('[data-wp-dir]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = btn.getAttribute('data-wp-dir');
        if (data) data.direction = d;
        container.querySelectorAll('[data-wp-dir]').forEach(b => {
          const act = b.getAttribute('data-wp-dir') === d;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
        refresh();
      });
    });

    container.querySelectorAll('[data-wp-bgbpreset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const url = btn.getAttribute('data-wp-bgbpreset');
        if (data) data.backdropImgB = url;
        container.querySelectorAll('[data-wp-bgbpreset]').forEach(b => {
          const act = b.getAttribute('data-wp-bgbpreset') === url;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
        refresh();
      });
    });

    const bindRange = (sel, key, parseFn, lblSel, fmtFn) => {
      const el = container.querySelector(sel);
      if (!el) return;
      el.addEventListener('input', () => {
        const val = parseFn(el.value);
        if (data) data[key] = val;
        const lbl = container.querySelector(lblSel);
        if (lbl) lbl.textContent = fmtFn(val);
        refresh();
      });
    };

    bindRange('#wp-inp-dur', 'duration', parseFloat, '#wp-val-dur', (v) => `${v.toFixed(1)}s`);
    bindRange('#wp-inp-blur', 'blurAmount', (v) => parseInt(v, 10), '#wp-val-blur', (v) => `${v}px`);
    bindRange('#wp-inp-intensity', 'whipIntensity', parseFloat, '#wp-val-intensity', (v) => `${v.toFixed(1)}x`);
    bindRange('#wp-inp-cutscale', 'cutoutScale', (v) => parseInt(v, 10), '#wp-val-cutscale', (v) => `${v}%`);

    const showCut = container.querySelector('#wp-inp-showcut');
    if (showCut) {
      showCut.addEventListener('change', () => {
        if (data) data.showCutout = !!showCut.checked;
        refresh();
      });
    }

    const bindFile = (sel, key) => {
      const inp = container.querySelector(sel);
      if (!inp) return;
      inp.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          if (data) data[key] = e.target.result;
          refresh();
        };
        reader.readAsDataURL(file);
      });
    };
    bindFile('#wp-inp-cutout', 'cutoutImg');
    bindFile('#wp-inp-bga', 'backdropImg');
    bindFile('#wp-inp-bgb', 'backdropImgB');
  }
  global.tplBuildWhipPanInspector = tplBuildWhipPanInspector;
})(typeof window !== 'undefined' ? window : globalThis);

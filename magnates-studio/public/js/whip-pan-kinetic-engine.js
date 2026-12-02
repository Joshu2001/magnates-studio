/**
 * WHIP PAN KINETIC TEXT ENGINE — Regaarder Studio
 * Template ID: 'whip-pan'
 * Features:
 *   - Skyline / custom scene backdrop with directional whip-pan camera sweep & motion blur
 *   - Live template-generated kinetic typography (staggered word whip-in, skew & overshoot settle)
 *   - Editable Kicker, Headline, Subtitle, Whip Direction, Blur, Speed, Size & Colors
 */
(function (global) {
  'use strict';

  const DEFAULT_CONFIG = {
    type: 'whip-pan',
    backdropImg: '/assets/whip-pan-skyline.jpg',
    kicker: 'BREAKING HORIZON',
    headline: 'THE CITY NEVER SLEEPS',
    subtitle: 'Whip-Pan Kinetic Title Sequence',
    direction: 'left-to-right',
    whipIntensity: 1.0,
    blurAmount: 24,
    accentColor: '#f59e0b',
    textColor: '#f8fafc',
    fontSize: 44,
    duration: 3.0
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

  function easeOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - t, 3);
  }

  function buildWordSpans(headlineEl, text) {
    if (!headlineEl) return;
    const raw = String(text || '').trim() || 'THE CITY NEVER SLEEPS';
    if (headlineEl.dataset.wpText === raw) return;
    headlineEl.dataset.wpText = raw;
    const words = raw.split(/\s+/);
    headlineEl.innerHTML = words
      .map((w, i) => `<span class="wp-word" data-wp-idx="${i}" style="display:inline-block;margin:0 0.16em;will-change:transform,opacity,filter;">${w.replace(/</g, '&lt;')}</span>`)
      .join('');
  }

  function tplMountWhipPanStage(stage, config) {
    if (!stage) return;
    const cfg = ensureConfig(config);

    let root = stage.querySelector('#wp-stage-root');
    if (!root) {
      stage.innerHTML = '';
      root = document.createElement('div');
      root.id = 'wp-stage-root';
      root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;background:#07090f;display:flex;align-items:center;justify-content:center;';
      root.innerHTML = `
        <div id="wp-camera-rig" style="position:absolute;inset:-8%;will-change:transform,filter;">
          <img id="wp-backdrop" src="${cfg.backdropImg}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;filter:brightness(0.84) contrast(1.06);" />
          <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 48%, rgba(8,12,24,0.18) 0%, rgba(4,6,14,0.72) 100%);pointer-events:none;"></div>
        </div>
        <div id="wp-streak-overlay" style="position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.22) 50%, transparent 100%);mix-blend-mode:screen;"></div>
        <div id="wp-kinetic-layer" style="position:relative;z-index:5;width:86%;max-width:760px;text-align:center;pointer-events:none;padding:12px 20px;">
          <div id="wp-kicker-wrap" style="display:inline-flex;align-items:center;gap:8px;margin-bottom:12px;padding:4px 12px;border-radius:999px;background:rgba(10,14,26,0.72);backdrop-filter:blur(8px);border:1px solid rgba(245,158,11,0.45);will-change:transform,opacity;">
            <span id="wp-kicker-dot" style="width:7px;height:7px;border-radius:50%;background:${cfg.accentColor};display:inline-block;"></span>
            <span id="wp-kicker" style="font-size:11px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${cfg.accentColor};font-family:Inter,system-ui,sans-serif;">${cfg.kicker}</span>
          </div>
          <div id="wp-headline" style="font-family:Inter,system-ui,sans-serif;font-weight:900;line-height:1.05;letter-spacing:-0.02em;color:${cfg.textColor};text-shadow:0 10px 32px rgba(0,0,0,0.75);font-size:${cfg.fontSize}px;"></div>
          <div id="wp-subtitle" style="margin-top:12px;font-family:Inter,system-ui,sans-serif;font-size:14px;font-weight:500;letter-spacing:0.06em;color:rgba(226,232,240,0.9);text-shadow:0 4px 14px rgba(0,0,0,0.8);will-change:transform,opacity,letter-spacing;">${cfg.subtitle}</div>
        </div>
      `;
      stage.appendChild(root);
    }

    const bg = root.querySelector('#wp-backdrop');
    if (bg && bg.getAttribute('src') !== cfg.backdropImg) bg.src = cfg.backdropImg;
    buildWordSpans(root.querySelector('#wp-headline'), cfg.headline);
    stepWhipPanAnimation(stage, 0.9, cfg);
  }
  global.tplMountWhipPanStage = tplMountWhipPanStage;

  function stepWhipPanAnimation(stage, tSec, config) {
    if (!stage) return;
    const root = stage.querySelector('#wp-stage-root');
    if (!root) return;
    const cfg = ensureConfig(config);
    const dur = Math.max(1.2, cfg.duration || 3.0);
    const t = ((tSec || 0) % dur + dur) % dur;
    const dir = cfg.direction === 'right-to-left' ? -1 : 1;
    const intensity = cfg.whipIntensity || 1.0;
    const maxBlur = cfg.blurAmount !== undefined ? cfg.blurAmount : 24;

    const cam = root.querySelector('#wp-camera-rig');
    const streak = root.querySelector('#wp-streak-overlay');
    const kickerWrap = root.querySelector('#wp-kicker-wrap');
    const kickerEl = root.querySelector('#wp-kicker');
    const kickerDot = root.querySelector('#wp-kicker-dot');
    const headlineEl = root.querySelector('#wp-headline');
    const subtitleEl = root.querySelector('#wp-subtitle');

    if (kickerEl) {
      kickerEl.textContent = cfg.kicker;
      kickerEl.style.color = cfg.accentColor;
    }
    if (kickerDot) kickerDot.style.background = cfg.accentColor;
    if (kickerWrap) kickerWrap.style.borderColor = cfg.accentColor;
    if (headlineEl) {
      headlineEl.style.color = cfg.textColor;
      headlineEl.style.fontSize = `${cfg.fontSize}px`;
      buildWordSpans(headlineEl, cfg.headline);
    }
    if (subtitleEl) subtitleEl.textContent = cfg.subtitle;

    // Camera whip-pan phase: fast sweep in 0.0 -> 0.55s, smooth Ken Burns hold 0.55 -> dur-0.35s, exit whip
    let camX = 0;
    let camBlur = 0;
    let camScale = 1.04 + (t / dur) * 0.05;
    let streakOp = 0;

    if (t < 0.55) {
      const p = easeOutCubic(t / 0.55);
      camX = (1 - p) * -28 * dir * intensity;
      camBlur = (1 - p) * maxBlur * intensity;
      camScale += (1 - p) * 0.08;
      streakOp = Math.sin((t / 0.55) * Math.PI) * 0.85;
    } else if (t > dur - 0.35) {
      const p = (t - (dur - 0.35)) / 0.35;
      camX = p * p * 30 * dir * intensity;
      camBlur = p * maxBlur * intensity;
      streakOp = p * 0.75;
    }

    if (cam) {
      cam.style.transform = `translate3d(${camX.toFixed(2)}%, 0, 0) scale(${camScale.toFixed(3)})`;
      cam.style.filter = camBlur > 0.4 ? `blur(${camBlur.toFixed(1)}px)` : 'none';
    }
    if (streak) streak.style.opacity = streakOp.toFixed(2);

    // Kicker whip-in (0.18s -> 0.65s)
    if (kickerWrap) {
      const kp = easeOutBack((t - 0.16) / 0.48);
      const kAlpha = Math.max(0, Math.min(1, (t - 0.14) / 0.25));
      const kx = (1 - kp) * -75 * dir;
      kickerWrap.style.opacity = kAlpha.toFixed(2);
      kickerWrap.style.transform = `translate3d(${kx.toFixed(1)}px, 0, 0)`;
    }

    // Staggered kinetic word whip-in (starts at 0.28s, 0.07s stagger per word)
    if (headlineEl) {
      const words = headlineEl.querySelectorAll('.wp-word');
      words.forEach((span, idx) => {
        const start = 0.26 + idx * 0.075;
        const rawP = (t - start) / 0.44;
        const p = easeOutBack(rawP);
        const alpha = Math.max(0, Math.min(1, (t - start) / 0.18));
        const wx = (1 - p) * -130 * dir * intensity;
        const skew = (1 - Math.min(1, Math.max(0, rawP))) * -18 * dir;
        const wBlur = (1 - Math.min(1, Math.max(0, rawP))) * (maxBlur * 0.55);
        span.style.opacity = alpha.toFixed(2);
        span.style.transform = `translate3d(${wx.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(1)}deg) scale(${(0.86 + 0.14 * Math.min(1, Math.max(0, rawP))).toFixed(3)})`;
        span.style.filter = wBlur > 0.3 ? `blur(${wBlur.toFixed(1)}px)` : 'none';
      });
    }

    // Subtitle settle (0.58s -> 1.05s)
    if (subtitleEl) {
      const sp = easeOutCubic((t - 0.55) / 0.45);
      const sy = (1 - sp) * 16;
      subtitleEl.style.opacity = sp.toFixed(2);
      subtitleEl.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0)`;
    }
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
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Kinetic Typography (Editable)</div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div>
              <span style="font-size:10px;color:#cbd5e1;display:block;margin-bottom:3px;">Kicker Badge</span>
              <input type="text" id="wp-inp-kicker" value="${cfg.kicker.replace(/"/g, '&quot;')}" style="width:100%;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:6px;padding:6px 8px;font-size:12px;color:#f8fafc;" />
            </div>
            <div>
              <span style="font-size:10px;color:#cbd5e1;display:block;margin-bottom:3px;">Kinetic Headline</span>
              <input type="text" id="wp-inp-headline" value="${cfg.headline.replace(/"/g, '&quot;')}" style="width:100%;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:6px;padding:6px 8px;font-size:12px;color:#f8fafc;" />
            </div>
            <div>
              <span style="font-size:10px;color:#cbd5e1;display:block;margin-bottom:3px;">Subtitle</span>
              <input type="text" id="wp-inp-subtitle" value="${cfg.subtitle.replace(/"/g, '&quot;')}" style="width:100%;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:6px;padding:6px 8px;font-size:12px;color:#f8fafc;" />
            </div>
          </div>
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Whip Motion &amp; Style</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            <button type="button" data-wp-dir="left-to-right" style="${btnStyle(cfg.direction === 'left-to-right')}">Left → Right</button>
            <button type="button" data-wp-dir="right-to-left" style="${btnStyle(cfg.direction === 'right-to-left')}">Right → Left</button>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Font Size</span><span id="wp-val-size">${cfg.fontSize}px</span></div>
          <input type="range" id="wp-inp-size" min="24" max="76" value="${cfg.fontSize}" style="width:100%;accent-color:#818cf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Motion Blur</span><span id="wp-val-blur">${cfg.blurAmount}px</span></div>
          <input type="range" id="wp-inp-blur" min="0" max="48" value="${cfg.blurAmount}" style="width:100%;accent-color:#818cf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Whip Intensity</span><span id="wp-val-intensity">${cfg.whipIntensity.toFixed(1)}x</span></div>
          <input type="range" id="wp-inp-intensity" min="0.4" max="1.8" step="0.1" value="${cfg.whipIntensity}" style="width:100%;accent-color:#818cf8;margin-bottom:8px;" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;">
              <span>Accent</span>
              <input type="color" id="wp-inp-accent" value="${cfg.accentColor}" style="width:28px;height:20px;border:none;background:transparent;cursor:pointer;" />
            </label>
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;">
              <span>Text</span>
              <input type="color" id="wp-inp-textcol" value="${cfg.textColor}" style="width:28px;height:20px;border:none;background:transparent;cursor:pointer;" />
            </label>
          </div>
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Scene Backdrop</div>
          <label style="display:block;width:100%;padding:7px;border-radius:7px;font-size:11px;font-weight:600;text-align:center;cursor:pointer;background:rgba(99,102,241,0.2);border:1px solid rgba(129,140,248,0.4);color:#e0e7ff;">
            Replace Backdrop Image
            <input type="file" id="wp-inp-bg" accept="image/*" style="display:none;" />
          </label>
        </div>
      </div>
    `;

    const refresh = () => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) stepWhipPanAnimation(stage, 0.95, data);
    };

    const bindInput = (sel, key, parseFn, lblSel, fmtFn) => {
      const el = container.querySelector(sel);
      if (!el) return;
      el.addEventListener('input', () => {
        const val = parseFn ? parseFn(el.value) : el.value;
        if (data) data[key] = val;
        if (lblSel) {
          const lbl = container.querySelector(lblSel);
          if (lbl) lbl.textContent = fmtFn ? fmtFn(val) : String(val);
        }
        refresh();
      });
    };

    bindInput('#wp-inp-kicker', 'kicker');
    bindInput('#wp-inp-headline', 'headline');
    bindInput('#wp-inp-subtitle', 'subtitle');
    bindInput('#wp-inp-size', 'fontSize', (v) => parseInt(v, 10), '#wp-val-size', (v) => `${v}px`);
    bindInput('#wp-inp-blur', 'blurAmount', (v) => parseInt(v, 10), '#wp-val-blur', (v) => `${v}px`);
    bindInput('#wp-inp-intensity', 'whipIntensity', parseFloat, '#wp-val-intensity', (v) => `${v.toFixed(1)}x`);
    bindInput('#wp-inp-accent', 'accentColor');
    bindInput('#wp-inp-textcol', 'textColor');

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

    const bgInp = container.querySelector('#wp-inp-bg');
    if (bgInp) {
      bgInp.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          if (data) data.backdropImg = e.target.result;
          const stage = document.getElementById('tpl-modal-preview-stage');
          if (stage) tplMountWhipPanStage(stage, data);
        };
        reader.readAsDataURL(file);
      });
    }
  }
  global.tplBuildWhipPanInspector = tplBuildWhipPanInspector;
})(typeof window !== 'undefined' ? window : globalThis);

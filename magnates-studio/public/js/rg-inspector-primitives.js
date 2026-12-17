/**
 * Shared Deal Term Sheet–grade Inspector UI Primitives (`window.RgInspectorUI`).
 * Enforces identical surface tokens (#111116, #1C1B23, #36333F, #1B1921, #35234E, #9863E5, #E1CEFF),
 * typography, spacing (16px padding, 1px rgba(255,255,255,0.06) dividers), switches, sliders, and readouts.
 */
(function (global) {
  'use strict';

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureStyles() {
    if (document.getElementById('ts-unified-inspector-styles')) return;
    const st = document.createElement('style');
    st.id = 'ts-unified-inspector-styles';
    st.textContent = `
      #modal-top-template-customizer .rg-custom-layer-inspector details > summary .ts-chev,
      .rg-custom-layer-inspector details > summary .ts-chev {
        transition: transform 0.16s ease;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector details[open] > summary .ts-chev,
      .rg-custom-layer-inspector details[open] > summary .ts-chev {
        transform: rotate(180deg);
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider {
        -webkit-appearance: none !important; appearance: none !important;
        width: 100% !important; height: 4px !important; min-height: 4px !important;
        border-radius: 999px !important; outline: none !important; cursor: pointer !important;
        padding: 0 !important; margin: 4px 0 !important; border: none !important;
        background: linear-gradient(90deg, #9863E5 var(--ts-pct, 50%), #262430 var(--ts-pct, 50%)) !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-runnable-track,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-runnable-track {
        height: 4px !important; background: transparent !important; border: none !important; border-radius: 999px !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-thumb,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-thumb {
        -webkit-appearance: none !important; appearance: none !important;
        width: 12px !important; height: 12px !important; border-radius: 50% !important;
        background: #E1CEFF !important; border: 2px solid #9863E5 !important; cursor: pointer !important;
        box-shadow: 0 0 0 2px rgba(17,17,22,0.8) !important; margin-top: -4px !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-moz-range-thumb,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-moz-range-thumb {
        width: 12px !important; height: 12px !important; border-radius: 50% !important;
        background: #E1CEFF !important; border: 2px solid #9863E5 !important; cursor: pointer !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input.ts-uni-num,
      .rg-custom-layer-inspector input.ts-uni-num {
        width: 56px !important; min-width: 56px !important; max-width: 56px !important;
        height: 26px !important; min-height: 26px !important;
        background: #1C1B23 !important; border: 1px solid #36333F !important;
        border-radius: 6px !important; color: #EDEBF2 !important; font-size: 11.5px !important;
        font-weight: 500 !important; text-align: center !important; outline: none !important;
        padding: 0 6px !important; box-sizing: border-box !important; flex: 0 0 56px !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input.ts-uni-num:focus,
      .rg-custom-layer-inspector input.ts-uni-num:focus { border-color: #9863E5 !important; }
      #modal-top-template-customizer .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider,
      .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider {
        height: 18px !important; min-height: 18px !important;
        padding: 0 2px !important; margin: 2px 0 !important; border: none !important;
        background: #1C1B23 !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider::-webkit-slider-runnable-track,
      .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider::-webkit-slider-runnable-track {
        height: 18px !important; background: transparent !important; border: none !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider::-webkit-slider-thumb,
      .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider::-webkit-slider-thumb {
        width: 14px !important; height: 14px !important;
        background: #FFFFFF !important; border: none !important;
        box-shadow: 0 1px 3px rgba(0,0,0,0.45) !important; margin-top: 2px !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider::-moz-range-thumb,
      .rg-custom-layer-inspector .ts-cam-sec input[type="range"].ts-uni-slider::-moz-range-thumb {
        width: 14px !important; height: 14px !important;
        background: #FFFFFF !important; border: none !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch,
      .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch {
        position: relative !important; width: 34px !important; min-width: 34px !important;
        height: 18px !important; min-height: 18px !important; appearance: none !important;
        -webkit-appearance: none !important; padding: 0 !important;
        background: #262430 !important; border: 1px solid #36333F !important;
        border-radius: 999px !important; cursor: pointer !important;
        transition: background 0.15s, border-color 0.15s !important; flex-shrink: 0 !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch::after,
      .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch::after {
        content: '' !important; position: absolute !important; top: 2px !important; left: 2px !important;
        width: 12px !important; height: 12px !important; border-radius: 50% !important;
        background: #AEABB8 !important; transition: transform 0.15s, background 0.15s !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch:checked,
      .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch:checked {
        background: #9863E5 !important; border-color: #9863E5 !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch:checked::after,
      .rg-custom-layer-inspector input[type="checkbox"].ts-uni-switch:checked::after {
        transform: translateX(16px) !important; background: #FFFFFF !important;
      }
      /* Automatic Deal Term Sheet token normalization for upgraded custom inspectors */
      .rg-custom-layer-inspector[data-rm-preserve="true"] details > summary::-webkit-details-marker { display: none; }
      .rg-custom-layer-inspector[data-rm-preserve="true"] select:not(.raw-keep),
      .rg-custom-layer-inspector[data-rm-preserve="true"] input[type="text"]:not(.ts-uni-num):not(.raw-keep),
      .rg-custom-layer-inspector[data-rm-preserve="true"] input[type="number"]:not(.ts-uni-num),
      .rg-custom-layer-inspector[data-rm-preserve="true"] textarea {
        background: #1C1B23 !important;
        border: 1px solid #36333F !important;
        color: #EDEBF2 !important;
        border-radius: 8px !important;
        font-size: 12px !important;
      }
      .rg-custom-layer-inspector[data-rm-preserve="true"] input[type="range"] {
        accent-color: #9863E5 !important;
      }
      .rg-custom-layer-inspector[data-rm-preserve="true"] input[type="checkbox"] {
        accent-color: #9863E5 !important;
      }
      .rg-visual-tile-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .rg-visual-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 8px;
        border-radius: 8px;
        border: 1px solid #36333F;
        background: #1C1B23;
        color: #EDEBF2;
        font-size: 11.5px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
      }
      .rg-visual-tile:hover {
        background: #23212D;
        border-color: #544A68;
      }
      .rg-visual-tile.is-active,
      .rg-visual-tile[aria-pressed="true"] {
        background: #281C3D;
        border-color: #9863E5;
        color: #E1CEFF;
      }
      .rg-visual-tile svg {
        width: 48px;
        height: 28px;
        fill: none;
        stroke: #AEABB8;
        stroke-width: 1.5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .rg-visual-tile.is-active svg,
      .rg-visual-tile[aria-pressed="true"] svg {
        stroke: #C4A7F5;
      }
      .ts-uni-dd-wrap { position: relative; width: 100%; }
      .ts-uni-dd-menu {
        position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 80;
        background: #1C1B23; border: 1px solid #36333F; border-radius: 8px;
        padding: 4px; max-height: 240px; overflow-y: auto;
        box-shadow: 0 12px 28px rgba(0,0,0,0.65); display: none; flex-direction: column; gap: 2px;
      }
      .ts-uni-dd-menu.is-open { display: flex; }
      .ts-uni-dd-item {
        display: flex; align-items: center; gap: 10px; width: 100%; padding: 7px 9px;
        border: 1px solid transparent; border-radius: 6px; background: transparent;
        color: #EDEBF2; font-size: 12px; text-align: left; cursor: pointer;
      }
      .ts-uni-dd-item:hover { background: rgba(152,99,229,0.14); }
      .ts-uni-dd-item.is-selected { background: #35234E; border-color: #9863E5; color: #E1CEFF; }
    `;
    document.head.appendChild(st);
  }

  const IN = 'background:#1C1B23;border:1px solid #36333F;color:#EDEBF2;border-radius:8px;padding:8px 10px;font-size:12px;outline:none;width:100%;box-sizing:border-box;';
  const LB = 'font-size:12px;color:#AEABB8;font-weight:500;';
  const BTN = 'height:34px;padding:0 12px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;';
  const CHEV = '<svg class="ts-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

  const ICONS = {
    layers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    doc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    cam: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    sliders: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    timer: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M12 5V2"/></svg>',
    type: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>'
  };

  function wrapRoot(inner) {
    ensureStyles();
    return `<div class="rg-custom-layer-inspector" data-rm-preserve="true" style="display:flex;flex-direction:column;gap:0;padding:0;background:#111116;">${inner}</div>`;
  }

  function sec(title, iconSvg, inner, open, extraCls) {
    return `<details ${open === false ? '' : 'open'} ${extraCls ? `class="${extraCls}"` : ''} style="background:#111116;border:none;border-top:1px solid rgba(255,255,255,0.06);padding:16px;">` +
      `<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;color:#EDEBF2;">` +
      `<span style="display:flex;align-items:center;gap:8px;">${iconSvg || ''}<span>${title}</span></span>${CHEV}</summary>` +
      `<div style="display:flex;flex-direction:column;gap:14px;margin-top:16px;">${inner}</div></details>`;
  }

  function field(id, label, val, placeholder) {
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(label)}</span>` +
      `<input type="text" id="${id}" value="${esc(val)}" ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} style="${IN}"/></div>`;
  }

  function textarea(id, label, val, rows) {
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(label)}</span>` +
      `<textarea id="${id}" rows="${rows || 3}" style="${IN}resize:vertical;line-height:1.45;">${esc(val)}</textarea></div>`;
  }

  function range(id, label, min, max, step, val, unit) {
    const nVal = Number(val);
    const pct = Math.max(0, Math.min(100, ((nVal - min) / Math.max(1e-6, max - min)) * 100));
    const disp = (step < 1 ? nVal.toFixed(step < 0.1 ? 2 : 1) : nVal) + (unit || '');
    return `<div style="display:flex;flex-direction:column;gap:8px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;">` +
      `<span style="${LB}">${esc(label)}</span>` +
      `<input type="text" id="${id}-v" class="ts-uni-num" data-min="${min}" data-max="${max}" data-unit="${unit || ''}" value="${disp}" />` +
      `</div>` +
      `<input type="range" class="ts-uni-slider" id="${id}" min="${min}" max="${max}" step="${step}" value="${nVal}" style="--ts-pct:${pct.toFixed(1)}%;"/></div>`;
  }

  function chk(id, label, on) {
    return `<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;font-weight:500;color:#EDEBF2;cursor:pointer;padding:2px 0;">` +
      `<span style="color:#AEABB8;">${esc(label)}</span>` +
      `<input type="checkbox" class="ts-uni-switch" id="${id}" ${on ? 'checked' : ''} /></label>`;
  }

  function sel(id, label, opts, cur) {
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(label)}</span><select id="${id}" style="${IN}height:38px;cursor:pointer;">` +
      opts.map((o) => {
        const val = Array.isArray(o) ? o[0] : o;
        const txt = Array.isArray(o) ? o[1] : o;
        return `<option value="${esc(val)}" ${String(val) === String(cur) ? 'selected' : ''}>${esc(txt)}</option>`;
      }).join('') + `</select></div>`;
  }

  function color(id, label, val) {
    return `<div style="display:flex;align-items:center;justify-content:space-between;"><span style="${LB}">${esc(label)}</span>` +
      `<input type="color" id="${id}" value="${esc(val)}" style="width:28px;height:22px;border:1px solid #36333F;border-radius:4px;background:#1C1B23;cursor:pointer;"/></div>`;
  }

  function segmented(cls, dataAttr, label, items, activeVal) {
    const cols = Math.min(4, items.length || 2);
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(label)}</span>` +
      `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">` +
      items.map((it) => {
        const val = Array.isArray(it) ? it[0] : it;
        const txt = Array.isArray(it) ? it[1] : it;
        const active = String(val) === String(activeVal);
        return `<button type="button" class="${cls}" ${dataAttr}="${esc(val)}" style="height:32px;padding:0 8px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ${active ? '#9863E5' : 'transparent'};cursor:pointer;background:${active ? '#35234E' : 'transparent'};color:${active ? '#E1CEFF' : '#AEABB8'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(txt)}</button>`;
      }).join('') + `</div></div>`;
  }

  function bindRange(root, selId, unit, onChange) {
    const e = root.querySelector(selId);
    if (!e) return;
    const numEl = root.querySelector(`${selId}-v`);
    const step = parseFloat(e.step) || 1;
    const fmt = (v) => (step < 1 ? v.toFixed(step < 0.1 ? 2 : 1) : String(v)) + (unit || '');
    const syncPct = (v) => {
      const mn = parseFloat(e.min), mx = parseFloat(e.max);
      const pct = Math.max(0, Math.min(100, ((v - mn) / Math.max(1e-6, mx - mn)) * 100));
      e.style.setProperty('--ts-pct', `${pct.toFixed(1)}%`);
    };
    e.addEventListener('input', () => {
      const v = parseFloat(e.value);
      syncPct(v);
      if (numEl) numEl.value = fmt(v);
      onChange(v);
    });
    if (numEl) {
      const commit = () => {
        const raw = parseFloat(String(numEl.value).replace(/[^\d.-]/g, ''));
        if (isNaN(raw)) { numEl.value = fmt(parseFloat(e.value)); return; }
        const clamped = Math.max(parseFloat(e.min), Math.min(parseFloat(e.max), raw));
        e.value = clamped;
        syncPct(clamped);
        numEl.value = fmt(clamped);
        onChange(clamped);
      };
      numEl.addEventListener('change', commit);
      numEl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { commit(); numEl.blur(); } });
    }
  }

  function hideLegacyWrappers() {
    const ids = [
      'tpl-modal-standard-layers-section',
      'tpl-modal-wrap-ai-engine', 'tpl-modal-ai-engine',
      'tpl-modal-wrap-atmosphere', 'tpl-modal-atmosphere',
      'tpl-modal-wrap-primary', 'tpl-modal-wrap-secondary',
      'tpl-modal-wrap-text', 'tpl-modal-wrap-creator-calibration',
      'tpl-modal-3d-controls'
    ];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'none';
        if (id === 'tpl-modal-3d-controls') el.innerHTML = '';
      }
    });
  }

  const DEPTH_ICONS = {
    back: '<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="6" y="10" width="28" height="20" rx="2" fill="rgba(152,99,229,0.22)" stroke="#9863E5"/><rect x="20" y="6" width="28" height="20" rx="2"/><rect x="32" y="2" width="26" height="20" rx="2"/></svg>',
    front: '<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="32" y="2" width="26" height="20" rx="2"/><rect x="20" y="6" width="28" height="20" rx="2"/><rect x="6" y="10" width="28" height="20" rx="2" fill="rgba(152,99,229,0.22)" stroke="#9863E5"/></svg>',
    far: '<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="14" y="6" width="36" height="26" rx="2" stroke-dasharray="3 2"/><rect x="22" y="11" width="20" height="16" rx="2" fill="rgba(152,99,229,0.2)" stroke="#9863E5"/><path d="M16 9l5 3M48 9l-5 3M16 29l5-3M48 29l-5-3"/></svg>',
    near: '<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="20" y="10" width="24" height="18" rx="2" stroke-dasharray="3 2"/><rect x="10" y="4" width="44" height="30" rx="2" fill="rgba(152,99,229,0.2)" stroke="#9863E5"/></svg>'
  };

  function visualTileGrid(tiles) {
    return `<div class="rg-visual-tile-grid">${tiles.map((t) =>
      `<button type="button" ${t.id ? `id="${esc(t.id)}"` : ''} class="rg-visual-tile ${t.active ? 'is-active' : ''}" ${t.attrs || ''}>${t.svg || ''}<span>${esc(t.label)}</span></button>`
    ).join('')}</div>`;
  }

  function depthPreviewSvg(layers, activeId) {
    const sorted = [...(layers || [])].sort((a, b) => a.z - b.z);
    const total = Math.max(1, sorted.length);
    const rects = sorted.map((l, idx) => {
      const x = 18 + idx * 14;
      const y = 16 - idx * 1.5;
      const isAct = l.i === activeId;
      return `<rect x="${x}" y="${y}" width="54" height="36" rx="3" fill="${isAct ? 'rgba(152,99,229,0.28)' : 'rgba(28,27,35,0.85)'}" stroke="${isAct ? '#9863E5' : '#4E495C'}" stroke-width="${isAct ? '1.8' : '1.1'}"/>`;
    }).join('');
    return `<div style="border:1px solid #36333F;border-radius:10px;background:radial-gradient(circle at 50% 45%, rgba(152,99,229,0.10), #111116 74%);padding:10px;display:flex;align-items:center;justify-content:center;">` +
      `<svg viewBox="0 0 ${Math.max(140, 48 + total * 16)} 64" width="100%" height="64" style="display:block;max-width:220px;">${rects}</svg></div>`;
  }

  function depthPanel(opts) {
    const o = opts || {};
    const layers = o.layers || [];
    const activeId = o.activeId;
    const subjectId = o.subjectId;
    const selHtml = `<div style="display:flex;flex-direction:column;gap:8px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;"><span style="${LB}">Active sheet</span><span style="font-size:11px;color:#AEABB8;">${esc(o.subtitle || 'Base layout · +Z is closer')}</span></div>` +
      `<select id="${esc(o.selectId || 'fly-depth-sheet-sel')}" style="${IN}height:38px;cursor:pointer;">` +
      layers.map((l) => `<option value="${l.i}" ${l.i === activeId ? 'selected' : ''}>Sheet ${l.i}${l.i === subjectId ? ' · Main' : ''}${l.visible === false ? ' · Hidden' : ''} (${Number(l.z || 0).toFixed(2)})</option>`).join('') +
      `</select></div>`;
    const previewHtml = depthPreviewSvg(layers, activeId);
    const coordsHtml = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">${o.xFieldHtml || ''}${o.yFieldHtml || ''}${o.zFieldHtml || ''}</div>`;
    const tilesHtml = visualTileGrid(o.actionTiles || []);
    const inner = selHtml + previewHtml + (o.zSliderHtml || '') + coordsHtml + tilesHtml +
      (o.hint ? `<div style="font-size:11px;line-height:1.45;color:#AEABB8;">${esc(o.hint)}</div>` : '');
    return sec(o.title || 'Depth & Position', ICONS.layers, inner, o.open !== false);
  }

  const WAND_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.21 1.21 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg>';
  const COPY_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const VIDEO_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>';

  function modeBar(opts) {
    const o = opts || {};
    const is3D = !!o.is3D;
    return `<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px 18px;border-bottom:1px solid rgba(255,255,255,0.06);">` +
      `<span style="font-size:12px;font-weight:500;color:#AEABB8;">${esc(o.label || 'Document mode')}</span>` +
      `<div style="display:flex;align-items:center;gap:4px;background:#1B1921;padding:3px;border-radius:9px;">` +
      `<button type="button" id="${esc(o.vidId || 'rg-mode-video')}" aria-pressed="${!is3D}" style="height:28px;padding:0 12px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ${!is3D ? '#9863E5' : 'transparent'};cursor:pointer;background:${!is3D ? '#35234E' : 'transparent'};color:${!is3D ? '#E1CEFF' : '#AEABB8'};display:flex;align-items:center;gap:6px;">${VIDEO_ICON}<span>Video</span></button>` +
      `<button type="button" id="${esc(o.d3Id || 'rg-mode-3d')}" aria-pressed="${is3D}" style="height:28px;padding:0 12px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ${is3D ? '#9863E5' : 'transparent'};cursor:pointer;background:${is3D ? '#35234E' : 'transparent'};color:${is3D ? '#E1CEFF' : '#AEABB8'};display:flex;align-items:center;gap:6px;">${ICONS.cam.replace('#9863E5', 'currentColor')}<span>3D</span></button>` +
      `</div></div>`;
  }

  function paperDisplayTray(opts) {
    const o = opts || {};
    const cur = o.value || 'scene';
    const cls = o.cls || 'rg-paper-disp-pill';
    const modes = [
      ['scene', 'Full scene', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>'],
      ['black', 'Black', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>'],
      ['overlay', 'Paper only', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>']
    ];
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(o.label || 'Paper display')}</span>` +
      `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">` +
      modes.map((m) => {
        const active = cur === m[0];
        return `<button type="button" class="${esc(cls)}" data-val="${m[0]}" style="min-height:54px;padding:8px 6px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid ${active ? '#9863E5' : 'transparent'};cursor:pointer;background:${active ? '#35234E' : 'transparent'};color:${active ? '#E1CEFF' : '#AEABB8'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;transition:background 0.15s,border-color 0.15s,color 0.15s;">${m[2]}<span>${m[1]}</span></button>`;
      }).join('') + `</div></div>`;
  }

  function copyOverlayBtn(opts) {
    const o = opts || {};
    return `<button type="button" id="${esc(o.id || 'rg-copy-paper')}" style="width:100%;height:36px;padding:0 12px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;">${COPY_ICON}<span>${esc(o.label || 'Copy paper overlay')}</span></button>`;
  }

  function richDropdown(opts) {
    const o = opts || {};
    const items = o.items || [];
    const cur = items.find((it) => String(it.value) === String(o.value)) || items[0] || { value: '', label: '' };
    const tall = !!(o.sublabel || cur.thumb);
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(o.label)}</span>` +
      `<div class="ts-uni-dd-wrap" id="${esc(o.wrapId)}">` +
      `<button type="button" id="${esc(o.btnId)}" style="width:100%;min-height:${tall ? 52 : 40}px;padding:${tall ? '8px 12px' : '0 12px'};background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">` +
      `<span style="display:flex;align-items:center;gap:10px;min-width:0;">` +
      (cur.thumb ? `<img src="${esc(cur.thumb)}" alt="" style="width:28px;height:34px;object-fit:cover;border-radius:4px;background:#111116;flex-shrink:0;" />` : (o.iconSvg || '')) +
      `<span style="display:flex;flex-direction:column;gap:1px;min-width:0;"><span style="font-size:12.5px;font-weight:${tall ? 600 : 500};color:#EDEBF2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(cur.label)}</span>` +
      (o.sublabel ? `<span style="font-size:11px;color:#AEABB8;">${esc(o.sublabel)}</span>` : '') +
      `</span></span>${CHEV}</button>` +
      `<div class="ts-uni-dd-menu" id="${esc(o.menuId)}">` +
      items.map((it) => {
        const sel = String(it.value) === String(cur.value);
        return `<button type="button" class="ts-uni-dd-item ${sel ? 'is-selected' : ''}" data-val="${esc(it.value)}">` +
          (it.thumb ? `<img src="${esc(it.thumb)}" alt="" style="width:22px;height:26px;object-fit:cover;border-radius:3px;flex-shrink:0;" />` : '') +
          `<span>${esc(it.label)}</span></button>`;
      }).join('') +
      `</div></div></div>`;
  }

  function motionSchematicSvg(motionKey, playing) {
    const cls = playing ? 'style="transition:transform 0.6s cubic-bezier(.16,1,.3,1);"' : '';
    const map = {
      float: '<rect x="52" y="22" width="36" height="44" rx="2" fill="rgba(152,99,229,0.14)" stroke="#9863E5" stroke-width="1.6" transform="rotate(-4 70 44)"/><line x1="60" y1="34" x2="80" y2="34" stroke="#7C788A" stroke-width="1.2"/><line x1="60" y1="42" x2="76" y2="42" stroke="#7C788A" stroke-width="1.2"/>',
      sway: '<rect x="52" y="22" width="36" height="44" rx="2" fill="rgba(152,99,229,0.14)" stroke="#9863E5" stroke-width="1.6" transform="rotate(6 70 44)"/><path d="M36 44 Q44 38 48 44" fill="none" stroke="#9863E5" stroke-width="1.4"/>',
      push: '<rect x="44" y="18" width="52" height="52" rx="3" fill="none" stroke="rgba(152,99,229,0.4)" stroke-dasharray="3 2"/><rect x="54" y="26" width="32" height="36" rx="2" fill="rgba(152,99,229,0.18)" stroke="#9863E5" stroke-width="1.6"/>',
      'slow-push': '<rect x="44" y="18" width="52" height="52" rx="3" fill="none" stroke="rgba(152,99,229,0.4)" stroke-dasharray="3 2"/><rect x="54" y="26" width="32" height="36" rx="2" fill="rgba(152,99,229,0.18)" stroke="#9863E5" stroke-width="1.6"/>',
      'pull-out': '<rect x="54" y="26" width="32" height="36" rx="2" fill="none" stroke="rgba(152,99,229,0.4)" stroke-dasharray="3 2"/><rect x="42" y="16" width="56" height="56" rx="3" fill="rgba(152,99,229,0.14)" stroke="#9863E5" stroke-width="1.6"/>',
      'pan-left': '<rect x="56" y="24" width="38" height="40" rx="2" fill="rgba(152,99,229,0.16)" stroke="#9863E5" stroke-width="1.6"/><path d="M48 44 L34 44 M38 39 L33 44 L38 49" fill="none" stroke="#E1CEFF" stroke-width="1.5"/>',
      'pan-right': '<rect x="46" y="24" width="38" height="40" rx="2" fill="rgba(152,99,229,0.16)" stroke="#9863E5" stroke-width="1.6"/><path d="M92 44 L106 44 M102 39 L107 44 L102 49" fill="none" stroke="#E1CEFF" stroke-width="1.5"/>',
      orbit: '<ellipse cx="70" cy="44" rx="34" ry="14" fill="none" stroke="rgba(152,99,229,0.45)" stroke-dasharray="3 2"/><rect x="55" y="24" width="30" height="40" rx="2" fill="rgba(152,99,229,0.18)" stroke="#9863E5" stroke-width="1.6"/>',
      drift: '<rect x="48" y="22" width="36" height="42" rx="2" fill="none" stroke="rgba(152,99,229,0.35)" stroke-dasharray="3 2"/><rect x="56" y="26" width="36" height="42" rx="2" fill="rgba(152,99,229,0.16)" stroke="#9863E5" stroke-width="1.6"/>',
      none: '<rect x="52" y="22" width="36" height="44" rx="2" fill="rgba(152,99,229,0.12)" stroke="#9863E5" stroke-width="1.6"/>',
      still: '<rect x="52" y="22" width="36" height="44" rx="2" fill="rgba(152,99,229,0.12)" stroke="#9863E5" stroke-width="1.6"/>'
    };
    return `<svg viewBox="0 0 140 88" width="140" height="88" ${cls} style="display:block;">${map[motionKey] || map.float}</svg>`;
  }

  function motionPreviewCard(opts) {
    const o = opts || {};
    return `<div style="border:1px solid #36333F;border-radius:10px;overflow:hidden;background:#111116;">` +
      `<div id="${esc(o.previewId)}" style="height:102px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(152,99,229,0.10),#111116 74%);border-bottom:1px solid rgba(255,255,255,0.06);">` +
      motionSchematicSvg(o.motionKey || 'float', false) +
      `</div>` +
      `<button type="button" id="${esc(o.playBtnId)}" style="width:100%;height:34px;padding:0 12px;background:#16151D;border:none;color:#EDEBF2;font-size:12px;font-weight:500;cursor:pointer;display:flex;align-items:center;justify-content:space-between;">` +
      `<span style="display:flex;align-items:center;gap:8px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="#B794F4" stroke="none"/></svg><span>Preview motion</span></span>` +
      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>` +
      `</button></div>`;
  }

  function wireDropdown(root, btnSel, menuSel, onPick) {
    const btn = root.querySelector(btnSel);
    const menu = root.querySelector(menuSel);
    if (!btn || !menu) return;
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const open = !menu.classList.contains('is-open');
      root.querySelectorAll('.ts-uni-dd-menu.is-open').forEach((m) => m.classList.remove('is-open'));
      if (open) menu.classList.add('is-open');
    });
    menu.querySelectorAll('.ts-uni-dd-item').forEach((it) => {
      it.addEventListener('click', (ev) => {
        ev.stopPropagation();
        menu.classList.remove('is-open');
        onPick(it.dataset.val);
      });
    });
  }

  function wireMotionPreview(root, previewId, playBtnId, getMotion) {
    const box = root.querySelector('#' + previewId);
    const btn = root.querySelector('#' + playBtnId);
    if (!box || !btn) return;
    btn.addEventListener('click', () => {
      const svg = box.querySelector('svg');
      if (!svg) return;
      svg.style.transition = 'none';
      svg.style.transform = 'scale(0.88) translateY(4px)';
      svg.style.opacity = '0.5';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          svg.style.transition = 'transform 0.55s cubic-bezier(.16,1,.3,1), opacity 0.4s ease';
          svg.style.transform = 'scale(1) translateY(0)';
          svg.style.opacity = '1';
        });
      });
      if (typeof getMotion === 'function') getMotion();
    });
  }

  global.RgInspectorUI = {
    esc, ensureStyles, IN, LB, BTN, CHEV, ICONS, DEPTH_ICONS, WAND_ICON, COPY_ICON,
    wrapRoot, sec, field, textarea, range, chk, sel, color, segmented, bindRange, hideLegacyWrappers,
    visualTileGrid, depthPreviewSvg, depthPanel,
    modeBar, paperDisplayTray, copyOverlayBtn, richDropdown, motionPreviewCard, wireDropdown, wireMotionPreview
  };
}(window));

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
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider,
      .rm-task-body input[type="range"].ts-uni-slider {
        -webkit-appearance: none !important; appearance: none !important;
        width: 100% !important; height: 4px !important; min-height: 4px !important;
        border-radius: 999px !important; outline: none !important; cursor: pointer !important;
        padding: 0 !important; margin: 4px 0 !important; border: none !important;
        background: linear-gradient(90deg, #9863E5 var(--ts-pct, 50%), #262430 var(--ts-pct, 50%)) !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-runnable-track,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-runnable-track,
      .rm-task-body input[type="range"].ts-uni-slider::-webkit-slider-runnable-track {
        height: 4px !important; background: transparent !important; border: none !important; border-radius: 999px !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-thumb,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-webkit-slider-thumb,
      .rm-task-body input[type="range"].ts-uni-slider::-webkit-slider-thumb {
        -webkit-appearance: none !important; appearance: none !important;
        width: 12px !important; height: 12px !important; border-radius: 50% !important;
        background: #E1CEFF !important; border: 2px solid #9863E5 !important; cursor: pointer !important;
        box-shadow: 0 0 0 2px rgba(17,17,22,0.8) !important; margin-top: -4px !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-moz-range-thumb,
      .rg-custom-layer-inspector input[type="range"].ts-uni-slider::-moz-range-thumb,
      .rm-task-body input[type="range"].ts-uni-slider::-moz-range-thumb {
        width: 12px !important; height: 12px !important; border-radius: 50% !important;
        background: #E1CEFF !important; border: 2px solid #9863E5 !important; cursor: pointer !important;
      }
      #modal-top-template-customizer .rg-custom-layer-inspector input.ts-uni-num,
      .rg-custom-layer-inspector input.ts-uni-num,
      .rm-task-body input.ts-uni-num {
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
      /* Universal INSPECTOR_GUIDELINES.md spacing & dropdown action styles */
      #modal-top-template-customizer .rg-inspector-shell .rg-section-body,
      #modal-top-template-customizer .rg-inspector-shell .rm-task-body,
      #modal-top-template-customizer .rg-inspector-shell .rg-slider-stack {
        display: flex !important;
        flex-direction: column !important;
        gap: 14px !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .rg-ctrl-row {
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
        margin: 0 !important;
      }
      #modal-top-template-customizer .rg-inspector-shell input:not([type]):not(.ts-uni-num):not(.raw-keep),
      #modal-top-template-customizer .rg-inspector-shell input[type="text"]:not(.ts-uni-num):not(.raw-keep),
      #modal-top-template-customizer .rg-inspector-shell input[type="number"]:not(.ts-uni-num):not(.rg-size-num),
      #modal-top-template-customizer .rg-inspector-shell textarea:not(.raw-keep) {
        background: #1C1B23 !important;
        background-color: #1C1B23 !important;
        border: 1px solid #36333F !important;
        color: #EDEBF2 !important;
        border-radius: 8px !important;
        font-size: 12px !important;
        padding: 8px 10px !important;
        box-sizing: border-box !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .pss-sec,
      #modal-top-template-customizer .rg-inspector-shell [data-pss-bucket] {
        background: #111116 !important;
        border: none !important;
        border-top: 1px solid rgba(255,255,255,0.06) !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        padding: 16px !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .pss-sec-body,
      #modal-top-template-customizer .rg-inspector-shell .motion-effect-controls {
        display: flex !important;
        flex-direction: column !important;
        gap: 14px !important;
      }
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] {
        display: grid !important;
        grid-template-columns: 1fr auto !important;
        align-items: center !important;
        gap: 8px !important;
      }
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > input[type="range"],
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > select,
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > .rm-upgraded-select,
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > .rm-inspector-color,
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > canvas,
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > small {
        grid-column: 1 / -1 !important;
      }
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > output:empty {
        display: none !important;
      }
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key]:has(.rm-inspector-color) > span {
        display: none !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .motion-effect-controls button:not(.ts-uni-dd-item):not(.rm-preset-play):not([class*="rg-cp-"]):not([class*="ts-uni-"]):not(.rg-import-asset-btn) {
        height: 36px !important;
        padding: 0 12px !important;
        border-radius: 8px !important;
        border: 1px solid #36333F !important;
        background: #1C1B23 !important;
        color: #EDEBF2 !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .motion-effect-atmosphere {
        border: 1px solid #262430 !important;
        border-radius: 10px !important;
        padding: 12px !important;
        background: #16151D !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .motion-effect-atmosphere > summary {
        list-style: none !important;
        cursor: pointer !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        color: #EDEBF2 !important;
      }
      #modal-top-template-customizer .rg-inspector-shell .motion-effect-atmosphere > summary::-webkit-details-marker {
        display: none !important;
      }
      #tpl-hud-timecode {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
      }
      #tpl-hud-speed-select {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        color: #EDEBF2 !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        padding: 0 4px !important;
        cursor: pointer !important;
      }
      #modal-top-template-customizer .rg-inspector-shell label:not(.rg-ctrl-label):not(.ts-uni-switch) {
        font-size: 12px !important;
        font-weight: 500 !important;
        color: #AEABB8 !important;
      }
      @keyframes rgPulseTap {
        0%, 100% { transform: translateY(0); opacity: 0.95; }
        50% { transform: translateY(-3px); opacity: 0.55; }
      }
      .rg-tap-hint-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 10.5px;
        color: #E1CEFF;
        background: rgba(152,99,229,0.16);
        border: 1px solid rgba(152,99,229,0.45);
        border-radius: 999px;
        padding: 2px 8px;
        animation: rgPulseTap 1.6s ease-in-out infinite;
        cursor: pointer;
      }
      #tpl-modal-preview-stage-container.is-hud-visible #tpl-modal-player-hud {
        opacity: 1 !important;
        pointer-events: auto !important;
      }
      #modal-top-template-customizer .rg-inspector-shell label[data-field-key] > output {
        min-width: 50px;
        height: 24px;
        line-height: 22px;
        padding: 0 6px;
        background: #1C1B23;
        border: 1px solid #36333F;
        border-radius: 6px;
        color: #EDEBF2;
        font-size: 11.5px;
        font-weight: 500;
        text-align: center;
        box-sizing: border-box;
      }
      #modal-top-template-customizer .rg-inspector-shell div[style*="grid-template-columns:1fr 1fr"]:not(.rg-visual-tile-grid):not(.rg-text-anim-grid):not(.rg-color-target-grid),
      #modal-top-template-customizer .rg-inspector-shell div[style*="grid-template-columns: 1fr 1fr"]:not(.rg-visual-tile-grid):not(.rg-text-anim-grid):not(.rg-color-target-grid) {
        display: flex !important;
        flex-direction: column !important;
        gap: 14px !important;
      }
      #modal-top-template-customizer .ts-uni-dd-item.ts-uni-dd-add {
        margin-top: 4px;
        border-top: 1px solid #262430;
        padding-top: 8px;
        color: #E1CEFF !important;
        font-weight: 600;
      }
      #modal-top-template-customizer .ts-uni-dd-item.ts-uni-dd-add:hover {
        background: #281C3D !important;
      }
      #modal-top-template-customizer .rg-import-asset-btn,
      .rg-import-asset-btn {
        width: 100% !important;
        height: 36px !important;
        min-height: 36px !important;
        padding: 0 12px !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        border-radius: 8px !important;
        border: 1px solid #36333F !important;
        background: #1C1B23 !important;
        background-color: #1C1B23 !important;
        color: #EDEBF2 !important;
        cursor: pointer !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 8px !important;
        box-shadow: none !important;
        transition: border-color 0.15s, background 0.15s;
      }
      #modal-top-template-customizer .rg-import-asset-btn:hover,
      .rg-import-asset-btn:hover {
        border-color: #9863E5 !important;
        background: #202027 !important;
        background-color: #202027 !important;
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
      .rg-slider-stack { display: flex; flex-direction: column; gap: 14px; }
      .rg-size-num::-webkit-inner-spin-button,
      .rg-size-num::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      .rg-size-num { -moz-appearance: textfield; }
      .rg-cp-slot-only .rg-cp-label,
      .rg-cp-slot-only .rg-cp-trigger { display: none !important; }
      .rg-cp-slot-only .rg-cp-wrap { display: block !important; width: 100%; }
      .rg-cp-slot-only .rg-cp-panel.is-open { display: flex !important; width: 100%; box-sizing: border-box; margin-top: 6px; }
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
    return `<div class="rg-field-group-wrap" style="display:flex;flex-direction:column;gap:8px;">` +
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

  function sel(id, label, opts, cur, iconSvg) {
    const padLeft = iconSvg ? '34px' : '11px';
    return `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${esc(label)}</span>` +
      `<div style="position:relative;display:flex;align-items:center;">` +
      (iconSvg ? `<span style="position:absolute;left:11px;display:inline-flex;align-items:center;pointer-events:none;color:#AEABB8;">${iconSvg}</span>` : '') +
      `<select id="${id}" data-rg-has-chev="1" style="${IN}height:38px;padding-left:${padLeft};padding-right:32px;appearance:none;-webkit-appearance:none;cursor:pointer;">` +
      opts.map((o) => {
        const val = Array.isArray(o) ? o[0] : o;
        const txt = Array.isArray(o) ? o[1] : o;
        return `<option value="${esc(val)}" ${String(val) === String(cur) ? 'selected' : ''}>${esc(txt)}</option>`;
      }).join('') + `</select>` +
      `<span class="rg-sel-chev" style="position:absolute;right:11px;display:inline-flex;align-items:center;pointer-events:none;color:#AEABB8;">${CHEV}</span>` +
      `</div></div>`;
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
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 16px 18px;border-bottom:1px solid rgba(255,255,255,0.06);">` +
      `<span style="font-size:12px;font-weight:500;color:#AEABB8;white-space:nowrap;flex:0 0 auto;margin-right:2px;">${esc(o.label || 'Document mode')}</span>` +
      `<div style="display:flex;align-items:center;gap:4px;background:#1B1921;padding:3px;border-radius:9px;flex-shrink:0;">` +
      `<button type="button" id="${esc(o.vidId || 'rg-mode-video')}" aria-pressed="${!is3D}" style="height:28px;padding:0 10px;font-size:11.5px;font-weight:500;border-radius:7px;border:1px solid ${!is3D ? 'rgba(152,99,229,0.28)' : 'transparent'};cursor:pointer;background:${!is3D ? '#35234E' : 'transparent'};color:${!is3D ? '#E1CEFF' : '#AEABB8'};display:flex;align-items:center;gap:5px;white-space:nowrap;">${VIDEO_ICON}<span>Video</span></button>` +
      `<button type="button" id="${esc(o.d3Id || 'rg-mode-3d')}" aria-pressed="${is3D}" style="height:28px;padding:0 10px;font-size:11.5px;font-weight:500;border-radius:7px;border:1px solid ${is3D ? 'rgba(152,99,229,0.28)' : 'transparent'};cursor:pointer;background:${is3D ? '#35234E' : 'transparent'};color:${is3D ? '#E1CEFF' : '#AEABB8'};display:flex;align-items:center;gap:5px;white-space:nowrap;">${ICONS.cam.replace('#9863E5', 'currentColor')}<span>3D</span></button>` +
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

  const PLUS_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  const UPLOAD_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8"/><path d="m8.5 12.5 3.5 3.5 3.5-3.5"/></svg>';

  function importAssetBtn(opts) {
    ensureStyles();
    const o = opts || {};
    return `<button type="button" class="rg-import-asset-btn" ${o.id ? `id="${esc(o.id)}"` : ''} data-rm-import-asset="true" style="width:100%;height:36px;padding:0 12px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;">${UPLOAD_ICON}<span>${esc(o.label || 'Import asset')}</span></button>`;
  }

  function getImportedAssets() {
    try {
      const raw = localStorage.getItem('rg_imported_assets');
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function recordImportedAsset(tplId, name, url, kind) {
    if (!url) return;
    try {
      const list = getImportedAssets().filter((a) => a.url !== url);
      list.unshift({
        id: 'imp_' + Date.now().toString(36),
        tplId: tplId || 'scene',
        name: name || 'Imported asset',
        url,
        kind: kind || 'image',
        ts: Date.now()
      });
      localStorage.setItem('rg_imported_assets', JSON.stringify(list.slice(0, 32)));
    } catch (_) {}
  }

  function openImportedAssetsModal(curTpl, onApply, onUploadNew) {
    ensureStyles();
    document.getElementById('rg-imported-assets-modal')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'rg-imported-assets-modal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,8,12,0.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;';
    const all = getImportedAssets();
    const tplAssets = all.filter((a) => a.tplId === curTpl);
    const otherAssets = all.filter((a) => a.tplId !== curTpl);
    const cardHtml = (a, badge) =>
      `<div class="rg-imp-card" style="background:#202027;border:1px solid #36333F;border-radius:10px;overflow:hidden;display:flex;flex-direction:column;">` +
      `<div style="aspect-ratio:16/9;background:#111116;display:flex;align-items:center;justify-content:center;overflow:hidden;">` +
      (String(a.kind || '').startsWith('video')
        ? `<video src="${esc(a.url)}" muted style="width:100%;height:100%;object-fit:cover;"></video>`
        : `<img src="${esc(a.url)}" alt="${esc(a.name)}" style="width:100%;height:100%;object-fit:cover;" />`) +
      `</div>` +
      `<div style="padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
      `<div style="min-width:0;"><div style="font-size:12px;font-weight:600;color:#EDEBF2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(a.name)}</div>` +
      `<div style="font-size:10.5px;color:#AEABB8;">${esc(badge)}</div></div>` +
      `<button type="button" class="rg-imp-use" data-url="${esc(a.url)}" data-name="${esc(a.name)}" style="height:28px;padding:0 10px;border-radius:6px;border:1px solid #9863E5;background:#35234E;color:#E1CEFF;font-size:11.5px;font-weight:600;cursor:pointer;flex-shrink:0;">Use</button>` +
      `</div></div>`;
    const grid = (items, badgeFn) => items.length
      ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;">${items.map((a) => cardHtml(a, badgeFn(a))).join('')}</div>`
      : `<div style="padding:14px;border:1px dashed #36333F;border-radius:8px;color:#AEABB8;font-size:12px;text-align:center;">No assets imported yet. Click "+ Import new asset" above to upload.</div>`;
    overlay.innerHTML =
      `<div style="width:min(680px,94vw);max-height:82vh;background:#18181E;border:1px solid #36333F;border-radius:12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.65);">` +
      `<div style="padding:14px 16px;border-bottom:1px solid #262430;display:flex;align-items:center;justify-content:space-between;gap:12px;">` +
      `<div style="display:flex;align-items:center;gap:10px;">${UPLOAD_ICON}<span style="font-size:15px;font-weight:600;color:#E2DEE9;">Imported Assets</span></div>` +
      `<div style="display:flex;align-items:center;gap:8px;">` +
      `<button type="button" id="rg-imp-new-btn" style="height:32px;padding:0 12px;border-radius:8px;border:1px solid #9863E5;background:#35234E;color:#E1CEFF;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">${PLUS_ICON}<span>Import new asset</span></button>` +
      `<button type="button" id="rg-imp-close-btn" aria-label="Close" style="width:32px;height:32px;border-radius:8px;border:1px solid #36333F;background:#202027;color:#AEABB8;font-size:14px;cursor:pointer;">✕</button>` +
      `</div></div>` +
      `<div style="padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:16px;">` +
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="font-size:12px;font-weight:600;color:#E2DEE9;">This template</span>${grid(tplAssets, () => 'Current template')}</div>` +
      (otherAssets.length ? `<div style="display:flex;flex-direction:column;gap:8px;"><span style="font-size:12px;font-weight:600;color:#AEABB8;">All imported assets</span>${grid(otherAssets, (a) => a.tplId || 'Studio')}</div>` : '') +
      `</div></div>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#rg-imp-close-btn')?.addEventListener('click', close);
    overlay.querySelector('#rg-imp-new-btn')?.addEventListener('click', () => {
      close();
      if (typeof onUploadNew === 'function') onUploadNew();
    });
    overlay.querySelectorAll('.rg-imp-use').forEach((btn) => {
      btn.addEventListener('click', () => {
        const url = btn.dataset.url;
        const name = btn.dataset.name;
        close();
        if (typeof onApply === 'function') onApply(url, name);
      });
    });
  }

  function richDropdown(opts) {
    ensureStyles();
    const o = opts || {};
    const items = o.items || [];
    const cur = items.find((it) => String(it.value) === String(o.value)) || items[0] || { value: '', label: '' };
    const tall = !!(o.sublabel || cur.thumb);
    const renderThumb = (t, isMenu) => {
      if (!t) return isMenu ? '' : (o.iconSvg || '');
      const w = isMenu ? 22 : 28;
      const h = isMenu ? 26 : 34;
      if (String(t).trim().charAt(0) === '<') {
        return `<span style="width:${w}px;height:${h}px;border-radius:${isMenu ? 3 : 4}px;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:#EDEBF2;background:#111116;">${t}</span>`;
      }
      return `<img src="${esc(t)}" alt="" style="width:${w}px;height:${h}px;object-fit:cover;border-radius:${isMenu ? 3 : 4}px;background:#111116;flex-shrink:0;display:block;" />`;
    };
    const addHtml = o.addAction
      ? `<button type="button" class="ts-uni-dd-item ts-uni-dd-add" data-val="${esc(o.addAction.value || '__add__')}">${PLUS_ICON}<span>${esc(o.addAction.label || 'Add Image')}</span></button>`
      : '';
    return `<div style="display:flex;flex-direction:column;gap:8px;">${o.label ? `<span style="${LB}">${esc(o.label)}</span>` : ''}` +
      `<div class="ts-uni-dd-wrap" id="${esc(o.wrapId)}">` +
      `<button type="button" id="${esc(o.btnId)}" style="width:100%;min-height:${tall ? 52 : 40}px;padding:${tall ? '8px 12px' : '0 12px'};background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">` +
      `<span style="display:flex;align-items:center;gap:10px;min-width:0;">` +
      renderThumb(cur.thumb, false) +
      `<span style="display:flex;flex-direction:column;gap:1px;min-width:0;"><span style="font-size:12.5px;font-weight:${tall ? 600 : 500};color:#EDEBF2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(cur.label)}</span>` +
      (o.sublabel ? `<span style="font-size:11px;color:#AEABB8;">${esc(o.sublabel)}</span>` : '') +
      `</span></span>${CHEV}</button>` +
      `<div class="ts-uni-dd-menu" id="${esc(o.menuId)}">` +
      items.map((it) => {
        const sel = String(it.value) === String(cur.value);
        return `<button type="button" class="ts-uni-dd-item ${sel ? 'is-selected' : ''}" data-val="${esc(it.value)}">` +
          renderThumb(it.thumb, true) +
          `<span>${esc(it.label)}</span></button>`;
      }).join('') +
      addHtml +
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
    menu.style.zIndex = '220';
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const open = !menu.classList.contains('is-open');
      root.querySelectorAll('.ts-uni-dd-menu.is-open').forEach((m) => m.classList.remove('is-open'));
      if (open) menu.classList.add('is-open');
    });
    if (!window._rgUniDdOutsideBound) {
      window._rgUniDdOutsideBound = true;
      document.addEventListener('click', (ev) => {
        if (ev.target.closest?.('.ts-uni-dd-wrap')) return;
        document.querySelectorAll('.ts-uni-dd-menu.is-open').forEach((m) => m.classList.remove('is-open'));
      });
    }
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

  const PAPER_STYLE_SVGS = {
    broadsheet: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#EEE8D9" stroke="#9D927A"/><line x1="5" y1="5.5" x2="27" y2="5.5" stroke="#28241D" stroke-width="1.6"/><rect x="5" y="8" width="12" height="9" rx="1" fill="#B91C1C" opacity="0.78"/><line x1="19" y1="9" x2="27" y2="9" stroke="#5C5343" stroke-width="1.2"/><line x1="19" y1="12.5" x2="27" y2="12.5" stroke="#5C5343" stroke-width="1.2"/><line x1="19" y1="16" x2="25" y2="16" stroke="#5C5343" stroke-width="1.2"/></svg>',
    archive: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#C9B792" stroke="#674C2F" stroke-dasharray="2.2 1.2"/><line x1="5" y1="5.5" x2="27" y2="5.5" stroke="#33291C" stroke-width="1.5"/><rect x="5" y="8" width="22" height="4" rx="0.8" fill="#674C2F" opacity="0.35"/><line x1="5" y1="15" x2="17" y2="15" stroke="#33291C" stroke-width="1.1"/><line x1="19" y1="15" x2="27" y2="15" stroke="#33291C" stroke-width="1.1"/></svg>',
    saas: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="3" fill="#F7F4EC" stroke="#C8C3B8"/><rect x="4" y="4" width="9" height="3" rx="1" fill="#9863E5"/><line x1="4" y1="10" x2="26" y2="10" stroke="#1F1D2B" stroke-width="1.6"/><rect x="4" y="13" width="24" height="5" rx="1" fill="#E5E1D8"/></svg>',
    scandal: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#EFE8D6" stroke="#A89F8C"/><path d="M24 1L31 8H24Z" fill="#D5CCB8" stroke="#A89F8C"/><line x1="4" y1="6" x2="21" y2="6" stroke="#181614" stroke-width="1.8"/><rect x="4" y="9" width="17" height="3" rx="0.8" fill="#FACC15"/><line x1="4" y1="15" x2="25" y2="15" stroke="#4D4840" stroke-width="1.1"/></svg>',
    victorian: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#D7C7A3" stroke="#6F5B3E" stroke-dasharray="2 1"/><line x1="5" y1="5.5" x2="27" y2="5.5" stroke="#2C2216" stroke-width="1.6"/><circle cx="10" cy="13" r="4" fill="none" stroke="#6F5B3E"/><line x1="17" y1="10" x2="27" y2="10" stroke="#2C2216" stroke-width="1.1"/><line x1="17" y1="14" x2="27" y2="14" stroke="#2C2216" stroke-width="1.1"/></svg>',
    jfk: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#E4DFD5" stroke="#8A857C"/><line x1="4" y1="5.5" x2="28" y2="5.5" stroke="#1B1A18" stroke-width="1.8"/><rect x="4" y="9" width="10" height="9" rx="1" fill="#7A756D"/><line x1="16" y1="10" x2="28" y2="10" stroke="#1B1A18" stroke-width="1.2"/><line x1="16" y1="14" x2="26" y2="14" stroke="#1B1A18" stroke-width="1.2"/></svg>',
    tribune: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#DAD5CA" stroke="#5C5852"/><line x1="4" y1="5.5" x2="28" y2="5.5" stroke="#111" stroke-width="2"/><rect x="4" y="9" width="24" height="3.5" rx="0.8" fill="#111" opacity="0.2"/><line x1="4" y1="15.5" x2="24" y2="15.5" stroke="#333" stroke-width="1.2"/></svg>',
    financial: '<svg width="32" height="22" viewBox="0 0 32 22" aria-hidden="true"><rect x="1" y="1" width="30" height="20" rx="2.5" fill="#F7E4CF" stroke="#B58D6B"/><line x1="4" y1="5.5" x2="28" y2="5.5" stroke="#1C140E" stroke-width="1.6"/><path d="M5 16L11 12L17 14L26 9" fill="none" stroke="#9A3412" stroke-width="1.4"/></svg>'
  };

  const PAPER_FORMAT_SVGS = {
    broadsheet: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="7" y1="7" x2="17" y2="7"/><line x1="7" y1="11" x2="12" y2="11"/><line x1="14" y1="11" x2="17" y2="11"/><line x1="7" y1="15" x2="17" y2="15"/></svg>',
    newspaper: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h14v14H6a2 2 0 0 1-2-2V5z"/><path d="M18 9h2v8a2 2 0 0 1-2 2"/><line x1="7" y1="9" x2="15" y2="9"/><line x1="7" y1="13" x2="15" y2="13"/></svg>',
    tabloid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="6" y="3" width="12" height="18" rx="2"/><rect x="8.5" y="6" width="7" height="4" rx="0.8"/><line x1="8.5" y1="13" x2="15.5" y2="13"/><line x1="8.5" y1="16.5" x2="13.5" y2="16.5"/></svg>',
    compact: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="5" width="14" height="14" rx="2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="16" y2="13"/></svg>',
    'folded-stack': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="6" y="3" width="13" height="14" rx="1.5"/><path d="M4 7v12a2 2 0 0 0 2 2h11"/></svg>',
    'torn-clipping': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4h14v15l-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5-2.5-1.5L5 19V4z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/></svg>'
  };

  function sheetLayerSvg(idx, isMain, accentCol) {
    const col = accentCol || '#9863E5';
    if (isMain) {
      return `<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="10" y="9" width="22" height="22" rx="2" opacity="0.35"/><rect x="34" y="7" width="20" height="22" rx="2" opacity="0.35"/><rect x="19" y="4" width="26" height="32" rx="2.5" fill="rgba(152,99,229,0.22)" stroke="#9863E5" stroke-width="1.6"/><line x1="23" y1="10" x2="41" y2="10" stroke="#EDEBF2" stroke-width="1.5"/><rect x="23" y="14" width="18" height="4" rx="1" fill="${esc(col)}" opacity="0.85"/><line x1="23" y1="22" x2="39" y2="22" stroke="#AEABB8" stroke-width="1.2"/></svg>`;
    }
    const shift = ((idx % 3) - 1) * 7;
    return `<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="${20 + shift}" y="7" width="24" height="26" rx="2" fill="rgba(152,99,229,0.14)" stroke="currentColor"/><line x1="${24 + shift}" y1="13" x2="${40 + shift}" y2="13" stroke="currentColor" stroke-width="1.4"/><rect x="${24 + shift}" y="17" width="14" height="3.5" rx="0.8" fill="${esc(col)}" opacity="0.85"/><line x1="${24 + shift}" y1="24" x2="${38 + shift}" y2="24" stroke="currentColor" opacity="0.7"/></svg>`;
  }

  function visualSheetDropdown(opts) {
    ensureStyles();
    const o = opts || {};
    const tiles = o.tiles || [];
    const cur = tiles.find((t) => t.active) || tiles[0] || { label: '#1', svg: '' };
    return `<div class="rg-text-part-editor" style="display:flex;flex-direction:column;gap:8px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;"><span style="${LB}">${esc(o.label || 'Clipping sheet')}</span>` +
      (o.rightHint ? `<span style="font-size:11px;color:#AEABB8;">${esc(o.rightHint)}</span>` : '') +
      `</div>` +
      `<div class="ts-uni-dd-wrap" id="${esc(o.wrapId)}">` +
      `<button type="button" id="${esc(o.btnId)}" style="width:100%;min-height:58px;padding:8px 12px;background:#281C3D;border:1px solid #9863E5;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;text-align:left;">` +
      `<span style="display:flex;align-items:center;gap:12px;min-width:0;">` +
      `<span style="width:48px;height:30px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:#C4A7F5;">${cur.svg || ''}</span>` +
      `<span style="display:flex;flex-direction:column;gap:1px;min-width:0;">` +
      `<span style="font-size:13px;font-weight:600;color:#E1CEFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(cur.label)}</span>` +
      `<span style="font-size:11px;color:#AEABB8;">Active clipping sheet</span>` +
      `</span></span>${CHEV}</button>` +
      `<div class="ts-uni-dd-menu" id="${esc(o.menuId)}" style="padding:8px;max-height:320px;">` +
      visualTileGrid(tiles) +
      `</div></div></div>`;
  }

  function getCustomThemes() {
    try {
      const raw = localStorage.getItem('rg_custom_paper_themes');
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function saveCustomTheme(theme) {
    try {
      const list = getCustomThemes().filter((t) => t.id !== theme.id);
      list.push(theme);
      localStorage.setItem('rg_custom_paper_themes', JSON.stringify(list.slice(-12)));
    } catch (_) {}
  }

  function themeDropdownWithPreview(opts) {
    const o = opts || {};
    const allItems = (o.items || []).concat(getCustomThemes());
    const items = allItems.map((p) => ({
      value: p.id,
      label: p.label,
      thumb: `<span style="width:16px;height:16px;border-radius:4px;background:${esc(p.bg)};border:2px solid ${esc(p.accent)};display:inline-block;"></span>`
    }));
    const cur = allItems.find((p) => p.id === o.value) || allItems[0] || { bg: '#f6f1e7', text: '#0f172a', accent: '#b91c1c', hl: '#fde047', label: 'Broadsheet Cream' };
    return richDropdown({
      wrapId: o.wrapId, btnId: o.btnId, menuId: o.menuId,
      label: o.label || 'Paper theme preset', value: cur.id, items
    }) +
    `<div id="${esc(o.previewId)}" style="border:1px solid #36333F;border-radius:10px;overflow:hidden;background:#111116;padding:10px 12px;display:flex;align-items:center;gap:12px;">` +
    `<div style="flex:1;height:54px;border-radius:6px;background:${esc(cur.bg)};border:1px solid ${esc(cur.accent)};padding:7px 9px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 4px 12px rgba(0,0,0,0.35);">` +
    `<div style="display:flex;align-items:center;justify-content:space-between;"><span style="font:700 8px Georgia,serif;letter-spacing:0.6px;color:${esc(cur.accent)};text-transform:uppercase;">EDITION</span><span style="width:14px;height:3px;border-radius:2px;background:${esc(cur.accent)};"></span></div>` +
    `<div style="font:700 10.5px Georgia,serif;color:${esc(cur.text)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(cur.label)} Headline</div>` +
    `<div style="height:6px;width:72%;border-radius:2px;background:${esc(cur.hl)};opacity:0.9;"></div>` +
    `</div>` +
    `<div style="display:flex;flex-direction:column;gap:4px;min-width:68px;">` +
    `<span style="font-size:10.5px;font-weight:600;color:#EDEBF2;">Theme look</span>` +
    `<div style="display:flex;gap:4px;">` +
    `<span title="Paper" style="width:12px;height:12px;border-radius:50%;background:${esc(cur.bg)};border:1px solid #4A4656;"></span>` +
    `<span title="Text" style="width:12px;height:12px;border-radius:50%;background:${esc(cur.text)};border:1px solid #4A4656;"></span>` +
    `<span title="Accent" style="width:12px;height:12px;border-radius:50%;background:${esc(cur.accent)};border:1px solid #4A4656;"></span>` +
    `<span title="Highlight" style="width:12px;height:12px;border-radius:50%;background:${esc(cur.hl)};border:1px solid #4A4656;"></span>` +
    `</div></div></div>` +
    (o.applyAllId ? `<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;font-weight:500;color:#EDEBF2;cursor:pointer;padding:2px 0;">` +
      `<span style="color:#AEABB8;">${esc(o.applyAllLabel || 'Apply theme to all sheets')}</span>` +
      `<input type="checkbox" class="ts-uni-switch" id="${esc(o.applyAllId)}" ${o.applyAllChecked !== false ? 'checked' : ''} /></label>` : '') +
    (o.saveBtnId ? `<button type="button" id="${esc(o.saveBtnId)}" style="${BTN}height:34px;font-size:11.5px;gap:6px;">` +
      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>` +
      `<span>Save custom preset</span></button>` : '');
  }

  function customColorSlot(key, hex) {
    if (typeof global.tplBuildColorSwatchHtml !== 'function') return '';
    return `<div id="${esc(key)}-cp-slot" class="rg-cp-slot-only" style="width:100%;">${global.tplBuildColorSwatchHtml(key, '', hex)}</div>`;
  }

  function colorTargetPicker(opts) {
    ensureStyles();
    const o = opts || {};
    const targets = o.targets || [];
    const activeKey = o.activeTarget || (targets[0] && targets[0].key) || 'bg';
    const cur = targets.find((t) => t.key === activeKey) || targets[0] || { key: 'bg', label: 'Paper', color: '#f6f1e7' };
    const cols = Math.min(2, Math.max(1, targets.length));
    return `<div id="${esc(o.idPrefix)}-wrap" class="rg-color-target-picker" style="display:flex;flex-direction:column;gap:8px;">` +
      `<span style="${LB}">${esc(o.label || 'Color')}</span>` +
      `<div style="display:flex;flex-direction:column;gap:10px;padding:10px;border-radius:10px;border:1px solid #36333F;background:#1C1B23;">` +
      `<button type="button" id="${esc(o.idPrefix)}-swatch-btn" title="Pick color" style="display:flex;align-items:center;gap:12px;background:transparent;border:none;padding:0;cursor:pointer;text-align:left;width:100%;">` +
      `<span id="${esc(o.idPrefix)}-swatch" style="width:40px;height:40px;border-radius:50%;background:${esc(cur.color)};border:2px solid #9863E5;flex-shrink:0;box-shadow:0 0 0 3px rgba(152,99,229,0.22);"></span>` +
      `<span style="display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;">` +
      `<span id="${esc(o.idPrefix)}-active-label" style="font-size:12.5px;font-weight:600;color:#EDEBF2;">${esc(cur.label)} color</span>` +
      `<span id="${esc(o.idPrefix)}-hex" style="font-size:11.5px;color:#AEABB8;font-variant-numeric:tabular-nums;">${esc(String(cur.color).toUpperCase())}</span>` +
      `</span>` +
      `<span style="font-size:10.5px;color:#8E899B;">Tap circle</span>` +
      `</button>` +
      customColorSlot(`${o.idPrefix}-cp`, cur.color) +
      `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;padding:4px;border-radius:8px;background:#14131A;">` +
      targets.map((t) => {
        const isAct = t.key === cur.key;
        return `<button type="button" class="${esc(o.idPrefix)}-target-btn" data-target="${esc(t.key)}" data-label="${esc(t.label)}" data-color="${esc(t.color)}" style="height:30px;padding:0 8px;border-radius:6px;border:1px solid ${isAct ? '#9863E5' : 'transparent'};background:${isAct ? '#35234E' : 'transparent'};color:${isAct ? '#E1CEFF' : '#AEABB8'};font-size:11.5px;font-weight:500;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">` +
          `<span class="${esc(o.idPrefix)}-dot" style="width:8px;height:8px;border-radius:50%;background:${esc(t.color)};border:1px solid rgba(255,255,255,0.28);flex-shrink:0;"></span>` +
          `<span>${esc(t.label)}</span></button>`;
      }).join('') +
      `</div></div></div>`;
  }

  function wireColorTargetPicker(root, idPrefixOrOpts, onTargetPick, onColorInput) {
    let idPrefix = idPrefixOrOpts;
    if (idPrefixOrOpts && typeof idPrefixOrOpts === 'object') {
      const o = idPrefixOrOpts;
      idPrefix = o.idPrefix || 'rg-ct';
      onTargetPick = o.onTargetPick;
      onColorInput = o.onColorChange || o.onColorInput;
    }
    const hex = root.querySelector('#' + idPrefix + '-hex');
    const activeLbl = root.querySelector('#' + idPrefix + '-active-label');
    const swatchBtn = root.querySelector('#' + idPrefix + '-swatch-btn');
    const swatch = root.querySelector('#' + idPrefix + '-swatch');
    const cpSlot = root.querySelector('#' + idPrefix + '-cp-cp-slot');
    let activeKey = (root.querySelector('.' + idPrefix + '-target-btn[style*="#35234E"]') || root.querySelector('.' + idPrefix + '-target-btn'))?.dataset.target || 'bg';
    const syncSwatch = (val) => {
      if (swatch) swatch.style.background = val;
      if (hex) hex.textContent = String(val).toUpperCase();
      const activeBtn = root.querySelector('.' + idPrefix + '-target-btn[data-target="' + activeKey + '"]');
      if (activeBtn) {
        activeBtn.dataset.color = val;
        const dot = activeBtn.querySelector('.' + idPrefix + '-dot');
        if (dot) dot.style.background = val;
      }
    };
    if (cpSlot && typeof global.tplWireColorPickers === 'function') {
      global.tplWireColorPickers(cpSlot, (_k, val) => {
        syncSwatch(val);
        if (typeof onColorInput === 'function') onColorInput(activeKey, val);
      });
    }
    if (swatchBtn && cpSlot) {
      swatchBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const panel = cpSlot.querySelector('.rg-cp-panel');
        if (panel) panel.classList.toggle('is-open');
      });
    }
    root.querySelectorAll('.' + idPrefix + '-target-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKey = btn.dataset.target;
        const col = btn.dataset.color || '#ffffff';
        const lbl = btn.dataset.label || activeKey;
        root.querySelectorAll('.' + idPrefix + '-target-btn').forEach((b) => {
          const isAct = b === btn;
          b.style.borderColor = isAct ? '#9863E5' : 'transparent';
          b.style.background = isAct ? '#35234E' : 'transparent';
          b.style.color = isAct ? '#E1CEFF' : '#AEABB8';
        });
        syncSwatch(col);
        if (activeLbl) activeLbl.textContent = lbl + ' color';
        if (cpSlot) {
          const hexInp = cpSlot.querySelector('.rg-cp-hex-inp');
          if (hexInp) { hexInp.value = col; hexInp.dispatchEvent(new Event('input', { bubbles: true })); }
        }
        if (typeof onTargetPick === 'function') onTargetPick(activeKey);
      });
    });
  }

  function textPartEditor(opts) {
    ensureStyles();
    const o = opts || {};
    const parts = o.parts || [];
    const activeKey = o.activePart || (parts[0] && parts[0].key) || 'headline';
    const cur = parts.find((p) => p.key === activeKey) || parts[0] || { key: 'headline', label: 'Headline', value: '', placeholder: '', hint: '' };
    const idP = o.idPrefix || 'rg-copy';
    const fonts = o.fonts || [];
    const fSize = o.fontSize !== undefined ? o.fontSize : 12;
    const tCol = o.textColor || '#EDEBF2';
    const showFooter = (o.showColor !== false) || fonts.length > 0 || o.fontSize !== undefined;
    const showHeader = (o.label !== '' && o.label !== null) || o.showAddPart !== false;
    return `<div id="${esc(idP)}-wrap" style="display:flex;flex-direction:column;gap:10px;">` +
      (showHeader ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
      `<span style="${LB}">${esc(o.label || 'Editorial copy')}</span>` +
      (o.showAddPart !== false ? `<button type="button" id="${esc(idP)}-add" style="background:none;border:none;color:#B794F4;font-size:11.5px;font-weight:600;cursor:pointer;padding:2px 4px;">+ Add part</button>` : '') +
      `</div>` : '') +
      richDropdown({
        wrapId: `${idP}-dd-wrap`, btnId: `${idP}-dd-btn`, menuId: `${idP}-dd-menu`,
        label: 'Editing part', iconSvg: ICONS.type, value: cur.key,
        items: parts.map((p) => ({ value: p.key, label: p.label }))
      }) +
      `<div style="border:1px solid #36333F;border-radius:10px;overflow:hidden;background:#1C1B23;">` +
      `<div id="${esc(idP)}-hint" style="padding:7px 12px;background:#16151D;border-bottom:1px solid #262430;font-size:11px;color:#AEABB8;display:flex;align-items:center;gap:6px;">` +
      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8" style="flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>` +
      `<span>${esc(cur.hint || 'Edit text for ' + cur.label)}</span></div>` +
      `<textarea id="${esc(idP)}-textarea" rows="3" placeholder="${esc(cur.placeholder || '')}" style="width:100%;min-height:84px;box-sizing:border-box;padding:10px 12px;border:none;outline:none;background:transparent;color:#EDEBF2;font-size:13px;line-height:1.45;resize:vertical;font-family:inherit;">${esc(cur.value)}</textarea>` +
      (showFooter ? (() => {
        const effFonts = fonts.length ? fonts : [
          ['DM Sans, sans-serif', 'DM Sans'],
          ['Inter, sans-serif', 'Inter'],
          ['Playfair Display, serif', 'Playfair Display'],
          ['Space Grotesk, sans-serif', 'Space Grotesk'],
          ['JetBrains Mono, monospace', 'JetBrains Mono'],
          ['Merriweather, serif', 'Merriweather']
        ];
        const effSize = o.fontSize !== undefined ? fSize : 22;
        return `<div style="padding:10px;background:#16151D;border-top:1px solid #262430;display:flex;flex-direction:column;gap:8px;">` +
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">` +
        (o.showColor !== false ? `<button type="button" id="${esc(idP)}-color-btn" data-color="${esc(tCol)}" title="Pick text color" style="display:flex;align-items:center;gap:8px;height:34px;padding:0 10px;border:1px solid #36333F;border-radius:8px;background:#1C1B23;flex:1;min-width:0;cursor:pointer;">` +
          `<span id="${esc(idP)}-color-swatch" style="width:18px;height:18px;border-radius:50%;background:${esc(tCol)};border:1.5px solid #9863E5;flex-shrink:0;"></span>` +
          `<span style="font-size:11.5px;color:#AEABB8;">Color</span>` +
          `<span id="${esc(idP)}-color-hex" style="font-size:11.5px;color:#EDEBF2;font-variant-numeric:tabular-nums;margin-left:auto;padding-right:4px;">${esc(String(tCol).toUpperCase())}</span>` +
          `<span style="display:inline-flex;color:#AEABB8;flex-shrink:0;">${CHEV}</span>` +
          `</button>` : '') +
        `<div style="display:flex;align-items:center;gap:6px;height:34px;padding:0 10px;border:1px solid #36333F;border-radius:8px;background:#1C1B23;flex-shrink:0;">` +
          `<span style="font-size:11.5px;color:#AEABB8;">Size</span>` +
          `<input type="number" class="rg-size-num" id="${esc(idP)}-size" min="${o.fontSizeMin || 6}" max="${o.fontSizeMax || 64}" step="0.5" value="${esc(effSize)}" style="width:46px;height:26px;padding:0 4px;border:none;outline:none;background:transparent;color:#EDEBF2;font-size:12px;text-align:center;font-variant-numeric:tabular-nums;" />` +
        `</div></div>` +
        `<div style="position:relative;width:100%;display:flex;align-items:center;"><select id="${esc(idP)}-prop-mode" class="raw-keep" style="${IN}height:34px;padding:0 30px 0 10px;font-size:12px;appearance:none;-webkit-appearance:none;cursor:pointer;">` +
          `<option value="typography" selected>Typography &amp; Font</option>` +
          `<option value="motion">Text Motion</option>` +
        `</select><span style="position:absolute;right:10px;display:inline-flex;pointer-events:none;color:#AEABB8;">${CHEV}</span></div>` +
        `<div id="${esc(idP)}-typo-grp" style="display:flex;flex-direction:column;gap:8px;">` +
          `<div style="position:relative;width:100%;display:flex;align-items:center;"><select id="${esc(idP)}-font" class="raw-keep" style="${IN}height:34px;padding:0 30px 0 10px;font-size:12px;appearance:none;-webkit-appearance:none;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;cursor:pointer;">` +
          effFonts.map((f) => `<option value="${esc(f[0])}" ${String(f[0]) === String(o.font) ? 'selected' : ''}>${esc(f[1])}</option>`).join('') +
          `</select><span style="position:absolute;right:10px;display:inline-flex;pointer-events:none;color:#AEABB8;">${CHEV}</span></div>` +
        `</div>` +

        `<div id="${esc(idP)}-mot-grp" style="display:none;flex-direction:column;gap:10px;">` +
          `<div style="position:relative;width:100%;display:flex;align-items:center;"><select id="${esc(idP)}-txt-anim" class="raw-keep" style="${IN}height:34px;padding:0 30px 0 10px;font-size:12px;appearance:none;-webkit-appearance:none;cursor:pointer;">` +
          [['none', 'No text motion'], ['fade', 'Fade in'], ['slide-up', 'Slide up'], ['typewriter', 'Typewriter'], ['pop', 'Scale pop']].map(([v, l]) => `<option value="${v}">${l}</option>`).join('') +
          `</select><span style="position:absolute;right:10px;display:inline-flex;pointer-events:none;color:#AEABB8;">${CHEV}</span></div>` +
          `<div id="${esc(idP)}-txt-svg-prev" style="height:84px;border:1px solid #36333F;border-radius:8px;background:#111116;display:flex;align-items:center;justify-content:center;overflow:hidden;">${motionSchematicSvg('slide-up', false)}</div>` +
          `<div style="position:relative;width:100%;display:flex;align-items:center;"><select id="${esc(idP)}-txt-ee" class="raw-keep" style="${IN}height:34px;padding:0 30px 0 10px;font-size:12px;appearance:none;-webkit-appearance:none;cursor:pointer;">` +
          [['entry', 'Entry only'], ['exit', 'Exit only'], ['both', 'Entry & Exit'], ['none', 'No Entry/Exit']].map(([v, l]) => `<option value="${v}">${l}</option>`).join('') +
          `</select><span style="position:absolute;right:10px;display:inline-flex;pointer-events:none;color:#AEABB8;">${CHEV}</span></div>` +
        `</div>` +
        (o.showColor !== false ? customColorSlot(`${idP}-cp`, tCol) : '') +
        `</div>`;
      })() : '') +
      `</div></div>`;
  }

  function wireTextPartEditor(root, opts) {
    const o = opts || {};
    const idP = o.idPrefix || 'rg-copy';
    const parts = o.parts || [];
    let activeKey = o.activePart || (parts[0] && parts[0].key) || 'headline';
    const ta = root.querySelector('#' + idP + '-textarea');
    const hintEl = root.querySelector('#' + idP + '-hint span');
    wireDropdown(root, '#' + idP + '-dd-btn', '#' + idP + '-dd-menu', (val) => {
      activeKey = val;
      const p = parts.find((x) => x.key === val);
      const btnText = root.querySelector('#' + idP + '-dd-btn span span');
      if (btnText && p) btnText.textContent = p.label;
      root.querySelectorAll('#' + idP + '-dd-menu .ts-uni-dd-item').forEach((it) => it.classList.toggle('is-selected', it.dataset.val === val));
      if (ta && p) {
        ta.value = p.value || '';
        ta.placeholder = p.placeholder || '';
        ta.focus();
      }
      if (hintEl && p) hintEl.textContent = p.hint || ('Edit text for ' + p.label);
      if (typeof o.onPartChange === 'function') o.onPartChange(val);
    });
    if (ta) {
      ta.addEventListener('input', (e) => {
        const p = parts.find((x) => x.key === activeKey);
        if (p) p.value = e.target.value;
        if (typeof o.onTextInput === 'function') o.onTextInput(activeKey, e.target.value);
      });
    }
    const addBtn = root.querySelector('#' + idP + '-add');
    if (addBtn && typeof o.onAddPart === 'function') {
      addBtn.addEventListener('click', () => o.onAddPart());
    }
    const colBtn = root.querySelector('#' + idP + '-color-btn');
    const colSwatch = root.querySelector('#' + idP + '-color-swatch');
    const colHex = root.querySelector('#' + idP + '-color-hex');
    const cpSlot = root.querySelector('#' + idP + '-cp-cp-slot');
    if (cpSlot && typeof global.tplWireColorPickers === 'function') {
      global.tplWireColorPickers(cpSlot, (_k, val) => {
        if (colBtn) colBtn.dataset.color = val;
        if (colSwatch) colSwatch.style.background = val;
        if (colHex) colHex.textContent = String(val).toUpperCase();
        if (typeof o.onColorInput === 'function') o.onColorInput(val);
      });
    }
    if (colBtn && cpSlot) {
      colBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const panel = cpSlot.querySelector('.rg-cp-panel');
        if (panel) panel.classList.toggle('is-open');
      });
    }
    const fontSel = root.querySelector('#' + idP + '-font');
    if (fontSel && typeof o.onFontChange === 'function') {
      fontSel.addEventListener('change', (e) => o.onFontChange(e.target.value));
    }
    const sizeInp = root.querySelector('#' + idP + '-size');
    if (sizeInp && typeof o.onSizeChange === 'function') {
      sizeInp.addEventListener('input', (e) => o.onSizeChange(Number(e.target.value)));
    }
    const propMode = root.querySelector('#' + idP + '-prop-mode');
    const typoGrp = root.querySelector('#' + idP + '-typo-grp');
    const motGrp = root.querySelector('#' + idP + '-mot-grp');
    if (propMode && typoGrp && motGrp) {
      propMode.addEventListener('change', () => {
        const isMot = propMode.value === 'motion';
        typoGrp.style.display = isMot ? 'none' : 'flex';
        motGrp.style.display = isMot ? 'flex' : 'none';
      });
    }
    const hintPill = root.querySelector('#' + idP + '-hint-pill');
    const dismissHint = () => {
      if (hintPill) hintPill.style.display = 'none';
      try { localStorage.setItem('rg_tpe_hint_seen', '1'); } catch (_) {}
    };
    if (propMode) propMode.addEventListener('click', dismissHint);
    if (hintPill) hintPill.addEventListener('click', () => { dismissHint(); propMode?.focus(); });
    const txtAnim = root.querySelector('#' + idP + '-txt-anim');
    const txtEE = root.querySelector('#' + idP + '-txt-ee');
    const svgBox = root.querySelector('#' + idP + '-txt-svg-prev');
    const syncSvg = () => {
      if (!svgBox || !txtAnim) return;
      const mapKey = txtAnim.value === 'slide-up' ? 'push' : txtAnim.value === 'pop' ? 'zoom' : txtAnim.value === 'typewriter' ? 'pan-right' : txtAnim.value === 'fade' ? 'float' : 'still';
      svgBox.innerHTML = motionSchematicSvg(mapKey, true);
    };
    if (txtAnim) {
      txtAnim.addEventListener('change', (e) => {
        syncSvg();
        if (typeof o.onMotionChange === 'function') o.onMotionChange(e.target.value, txtEE?.value || 'entry');
      });
    }
    if (txtEE) {
      txtEE.addEventListener('change', (e) => {
        if (typeof o.onMotionChange === 'function') o.onMotionChange(txtAnim?.value || 'fade', e.target.value);
      });
    }
  }

  function universalMotionSection(opts) {
    ensureStyles();
    const o = opts || {};
    const idP = o.idPrefix || 'rm-umot';
    const cfg = o.value || {};
    const mode = cfg.mode || 'none';
    const target = cfg.target || 'all';
    const entryAnim = cfg.entryAnim || 'fade';
    const entryDur = cfg.entryDur ?? 0.6;
    const exitAnim = cfg.exitAnim || 'fade';
    const exitDur = cfg.exitDur ?? 0.5;
    const interpCurve = cfg.interpCurve || 'ease';
    const interpTarget = cfg.interpTarget || 'all';
    const layerTargets = o.targets || [
      ['all', 'All layers'],
      ['text', 'Text & titles'],
      ['fg', 'Foreground / subject'],
      ['bg', 'Background']
    ];
    const entryOpts = [
      ['none', 'None'], ['fade', 'Fade in'], ['slide-up', 'Slide up'],
      ['slide-down', 'Slide down'], ['scale', 'Scale pop'], ['zoom', 'Zoom in'], ['blur', 'Blur reveal']
    ];
    const exitOpts = [
      ['none', 'None'], ['fade', 'Fade out'], ['slide-down', 'Slide down'],
      ['slide-up', 'Slide up'], ['scale', 'Scale out'], ['zoom', 'Zoom out'], ['blur', 'Blur out']
    ];
    const interpOpts = [
      ['ease', 'Smooth ease'], ['linear', 'Linear'], ['ease-in', 'Ease in'],
      ['ease-out', 'Ease out'], ['spring', 'Spring overshoot'], ['stepped', 'Stepped']
    ];
    const inner =
      segmented(idP + '-mode-pill', 'data-um-mode', 'Entry & exit mode', [
        ['none', 'None'], ['entry', 'Entry'], ['exit', 'Exit'], ['both', 'Both']
      ], mode) +
      sel(idP + '-target', 'Applies to layer', layerTargets, target, ICONS.layers) +
      `<div id="${esc(idP)}-entry-grp" style="display:${(mode === 'entry' || mode === 'both') ? 'flex' : 'none'};flex-direction:column;gap:14px;">` +
      sel(idP + '-entry-anim', 'Entry animation', entryOpts, entryAnim, ICONS.spark) +
      range(idP + '-entry-dur', 'Entry duration', 0.1, 2.5, 0.05, entryDur, 's') +
      `</div>` +
      `<div id="${esc(idP)}-exit-grp" style="display:${(mode === 'exit' || mode === 'both') ? 'flex' : 'none'};flex-direction:column;gap:14px;">` +
      sel(idP + '-exit-anim', 'Exit animation', exitOpts, exitAnim, ICONS.spark) +
      range(idP + '-exit-dur', 'Exit duration', 0.1, 2.5, 0.05, exitDur, 's') +
      `</div>` +
      `<div style="height:1px;background:rgba(255,255,255,0.06);"></div>` +
      sel(idP + '-interp-curve', 'Motion interpolation', interpOpts, interpCurve, ICONS.sliders) +
      sel(idP + '-interp-target', 'Interpolation applies to', layerTargets, interpTarget, ICONS.layers);
    return sec('Entry, Exit & Interpolation', ICONS.timer, inner, o.open === true);
  }

  function wireUniversalMotionSection(root, opts) {
    const o = opts || {};
    const idP = o.idPrefix || 'rm-umot';
    const state = Object.assign({
      mode: 'none', target: 'all', entryAnim: 'fade', entryDur: 0.6,
      exitAnim: 'fade', exitDur: 0.5, interpCurve: 'ease', interpTarget: 'all'
    }, o.value || {});
    const emit = () => { if (typeof o.onChange === 'function') o.onChange({ ...state }); };
    const entryGrp = root.querySelector('#' + idP + '-entry-grp');
    const exitGrp = root.querySelector('#' + idP + '-exit-grp');
    root.querySelectorAll('.' + idP + '-mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.umMode || 'none';
        root.querySelectorAll('.' + idP + '-mode-pill').forEach((b) => {
          const act = b === btn;
          b.style.background = act ? '#35234E' : 'transparent';
          b.style.borderColor = act ? '#9863E5' : 'transparent';
          b.style.color = act ? '#E1CEFF' : '#AEABB8';
        });
        if (entryGrp) entryGrp.style.display = (state.mode === 'entry' || state.mode === 'both') ? 'flex' : 'none';
        if (exitGrp) exitGrp.style.display = (state.mode === 'exit' || state.mode === 'both') ? 'flex' : 'none';
        emit();
      });
    });
    const bindSel = (suffix, key) => {
      const el = root.querySelector('#' + idP + '-' + suffix);
      if (el) el.addEventListener('change', () => { state[key] = el.value; emit(); });
    };
    bindSel('target', 'target');
    bindSel('entry-anim', 'entryAnim');
    bindSel('exit-anim', 'exitAnim');
    bindSel('interp-curve', 'interpCurve');
    bindSel('interp-target', 'interpTarget');
    bindRange(root, '#' + idP + '-entry-dur', 's', (v) => { state.entryDur = v; emit(); });
    bindRange(root, '#' + idP + '-exit-dur', 's', (v) => { state.exitDur = v; emit(); });
  }

  global.RgInspectorUI = {
    esc, ensureStyles, IN, LB, BTN, CHEV, ICONS, DEPTH_ICONS, WAND_ICON, COPY_ICON, PLUS_ICON, UPLOAD_ICON,
    PAPER_STYLE_SVGS, PAPER_FORMAT_SVGS, sheetLayerSvg,
    wrapRoot, sec, field, textarea, range, chk, sel, color, segmented, bindRange, hideLegacyWrappers,
    visualTileGrid, visualSheetDropdown, depthPreviewSvg, depthPanel,
    modeBar, paperDisplayTray, copyOverlayBtn, importAssetBtn, getImportedAssets, recordImportedAsset, openImportedAssetsModal, richDropdown, motionPreviewCard, motionSchematicSvg,
    getCustomThemes, saveCustomTheme, themeDropdownWithPreview, colorTargetPicker, wireColorTargetPicker,
    textPartEditor, wireTextPartEditor,
    universalMotionSection, wireUniversalMotionSection,
    wireDropdown, wireMotionPreview
  };
}(window));

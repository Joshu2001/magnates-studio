/**
 * Unified Deal Term Sheet–structured Inspector for Map Pin Drop (`map` and `map-pin-drop`).
 * Matches the exact visual tokens, sizing, typography, and live-sync architecture of
 * `deal-term-sheet-3d-engine.js`, with Region Spotlight–aligned cartography & motion presets.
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

  function ensureUnifiedInspectorStyles() {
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
      #modal-top-template-customizer .rg-custom-layer-inspector .ts-cam-sec input.ts-uni-num,
      .rg-custom-layer-inspector .ts-cam-sec input.ts-uni-num {
        width: 54px !important; min-width: 54px !important; max-width: 54px !important;
        border: none !important; flex: 0 0 54px !important;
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
      .ts-uni-dd-wrap { position: relative; width: 100%; }
      .ts-uni-dd-menu {
        position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 60;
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
      .mp-motion-preview {
        display: flex; flex-direction: column; border: 1px solid #36333F;
        border-radius: 10px; overflow: hidden; background: #111116;
      }
      .mp-motion-preview-canvas {
        width: 100%; height: 96px; display: flex; align-items: center; justify-content: center;
        background: radial-gradient(circle at 50% 45%, rgba(152,99,229,0.12), #111116 74%);
      }
    `;
    document.head.appendChild(st);
  }

  const ROUTE_PRESETS = [
    {
      id: 'usa-uk-ua',
      label: 'Transatlantic Corridor',
      sub: 'USA \u2192 UK \u2192 Ukraine',
      routes: [
        { from: 'USA', to: 'UK', fromLat: 39.8, fromLng: -98.5, toLat: 51.5, toLng: -0.12, mode: 'plane', color: '#38bdf8' },
        { from: 'UK', to: 'Ukraine', fromLat: 51.5, fromLng: -0.12, toLat: 48.37, toLng: 31.16, mode: 'plane', color: '#38bdf8' }
      ]
    },
    {
      id: 'usa-ca',
      label: 'Cross-Border Flight',
      sub: 'USA \u2192 Canada',
      routes: [
        { from: 'USA', to: 'Canada', fromLat: 39.8, fromLng: -98.5, toLat: 56.13, toLng: -106.35, mode: 'plane', color: '#38bdf8' }
      ]
    },
    {
      id: 'pacific-rim',
      label: 'Pacific Rim Express',
      sub: 'South Korea \u2192 Singapore \u2192 Australia',
      routes: [
        { from: 'South Korea', to: 'Singapore', fromLat: 35.91, fromLng: 127.77, toLat: 1.35, toLng: 103.82, mode: 'plane', color: '#a855f7' },
        { from: 'Singapore', to: 'Australia', fromLat: 1.35, fromLng: 103.82, toLat: -25.27, toLng: 133.78, mode: 'plane', color: '#2effc6' }
      ]
    },
    {
      id: 'euro-rail',
      label: 'Euro High-Speed Rail',
      sub: 'UK \u2192 France \u2192 Switzerland \u2192 Italy',
      routes: [
        { from: 'UK', to: 'France', fromLat: 54.0, fromLng: -2.0, toLat: 46.23, toLng: 2.21, mode: 'train', color: '#38bdf8' },
        { from: 'France', to: 'Switzerland', fromLat: 46.23, fromLng: 2.21, toLat: 46.82, toLng: 8.23, mode: 'train', color: '#2effc6' },
        { from: 'Switzerland', to: 'Italy', fromLat: 46.82, fromLng: 8.23, toLat: 41.87, toLng: 12.57, mode: 'train', color: '#f59e0b' }
      ]
    }
  ];

  const MAP_STYLES = [
    { id: 'harris-dark', label: 'Dark Editorial', sub: 'Deep slate ocean & crisp borders', swatch: ['#0B1526', '#1C293D'] },
    { id: 'satellite', label: 'Satellite Blue', sub: 'Orbital ocean depth & coastlines', swatch: ['#082447', '#1D4ED8'] },
    { id: 'vox-archival', label: 'Warm Parchment', sub: 'Archival paper & ink lines', swatch: ['#D6CCBC', '#F6F0E6'] },
    { id: 'radar-amber', label: 'Tactical Blueprint', sub: 'Amber & radar grid telemetry', swatch: ['#09121E', '#D97706'] }
  ];

  const MOTION_OPTS = [
    ['orbital-fly', 'Orbital Fly-In', 'Globe spins smoothly toward target leg'],
    ['direct-zoom', 'Direct Optical Zoom', 'Straight zoom from world view to route'],
    ['cinematic-drift', 'Cinematic Drift', 'Zoom combined with lateral pan'],
    ['snap-settle', 'Snap Push + Settle', 'Fast punch-in with smooth deceleration'],
    ['static-frame', 'Static Overview', 'Locked framing with animated arc only']
  ];

  function renderMotionSchematicSvg(motion) {
    const m = motion || 'orbital-fly';
    const shapes = {
      'orbital-fly': '<circle cx="54" cy="34" r="21" fill="rgba(152,99,229,0.12)" stroke="#7C788A" stroke-width="1.3"/><path d="M35,38 Q54,18 73,32" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round"/><circle cx="73" cy="32" r="2.6" fill="#E1CEFF"/>',
      'direct-zoom': '<rect x="14" y="10" width="80" height="48" rx="4" fill="none" stroke="rgba(155,107,255,0.45)" stroke-dasharray="3 2"/><rect x="34" y="21" width="40" height="26" rx="3" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.6"/><path d="M18,14 L33,21 M90,14 L75,21 M18,54 L33,47 M90,54 L75,47" stroke="#9B6BFF" stroke-width="1.3" stroke-linecap="round"/>',
      'cinematic-drift': '<rect x="22" y="14" width="46" height="30" rx="3" fill="none" stroke="rgba(155,107,255,0.4)" stroke-dasharray="3 2"/><rect x="40" y="22" width="46" height="30" rx="3" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.6"/><path d="M30,22 L46,32 M41,33 L47,33 L45,27" fill="none" stroke="#9B6BFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      'snap-settle': '<rect x="12" y="10" width="84" height="48" rx="4" fill="none" stroke="rgba(152,99,229,0.4)" stroke-dasharray="3 2"/><rect x="30" y="18" width="48" height="32" rx="3" fill="rgba(152,99,229,0.22)" stroke="#9863E5" stroke-width="1.8"/>',
      'static-frame': '<rect x="24" y="14" width="60" height="40" rx="4" fill="rgba(130,60,240,0.16)" stroke="#9B6BFF" stroke-width="1.6"/>'
    };
    return `<svg viewBox="0 0 108 68" width="140" height="84" style="display:block;">${shapes[m] || shapes['orbital-fly']}</svg>`;
  }

  function normalizeConfig(raw, tplId) {
    const r = raw || {};
    const defaultRoutes = [
      { from: 'USA', to: 'UK', fromLat: 39.8, fromLng: -98.5, toLat: 51.5, toLng: -0.12, mode: 'plane', color: '#38bdf8' },
      { from: 'UK', to: 'Ukraine', fromLat: 51.5, fromLng: -0.12, toLat: 48.37, toLng: 31.16, mode: 'plane', color: '#38bdf8' }
    ];
    return Object.assign({}, r, {
      is3DMode: tplId === 'map-pin-drop' ? r.is3DMode !== false : !!r.is3DMode,
      projection: r.projection === 'flat' ? 'flat' : 'globe',
      drawOnScreenMode: !!r.drawOnScreenMode,
      activeTraceTransit: r.activeTraceTransit || 'plane',
      mapStyle: r.mapStyle || 'harris-dark',
      cameraMotion: r.cameraMotion || 'orbital-fly',
      routes: Array.isArray(r.routes) && r.routes.length > 0 ? r.routes : defaultRoutes,
      zoomStart: r.zoomStart !== undefined ? Number(r.zoomStart) : 0.8,
      zoomDuration: r.zoomDuration !== undefined ? Number(r.zoomDuration) : 2.2,
      zoomLevel: r.zoomLevel !== undefined ? Number(r.zoomLevel) : 1.9,
      spinSpeed: r.spinSpeed !== undefined ? Number(r.spinSpeed) : 0.35,
      spinDirection: r.spinDirection !== undefined ? Number(r.spinDirection) : 1,
      planeBrightness: r.planeBrightness !== undefined ? Number(r.planeBrightness) : 0.75,
      pitch3D: r.pitch3D !== undefined ? Number(r.pitch3D) : 10,
      yaw3D: r.yaw3D !== undefined ? Number(r.yaw3D) : -3,
      showFlightPath: r.showFlightPath !== false,
      showBorders: r.showBorders !== false,
      showLabels: r.showLabels !== false,
      mapCityDetail: r.mapCityDetail || 'routes',
      showImpactDust: r.showImpactDust !== false,
      showWaterCurrents: r.showWaterCurrents !== false,
      pinMaterial: r.pinMaterial || 'copper',
      pinColor: r.pinColor || '#9863E5',
      showHudCard: r.showHudCard !== false,
      location: r.location || (tplId === 'map-pin-drop' ? 'KYIV, UKRAINE' : 'USA \u2192 UK \u2192 Ukraine'),
      coords: r.coords || (tplId === 'map-pin-drop' ? '50.4501\u00b0N 30.5234\u00b0E' : '2 route legs'),
      telemetry: r.telemetry || 'O.SR5911TES     DFX35.EVA'
    });
  }

  function syncTopBarMode(mode3d) {
    const pVid = document.getElementById('btn-paper-rip-mode-video');
    const p3D = document.getElementById('btn-paper-rip-mode-3d');
    if (pVid && p3D) {
      pVid.setAttribute('aria-pressed', String(!mode3d));
      p3D.setAttribute('aria-pressed', String(!!mode3d));
    }
  }

  global.tplBuildMapPinDropInspector = function tplBuildMapPinDropInspector(container, rawData, tplId, helpers) {
    if (!container) return;
    ensureUnifiedInspectorStyles();

    const id = tplId || 'map';
    const d = normalizeConfig(rawData, id);
    const is3D = !!d.is3DMode;
    const isPinVariant = id === 'map-pin-drop';
    const h = helpers || {};
    const places = (Array.isArray(h.places) && h.places.length)
      ? h.places
      : (Array.isArray(global.WORLD_GEO_DB) ? global.WORLD_GEO_DB : []);
    const mapVehicleShapes = h.mapVehicleShapes || { default: 'Match travel mode', plane: 'Plane', ship: 'Ship', train: 'Train' };
    const mapFlagCodes = h.mapFlagCodes || [];
    const mapRegionNames = h.mapRegionNames || { of: (c) => c };
    const mapLegDuration = h.mapLegDuration || ((r) => Number(r?.seconds) || 1.8);

    const IN = 'background:#1C1B23;border:1px solid #36333F;color:#EDEBF2;border-radius:8px;padding:8px 10px;font-size:12px;outline:none;width:100%;box-sizing:border-box;';
    const LB = 'font-size:12px;color:#AEABB8;font-weight:500;';
    const BTN = 'height:34px;padding:0 12px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;';
    const CHEV_16 = '<svg class="ts-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

    const GLOBE_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
    const ROUTE_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>';
    const CAM_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>';
    const LAYERS_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>';
    const HUD_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="7" y1="10" x2="17" y2="10"/><line x1="7" y1="14" x2="13" y2="14"/></svg>';
    const TIMER_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M12 5V2"/></svg>';
    const WAND_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg>';
    const RESET_ICON = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

    const sec = (title, iconSvg, inner, open, extraCls) =>
      `<details ${open === false ? '' : 'open'} ${extraCls ? `class="${extraCls}"` : ''} style="background:#111116;border:none;border-top:1px solid rgba(255,255,255,0.06);padding:16px;">` +
      `<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;color:#EDEBF2;">` +
      `<span style="display:flex;align-items:center;gap:8px;">${iconSvg || ''}<span>${title}</span></span>${CHEV_16}</summary>` +
      `<div style="display:flex;flex-direction:column;gap:14px;margin-top:16px;">${inner}</div></details>`;

    const subGroup = (title, iconSvg, resetId, inner) =>
      `<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:16px;display:flex;flex-direction:column;gap:12px;">` +
      `<div style="display:flex;align-items:center;justify-content:space-between;">` +
      `<span style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#EDEBF2;">${iconSvg}<span>${title}</span></span>` +
      (resetId ? `<button type="button" id="${resetId}" style="background:none;border:none;color:#AEABB8;font-size:12px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:5px;padding:0;">${RESET_ICON}<span>Reset</span></button>` : '') +
      `</div><div style="display:flex;flex-direction:column;gap:14px;">${inner}</div></div>`;

    const field = (fid, label, val) =>
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${label}</span><input type="text" id="${fid}" value="${esc(val)}" style="${IN}"/></div>`;

    const range = (rid, label, min, max, step, val, unit) => {
      const nVal = Number(val);
      const pct = Math.max(0, Math.min(100, ((nVal - min) / Math.max(1e-6, max - min)) * 100));
      const disp = (step < 1 ? nVal.toFixed(2) : nVal) + (unit || '');
      return `<div style="display:flex;flex-direction:column;gap:8px;">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;">` +
        `<span style="${LB}">${label}</span>` +
        `<input type="text" id="${rid}-v" class="ts-uni-num" data-min="${min}" data-max="${max}" data-unit="${unit || ''}" value="${disp}" />` +
        `</div>` +
        `<input type="range" class="ts-uni-slider" id="${rid}" min="${min}" max="${max}" step="${step}" value="${nVal}" style="--ts-pct:${pct.toFixed(1)}%;"/></div>`;
    };

    const chk = (cid, label, on) =>
      `<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;font-weight:500;color:#EDEBF2;cursor:pointer;padding:2px 0;">` +
      `<span style="color:#AEABB8;">${label}</span>` +
      `<input type="checkbox" class="ts-uni-switch" id="${cid}" ${on ? 'checked' : ''} /></label>`;

    const sel = (sid, label, opts, cur) =>
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">${label}</span><select id="${sid}" style="${IN}height:38px;cursor:pointer;">` +
      opts.map((o) => `<option value="${esc(o[0])}" ${String(o[0]) === String(cur) ? 'selected' : ''}>${esc(o[1])}</option>`).join('') + `</select></div>`;

    const color = (cid, label, val) =>
      `<div style="display:flex;align-items:center;justify-content:space-between;"><span style="${LB}">${label}</span><input type="color" id="${cid}" value="${esc(val)}" style="width:28px;height:22px;border:1px solid #36333F;border-radius:4px;background:#1C1B23;cursor:pointer;"/></div>`;

    const placeOptions = (current) => {
      const sorted = [...places].sort((a, b) => a.name.localeCompare(b.name));
      const known = sorted.find((p) => p.name.toLowerCase() === String(current || '').toLowerCase()
        || (Array.isArray(p.aliases) && p.aliases.includes(String(current || '').toLowerCase())));
      return (known ? '' : '<option value="" selected>Saved location</option>') +
        sorted.map((p) => `<option value="${esc(p.name)}" ${p === known ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
    };

    // ---- Section 1: Globe & Motion (mirrors Paper & Motion)
    const projTiles = [
      ['globe', '3D Globe', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'],
      ['flat', '2D Map', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>']
    ];
    const projPills =
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">Map projection</span>` +
      `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">` +
      projTiles.map((m) => {
        const active = d.projection === m[0];
        return `<button type="button" class="mp-proj-pill" data-proj="${m[0]}" style="min-height:54px;padding:8px 6px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid ${active ? '#9863E5' : 'transparent'};cursor:pointer;background:${active ? '#35234E' : 'transparent'};color:${active ? '#E1CEFF' : '#AEABB8'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;transition:background 0.15s,border-color 0.15s,color 0.15s;">${m[2]}<span>${m[1]}</span></button>`;
      }).join('') + `</div></div>`;

    const isDraw = !!d.drawOnScreenMode;
    const hasTraces = Array.isArray(d.customTracedRoutes) && d.customTracedRoutes.length > 0;
    const stageActions =
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">` +
      `<button type="button" id="mp-btn-draw" style="height:36px;padding:0 10px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid ${isDraw ? '#9863E5' : '#36333F'};background:${isDraw ? '#35234E' : '#1C1B23'};color:${isDraw ? '#E1CEFF' : '#EDEBF2'};cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">` +
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>` +
      `<span>${isDraw ? 'Tracing active' : 'Trace on stage'}</span></button>` +
      `<button type="button" id="mp-btn-center" style="height:36px;padding:0 10px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">` +
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4"/><path d="M12 18v4"/><path d="M2 12h4"/><path d="M18 12h4"/></svg>` +
      `<span>Center on route</span></button>` +
      `</div>` +
      (hasTraces || isDraw
        ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
          `<select id="mp-sel-trace-mode" style="${IN}height:32px;padding:0 8px;flex:1;">` +
          `<option value="plane" ${d.activeTraceTransit === 'plane' ? 'selected' : ''}>Trace as Plane</option>` +
          `<option value="ship" ${d.activeTraceTransit === 'ship' ? 'selected' : ''}>Trace as Ship</option>` +
          `<option value="train" ${d.activeTraceTransit === 'train' ? 'selected' : ''}>Trace as Train</option>` +
          `<option value="line" ${d.activeTraceTransit === 'line' ? 'selected' : ''}>Trace as Line</option>` +
          `</select>` +
          `<button type="button" id="mp-btn-undo-trace" style="${BTN}height:32px;padding:0 10px;" ${(typeof global.tplMapCanUndo === 'function' && global.tplMapCanUndo()) ? '' : 'disabled'}>Undo</button>` +
          `<button type="button" id="mp-btn-clear-trace" style="${BTN}height:32px;padding:0 10px;">Clear</button>` +
          `</div>`
        : '');

    const curStyle = MAP_STYLES.find((s) => s.id === d.mapStyle) || MAP_STYLES[0];
    const stylePicker =
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">Cartography style</span>` +
      `<div class="ts-uni-dd-wrap" id="mp-style-dd-wrap">` +
      `<button type="button" id="mp-style-dd-btn" style="width:100%;min-height:52px;padding:8px 12px;background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">` +
      `<span style="display:flex;align-items:center;gap:10px;min-width:0;">` +
      `<span style="width:28px;height:32px;border-radius:6px;background:linear-gradient(135deg,${curStyle.swatch[0]},${curStyle.swatch[1]});border:1px solid #36333F;flex-shrink:0;"></span>` +
      `<span style="display:flex;flex-direction:column;gap:1px;min-width:0;"><span style="font-size:12.5px;font-weight:600;color:#EDEBF2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(curStyle.label)}</span><span style="font-size:11px;color:#AEABB8;">${esc(curStyle.sub)}</span></span>` +
      `</span>${CHEV_16}</button>` +
      `<div class="ts-uni-dd-menu" id="mp-style-dd-menu">` +
      MAP_STYLES.map((s) =>
        `<button type="button" class="ts-uni-dd-item ${s.id === curStyle.id ? 'is-selected' : ''}" data-val="${s.id}">` +
        `<span style="width:22px;height:22px;border-radius:4px;background:linear-gradient(135deg,${s.swatch[0]},${s.swatch[1]});border:1px solid #36333F;flex-shrink:0;"></span>` +
        `<span>${esc(s.label)}</span></button>`
      ).join('') +
      `</div></div></div>`;

    const curMotion = MOTION_OPTS.find((m) => m[0] === d.cameraMotion) || MOTION_OPTS[0];
    const motionPicker =
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">Camera transition</span>` +
      `<div class="ts-uni-dd-wrap" id="mp-motion-dd-wrap">` +
      `<button type="button" id="mp-motion-dd-btn" style="width:100%;height:40px;padding:0 12px;background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">` +
      `<span style="display:flex;align-items:center;gap:8px;min-width:0;">${WAND_ICON}<span style="font-size:12.5px;font-weight:500;color:#EDEBF2;">${esc(curMotion[1])}</span></span>${CHEV_16}</button>` +
      `<div class="ts-uni-dd-menu" id="mp-motion-dd-menu">` +
      MOTION_OPTS.map((m) =>
        `<button type="button" class="ts-uni-dd-item ${m[0] === curMotion[0] ? 'is-selected' : ''}" data-val="${m[0]}"><span>${esc(m[1])}</span></button>`
      ).join('') +
      `</div></div>` +
      `<div class="mp-motion-preview"><div class="mp-motion-preview-canvas">${renderMotionSchematicSvg(curMotion[0])}</div></div>` +
      `</div>`;

    const spinDirRow =
      `<div style="display:flex;align-items:center;justify-content:space-between;"><span style="${LB}">Spin direction</span>` +
      `<button type="button" id="mp-btn-spin-dir" style="${BTN}height:28px;padding:0 10px;font-size:11.5px;">${d.spinDirection < 0 ? 'East \u2192 West' : 'West \u2192 East'}</button></div>`;

    const globeMotionSec =
      `<details open style="background:#111116;border:none;padding:16px;">` +
      `<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;color:#EDEBF2;">` +
      `<span style="display:flex;align-items:center;gap:8px;">${GLOBE_ICON}<span>Globe &amp; Motion</span></span>${CHEV_16}</summary>` +
      `<div style="display:flex;flex-direction:column;gap:18px;margin-top:16px;">` +
      projPills +
      stageActions +
      `<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:16px;display:flex;flex-direction:column;gap:16px;">` +
      stylePicker +
      motionPicker +
      `</div>` +
      subGroup('Motion timing', TIMER_ICON, 'mp-reset-timing',
        range('mp-zstart', 'Zoom start', 0, 4, 0.2, d.zoomStart, 's') +
        range('mp-zdur', 'Zoom duration', 0.6, 5, 0.2, d.zoomDuration, 's') +
        range('mp-zlvl', 'Target zoom', 1, 2.5, 0.1, d.zoomLevel, '\u00d7') +
        range('mp-spin-speed', 'Globe spin', 0, 2.5, 0.05, d.spinSpeed, '\u00d7') +
        spinDirRow
      ) +
      `</div></details>`;

    // ---- Section 2: Routes & Legs (mirrors Rubber stamps card list)
    const activeRoutes = d.routes;
    const presetDropdown =
      `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">Route preset</span>` +
      `<div class="ts-uni-dd-wrap" id="mp-preset-dd-wrap">` +
      `<button type="button" id="mp-preset-dd-btn" style="width:100%;height:38px;padding:0 12px;background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">` +
      `<span style="font-size:12px;font-weight:500;color:#EDEBF2;">Load a route template\u2026</span>${CHEV_16}</button>` +
      `<div class="ts-uni-dd-menu" id="mp-preset-dd-menu">` +
      ROUTE_PRESETS.map((p, idx) =>
        `<button type="button" class="ts-uni-dd-item" data-preset-idx="${idx}" style="flex-direction:column;align-items:flex-start;gap:2px;">` +
        `<span style="font-weight:600;">${esc(p.label)}</span>` +
        `<span style="font-size:11px;color:#AEABB8;">${esc(p.sub)}</span></button>`
      ).join('') +
      `</div></div></div>`;

    const legCard = (rt, idx) =>
      `<div class="mp-leg-card" data-idx="${idx}" style="background:#1C1B23;border:1px solid #36333F;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:10px;">` +
      `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
      `<span style="font-size:12px;font-weight:600;color:#EDEBF2;">Leg ${idx + 1}</span>` +
      `<div style="display:flex;align-items:center;gap:6px;">` +
      `<select aria-label="Travel method" class="mp-rt-mode" data-idx="${idx}" style="height:26px;padding:0 6px;background:#111116;border:1px solid #36333F;border-radius:6px;color:#EDEBF2;font-size:11.5px;cursor:pointer;">` +
      `<option value="plane" ${(rt.mode || 'plane') === 'plane' ? 'selected' : ''}>Air</option>` +
      `<option value="ship" ${rt.mode === 'ship' ? 'selected' : ''}>Sea</option>` +
      `<option value="train" ${rt.mode === 'train' ? 'selected' : ''}>Rail</option>` +
      `<option value="line" ${rt.mode === 'line' ? 'selected' : ''}>Trace</option>` +
      `<option value="none" ${rt.mode === 'none' ? 'selected' : ''}>None</option>` +
      `</select>` +
      `<input type="color" class="mp-rt-color" data-idx="${idx}" value="${esc(rt.color || '#38bdf8')}" style="width:24px;height:20px;border:1px solid #36333F;border-radius:4px;background:#111116;cursor:pointer;" title="Arc colour"/>` +
      (activeRoutes.length > 1
        ? `<button type="button" class="mp-rt-del" data-idx="${idx}" style="background:none;border:none;color:#AEABB8;font-size:13px;cursor:pointer;padding:0 2px;line-height:1;" title="Remove leg">\u2715</button>`
        : '') +
      `</div></div>` +
      `<div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;">` +
      `<select aria-label="Origin" class="mp-rt-from" data-idx="${idx}" style="${IN}height:34px;padding:0 8px;">${placeOptions(rt.from || 'USA')}</select>` +
      `<span style="color:#AEABB8;font-size:12px;">\u2192</span>` +
      `<select aria-label="Destination" class="mp-rt-to" data-idx="${idx}" style="${IN}height:34px;padding:0 8px;">${placeOptions(rt.to || 'Canada')}</select>` +
      `</div>` +
      `<details style="border-top:1px solid rgba(255,255,255,0.06);padding-top:8px;">` +
      `<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:500;color:#AEABB8;"><span>Vehicle &amp; badge options</span>${CHEV_16}</summary>` +
      `<div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">` +
      `<div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;">` +
      `<div style="display:flex;flex-direction:column;gap:6px;"><span style="${LB}">Vehicle shape</span>` +
      `<select data-map-leg-field="vehicleShape" data-idx="${idx}" style="${IN}height:34px;padding:0 8px;">` +
      Object.entries(mapVehicleShapes).map(([v, lbl]) => `<option value="${esc(v)}" ${rt.vehicleShape === v ? 'selected' : ''}>${esc(lbl)}</option>`).join('') +
      `</select></div>` +
      `<input type="color" data-map-leg-field="vehicleColor" data-idx="${idx}" value="${/^#[0-9a-f]{6}$/i.test(rt.vehicleColor) ? rt.vehicleColor : '#dbeafe'}" style="width:28px;height:34px;border:1px solid #36333F;border-radius:6px;background:#111116;cursor:pointer;" title="Vehicle colour"/>` +
      `</div>` +
      `<div style="display:grid;grid-template-columns:1fr 90px;gap:8px;">` +
      `<input type="text" maxlength="24" placeholder="Custom vehicle label" data-map-leg-field="vehicleLabel" data-idx="${idx}" value="${esc(rt.vehicleLabel || '')}" style="${IN}height:34px;padding:0 8px;" />` +
      `<input type="number" class="mp-rt-seconds" data-idx="${idx}" min="0.4" max="20" step="0.2" value="${mapLegDuration(rt)}" title="Leg duration (s)" style="${IN}height:34px;padding:0 8px;" />` +
      `</div>` +
      (mapFlagCodes.length
        ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">` +
          `<select data-map-leg-field="originFlag" data-idx="${idx}" style="${IN}height:34px;padding:0 8px;"><option value="">Origin flag</option>` +
          mapFlagCodes.map((c) => `<option value="${c}" ${rt.originFlag === c ? 'selected' : ''}>${esc(mapRegionNames.of(c))}</option>`).join('') + `</select>` +
          `<select data-map-leg-field="destinationFlag" data-idx="${idx}" style="${IN}height:34px;padding:0 8px;"><option value="">Dest flag</option>` +
          mapFlagCodes.map((c) => `<option value="${c}" ${rt.destinationFlag === c ? 'selected' : ''}>${esc(mapRegionNames.of(c))}</option>`).join('') + `</select>` +
          `</div>`
        : '') +
      `</div></details></div>`;

    const routesSec = sec('Routes & Legs', ROUTE_ICON,
      presetDropdown +
      `<div style="display:flex;flex-direction:column;gap:8px;">${activeRoutes.map(legCard).join('')}</div>` +
      `<button type="button" id="mp-btn-add-leg" style="${BTN}width:100%;">+ Add leg</button>`,
      true
    );

    // ---- Section 3: 3D Camera & Framing (mirrors 3D Camera & Paper)
    const camPresets = [
      ['Orbital', 10, -3, 1.9, '<circle cx="32" cy="26" r="16" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><path d="M16,29 Q32,16 48,25" fill="none" stroke="currentColor" stroke-width="1.5"/>'],
      ['Equatorial', 0, 0, 1.5, '<circle cx="32" cy="26" r="16" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><line x1="16" y1="26" x2="48" y2="26" stroke="currentColor" stroke-width="1.4"/>'],
      ['High latitude', 38, -12, 1.8, '<circle cx="32" cy="26" r="16" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><ellipse cx="32" cy="18" rx="12" ry="5" fill="none" stroke="currentColor" stroke-width="1.4"/>'],
      ['Low horizon', 52, 18, 2.1, '<path d="M12,38 Q32,20 52,38" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/><line x1="10" y1="40" x2="54" y2="40" stroke="currentColor" stroke-width="1.2"/>'],
      ['Americas', 18, -42, 1.8, '<circle cx="32" cy="26" r="16" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><circle cx="25" cy="23" r="3" fill="currentColor"/>'],
      ['Eurasia', 16, 28, 1.8, '<circle cx="32" cy="26" r="16" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5"/><circle cx="39" cy="22" r="3" fill="currentColor"/>']
    ];
    const camSec = is3D
      ? `<div class="ts-cam-sec">${sec('3D Camera & Framing', CAM_ICON,
        `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">Camera preset</span>` +
        `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">` +
        camPresets.map((p) => {
          const active = Math.abs(d.pitch3D - p[1]) < 1.5 && Math.abs(d.yaw3D - p[2]) < 1.5;
          return `<button type="button" class="mp-cam-preset" data-p="${p[1]}" data-y="${p[2]}" data-z="${p[3]}" style="padding:10px 6px;border-radius:8px;border:1px solid ${active ? '#9863E5' : '#2C2A36'};background:${active ? '#281C3D' : '#1C1B23'};color:${active ? '#EDEBF2' : '#AEABB8'};cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;">` +
            `<svg width="64" height="52" viewBox="0 0 64 52" fill="none" style="color:${active ? '#A779F2' : '#7C788A'};">${p[4]}</svg>` +
            `<span style="font-size:11px;font-weight:500;">${p[0]}</span></button>`;
        }).join('') +
        `</div></div>` +
        subGroup('Orientation', '', 'mp-reset-cam',
          range('mp-pitch', 'Pitch', -45, 65, 1, d.pitch3D, '\u00b0') +
          range('mp-yaw', 'Yaw', -180, 180, 1, d.yaw3D, '\u00b0') +
          range('mp-cam-zoom', 'Zoom', 1, 2.5, 0.1, d.zoomLevel, '\u00d7')
        ),
        false
      )}</div>`
      : '';

    // ---- Section 4: Map Look & Layers
    const matPills = isPinVariant
      ? `<div style="display:flex;flex-direction:column;gap:8px;"><span style="${LB}">Pin material</span>` +
        `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">` +
        [['copper', 'Copper'], ['steel', 'Steel'], ['gold', '24K Gold']].map((m) => {
          const active = d.pinMaterial === m[0];
          return `<button type="button" class="mp-mat-pill" data-mat="${m[0]}" style="height:32px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ${active ? '#9863E5' : 'transparent'};cursor:pointer;background:${active ? '#35234E' : 'transparent'};color:${active ? '#E1CEFF' : '#AEABB8'};">${m[1]}</button>`;
        }).join('') + `</div></div>`
      : '';

    const lookSec = sec('Map Look & Layers', LAYERS_ICON,
      chk('mp-chk-arcs', 'Show transit arcs', d.showFlightPath) +
      chk('mp-chk-borders', 'Country borders & coastlines', d.showBorders) +
      chk('mp-chk-labels', 'City & region labels', d.showLabels) +
      sel('mp-city-detail', 'Label density', [['routes', 'Route endpoints only'], ['cities', 'Major cities']], d.mapCityDetail) +
      range('mp-plane-bright', 'Vehicle brightness', 15, 100, 5, Math.round(d.planeBrightness * 100), '%') +
      matPills +
      (isPinVariant ? chk('mp-chk-dust', 'Ground impact dust', d.showImpactDust) + chk('mp-chk-water', 'Ocean water currents', d.showWaterCurrents) : '') +
      color('mp-pin-color', 'Pin accent colour', d.pinColor),
      false
    );

    // ---- Section 5: Backdrop (Universal)
    const bgHtml = global.tplBuildUniversalBgHtml?.(d) || '';

    // ---- Section 6: HUD & Callouts (closed by default)
    const hudSec = sec('HUD & Callouts', HUD_ICON,
      chk('mp-chk-hud', 'Show route summary card', d.showHudCard) +
      field('mp-hud-loc', 'Summary title', d.location) +
      field('mp-hud-coords', 'Subtitle / telemetry', d.coords) +
      (isPinVariant ? field('mp-hud-telemetry', 'Telemetry code', d.telemetry) : ''),
      false
    );

    container.innerHTML =
      `<div class="rg-custom-layer-inspector" data-rm-preserve="true" style="display:flex;flex-direction:column;gap:0;padding:0;">` +
      `<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px 18px;border-bottom:1px solid rgba(255,255,255,0.06);">` +
      `<span style="font-size:12px;font-weight:500;color:#AEABB8;">Map mode</span>` +
      `<div style="display:flex;align-items:center;gap:4px;background:#1B1921;padding:3px;border-radius:9px;">` +
      `<button type="button" id="btn-mp-mode-video" aria-pressed="${!is3D}" style="height:28px;padding:0 12px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ${!is3D ? '#9863E5' : 'transparent'};cursor:pointer;background:${!is3D ? '#35234E' : 'transparent'};color:${!is3D ? '#E1CEFF' : '#AEABB8'};display:flex;align-items:center;gap:6px;">` +
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>` +
      `<span>Video</span></button>` +
      `<button type="button" id="btn-mp-mode-3d" aria-pressed="${is3D}" style="height:28px;padding:0 12px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ${is3D ? '#9863E5' : 'transparent'};cursor:pointer;background:${is3D ? '#35234E' : 'transparent'};color:${is3D ? '#E1CEFF' : '#AEABB8'};display:flex;align-items:center;gap:6px;">` +
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>` +
      `<span>3D</span></button></div></div>` +
      globeMotionSec +
      routesSec +
      camSec +
      lookSec +
      bgHtml +
      hudSec +
      `<div style="padding:12px 16px 16px;border-top:1px solid rgba(255,255,255,0.06);">` +
      `<button type="button" id="btn-mp-reset-all" style="${BTN}width:100%;height:36px;">Reset everything to defaults</button></div>` +
      `</div>`;

    // ---- Live-sync wiring (mirrors Deal Term Sheet updateData + syncLive)
    const $ = (s) => container.querySelector(s);
    global.tplWireUniversalBgControls?.(id, container);

    const syncLive = (next) => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        const hud = stage.querySelector('.location-hud');
        if (hud) hud.style.display = next.showHudCard === false ? 'none' : '';
      }
      if (typeof global.tplBindInteractiveMapStage === 'function' && stage) {
        global.tplBindInteractiveMapStage(stage);
      }
    };

    const updateData = (patch, rerender) => {
      if (typeof global.tplSetContextualData !== 'function') return;
      const cur = normalizeConfig(global.tplGetContextualData(id), id);
      const next = Object.assign({}, cur, patch);
      global.tplSetContextualData(id, next);
      syncLive(next);
      if (rerender && typeof global.tplRenderContextualInspector === 'function') {
        global.tplRenderContextualInspector(id);
      }
    };

    const bindRange = (selId, key, unit, scale) => {
      const e = $(selId);
      if (!e) return;
      const numEl = $(`${selId}-v`);
      const mul = scale || 1;
      const syncPct = (val) => {
        const mn = parseFloat(e.min), mx = parseFloat(e.max);
        const pct = Math.max(0, Math.min(100, ((val - mn) / Math.max(1e-6, mx - mn)) * 100));
        e.style.setProperty('--ts-pct', `${pct.toFixed(1)}%`);
      };
      e.addEventListener('input', () => {
        const v = parseFloat(e.value);
        syncPct(v);
        if (numEl) numEl.value = (parseFloat(e.step) < 1 ? v.toFixed(2) : v) + (unit || '');
        updateData({ [key]: v * mul });
      });
      if (numEl) {
        const commitNum = () => {
          const raw = parseFloat(String(numEl.value).replace(/[^\d.-]/g, ''));
          if (isNaN(raw)) { numEl.value = e.value + (unit || ''); return; }
          const mn = parseFloat(e.min), mx = parseFloat(e.max);
          const clamped = Math.max(mn, Math.min(mx, raw));
          e.value = clamped;
          syncPct(clamped);
          numEl.value = (parseFloat(e.step) < 1 ? clamped.toFixed(2) : clamped) + (unit || '');
          updateData({ [key]: clamped * mul });
        };
        numEl.addEventListener('change', commitNum);
        numEl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { commitNum(); numEl.blur(); } });
      }
    };

    const bindText = (selId, key) => { const e = $(selId); if (e) e.addEventListener('input', () => updateData({ [key]: e.value })); };
    const bindChk = (selId, key) => { const e = $(selId); if (e) e.addEventListener('change', () => updateData({ [key]: e.checked })); };
    const bindSel = (selId, key) => { const e = $(selId); if (e) e.addEventListener('change', () => updateData({ [key]: e.target.value })); };
    const bindColor = (selId, key) => { const e = $(selId); if (e) e.addEventListener('input', () => updateData({ [key]: e.value })); };

    // Top Video / 3D mode pills
    const btnVid = $('#btn-mp-mode-video');
    const btn3D = $('#btn-mp-mode-3d');
    if (btnVid) btnVid.onclick = () => { syncTopBarMode(false); updateData({ is3DMode: false, drawOnScreenMode: false }, true); };
    if (btn3D) btn3D.onclick = () => { syncTopBarMode(true); updateData({ is3DMode: true }, true); };

    // Projection pills
    container.querySelectorAll('.mp-proj-pill').forEach((btn) => {
      btn.onclick = () => updateData({ projection: btn.dataset.proj }, true);
    });

    // Trace & Center actions
    const btnDraw = $('#mp-btn-draw');
    if (btnDraw) btnDraw.onclick = () => {
      const cur = normalizeConfig(global.tplGetContextualData(id), id);
      const nextDraw = !cur.drawOnScreenMode;
      syncTopBarMode(true);
      updateData({ is3DMode: true, drawOnScreenMode: nextDraw }, true);
    };
    const btnCenter = $('#mp-btn-center');
    if (btnCenter) btnCenter.onclick = () => {
      if (typeof global.tplMapCenterOnRoute === 'function') global.tplMapCenterOnRoute(id);
    };
    bindSel('#mp-sel-trace-mode', 'activeTraceTransit');
    const btnUndo = $('#mp-btn-undo-trace');
    if (btnUndo) btnUndo.onclick = () => { if (typeof global.tplMapUndo === 'function') global.tplMapUndo(); };
    const btnClear = $('#mp-btn-clear-trace');
    if (btnClear) btnClear.onclick = () => {
      if (typeof global.tplMapPushUndo === 'function') global.tplMapPushUndo();
      updateData({ customTracedRoutes: [] }, true);
    };

    // Dropdown menus (Cartography style, Camera transition, Route presets)
    const wireDropdown = (btnSel, menuSel, onSelect) => {
      const btn = $(btnSel), menu = $(menuSel);
      if (!btn || !menu) return;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const open = !menu.classList.contains('is-open');
        container.querySelectorAll('.ts-uni-dd-menu.is-open').forEach((m) => m.classList.remove('is-open'));
        if (open) menu.classList.add('is-open');
      });
      menu.querySelectorAll('.ts-uni-dd-item').forEach((it) => {
        it.addEventListener('click', (ev) => {
          ev.stopPropagation();
          menu.classList.remove('is-open');
          onSelect(it);
        });
      });
    };
    wireDropdown('#mp-style-dd-btn', '#mp-style-dd-menu', (it) => updateData({ mapStyle: it.dataset.val }, true));
    wireDropdown('#mp-motion-dd-btn', '#mp-motion-dd-menu', (it) => updateData({ cameraMotion: it.dataset.val }, true));
    wireDropdown('#mp-preset-dd-btn', '#mp-preset-dd-menu', (it) => {
      const preset = ROUTE_PRESETS[Number(it.dataset.presetIdx)];
      if (!preset) return;
      const routes = preset.routes.map((leg) => ({ ...leg }));
      const last = routes[routes.length - 1];
      updateData({
        routes,
        location: [routes[0].from, ...routes.map((l) => l.to)].join(' \u2192 '),
        coords: `${routes.length} ${routes.length === 1 ? 'leg' : 'legs'}`,
        lat: last.toLat,
        lng: last.toLng
      }, true);
    });
    document.addEventListener('click', () => {
      container.querySelectorAll('.ts-uni-dd-menu.is-open').forEach((m) => m.classList.remove('is-open'));
    });

    // Motion timing & spin
    bindRange('#mp-zstart', 'zoomStart', 's');
    bindRange('#mp-zdur', 'zoomDuration', 's');
    bindRange('#mp-zlvl', 'zoomLevel', '\u00d7');
    bindRange('#mp-spin-speed', 'spinSpeed', '\u00d7');
    const btnSpinDir = $('#mp-btn-spin-dir');
    if (btnSpinDir) btnSpinDir.onclick = () => {
      const cur = normalizeConfig(global.tplGetContextualData(id), id);
      const nextDir = cur.spinDirection < 0 ? 1 : -1;
      btnSpinDir.textContent = nextDir < 0 ? 'East \u2192 West' : 'West \u2192 East';
      updateData({ spinDirection: nextDir });
    };
    const btnResetTiming = $('#mp-reset-timing');
    if (btnResetTiming) btnResetTiming.onclick = () => updateData({ zoomStart: 0.8, zoomDuration: 2.2, zoomLevel: 1.9, spinSpeed: 0.35, spinDirection: 1 }, true);

    // Route legs
    const syncRouteChange = (idx, fieldName, val, rerender) => {
      const latest = normalizeConfig(global.tplGetContextualData(id), id);
      const routes = latest.routes.map((r) => ({ ...r }));
      if (!routes[idx]) return;
      routes[idx][fieldName] = val;
      if (fieldName === 'from' && typeof global.tplResolveGeoLocation === 'function') {
        const g = global.tplResolveGeoLocation(val);
        if (g) { routes[idx].fromLat = g.lat; routes[idx].fromLng = g.lng; }
      } else if (fieldName === 'to' && typeof global.tplResolveGeoLocation === 'function') {
        const g = global.tplResolveGeoLocation(val);
        if (g) {
          routes[idx].toLat = g.lat; routes[idx].toLng = g.lng;
          if (routes[idx + 1]) { routes[idx + 1].from = val; routes[idx + 1].fromLat = g.lat; routes[idx + 1].fromLng = g.lng; }
        }
      }
      const last = routes[routes.length - 1];
      const locLabel = routes.map((r, i) => (i === 0 ? `${r.from} \u2192 ${r.to}` : r.to)).join(' \u2192 ');
      const hudLoc = $('#mp-hud-loc');
      if (hudLoc) hudLoc.value = locLabel;
      updateData({ routes, location: locLabel, lat: last.toLat ?? latest.lat, lng: last.toLng ?? latest.lng }, !!rerender);
    };

    container.querySelectorAll('.mp-rt-from').forEach((el) => { el.onchange = () => syncRouteChange(Number(el.dataset.idx), 'from', el.value, true); });
    container.querySelectorAll('.mp-rt-to').forEach((el) => { el.onchange = () => syncRouteChange(Number(el.dataset.idx), 'to', el.value, true); });
    container.querySelectorAll('.mp-rt-mode').forEach((el) => { el.onchange = () => syncRouteChange(Number(el.dataset.idx), 'mode', el.value, false); });
    container.querySelectorAll('.mp-rt-color').forEach((el) => { el.oninput = () => syncRouteChange(Number(el.dataset.idx), 'color', el.value, false); });
    container.querySelectorAll('.mp-rt-seconds').forEach((el) => { el.onchange = () => syncRouteChange(Number(el.dataset.idx), 'seconds', mapLegDuration({ seconds: el.value }), false); });
    container.querySelectorAll('[data-map-leg-field]').forEach((el) => {
      el.onchange = () => {
        const idx = Number(el.dataset.idx);
        const fName = el.dataset.mapLegField;
        const val = el.type === 'checkbox' ? el.checked : el.value;
        const latest = normalizeConfig(global.tplGetContextualData(id), id);
        const routes = latest.routes.map((r, i) => (i === idx ? { ...r, [fName]: val } : r));
        updateData({ routes });
      };
    });
    container.querySelectorAll('.mp-rt-del').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        const latest = normalizeConfig(global.tplGetContextualData(id), id);
        const routes = latest.routes.filter((_, i) => i !== idx);
        const locLabel = routes.map((r, i) => (i === 0 ? `${r.from} \u2192 ${r.to}` : r.to)).join(' \u2192 ');
        updateData({ routes, location: locLabel, coords: `${routes.length} ${routes.length === 1 ? 'leg' : 'legs'}` }, true);
      };
    });

    const btnAddLeg = $('#mp-btn-add-leg');
    if (btnAddLeg) btnAddLeg.onclick = () => {
      if (typeof global.tplMapPushUndo === 'function') global.tplMapPushUndo();
      const latest = normalizeConfig(global.tplGetContextualData(id), id);
      const routes = latest.routes.map((r) => ({ ...r }));
      const prev = routes[routes.length - 1] || { to: 'USA', toLat: 39.8, toLng: -98.5 };
      const nextName = prev.to === 'Canada' ? 'UK' : (prev.to === 'UK' ? 'Japan' : 'Canada');
      const nextGeo = global.tplResolveGeoLocation?.(nextName) || { name: 'Canada', lat: 56.13, lng: -106.35 };
      const palette = ['#38bdf8', '#9863E5', '#2effc6', '#f59e0b', '#f43f5e'];
      routes.push({
        from: prev.to || 'USA',
        to: nextGeo.name,
        fromLat: prev.toLat ?? 39.8,
        fromLng: prev.toLng ?? -98.5,
        toLat: nextGeo.lat,
        toLng: nextGeo.lng,
        mode: 'plane',
        color: palette[routes.length % palette.length]
      });
      const locLabel = routes.map((r, i) => (i === 0 ? `${r.from} \u2192 ${r.to}` : r.to)).join(' \u2192 ');
      updateData({ routes, location: locLabel, coords: `${routes.length} legs`, lat: nextGeo.lat, lng: nextGeo.lng }, true);
    };

    // 3D Camera presets & sliders
    container.querySelectorAll('.mp-cam-preset').forEach((btn) => {
      btn.onclick = () => updateData({ pitch3D: Number(btn.dataset.p), yaw3D: Number(btn.dataset.y), zoomLevel: Number(btn.dataset.z) }, true);
    });
    bindRange('#mp-pitch', 'pitch3D', '\u00b0');
    bindRange('#mp-yaw', 'yaw3D', '\u00b0');
    bindRange('#mp-cam-zoom', 'zoomLevel', '\u00d7');
    const btnResetCam = $('#mp-reset-cam');
    if (btnResetCam) btnResetCam.onclick = () => updateData({ pitch3D: 10, yaw3D: -3, zoomLevel: 1.9 }, true);

    // Map Look & Layers
    bindChk('#mp-chk-arcs', 'showFlightPath');
    bindChk('#mp-chk-borders', 'showBorders');
    bindChk('#mp-chk-labels', 'showLabels');
    bindSel('#mp-city-detail', 'mapCityDetail');
    bindRange('#mp-plane-bright', 'planeBrightness', '%', 0.01);
    container.querySelectorAll('.mp-mat-pill').forEach((btn) => {
      btn.onclick = () => updateData({ pinMaterial: btn.dataset.mat }, true);
    });
    bindChk('#mp-chk-dust', 'showImpactDust');
    bindChk('#mp-chk-water', 'showWaterCurrents');
    bindColor('#mp-pin-color', 'pinColor');

    // HUD & Reset all
    bindChk('#mp-chk-hud', 'showHudCard');
    bindText('#mp-hud-loc', 'location');
    bindText('#mp-hud-coords', 'coords');
    bindText('#mp-hud-telemetry', 'telemetry');

    const btnResetAll = $('#btn-mp-reset-all');
    if (btnResetAll) btnResetAll.onclick = () => updateData(normalizeConfig({}, id), true);

    setTimeout(() => {
      const stageEl = document.getElementById('tpl-modal-preview-stage');
      if (stageEl && typeof global.tplBindInteractiveMapStage === 'function') {
        global.tplBindInteractiveMapStage(stageEl);
      }
    }, 40);
  };
}(window));

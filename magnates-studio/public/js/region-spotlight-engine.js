(function (global) {
  'use strict';

  const TPL_ID = 'region-spotlight';

  const LOOK_PRESETS = {
    cartographic: {
      label: 'Cartographic (Default)',
      oceanColor: '#BCC8D5',
      oceanDeepColor: '#CAD6E2',
      landColor: '#EBE9E4',
      liftColor: '#FFFFFF',
      borderColor: '#A3A8A2',
      graticuleColor: '#78889A',
      cardBgColor: '#FFFFFF',
      cardTextColor: '#0F172A',
      cardSubColor: '#64748B',
      outlineStyle: 'glow',
      borderWidth: 1.8,
      fillOpacity: 0.54,
      glowStrength: 12
    },
    'dark-editorial': {
      label: 'Dark Editorial',
      oceanColor: '#090D16',
      oceanDeepColor: '#111827',
      landColor: '#1C2434',
      liftColor: '#283348',
      borderColor: '#3B4861',
      graticuleColor: '#64748B',
      cardBgColor: '#111827',
      cardTextColor: '#F8FAFC',
      cardSubColor: '#94A3B8',
      outlineStyle: 'glow',
      borderWidth: 2.0,
      fillOpacity: 0.5,
      glowStrength: 20
    },
    cartoony: {
      label: 'Cartoony Bold',
      oceanColor: '#7CC6E8',
      oceanDeepColor: '#6BB8DC',
      landColor: '#FFF3C4',
      liftColor: '#FFFFFF',
      borderColor: '#2B2D42',
      graticuleColor: '#2B2D42',
      cardBgColor: '#FFFFFF',
      cardTextColor: '#1E293B',
      cardSubColor: '#475569',
      outlineStyle: 'crisp',
      borderWidth: 3.0,
      fillOpacity: 0.68,
      glowStrength: 4
    },
    'warm-parchment': {
      label: 'Warm Parchment',
      oceanColor: '#D6CCBC',
      oceanDeepColor: '#DFD6C7',
      landColor: '#F6F0E6',
      liftColor: '#FFFDF8',
      borderColor: '#8C765C',
      graticuleColor: '#8C765C',
      cardBgColor: '#FCF9F2',
      cardTextColor: '#3B2C1A',
      cardSubColor: '#7A644B',
      outlineStyle: 'glow',
      borderWidth: 1.8,
      fillOpacity: 0.52,
      glowStrength: 10
    },
    blueprint: {
      label: 'Tactical Blueprint',
      oceanColor: '#071936',
      oceanDeepColor: '#0B234A',
      landColor: '#103163',
      liftColor: '#1A4482',
      borderColor: '#4B83C3',
      graticuleColor: '#60A5FA',
      cardBgColor: '#0A2144',
      cardTextColor: '#E0F2FE',
      cardSubColor: '#7DD3FC',
      outlineStyle: 'glow',
      borderWidth: 2.0,
      fillOpacity: 0.46,
      glowStrength: 18
    }
  };

  const REGION_ALIASES = {
    usa: 'United States of America',
    us: 'United States of America',
    'united states': 'United States of America',
    uk: 'United Kingdom',
    britain: 'United Kingdom',
    'great britain': 'United Kingdom',
    uae: 'United Arab Emirates',
    russia: 'Russia',
    'south korea': 'South Korea',
    korea: 'South Korea',
    'north korea': 'North Korea',
    drcongo: 'Dem. Rep. Congo',
    drc: 'Dem. Rep. Congo'
  };

  const SHORT_DISPLAY_NAMES = {
    'United States of America': 'USA'
  };

  const DEFAULTS = {
    region: 'United States of America',
    scope: 'auto', // 'auto' | 'country' | 'india_state' | 'usa_state'
    label: '',
    eyebrow: 'SPOTLIGHT',
    lookPreset: 'cartographic',
    accentColor: '#E8543A',
    liftColor: '',
    oceanColor: '',
    landColor: '',
    borderColor: '',
    cardBgColor: '',
    cardTextColor: '',
    revealStyle: 'radial', // 'radial' | 'fade' | 'outline' | 'pulse'
    eyebrowAnim: 'fade-settle', // 'fade-settle' | 'dash-slide' | 'typewriter' | 'none'
    cameraMotion: 'direct-zoom', // 'direct-zoom' | 'zoom-punch' | 'slow-scale' | 'horizontal-whip' | 'whip-right-left' | 'vertical-drop' | 'diagonal-flythrough' | 'cinematic-drift' | 'snap-settle' | 'static-frame'
    shimmerEnabled: false,
    shimmerStyle: 'sweep', // 'sweep' | 'pulse-sheen' | 'edge-shine'
    shimmerDirection: 'left-to-right', // 'left-to-right' | 'right-to-left' | 'top-to-bottom' | 'bottom-to-top' | 'diagonal'
    shimmerIntensity: 0.45,
    shimmerBlur: 0.24,
    shimmerSpeed: 1.0,
    zoomFromWorld: true,
    revealFrames: 75,
    cameraZoom: 1.06,
    zoomPadding: 1.75,
    showGraticule: true,
    showLabel: true,
    showCoords: true,
    showShadow: true,
    showLocatorPing: true,
    motionSpeed: 1.0,
    motionIntensity: 1.0,
    motionOvershoot: 0.12,
    whipDistance: 36,
    secondaryRegions: [],
    keepPreviousLit: true,
    cityPinStyle: 'beacon-ring', // 'beacon-ring' | 'teardrop-pin' | 'crosshair-target' | 'diamond-crest' | 'flag-beacon'
    cityPinSize: 1.0,
    vignette: 0.08,
    borderWidth: 1.8,
    fillOpacity: 0.54,
    glowStrength: 12,
    cardPosition: 'bottom-left',
    cardStyle: 'frosted',
    cardOffsetX: 0,
    cardOffsetY: 0
  };

  const GEO_URLS = {
    country: '/assets/geo/world-countries.json',
    region_adm1: '/assets/geo/world-regions.json',
    india_state: '/assets/geo/india-states.json',
    usa_state: '/assets/geo/usa-states.json',
    city: '/assets/geo/world-cities.json'
  };

  const geoCache = {
    country: null,
    region_adm1: null,
    india_state: null,
    usa_state: null,
    city: null
  };
  const geoPromises = {};
  const instances = new WeakMap();

  function getConfig(raw) {
    return { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
  }

  function loadGeoSet(key) {
    if (geoCache[key]) return Promise.resolve(geoCache[key]);
    if (geoPromises[key]) return geoPromises[key];
    geoPromises[key] = fetch(GEO_URLS[key])
      .then((r) => {
        if (!r.ok) throw new Error('Geo load failed: ' + key);
        return r.json();
      })
      .then((json) => {
        geoCache[key] = Array.isArray(json) ? json : (Array.isArray(json?.features) ? json.features : []);
        return geoCache[key];
      })
      .catch((err) => {
        console.warn('[RegionSpotlight]', err);
        geoCache[key] = [];
        return [];
      });
    return geoPromises[key];
  }

  function ensureAllGeoLoaded() {
    return Promise.all([
      loadGeoSet('country'),
      loadGeoSet('region_adm1'),
      loadGeoSet('india_state'),
      loadGeoSet('usa_state'),
      loadGeoSet('city')
    ]);
  }

  if (typeof fetch === 'function') {
    ensureAllGeoLoaded();
  }

  function normalizeName(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function findFeature(regionName, scope) {
    const rawQuery = normalizeName(regionName || 'United States of America');
    const aliased = normalizeName(REGION_ALIASES[rawQuery] || rawQuery);

    const order =
      scope === 'country'
        ? ['country']
        : scope === 'region_adm1'
          ? ['region_adm1']
          : scope === 'india_state'
            ? ['india_state']
            : scope === 'usa_state'
              ? ['usa_state']
              : scope === 'city'
                ? ['city']
                : ['country', 'india_state', 'usa_state', 'region_adm1', 'city'];

    for (const setKey of order) {
      const list = geoCache[setKey];
      if (!list) continue;
      for (const f of list) {
        const fname = normalizeName(setKey === 'city' ? f.name : f.properties?.name);
        if (fname === rawQuery || fname === aliased) {
          if (setKey === 'city') return { isCity: true, city: f, scopeKey: 'city' };
          return { feature: f, scopeKey: setKey };
        }
      }
    }
    for (const setKey of order) {
      const list = geoCache[setKey];
      if (!list) continue;
      for (const f of list) {
        const fname = normalizeName(setKey === 'city' ? f.name : f.properties?.name);
        if (fname.startsWith(rawQuery) || fname.includes(rawQuery) || (aliased && fname.includes(aliased))) {
          if (setKey === 'city') return { isCity: true, city: f, scopeKey: 'city' };
          return { feature: f, scopeKey: setKey };
        }
      }
    }
    const fallbackList = geoCache.country || [];
    const usa = fallbackList.find((f) => normalizeName(f.properties?.name) === 'united states of america') || fallbackList[0];
    return usa ? { feature: usa, scopeKey: 'country' } : null;
  }

  function getSuggestions(scope) {
    const keys =
      scope === 'country'
        ? ['country']
        : scope === 'region_adm1'
          ? ['region_adm1']
          : scope === 'india_state'
            ? ['india_state']
            : scope === 'usa_state'
              ? ['usa_state']
              : scope === 'city'
                ? ['city']
                : ['country', 'city', 'india_state', 'usa_state', 'region_adm1'];
    const items = [];
    const seen = new Set();
    for (const k of keys) {
      for (const f of geoCache[k] || []) {
        if (k === 'city') {
          if (f.name && !seen.has(f.name + '|city')) {
            seen.add(f.name + '|city');
            items.push({ name: f.name, display: f.name, scopeKey: 'city', tag: f.country ? `City · ${f.country}` : 'City', pop: f.pop || 0 });
          }
          continue;
        }
        const tag = k === 'country' ? 'Country' : k === 'india_state' ? 'India' : k === 'usa_state' ? 'USA' : (f.properties?.country || 'Region');
        const name = f.properties?.name;
        if (name && !seen.has(name + '|' + k)) {
          seen.add(name + '|' + k);
          items.push({ name, display: SHORT_DISPLAY_NAMES[name] || name, scopeKey: k, tag, pop: 0 });
        }
      }
    }
    // Keep cities sorted by population (biggest cities first) when viewing cities
    if (scope === 'city') return items;
    return items.sort((a, b) => {
      if (a.scopeKey === 'city' && b.scopeKey === 'city') return (b.pop || 0) - (a.pop || 0);
      if (a.scopeKey !== b.scopeKey && (a.scopeKey === 'country' || b.scopeKey === 'country')) return a.scopeKey === 'country' ? -1 : 1;
      return a.display.localeCompare(b.display);
    });
  }

  // Compute smart bounding box around main polygon (fixes USA Aleutians/Alaska, France Guiana, etc.)
  function getFocusBBox(feature) {
    const props = feature.properties || {};
    const rawBBox = props.bbox || [-125, 24, -66, 50];
    const geom = feature.geometry;
    if (!geom || geom.type !== 'MultiPolygon') return rawBBox;

    // If bbox is compact (< 65 deg lon span), use it directly
    if (rawBBox[2] - rawBBox[0] < 65) return rawBBox;

    let bestRing = null;
    let bestArea = -1;
    for (const poly of geom.coordinates) {
      const ring = poly?.[0];
      if (!ring || ring.length < 3) continue;
      let a = 0;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
      }
      const area = Math.abs(a * 0.5);
      if (area > bestArea) {
        bestArea = area;
        bestRing = ring;
      }
    }
    if (!bestRing) return rawBBox;

    let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
    for (const [lon, lat] of bestRing) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    return [minLon, minLat, maxLon, maxLat];
  }

  function formatCoords(lon, lat) {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lonDir = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(1)}° ${latDir} · ${Math.abs(lon).toFixed(1)}° ${lonDir}`;
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#E8543A').replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function easeOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutExpo(x) {
    const t = Math.max(0, Math.min(1, x));
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function computeProjection(bbox, centroid, w, h, cfg, animT, zoomFromWorldP) {
    const [minLon, minLat, maxLon, maxLat] = bbox;
    const targetLon = centroid ? centroid[0] : (minLon + maxLon) / 2;
    const targetLat = centroid ? centroid[1] : (minLat + maxLat) / 2;
    const cosLat = Math.max(0.28, Math.cos((targetLat * Math.PI) / 180));

    const spanLon = Math.max(3.0, (maxLon - minLon) * cosLat);
    const spanLat = Math.max(3.0, maxLat - minLat);
    const padding = Math.max(1.15, Math.min(3.4, Number(cfg.zoomPadding) || 1.75));

    const scaleX = w / (spanLon * padding);
    const scaleY = h / (spanLat * padding);
    const targetScale = Math.min(scaleX, scaleY);

    // Broad world view scale & center for smooth documentary flight
    const worldScale = Math.min(w / 350, h / 168);
    const worldLon = targetLon * 0.15;
    const worldLat = 16;

    const motion = cfg.cameraMotion || 'direct-zoom';
    const mSpd = Math.max(0.35, Number(cfg.motionSpeed) || 1.0);
    const mInt = Math.max(0.4, Number(cfg.motionIntensity) || 1.0);
    const mOver = Math.max(0, Number(cfg.motionOvershoot) || 0.12);
    const whipDeg = Math.max(8, Number(cfg.whipDistance) || 36);
    const rawZoomP = Math.max(0, Math.min(1, zoomFromWorldP * mSpd));
    const safeWorld = Math.max(0.5, worldScale);
    const safeTarget = Math.max(safeWorld, targetScale);
    const pushZoom = 1 + ((Number(cfg.cameraZoom) || 1.06) - 1) * easeInOutCubic(animT);

    let cLon = targetLon;
    let cLat = targetLat;
    let curScale = safeTarget;
    let activeCos = cosLat;

    if (motion === 'static-frame') {
      curScale = safeTarget;
    } else if (motion === 'slow-scale') {
      const startScale = safeTarget * Math.max(0.55, 0.92 - 0.14 * mInt);
      curScale = startScale + (safeTarget - startScale) * easeInOutCubic(Math.min(1, animT * mSpd));
    } else if (motion === 'horizontal-whip' || motion === 'whip-right-left') {
      const whipP = easeOutExpo(rawZoomP);
      const sign = motion === 'whip-right-left' ? 1 : -1;
      const offsetLon = sign * Math.max(whipDeg, (maxLon - minLon) * 1.4);
      cLon = targetLon + offsetLon * (1 - whipP);
      curScale = safeTarget;
    } else if (motion === 'vertical-drop') {
      const dropP = easeOutExpo(rawZoomP);
      const offsetLat = Math.max(12, (maxLat - minLat) * 1.6 * mInt);
      cLat = targetLat + offsetLat * (1 - dropP);
      curScale = safeTarget * (0.9 + 0.1 * dropP);
    } else if (motion === 'diagonal-flythrough') {
      const flyP = easeInOutCubic(rawZoomP);
      const startScale = safeWorld * 1.4;
      curScale = startScale * Math.pow(safeTarget / Math.max(0.5, startScale), flyP);
      cLon = (targetLon - Math.max(20, (maxLon - minLon) * 1.5 * mInt)) * (1 - flyP) + targetLon * flyP;
      cLat = (targetLat + Math.max(12, (maxLat - minLat) * 1.1 * mInt)) * (1 - flyP) + targetLat * flyP;
      activeCos = 1 + (cosLat - 1) * flyP;
    } else if (motion === 'snap-settle') {
      const snapP = easeOutExpo(rawZoomP);
      curScale = safeWorld * Math.pow(safeTarget / safeWorld, snapP);
      const over = Math.sin(rawZoomP * Math.PI) * mOver;
      curScale *= (1 + over);
      const tPan = safeTarget > safeWorld * 1.001
        ? Math.max(0, Math.min(1, (1 - safeWorld / Math.min(safeTarget, curScale)) / (1 - safeWorld / safeTarget)))
        : snapP;
      cLon = worldLon + (targetLon - worldLon) * tPan;
      cLat = worldLat + (targetLat - worldLat) * tPan;
      activeCos = 1 + (cosLat - 1) * tPan;
    } else if (motion === 'cinematic-drift') {
      const zp = cfg.zoomFromWorld ? easeInOutCubic(rawZoomP) : 1;
      curScale = safeWorld * Math.pow(safeTarget / safeWorld, zp);
      const tPan = safeTarget > safeWorld * 1.001
        ? Math.max(0, Math.min(1, (1 - safeWorld / curScale) / (1 - safeWorld / safeTarget)))
        : zp;
      const driftLon = Math.sin(animT * Math.PI * mSpd) * Math.max(1.5, (maxLon - minLon) * 0.08 * mInt);
      const driftLat = Math.cos(animT * Math.PI * 0.5 * mSpd) * Math.max(1.0, (maxLat - minLat) * 0.05 * mInt);
      cLon = worldLon + (targetLon - worldLon) * tPan + driftLon * tPan;
      cLat = worldLat + (targetLat - worldLat) * tPan + driftLat * tPan;
      activeCos = 1 + (cosLat - 1) * tPan;
    } else {
      // 'direct-zoom' or 'zoom-punch'
      const easedZ = motion === 'zoom-punch' ? easeOutExpo(rawZoomP) : easeInOutCubic(rawZoomP);
      const zp = cfg.zoomFromWorld ? easedZ : 1;
      curScale = safeWorld * Math.pow(safeTarget / safeWorld, zp);
      if (motion === 'zoom-punch') curScale *= (1 + Math.sin(rawZoomP * Math.PI) * (mOver * 0.5));
      const tPan = safeTarget > safeWorld * 1.001
        ? Math.max(0, Math.min(1, (1 - safeWorld / Math.min(safeTarget, curScale)) / (1 - safeWorld / safeTarget)))
        : zp;
      cLon = worldLon + (targetLon - worldLon) * tPan;
      cLat = worldLat + (targetLat - worldLat) * tPan;
      activeCos = 1 + (cosLat - 1) * tPan;
    }

    const baseScale = curScale * pushZoom;

    return {
      cLon,
      cLat,
      cosLat: activeCos,
      scale: baseScale,
      project(lon, lat) {
        return [
          w * 0.5 + (lon - cLon) * activeCos * baseScale,
          h * 0.5 - (lat - cLat) * baseScale
        ];
      },
      unproject(px, py) {
        return [
          cLon + (px - w * 0.5) / (activeCos * baseScale),
          cLat - (py - h * 0.5) / baseScale
        ];
      }
    };
  }

  function traceGeometryPath(ctx, geometry, project) {
    if (!geometry || !geometry.coordinates) return 0;
    const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    let totalLen = 0;
    for (const poly of polys) {
      for (const ring of poly) {
        if (!ring || ring.length < 2) continue;
        let prevX = 0, prevY = 0;
        for (let i = 0; i < ring.length; i++) {
          const [px, py] = project(ring[i][0], ring[i][1]);
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            totalLen += Math.hypot(px - prevX, py - prevY);
            ctx.lineTo(px, py);
          }
          prevX = px;
          prevY = py;
        }
        ctx.closePath();
      }
    }
    return totalLen;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawCityPinMarker(ctx, cx, cy, w, h, accent, liftColor, fillP, borderP, t, style, sizeMul) {
    const s = Math.max(0.5, Math.min(2.0, Number(sizeMul) || 1.0));
    const baseR = Math.max(6, w * 0.0085) * s;
    const haloR = Math.min(w, h) * 0.16 * s * (0.2 + 0.8 * fillP);

    ctx.save();
    const haloGrad = ctx.createRadialGradient(cx, cy, haloR * 0.05, cx, cy, haloR);
    haloGrad.addColorStop(0, hexToRgba(accent, 0.52 * fillP));
    haloGrad.addColorStop(0.55, hexToRgba(accent, 0.20 * fillP));
    haloGrad.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    if (style === 'teardrop-pin') {
      const pinH = baseR * 3.1;
      const pinR = baseR * 1.15;
      const tipY = cy;
      const headY = cy - pinH * 0.65;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.38)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.beginPath();
      ctx.arc(cx, headY, pinR, Math.PI * 0.85, Math.PI * 2.15, false);
      ctx.quadraticCurveTo(cx + pinR * 0.65, headY + pinR * 1.1, cx, tipY);
      ctx.quadraticCurveTo(cx - pinR * 0.65, headY + pinR * 1.1, cx - pinR * Math.cos(Math.PI * 0.15), headY + pinR * Math.sin(Math.PI * 0.15));
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = liftColor;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, headY, pinR * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = liftColor;
      ctx.fill();
    } else if (style === 'crosshair-target') {
      const r1 = baseR * 1.65;
      const r2 = baseR * 2.45;
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(1.8, 2.2 * s);
      ctx.beginPath();
      ctx.arc(cx, cy, r1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r2, cy); ctx.lineTo(cx - r1 * 0.55, cy);
      ctx.moveTo(cx + r1 * 0.55, cy); ctx.lineTo(cx + r2, cy);
      ctx.moveTo(cx, cy - r2); ctx.lineTo(cx, cy - r1 * 0.55);
      ctx.moveTo(cx, cy + r1 * 0.55); ctx.lineTo(cx, cy + r2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = liftColor;
      ctx.fill();
      ctx.stroke();
    } else if (style === 'diamond-crest') {
      const d = baseR * 1.6;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = hexToRgba(accent, 0.6);
      ctx.shadowBlur = 12;
      ctx.fillStyle = accent;
      ctx.fillRect(-d, -d, d * 2, d * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = liftColor;
      ctx.strokeRect(-d, -d, d * 2, d * 2);
      ctx.fillStyle = liftColor;
      ctx.fillRect(-d * 0.38, -d * 0.38, d * 0.76, d * 0.76);
      ctx.restore();
    } else if (style === 'flag-beacon') {
      const poleH = baseR * 3.4;
      const flagW = baseR * 2.1;
      const flagH = baseR * 1.25;
      ctx.strokeStyle = liftColor;
      ctx.lineWidth = Math.max(2, 2.4 * s);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - poleH);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - poleH);
      ctx.lineTo(cx + flagW, cy - poleH + flagH * 0.32);
      ctx.lineTo(cx, cy - poleH + flagH);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = liftColor;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    } else {
      // 'beacon-ring'
      const pulsePhase = (t * 0.9) % 1;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + pulsePhase * Math.min(w, h) * 0.08 * s, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(accent, (1 - pulsePhase) * 0.75 * borderP);
      ctx.lineWidth = Math.max(1.5, w * 0.0022);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.fillStyle = liftColor;
      ctx.shadowColor = hexToRgba(accent, 0.7);
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.lineWidth = Math.max(2.5, w * 0.0032);
      ctx.strokeStyle = accent;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderFrame(ctx, w, h, rawCfg, t, totalDuration) {
    const cfg = getConfig(rawCfg);
    const preset = LOOK_PRESETS[cfg.lookPreset] || LOOK_PRESETS.cartographic;

    const oceanColor = cfg.oceanColor || preset.oceanColor;
    const oceanDeepColor = cfg.oceanColor ? cfg.oceanColor : preset.oceanDeepColor;
    const landColor = cfg.landColor || preset.landColor;
    const liftColor = cfg.liftColor || preset.liftColor;
    const borderColor = cfg.borderColor || preset.borderColor;
    const graticuleColor = preset.graticuleColor;
    const cardBgColor = cfg.cardBgColor || preset.cardBgColor;
    const cardTextColor = cfg.cardTextColor || preset.cardTextColor;
    const cardSubColor = preset.cardSubColor;
    const accent = cfg.accentColor || '#E8543A';
    const borderWidth = Number(cfg.borderWidth ?? preset.borderWidth);
    const fillOpacity = Number(cfg.fillOpacity ?? preset.fillOpacity);
    const glowStrength = Number(cfg.glowStrength ?? preset.glowStrength);

    const dur = Math.max(1.5, Number(totalDuration) || 7);
    const revealDur = Math.max(1.0, Math.min(dur * 0.9, (Number(cfg.revealFrames) || 75) / 30));
    const p = Math.max(0, Math.min(1, t / revealDur));
    const globalP = Math.max(0, Math.min(1, t / dur));

    // Choreographed multi-phase timeline matching reference video:
    // 0.00 - 0.14: Broad world map establishing + concentric target ripples
    // 0.14 - 0.44: Smooth documentary zoom flight into target region
    // 0.30 - 0.52: Surrounding map dims + region lifts in white + soft drop shadow
    // 0.42 - 0.68: Accent border traces itself around perimeter
    // 0.60 - 0.84: Accent colour floods into the region
    // 0.70 - 0.96: Frosted card + clean eyebrow/title + coordinates settle in
    const zoomP = cfg.zoomFromWorld ? Math.max(0, Math.min(1, (p - 0.12) / 0.32)) : 1;
    const liftP = easeOutCubic((p - (cfg.zoomFromWorld ? 0.30 : 0.0)) / 0.22);
    const borderP = easeInOutCubic((p - (cfg.zoomFromWorld ? 0.42 : 0.10)) / 0.26);
    const fillP = easeOutCubic((p - (cfg.zoomFromWorld ? 0.60 : 0.32)) / 0.24);
    const cardBoxP = easeOutCubic((p - (cfg.zoomFromWorld ? 0.70 : 0.44)) / 0.14);
    const eyebrowP = easeOutCubic((p - (cfg.zoomFromWorld ? 0.74 : 0.50)) / 0.14);
    const titleP = easeOutCubic((p - (cfg.zoomFromWorld ? 0.77 : 0.55)) / 0.14);
    const coordsP = easeOutCubic((p - (cfg.zoomFromWorld ? 0.83 : 0.63)) / 0.14);

    ctx.save();

    // 1. Ocean Background
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.85);
    bgGrad.addColorStop(0, oceanColor);
    bgGrad.addColorStop(1, oceanDeepColor);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const stops = [{ region: cfg.region, accent: cfg.accentColor || '#E8543A', label: cfg.label || '' }];
    if (Array.isArray(cfg.secondaryRegions)) {
      for (const sr of cfg.secondaryRegions) {
        if (sr && sr.region) stops.push({ region: sr.region, accent: sr.accent || '#2563EB', label: sr.label || '' });
      }
    }

    const segCount = stops.length;
    const segDur = dur / segCount;
    const activeIdx = segCount > 1 ? Math.min(segCount - 1, Math.floor((t / dur) * segCount)) : 0;
    const segT = segCount > 1 ? Math.max(0, t - activeIdx * segDur) : t;
    const activeStop = stops[activeIdx] || stops[0];
    const activeAccent = activeStop.accent || accent;

    const effRevealDur = segCount > 1
      ? Math.max(0.8, Math.min(segDur * 0.85, revealDur))
      : revealDur;
    const pSeg = segCount > 1 ? Math.max(0, Math.min(1, segT / effRevealDur)) : p;
    const isFollowStop = segCount > 1 && activeIdx > 0;
    const segZoomP = isFollowStop
      ? 1
      : (cfg.zoomFromWorld ? Math.max(0, Math.min(1, (pSeg - 0.12) / 0.32)) : 1);
    const segLiftP = easeOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.30 : 0.0)) / 0.22);
    const segBorderP = easeInOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.42 : 0.10)) / 0.26);
    const segFillP = easeOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.60 : 0.32)) / 0.24);
    const segCardBoxP = easeOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.70 : 0.44)) / 0.14);
    const segEyebrowP = easeOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.74 : 0.50)) / 0.14);
    const segTitleP = easeOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.77 : 0.55)) / 0.14);
    const segCoordsP = easeOutCubic((pSeg - (cfg.zoomFromWorld && !isFollowStop ? 0.83 : 0.63)) / 0.14);

    const match = findFeature(activeStop.region, cfg.scope);
    if (!match) {
      ctx.fillStyle = cardTextColor;
      ctx.font = `600 ${Math.round(h * 0.032)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('Loading map boundaries…', w * 0.5, h * 0.5);
      ctx.restore();
      return { cardRect: null, regionRect: null };
    }

    const isCity = !!match.isCity;
    const cityObj = match.city || null;
    const feature = match.feature || null;
    const scopeKey = match.scopeKey;
    const props = feature ? (feature.properties || {}) : { name: cityObj?.name || activeStop.region };
    let bbox = isCity
      ? [cityObj.lon - 4.2, cityObj.lat - 2.8, cityObj.lon + 4.2, cityObj.lat + 2.8]
      : getFocusBBox(feature);
    let centroid = isCity
      ? [cityObj.lon, cityObj.lat]
      : (props.centroid || [(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2]);

    // Smooth camera pan between sequential regions
    if (isFollowStop) {
      const prevMatch = findFeature(stops[activeIdx - 1].region, cfg.scope);
      if (prevMatch) {
        const pCity = prevMatch.city;
        const pFeat = prevMatch.feature;
        const pBBox = prevMatch.isCity
          ? [pCity.lon - 4.2, pCity.lat - 2.8, pCity.lon + 4.2, pCity.lat + 2.8]
          : getFocusBBox(pFeat);
        const pCent = prevMatch.isCity
          ? [pCity.lon, pCity.lat]
          : (pFeat.properties?.centroid || [(pBBox[0] + pBBox[2]) / 2, (pBBox[1] + pBBox[3]) / 2]);
        const flyT = easeInOutCubic(Math.min(1, segT / Math.min(1.1, segDur * 0.4)));
        bbox = [
          pBBox[0] + (bbox[0] - pBBox[0]) * flyT,
          pBBox[1] + (bbox[1] - pBBox[1]) * flyT,
          pBBox[2] + (bbox[2] - pBBox[2]) * flyT,
          pBBox[3] + (bbox[3] - pBBox[3]) * flyT
        ];
        centroid = [
          pCent[0] + (centroid[0] - pCent[0]) * flyT,
          pCent[1] + (centroid[1] - pCent[1]) * flyT
        ];
      }
    }

    const proj = computeProjection(bbox, centroid, w, h, cfg, segT / Math.max(0.5, segDur), segZoomP);
    const [visMinLon, visMaxLat] = proj.unproject(0, 0);
    const [visMaxLon, visMinLat] = proj.unproject(w, h);

    // 2. Graticule Lines
    if (cfg.showGraticule) {
      const lonSpan = visMaxLon - visMinLon;
      const step = lonSpan > 110 ? 20 : lonSpan > 45 ? 10 : lonSpan > 18 ? 5 : 2;
      ctx.save();
      ctx.strokeStyle = hexToRgba(graticuleColor, cfg.lookPreset === 'dark-editorial' ? 0.16 : 0.22);
      ctx.lineWidth = Math.max(0.75, w * 0.0008);
      ctx.beginPath();
      const startLon = Math.floor(visMinLon / step) * step;
      for (let lon = startLon; lon <= visMaxLon; lon += step) {
        const [x1, y1] = proj.project(lon, visMaxLat);
        const [x2, y2] = proj.project(lon, visMinLat);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      const startLat = Math.floor(visMinLat / step) * step;
      for (let lat = startLat; lat <= visMaxLat; lat += step) {
        const [x1, y1] = proj.project(visMinLon, lat);
        const [x2, y2] = proj.project(visMaxLon, lat);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Basemap Landmass + Neighboring Borders
    const basemapSets = isCity
      ? ['country', 'region_adm1']
      : (scopeKey === 'country' ? ['country'] : ['country', scopeKey]);
    for (const setKey of basemapSets) {
      const list = geoCache[setKey] || [];
      ctx.save();
      ctx.beginPath();
      for (const f of list) {
        const fb = f.properties?.bbox;
        if (fb && fb[2] - fb[0] < 180) {
          if (fb[2] < visMinLon - 8 || fb[0] > visMaxLon + 8 || fb[3] < visMinLat - 8 || fb[1] > visMaxLat + 8) {
            continue;
          }
        }
        traceGeometryPath(ctx, f.geometry, proj.project);
      }
      if (setKey === 'country') {
        ctx.fillStyle = landColor;
        ctx.fill();
      }
      ctx.strokeStyle = hexToRgba(borderColor, setKey === 'country' ? 0.52 : 0.35);
      ctx.lineWidth = Math.max(0.7, w * (cfg.lookPreset === 'cartoony' ? 0.0014 : 0.00075));
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    const [cx, cy] = proj.project(centroid[0], centroid[1]);
    const [bMinX, bMaxY] = proj.project(bbox[0], bbox[1]);
    const [bMaxX, bMinY] = proj.project(bbox[2], bbox[3]);
    const regionW = Math.max(24, bMaxX - bMinX);
    const regionH = Math.max(24, bMaxY - bMinY);
    const maxRadius = Math.hypot(regionW, regionH) * 0.72;

    // 3b. Concentric Target Ripple on World/Approach View (matches 0:00.2 -> 0:00.3)
    if (cfg.showLocatorPing && segZoomP < 0.78) {
      const pingFade = Math.max(0, 1 - Math.max(0, segZoomP - 0.25) / 0.53);
      ctx.save();
      ctx.globalAlpha = pingFade;
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const phase = ((t * 1.15) + rIdx * 0.5) % 1;
        const ringR = Math.max(4, w * 0.0055) + phase * Math.min(w, h) * 0.065;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(activeAccent, (1 - phase) * 0.72);
        ctx.lineWidth = Math.max(1.4, w * 0.002);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, w * 0.006), 0, Math.PI * 2);
      ctx.fillStyle = liftColor;
      ctx.fill();
      ctx.lineWidth = Math.max(1.8, w * 0.0025);
      ctx.strokeStyle = activeAccent;
      ctx.stroke();
      ctx.restore();
    }

    // 3c. Surrounding Map Dimming (as camera zooms in & region lifts)
    if (segLiftP > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(10, 15, 28, ${0.14 * segLiftP})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 3d. Previously highlighted sequential regions (keepPreviousLit)
    if (cfg.keepPreviousLit && activeIdx > 0) {
      for (let prevI = 0; prevI < activeIdx; prevI++) {
        const pStop = stops[prevI];
        const pMatch = findFeature(pStop.region, cfg.scope);
        if (!pMatch) continue;
        if (pMatch.isCity && pMatch.city) {
          const [px, py] = proj.project(pMatch.city.lon, pMatch.city.lat);
          drawCityPinMarker(ctx, px, py, w, h, pStop.accent, liftColor, 0.75, 0.75, t, cfg.cityPinStyle, (cfg.cityPinSize || 1) * 0.85);
        } else if (pMatch.feature) {
          ctx.save();
          ctx.beginPath();
          traceGeometryPath(ctx, pMatch.feature.geometry, proj.project);
          ctx.fillStyle = hexToRgba(pStop.accent, fillOpacity * 0.7);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(pStop.accent, 0.8);
          ctx.lineWidth = Math.max(1.0, borderWidth * (w / 1280) * 1.1);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 4. Active Target Region / City Spotlight
    if (isCity) {
      if (segLiftP > 0.01) {
        drawCityPinMarker(ctx, cx, cy, w, h, activeAccent, liftColor, segFillP, segBorderP, t, cfg.cityPinStyle, cfg.cityPinSize);
      }
    } else if (segLiftP > 0.01) {
      // 4a. Drop shadow underneath elevated target region
      if (cfg.showShadow) {
        ctx.save();
        ctx.beginPath();
        traceGeometryPath(ctx, feature.geometry, proj.project);
        ctx.shadowColor = `rgba(15, 23, 42, ${0.28 * segLiftP})`;
        ctx.shadowBlur = Math.max(8, w * 0.016);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.max(3, h * 0.008);
        ctx.fillStyle = liftColor;
        ctx.fill();
        ctx.restore();
      }

      // 4b. White-lifted region base + animated accent color flood
      ctx.save();
      ctx.beginPath();
      traceGeometryPath(ctx, feature.geometry, proj.project);
      ctx.clip();

      ctx.globalAlpha = segLiftP;
      ctx.fillStyle = liftColor;
      ctx.fillRect(bMinX - 24, bMinY - 24, regionW + 48, regionH + 48);

      if (segFillP > 0.005) {
        ctx.globalAlpha = 1;
        if (cfg.revealStyle === 'radial') {
          const rOuter = Math.max(4, maxRadius * (0.12 + 1.18 * segFillP));
          const radGrad = ctx.createRadialGradient(cx, cy, rOuter * 0.08, cx, cy, rOuter);
          radGrad.addColorStop(0, hexToRgba(activeAccent, fillOpacity * segFillP));
          radGrad.addColorStop(0.72, hexToRgba(activeAccent, fillOpacity * 0.92 * segFillP));
          radGrad.addColorStop(1, hexToRgba(activeAccent, 0));
          ctx.fillStyle = radGrad;
          ctx.fillRect(bMinX - 24, bMinY - 24, regionW + 48, regionH + 48);
        } else if (cfg.revealStyle === 'fade' || cfg.revealStyle === 'pulse') {
          const pulseMul = cfg.revealStyle === 'pulse' ? 0.85 + 0.15 * Math.sin(t * 5) : 1;
          ctx.fillStyle = hexToRgba(activeAccent, fillOpacity * segFillP * pulseMul);
          ctx.fillRect(bMinX - 24, bMinY - 24, regionW + 48, regionH + 48);
        } else if (cfg.revealStyle === 'outline') {
          ctx.fillStyle = hexToRgba(activeAccent, fillOpacity * 0.55 * segFillP);
          ctx.fillRect(bMinX - 24, bMinY - 24, regionW + 48, regionH + 48);
        }

        // Optional Country Shimmer Sweep after selection
        if (cfg.shimmerEnabled && segFillP > 0.5) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const sSpeed = Math.max(0.25, Number(cfg.shimmerSpeed) || 1.0);
          const sInt = Math.max(0.08, Math.min(1.0, Number(cfg.shimmerIntensity) || 0.45));
          const sBlur = Math.max(0.06, Math.min(0.6, Number(cfg.shimmerBlur) || 0.24));
          const sStyle = cfg.shimmerStyle || 'sweep';

          if (sStyle === 'pulse-sheen') {
            const pAlpha = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3.5 * sSpeed))) * sInt * 0.75;
            ctx.fillStyle = `rgba(255,255,255,${pAlpha})`;
            ctx.fillRect(bMinX - 24, bMinY - 24, regionW + 48, regionH + 48);
          } else {
            const sPhase = ((t * 0.85 * sSpeed) % 1.35) / 1.35;
            const dir = cfg.shimmerDirection || 'left-to-right';
            let x0 = bMinX - regionW * 0.35, y0 = bMinY, x1 = bMaxX + regionW * 0.35, y1 = bMinY;
            if (dir === 'right-to-left') { x0 = bMaxX + regionW * 0.35; x1 = bMinX - regionW * 0.35; }
            else if (dir === 'top-to-bottom') { x0 = cx; y0 = bMinY - regionH * 0.35; x1 = cx; y1 = bMaxY + regionH * 0.35; }
            else if (dir === 'bottom-to-top') { x0 = cx; y0 = bMaxY + regionH * 0.35; x1 = cx; y1 = bMinY - regionH * 0.35; }
            else if (dir === 'diagonal') { x0 = bMinX - regionW * 0.3; y0 = bMinY - regionH * 0.3; x1 = bMaxX + regionW * 0.3; y1 = bMaxY + regionH * 0.3; }
            const sx = x0 + (x1 - x0) * sPhase;
            const sy = y0 + (y1 - y0) * sPhase;
            const dx = x1 - x0, dy = y1 - y0;
            const len = Math.max(1, Math.hypot(dx, dy));
            const bandW = len * sBlur;
            const ux = (dx / len) * bandW, uy = (dy / len) * bandW;
            const sGrad = ctx.createLinearGradient(sx - ux, sy - uy, sx + ux, sy + uy);
            sGrad.addColorStop(0, 'rgba(255,255,255,0)');
            sGrad.addColorStop(0.5, `rgba(255,255,255,${sInt})`);
            sGrad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sGrad;
            ctx.fillRect(bMinX - 24, bMinY - 24, regionW + 48, regionH + 48);
          }
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // 4c. Animated Perimeter Border Trace + Glow
    if (!isCity && segBorderP > 0.01) {
      ctx.save();
      ctx.beginPath();
      const perim = traceGeometryPath(ctx, feature.geometry, proj.project);
      if (segBorderP < 0.995 && perim > 0) {
        const drawn = perim * segBorderP;
        ctx.setLineDash([drawn, perim + 50]);
      }
      if (glowStrength > 0) {
        ctx.shadowColor = hexToRgba(activeAccent, 0.72 * segBorderP);
        ctx.shadowBlur = glowStrength * (w / 1280);
      }
      ctx.strokeStyle = hexToRgba(activeAccent, 0.96);
      ctx.lineWidth = Math.max(1.2, borderWidth * (w / 1280) * 1.45);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      if (preset.outlineStyle === 'glow' && segBorderP > 0.7) {
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = hexToRgba('#FFFFFF', 0.48 * Math.min(1, (segBorderP - 0.7) / 0.3));
        ctx.lineWidth = Math.max(0.7, (w / 1280) * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Optional Edge Vignette
    if (Number(cfg.vignette) > 0) {
      const vAlpha = Math.min(0.65, Number(cfg.vignette));
      const vGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.78);
      vGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(1, `rgba(10, 15, 28, ${vAlpha})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Floating Callout Card with Staggered Eyebrow Animation
    let cardRect = null;
    if (cfg.showLabel && segCardBoxP > 0.01) {
      const rawName = props.name || activeStop.region;
      const displayName = (activeStop.label && activeStop.label.trim())
        ? activeStop.label.trim()
        : (SHORT_DISPLAY_NAMES[rawName] || rawName);
      const eyebrowText = (cfg.eyebrow && cfg.eyebrow.trim()) ? cfg.eyebrow.trim().toUpperCase() : 'SPOTLIGHT';
      const coordsText = formatCoords(centroid[0], centroid[1]);

      const scaleUnit = Math.min(w, h);
      const padX = Math.round(scaleUnit * 0.032);
      const padY = Math.round(scaleUnit * 0.025);
      const eyebrowSize = Math.max(10, Math.round(scaleUnit * 0.017));
      const titleSize = Math.max(16, Math.round(scaleUnit * 0.044));
      const coordsSize = Math.max(10, Math.round(scaleUnit * 0.018));

      ctx.save();
      ctx.font = `700 ${eyebrowSize}px Inter, system-ui, sans-serif`;
      const eyeW = ctx.measureText(eyebrowText).width + eyebrowSize * 1.8;
      ctx.font = `800 ${titleSize}px Inter, system-ui, sans-serif`;
      const titleW = ctx.measureText(displayName).width;
      ctx.font = `500 ${coordsSize}px Inter, system-ui, sans-serif`;
      const coordsW = cfg.showCoords ? ctx.measureText(coordsText).width : 0;

      const cardW = Math.max(scaleUnit * 0.24, Math.max(eyeW, titleW, coordsW) + padX * 2);
      const lineGap = Math.round(scaleUnit * 0.008);
      const cardH = padY * 2 + eyebrowSize + lineGap + titleSize + (cfg.showCoords ? lineGap + coordsSize : 0);

      const margin = Math.round(scaleUnit * 0.045);
      let cardX = margin;
      let cardY = h - cardH - margin;
      if (cfg.cardPosition === 'bottom-right') {
        cardX = w - cardW - margin;
        cardY = h - cardH - margin;
      } else if (cfg.cardPosition === 'top-left') {
        cardX = margin;
        cardY = margin;
      } else if (cfg.cardPosition === 'top-right') {
        cardX = w - cardW - margin;
        cardY = margin;
      }
      cardX += (Number(cfg.cardOffsetX) || 0) * (w / 100);
      cardY += (Number(cfg.cardOffsetY) || 0) * (h / 100);
      cardY += (1 - segCardBoxP) * (scaleUnit * 0.024);

      ctx.globalAlpha = segCardBoxP;
      if (cfg.cardStyle !== 'minimal') {
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
        ctx.shadowBlur = Math.round(scaleUnit * 0.032);
        ctx.shadowOffsetY = Math.round(scaleUnit * 0.008);
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, Math.round(scaleUnit * 0.022));
        ctx.fillStyle = cfg.cardStyle === 'solid' ? cardBgColor : hexToRgba(cardBgColor, 0.92);
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, Math.round(scaleUnit * 0.022));
        ctx.strokeStyle = cfg.lookPreset === 'cartoony' ? '#2B2D42' : hexToRgba(cardTextColor, 0.1);
        ctx.lineWidth = cfg.lookPreset === 'cartoony' ? 2.5 : 1;
        ctx.stroke();
      }

      // Eyebrow animation (clean fade-settle default matching original, plus dash-slide / typewriter)
      const textX = cardX + padX;
      let curY = cardY + padY + eyebrowSize * 0.85;
      const eProg = cfg.eyebrowAnim === 'none' ? 1 : segEyebrowP;
      if (eProg > 0.01) {
        ctx.save();
        const dashFullW = Math.round(eyebrowSize * 1.1);
        const dashW = cfg.eyebrowAnim === 'dash-slide' ? dashFullW * eProg : dashFullW;
        const eyeY = curY + (cfg.eyebrowAnim === 'fade-settle' ? (1 - eProg) * 3 : 0);
        ctx.globalAlpha = segCardBoxP * eProg;
        ctx.fillStyle = activeAccent;
        ctx.fillRect(textX, eyeY - eyebrowSize * 0.42, dashW, Math.max(2, eyebrowSize * 0.18));

        const shownEyebrow = cfg.eyebrowAnim === 'typewriter'
          ? eyebrowText.slice(0, Math.max(1, Math.round(eyebrowText.length * eProg)))
          : eyebrowText;
        const eyeSlideX = cfg.eyebrowAnim === 'dash-slide' ? (1 - eProg) * 6 : 0;
        ctx.font = `700 ${eyebrowSize}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = activeAccent;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(shownEyebrow, textX + dashFullW + Math.round(eyebrowSize * 0.5) + eyeSlideX, eyeY);
        ctx.restore();
      }

      // Title reveal
      curY += lineGap + titleSize * 0.88;
      if (segTitleP > 0.01) {
        ctx.save();
        ctx.globalAlpha = segCardBoxP * segTitleP;
        ctx.font = `800 ${titleSize}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = cardTextColor;
        ctx.fillText(displayName, textX, curY + (1 - segTitleP) * 4);
        ctx.restore();
      }

      // Coordinates reveal
      if (cfg.showCoords && segCoordsP > 0.01) {
        curY += lineGap + coordsSize * 0.95;
        ctx.save();
        ctx.globalAlpha = segCardBoxP * segCoordsP;
        ctx.font = `500 ${coordsSize}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = cardSubColor;
        ctx.fillText(coordsText, textX, curY + (1 - segCoordsP) * 3);
        ctx.restore();
      }

      cardRect = { x: cardX, y: cardY, w: cardW, h: cardH };
      ctx.restore();
    }

    ctx.restore();
    return {
      cardRect,
      regionRect: { x: bMinX, y: bMinY, w: regionW, h: regionH }
    };
  }

  function getOrCreateCanvas(container) {
    let cv = container.querySelector('canvas.rs-stage-canvas');
    if (!cv) {
      container.innerHTML = '';
      cv = document.createElement('canvas');
      cv.className = 'rs-stage-canvas';
      cv.style.cssText = 'width:100%;height:100%;display:block;cursor:pointer;';
      container.appendChild(cv);
    }
    return cv;
  }

  function syncCanvasResolution(cv) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = cv.getBoundingClientRect();
    const w = Math.max(320, Math.round((rect.width || 640) * dpr));
    const h = Math.max(180, Math.round((rect.height || 360) * dpr));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return { w, h, rect };
  }

  function openToolbarForTarget(cv, targetType, hitRect, cfg) {
    if (!global.RegaarderContextualToolbar?.showForObject) return;
    const cvRect = cv.getBoundingClientRect();
    const scaleX = cvRect.width / (cv.width || 1);
    const scaleY = cvRect.height / (cv.height || 1);
    const anchorRect = {
      left: cvRect.left + hitRect.x * scaleX,
      top: cvRect.top + hitRect.y * scaleY,
      right: cvRect.left + (hitRect.x + hitRect.w) * scaleX,
      bottom: cvRect.top + (hitRect.y + hitRect.h) * scaleY,
      width: hitRect.w * scaleX,
      height: hitRect.h * scaleY
    };

    const isCard = targetType === 'card';
    global.applyRegionSpotlightToolbarAction = (action, key, val) => {
      const latest = getConfig(global.tplGetContextualData?.(TPL_ID));
      if (action === 'color') {
        if (isCard) latest.cardTextColor = val;
        else latest.accentColor = val;
      } else if (action === 'accent') {
        latest.accentColor = val;
      }
      global.tplSetContextualData?.(TPL_ID, latest);
      const inst = instances.get(cv);
      if (inst) inst.cfg = latest;
      stepStage(cv.parentElement, global.topCustomizerState?.currentTime ?? 2.8, latest, global.topCustomizerState?.duration || 7);
    };

    global.RegaarderContextualToolbar.showForObject({
      contextType: 'template',
      objectKey: isCard ? 'rs_card' : 'rs_region',
      label: isCard ? 'Spotlight Card' : (SHORT_DISPLAY_NAMES[cfg.region] || cfg.region || 'Highlighted Region'),
      variant: isCard ? 'text' : 'shape',
      anchorElement: cv,
      anchorRect,
      previewCommands: (cmd) => {
        const latest = getConfig(global.tplGetContextualData?.(TPL_ID));
        if (cmd === 'reset-view') {
          latest.cardOffsetX = 0;
          latest.cardOffsetY = 0;
          global.tplSetContextualData?.(TPL_ID, latest);
          stepStage(cv.parentElement, global.topCustomizerState?.currentTime ?? 2.8, latest, global.topCustomizerState?.duration || 7);
          return true;
        }
        return false;
      }
    });
  }

  function wireStageInteraction(cv) {
    if (cv.dataset.rsWired === '1') return;
    cv.dataset.rsWired = '1';

    let draggingCard = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let startOffX = 0;
    let startOffY = 0;

    cv.addEventListener('pointerdown', (e) => {
      const inst = instances.get(cv);
      if (!inst) return;
      const rect = cv.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / (rect.width || 1)) * cv.width;
      const py = ((e.clientY - rect.top) / (rect.height || 1)) * cv.height;

      const cr = inst.lastHit?.cardRect;
      if (cr && px >= cr.x && px <= cr.x + cr.w && py >= cr.y && py <= cr.y + cr.h) {
        draggingCard = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        startOffX = Number(inst.cfg.cardOffsetX) || 0;
        startOffY = Number(inst.cfg.cardOffsetY) || 0;
        cv.setPointerCapture?.(e.pointerId);
        openToolbarForTarget(cv, 'card', cr, inst.cfg);
        return;
      }

      const rr = inst.lastHit?.regionRect;
      if (rr && px >= rr.x && px <= rr.x + rr.w && py >= rr.y && py <= rr.y + rr.h) {
        openToolbarForTarget(cv, 'region', rr, inst.cfg);
        return;
      }

      global.RegaarderContextualToolbar?.hide();
    });

    cv.addEventListener('pointermove', (e) => {
      if (!draggingCard) return;
      const inst = instances.get(cv);
      if (!inst) return;
      const rect = cv.getBoundingClientRect();
      const dxPct = ((e.clientX - dragStartX) / (rect.width || 1)) * 100;
      const dyPct = ((e.clientY - dragStartY) / (rect.height || 1)) * 100;
      inst.cfg.cardOffsetX = Math.round((startOffX + dxPct) * 10) / 10;
      inst.cfg.cardOffsetY = Math.round((startOffY + dyPct) * 10) / 10;
      global.tplSetContextualData?.(TPL_ID, inst.cfg);
      const hit = stepStage(cv.parentElement, global.topCustomizerState?.currentTime ?? 2.8, inst.cfg, global.topCustomizerState?.duration || 7);
      if (hit?.cardRect) openToolbarForTarget(cv, 'card', hit.cardRect, inst.cfg);
    });

    cv.addEventListener('pointerup', () => {
      draggingCard = false;
    });
  }

  function mountStage(container, rawCfg, duration) {
    if (!container) return;
    const cv = getOrCreateCanvas(container);
    const cfg = getConfig(rawCfg);
    instances.set(cv, { cfg, lastHit: null });
    wireStageInteraction(cv);
    const initT = Math.max(0, global.topCustomizerState?.currentTime ?? 0);
    ensureAllGeoLoaded().then(() => {
      stepStage(container, Math.max(0, global.topCustomizerState?.currentTime ?? initT), cfg, duration || 7);
    });
    return stepStage(container, initT, cfg, duration || 7);
  }

  function stepStage(container, t, rawCfg, duration) {
    if (!container) return null;
    const cv = getOrCreateCanvas(container);
    const cfg = getConfig(rawCfg);
    const { w, h } = syncCanvasResolution(cv);
    const ctx = cv.getContext('2d');
    const hit = renderFrame(ctx, w, h, cfg, Math.max(0, Number(t) || 0), duration || 7);
    instances.set(cv, { cfg, lastHit: hit });
    return hit;
  }

  function drawTimeline(ctx, w, h, rawCfg, localT, totalDuration) {
    renderFrame(ctx, w, h, rawCfg, localT, totalDuration);
  }

  let activeColorPopover = null;
  function closeColorPopover() {
    if (activeColorPopover) {
      activeColorPopover.remove();
      activeColorPopover = null;
    }
  }

  function hexToHsv(hex) {
    const clean = String(hex || '#E8543A').replace('#', '').padEnd(6, '0').slice(0, 6);
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    const s = max === 0 ? 0 : d / max;
    return { h: h * 360, s, v: max };
  }

  function hsvToHex(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function openColorPopover(anchorEl, initialHex, onChange) {
    closeColorPopover();
    const pop = document.createElement('div');
    pop.className = 'rs-color-popover';
    let hsv = hexToHsv(initialHex);

    pop.innerHTML = `
      <div style="position:relative;width:100%;height:132px;border-radius:10px;overflow:hidden;cursor:crosshair;">
        <canvas class="rs-sv-canvas" width="204" height="132" style="width:100%;height:100%;display:block;"></canvas>
        <div class="rs-sv-cursor" style="position:absolute;width:12px;height:12px;border-radius:999px;border:2px solid #fff;box-shadow:0 0 4px rgba(0,0,0,0.7);transform:translate(-50%,-50%);pointer-events:none;"></div>
      </div>
      <input class="rs-hue-slider" type="range" min="0" max="360" value="${Math.round(hsv.h)}" style="-webkit-appearance:none;appearance:none;width:100%;height:10px;border-radius:999px;background:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);outline:none;cursor:pointer;" />
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="rs-pop-dot" style="width:20px;height:20px;border-radius:999px;border:1.5px solid rgba(255,255,255,0.4);flex-shrink:0;"></span>
        <input class="rs-pop-hex" type="text" value="${String(initialHex).toUpperCase()}" style="flex:1;min-width:0;padding:4px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.25);background:rgba(255,255,255,0.06);color:#f8fafc;font-family:monospace;font-size:12px;" />
        ${typeof window.EyeDropper === 'function' ? '<button type="button" class="rs-pop-eye" title="Pick color" style="padding:4px 7px;border-radius:8px;border:1px solid rgba(148,163,184,0.25);background:rgba(255,255,255,0.08);color:#f8fafc;cursor:pointer;font-size:12px;">&#128395;</button>' : ''}
      </div>
    `;
    const hostContainer = anchorEl.closest('#modal-top-template-customizer, .rg-inspector-shell') || document.body;
    pop.style.zIndex = '999999';
    hostContainer.appendChild(pop);
    activeColorPopover = pop;

    const r = anchorEl.getBoundingClientRect();
    const popLeft = Math.max(8, Math.min(window.innerWidth - 234, r.right - 224));
    const popTop = (r.bottom + 236 > window.innerHeight)
      ? Math.max(8, r.top - 228)
      : (r.bottom + 8);
    pop.style.left = `${popLeft}px`;
    pop.style.top = `${popTop}px`;

    const svCanvas = pop.querySelector('.rs-sv-canvas');
    const svCtx = svCanvas.getContext('2d');
    const svCursor = pop.querySelector('.rs-sv-cursor');
    const hueSlider = pop.querySelector('.rs-hue-slider');
    const dot = pop.querySelector('.rs-pop-dot');
    const hexInp = pop.querySelector('.rs-pop-hex');

    function redraw() {
      const w = svCanvas.width, h = svCanvas.height;
      svCtx.fillStyle = `hsl(${hsv.h}, 100%, 50%)`;
      svCtx.fillRect(0, 0, w, h);
      const wg = svCtx.createLinearGradient(0, 0, w, 0);
      wg.addColorStop(0, '#fff');
      wg.addColorStop(1, 'rgba(255,255,255,0)');
      svCtx.fillStyle = wg;
      svCtx.fillRect(0, 0, w, h);
      const bg = svCtx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, 'rgba(0,0,0,0)');
      bg.addColorStop(1, '#000');
      svCtx.fillStyle = bg;
      svCtx.fillRect(0, 0, w, h);

      svCursor.style.left = `${hsv.s * 100}%`;
      svCursor.style.top = `${(1 - hsv.v) * 100}%`;
      const hex = hsvToHex(hsv.h, hsv.s, hsv.v);
      dot.style.background = hex;
      hexInp.value = hex;
      return hex;
    }

    function pickSV(e) {
      const rect = svCanvas.getBoundingClientRect();
      hsv.s = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      hsv.v = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
      onChange(redraw());
    }

    let dragging = false;
    svCanvas.addEventListener('pointerdown', (e) => { dragging = true; svCanvas.setPointerCapture?.(e.pointerId); pickSV(e); });
    svCanvas.addEventListener('pointermove', (e) => { if (dragging) pickSV(e); });
    svCanvas.addEventListener('pointerup', () => { dragging = false; });

    hueSlider.addEventListener('input', (e) => {
      hsv.h = Number(e.target.value);
      onChange(redraw());
    });
    hexInp.addEventListener('change', () => {
      const v = hexInp.value.trim();
      if (/^#?[0-9a-fA-F]{6}$/.test(v)) {
        const norm = v.startsWith('#') ? v.toUpperCase() : `#${v.toUpperCase()}`;
        hsv = hexToHsv(norm);
        hueSlider.value = String(Math.round(hsv.h));
        onChange(redraw());
      }
    });
    pop.querySelector('.rs-pop-eye')?.addEventListener('click', async () => {
      try {
        const res = await new window.EyeDropper().open();
        if (res?.sRGBHex) {
          hsv = hexToHsv(res.sRGBHex);
          hueSlider.value = String(Math.round(hsv.h));
          onChange(redraw());
        }
      } catch {}
    });

    const onDocDown = (e) => {
      if (!pop.contains(e.target) && !anchorEl.contains(e.target)) {
        closeColorPopover();
        document.removeEventListener('pointerdown', onDocDown);
      }
    };
    setTimeout(() => document.addEventListener('pointerdown', onDocDown), 0);
    redraw();
  }

  function syncSliderFill(el) {
    if (!el) return;
    const min = Number(el.min) || 0;
    const max = Number(el.max) || 100;
    const val = Number(el.value) || 0;
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min || 1)) * 100));
    el.style.background = `linear-gradient(90deg, #823CF0 ${pct}%, rgba(148,163,184,0.22) ${pct}%)`;
  }

  function inspectorPanes(panes) {
    if (!panes) return;
    const getCfg = () => getConfig(global.tplGetContextualData?.(TPL_ID));
    const commit = (next) => {
      global.tplSetContextualData?.(TPL_ID, next);
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) stepStage(stage, global.topCustomizerState?.currentTime ?? 2.8, next, global.topCustomizerState?.duration || 7);
    };

    const cfg = getCfg();
    const displayRegion = SHORT_DISPLAY_NAMES[cfg.region] || cfg.region || 'USA';

    function renderMotionPreviewSvg(motion) {
      const m = motion || 'direct-zoom';
      const labels = {
        'direct-zoom': 'Straight Optical Zoom',
        'zoom-punch': 'Fast Snappy Punch-In',
        'slow-scale': 'Gentle Continuous Scale',
        'horizontal-whip': 'Lateral Whip (L → R)',
        'whip-right-left': 'Lateral Whip (R → L)',
        'vertical-drop': 'Vertical Drop (Top → Region)',
        'diagonal-flythrough': 'Diagonal Fly-Through',
        'cinematic-drift': 'Zoom + Diagonal Drift',
        'snap-settle': 'Snap Push + Overshoot',
        'static-frame': 'Static Framed'
      };
      const overlays = {
        'direct-zoom': '<rect x="14" y="10" width="80" height="48" rx="4" fill="none" stroke="rgba(155,107,255,0.45)" stroke-dasharray="3 2"/><rect x="34" y="21" width="40" height="26" rx="3" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.6"/><path d="M18,14 L33,21 M90,14 L75,21 M18,54 L33,47 M90,54 L75,47" stroke="#9B6BFF" stroke-width="1.3" stroke-linecap="round"/>',
        'zoom-punch': '<rect x="10" y="8" width="88" height="52" rx="4" fill="none" stroke="rgba(155,107,255,0.35)" stroke-dasharray="2 2"/><rect x="31" y="19" width="46" height="30" rx="4" fill="rgba(232,84,58,0.25)" stroke="#E8543A" stroke-width="2"/><path d="M20,14 L31,19 M88,14 L77,19 M20,54 L31,49 M88,54 L77,49" stroke="#E8543A" stroke-width="1.8" stroke-linecap="round"/>',
        'slow-scale': '<rect x="26" y="16" width="56" height="36" rx="4" fill="none" stroke="rgba(155,107,255,0.5)" stroke-dasharray="3 2"/><rect x="32" y="20" width="44" height="28" rx="3" fill="rgba(130,60,240,0.2)" stroke="#9B6BFF" stroke-width="1.5"/>',
        'horizontal-whip': '<rect x="12" y="18" width="38" height="30" rx="3" fill="none" stroke="rgba(155,107,255,0.35)" stroke-dasharray="3 2"/><rect x="52" y="18" width="42" height="30" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.8"/><path d="M26,33 L49,33 M44,28 L50,33 L44,38" fill="none" stroke="#9B6BFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
        'whip-right-left': '<rect x="58" y="18" width="38" height="30" rx="3" fill="none" stroke="rgba(155,107,255,0.35)" stroke-dasharray="3 2"/><rect x="14" y="18" width="42" height="30" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.8"/><path d="M82,33 L59,33 M64,28 L58,33 L64,38" fill="none" stroke="#9B6BFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
        'vertical-drop': '<rect x="31" y="8" width="46" height="22" rx="3" fill="none" stroke="rgba(155,107,255,0.35)" stroke-dasharray="3 2"/><rect x="31" y="34" width="46" height="26" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.8"/><path d="M54,18 L54,32 M49,27 L54,33 L59,27" fill="none" stroke="#9B6BFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
        'diagonal-flythrough': '<rect x="14" y="10" width="36" height="24" rx="3" fill="none" stroke="rgba(155,107,255,0.4)" stroke-dasharray="3 2"/><rect x="46" y="26" width="48" height="32" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.8"/><path d="M28,20 L52,36 M45,37 L53,37 L51,30" fill="none" stroke="#9B6BFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
        'cinematic-drift': '<rect x="22" y="14" width="46" height="30" rx="3" fill="none" stroke="rgba(155,107,255,0.4)" stroke-dasharray="3 2"/><rect x="40" y="22" width="46" height="30" rx="3" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.6"/><path d="M30,22 L46,32 M41,33 L47,33 L45,27" fill="none" stroke="#9B6BFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
        'snap-settle': '<rect x="12" y="10" width="84" height="48" rx="4" fill="none" stroke="rgba(232,84,58,0.4)" stroke-dasharray="3 2"/><rect x="30" y="18" width="48" height="32" rx="3" fill="rgba(232,84,58,0.22)" stroke="#E8543A" stroke-width="1.8"/>',
        'static-frame': '<rect x="24" y="14" width="60" height="40" rx="4" fill="rgba(130,60,240,0.16)" stroke="#9B6BFF" stroke-width="1.6"/>'
      };
      return `
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
          <div style="width:108px;height:68px;border-radius:10px;background:#110f1b;border:1.5px solid rgba(155,107,255,0.45);overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,0.35);">
            <svg viewBox="0 0 108 68" style="width:100%;height:100%;display:block;">${overlays[m] || overlays['direct-zoom']}</svg>
          </div>
          <span style="font-size:10.5px;color:#94a3b8;">${labels[m] || labels['direct-zoom']}</span>
        </div>
      `;
    }

    const cameraMotionOptionsHtml = (cur) => `
      <option value="direct-zoom" ${cur === 'direct-zoom' ? 'selected' : ''}>Direct Zoom (World → Region)</option>
      <option value="zoom-punch" ${cur === 'zoom-punch' ? 'selected' : ''}>Zoom Punch</option>
      <option value="slow-scale" ${cur === 'slow-scale' ? 'selected' : ''}>Slow Scale</option>
      <option value="horizontal-whip" ${cur === 'horizontal-whip' ? 'selected' : ''}>Horizontal Whip (L → R)</option>
      <option value="whip-right-left" ${cur === 'whip-right-left' ? 'selected' : ''}>Horizontal Whip (R → L)</option>
      <option value="vertical-drop" ${cur === 'vertical-drop' ? 'selected' : ''}>Vertical Drop</option>
      <option value="diagonal-flythrough" ${cur === 'diagonal-flythrough' ? 'selected' : ''}>Diagonal Fly-Through</option>
      <option value="cinematic-drift" ${cur === 'cinematic-drift' ? 'selected' : ''}>Cinematic Drift</option>
      <option value="snap-settle" ${cur === 'snap-settle' ? 'selected' : ''}>Snap Push + Settle</option>
      <option value="static-frame" ${cur === 'static-frame' ? 'selected' : ''}>Static Framed</option>
    `;

    function renderCameraParamsHtml(c, suffix) {
      const m = c.cameraMotion || 'direct-zoom';
      const rows = [];
      if (m !== 'static-frame') {
        const spdLbl = m === 'horizontal-whip' || m === 'whip-right-left' ? 'Whip Speed'
          : m === 'zoom-punch' ? 'Punch Speed'
            : m === 'slow-scale' ? 'Scale Speed'
              : m === 'vertical-drop' ? 'Drop Speed'
                : m === 'cinematic-drift' ? 'Drift Speed' : 'Flight Speed';
        rows.push(`
          <div style="margin-top:8px;">
            <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
              <span>${spdLbl}</span><span class="rs-cam-val-spd">${Number(c.motionSpeed).toFixed(2)}×</span>
            </div>
            <input class="rs-pill-slider rs-cam-spd-${suffix}" type="range" min="0.4" max="2.4" step="0.05" value="${c.motionSpeed}" />
          </div>
        `);
      }
      if (m === 'horizontal-whip' || m === 'whip-right-left') {
        rows.push(`
          <div style="margin-top:8px;">
            <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
              <span>Whip Distance</span><span class="rs-cam-val-whip">${Math.round(c.whipDistance)}°</span>
            </div>
            <input class="rs-pill-slider rs-cam-whip-${suffix}" type="range" min="10" max="90" step="2" value="${c.whipDistance}" />
          </div>
        `);
      } else if (m === 'zoom-punch' || m === 'snap-settle') {
        rows.push(`
          <div style="margin-top:8px;">
            <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
              <span>Overshoot / Punch</span><span class="rs-cam-val-over">${Math.round(c.motionOvershoot * 100)}%</span>
            </div>
            <input class="rs-pill-slider rs-cam-over-${suffix}" type="range" min="0" max="0.35" step="0.01" value="${c.motionOvershoot}" />
          </div>
        `);
      } else if (m === 'static-frame') {
        rows.push(`
          <div style="margin-top:8px;">
            <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
              <span>Framing Padding</span><span class="rs-cam-val-pad">${Number(c.zoomPadding).toFixed(2)}×</span>
            </div>
            <input class="rs-pill-slider rs-cam-pad-${suffix}" type="range" min="1.2" max="3.0" step="0.05" value="${c.zoomPadding}" />
          </div>
        `);
      } else {
        const intLbl = m === 'slow-scale' ? 'Scale Depth' : m === 'vertical-drop' ? 'Drop Height' : m === 'cinematic-drift' ? 'Drift Amplitude' : 'Motion Intensity';
        rows.push(`
          <div style="margin-top:8px;">
            <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
              <span>${intLbl}</span><span class="rs-cam-val-int">${Number(c.motionIntensity).toFixed(2)}×</span>
            </div>
            <input class="rs-pill-slider rs-cam-int-${suffix}" type="range" min="0.4" max="2.2" step="0.05" value="${c.motionIntensity}" />
          </div>
        `);
      }
      return rows.join('');
    }

    // --- CONTENT TAB (Searchable Clickable Region Picker) ---
    panes.content.innerHTML = `
      <div class="rg-inspector-section" style="position:relative;">
        <div class="rg-inspector-label">Region (Search &amp; Select)</div>
        <div style="position:relative;">
          <input id="rs-inp-region" type="text" autocomplete="off" class="rg-input" value="${String(displayRegion).replace(/"/g, '&quot;')}" placeholder="Click to pick or type to filter..." style="padding-right:28px;" />
          <span id="rs-region-chevron" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:11px;opacity:0.65;pointer-events:none;">▾</span>
        </div>
        <div id="rs-region-picker" style="display:none;margin-top:6px;max-height:190px;overflow-y:auto;border:1px solid rgba(148,163,184,0.24);border-radius:10px;background:rgba(15,23,42,0.96);padding:4px;z-index:20;"></div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;align-items:center;justify-content:space-between;">
          <span>Sequential Stops (Multi-Region)</span>
          <button type="button" id="rs-btn-add-stop" style="font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid rgba(155,107,255,0.45);background:rgba(130,60,240,0.18);color:#e9d5ff;cursor:pointer;">+ Add Stop</button>
        </div>
        <div id="rs-seq-stops-list" style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
          ${(Array.isArray(cfg.secondaryRegions) ? cfg.secondaryRegions : []).map((sr, idx) => `
            <div class="rs-seq-stop-row" data-idx="${idx}" style="display:flex;align-items:center;gap:6px;">
              <input type="text" class="rg-input rs-stop-name" data-idx="${idx}" value="${String(sr.region || '').replace(/"/g, '&quot;')}" placeholder="Country, state, or city..." style="flex:1;min-width:0;padding:5px 8px;font-size:12px;" />
              <button type="button" class="rs-color-pill-btn rs-stop-col" data-idx="${idx}" data-color="${sr.accent || '#2563EB'}" style="padding:4px;"><span class="rs-color-pill-dot" style="background:${sr.accent || '#2563EB'};width:14px;height:14px;"></span></button>
              <button type="button" class="rs-stop-del" data-idx="${idx}" title="Remove" style="padding:4px 7px;border-radius:7px;border:1px solid rgba(248,113,113,0.35);background:rgba(248,113,113,0.12);color:#fca5a5;cursor:pointer;font-size:11px;">×</button>
            </div>
          `).join('')}
        </div>
        ${(Array.isArray(cfg.secondaryRegions) && cfg.secondaryRegions.length > 0) ? `
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;margin-top:8px;cursor:pointer;">
            <span>Keep previous regions lit</span>
            <span class="rs-switch"><input id="rs-chk-keeplit" type="checkbox" ${cfg.keepPreviousLit ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
        ` : ''}
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Scope</div>
        <select id="rs-sel-scope" class="rg-input">
          <option value="auto" ${cfg.scope === 'auto' ? 'selected' : ''}>Auto (All)</option>
          <option value="country" ${cfg.scope === 'country' ? 'selected' : ''}>Country</option>
          <option value="region_adm1" ${cfg.scope === 'region_adm1' ? 'selected' : ''}>State / Department</option>
          <option value="india_state" ${cfg.scope === 'india_state' ? 'selected' : ''}>India state</option>
          <option value="usa_state" ${cfg.scope === 'usa_state' ? 'selected' : ''}>Usa state</option>
          <option value="city" ${cfg.scope === 'city' ? 'selected' : ''}>City (Largest First)</option>
        </select>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Label</div>
        <input id="rs-inp-label" type="text" class="rg-input" value="${String(cfg.label || '').replace(/"/g, '&quot;')}" placeholder="Optional custom display label" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Eyebrow</div>
        <input id="rs-inp-eyebrow" type="text" class="rg-input" value="${String(cfg.eyebrow || 'SPOTLIGHT').replace(/"/g, '&quot;')}" placeholder="SPOTLIGHT" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Camera Movement</div>
        <select id="rs-sel-cammotion-c" class="rg-input" style="margin-bottom:8px;">
          ${cameraMotionOptionsHtml(cfg.cameraMotion)}
        </select>
        <div id="rs-motion-visual-preview-c">${renderMotionPreviewSvg(cfg.cameraMotion)}</div>
        <div id="rs-cam-params-c">${renderCameraParamsHtml(cfg, 'c')}</div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Duration in frames</span>
          <span id="rs-val-frames-c">${cfg.revealFrames}f</span>
        </div>
        <input id="rs-rng-frames-c" class="rs-pill-slider" type="range" min="20" max="180" step="5" value="${cfg.revealFrames}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Colours &amp; Theme</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <span style="font-size:12px;">Accent</span>
          <button type="button" id="rs-btn-accent-c" class="rs-color-pill-btn" data-color="${cfg.accentColor}">
            <span class="rs-color-hex-txt">${String(cfg.accentColor).toUpperCase()}</span>
            <span class="rs-color-pill-dot" style="background:${cfg.accentColor};"></span>
          </button>
        </div>
        <select id="rs-sel-preset-c" class="rg-input" style="margin-bottom:8px;">
          ${Object.entries(LOOK_PRESETS).map(([k, p]) => `<option value="${k}" ${cfg.lookPreset === k ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>
        <div id="rs-theme-visual-preview" style="display:flex;justify-content:center;">
          ${(() => {
            const p = LOOK_PRESETS[cfg.lookPreset] || LOOK_PRESETS.cartographic;
            return `
              <div style="width:108px;height:68px;border-radius:10px;background:radial-gradient(circle at 45% 40%, ${p.oceanColor}, ${p.oceanDeepColor});border:1.5px solid rgba(155,107,255,0.45);position:relative;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,0.35);">
                <svg viewBox="0 0 108 68" style="width:100%;height:100%;display:block;">
                  <path d="M-4,18 Q18,12 36,24 T68,18 L92,28 L112,20 L112,56 L78,52 L54,60 L22,50 L-4,56 Z" fill="${p.landColor}" stroke="${p.borderColor}" stroke-width="0.9"/>
                  <path d="M38,24 L62,21 L67,38 L52,47 L36,40 Z" fill="${cfg.accentColor}" fill-opacity="0.58" stroke="${cfg.accentColor}" stroke-width="1.6"/>
                  <rect x="7" y="47" width="32" height="14" rx="3" fill="${p.cardBgColor}" fill-opacity="0.92"/>
                  <rect x="11" y="51" width="12" height="2" rx="1" fill="${cfg.accentColor}"/>
                  <rect x="11" y="55" width="20" height="3" rx="1" fill="${p.cardTextColor}" fill-opacity="0.8"/>
                </svg>
              </div>
            `;
          })()}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Options</div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Show graticule</span>
            <span class="rs-switch"><input id="rs-chk-graticule-c" type="checkbox" ${cfg.showGraticule ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Show label</span>
            <span class="rs-switch"><input id="rs-chk-label-c" type="checkbox" ${cfg.showLabel ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Show coords</span>
            <span class="rs-switch"><input id="rs-chk-coords-c" type="checkbox" ${cfg.showCoords ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Show shadow</span>
            <span class="rs-switch"><input id="rs-chk-shadow-c" type="checkbox" ${cfg.showShadow ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Country shimmer sweep</span>
            <span class="rs-switch"><input id="rs-chk-shimmer-c" type="checkbox" ${cfg.shimmerEnabled ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
          <select id="rs-sel-shimmerstyle-c" class="rg-input" style="font-size:11.5px;">
            <option value="sweep" ${cfg.shimmerStyle === 'sweep' ? 'selected' : ''}>Sweep Band</option>
            <option value="pulse-sheen" ${cfg.shimmerStyle === 'pulse-sheen' ? 'selected' : ''}>Pulse Sheen</option>
          </select>
          <select id="rs-sel-shimmerdir-c" class="rg-input" style="font-size:11.5px;">
            <option value="left-to-right" ${cfg.shimmerDirection === 'left-to-right' ? 'selected' : ''}>Left → Right</option>
            <option value="right-to-left" ${cfg.shimmerDirection === 'right-to-left' ? 'selected' : ''}>Right → Left</option>
            <option value="top-to-bottom" ${cfg.shimmerDirection === 'top-to-bottom' ? 'selected' : ''}>Top → Bottom</option>
            <option value="bottom-to-top" ${cfg.shimmerDirection === 'bottom-to-top' ? 'selected' : ''}>Bottom → Top</option>
            <option value="diagonal" ${cfg.shimmerDirection === 'diagonal' ? 'selected' : ''}>Diagonal</option>
          </select>
        </div>
      </div>
    `;

    // --- MOTION TAB ---
    panes.motion.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Camera Movement</div>
        <select id="rs-sel-cammotion" class="rg-input" style="margin-bottom:8px;">
          ${cameraMotionOptionsHtml(cfg.cameraMotion)}
        </select>
        <div id="rs-motion-visual-preview">${renderMotionPreviewSvg(cfg.cameraMotion)}</div>
        <div id="rs-cam-params-m">${renderCameraParamsHtml(cfg, 'm')}</div>
      </div>

      <div class="rg-inspector-section">
        <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
          <span>Zoom in from world map</span>
          <span class="rs-switch"><input id="rs-chk-zoomworld" type="checkbox" ${cfg.zoomFromWorld ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
        </label>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Color Fill Animation</div>
        <select id="rs-sel-reveal" class="rg-input">
          <option value="radial" ${cfg.revealStyle === 'radial' ? 'selected' : ''}>Radial Spotlight Flood</option>
          <option value="fade" ${cfg.revealStyle === 'fade' ? 'selected' : ''}>White-to-Color Fade</option>
          <option value="outline" ${cfg.revealStyle === 'outline' ? 'selected' : ''}>Perimeter Draw + Soft Fill</option>
          <option value="pulse" ${cfg.revealStyle === 'pulse' ? 'selected' : ''}>Pulse Highlight</option>
        </select>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Eyebrow Animation</div>
        <select id="rs-sel-eyebrowanim" class="rg-input">
          <option value="fade-settle" ${cfg.eyebrowAnim === 'fade-settle' ? 'selected' : ''}>Clean Fade &amp; Settle (Original)</option>
          <option value="dash-slide" ${cfg.eyebrowAnim === 'dash-slide' ? 'selected' : ''}>Dash Draw + Slide</option>
          <option value="typewriter" ${cfg.eyebrowAnim === 'typewriter' ? 'selected' : ''}>Typewriter Reveal</option>
          <option value="none" ${cfg.eyebrowAnim === 'none' ? 'selected' : ''}>Instant (None)</option>
        </select>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Duration in frames</span>
          <span id="rs-val-frames">${cfg.revealFrames}f</span>
        </div>
        <input id="rs-rng-frames" class="rs-pill-slider" type="range" min="20" max="180" step="5" value="${cfg.revealFrames}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Camera Zoom Push</span>
          <span id="rs-val-zoom">${Number(cfg.cameraZoom).toFixed(2)}×</span>
        </div>
        <input id="rs-rng-zoom" class="rs-pill-slider" type="range" min="1.00" max="1.30" step="0.02" value="${cfg.cameraZoom}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Map Framing Padding</span>
          <span id="rs-val-pad">${Number(cfg.zoomPadding).toFixed(2)}×</span>
        </div>
        <input id="rs-rng-pad" class="rs-pill-slider" type="range" min="1.20" max="3.00" step="0.05" value="${cfg.zoomPadding}" />
      </div>
    `;

    // --- LOOK TAB ---
    const activePreset = LOOK_PRESETS[cfg.lookPreset] || LOOK_PRESETS.cartographic;
    panes.look.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Cartographic Theme</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${Object.entries(LOOK_PRESETS).map(([k, p]) => `
            <button type="button" class="rs-preset-btn" data-preset="${k}" style="text-align:left;padding:8px 10px;border-radius:10px;border:1.5px solid ${cfg.lookPreset === k ? '#823CF0' : 'rgba(148,163,184,0.22)'};background:${cfg.lookPreset === k ? 'rgba(130,60,240,0.14)' : 'rgba(148,163,184,0.06)'};color:inherit;cursor:pointer;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span style="width:12px;height:12px;border-radius:3px;background:${p.oceanColor};border:1px solid rgba(148,163,184,0.4);"></span>
                <span style="width:12px;height:12px;border-radius:3px;background:${p.landColor};border:1px solid rgba(148,163,184,0.4);"></span>
              </div>
              <div style="font-size:11.5px;font-weight:600;">${p.label}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Colours</div>
        <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
          ${['#E8543A', '#262221', '#2563EB', '#10B981', '#F59E0B', '#8B5CF6'].map((sw) => `
            <button type="button" class="rs-accent-swatch" data-color="${sw}" title="${sw}" style="width:22px;height:22px;border-radius:999px;border:2px solid ${cfg.accentColor.toLowerCase() === sw.toLowerCase() ? '#fff' : 'rgba(148,163,184,0.35)'};background:${sw};cursor:pointer;"></button>
          `).join('')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${[
            { key: 'accentColor', label: 'Accent', val: cfg.accentColor },
            { key: 'liftColor', label: 'Lift Fill', val: cfg.liftColor || activePreset.liftColor },
            { key: 'oceanColor', label: 'Ocean', val: cfg.oceanColor || activePreset.oceanColor },
            { key: 'landColor', label: 'Land', val: cfg.landColor || activePreset.landColor },
            { key: 'borderColor', label: 'Borders', val: cfg.borderColor || activePreset.borderColor },
            { key: 'cardTextColor', label: 'Card Text', val: cfg.cardTextColor || activePreset.cardTextColor }
          ].map((c) => `
            <button type="button" class="rs-color-pill-btn rs-look-col-btn" data-colkey="${c.key}" data-color="${c.val}" style="justify-content:space-between;width:100%;border-radius:10px;padding:6px 9px;">
              <span style="font-family:inherit;font-size:11.5px;">${c.label}</span>
              <span class="rs-color-pill-dot" style="background:${c.val};"></span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">City Pin Marker Style</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
          ${[
            { id: 'beacon-ring', lbl: 'Beacon', svg: '<circle cx="16" cy="16" r="9" fill="none" stroke="#9B6BFF" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="16" cy="16" r="4" fill="#fff" stroke="#E8543A" stroke-width="2"/>' },
            { id: 'teardrop-pin', lbl: 'Pin', svg: '<path d="M16 5 C11 5 8 8.5 8 13 C8 19 16 27 16 27 C16 27 24 19 24 13 C24 8.5 21 5 16 5 Z" fill="#E8543A" stroke="#fff" stroke-width="1.4"/><circle cx="16" cy="13" r="3" fill="#fff"/>' },
            { id: 'crosshair-target', lbl: 'Target', svg: '<circle cx="16" cy="16" r="7" fill="none" stroke="#E8543A" stroke-width="1.8"/><path d="M5 16 H11 M21 16 H27 M16 5 V11 M16 21 V27" stroke="#E8543A" stroke-width="1.8"/><circle cx="16" cy="16" r="2.2" fill="#fff"/>' },
            { id: 'diamond-crest', lbl: 'Diamond', svg: '<rect x="10" y="10" width="12" height="12" transform="rotate(45 16 16)" fill="#E8543A" stroke="#fff" stroke-width="1.5"/><rect x="14" y="14" width="4" height="4" transform="rotate(45 16 16)" fill="#fff"/>' },
            { id: 'flag-beacon', lbl: 'Flag', svg: '<path d="M11 26 V7" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M11 7 L23 11 L11 15 Z" fill="#E8543A" stroke="#fff" stroke-width="1"/><circle cx="11" cy="26" r="2.5" fill="#E8543A"/>' }
          ].map((p) => `
            <button type="button" class="rs-citypin-btn" data-pin="${p.id}" style="display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;border-radius:9px;border:1.5px solid ${cfg.cityPinStyle === p.id ? '#823CF0' : 'rgba(148,163,184,0.22)'};background:${cfg.cityPinStyle === p.id ? 'rgba(130,60,240,0.16)' : 'rgba(148,163,184,0.06)'};color:inherit;cursor:pointer;">
              <svg viewBox="0 0 32 32" style="width:24px;height:24px;display:block;">${p.svg}</svg>
              <span style="font-size:10px;font-weight:600;">${p.lbl}</span>
            </button>
          `).join('')}
        </div>
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Pin Marker Size</span>
          <span id="rs-val-pinsize">${Number(cfg.cityPinSize).toFixed(1)}×</span>
        </div>
        <input id="rs-rng-pinsize" class="rs-pill-slider" type="range" min="0.6" max="1.8" step="0.1" value="${cfg.cityPinSize}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Callout Card Position &amp; Style</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <select id="rs-sel-cardpos" class="rg-input">
            <option value="bottom-left" ${cfg.cardPosition === 'bottom-left' ? 'selected' : ''}>Bottom Left</option>
            <option value="bottom-right" ${cfg.cardPosition === 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
            <option value="top-left" ${cfg.cardPosition === 'top-left' ? 'selected' : ''}>Top Left</option>
            <option value="top-right" ${cfg.cardPosition === 'top-right' ? 'selected' : ''}>Top Right</option>
          </select>
          <select id="rs-sel-cardstyle" class="rg-input">
            <option value="frosted" ${cfg.cardStyle === 'frosted' ? 'selected' : ''}>Frosted Card</option>
            <option value="solid" ${cfg.cardStyle === 'solid' ? 'selected' : ''}>Solid Card</option>
            <option value="minimal" ${cfg.cardStyle === 'minimal' ? 'selected' : ''}>Minimal (No Box)</option>
          </select>
        </div>
      </div>
    `;

    // --- EFFECTS TAB ---
    panes.effects.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Options</div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
            <span>Show graticule</span>
            <span class="rs-switch"><input id="rs-chk-graticule" type="checkbox" ${cfg.showGraticule ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
            <span>Show label</span>
            <span class="rs-switch"><input id="rs-chk-label" type="checkbox" ${cfg.showLabel ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
            <span>Show coords</span>
            <span class="rs-switch"><input id="rs-chk-coords" type="checkbox" ${cfg.showCoords ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
            <span>Show shadow</span>
            <span class="rs-switch"><input id="rs-chk-shadow" type="checkbox" ${cfg.showShadow ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
            <span>World locator ping</span>
            <span class="rs-switch"><input id="rs-chk-ping" type="checkbox" ${cfg.showLocatorPing ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;cursor:pointer;">
            <span>Country shimmer sweep</span>
            <span class="rs-switch"><input id="rs-chk-shimmer" type="checkbox" ${cfg.shimmerEnabled ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Shimmer Style &amp; Direction</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <select id="rs-sel-shimmerstyle" class="rg-input">
            <option value="sweep" ${cfg.shimmerStyle === 'sweep' ? 'selected' : ''}>Sweep Band</option>
            <option value="pulse-sheen" ${cfg.shimmerStyle === 'pulse-sheen' ? 'selected' : ''}>Pulse Sheen</option>
          </select>
          <select id="rs-sel-shimmerdir" class="rg-input">
            <option value="left-to-right" ${cfg.shimmerDirection === 'left-to-right' ? 'selected' : ''}>Left → Right</option>
            <option value="right-to-left" ${cfg.shimmerDirection === 'right-to-left' ? 'selected' : ''}>Right → Left</option>
            <option value="top-to-bottom" ${cfg.shimmerDirection === 'top-to-bottom' ? 'selected' : ''}>Top → Bottom</option>
            <option value="bottom-to-top" ${cfg.shimmerDirection === 'bottom-to-top' ? 'selected' : ''}>Bottom → Top</option>
            <option value="diagonal" ${cfg.shimmerDirection === 'diagonal' ? 'selected' : ''}>Diagonal</option>
          </select>
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Shimmer Intensity</span>
          <span id="rs-val-shimint">${Math.round(cfg.shimmerIntensity * 100)}%</span>
        </div>
        <input id="rs-rng-shimint" class="rs-pill-slider" type="range" min="0.10" max="1.00" step="0.05" value="${cfg.shimmerIntensity}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Shimmer Blur / Softness</span>
          <span id="rs-val-shimblur">${Math.round(cfg.shimmerBlur * 100)}%</span>
        </div>
        <input id="rs-rng-shimblur" class="rs-pill-slider" type="range" min="0.06" max="0.55" step="0.02" value="${cfg.shimmerBlur}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Shimmer Speed</span>
          <span id="rs-val-shimspd">${Number(cfg.shimmerSpeed).toFixed(1)}×</span>
        </div>
        <input id="rs-rng-shimspd" class="rs-pill-slider" type="range" min="0.3" max="2.5" step="0.1" value="${cfg.shimmerSpeed}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Glow Intensity</span>
          <span id="rs-val-glow">${cfg.glowStrength}</span>
        </div>
        <input id="rs-rng-glow" class="rs-pill-slider" type="range" min="0" max="32" step="1" value="${cfg.glowStrength}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Spotlight Fill Opacity</span>
          <span id="rs-val-fill">${Math.round(cfg.fillOpacity * 100)}%</span>
        </div>
        <input id="rs-rng-fill" class="rs-pill-slider" type="range" min="0.15" max="0.95" step="0.05" value="${cfg.fillOpacity}" />
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Edge Vignette</span>
          <span id="rs-val-vignette">${Math.round(cfg.vignette * 100)}%</span>
        </div>
        <input id="rs-rng-vignette" class="rs-pill-slider" type="range" min="0" max="0.5" step="0.02" value="${cfg.vignette}" />
      </div>
    `;

    // Wire Searchable Clickable Region Picker
    const regionInput = panes.content.querySelector('#rs-inp-region');
    const picker = panes.content.querySelector('#rs-region-picker');

    function renderPickerList(filterText) {
      if (!picker) return;
      const q = normalizeName(filterText);
      const all = getSuggestions(getCfg().scope);
      const filtered = q
        ? all.filter((item) => normalizeName(item.display).includes(q) || normalizeName(item.name).includes(q))
        : all;
      const slice = filtered.slice(0, 80);
      if (slice.length === 0) {
        picker.innerHTML = '<div style="padding:8px;font-size:12px;color:#94a3b8;">No matching region</div>';
        return;
      }
      picker.innerHTML = slice.map((item) => `
        <button type="button" class="rs-pick-item" data-region="${item.name.replace(/"/g, '&quot;')}" data-display="${item.display.replace(/"/g, '&quot;')}" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:6px 8px;border:none;border-radius:7px;background:transparent;color:#f1f5f9;font-size:12px;text-align:left;cursor:pointer;">
          <span>${item.display}</span>
          <span style="font-size:10px;opacity:0.55;">${item.tag}</span>
        </button>
      `).join('');
      picker.querySelectorAll('.rs-pick-item').forEach((btn) => {
        btn.addEventListener('mouseenter', () => { btn.style.background = 'rgba(130,60,240,0.22)'; });
        btn.addEventListener('mouseleave', () => { btn.style.background = 'transparent'; });
        btn.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const next = getCfg();
          next.region = btn.dataset.region;
          if (regionInput) regionInput.value = btn.dataset.display;
          picker.style.display = 'none';
          commit(next);
        });
      });
    }

    ensureAllGeoLoaded().then(() => renderPickerList(''));

    regionInput?.addEventListener('focus', () => {
      if (!picker) return;
      renderPickerList('');
      picker.style.display = 'block';
    });
    regionInput?.addEventListener('click', () => {
      if (!picker) return;
      renderPickerList('');
      picker.style.display = 'block';
    });
    regionInput?.addEventListener('input', (e) => {
      if (picker) {
        renderPickerList(e.target.value);
        picker.style.display = 'block';
      }
      const next = getCfg();
      next.region = e.target.value;
      commit(next);
    });
    regionInput?.addEventListener('blur', () => {
      setTimeout(() => { if (picker) picker.style.display = 'none'; }, 160);
    });

    // Sequential Stops (Multi-Region) wiring
    panes.content.querySelector('#rs-btn-add-stop')?.addEventListener('click', () => {
      const next = getCfg();
      const list = Array.isArray(next.secondaryRegions) ? [...next.secondaryRegions] : [];
      const fallbackColors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6'];
      const fallbackRegions = ['India', 'Japan', 'United Kingdom', 'France'];
      list.push({
        region: fallbackRegions[list.length % fallbackRegions.length],
        accent: fallbackColors[list.length % fallbackColors.length]
      });
      next.secondaryRegions = list;
      commit(next);
      inspectorPanes(panes);
    });
    panes.content.querySelectorAll('.rs-stop-name').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const idx = Number(inp.dataset.idx);
        const next = getCfg();
        if (Array.isArray(next.secondaryRegions) && next.secondaryRegions[idx]) {
          next.secondaryRegions[idx].region = e.target.value;
          commit(next);
        }
      });
    });
    panes.content.querySelectorAll('.rs-stop-col').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const cur = getCfg().secondaryRegions?.[idx]?.accent || '#2563EB';
        openColorPopover(btn, cur, (hex) => {
          const next = getCfg();
          if (Array.isArray(next.secondaryRegions) && next.secondaryRegions[idx]) {
            next.secondaryRegions[idx].accent = hex;
            const dot = btn.querySelector('.rs-color-pill-dot');
            if (dot) dot.style.background = hex;
            commit(next);
          }
        });
      });
    });
    panes.content.querySelectorAll('.rs-stop-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const next = getCfg();
        if (Array.isArray(next.secondaryRegions)) {
          next.secondaryRegions.splice(idx, 1);
          commit(next);
          inspectorPanes(panes);
        }
      });
    });
    panes.content.querySelector('#rs-chk-keeplit')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.keepPreviousLit = e.target.checked;
      commit(next);
    });

    panes.content.querySelectorAll('.rs-quick-region').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCfg();
        next.region = btn.dataset.region;
        if (regionInput) regionInput.value = btn.dataset.display || btn.dataset.region;
        if (picker) picker.style.display = 'none';
        commit(next);
      });
    });
    panes.content.querySelector('#rs-sel-scope')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.scope = e.target.value;
      renderPickerList(regionInput?.value || '');
      commit(next);
    });
    panes.content.querySelector('#rs-inp-label')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.label = e.target.value;
      commit(next);
    });
    panes.content.querySelector('#rs-inp-eyebrow')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.eyebrow = e.target.value;
      commit(next);
    });
    [panes.content, panes.motion, panes.look, panes.effects].forEach((p) => {
      p.querySelectorAll('.rs-pill-slider').forEach((sl) => {
        syncSliderFill(sl);
        sl.addEventListener('input', () => syncSliderFill(sl));
      });
    });

    function wireCameraParams(container, suffix) {
      if (!container) return;
      container.querySelectorAll('.rs-pill-slider').forEach((sl) => syncSliderFill(sl));
      const spd = container.querySelector(`.rs-cam-spd-${suffix}`);
      spd?.addEventListener('input', (e) => {
        const next = getCfg();
        next.motionSpeed = Number(e.target.value);
        syncSliderFill(spd);
        const lbl = container.querySelector('.rs-cam-val-spd');
        if (lbl) lbl.textContent = `${next.motionSpeed.toFixed(2)}×`;
        commit(next);
      });
      const whip = container.querySelector(`.rs-cam-whip-${suffix}`);
      whip?.addEventListener('input', (e) => {
        const next = getCfg();
        next.whipDistance = Number(e.target.value);
        syncSliderFill(whip);
        const lbl = container.querySelector('.rs-cam-val-whip');
        if (lbl) lbl.textContent = `${Math.round(next.whipDistance)}°`;
        commit(next);
      });
      const over = container.querySelector(`.rs-cam-over-${suffix}`);
      over?.addEventListener('input', (e) => {
        const next = getCfg();
        next.motionOvershoot = Number(e.target.value);
        syncSliderFill(over);
        const lbl = container.querySelector('.rs-cam-val-over');
        if (lbl) lbl.textContent = `${Math.round(next.motionOvershoot * 100)}%`;
        commit(next);
      });
      const pad = container.querySelector(`.rs-cam-pad-${suffix}`);
      pad?.addEventListener('input', (e) => {
        const next = getCfg();
        next.zoomPadding = Number(e.target.value);
        syncSliderFill(pad);
        const lbl = container.querySelector('.rs-cam-val-pad');
        if (lbl) lbl.textContent = `${next.zoomPadding.toFixed(2)}×`;
        commit(next);
      });
      const intEl = container.querySelector(`.rs-cam-int-${suffix}`);
      intEl?.addEventListener('input', (e) => {
        const next = getCfg();
        next.motionIntensity = Number(e.target.value);
        syncSliderFill(intEl);
        const lbl = container.querySelector('.rs-cam-val-int');
        if (lbl) lbl.textContent = `${next.motionIntensity.toFixed(2)}×`;
        commit(next);
      });
    }

    function refreshCameraMotionUI(nextCfg) {
      const prevC = panes.content.querySelector('#rs-motion-visual-preview-c');
      if (prevC) prevC.innerHTML = renderMotionPreviewSvg(nextCfg.cameraMotion);
      const prevM = panes.motion.querySelector('#rs-motion-visual-preview');
      if (prevM) prevM.innerHTML = renderMotionPreviewSvg(nextCfg.cameraMotion);
      const paramsC = panes.content.querySelector('#rs-cam-params-c');
      if (paramsC) { paramsC.innerHTML = renderCameraParamsHtml(nextCfg, 'c'); wireCameraParams(paramsC, 'c'); }
      const paramsM = panes.motion.querySelector('#rs-cam-params-m');
      if (paramsM) { paramsM.innerHTML = renderCameraParamsHtml(nextCfg, 'm'); wireCameraParams(paramsM, 'm'); }
    }

    wireCameraParams(panes.content.querySelector('#rs-cam-params-c'), 'c');
    wireCameraParams(panes.motion.querySelector('#rs-cam-params-m'), 'm');

    panes.content.querySelector('#rs-sel-cammotion-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.cameraMotion = e.target.value;
      const selM = panes.motion.querySelector('#rs-sel-cammotion');
      if (selM) selM.value = next.cameraMotion;
      refreshCameraMotionUI(next);
      commit(next);
    });
    panes.content.querySelector('#rs-rng-frames-c')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.revealFrames = Number(e.target.value);
      const lblC = panes.content.querySelector('#rs-val-frames-c');
      if (lblC) lblC.textContent = `${next.revealFrames}f`;
      const rngM = panes.motion.querySelector('#rs-rng-frames');
      if (rngM) { rngM.value = String(next.revealFrames); syncSliderFill(rngM); }
      const lblM = panes.motion.querySelector('#rs-val-frames');
      if (lblM) lblM.textContent = `${next.revealFrames}f`;
      commit(next);
    });
    const accentBtnC = panes.content.querySelector('#rs-btn-accent-c');
    accentBtnC?.addEventListener('click', () => {
      openColorPopover(accentBtnC, getCfg().accentColor, (hex) => {
        const next = getCfg();
        next.accentColor = hex;
        const txt = accentBtnC.querySelector('.rs-color-hex-txt');
        const dot = accentBtnC.querySelector('.rs-color-pill-dot');
        if (txt) txt.textContent = hex;
        if (dot) dot.style.background = hex;
        const lookBtn = panes.look.querySelector('.rs-look-col-btn[data-colkey="accentColor"] .rs-color-pill-dot');
        if (lookBtn) lookBtn.style.background = hex;
        commit(next);
      });
    });
    panes.content.querySelector('#rs-sel-preset-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.lookPreset = e.target.value;
      next.oceanColor = '';
      next.landColor = '';
      next.liftColor = '';
      next.borderColor = '';
      next.cardBgColor = '';
      next.cardTextColor = '';
      const p = LOOK_PRESETS[next.lookPreset];
      if (p) {
        next.borderWidth = p.borderWidth;
        next.fillOpacity = p.fillOpacity;
        next.glowStrength = p.glowStrength;
      }
      commit(next);
      inspectorPanes(panes);
    });
    panes.content.querySelector('#rs-chk-graticule-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showGraticule = e.target.checked;
      const chkE = panes.effects.querySelector('#rs-chk-graticule');
      if (chkE) chkE.checked = next.showGraticule;
      commit(next);
    });
    panes.content.querySelector('#rs-chk-label-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showLabel = e.target.checked;
      const chkE = panes.effects.querySelector('#rs-chk-label');
      if (chkE) chkE.checked = next.showLabel;
      commit(next);
    });
    panes.content.querySelector('#rs-chk-coords-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showCoords = e.target.checked;
      const chkE = panes.effects.querySelector('#rs-chk-coords');
      if (chkE) chkE.checked = next.showCoords;
      commit(next);
    });
    panes.content.querySelector('#rs-chk-shadow-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showShadow = e.target.checked;
      const chkE = panes.effects.querySelector('#rs-chk-shadow');
      if (chkE) chkE.checked = next.showShadow;
      commit(next);
    });
    panes.content.querySelector('#rs-chk-shimmer-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.shimmerEnabled = e.target.checked;
      const chkE = panes.effects.querySelector('#rs-chk-shimmer');
      if (chkE) chkE.checked = next.shimmerEnabled;
      commit(next);
    });
    panes.content.querySelector('#rs-sel-shimmerstyle-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.shimmerStyle = e.target.value;
      const selE = panes.effects.querySelector('#rs-sel-shimmerstyle');
      if (selE) selE.value = next.shimmerStyle;
      commit(next);
    });
    panes.content.querySelector('#rs-sel-shimmerdir-c')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.shimmerDirection = e.target.value;
      const selE = panes.effects.querySelector('#rs-sel-shimmerdir');
      if (selE) selE.value = next.shimmerDirection;
      commit(next);
    });

    // Motion events
    panes.motion.querySelector('#rs-sel-cammotion')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.cameraMotion = e.target.value;
      const selC = panes.content.querySelector('#rs-sel-cammotion-c');
      if (selC) selC.value = next.cameraMotion;
      refreshCameraMotionUI(next);
      commit(next);
    });
    panes.motion.querySelector('#rs-chk-zoomworld')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.zoomFromWorld = e.target.checked;
      commit(next);
    });
    panes.motion.querySelector('#rs-sel-reveal')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.revealStyle = e.target.value;
      commit(next);
    });
    panes.motion.querySelector('#rs-sel-eyebrowanim')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.eyebrowAnim = e.target.value;
      commit(next);
    });
    panes.motion.querySelector('#rs-rng-frames')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.revealFrames = Number(e.target.value);
      panes.motion.querySelector('#rs-val-frames').textContent = `${next.revealFrames}f`;
      commit(next);
    });
    panes.motion.querySelector('#rs-rng-zoom')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.cameraZoom = Number(e.target.value);
      panes.motion.querySelector('#rs-val-zoom').textContent = `${next.cameraZoom.toFixed(2)}×`;
      commit(next);
    });
    panes.motion.querySelector('#rs-rng-pad')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.zoomPadding = Number(e.target.value);
      panes.motion.querySelector('#rs-val-pad').textContent = `${next.zoomPadding.toFixed(2)}×`;
      commit(next);
    });

    // Look events
    panes.look.querySelectorAll('.rs-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCfg();
        next.lookPreset = btn.dataset.preset;
        next.oceanColor = '';
        next.landColor = '';
        next.liftColor = '';
        next.borderColor = '';
        next.cardBgColor = '';
        next.cardTextColor = '';
        const p = LOOK_PRESETS[next.lookPreset];
        if (p) {
          next.borderWidth = p.borderWidth;
          next.fillOpacity = p.fillOpacity;
          next.glowStrength = p.glowStrength;
        }
        commit(next);
        inspectorPanes(panes);
      });
    });
    panes.look.querySelectorAll('.rs-accent-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCfg();
        next.accentColor = btn.dataset.color;
        commit(next);
        inspectorPanes(panes);
      });
    });
    panes.look.querySelectorAll('.rs-look-col-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.colkey;
        const curVal = getCfg()[key] || btn.dataset.color || '#E8543A';
        openColorPopover(btn, curVal, (hex) => {
          const next = getCfg();
          next[key] = hex;
          const dot = btn.querySelector('.rs-color-pill-dot');
          if (dot) dot.style.background = hex;
          if (key === 'accentColor' && accentBtnC) {
            const txtC = accentBtnC.querySelector('.rs-color-hex-txt');
            const dotC = accentBtnC.querySelector('.rs-color-pill-dot');
            if (txtC) txtC.textContent = hex;
            if (dotC) dotC.style.background = hex;
          }
          commit(next);
        });
      });
    });
    panes.look.querySelectorAll('.rs-citypin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCfg();
        next.cityPinStyle = btn.dataset.pin;
        commit(next);
        inspectorPanes(panes);
      });
    });
    panes.look.querySelector('#rs-rng-pinsize')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.cityPinSize = Number(e.target.value);
      const lbl = panes.look.querySelector('#rs-val-pinsize');
      if (lbl) lbl.textContent = `${next.cityPinSize.toFixed(1)}×`;
      commit(next);
    });
    panes.look.querySelector('#rs-sel-cardpos')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.cardPosition = e.target.value;
      next.cardOffsetX = 0;
      next.cardOffsetY = 0;
      commit(next);
    });
    panes.look.querySelector('#rs-sel-cardstyle')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.cardStyle = e.target.value;
      commit(next);
    });

    // Effects events
    panes.effects.querySelector('#rs-chk-graticule')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showGraticule = e.target.checked;
      commit(next);
    });
    panes.effects.querySelector('#rs-chk-label')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showLabel = e.target.checked;
      commit(next);
    });
    panes.effects.querySelector('#rs-chk-coords')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showCoords = e.target.checked;
      commit(next);
    });
    panes.effects.querySelector('#rs-chk-shadow')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showShadow = e.target.checked;
      commit(next);
    });
    panes.effects.querySelector('#rs-chk-ping')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.showLocatorPing = e.target.checked;
      commit(next);
    });
    panes.effects.querySelector('#rs-chk-shimmer')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.shimmerEnabled = e.target.checked;
      commit(next);
    });
    panes.effects.querySelector('#rs-sel-shimmerstyle')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.shimmerStyle = e.target.value;
      commit(next);
    });
    panes.effects.querySelector('#rs-sel-shimmerdir')?.addEventListener('change', (e) => {
      const next = getCfg();
      next.shimmerDirection = e.target.value;
      commit(next);
    });
    panes.effects.querySelector('#rs-rng-shimint')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.shimmerIntensity = Number(e.target.value);
      panes.effects.querySelector('#rs-val-shimint').textContent = `${Math.round(next.shimmerIntensity * 100)}%`;
      commit(next);
    });
    panes.effects.querySelector('#rs-rng-shimblur')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.shimmerBlur = Number(e.target.value);
      panes.effects.querySelector('#rs-val-shimblur').textContent = `${Math.round(next.shimmerBlur * 100)}%`;
      commit(next);
    });
    panes.effects.querySelector('#rs-rng-shimspd')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.shimmerSpeed = Number(e.target.value);
      panes.effects.querySelector('#rs-val-shimspd').textContent = `${next.shimmerSpeed.toFixed(1)}×`;
      commit(next);
    });
    panes.effects.querySelector('#rs-rng-glow')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.glowStrength = Number(e.target.value);
      panes.effects.querySelector('#rs-val-glow').textContent = String(next.glowStrength);
      commit(next);
    });
    panes.effects.querySelector('#rs-rng-fill')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.fillOpacity = Number(e.target.value);
      panes.effects.querySelector('#rs-val-fill').textContent = `${Math.round(next.fillOpacity * 100)}%`;
      commit(next);
    });
    panes.effects.querySelector('#rs-rng-vignette')?.addEventListener('input', (e) => {
      const next = getCfg();
      next.vignette = Number(e.target.value);
      panes.effects.querySelector('#rs-val-vignette').textContent = `${Math.round(next.vignette * 100)}%`;
      commit(next);
    });
  }

  global.RegionSpotlightEngine = {
    TPL_ID,
    DEFAULTS,
    LOOK_PRESETS,
    getConfig,
    ensureAllGeoLoaded,
    mountStage,
    stepStage,
    drawTimeline,
    inspectorPanes
  };
})(window);

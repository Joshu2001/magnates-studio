/**
 * Document Drama 3D Engine (Deal Term Sheet / Newspaper / Dossier) - v3
 *
 *  - Floating volumetric studio (void + parallax bokeh + dust + god rays) instead of a solid table.
 *    Optional far-away surfaces (mahogany / leather / slate) and a custom parallax backdrop image.
 *  - Free camera: pitch / yaw / roll / distance sliders + full OrbitControls (no polar clamp).
 *  - 5 document archetypes (term sheet, scandal broadsheet, financial ledger, victorian gazette, dossier),
 *    every text block editable (masthead, headline, subtitle, deck, full body text, columns).
 *  - Granular highlighting: unlimited phrase highlights, each with its own colour and style
 *    (marker / underline / redact bar) + per-term highlight for key deal terms.
 *  - Signature is its own layer: procedural presets, draw-your-own pad, upload (white knock-out), typed;
 *    position / scale / rotation / colour / timing.
 *  - Stamps with independent text, colour, angle, position.
 *  - Texture pipeline: static paper+text base is cached, only highlights / signature / stamps are redrawn per frame.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'deal-term-sheet';
  let THREE = window.THREE;
  let threeReady;
  function loadThree() {
    if (THREE) return Promise.resolve(THREE);
    threeReady ||= Promise.all([import('/vendor/three.module.js'),import('/vendor/OrbitControls.js')])
      .then(([core, controls]) => (THREE = {...core, OrbitControls:controls.OrbitControls}));
    return threeReady;
  }
  const W = 1536, H = 1988; // US Letter ratio
  const PAPER_W = 140, PAPER_H = PAPER_W * 11 / 8.5;

  // ------------------------------------------------------------------ presets
  const TERMS_SHEET_TERMS = [
    { label: 'Valuation:', value: '$80M pre-money', highlighted: true, color: '#facc15' },
    { label: 'Investment:', value: '$12M for 15%', highlighted: true, color: '#facc15' },
    { label: 'Board Seats:', value: '2 Investor, 3 Founder', highlighted: false, color: '#4ade80' },
    { label: 'Liquidation Pref:', value: '1x Non-Participating', highlighted: false, color: '#38bdf8' },
    { label: 'Option Pool:', value: '10% Unallocated Post-Closing', highlighted: false, color: '#f43f5e' }
  ];

  const PRESETS = {
    term_sheet: {
      label: 'Legal Term Sheet (US Letter)', layout: 'contract', stock: '#f5f0e1', ink: '#0f172a', soft: '#475569',
      content: {
        masthead: '', confidentialBadge: 'STRICTLY CONFIDENTIAL \u00b7 FOR DISCUSSION ONLY',
        title: 'TERM SHEET \u00b7 SERIES A',
        subtitle: 'ACME CORP / ATLAS VENTURES \u2014 October 24, 2024 \u00b7 Wilmington, Delaware',
        preamble: 'The undersigned parties enter into this binding Term Sheet setting forth the principal terms of the Series A Preferred Stock financing in accordance with Section 4(a)(2) of the Securities Act of 1933.',
        termsHeading: '1. PRINCIPAL FINANCING TERMS',
        dealTerms: TERMS_SHEET_TERMS,
        bodyText: '2. The definitive agreements shall contain customary representations, warranties and covenants. All intellectual property of the company shall be fully assigned to the corporation upon closing.\n\n3. The fountain pen ink shall constitute binding execution upon delivery to legal escrow under Delaware Law. This Term Sheet is governed by the laws of the State of Delaware.',
        highlights: [], columns: 1, photoBlock: false,
        stamp1Text: 'DEAL CLOSED', stamp2Text: 'APPROVED', signatureLabel: 'Authorized Signature'
      }
    },
    scandal: {
      label: 'Investigative Scandal Broadsheet', layout: 'news', stock: '#e7e0cc', ink: '#17130d', soft: '#44403c',
      content: {
        masthead: 'THE DAILY TIMES', confidentialBadge: 'SPECIAL REPORT',
        title: 'MAJOR SCANDAL EXPOSED',
        subtitle: 'MONDAY, JANUARY 15, 2024 \u00b7 LEAKED INTERNAL DOSSIER',
        preamble: 'Documents show executives knew for months while investors were kept in the dark',
        termsHeading: '', dealTerms: [],
        bodyText: 'According to confidential documents leaked earlier today, the core mechanism operated behind closed doors without external oversight. Key executives had full awareness of structural vulnerabilities as early as the third quarter, yet the chosen strategy remained unchanged while investor capital was moved through offshore accounts.\n\nInternal emails obtained by this newspaper show that board members were warned in writing on at least four separate occasions. One senior director described the arrangement as a house of cards waiting for a draft, according to a message dated March 3.\n\nRegulators have declined to comment, but two people familiar with the matter said a formal inquiry is expected within days. Shareholders are demanding answers after trading in the company was halted this morning.\n\nThe documents also reveal a network of shell entities used to move more than two billion dollars between jurisdictions over a period of eighteen months. Auditors flagged the transfers twice, but both reports were withheld from the full board.\n\nA spokesperson for the company said it would cooperate fully with any investigation and stands by its financial reporting. Lawyers for several former executives did not respond to requests for comment.',
        highlights: [
          { text: 'offshore accounts', color: '#facc15', style: 'marker', enabled: true },
          { text: 'full awareness of structural vulnerabilities', color: '#fb923c', style: 'underline', enabled: true }
        ],
        columns: 3, photoBlock: true,
        stamp1Text: 'EXHIBIT A-01', stamp2Text: 'LEAKED', signatureLabel: 'Reporter'
      }
    },
    financial: {
      label: 'Financial Ledger Broadsheet', layout: 'news', stock: '#f0d8c2', ink: '#1c1410', soft: '#57412f',
      content: {
        masthead: 'THE FINANCIAL LEDGER', confidentialBadge: 'MARKETS',
        title: 'OFFSHORE BALANCES LEAKED',
        subtitle: 'LONDON \u00b7 NEW YORK \u00b7 NOV 14, 2024',
        preamble: 'Hidden holdings dwarf the figures reported to regulators',
        termsHeading: 'KEY FIGURES',
        dealTerms: [
          { label: 'Hidden total:', value: '$14.2 billion', highlighted: true, color: '#facc15' },
          { label: 'Shell entities:', value: '312 registered', highlighted: false, color: '#4ade80' },
          { label: 'Jurisdictions:', value: 'Cayman, BVI, Panama', highlighted: false, color: '#38bdf8' },
          { label: 'Regulator filing:', value: 'None on record', highlighted: true, color: '#f43f5e' }
        ],
        bodyText: 'A trove of banking records reviewed by this newspaper shows that the group held far more offshore than it ever disclosed to regulators. The balances, spread across hundreds of entities, grew steadily through the last three years even as the company reported falling profits.\n\nAnalysts say the scale of the holdings raises questions about how the money was sourced and why it was never reported. Several large pension funds hold shares in the company and have asked for an emergency briefing.\n\nShares fell sharply in early trading and credit default swaps on the group widened to their highest level in a decade. Rating agencies said they were reviewing their positions.\n\nIn a statement the company said the entities were established for legitimate tax and treasury purposes. Independent experts questioned that explanation after reviewing the transaction logs seen by this newspaper.',
        highlights: [{ text: 'never reported', color: '#fde047', style: 'marker', enabled: true }],
        columns: 3, photoBlock: false,
        stamp1Text: 'AUDITED', stamp2Text: 'FLAGGED', signatureLabel: 'Markets Desk'
      }
    },
    vintage: {
      label: 'Victorian Gazette (1884)', layout: 'news', stock: '#d6c498', ink: '#2a1c0c', soft: '#4a3a22',
      content: {
        masthead: 'THE VICTORIAN GAZETTE', confidentialBadge: 'LATE EDITION',
        title: 'BANK PANIC GRIPS THE CITY',
        subtitle: 'LONDON, SATURDAY, MAY 10, 1884 \u00b7 PRICE TWO PENCE',
        preamble: 'Crowds besiege the counting houses as depositors demand their gold',
        termsHeading: '', dealTerms: [],
        bodyText: 'Scenes of the greatest alarm were witnessed yesterday in Lombard Street, where a dense crowd of depositors assembled before the doors of several banking houses and demanded the immediate return of their savings. The constabulary was summoned to preserve order.\n\nIt is reported that the failure of a great discount house in the north set the rumour in motion. By noon the throng extended the length of the street, and many were seen to carry their bankbooks above their heads.\n\nThe Governor of the Bank has given assurance that the reserves are ample, yet the public remains unpersuaded. Merchants on the Exchange report that credit is withdrawn from every quarter.\n\nOur correspondent learns that a deputation of leading financiers waited upon the Chancellor late last evening. No statement has been issued, though it is believed that measures will be announced before the Monday opening.',
        highlights: [{ text: 'demanded the immediate return of their savings', color: '#facc15', style: 'marker', enabled: true }],
        columns: 3, photoBlock: true,
        stamp1Text: 'FINAL', stamp2Text: 'PANIC', signatureLabel: 'Our Correspondent'
      }
    },
    dossier: {
      label: 'Classified Fraud Dossier', layout: 'contract', stock: '#eeeadd', ink: '#111111', soft: '#44403c',
      content: {
        masthead: 'TOP SECRET // NOFORN', confidentialBadge: 'INTERNAL USE ONLY \u00b7 DO NOT COPY',
        title: 'INTERNAL MEMO \u00b7 EYES ONLY',
        subtitle: 'To: Board of Directors    From: Office of the CFO',
        preamble: 'Re: Q3 revenue booked via side letters totaling $8.4 BILLION. DO NOT DISCLOSE.',
        termsHeading: '', dealTerms: [],
        bodyText: 'The side letters described below were not shared with the external auditors. Revenue recognition for the quarter depends entirely on these arrangements, which grant counterparties an unconditional right of return.\n\nShould the arrangements become public, the restated figures would eliminate the reported profit for the year. Legal counsel advises that no written record of this discussion be retained.\n\nAll copies of this memo are to be destroyed after the board meeting. Questions should be directed to the Office of the CFO and no one else.',
        highlights: [
          { text: '$8.4 BILLION', color: '#facc15', style: 'marker', enabled: true },
          { text: 'Office of the CFO', color: '#000000', style: 'redact', enabled: true },
          { text: 'unconditional right of return', color: '#f43f5e', style: 'underline', enabled: true }
        ],
        columns: 1, photoBlock: false,
        stamp1Text: 'CONFIDENTIAL', stamp2Text: 'EYES ONLY', signatureLabel: 'Chief Financial Officer'
      }
    }
  };

  const DEFAULT_CONFIG = Object.assign({
    type: 'deal-term-sheet',
    is3DMode: true,
    docType: 'term_sheet',
    // camera & paper
    viewZoom:1, viewX:0, viewY:0, documentFont:'Original', documentInk:'', backdropPreset:'Studio', paperDisplay:'scene', cameraPitch: 29, cameraYaw: -13, cameraRoll: 4, cameraDistance: 1, autoPan: true,
    paperCurl: 0.6, foldCreases: true, paperStock: 'auto', vignette: 0.45,
    paperMotion: 'auto', paperMotionSpeed:1, paperMotionStrength:1, paperMotionDelay:0, paperMotionDuration:.65, foregroundPaper:'curl', highlightStart:.12, highlightSpan:.32, floatingPaper: 'curl', floatingOpacity: .3, floatingBlur: 4,
    dustOpacity: .38, dustSize: 3, dustSpeed: 1, dustColor: '#ffe9c0',
    // environment
    environment: 'void_studio', bokeh: true, dust: true, godRays: true, godRayIntensity: 0.5,
    backdropImage: '', backdropOpacity: 0.6, lightWarmth: '#fff3db', lightIntensity: 1.5,
    // signature layer
    sigShow: true, sigDirection:'lr', sigTiming:'recorded', sigAnimation:'reveal', sigMode: 'preset', sigPreset: 'quill', sigStrokes: [], sigImage: '', sigTyped: 'Alexander Vance',
    sigX: 0.12, sigY: 0.80, sigScale: 1, sigRotation: -2, sigColor: '#1e3a8a', sigStart: 45, sigSpan: 23, sigLine: true,
    signeeName: 'Alexander Vance', signeeTitle: 'CEO & Managing Partner',
    // stamps
    showStamp1: true, stamp1Color: '#b91c1c', stamp1Angle: -14, stamp1X: 0.74, stamp1Y: 0.77,
    showStamp2: true, stamp2Color: '#b91c1c', stamp2Angle: -16, stamp2X: 0.80, stamp2Y: 0.87,
    duration: 5.0
  }, PRESETS.term_sheet.content);

  function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

  function normalizeConfig(data) {
    const d = Object.assign({}, deepClone(DEFAULT_CONFIG), data || {});
    if (!PRESETS[d.docType]) d.docType = 'term_sheet';
    if (!Array.isArray(d.dealTerms)) d.dealTerms = deepClone(TERMS_SHEET_TERMS);
    if (!Array.isArray(d.highlights)) d.highlights = [];
    if (!Array.isArray(d.sigStrokes)) d.sigStrokes = [];
    d.columns = Math.max(1, Math.min(3, parseInt(d.columns, 10) || 1));
    d.duration = Math.max(1, parseFloat(d.duration) || 5);
    d.sigScale = Math.max(0.3, parseFloat(d.sigScale) || 1);
    return d;
  }

  function cfgSig(d) {
    return JSON.stringify(d, function (k, v) {
      return (typeof v === 'string' && v.length > 300) ? (v.length + ':' + v.slice(0, 24) + v.slice(-24)) : v;
    });
  }

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function rng32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hexRgba(hex, a) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return 'rgba(0,0,0,' + a + ')';
    const n = parseInt(m[1], 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  // ------------------------------------------------------------------ text layout
  function normW(s) { return String(s).toLowerCase().replace(/[^\w$%]/g, ''); }

  /**
   * Word-wrapped layout across one or more regions (columns). Returns word boxes (baseline coords).
   * o: {regions:[{x,w,top,bottom}], font,size,lineH,align,color,indent,paraGap}
   */
  function layoutText(ctx, text, o) {
    const words = [];
    ctx.font = o.font;
    const spaceW = ctx.measureText(' ').width;
    const paras = String(text == null ? '' : text).split(/\n\s*\n/);
    let ri = 0;
    let y = o.regions[0].top + o.size;
    const lineH = o.lineH || o.size * 1.3;
    const paraGap = o.paraGap !== undefined ? o.paraGap : lineH * 0.4;
    let stopped = false;

    function flush(line, lineW, firstLine) {
      if (!line.length || stopped) return;
      let reg = o.regions[ri];
      if (y > reg.bottom) {
        ri++;
        if (ri >= o.regions.length) { stopped = true; return; }
        reg = o.regions[ri];
        y = reg.top + o.size;
      }
      const ind = firstLine ? (o.indent || 0) : 0;
      let x = reg.x + ind;
      if (o.align === 'center') x = reg.x + (reg.w - lineW) / 2;
      else if (o.align === 'right') x = reg.x + reg.w - lineW;
      line.forEach(function (wd) {
        words.push({ t: wd.t, n: normW(wd.t), x: x, y: y, w: wd.w, size: o.size, font: o.font, color: o.color });
        x += wd.w + spaceW;
      });
      y += lineH;
    }

    paras.forEach(function (para, pi) {
      if (stopped) return;
      const toks = para.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
      let line = [], lineW = 0, first = true;
      toks.forEach(function (tk) {
        if (stopped) return;
        const ww = ctx.measureText(tk).width;
        const reg = o.regions[Math.min(ri, o.regions.length - 1)];
        const avail = reg.w - (first ? (o.indent || 0) : 0);
        const need = lineW + (line.length ? spaceW : 0) + ww;
        if (need > avail && line.length) {
          flush(line, lineW, first);
          first = false; line = []; lineW = 0;
        }
        line.push({ t: tk, w: ww });
        lineW += (line.length > 1 ? spaceW : 0) + ww;
      });
      flush(line, lineW, first);
      if (pi < paras.length - 1) y += paraGap;
    });
    return { words: words, nextTop: y - o.size, region: ri };
  }

  function findPhraseSegs(words, phrase) {
    const toks = String(phrase || '').split(/\s+/).map(normW).filter(Boolean);
    if (!toks.length) return [];
    const segs = [];
    for (let i = 0; i + toks.length <= words.length; i++) {
      let ok = true;
      for (let k = 0; k < toks.length; k++) {
        const wn = words[i + k].n;
        const last = k === toks.length - 1;
        if (!(wn === toks[k] || (last && toks[k].length >= 3 && wn.indexOf(toks[k]) === 0))) { ok = false; break; }
      }
      if (!ok) continue;
      segsFromWords(words.slice(i, i + toks.length), segs);
      i += toks.length - 1;
    }
    return segs;
  }

  function segsFromWords(ws, out) {
    out = out || [];
    let cur = null;
    ws.forEach(function (w) {
      if (cur && Math.abs(cur.y - w.y) < 3) { cur.x1 = w.x + w.w; }
      else { cur = { x0: w.x, x1: w.x + w.w, y: w.y, size: w.size }; out.push(cur); }
    });
    return out;
  }

  // ------------------------------------------------------------------ paper + base
  const baseCache = { key: '', val: null };

  function baseKey(d) {
    return JSON.stringify([
      d.docType, d.documentFont, d.documentInk, d.masthead, d.confidentialBadge, d.title, d.subtitle, d.preamble, d.termsHeading,
      d.dealTerms.map(function (t) { return [t.label, t.value]; }), d.bodyText, d.columns, d.photoBlock,
      d.paperStock, d.foregroundPaper, loadPaper(d.foregroundPaper)?.naturalWidth, d.foldCreases, d.sigX, d.sigY, d.sigScale, d.sigLine, d.signeeName, d.signeeTitle, d.signatureLabel
    ]);
  }

  function paintPaper(ctx, stock, news, creases) {
    ctx.fillStyle = stock; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.25, W * 0.5, H * 0.5, W * 0.78);
    g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.65, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,30,0.2)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = rng32(1337);
    const img = ctx.getImageData(0, 0, W, H); const p = img.data;
    const amp = news ? 16 : 11;
    for (let i = 0; i < p.length; i += 8) {
      const n = (r() - 0.5) * amp;
      p[i] = Math.min(255, Math.max(0, p[i] + n)); p[i + 1] = Math.min(255, Math.max(0, p[i + 1] + n)); p[i + 2] = Math.min(255, Math.max(0, p[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = 'rgba(70,50,30,0.06)'; ctx.lineWidth = 1;
    for (let i = 0; i < 420; i++) {
      const x = r() * W, y = r() * H, a = r() * Math.PI, l = 8 + r() * 26;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    if (creases) {
      [H / 3, H * 2 / 3].forEach(function (yy) {
        const cg = ctx.createLinearGradient(0, yy - 8, 0, yy + 8);
        cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.45, 'rgba(0,0,0,0.10)'); cg.addColorStop(0.55, 'rgba(255,255,255,0.18)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg; ctx.fillRect(0, yy - 8, W, 16);
      });
    }
  }

  function drawHalftone(ctx, x, y, w, h, ink) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = ink;
    const step = 8;
    for (let gy = y; gy < y + h; gy += step) {
      for (let gx = x; gx < x + w; gx += step) {
        const u = (gx - x) / w, v = (gy - y) / h;
        const dh = Math.hypot((u - 0.5) * 1.1, v - 0.36);
        const head = clamp01(1 - dh / 0.2);
        const sh = clamp01(1 - Math.hypot((u - 0.5) / 0.46, (v - 1.08) / 0.46));
        const dark = Math.max(head, sh) * 0.85 + 0.1 + 0.08 * Math.sin(gx * 0.05 + gy * 0.03);
        const rad = step * 0.55 * clamp01(dark);
        if (rad > 0.4) { ctx.beginPath(); ctx.arc(gx, gy, rad, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  }

  function buildBase(d) {
    const key = baseKey(d);
    if (baseCache.key === key && baseCache.val) return baseCache.val;
    const P = PRESETS[d.docType] || PRESETS.term_sheet;
    const stock = (d.paperStock && d.paperStock !== 'auto') ? d.paperStock : P.stock;
    const ink = d.documentInk || P.ink, soft = P.soft;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const news = P.layout === 'news';
    const photo = loadPaper(d.foregroundPaper);
    if (photo?.naturalWidth) {
      ctx.drawImage(photo, 0, 0, W, H);
    } else paintPaper(ctx, stock, news, d.foldCreases !== false);

    const words = [], termWords = [];
    const mx = news ? 105 : 125, cw = W - mx * 2;
    const sigBoxH = 0.085 * H * d.sigScale;
    const limit = Math.min(H - 120, d.sigY * H - sigBoxH - 40);
    let y = news ? 92 : 108;
    const single = function (top) { return [{ x: mx, w: cw, top: top, bottom: 1e9 }]; };
    function L(text, o, key) {
      const res = layoutText(ctx, text, o);
      res.words.forEach(function (w) { w.key=key; words.push(w); });
      return res;
    }
    function rule(yy, lw, dash, col) {
      ctx.save(); ctx.strokeStyle = col || hexRgba(ink, 0.45); ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(mx, yy); ctx.lineTo(W - mx, yy); ctx.stroke(); ctx.restore();
    }
    const families={Serif:'Georgia,serif',Sans:'Arial,sans-serif',Mono:'"Courier New",monospace'};
    const mono = families[d.documentFont] || '"Courier New",Courier,monospace';
    const serif = families[d.documentFont] || 'Georgia,"Times New Roman",serif';
    let r;

    if (!news) {
      // ---------------- contract / memo layout
      if (d.confidentialBadge) {
        r = L(d.confidentialBadge, { regions: single(y), font: '700 17px ' + mono, size: 17, lineH: 24, align: 'center', color: '#64748b' }, 'confidentialBadge');
        y = r.nextTop + 6; rule(y, 1, null, 'rgba(30,41,59,0.2)'); y += 38;
      }
      if (d.masthead) {
        r = L(d.masthead, { regions: single(y), font: '900 34px ' + mono, size: 34, lineH: 42, align: 'center', color: ink }, 'masthead');
        y = r.nextTop + 10;
      }
      r = L(d.title, { regions: single(y), font: '900 40px ' + mono, size: 40, lineH: 50, align: 'center', color: ink }, 'title');
      y = r.nextTop + 6;
      if (d.subtitle) {
        r = L(d.subtitle, { regions: single(y), font: '600 20px ' + mono, size: 20, lineH: 28, align: 'center', color: soft }, 'subtitle');
        y = r.nextTop + 10;
      }
      rule(y, 1.5, [8, 5]); y += 36;
      if (d.preamble) {
        r = L(d.preamble, { regions: single(y), font: '500 21px ' + mono, size: 21, lineH: 31, align: 'left', color: soft }, 'preamble');
        y = r.nextTop + 16;
      }
      if (d.dealTerms.length) {
        if (d.termsHeading) {
          r = L(d.termsHeading, { regions: single(y), font: '800 22px ' + mono, size: 22, lineH: 30, align: 'left', color: ink }, 'termsHeading');
          y = r.nextTop + 14;
        }
        d.dealTerms.forEach(function (t, i) {
          const nl = String(t.label || '').trim().split(/\s+/).filter(Boolean).length;
          r = L((t.label || '') + ' ' + (t.value || ''), { regions: single(y), font: '800 31px ' + mono, size: 31, lineH: 40, align: 'left', color: ink }, 'term:'+i);
          r.words.forEach(function (w, wi) { if (wi < nl) w.color = soft; });
          termWords[i] = r.words.slice(nl);
          y = r.nextTop + 14;
        });
        y += 14;
      }
      if (d.bodyText) {
        L(d.bodyText, { regions: [{ x: mx, w: cw, top: y, bottom: limit }], font: '500 21px ' + mono, size: 21, lineH: 31, paraGap: 16, align: 'left', color: soft }, 'bodyText');
      }
    } else {
      // ---------------- newspaper layout
      let ms = 98;
      ctx.font = '900 ' + ms + 'px ' + serif;
      const mastTxt = d.masthead || 'THE DAILY TIMES';
      while (ctx.measureText(mastTxt).width > cw && ms > 36) { ms -= 4; ctx.font = '900 ' + ms + 'px ' + serif; }
      r = L(mastTxt, { regions: single(y), font: '900 ' + ms + 'px ' + serif, size: ms, lineH: ms * 1.1, align: 'center', color: ink });
      y = r.nextTop + 4;
      ctx.fillStyle = ink; ctx.fillRect(mx, y, cw, 6); ctx.fillRect(mx, y + 11, cw, 2);
      y += 40;
      let rowBottom = y;
      let bannerW = 0;
      if (d.confidentialBadge) {
        ctx.font = '800 17px ' + mono;
        bannerW = ctx.measureText(d.confidentialBadge).width + 34;
        ctx.fillStyle = '#b91c1c'; ctx.fillRect(mx, y, bannerW, 34);
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.fillText(d.confidentialBadge, mx + 17, y + 23);
        rowBottom = y + 34;
      }
      if (d.subtitle) {
        const sx = mx + (bannerW ? bannerW + 22 : 0);
        r = L(d.subtitle, { regions: [{ x: sx, w: W - mx - sx, top: y + 2, bottom: 1e9 }], font: '700 17px ' + mono, size: 17, lineH: 24, align: bannerW ? 'right' : 'center', color: soft }, 'subtitle');
        rowBottom = Math.max(rowBottom, r.nextTop);
      }
      y = rowBottom + 12; rule(y, 1.5, null, hexRgba(ink, 0.6)); y += 34;
      r = L(d.title, { regions: single(y), font: '900 86px ' + serif, size: 86, lineH: 92, align: 'center', color: ink }, 'title');
      y = r.nextTop + 8;
      if (d.preamble) {
        r = L(d.preamble, { regions: single(y), font: 'italic 600 30px ' + serif, size: 30, lineH: 40, align: 'center', color: soft }, 'preamble');
        y = r.nextTop + 10;
      }
      if (d.dealTerms.length) {
        y += 8;
        const startY = y;
        if (d.termsHeading) {
          r = L(d.termsHeading, { regions: [{ x: mx + 28, w: cw - 56, top: y + 14, bottom: 1e9 }], font: '800 20px ' + mono, size: 20, lineH: 28, align: 'left', color: ink }, 'termsHeading');
          y = r.nextTop + 4;
        } else { y += 14; }
        d.dealTerms.forEach(function (t, i) {
          const nl = String(t.label || '').trim().split(/\s+/).filter(Boolean).length;
          r = L((t.label || '') + ' ' + (t.value || ''), { regions: [{ x: mx + 28, w: cw - 56, top: y, bottom: 1e9 }], font: '700 28px ' + serif, size: 28, lineH: 36, align: 'left', color: ink }, 'term:'+i);
          r.words.forEach(function (w, wi) { if (wi < nl) w.color = soft; });
          termWords[i] = r.words.slice(nl);
          y = r.nextTop + 6;
        });
        ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(mx, startY, cw, y - startY + 16);
        y += 40;
      }
      rule(y, 1.2, null, hexRgba(ink, 0.5)); y += 30;
      if (d.bodyText) {
        const n = d.columns, gap = 44, colW = (cw - gap * (n - 1)) / n;
        const regions = [];
        for (let k = 0; k < n; k++) regions.push({ x: mx + k * (colW + gap), w: colW, top: y, bottom: limit });
        if (d.photoBlock && n >= 2) {
          const ph = 300;
          drawHalftone(ctx, regions[0].x, y, colW, ph, ink);
          ctx.fillStyle = soft; ctx.font = 'italic 15px ' + serif; ctx.textAlign = 'left';
          ctx.fillText('Photo: obtained by this newspaper', regions[0].x, y + ph + 22);
          regions[0].top = y + ph + 44;
        }
        const bodyRes = L(d.bodyText, { regions: regions, font: '500 23px ' + serif, size: 23, lineH: 32, indent: n > 1 ? 24 : 28, paraGap: 12, align: 'left', color: ink }, 'bodyText');
        let maxY = y;
        bodyRes.words.forEach(function (w) { if (w.y > maxY) maxY = w.y; });
        ctx.strokeStyle = hexRgba(ink, 0.35); ctx.lineWidth = 1.2;
        for (let k = 1; k < n; k++) {
          const lx = mx + k * (colW + gap) - gap / 2;
          ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, Math.min(limit, maxY + 10)); ctx.stroke();
        }
      }
    }

    // words
    ctx.textAlign = 'left';
    words.forEach(function (w) { ctx.font = w.font; ctx.fillStyle = w.color; ctx.fillText(w.t, w.x, w.y); });

    // signature rule + caption (static part of the signature layer)
    const sx = d.sigX * W, sy = d.sigY * H, bw = 0.42 * W * d.sigScale;
    if (d.sigLine !== false) {
      ctx.strokeStyle = hexRgba(ink, 0.55); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + bw, sy); ctx.stroke();
    }
    ctx.font = '600 17px ' + mono; ctx.fillStyle = soft; ctx.textAlign = 'left';
    const cap = (d.signatureLabel || '') + (d.signeeName ? ' \u2014 ' + String(d.signeeName).toUpperCase() : '') + (d.signeeTitle ? ' \u00b7 ' + String(d.signeeTitle).toUpperCase() : '');
    ctx.fillText(cap, sx, sy + 28);

    const val = { canvas: cv, words: words, termWords: termWords, ink: ink };
    baseCache.key = key; baseCache.val = val;
    return val;
  }

  // ------------------------------------------------------------------ signature layer
  function interp(pts, steps) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        out.push({ x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, w: 2.6 });
      }
    }
    const l = pts[pts.length - 1]; out.push({ x: l[0], y: l[1], w: 2.2 });
    return out;
  }
  const SIG_PRESETS = (function () {
    const quill = [], loop = [], flourish = [];
    for (let i = 0; i < 110; i++) {
      const t = i / 109;
      quill.push({ x: 0.02 + 0.94 * t, y: 0.62 - 0.38 * Math.exp(-Math.pow((t - 0.08) / 0.05, 2)) - 0.18 * Math.abs(Math.sin(t * Math.PI * 6)) * (0.4 + 0.6 * (1 - t)) - (t > 0.9 ? (t - 0.9) * 1.2 : 0), w: 1.8 + 2.8 * Math.abs(Math.sin(t * 37 + 1)) });
    }
    for (let i = 0; i < 150; i++) {
      const t = i / 149, a = t * Math.PI * 10;
      loop.push({ x: 0.05 + 0.88 * t + 0.05 * Math.cos(a), y: 0.55 - 0.28 * Math.sin(a) * (0.6 + 0.4 * Math.sin(t * Math.PI)), w: 2 + 2.2 * Math.abs(Math.cos(a)) });
    }
    for (let i = 0; i < 120; i++) {
      const t = i / 119;
      flourish.push({ x: 0.02 + 0.96 * t, y: 0.5 + 0.38 * Math.sin(t * Math.PI * 2.2) * Math.exp(-t * 1.2), w: 1.8 + 3 * Math.abs(Math.sin(t * 9)) });
    }
    for (let i = 0; i < 40; i++) {
      const a = i / 39 * Math.PI * 2;
      flourish.push({ x: 0.9 + 0.06 * Math.cos(a) * (1 - i / 80), y: 0.62 + 0.14 * Math.sin(a) * (1 - i / 80), w: 2.4 });
    }
    return {
      quill: [quill, interp([[0.15, 0.88], [0.55, 0.84], [0.92, 0.8]], 14)],
      loop: [loop],
      flourish: [flourish],
      initials: [interp([[0.05, 0.85], [0.14, 0.15], [0.23, 0.85]], 14), interp([[0.09, 0.58], [0.2, 0.58]], 8), interp([[0.3, 0.15], [0.4, 0.85], [0.5, 0.15]], 14), interp([[0.02, 0.94], [0.62, 0.9]], 18)]
    };
  })();

  const sigImageCache = {};
  const signatureFrames = new Map();
  function decodeSignatureFrames(src) {
    if (!window.ImageDecoder || !/^data:image\/(gif|webp|apng);/.test(src) || signatureFrames.has(src)) return;
    const frames=[];
    signatureFrames.set(src,frames);
    (async()=>{
      const response=await fetch(src);
      const type=response.headers.get('Content-Type').split(';')[0];
      if (!await ImageDecoder.isTypeSupported(type)) return;
      const decoder=new ImageDecoder({data:await response.arrayBuffer(),type});
      try {
        await decoder.tracks.ready;
        const count=Math.min(100,decoder.tracks.selectedTrack?.frameCount || 0);
        let elapsed=0;
        for(let index=0;index<count;index++) {
          const {image}=await decoder.decode({frameIndex:index});
          const frame=document.createElement('canvas');
          const scale=Math.min(1,640/Math.max(image.displayWidth,image.displayHeight));
          frame.width=Math.max(1,Math.round(image.displayWidth*scale));
          frame.height=Math.max(1,Math.round(image.displayHeight*scale));
          frame.getContext('2d').drawImage(image,0,0,frame.width,frame.height);
          elapsed+=Math.max(.02,(image.duration||100000)/1000000);
          image.close();
          frames.push({frame,elapsed});
        }
        lastFrameSig='';
      } finally { decoder.close(); }
    })().catch(()=>{});
  }
  function getSigImage(src) {
    if (!src) return null;
    if (!sigImageCache[src]) {
      const img = new Image(); img.src = src; sigImageCache[src] = img;
    }
    const im = sigImageCache[src];
    return (im.complete && im.naturalWidth > 0) ? im : null;
  }

  function drawStrokes(ctx, strokes, prog, bw, bh, color, k) {
    let total = 0;
    strokes.forEach(function (s) { total += s.length; });
    if (!total) return;
    let target = strokes[0]?.[0]?.t !== undefined ? total : prog * total;
    const first = strokes[0]?.[0]?.t;
    const last = strokes.at(-1)?.at(-1)?.t;
    const recorded = Number.isFinite(first) && last>first;
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let tip = null, tipW = 3;
    for (let si = 0; si < strokes.length && target > 0; si++) {
      const s = strokes[si];
      for (let i = 1; i < s.length && target > 0; i++, target--) {
        if (recorded && s[i].t > first+(last-first)*prog) break;
        const a = s[i - 1], b = s[i];
        ctx.lineWidth = (b.w || 2.6) * k;
        ctx.beginPath(); ctx.moveTo(a.x * bw, -bh * 0.8 + a.y * bh); ctx.lineTo(b.x * bw, -bh * 0.8 + b.y * bh); ctx.stroke();
        tip = b; tipW = (b.w || 2.6) * k;
      }
      target--;
    }
    if (prog < 1 && tip) { ctx.beginPath(); ctx.arc(tip.x * bw, -bh * 0.8 + tip.y * bh, tipW * 0.85, 0, Math.PI * 2); ctx.fill(); }
  }

  function signatureClip(ctx,x,y,w,h,progress,direction) {
    const horizontal=direction==='lr'||direction==='rl';
    const width=w*(horizontal?progress:1),height=h*(horizontal?1:progress);
    ctx.beginPath();
    ctx.rect(x+(direction==='rl'?w-width:0),y+(direction==='bt'?h-height:0),width,height);
    ctx.clip();
  }

  function drawSignature(ctx, d, ct, dur) {
    if (d.sigShow === false) return;
    const prog = clamp01((ct - (d.sigStart / 100) * dur) / Math.max(0.05, (d.sigSpan / 100) * dur));
    if (prog <= 0) return;
    const bw = 0.42 * W * d.sigScale, bh = 0.085 * H * d.sigScale;
    ctx.save();
    ctx.translate(d.sigX * W, d.sigY * H);
    ctx.rotate((d.sigRotation || 0) * Math.PI / 180);
    ctx.globalCompositeOperation = 'multiply';
    const k = 1.3 * d.sigScale;
    const mode = d.sigMode;
    if (mode === 'typed') {
      const fs = Math.round(bh * 0.85);
      ctx.font = fs + 'px "Segoe Script","Brush Script MT","Lucida Handwriting",cursive';
      ctx.fillStyle = d.sigColor; ctx.textAlign = 'left';
      ctx.save(); signatureClip(ctx,-10,-bh*1.1,bw+20,bh*1.6,prog,d.sigDirection);
      ctx.fillText(d.sigTyped || d.signeeName || '', 4, -bh * 0.05);
      ctx.restore();
    } else if (mode === 'upload' && d.sigImage) {
      decodeSignatureFrames(d.sigImage);
      const frames=signatureFrames.get(d.sigImage);
      const last=frames?.at(-1);
      const decoded=last && (frames.find(f=>f.elapsed>=prog*last.elapsed)||last).frame;
      const im = decoded || getSigImage(d.sigImage);
      if (im) {
        const sw=im.naturalWidth || im.width, sh=im.naturalHeight || im.height;
        const sc = Math.min(bw/sw,bh*1.2/sh);
        const iw = sw*sc, ih=sh*sc;
        ctx.save(); signatureClip(ctx,0,-ih*.85,iw,ih,d.sigAnimation==='source'?1:prog,d.sigDirection);
        ctx.drawImage(im, 0, -ih * 0.85, iw, ih);
        ctx.restore();
      }
    } else {
      let strokes;
      if (mode === 'draw' && d.sigStrokes && d.sigStrokes.length) strokes = d.sigStrokes;
      else strokes = SIG_PRESETS[d.sigPreset] || SIG_PRESETS.quill;
      if (d.sigDirection!=='lr' || d.sigTiming==='uniform') {
        signatureClip(ctx,-6,-bh*.9,bw+12,bh*1.14,prog,d.sigDirection);
        drawStrokes(ctx,strokes,1,bw,bh,d.sigColor,k);
      } else drawStrokes(ctx, strokes, prog, bw, bh, d.sigColor, k);
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ stamps
  function drawRubberStamp(ctx, o) {
    ctx.save();
    ctx.globalAlpha = o.alpha; ctx.globalCompositeOperation = 'multiply';
    ctx.translate(o.x, o.y); ctx.rotate(o.angle); ctx.scale(o.scale, o.scale);
    ctx.font = '900 40px "Courier New",Impact,monospace';
    const tw = ctx.measureText(o.text).width;
    const bw = tw + 52, bh = 66;
    ctx.strokeStyle = o.color; ctx.lineWidth = 5; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.lineWidth = 1.8; ctx.strokeRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10);
    ctx.fillStyle = o.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.text, 0, 2);
    const r = rng32(o.text.length * 977 + 11);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.5;
      ctx.fillRect((r() - 0.5) * bw, (r() - 0.5) * bh, 2 + r() * 4, 1 + r() * 3);
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ frame renderer
  let frameCv = null, frameCtx = null;

  function drawJob(ctx, job, prog) {
    const total = job.segs.reduce(function (s, g) { return s + (g.x1 - g.x0); }, 0);
    let rem = prog * total;
    job.segs.forEach(function (g) {
      const gw = g.x1 - g.x0, dw = Math.min(gw, Math.max(0, rem));
      rem -= gw;
      if (dw <= 0) return;
      const top = g.y - g.size * 0.95, hh = g.size * 1.22;
      if (job.style === 'underline') {
        ctx.strokeStyle = job.color; ctx.lineWidth = Math.max(4, g.size * 0.14); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(g.x0, g.y + g.size * 0.2); ctx.lineTo(g.x0 + dw * 0.5, g.y + g.size * 0.26); ctx.lineTo(g.x0 + dw, g.y + g.size * 0.19); ctx.stroke();
      } else if (job.style === 'redact') {
        ctx.fillStyle = '#060606'; ctx.fillRect(g.x0 - 5, top + g.size * 0.08, dw + 10, hh * 0.92);
      } else {
        ctx.fillStyle = job.color;
        ctx.beginPath();
        ctx.moveTo(g.x0 - 6, top + 3); ctx.lineTo(g.x0 + dw + 2, top); ctx.lineTo(g.x0 + dw + 7, top + hh); ctx.lineTo(g.x0 - 9, top + hh - 2);
        ctx.closePath(); ctx.fill();
      }
    });
  }

  function renderFrame(d, t) {
    if (!frameCv) { frameCv = document.createElement('canvas'); frameCv.width = W; frameCv.height = H; frameCtx = frameCv.getContext('2d'); }
    const ctx = frameCtx;
    const dur = d.duration, ct = Math.max(0, Math.min(dur, t));
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0,0,W,H);
    if (d.foregroundPaper==='newspaper') {
      const edition=loadPaper('newspaper');
      if(edition?.naturalWidth) {
        const scale=Math.min(W/edition.naturalWidth,H/edition.naturalHeight);
        const width=edition.naturalWidth*scale,height=edition.naturalHeight*scale;
        ctx.drawImage(edition,(W-width)/2,(H-height)/2,width,height);
      }
      return frameCv;
    }
    const base=buildBase(d);
    ctx.drawImage(base.canvas, 0, 0);

    const jobs = [];
    d.dealTerms.forEach(function (term, i) {
      if (term.highlighted && base.termWords[i] && base.termWords[i].length) {
        jobs.push({ segs: segsFromWords(base.termWords[i]), color: term.color || '#facc15', style: 'marker' });
      }
    });
    d.highlights.forEach(function (h) {
      if (h.enabled === false || !h.text) return;
      const segs = findPhraseSegs(base.words, h.text);
      if (segs.length) jobs.push({ segs: segs, color: h.color || '#facc15', style: h.style || 'marker' });
    });
    const hs = d.highlightStart * dur, span = d.highlightSpan * dur, n = Math.max(1, jobs.length);
    jobs.forEach(function (j, i) { j.p = clamp01((ct - (hs + i * span / n)) / Math.max(0.08, 1.3 * span / n)); });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.88;
    jobs.forEach(function (j) { if (j.style === 'marker' && j.p > 0) drawJob(ctx, j, j.p); });
    ctx.restore();
    ctx.save();
    jobs.forEach(function (j) { if (j.style === 'underline' && j.p > 0) drawJob(ctx, j, j.p); });
    jobs.forEach(function (j) { if (j.style === 'redact' && j.p > 0) drawJob(ctx, j, j.p); });
    ctx.restore();

    drawSignature(ctx, d, ct, dur);

    const sigEnd = (d.sigStart + d.sigSpan) / 100 * dur;
    const st = Math.max(0.72 * dur, sigEnd + 0.03 * dur), sd = Math.max(0.2, 0.08 * dur);
    [[1, st], [2, st + 0.11 * dur]].forEach(function (pair) {
      const i = pair[0], t0 = pair[1];
      if (d['showStamp' + i] === false || ct < t0) return;
      const p = clamp01((ct - t0) / sd);
      const sc = p < 0.6 ? (2.2 - (p / 0.6) * 1.25) : (0.95 + (p - 0.6) * 0.125);
      drawRubberStamp(ctx, {
        text: d['stamp' + i + 'Text'] || '', x: d['stamp' + i + 'X'] * W, y: d['stamp' + i + 'Y'] * H,
        angle: (d['stamp' + i + 'Angle'] || 0) * Math.PI / 180, scale: sc, alpha: Math.min(1, p * 1.8), color: d['stamp' + i + 'Color'] || '#b91c1c'
      });
    });
    const stock = loadPaper(d.foregroundPaper);
    if (stock?.naturalWidth) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.globalAlpha = 1;
      ctx.drawImage(stock, 0, 0, W, H);
      ctx.restore();
    }
    return frameCv;
  }

  function generateTermSheetTexture(raw, t) {
    const d = normalizeConfig(raw);
    return renderFrame(d, t !== undefined ? t : d.duration * 0.95);
  }

  // ------------------------------------------------------------------ three.js scene
  let tsScene = null, tsCamera = null, tsRenderer = null, tsAnimFrame = null, tsControls = null, tsGroup = null, tsResizeObs = null;
  let paperFront = null, paperBack = null, envGroup = null, dustPoints = null, floorMesh = null;
  let spotLight = null, ambientLight = null, rimLight = null, paperTex = null;
  let liveData = null, liveSig = '', userOrbited = false, lastFrameSig = '';
  let isManualScrub = false, manualT = 0, animClock = 0, lastTimestamp = 0;
  let videoAnimFrame = null, videoClock = 0, videoLast = 0;
  const surfaceCache = {};
  let glowTex = null;

  function setSRGB(tex) {
    if (!tex) return;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  }

  function getGlowTexture() {
    if (glowTex) return glowTex;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
  }

  function surfaceCanvas(type) {
    if (surfaceCache[type]) return surfaceCache[type];
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
    const ctx = cv.getContext('2d');
    const r = rng32(99);
    if (type === 'leather') {
      ctx.fillStyle = '#0c0f14'; ctx.fillRect(0, 0, 1024, 1024);
      const img = ctx.getImageData(0, 0, 1024, 1024); const p = img.data;
      for (let i = 0; i < p.length; i += 4) { const n = (r() - 0.5) * 12; p[i] = 12 + n; p[i + 1] = 15 + n; p[i + 2] = 20 + n; }
      ctx.putImageData(img, 0, 0);
      ctx.strokeStyle = 'rgba(217,119,6,0.4)'; ctx.lineWidth = 3.5; ctx.setLineDash([9, 9]); ctx.strokeRect(40, 40, 944, 944);
    } else if (type === 'noir_slate') {
      const g = ctx.createLinearGradient(0, 0, 1024, 1024);
      g.addColorStop(0, '#090b10'); g.addColorStop(0.5, '#11151f'); g.addColorStop(1, '#07080c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 1024);
      const img = ctx.getImageData(0, 0, 1024, 1024); const p = img.data;
      for (let i = 0; i < p.length; i += 4) { const n = (r() - 0.5) * 14; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
      ctx.putImageData(img, 0, 0);
    } else {
      const g = ctx.createLinearGradient(0, 0, 1024, 1024);
      g.addColorStop(0, '#150804'); g.addColorStop(0.3, '#260e06'); g.addColorStop(0.6, '#1a0904'); g.addColorStop(1, '#0e0502');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(217,119,6,' + (0.02 + r() * 0.05) + ')'; ctx.fillRect(0, i * 17, 1024, 4 + r() * 10); }
    }
    surfaceCache[type] = cv;
    return cv;
  }

  const paperPhotos = {
    curl: 'paper-corner.webp', bow: 'paper-bow.webp', scroll: 'paper-scroll.webp',
    pin: 'paper-clip.webp', wave: 'paper-wave.webp', letter: 'paper-stationery.webp', holes:'paper-holes.webp', folds:'paper-folds.webp', newspaper:'../newspaper-clippings/folded-edition.webp'
  };
  const paperAssets = new Map();
  function loadPaper(style) {
    const file = paperPhotos[style];
    if (!file) return null;
    if (!paperAssets.has(file)) {
      const img = new Image();
      img.src = '/assets/editorial-motion/' + file + '?v=3';
      paperAssets.set(file, img);
    }
    return paperAssets.get(file);
  }
  function floatingMotion(style, index) {
    return ({curl:'hover', bow:'hover', scroll:'descend', pin:'hover', wave:'tumble', letter:'descend'})[style]
      || ['hover','tumble','descend'][index%3];
  }
  function sheetMotion(mode, t) {
    if (mode === 'still') return [0,0,0];
    if (mode === 'tumble') return [Math.sin(t*1.7),Math.cos(t*1.4),Math.sin(t*1.9)];
    if (mode === 'descend') return [Math.sin(t),1-2*clamp01(t*.34),Math.sin(t*1.2)*.35];
    return [Math.sin(t*.8)*.5,Math.cos(t*1.2)*.65,Math.sin(t)*.4];
  }
  const backgrounds = {
    'Archive desk':'/assets/cinematic-motion/desk.webp',
    'Research room':'/assets/letterbox/documentary-research-room.webp',
    'Library':'/assets/editorial-motion/testimony-library.webp',
    'Night street':'/assets/editorial-motion/rain-street.webp',
    'Mountain dusk':'/assets/cinematic-motion/film-landscape.webp'
  };
  function envSig(d) {
    return [d.paperDisplay,d.environment, d.bokeh, d.dust, d.godRays, d.godRayIntensity, d.backdropImage, d.backdropPreset, d.backdropOpacity, d.dustOpacity, d.dustSize, d.dustColor, d.floatingPaper, d.floatingOpacity, d.floatingBlur].join('|');
  }

  function disposeObject(o) {
    o.traverse(function (n) {
      if (n.geometry) n.geometry.dispose();
      if (n.material) { if (n.material.map && n.material.map !== glowTex) n.material.map.dispose(); n.material.dispose(); }
    });
  }

  const CLASSIC_STUDIO = 'classic_video_studio';
  let classicStudioTexture, sceneBackdropTexture;
  let classicStudioFrame = -1;
  function disposeClassicStudio() {
    sceneBackdropTexture?.dispose();
    sceneBackdropTexture = null;
    classicStudioTexture?.dispose();
    classicStudioTexture = null;
    classicStudioFrame = -1;
  }

  function updateClassicStudio(t, d) {
    if (!classicStudioTexture || classicStudioFrame === Math.floor(t * 24)) return;
    classicStudioFrame = Math.floor(t * 24);
    const canvas = classicStudioTexture.image;
    drawDocumentEnvironment(canvas.getContext('2d'), canvas.width, canvas.height, d, t);
    classicStudioTexture.needsUpdate = true;
  }

  let envToken = 0;
  function buildEnvironment(d) {
    disposeClassicStudio();
    if (envGroup) { tsScene.remove(envGroup); disposeObject(envGroup); }
    envGroup = new THREE.Group(); dustPoints = null; floorMesh = null;
    tsScene.add(envGroup);
    const token = ++envToken;
    tsScene.background = d.paperDisplay==='scene' ? new THREE.Color('#05070b') : null;
    tsRenderer.domElement.style.background = d.paperDisplay==='black' ? '#000' : '';
    if (d.paperDisplay!=='scene') return;
    if (d.environment === CLASSIC_STUDIO) {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      classicStudioTexture = new THREE.CanvasTexture(canvas);
      setSRGB(classicStudioTexture);
      tsScene.background = classicStudioTexture;
      updateClassicStudio(isManualScrub ? manualT : animClock, d);
      return;
    }
    const r = rng32(2024);

    if (d.bokeh !== false) {
      const cols = ['#f59e0b', '#fb923c', '#38bdf8', '#a78bfa', '#fde68a'];
      for (let i = 0; i < 34; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: getGlowTexture(), color: new THREE.Color(cols[Math.floor(r() * cols.length)]),
          transparent: true, opacity: 0.08 + r() * 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
        }));
        const z = -150 - r() * 520;
        sp.position.set((r() - 0.5) * 1100, -120 + r() * 420, z);
        const s = 30 + r() * 110; sp.scale.set(s, s, 1);
        envGroup.add(sp);
      }
    }

    if (d.environment && d.environment !== 'void_studio') {
      const tex = new THREE.CanvasTexture(surfaceCanvas(d.environment === 'noir_slate' ? 'noir_slate' : d.environment));
      setSRGB(tex); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 2.4);
      floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(3500, 2500), new THREE.MeshStandardMaterial({ map: tex, roughness: d.environment === 'leather' ? 0.72 : 0.6, metalness: 0.05 }));
      floorMesh.rotation.x = -Math.PI / 2; floorMesh.position.y = -120; floorMesh.receiveShadow = true;
      envGroup.add(floorMesh);
    }

    const backdrop = d.backdropImage || backgrounds[d.backdropPreset];
    if (backdrop) {
      const img = new Image();
      img.onload = function () {
        if (token !== envToken || !envGroup) return;
        const canvas = document.createElement('canvas');
        canvas.width = 1280; canvas.height = 720;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#05070b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
        ctx.globalAlpha = d.backdropOpacity;
        ctx.drawImage(img, (canvas.width-img.width*scale)/2, (canvas.height-img.height*scale)/2, img.width*scale, img.height*scale);
        sceneBackdropTexture = new THREE.CanvasTexture(canvas);
        setSRGB(sceneBackdropTexture);
        tsScene.background = sceneBackdropTexture;
      };
      img.src = backdrop;
    }

    const paper = loadPaper(d.floatingPaper);
    const insertSheets = () => {
      if (token !== envToken || !paper?.naturalWidth) return;
      const softened = document.createElement('canvas');
      softened.width = paper.naturalWidth; softened.height = paper.naturalHeight;
      const ctx = softened.getContext('2d');
      ctx.filter = `blur(${d.floatingBlur}px)`;
      ctx.drawImage(paper,0,0);
      const tex = new THREE.CanvasTexture(softened); setSRGB(tex);
      for (let i=0; i<8; i++) {
        const sheet = new THREE.Sprite(new THREE.SpriteMaterial({
          map:tex, transparent:true, depthWrite:false, opacity:d.floatingOpacity/(1+i*.17+d.floatingBlur*.095)
        }));
        const size = 33+i*6;
        sheet.scale.set(size*paper.naturalWidth/paper.naturalHeight,size,1);
        sheet.userData.floatingSheet = i+1;
        envGroup.add(sheet);
      }
    };
    if (paper?.complete) insertSheets();
    else paper?.addEventListener('load', insertSheets, {once:true});

    if (d.dust !== false) {
      const N = 300, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { pos[i * 3] = (r() - 0.5) * 520; pos[i * 3 + 1] = (r() - 0.5) * 360; pos[i * 3 + 2] = (r() - 0.5) * 420; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      dustPoints = new THREE.Points(g, new THREE.PointsMaterial({ map: getGlowTexture(), size:d.dustSize, transparent:true, opacity:d.dustOpacity, color:new THREE.Color(d.dustColor), blending: THREE.AdditiveBlending, depthWrite: false }));
      dustPoints.position.set(10, 20, 0);
      envGroup.add(dustPoints);
    }


  }

  const stockMotion = {curl:'hover',bow:'bow',scroll:'unroll',pin:'hinge',wave:'ripple',letter:'descend',holes:'hinge',folds:'ripple',newspaper:'bow'};
  function paperPose(d, t) {
    const mode = d.paperMotion==='auto' ? stockMotion[d.foregroundPaper] || 'uncurl' : d.paperMotion;
    const clock = Math.max(0,t-d.paperMotionDelay*d.duration)*d.paperMotionSpeed;
    const progress = clamp01(clock / Math.max(.1,d.paperMotionDuration*d.duration));
    return {mode, clock, remaining:1-progress*progress*(3-2*progress), strength:d.paperMotionStrength};
  }

  function deformPaper(geometry, d, pose) {
    const pos = geometry.attributes.position, uv = geometry.attributes.uv;
    const isPhotoCurl = d.foregroundPaper === 'curl';
    for (let i=0; i<pos.count; i++) {
      const u=uv.getX(i), v=uv.getY(i);
      const corner = Math.max(0,u+(1-v)-1.37)/.63;
      let y=(v-.5)*PAPER_H;
      let z=(pose.mode==='static' || isPhotoCurl) ? 0 : d.paperCurl*corner*corner*14;
      if (pose.mode==='uncurl' && !isPhotoCurl) z=corner*corner*(4+58*pose.remaining*pose.strength)*d.paperCurl;
      if (pose.mode==='unroll') {
        const bend=(1-v)*pose.remaining*1.95*pose.strength;
        y+=PAPER_H*.24*(bend-Math.sin(bend));
        z+=(1-Math.cos(bend))*39;
      }
      if (pose.mode==='bow') z+=Math.sin(Math.PI*u)*Math.sin(Math.PI*v)*(8+9*Math.sin(pose.clock*2))*pose.strength;
      if (pose.mode==='ripple') z+=Math.sin(v*8+u*2-pose.clock*5)*Math.sin(Math.PI*u)*12*pose.strength;
      if (pose.mode==='hinge') z+=(1-v)**2*Math.sin(pose.clock*3+u*1.6)*12*pose.strength;
      pos.setY(i,y); pos.setZ(i,z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  function applyGroupRotation(d) {
    if (!tsGroup) return;
    tsGroup.rotation.x = THREE.MathUtils.degToRad(d.cameraPitch);
    tsGroup.rotation.y = THREE.MathUtils.degToRad(d.cameraYaw);
    tsGroup.rotation.z = THREE.MathUtils.degToRad(d.cameraRoll);
  }

  function buildTermSheetAssembly(d) {
    if (tsGroup) { tsScene.remove(tsGroup); disposeObject(tsGroup); }
    tsGroup = new THREE.Group();
    const cv = renderFrame(d, d.duration * 0.0);
    paperTex = new THREE.CanvasTexture(cv);
    paperTex.anisotropy = 8; setSRGB(paperTex);
    const geo = new THREE.PlaneGeometry(PAPER_W,PAPER_H,44,54);
    deformPaper(geo,d,paperPose(d,0));
    paperFront = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.85, metalness: 0.0, transparent:true, alphaTest: d.paperDisplay === 'scene' ? 0.02 : 0.01, side: d.foregroundPaper==='off'?THREE.FrontSide:THREE.DoubleSide }));
    paperFront.rotation.x = -Math.PI / 2; paperFront.castShadow = true; paperFront.receiveShadow = true;
    paperBack = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe9e2cf, roughness: 0.9, side: THREE.BackSide }));
    paperBack.rotation.x = -Math.PI / 2; paperBack.castShadow = true;
    paperBack.visible = d.foregroundPaper==='off';
    tsGroup.add(paperFront); tsGroup.add(paperBack);
    tsGroup.position.set(16, 8, -5);
    applyGroupRotation(d);
    tsScene.add(tsGroup);
    lastFrameSig = '';
  }

  function applyLights(d) {
    if (spotLight) { spotLight.color = new THREE.Color(d.lightWarmth || '#fff3db'); spotLight.intensity = d.lightIntensity; }
  }
  function applyVignette(d) {
    const v = document.getElementById('ts-vignette');
    if (v) {
      v.hidden = d.paperDisplay !== 'scene';
      const rays = d.godRays !== false && d.environment !== CLASSIC_STUDIO
        ? `, radial-gradient(ellipse at 30% 0%, rgba(255,226,176,${d.godRayIntensity * .18}), transparent 65%)` : '';
      v.style.background = `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${d.vignette}) 100%)${rays}`;
    }
  }

  /** Diff-based live update: used by inspector edits and by the customizer step callback. */
  function syncLive(raw) {
    const d = normalizeConfig(raw);
    const sig = cfgSig(d);
    if (sig === liveSig) return d;
    const prev = liveData;
    liveSig = sig; liveData = d;
    if (tsScene) {
      if (!prev || envSig(prev) !== envSig(d)) buildEnvironment(d);
      if (!prev || prev.paperCurl !== d.paperCurl || prev.foregroundPaper !== d.foregroundPaper || prev.paperDisplay !== d.paperDisplay) buildTermSheetAssembly(d);
      applyGroupRotation(d); applyLights(d); applyVignette(d);
      if (prev && (prev.cameraDistance !== d.cameraDistance || prev.autoPan !== d.autoPan)) userOrbited = false;
    }
    return d;
  }

  function cleanupScene() {
    if (tsAnimFrame) { cancelAnimationFrame(tsAnimFrame); tsAnimFrame = null; }
    if (videoAnimFrame) { cancelAnimationFrame(videoAnimFrame); videoAnimFrame = null; }
    if (tsResizeObs) { tsResizeObs.disconnect(); tsResizeObs = null; }
    disposeClassicStudio();
    if (tsControls) { tsControls.dispose(); tsControls = null; }
    if (tsRenderer) {
      if (tsRenderer.domElement && tsRenderer.domElement.parentElement) tsRenderer.domElement.parentElement.removeChild(tsRenderer.domElement);
      tsRenderer.dispose(); tsRenderer = null;
    }
    tsScene = null; tsCamera = null; tsGroup = null; paperFront = null; paperBack = null; envGroup = null; dustPoints = null; floorMesh = null; paperTex = null;
    spotLight = null; ambientLight = null; rimLight = null; lastFrameSig = '';
  }
  window.cleanupDealTermSheet3DScene = cleanupScene;
  window.tplRefreshDealTermSheet = syncLive;

  window.initDealTermSheet3DScene = function (container, data) {
    if (!container) return;
    cleanupScene();
    liveSig = ''; liveData = null; userOrbited = false;
    const d = normalizeConfig(data);
    liveSig = cfgSig(d); liveData = d;
    const w = container.clientWidth || 960, h = container.clientHeight || 540;

    tsScene = new THREE.Scene();
    tsScene.background = new THREE.Color('#05070b');
    tsScene.fog = new THREE.FogExp2(0x05070b, 0.0009);

    tsCamera = new THREE.PerspectiveCamera(31, w / h, 5, 4000);
    tsRenderer = new THREE.WebGLRenderer({ antialias:true,alpha:true,powerPreference:'high-performance' });
    tsRenderer.setSize(w, h);
    tsRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    tsRenderer.shadowMap.enabled = true; tsRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.sRGBEncoding) tsRenderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.ACESFilmicToneMapping) { tsRenderer.toneMapping = THREE.ACESFilmicToneMapping; tsRenderer.toneMappingExposure = 1.0; }
    container.innerHTML = '';
    container.appendChild(tsRenderer.domElement);

    if (typeof THREE.OrbitControls !== 'undefined') {
      tsControls = new THREE.OrbitControls(tsCamera, tsRenderer.domElement);
      tsControls.enabled=false;
      tsControls.enablePan = false;
      tsControls.enableZoom = false;
      tsControls.enableDamping = true; tsControls.dampingFactor = 0.08;
      tsControls.minDistance = 60; tsControls.maxDistance = 900;
      tsControls.target.set(18, 12, 5);
      tsControls.addEventListener('start', function () { userOrbited = true; });
    }

    ambientLight = new THREE.AmbientLight(0x2d241c, 0.9); tsScene.add(ambientLight);
    spotLight = new THREE.SpotLight(new THREE.Color(d.lightWarmth), d.lightIntensity);
    spotLight.position.set(60, 320, 180); spotLight.target.position.set(15, 0, 0);
    spotLight.angle = 0.8; spotLight.penumbra = 0.75; spotLight.decay = 1.2; spotLight.distance = 1100;
    spotLight.castShadow = true; spotLight.shadow.mapSize.set(2048, 2048); spotLight.shadow.bias = -0.0004;
    tsScene.add(spotLight); tsScene.add(spotLight.target);
    rimLight = new THREE.DirectionalLight(0x93c5fd, 0.4); rimLight.position.set(-180, 80, -120); tsScene.add(rimLight);

    buildEnvironment(d);
    buildTermSheetAssembly(d);
    applyVignette(d);
    updateAnimationStep(0, d);

    if (window.ResizeObserver) {
      tsResizeObs = new ResizeObserver(function () {
        const cw = container.clientWidth, ch = container.clientHeight;
        if (cw && ch && tsRenderer && tsCamera) { tsRenderer.setSize(cw, ch); tsCamera.aspect = cw / ch; tsCamera.updateProjectionMatrix(); }
      });
      tsResizeObs.observe(container);
    }

    lastTimestamp = performance.now();
    function loop(now) {
      tsAnimFrame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - lastTimestamp) / 1000); lastTimestamp = now;
      const dd = liveData || d;
      if (!isManualScrub) animClock = (animClock + dt) % dd.duration;
      const time = isManualScrub ? manualT : animClock;
      updateAnimationStep(time, dd);
      updateClassicStudio(time, dd);
      if (dustPoints) {
        const a = dustPoints.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) {
          let yy = a.getY(i) + dt * dd.dustSpeed * (4 + (i % 5)); if (yy > 180) yy = -180; a.setY(i, yy);
          a.setX(i, a.getX(i) + Math.sin(now * 0.0003 + i) * dt * dd.dustSpeed * 2);
        }
        a.needsUpdate = true;
      }
      if (tsControls) tsControls.update();
      if (tsRenderer && tsScene && tsCamera) tsRenderer.render(tsScene, tsCamera);
    }
    tsAnimFrame = requestAnimationFrame(loop);
  };

  function updateAnimationStep(t, d) {
    if (!paperFront || !paperTex) return;
    const dur = d.duration, ct = Math.max(0, Math.min(dur, t));
    const fsig = liveSig + '|' + Math.round(ct * 30) + '|' + (loadPaper(d.foregroundPaper)?.naturalWidth || 0);
    if (fsig !== lastFrameSig) {
      lastFrameSig = fsig;
      renderFrame(d, ct);
      paperTex.needsUpdate = true;
    }
    if (tsGroup) {
      const pose=paperPose(d,ct);
      deformPaper(paperFront.geometry,d,pose);
      const [x,y,r] = sheetMotion(['hover','tumble','descend'].includes(pose.mode)?pose.mode:'still',pose.clock);
      applyGroupRotation(d);
      tsGroup.rotation.y += r*.24*pose.strength;
      tsGroup.rotation.z += r*.12;
      const offset = depthOffset(d, "document");
      tsGroup.position.set(16 + x*16 + offset.x, 8 + y*14 + offset.y, -5 + offset.z);
    }
    envGroup?.children.forEach(sheet => {
      const i = sheet.userData.floatingSheet;
      if (!i) return;
      const [x,y,r] = sheetMotion(floatingMotion(d.floatingPaper,i),ct+i*.78);
      sheet.position.set((i%2 ? -1 : 1)*(54+i*15)+x*30,28+i*12+y*32,-65-i*29);
      const offset = depthOffset(d, String(i));
      sheet.position.x += offset.x;
      sheet.position.y += offset.y;
      sheet.position.z += offset.z;
      sheet.material.rotation = r*.62+i*.34;
    });
    if (tsCamera && !userOrbited) {
      const p = (d.autoPan && d.paperMotion !== 'static') ? ct / dur : 0, f = d.cameraDistance || 1;
      tsCamera.position.set(14, (155 - 17 * p) * f, (235 - 27 * p) * f);
      tsCamera.lookAt(18, 12 - p * 8, 5 - p * 6);
      const surface=tsRenderer.domElement;
      const w=surface.width,h=surface.height;
      if (w && h && (tsCamera.zoom!==d.viewZoom ||
          tsCamera.view?.offsetX!==-d.viewX*w || tsCamera.view?.offsetY!==-d.viewY*h ||
          tsCamera.view?.fullWidth!==w || tsCamera.view?.fullHeight!==h)) {
        tsCamera.zoom=d.viewZoom;
        tsCamera.setViewOffset(w,h,-d.viewX*w,-d.viewY*h,w,h);
      }
    }
  }

  function depthOffset(data, id) {
    return { x: 0, y: 0, z: 0, ...data.depthOffsets?.[id] };
  }

  (window.RegaarderDepthAdapters ||= {})[TEMPLATE_ID] = function (_id, time) {
    if (!tsGroup || !tsCamera || !tsRenderer?.domElement.isConnected) return null;
    const data = liveData || normalizeConfig(window.tplGetContextualData?.(TEMPLATE_ID));
    const layer = (id, name, object, image, width, height, path) => ({
      id, name, image, width, height, path,
      x: object.position.x, y: object.position.y, z: object.position.z
    });
    const offset = depthOffset(data, 'document');
    const docPath = Array.from({ length: 17 }, (_, index) => {
      const pose = paperPose(data, time + (index - 8) * .12);
      const [x, y] = sheetMotion(['hover', 'tumble', 'descend'].includes(pose.mode) ? pose.mode : 'still', pose.clock);
      return [16 + x*16 + offset.x, 8 + y*14 + offset.y, -5 + offset.z];
    });
    const layers = [layer('document', 'Term sheet', tsGroup, paperTex?.image, 22, 58, docPath)];
    for (const sheet of envGroup?.children || []) {
      const i = sheet.userData.floatingSheet;
      if (!i) continue;
      const id = String(i);
      const off = depthOffset(data, id);
      const path = Array.from({ length: 17 }, (_, index) => {
        const [x, y] = sheetMotion(floatingMotion(data.floatingPaper, i), time + i*.78 + (index - 8)*.12);
        return [(i%2 ? -1 : 1)*(54+i*15)+x*30+off.x, 28+i*12+y*32+off.y, -65-i*29+off.z];
      });
      layers.push(layer(id, 'Floating sheet ' + i, sheet, sheet.material.map?.image, 16, 32, path));
    }
    return {
      key: TEMPLATE_ID, unit: 165, layers, camera: tsCamera.position.toArray(),
      move(id, position) {
        const current = layers.find(item => item.id === id);
        const next = depthOffset(data, id);
        for (const axis of ['x', 'y', 'z']) next[axis] += position[axis] - current[axis];
        const depthOffsets = { ...data.depthOffsets, [id]: next };
        window.tplSetContextualData(TEMPLATE_ID, { depthOffsets });
        updateAnimationStep(time, syncLive({ ...data, depthOffsets }));
      }
    };
  };

  // ------------------------------------------------------------------ stages
  function vignetteHtml(d) {
    return '<div id="ts-vignette" style="position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 42%, rgba(0,0,0,' + d.vignette + ') 100%);"></div>';
  }

  function mountPaperScene(stage,data,interactive) {
    if (!stage) return;
    const d = normalizeConfig(Object.assign({},window.tplGetContextualData?.(TEMPLATE_ID),data));
    window.applyModeLayout?.(interactive);
    const existing = stage.querySelector('#term-sheet-3d-viewport');
    if (existing && tsRenderer && existing.contains(tsRenderer.domElement)) {
      existing.dataset.interactive=String(interactive);
      stage.editorialFramingSync?.();
      syncLive(d);
      return;
    }
    stage.innerHTML = '<div id="customizer-stage-inner" style="position:absolute;inset:0;background:#05070b;overflow:hidden">' +
      '<div id="term-sheet-3d-viewport" style="position:absolute;inset:0;z-index:2"></div>' + vignetteHtml(d) + '</div>';
    const vp = stage.querySelector('#term-sheet-3d-viewport');
    vp.dataset.interactive=String(interactive);
    loadThree().then(()=>{
      if (!vp.isConnected) return;
      window.initDealTermSheet3DScene(vp,d);
      if (!tsRenderer) return;
      window.refreshRegaarderDepthView?.();
      const canvas=tsRenderer.domElement;
      window.bindEditorialPreviewFraming?.(canvas, {
        title:'Document', read:()=>liveData,
        onOrbitMode:enabled=>{
          if (tsControls) tsControls.enabled = enabled && vp.dataset.interactive === 'true';
        },
        change:patch=>{userOrbited=false;window.tplSetContextualData?.(TEMPLATE_ID,patch);syncLive({...liveData,...patch});}
      });
      let start;
      canvas.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];},true);
      canvas.addEventListener('pointerup',e=>{
        if (vp.dataset.interactive!=='true' || !start || Math.hypot(e.clientX-start[0],e.clientY-start[1])>5) return;
        const rect=canvas.getBoundingClientRect();
        tsScene.updateMatrixWorld(true);
        const ray=new THREE.Raycaster();
        ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),tsCamera);
        const hit=ray.intersectObject(paperFront)[0];
        if (!hit?.uv) {
          revealDocumentControl('ts-backdrop-preset');
          return;
        }
        const x=hit.uv.x*W,y=(1-hit.uv.y)*H;
        const word=buildBase(liveData).words.find(w=>w.key&&x>=w.x-5&&x<=w.x+w.w+5&&y>=w.y-w.size&&y<=w.y+7);
        if (word) editTitleOnStage(vp.parentElement,word.key,e);
        else if (y>H*(liveData.sigY-.10) && y<H*(liveData.sigY+.03)) revealDocumentControl('ts-sig-dir');
        else revealDocumentControl('ts-foreground-paper');
      });
    }).catch(()=>{
      if (vp.isConnected) mountFlatPaperFallback(stage,d);
    });
  }
  window.tplMountDealTermSheet3DStage=(stage,data)=>mountPaperScene(stage,data,true);
  window.tplMountDealTermSheetVideoStage=(stage,data)=>mountPaperScene(stage,data,false);

  function revealDocumentControl(id) {
    const content=document.querySelector('.rg-inspector-tab[data-tab="content"]');
    if (content?.getAttribute('aria-selected')==='false') content.click();
    const control=document.getElementById(id);
    if (!control) return;
    for (let parent=control.parentElement;parent;parent=parent.parentElement) {
      if (parent.tagName==='DETAILS') parent.open=true;
    }
    control.focus();
  }

  function drawVoidBackdrop(ctx, cw, ch, d) {
    const g = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 20, cw * 0.5, ch * 0.5, cw * 0.75);
    g.addColorStop(0, '#1b1a22'); g.addColorStop(1, '#05070b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (d.bokeh !== false) {
      const r = rng32(2024), cols = ['#f59e0b', '#fb923c', '#38bdf8', '#a78bfa', '#fde68a'];
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 30; i++) {
        const x = r() * cw, y = r() * ch, rad = 10 + r() * 60;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, rad);
        gg.addColorStop(0, hexRgba(cols[Math.floor(r() * 5)], 0.22)); gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      ctx.restore();
    }
  }

  let backdropAsset;
  function loadBackdrop(url) {
    if (backdropAsset?.getAttribute('src') !== url) {
      backdropAsset = new Image();
      backdropAsset.src = url;
    }
    return backdropAsset;
  }

  function drawDocumentEnvironment(ctx, cw, ch, d, t) {
    if (d.environment && d.environment !== 'void_studio' && d.environment !== CLASSIC_STUDIO) {
      ctx.drawImage(surfaceCanvas(d.environment), 0, 0, cw, ch);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, cw, ch);
    } else drawVoidBackdrop(ctx, cw, ch, d);
    const bgUrl=d.backdropImage || backgrounds[d.backdropPreset];
    const background = bgUrl ? loadBackdrop(bgUrl) : null;
    if (background?.naturalWidth) {
      const fit = Math.max(cw/background.width,ch/background.height);
      ctx.save(); ctx.globalAlpha = d.backdropOpacity;
      ctx.drawImage(background,(cw-background.width*fit)/2,(ch-background.height*fit)/2,background.width*fit,background.height*fit);
      ctx.restore();
    }
    if (d.dust && d.dustOpacity) {
      const random = rng32(842);
      ctx.save(); ctx.fillStyle = d.dustColor;
      for (let i=0; i<75; i++) {
        const x = random(), y = random(), depth = random();
        ctx.globalAlpha = d.dustOpacity * depth;
        ctx.beginPath();
        ctx.arc(cw*(x+Math.sin(t*.7+i)*.012),ch*((y+t*d.dustSpeed*(.014+depth*.022))%1),d.dustSize*(.15+depth*.45),0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingSheets(ctx, cw, ch, d, t, indices) {
    const sheet = loadPaper(d.floatingPaper);
    if (sheet?.naturalWidth) {
      for (const i of indices) {
        const [x,y,r] = sheetMotion(floatingMotion(d.floatingPaper,i),t+i*.61);
        const size = ch*(.11+i*.019);
        ctx.save();
        const off = depthOffset(d, String(i + 1));
        ctx.translate(cw*(.1+.115*i+x*.08+off.x/400),ch*(.3+(i*.23%1)*.54+y*.11-off.y/240));
        ctx.rotate(r*.65+i*.24);
        ctx.globalAlpha = d.floatingOpacity/(1+i*.14);
        ctx.filter = `blur(${d.floatingBlur*(.25+i*.11)}px)`;
        ctx.drawImage(sheet,-size/2,-size/2,size,size*sheet.height/sheet.width);
        ctx.restore();
      }
    }
  }

  function renderDirect2D(ctx, raw, t, cw, ch) {
    if (!ctx) return;
    const d = normalizeConfig(raw);
    if (d.paperDisplay === 'scene') drawDocumentEnvironment(ctx, cw, ch, d, t);
    const offset = depthOffset(d, 'document');
    const docZ = -5 + offset.z;
    const floatingZ = i => -65 - (i + 1)*29 + depthOffset(d, String(i + 1)).z;
    const floating = d.paperDisplay === 'scene'
      ? Array.from({ length: 8 }, (_, i) => i).sort((a, b) => floatingZ(a) - floatingZ(b))
      : [];
    drawFloatingSheets(ctx, cw, ch, d, t, floating.filter(i => floatingZ(i) <= docZ));
    const cv = renderFrame(d, Math.max(0, Math.min(d.duration, t)));
    ctx.save();
    const pose = paperPose(d,t);
    const [dx,dy,rotation] = sheetMotion(['hover','tumble','descend'].includes(pose.mode)?pose.mode:'still',pose.clock);
    ctx.translate(cw*(.5+dx*.07+d.viewX+offset.x/400),ch*(.5+dy*.09+d.viewY-offset.y/240));
    ctx.scale(d.viewZoom,d.viewZoom);
    ctx.rotate(rotation*.25);
    ctx.rotate(d.cameraRoll * 0.6 * Math.PI / 180);
    ctx.transform(1, -0.05, Math.max(-0.35, Math.min(0.35, -d.cameraYaw / 70)), 0.9, 0, 0);
    ctx.shadowColor = d.paperDisplay==='scene'?'rgba(0,0,0,.75)':'transparent'; ctx.shadowBlur = 36; ctx.shadowOffsetX = 14; ctx.shadowOffsetY = 26;
    const dh = ch * 0.92 * (d.cameraDistance ? 1 / Math.max(0.6, d.cameraDistance) : 1), dw = dh * 8.5 / 11;
    if (['uncurl','unroll','bow','hinge','ripple'].includes(pose.mode)) {
      const strips=90;
      for(let i=0;i<strips;i++) {
        const v=i/strips;
        const wave = pose.mode==='ripple' ? Math.sin(v*8-pose.clock*5)*v :
          pose.mode==='hinge' ? Math.sin(pose.clock*3)*v*v :
          pose.mode==='bow' ? Math.sin(Math.PI*v)*Math.sin(pose.clock*2) :
          v**3*pose.remaining;
        const shift = wave*dw*.17*pose.strength;
        ctx.drawImage(cv,0,v*cv.height,cv.width,cv.height/strips,-dw/2+shift,-dh/2+v*dh,dw-Math.abs(shift)*.35,dh/strips+.4);
      }
    } else ctx.drawImage(cv, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    drawFloatingSheets(ctx, cw, ch, d, t, floating.filter(i => floatingZ(i) > docZ));
    if (d.paperDisplay!=='scene') return;
    const v = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.3, cw / 2, ch / 2, cw * 0.7);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,' + d.vignette + ')');
    ctx.fillStyle = v; ctx.fillRect(0, 0, cw, ch);
  }

  window.renderPaperDocumentOverlay = (ctx,data,time,w,h) => renderDirect2D(ctx,{...data,paperDisplay:'overlay'},time,w,h);

  function editTitleOnStage(stage,key='title',event) {
    if (!stage || stage.querySelector('.ts-inline-title')) return;
    const termIndex=key.startsWith('term:')?Number(key.split(':')[1]):-1;
    const input = document.createElement(key==='bodyText'?'textarea':'input');
    input.className = 'ts-inline-title';
    const data=liveData || normalizeConfig();
    input.value = termIndex>=0 ? data.dealTerms[termIndex]?.value || '' : data[key] || '';
    input.setAttribute('aria-label',termIndex>=0?'Deal term value':'Document text');
    input.style.cssText = 'position:absolute;z-index:45;left:25%;top:30%;width:50%;box-sizing:border-box;padding:8px;background:#171722;color:#fff;border:1px solid #a78bfa;border-radius:6px';
    if (event) {
      const rect=stage.getBoundingClientRect();
      input.style.left=Math.max(5,Math.min(45,(event.clientX-rect.left)/rect.width*100-20))+'%';
      input.style.top=Math.max(5,Math.min(75,(event.clientY-rect.top)/rect.height*100))+'%';
    }
    const finish = save => {
      if (!input.isConnected) return;
      const value = input.value;
      input.remove();
      if (!save) return;
      const patch = termIndex>=0
        ? {dealTerms:liveData.dealTerms.map((term,index)=>index===termIndex?{...term,value}:term)}
        : {[key]:value};
      window.tplSetContextualData?.(TEMPLATE_ID,patch);
      syncLive({...liveData,...patch});
      window.tplRenderContextualInspector?.(TEMPLATE_ID);
    };
    input.addEventListener('blur',()=>finish(true));
    input.addEventListener('keydown',event=>{
      if (event.key==='Enter' || event.key==='Escape') {
        event.stopPropagation();
        finish(event.key==='Enter');
      }
    });
    stage.append(input);
    input.focus(); input.select();
  }

  function mountFlatPaperFallback(stage, data) {
    if (!stage) return;
    const d0 = normalizeConfig(Object.assign({}, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : null), data || {}));
    cleanupScene();
    liveData = d0; liveSig = cfgSig(d0);
    if (typeof window.applyModeLayout === 'function') window.applyModeLayout(false);
    stage.innerHTML =
      '<div id="term-sheet-video-stage" style="position:absolute;inset:0;background:#05070b;overflow:hidden;display:flex;align-items:center;justify-content:center;">' +
      '<canvas id="term-sheet-video-canvas" width="1280" height="720" style="width:100%;height:100%;object-fit:cover;"></canvas></div>';
    const cv = stage.querySelector('#term-sheet-video-canvas');
    if (!cv) return;
    cv.addEventListener('dblclick', () => editTitleOnStage(cv.parentElement));
    window.bindEditorialPreviewFraming?.(cv,{
      title:'Document',read:()=>liveData,
      change:patch=>{window.tplSetContextualData?.(TEMPLATE_ID,patch);syncLive({...liveData,...patch});}
    });
    const ctx = cv.getContext('2d');
    videoClock = 0; videoLast = performance.now();
    function vLoop(now) {
      videoAnimFrame = requestAnimationFrame(vLoop);
      const dt = Math.min(0.1, (now - videoLast) / 1000); videoLast = now;
      const dd = liveData || d0;
      cv.style.background=dd.paperDisplay==='black'?'#000':'';
      ctx.clearRect(0,0,cv.width,cv.height);
      videoClock = isManualScrub ? manualT : (videoClock + dt) % dd.duration;
      renderDirect2D(ctx, dd, videoClock, cv.width, cv.height);
    }
    videoAnimFrame = requestAnimationFrame(vLoop);
  };

  window.stepDealTermSheetAnimation = function (container, tplId, t, data) {
    if (!container) return;
    manualT = t; isManualScrub = true;
    const d = syncLive(data);
    const vp = container.querySelector('#term-sheet-3d-viewport');
    if (vp) {
      if (!tsRenderer) return;
      updateAnimationStep(t, d);
    }
    const vc = container.querySelector('#term-sheet-video-canvas');
    if (vc) renderDirect2D(vc.getContext('2d'), d, t, vc.width, vc.height);
  };

  window.renderDealTermSheetCanvas = function (ctx, clip, t, cw, ch) {
    if (!ctx) return;
    const d = normalizeConfig(clip && clip.fxScene && clip.fxScene.entry && clip.fxScene.entry.contextualData);
    if (tsRenderer && tsRenderer.domElement && tsScene && tsCamera) {
      updateAnimationStep(t, d);
      tsRenderer.render(tsScene, tsCamera);
      ctx.drawImage(tsRenderer.domElement, 0, 0, cw, ch);
      return;
    }
    renderDirect2D(ctx, d, t, cw, ch);
  };

  window.tplSetDealTermSheetAngles = function (pitch, yaw) {
    if (!tsGroup) return;
    if (pitch !== undefined) tsGroup.rotation.x = THREE.MathUtils.degToRad(pitch);
    if (yaw !== undefined) tsGroup.rotation.y = THREE.MathUtils.degToRad(yaw);
  };

  // ------------------------------------------------------------------ inspector
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function downscaleImage(file, maxW, mime, quality, knockOutWhite, cb) {
    const fr = new FileReader();
    fr.onload = function () {
      const img = new Image();
      img.onload = function () {
        const sc = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
        if (knockOutWhite) {
          const id = x.getImageData(0, 0, c.width, c.height), p = id.data;
          for (let i = 0; i < p.length; i += 4) {
            const lum = (p[i] + p[i + 1] + p[i + 2]) / 3;
            if (lum > 235) p[i + 3] = 0; else if (lum > 185) p[i + 3] = Math.round((235 - lum) / 50 * p[i + 3]);
          }
          x.putImageData(id, 0, 0);
        }
        cb(c.toDataURL(mime, quality));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function ensureUnifiedInspectorStyles() {
    const old = document.getElementById('ts-unified-inspector-styles');
    if (old) old.remove();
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
      #ts-paper-motion-preview {
        display: flex !important; flex-direction: column !important;
        border: 1px solid #36333F !important; border-radius: 10px !important;
        overflow: hidden !important; background: #111116 !important; padding: 0 !important;
      }
      #ts-paper-motion-preview .rm-preset-frame {
        width: 100% !important; height: 148px !important; display: block !important; border-radius: 0 !important;
      }
      #ts-paper-motion-preview .rm-preset-play {
        width: 100% !important; height: 34px !important; margin: 0 !important;
        padding: 0 12px !important; border: none !important;
        border-top: 1px solid rgba(255,255,255,0.06) !important;
        border-radius: 0 !important; background: rgba(17,17,22,0.95) !important;
        color: #EDEBF2 !important; font-size: 12px !important; font-weight: 500 !important;
        display: flex !important; align-items: center !important; justify-content: space-between !important;
        cursor: pointer !important;
      }
      #ts-paper-motion-preview .rm-preset-play:hover { background: #1C1B23 !important; }
    `;
    document.head.appendChild(st);
  }

  window.tplBuildDealTermSheetInspector = function (container, rawData, tplId) {
    if (!container) return;
    ensureUnifiedInspectorStyles();
    const d = normalizeConfig(rawData);
    const is3D = d.is3DMode !== false;
    const P = PRESETS[d.docType];
    const IN = 'background:#1C1B23;border:1px solid #36333F;color:#EDEBF2;border-radius:8px;padding:8px 10px;font-size:12px;outline:none;width:100%;box-sizing:border-box;';
    const LB = 'font-size:12px;color:#AEABB8;font-weight:500;';
    const BTN = 'height:34px;padding:0 12px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;';
    const CHEV_16 = '<svg class="ts-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    const RESET_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

    const sec = function (title, _colorOrIcon, inner, open) {
      const iconSvg = (typeof _colorOrIcon === 'string' && _colorOrIcon.trim().startsWith('<')) ? _colorOrIcon : '';
      return '<details ' + (open === false ? '' : 'open') + ' style="background:#111116;border:none;border-top:1px solid rgba(255,255,255,0.06);padding:16px;">' +
        '<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;color:#EDEBF2;">' +
        '<span style="display:flex;align-items:center;gap:8px;">' + iconSvg + '<span>' + title + '</span></span>' + CHEV_16 + '</summary>' +
        '<div style="display:flex;flex-direction:column;gap:14px;margin-top:16px;">' + inner + '</div></details>';
    };
    const field = function (id, label, val) { return '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">' + label + '</span><input type="text" id="' + id + '" value="' + esc(val) + '" style="' + IN + '"/></div>'; };
    const area = function (id, label, val, rows) { return '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">' + label + '</span><textarea id="' + id + '" rows="' + rows + '" style="' + IN + 'font-family:monospace;resize:vertical;">' + esc(val) + '</textarea></div>'; };
    const range = function (id, label, min, max, step, val, unit) {
      const pct = Math.max(0, Math.min(100, ((Number(val) - min) / Math.max(1e-6, max - min)) * 100));
      const disp = (step < 1 ? Number(val).toFixed(2) : val) + (unit || '');
      return '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<span style="' + LB + '">' + label + '</span>' +
        '<input type="text" id="' + id + '-v" class="ts-uni-num" data-min="' + min + '" data-max="' + max + '" data-unit="' + (unit || '') + '" value="' + disp + '" />' +
        '</div>' +
        '<input type="range" class="ts-uni-slider" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" style="--ts-pct:' + pct.toFixed(1) + '%;"/></div>';
    };
    const chk = function (id, label, on) {
      return '<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;font-weight:500;color:#EDEBF2;cursor:pointer;padding:2px 0;">' +
        '<span style="color:#AEABB8;">' + label + '</span>' +
        '<input type="checkbox" class="ts-uni-switch" id="' + id + '" ' + (on ? 'checked' : '') + ' /></label>';
    };
    const sel = function (id, label, opts, cur) {
      if (window.RgInspectorUI && window.RgInspectorUI.sel) return window.RgInspectorUI.sel(id, label, opts, cur);
      return '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">' + label + '</span>' +
        '<div style="position:relative;display:flex;align-items:center;">' +
        '<select id="' + id + '" style="' + IN + 'height:38px;padding-right:32px;appearance:none;-webkit-appearance:none;cursor:pointer;">' +
        opts.map(function (o) { return '<option value="' + o[0] + '" ' + (String(o[0]) === String(cur) ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') +
        '</select><span style="position:absolute;right:11px;display:inline-flex;align-items:center;pointer-events:none;color:#AEABB8;">' + CHEV + '</span></div></div>';
    };
    const color = function (id, label, val) { return '<div style="display:flex;align-items:center;justify-content:space-between;"><span style="' + LB + '">' + label + '</span><input type="color" id="' + id + '" value="' + val + '" style="width:28px;height:22px;border:1px solid #36333F;border-radius:4px;background:#1C1B23;cursor:pointer;"/></div>'; };

    // ---- camera (visual presets + orientation + paper geometry)
    const AXES = '<line x1="6" y1="43" x2="58" y2="43" stroke="rgba(255,255,255,0.08)" stroke-width="1"/><line x1="32" y1="4" x2="32" y2="47" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>';
    const camPresets = [
      ['Cinematic', 29, -13, 4, AXES + '<polygon points="15,10 49,14 54,42 10,38" fill="currentColor" fill-opacity="0.55" stroke="currentColor" stroke-width="1.6"/><line x1="20" y1="20" x2="42" y2="22" stroke="#E1CEFF" stroke-opacity="0.65" stroke-width="1.2"/><line x1="20" y1="27" x2="36" y2="29" stroke="#E1CEFF" stroke-opacity="0.5" stroke-width="1.2"/>'],
      ['Face camera', 58, 0, 0, AXES + '<rect x="17" y="9" width="30" height="34" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><line x1="23" y1="19" x2="41" y2="19" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2"/><line x1="23" y1="26" x2="36" y2="26" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>'],
      ['Flat lay', 0, 0, 0, AXES + '<rect x="11" y="14" width="42" height="24" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><line x1="18" y1="22" x2="46" y2="22" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2"/><line x1="18" y1="28" x2="38" y2="28" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>'],
      ['Dramatic low', 72, 28, -8, AXES + '<polygon points="20,14 44,14 54,40 10,40" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><line x1="23" y1="23" x2="41" y2="23" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2"/><line x1="21" y1="29" x2="43" y2="29" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>'],
      ['Dutch tilt', 35, -20, -16, AXES + '<polygon points="22,8 50,18 40,44 12,34" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><line x1="24" y1="18" x2="42" y2="25" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2"/><line x1="21" y1="25" x2="35" y2="30" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>'],
      ['Iso left', 45, -32, 0, AXES + '<polygon points="10,16 36,10 54,35 28,42" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/><line x1="19" y1="22" x2="37" y2="18" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2"/><line x1="23" y1="28" x2="39" y2="24" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>']
    ];
    const CUBE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>';
    const camera = is3D ? '<div class="ts-cam-sec">' + sec('3D Camera & Paper', CUBE_ICON,
      '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">Camera angle</span>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
      camPresets.map(function (p) {
        const active = Math.abs(Number(d.cameraPitch) - p[1]) < 1 && Math.abs(Number(d.cameraYaw) - p[2]) < 1 && Math.abs(Number(d.cameraRoll) - p[3]) < 1;
        return '<button type="button" class="ts-cam-preset" data-p="' + p[1] + '" data-y="' + p[2] + '" data-r="' + p[3] + '" style="padding:10px 6px;border-radius:8px;border:1px solid ' + (active ? '#9863E5' : '#2C2A36') + ';background:' + (active ? '#281C3D' : '#1C1B23') + ';color:' + (active ? '#EDEBF2' : '#AEABB8') + ';cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;">' +
          '<svg width="64" height="52" viewBox="0 0 64 52" fill="none" style="color:' + (active ? '#A779F2' : '#7C788A') + ';">' + p[4] + '</svg>' +
          '<span style="font-size:11px;font-weight:500;">' + p[0] + '</span></button>';
      }).join('') + '</div></div>' +
      '<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:18px;margin-top:6px;display:flex;flex-direction:column;gap:14px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;"><span style="font-size:13px;font-weight:600;color:#EDEBF2;">Camera orientation</span>' +
      '<button type="button" id="ts-reset-cam-orient" title="Reset camera orientation" style="background:none;border:none;color:#AEABB8;cursor:pointer;padding:2px;">' + RESET_ICON + '</button></div>' +
      range('ts-pitch', 'Pitch', -30, 90, 1, d.cameraPitch, '\u00b0') +
      range('ts-yaw', 'Yaw', -75, 75, 1, d.cameraYaw, '\u00b0') +
      range('ts-roll', 'Roll', -35, 35, 1, d.cameraRoll, '\u00b0') +
      range('ts-dist', 'Distance', 0.5, 2, 0.05, d.cameraDistance, '\u00d7') +
      chk('ts-autopan', 'Auto-pan toward signature', d.autoPan !== false) +
      '<button type="button" id="ts-cam-reset" style="' + BTN + 'width:100%;">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/></svg>' +
      '<span>Re-center camera</span></button>' +
      '</div>' +
      '<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:18px;margin-top:6px;display:flex;flex-direction:column;gap:14px;">' +
      '<span style="font-size:13px;font-weight:600;color:#EDEBF2;">Paper geometry</span>' +
      range('ts-curl', 'Corner curl', 0, 1.5, 0.05, d.paperCurl, '') +
      chk('ts-creases', 'Fold creases', d.foldCreases !== false) +
      '</div>') + '</div>' : '';

    // ---- environment
    const ENV_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>';
    const environment = sec('Environment & Depth', ENV_ICON,
      sel('ts-backdrop-preset','Backdrop image',[['Studio','Studio'],...Object.keys(backgrounds).map(name=>[name,name])],d.backdropPreset) +
      '<img id="ts-backdrop-preview" alt="" style="width:100%;max-height:90px;object-fit:cover;border-radius:8px;"' +
      (backgrounds[d.backdropPreset]?' src="'+backgrounds[d.backdropPreset]+'"':' hidden')+'>' +
      sel('ts-env', 'Background', [['void_studio', 'Floating Void Studio (max depth)'], [CLASSIC_STUDIO, 'Classic Video Studio · Colored Bokeh'], ['mahogany', 'Mahogany Floor (far below)'], ['leather', 'Leather Floor (far below)'], ['noir_slate', 'Noir Slate Floor (far below)']], d.environment) +
      chk('ts-bokeh', 'Parallax bokeh lights', d.bokeh !== false) + chk('ts-dust', 'Floating dust motes', d.dust !== false) + chk('ts-godrays', 'Volumetric god rays', d.godRays !== false) +
      sel('ts-float-sheet','Floating documents',[['off','None'],['curl','Corner curl'],['bow','Bowed sheet'],['scroll','Parchment scroll'],['pin','Paperclip'],['wave','Wave'],['letter','Stationery'],['holes','Binder holes'],['folds','Fabric folds']],d.floatingPaper) +
      range('ts-float-opacity','Floating document opacity',0,1,.01,d.floatingOpacity,'') +
      range('ts-float-blur','Floating document softness',0,12,.5,d.floatingBlur,'') +
      range('ts-dust-opacity','Particle opacity',0,1,.01,d.dustOpacity,'') +
      range('ts-dust-size','Particle size',.5,12,.1,d.dustSize,'') +
      range('ts-dust-speed','Particle speed',0,5,.1,d.dustSpeed,'') +
      color('ts-dust-color','Particle color',d.dustColor) +
      range('ts-rays', 'God ray intensity', 0, 1.5, 0.05, d.godRayIntensity, '') + range('ts-light', 'Key light', 0.3, 3, 0.1, d.lightIntensity, '') + color('ts-warmth', 'Key light colour', d.lightWarmth) +
      range('ts-vig', 'Vignette', 0, 0.95, 0.05, d.vignette, '') +
      '<div style="display:flex;gap:6px;align-items:center;"><label style="' + BTN + 'flex:1;">Upload parallax backdrop<input type="file" id="ts-backdrop-file" accept="image/*" style="display:none;"/></label>' +
      (d.backdropImage ? '<button type="button" id="ts-backdrop-clear" style="' + BTN + '">Remove</button>' : '') + '</div>' +
      (d.backdropImage ? range('ts-bd-op', 'Backdrop opacity', 0.1, 1, 0.05, d.backdropOpacity, '') : ''), false);

    // ---- paper & motion + document copy
    const doctypeStyles = [['off','Procedural sheet'],['curl','Corner curl photo'],['bow','Bowed sheet photo'],['scroll','Parchment scroll photo'],['pin','Paperclip photo'],['wave','Wave photo'],['letter','Stationery photo'],['holes','Punched binder paper'],['folds','Fabric fold paper'],['newspaper','Folded newspaper (printed photo)']];
    const motionOpts = [['auto','Match paper style'],['static','Static'],['uncurl','Corner curl to flat'],['unroll','Unroll'],['bow','Bow and relax'],['ripple','Wind ripple'],['hinge','Hinged flutter'],['hover','Hover'],['tumble','Tumble'],['descend','Descend'],['still','Still']];
    const subGroup = function (label, iconSvg, resetId, inner) {
      return '<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:18px;display:flex;flex-direction:column;gap:14px;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;">' +
        '<span style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#EDEBF2;">' + (iconSvg || '') + '<span>' + label + '</span></span>' +
        (resetId ? '<button type="button" id="' + resetId + '" title="Reset ' + label + '" style="background:none;border:none;color:#AEABB8;cursor:pointer;padding:2px;">' + RESET_ICON + '</button>' : '') +
        '</div>' + inner + '</div>';
    };
    const LB_PM = 'font-size:12px;font-weight:500;color:#AEABB8;';
    const displayModes = [
      ['scene', 'Full scene', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>'],
      ['black', 'Black', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>'],
      ['overlay', 'Paper only', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>']
    ];
    const tsCopyParts = [
      { key: 'title', label: 'Headline / title', value: d.title || '', placeholder: 'Headline / title', hint: 'Main document headline or title' },
      { key: 'masthead', label: 'Masthead / classification', value: d.masthead || '', placeholder: 'Classification line', hint: 'Top classification or publication masthead' },
      { key: 'confidentialBadge', label: 'Banner tag', value: d.confidentialBadge || '', placeholder: 'CONFIDENTIAL', hint: 'Document badge or stamp label' },
      { key: 'subtitle', label: 'Subtitle / parties', value: d.subtitle || '', placeholder: 'Subtitle / dateline / parties', hint: 'Subtitle, dateline, or party names' },
      { key: 'preamble', label: 'Deck / preamble', value: d.preamble || '', placeholder: 'Preamble...', hint: 'Opening deck or preamble paragraph' },
      { key: 'bodyText', label: 'Body text', value: d.bodyText || '', placeholder: 'Body paragraphs (blank line = new paragraph)', hint: 'Main document body copy (blank line separates paragraphs)' }
    ];
    const displayPills = '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB_PM + '">Paper display</span>' +
      '<div id="ts-paper-display-pills" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">' +
      displayModes.map(function (m) {
        const active = (d.paperDisplay || 'scene') === m[0];
        return '<button type="button" class="ts-paper-disp-pill" data-val="' + m[0] + '" style="min-height:54px;padding:8px 6px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid ' + (active ? '#9863E5' : 'transparent') + ';cursor:pointer;background:' + (active ? '#35234E' : 'transparent') + ';color:' + (active ? '#E1CEFF' : '#AEABB8') + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;transition:background 0.15s,border-color 0.15s,color 0.15s;">' + m[2] + '<span>' + m[1] + '</span></button>';
      }).join('') + '</div></div>';

    const curPaperLabel = (doctypeStyles.find(function (o) { return o[0] === d.foregroundPaper; }) || doctypeStyles[0])[1];
    const curPaperThumb = paperPhotos[d.foregroundPaper] ? '/assets/editorial-motion/' + paperPhotos[d.foregroundPaper] + '?v=3' : '';
    const fgPaperPicker = '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB_PM + '">Foreground paper</span>' +
      '<div class="ts-uni-dd-wrap" id="ts-fg-dd-wrap">' +
      '<select id="ts-foreground-paper" style="display:none;">' + doctypeStyles.map(function (o) { return '<option value="' + o[0] + '" ' + (o[0] === d.foregroundPaper ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<button type="button" id="ts-fg-dd-btn" style="width:100%;min-height:52px;padding:8px 12px;background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">' +
      '<span style="display:flex;align-items:center;gap:10px;min-width:0;">' +
      (curPaperThumb ? '<img src="' + curPaperThumb + '" alt="" style="width:28px;height:34px;object-fit:contain;border-radius:4px;background:#111116;flex-shrink:0;" />' : '<span style="width:28px;height:34px;border-radius:4px;background:#262430;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg></span>') +
      '<span style="display:flex;flex-direction:column;gap:1px;min-width:0;"><span style="font-size:12.5px;font-weight:600;color:#EDEBF2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + curPaperLabel + '</span><span style="font-size:11px;color:#AEABB8;">Paper style</span></span>' +
      '</span>' + CHEV_16 + '</button>' +
      '<div class="ts-uni-dd-menu" id="ts-fg-dd-menu">' +
      doctypeStyles.map(function (o) {
        const th = paperPhotos[o[0]] ? '/assets/editorial-motion/' + paperPhotos[o[0]] + '?v=3' : '';
        return '<button type="button" class="ts-uni-dd-item ' + (o[0] === d.foregroundPaper ? 'is-selected' : '') + '" data-val="' + o[0] + '">' +
          (th ? '<img src="' + th + '" alt="" style="width:22px;height:26px;object-fit:contain;border-radius:3px;flex-shrink:0;" />' : '<span style="width:22px;height:26px;border-radius:3px;background:#262430;flex-shrink:0;"></span>') +
          '<span>' + o[1] + '</span></button>';
      }).join('') +
      '</div></div></div>';

    const curMotionLabel = (motionOpts.find(function (o) { return o[0] === d.paperMotion; }) || motionOpts[0])[1];
    const WAND_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg>';
    const motionPicker = '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB_PM + '">Paper motion</span>' +
      '<div class="ts-uni-dd-wrap" id="ts-pm-dd-wrap">' +
      '<select id="ts-paper-motion" style="display:none;">' + motionOpts.map(function (o) { return '<option value="' + o[0] + '" ' + (o[0] === d.paperMotion ? 'selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<button type="button" id="ts-pm-dd-btn" style="width:100%;height:40px;padding:0 12px;background:#1C1B23;border:1px solid #36333F;border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;">' +
      '<span style="display:flex;align-items:center;gap:8px;min-width:0;">' + WAND_ICON + '<span style="font-size:12.5px;font-weight:500;color:#EDEBF2;">' + curMotionLabel + '</span></span>' +
      CHEV_16 + '</button>' +
      '<div class="ts-uni-dd-menu" id="ts-pm-dd-menu">' +
      motionOpts.map(function (o) {
        return '<button type="button" class="ts-uni-dd-item ' + (o[0] === d.paperMotion ? 'is-selected' : '') + '" data-val="' + o[0] + '"><span>' + o[1] + '</span></button>';
      }).join('') +
      '</div></div></div>';

    const TIMER_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M12 5V2"/></svg>';
    const PEN_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>';
    const DOC_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>';

    const doc = '<details open style="background:#111116;border:none;padding:16px;">' +
      '<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;color:#EDEBF2;">' +
      '<span>Paper &amp; Motion</span>' + CHEV_16 + '</summary>' +
      '<div style="display:flex;flex-direction:column;gap:20px;margin-top:16px;">' +
      displayPills +
      '<button type="button" id="ts-copy-paper" style="width:100%;height:36px;padding:0 12px;font-size:12px;font-weight:500;border-radius:8px;border:1px solid #36333F;background:#1C1B23;color:#EDEBF2;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
      '<span>Copy paper overlay</span></button>' +
      '<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:20px;display:flex;flex-direction:column;gap:16px;">' +
      fgPaperPicker +
      motionPicker +
      '<div id="ts-paper-motion-preview"></div>' +
      '</div>' +
      subGroup('Motion timing', TIMER_ICON, 'ts-reset-motion-timing',
        range('ts-paper-speed','Speed',0,3,.05,d.paperMotionSpeed,'\u00d7') +
        range('ts-paper-strength','Strength',0,2,.05,d.paperMotionStrength,'') +
        range('ts-paper-delay','Delay',0,.85,.01,d.paperMotionDelay,'') +
        range('ts-paper-duration','Flattening duration',.1,1,.01,d.paperMotionDuration,'')) +
      subGroup('Highlight timing', PEN_ICON, 'ts-reset-highlight-timing',
        range('ts-hl-start','Start',0,.9,.01,d.highlightStart,'') +
        range('ts-hl-span','Duration',.04,1,.01,d.highlightSpan,'')) +
      '</div></details>' +
      sec('Document copy & text', DOC_ICON,
      sel('ts-doctype', 'Document type (loads that type\'s sample text)', Object.keys(PRESETS).map(function (k) { return [k, PRESETS[k].label]; }), d.docType) +
      (window.RgInspectorUI?.textPartEditor ? window.RgInspectorUI.textPartEditor({
        idPrefix: 'ts-copy', label: 'Document copy', parts: tsCopyParts,
        activePart: d.activeTsCopyPart || 'title', showAddPart: false,
        textColor: d.documentInk || P.ink, font: d.documentFont,
        fonts: [['Original','Original'],['Serif','Serif'],['Sans','Sans serif'],['Mono','Monospace']]
      }) : '') +
      (P.layout === 'news' ? sel('ts-cols', 'Body columns', [[1, '1 column'], [2, '2 columns'], [3, '3 columns']], d.columns) + chk('ts-photo', 'Halftone photo block', d.photoBlock) : '') +
      sel('ts-stock', 'Paper stock', [['auto', 'Auto (matches document type)'], ['#f5f0e1', 'Vintage ivory'], ['#ffffff', 'Crisp white'], ['#fef3c7', 'Aged amber'], ['#e7e0cc', 'Newsprint'], ['#f0d8c2', 'Salmon financial'], ['#d6c498', 'Victorian sepia']], d.paperStock), false);

    // ---- key terms (compact accordion list)
    const LIST_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>';
    const HL_SWATCHES = ['#FACC15', '#4ADE80', '#38BDF8', '#F43F5E', '#9863E5'];
    const TRASH_ICON = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
    const expandedTermIdx = typeof window._tsExpandedTermIdx === 'number' ? window._tsExpandedTermIdx : 0;
    const terms = sec('Key terms <span style="font-size:11.5px;font-weight:500;color:#AEABB8;margin-left:4px;">' + d.dealTerms.length + ' terms</span>', LIST_ICON,
      '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">Section heading</span><input type="text" id="ts-terms-heading" value="' + esc(d.termsHeading) + '" style="' + IN + 'border-radius:999px;padding:9px 14px;"/></div>' +
      '<div id="ts-terms-list" style="display:flex;flex-direction:column;gap:0;margin-top:4px;">' + d.dealTerms.map(function (t, i) {
        const isOpen = expandedTermIdx === i;
        const col = t.color || '#FACC15';
        const hlOn = !!t.highlighted;
        return '<details class="ts-term" data-i="' + i + '" ' + (isOpen ? 'open' : '') + ' style="' + (isOpen ? 'background:#16151D;border-radius:12px;padding:16px;margin:6px 0 12px;border:1px solid rgba(255,255,255,0.06);' : 'border-top:1px solid rgba(255,255,255,0.06);padding:15px 4px;') + '">' +
          '<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
          '<span style="display:flex;flex-direction:column;gap:4px;min-width:0;">' +
          '<span style="font-size:12.5px;font-weight:600;color:#EDEBF2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(String(t.label || '').replace(/:$/, '')) + '</span>' +
          '<span style="font-size:11.5px;color:#AEABB8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(t.value) + '</span>' +
          '</span>' +
          '<span style="display:flex;align-items:center;gap:10px;flex-shrink:0;">' +
          '<span style="width:14px;height:14px;border-radius:4px;background:' + col + ';display:inline-block;"></span>' +
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="' + (hlOn ? '#B794F4' : '#6E6B7B') + '" stroke-width="1.8"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>' +
          CHEV_16 + '</span></summary>' +
          '<div style="display:flex;flex-direction:column;gap:14px;margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.06);">' +
          '<div style="display:flex;flex-direction:column;gap:6px;"><span style="' + LB + '">Term label</span><input type="text" class="ts-t-label" value="' + esc(t.label) + '" style="' + IN + 'border-radius:999px;padding:9px 14px;"/></div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;"><span style="' + LB + '">Value</span><input type="text" class="ts-t-val" value="' + esc(t.value) + '" style="' + IN + 'border-radius:999px;padding:9px 14px;"/></div>' +
          '<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:500;color:#AEABB8;cursor:pointer;padding:2px 0;"><span>Highlight</span><input type="checkbox" class="ts-t-hl ts-uni-switch" ' + (hlOn ? 'checked' : '') + '/></label>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="' + LB + '">Highlight color</span>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
          HL_SWATCHES.map(function (sw) {
            const act = col.toLowerCase() === sw.toLowerCase();
            return '<button type="button" class="ts-t-swatch" data-col="' + sw + '" style="width:22px;height:22px;border-radius:6px;border:1.5px solid ' + (act ? '#FFFFFF' : 'transparent') + ';background:' + sw + ';cursor:pointer;display:flex;align-items:center;justify-content:center;color:#111116;font-size:11px;font-weight:800;">' + (act ? '\u2713' : '') + '</button>';
          }).join('') +
          '</div></div>' +
          (d.dealTerms.length > 1 ? '<button type="button" class="ts-t-del" style="background:none;border:none;color:#E8799B;font-size:12px;font-weight:500;cursor:pointer;display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:4px 0;width:100%;">' + TRASH_ICON + '<span>Remove term</span></button>' : '') +
          '</div></details>';
      }).join('') + '</div><button type="button" id="ts-term-add" style="' + BTN + 'width:100%;height:38px;border-radius:999px;margin-top:6px;">+ Add term</button>');

    // ---- phrase highlights (empty state + visual Marker / Underline / Redact cards)
    const hlBody = d.highlights.length === 0
      ? '<div style="background:#16151D;border:1px solid rgba(255,255,255,0.06);border-radius:10px;padding:22px 16px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;">' +
        '<div style="width:36px;height:36px;border-radius:10px;background:#241D35;display:flex;align-items:center;justify-content:center;color:#B794F4;">' + PEN_ICON + '</div>' +
        '<div style="font-size:13px;font-weight:600;color:#EDEBF2;">Emphasize important text</div>' +
        '<div style="font-size:11.5px;color:#AEABB8;line-height:1.4;">Highlight matching phrases anywhere in the document.</div>' +
        '<button type="button" id="ts-hl-add" style="height:34px;padding:0 16px;border-radius:8px;border:1px solid #9863E5;background:#35234E;color:#E1CEFF;font-size:12px;font-weight:500;cursor:pointer;margin-top:4px;">+ Add highlight</button>' +
        '</div>'
      : '<div id="ts-hl-list" style="display:flex;flex-direction:column;gap:14px;">' + d.highlights.map(function (h, i) {
          const hStyle = h.style || 'marker';
          const hCol = h.color || '#FFCE16';
          const styleCards = [
            ['marker', 'Marker', '<span style="background:' + hCol + ';color:#111116;font-weight:700;font-size:13px;padding:3px 10px;border-radius:4px;">Abc</span>'],
            ['underline', 'Underline', '<span style="color:#EDEBF2;font-weight:600;font-size:13px;border-bottom:2.5px solid ' + hCol + ';padding-bottom:2px;">Abc</span>'],
            ['redact', 'Redact', '<span style="width:42px;height:18px;border-radius:3px;background:#7C788A;display:inline-block;"></span>']
          ];
          return '<div class="ts-hl" data-i="' + i + '" style="display:flex;flex-direction:column;gap:12px;' + (i > 0 ? 'border-top:1px solid rgba(255,255,255,0.06);padding-top:14px;' : '') + '">' +
            '<div style="display:flex;flex-direction:column;gap:8px;"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="' + LB + '">Phrase</span>' +
            '<div style="display:flex;align-items:center;gap:8px;"><input type="checkbox" class="ts-h-on ts-uni-switch" ' + (h.enabled !== false ? 'checked' : '') + '/>' +
            '<button type="button" class="ts-h-del" title="Remove highlight" style="background:none;border:none;color:#F87171;cursor:pointer;padding:2px;">' + TRASH_ICON + '</button></div></div>' +
            '<input type="text" class="ts-h-text" value="' + esc(h.text) + '" placeholder="Series A financing" style="' + IN + '"/></div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">Highlight style</span>' +
            '<select class="ts-h-style" style="display:none;"><option value="marker" ' + (hStyle === 'marker' ? 'selected' : '') + '>Marker</option><option value="underline" ' + (hStyle === 'underline' ? 'selected' : '') + '>Underline</option><option value="redact" ' + (hStyle === 'redact' ? 'selected' : '') + '>Redact</option></select>' +
            '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
            styleCards.map(function (sc) {
              const act = hStyle === sc[0];
              return '<button type="button" class="ts-h-style-card" data-style="' + sc[0] + '" style="padding:10px 6px;border-radius:8px;border:1px solid ' + (act ? '#9863E5' : '#36333F') + ';background:' + (act ? '#35234E' : '#1C1B23') + ';color:' + (act ? '#E1CEFF' : '#AEABB8') + ';cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;">' +
                '<span style="height:26px;display:flex;align-items:center;justify-content:center;">' + sc[2] + '</span>' +
                '<span style="font-size:11px;font-weight:500;">' + sc[1] + '</span></button>';
            }).join('') + '</div></div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;"><span style="' + LB + '">Color</span>' +
            '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="color" class="ts-h-col" value="' + hCol + '" style="width:20px;height:20px;border:1px solid #36333F;border-radius:5px;background:#1C1B23;cursor:pointer;padding:0;"/><span style="font-size:12px;font-weight:500;color:#EDEBF2;font-family:monospace;">' + hCol.toUpperCase() + '</span></label></div>' +
            '</div>';
        }).join('') + '</div><button type="button" id="ts-hl-add" style="background:none;border:none;border-top:1px solid rgba(255,255,255,0.06);padding-top:14px;color:#B794F4;font-size:12px;font-weight:500;cursor:pointer;width:100%;text-align:center;">+ Add highlight</button>';

    const hl = sec('Phrase highlights' + (d.highlights.length ? ' <span style="font-size:11.5px;font-weight:500;color:#AEABB8;margin-left:4px;">' + d.highlights.length + '</span>' : ''), PEN_ICON, hlBody);

    // ---- signature (source segmented bar + live cursive preview + progressive disclosure)
    const SIG_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"/><path d="m4 16 4-10 4 6 4-4 4 8"/></svg>';
    const sigModes = [
      ['preset', 'Preset', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>'],
      ['draw', 'Draw', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>'],
      ['upload', 'Upload', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'],
      ['typed', 'Typed', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>']
    ];
    const sigBody =
      '<div style="display:flex;flex-direction:column;gap:8px;"><span style="' + LB + '">Signature source</span>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">' + sigModes.map(function (m) {
        const on = d.sigMode === m[0];
        return '<button type="button" class="ts-sig-mode" data-m="' + m[0] + '" style="min-height:52px;padding:6px 4px;border-radius:8px;border:1px solid ' + (on ? '#9863E5' : 'transparent') + ';background:' + (on ? '#35234E' : 'transparent') + ';color:' + (on ? '#E1CEFF' : '#AEABB8') + ';font-size:11.5px;font-weight:500;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;">' + m[2] + '<span>' + m[1] + '</span></button>';
      }).join('') + '</div></div>' +
      (d.sigMode === 'preset'
        ? sel('ts-sigpreset', 'Signature style', [['quill', 'Executive Quill'], ['loop', 'Modern CEO Loop'], ['flourish', 'Rapid Flourish'], ['initials', 'Initials + Strike']], d.sigPreset) +
          '<div id="ts-sig-preview-card" style="border:1px solid #36333F;border-radius:10px;overflow:hidden;background:#EAE5DA;">' +
          '<canvas id="ts-sig-sample-canvas" width="320" height="96" style="width:100%;height:96px;display:block;"></canvas>' +
          '<button type="button" id="ts-sig-preview-play" style="width:100%;height:34px;padding:0 12px;border:none;border-top:1px solid rgba(255,255,255,0.06);background:#16151D;color:#EDEBF2;font-size:12px;font-weight:500;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">' +
          '<span style="display:flex;align-items:center;gap:8px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="#B794F4" stroke="none"/></svg><span>Preview signature</span></span>' +
          RESET_ICON + '</button></div>'
        : '') +
      (d.sigMode === 'draw' ? '<canvas id="ts-sig-pad" width="600" height="200" style="width:100%;height:96px;background:#EAE5DA;border-radius:8px;touch-action:none;cursor:crosshair;"></canvas>' +
        '<div style="display:flex;gap:8px;align-items:center;"><button type="button" id="ts-sig-clear" style="' + BTN + 'flex:1;">Clear pad</button><span style="font-size:11px;color:#AEABB8;">Sign above</span></div>' : '') +
      (d.sigMode === 'upload' ? '<label style="' + BTN + 'width:100%;"><input type="file" id="ts-sig-file" accept="image/*" style="display:none;"/>Upload signature PNG, GIF or WebP</label>' +
        chk('ts-sig-ko', 'Remove white background on upload', true) + (d.sigImage ? '<span style="font-size:11px;color:#4ade80;">Signature image loaded</span>' : '<span style="font-size:11px;color:#AEABB8;">Choose reveal direction below.</span>') +
        sel('ts-sig-animation','Uploaded animation',[['reveal','Directional reveal'],['source','Play uploaded frames']],d.sigAnimation) : '') +
      (d.sigMode === 'typed' ? field('ts-sigtyped', 'Typed signature text', d.sigTyped) : '') +
      '<div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:16px;display:flex;flex-direction:column;gap:14px;">' +
      '<span style="font-size:13px;font-weight:600;color:#EDEBF2;">Signature animation</span>' +
      sel('ts-sig-dir','Reveal direction',[['lr','Left to right'],['rl','Right to left'],['tb','Top to bottom'],['bt','Bottom to top']],d.sigDirection) +
      sel('ts-sig-timing','Stroke timing',[['recorded','Recorded hand motion'],['uniform','Uniform reveal']],d.sigTiming) +
      chk('ts-sigshow', 'Show signature layer', d.sigShow !== false) + chk('ts-sigline', 'Show signature rule', d.sigLine !== false) +
      color('ts-sigcol', 'Ink colour', d.sigColor) +
      '<details style="border-top:1px solid rgba(255,255,255,0.06);padding-top:14px;">' +
      '<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:600;color:#EDEBF2;"><span>Placement &amp; caption</span>' + CHEV_16 + '</summary>' +
      '<div style="display:flex;flex-direction:column;gap:14px;margin-top:14px;">' +
      range('ts-sigx', 'Position X', 0, 0.8, 0.01, d.sigX, '') + range('ts-sigy', 'Position Y', 0.3, 0.97, 0.01, d.sigY, '') +
      range('ts-sigscale', 'Scale', 0.4, 2, 0.05, d.sigScale, '\u00d7') + range('ts-sigrot', 'Rotation', -25, 25, 1, d.sigRotation, '\u00b0') +
      range('ts-sigstart', 'Start (% of clip)', 5, 80, 1, d.sigStart, '%') + range('ts-sigspan', 'Writing time (% of clip)', 5, 50, 1, d.sigSpan, '%') +
      field('ts-signee', 'Signee name', d.signeeName) + field('ts-signee-title', 'Signee title', d.signeeTitle) + field('ts-siglabel', 'Caption label', d.signatureLabel) +
      '</div></details></div>';
    const sig = sec('Signature', SIG_ICON, sigBody);

    // ---- stamps
    const STAMP_ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9863E5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13"/></svg>';
    const stamp = function (n) {
      return '<div style="background:#1C1B23;border:1px solid #36333F;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' + chk('ts-st' + n + '-on', 'Stamp ' + n, d['showStamp' + n] !== false) + '<input type="color" id="ts-st' + n + '-col" value="' + d['stamp' + n + 'Color'] + '" style="width:24px;height:20px;border:1px solid #36333F;border-radius:4px;background:#1C1B23;cursor:pointer;"/></div>' +
        field('ts-st' + n + '-text', 'Text', d['stamp' + n + 'Text']) + range('ts-st' + n + '-ang', 'Angle', -45, 45, 1, d['stamp' + n + 'Angle'], '\u00b0') +
        range('ts-st' + n + '-x', 'X', 0.1, 0.95, 0.01, d['stamp' + n + 'X'], '') + range('ts-st' + n + '-y', 'Y', 0.1, 0.95, 0.01, d['stamp' + n + 'Y'], '') + '</div>';
    };
    const stamps = sec('Rubber stamps', STAMP_ICON, stamp(1) + stamp(2), false);

    container.innerHTML =
      '<div class="rg-custom-layer-inspector" data-rm-preserve="true" style="display:flex;flex-direction:column;gap:0;padding:0;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px 18px;border-bottom:1px solid rgba(255,255,255,0.06);">' +
      '<span style="font-size:12px;font-weight:500;color:#AEABB8;">Document mode</span>' +
      '<div style="display:flex;align-items:center;gap:4px;background:#1B1921;padding:3px;border-radius:9px;">' +
      '<button type="button" id="btn-ts-mode-video" aria-pressed="' + (!is3D) + '" style="height:28px;padding:0 12px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ' + (!is3D ? '#9863E5' : 'transparent') + ';cursor:pointer;background:' + (!is3D ? '#35234E' : 'transparent') + ';color:' + (!is3D ? '#E1CEFF' : '#AEABB8') + ';display:flex;align-items:center;gap:6px;">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>' +
      '<span>Video</span></button>' +
      '<button type="button" id="btn-ts-mode-3d" aria-pressed="' + is3D + '" style="height:28px;padding:0 12px;font-size:12px;font-weight:500;border-radius:7px;border:1px solid ' + (is3D ? '#9863E5' : 'transparent') + ';cursor:pointer;background:' + (is3D ? '#35234E' : 'transparent') + ';color:' + (is3D ? '#E1CEFF' : '#AEABB8') + ';display:flex;align-items:center;gap:6px;">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>' +
      '<span>3D</span></button></div>' +
      '</div>' +
      doc + camera + environment + (window.tplBuildUniversalBgHtml?.(d) || '') + terms + hl + sig + stamps +
      '<div style="padding:12px 16px 16px;border-top:1px solid rgba(255,255,255,0.06);">' +
      '<button type="button" id="btn-ts-reset" style="' + BTN + 'width:100%;height:36px;font-size:12px;">Reset everything to defaults</button></div></div>';

    // ---- wiring
    const $ = function (s) { return container.querySelector(s); };
    window.tplWireUniversalBgControls?.(tplId,container);
    function updateData(patch, rerender) {
      if (typeof window.tplSetContextualData !== 'function') return;
      const cur = normalizeConfig(window.tplGetContextualData(tplId));
      const next = Object.assign({}, cur, patch);
      window.tplSetContextualData(tplId, next);
      syncLive(next);
      if (rerender) window.tplRenderContextualInspector(tplId);
    }
    const bindText = function (id, key) { const e = $(id); if (e) e.addEventListener('input', function () { updateData({ [key]: e.value }); }); };
    const bindChk = function (id, key) { const e = $(id); if (e) e.addEventListener('change', function () { updateData({ [key]: e.checked }); }); };
    const bindColor = function (id, key) { const e = $(id); if (e) e.addEventListener('input', function () { updateData({ [key]: e.value }); }); };
    const bindRange = function (id, key, unit) {
      const e = $(id); if (!e) return;
      const numEl = $(id + '-v');
      const syncPct = function (val) {
        const mn = parseFloat(e.min), mx = parseFloat(e.max);
        const pct = Math.max(0, Math.min(100, ((val - mn) / Math.max(1e-6, mx - mn)) * 100));
        e.style.setProperty('--ts-pct', pct.toFixed(1) + '%');
      };
      e.addEventListener('input', function () {
        const v = parseFloat(e.value);
        syncPct(v);
        if (numEl) numEl.value = (parseFloat(e.step) < 1 ? v.toFixed(2) : v) + (unit || '');
        updateData({ [key]: v });
      });
      if (numEl) {
        const commitNum = function () {
          const raw = parseFloat(String(numEl.value).replace(/[^\d.-]/g, ''));
          if (isNaN(raw)) { numEl.value = e.value + (unit || ''); return; }
          const mn = parseFloat(e.min), mx = parseFloat(e.max);
          const clamped = Math.max(mn, Math.min(mx, raw));
          e.value = clamped;
          syncPct(clamped);
          numEl.value = (parseFloat(e.step) < 1 ? clamped.toFixed(2) : clamped) + (unit || '');
          updateData({ [key]: clamped });
        };
        numEl.addEventListener('change', commitNum);
        numEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { commitNum(); numEl.blur(); } });
      }
    };
    const wireDropdown = function (wrapId, btnId, menuId, selectId) {
      const wrap = $(wrapId), btn = $(btnId), menu = $(menuId), selEl = $(selectId);
      if (!wrap || !btn || !menu || !selEl) return;
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        const wasOpen = menu.classList.contains('is-open');
        container.querySelectorAll('.ts-uni-dd-menu.is-open').forEach(function (m) { m.classList.remove('is-open'); });
        if (!wasOpen) menu.classList.add('is-open');
      });
      menu.querySelectorAll('.ts-uni-dd-item').forEach(function (item) {
        item.addEventListener('click', function (ev) {
          ev.stopPropagation();
          selEl.value = item.dataset.val;
          menu.classList.remove('is-open');
          selEl.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
      document.addEventListener('click', function () { menu.classList.remove('is-open'); });
    };
    wireDropdown('#ts-fg-dd-wrap', '#ts-fg-dd-btn', '#ts-fg-dd-menu', '#ts-foreground-paper');
    wireDropdown('#ts-pm-dd-wrap', '#ts-pm-dd-btn', '#ts-pm-dd-menu', '#ts-paper-motion');
    $('#ts-reset-motion-timing')?.addEventListener('click', function () {
      updateData({ paperMotionSpeed: 1, paperMotionStrength: 1, paperMotionDelay: 0, paperMotionDuration: 0.65 }, true);
    });
    $('#ts-reset-highlight-timing')?.addEventListener('click', function () {
      updateData({ highlightStart: 0.12, highlightSpan: 0.32 }, true);
    });
    $('#ts-reset-cam-orient')?.addEventListener('click', function () {
      userOrbited = false;
      updateData({ cameraPitch: 29, cameraYaw: -13, cameraRoll: 4, cameraDistance: 1 }, true);
    });
    const bindSel = function (id, key, num, rerender) { const e = $(id); if (e) e.addEventListener('change', function () { updateData({ [key]: num ? parseInt(e.value, 10) : e.value }, rerender); }); };

    const setMode = function (m3) {
      const stageButton = document.getElementById(m3 ? 'btn-paper-rip-mode-3d' : 'btn-paper-rip-mode-video');
      if (stageButton?.onclick) {
        stageButton.click();
        return;
      }
      updateData({ is3DMode: m3 });
      window.syncUniversal3DStageMode?.(m3);
      window.applyModeLayout?.(m3);
      if (typeof renderTopTemplatePreviewStage === 'function') renderTopTemplatePreviewStage();
      window.tplRenderContextualInspector(tplId);
    };
    $('#btn-ts-mode-video').addEventListener('click', function () { setMode(false); });
    $('#btn-ts-mode-3d').addEventListener('click', function () { setMode(true); });

    // camera
    bindRange('#ts-pitch', 'cameraPitch', '\u00b0'); bindRange('#ts-yaw', 'cameraYaw', '\u00b0'); bindRange('#ts-roll', 'cameraRoll', '\u00b0');
    bindRange('#ts-dist', 'cameraDistance', 'x'); bindRange('#ts-curl', 'paperCurl', '');
    bindChk('#ts-autopan', 'autoPan'); bindChk('#ts-creases', 'foldCreases');
    container.querySelectorAll('.ts-cam-preset').forEach(function (b) {
      b.addEventListener('click', function () { userOrbited = false; updateData({ cameraPitch: +b.dataset.p, cameraYaw: +b.dataset.y, cameraRoll: +b.dataset.r }, true); });
    });
    const camReset = $('#ts-cam-reset'); if (camReset) camReset.addEventListener('click', function () { userOrbited = false; if (tsControls) tsControls.reset(); });

    // environment
    bindSel('#ts-document-font','documentFont'); bindColor('#ts-document-ink','documentInk');
    $('#ts-backdrop-preset')?.addEventListener('change',event=>{
      const value=event.target.value;
      updateData({backdropPreset:value,backdropImage:''});
      const preview=$('#ts-backdrop-preview');
      preview.hidden=!backgrounds[value];
      if (backgrounds[value]) preview.src=backgrounds[value];
      else preview.removeAttribute('src');
    });
    $('#ts-env')?.addEventListener('change', event => {
      const environment = event.target.value;
      if (environment === CLASSIC_STUDIO) {
        updateData({environment, paperDisplay:'scene'}, true);
      } else {
        updateData({environment});
      }
    });
    bindChk('#ts-bokeh', 'bokeh'); bindChk('#ts-dust', 'dust'); bindChk('#ts-godrays', 'godRays');
    bindRange('#ts-rays', 'godRayIntensity', ''); bindRange('#ts-light', 'lightIntensity', ''); bindColor('#ts-warmth', 'lightWarmth'); bindRange('#ts-vig', 'vignette', '');
    bindSel('#ts-foreground-paper','foregroundPaper', false, true);
    container.querySelectorAll('.ts-paper-disp-pill').forEach(function (btn) {
      btn.addEventListener('click', function () { updateData({ paperDisplay: btn.dataset.val }, true); });
    });
    bindRange('#ts-hl-start','highlightStart',''); bindRange('#ts-hl-span','highlightSpan','');
    bindSel('#ts-paper-motion','paperMotion', false, true);
    bindRange('#ts-paper-speed','paperMotionSpeed',''); bindRange('#ts-paper-strength','paperMotionStrength','');
    bindRange('#ts-paper-delay','paperMotionDelay',''); bindRange('#ts-paper-duration','paperMotionDuration','');
    const motionPreview = $('#ts-paper-motion-preview');
    if (motionPreview && typeof window.tplMountInspectorSample === 'function') {
      window.tplMountInspectorSample(motionPreview, function (ctx, w, h, progress) {
        const cur = normalizeConfig(typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(tplId) : d);
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.78);
        bg.addColorStop(0, '#111526');
        bg.addColorStop(1, '#06070d');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
        ctx.lineWidth = 1;
        const step = Math.max(24, Math.round(w / 24));
        for (let gx = step; gx < w; gx += step) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
        for (let gy = step; gy < h; gy += step) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
        ctx.restore();

        const pose = paperPose(cur, progress * cur.duration);
        const [mx, my, mr] = sheetMotion(['hover', 'tumble', 'descend'].includes(pose.mode) ? pose.mode : 'still', pose.clock);
        const pw = w * 0.24, ph = h * 0.56;
        const cx = w * 0.5 + mx * w * 0.14;
        const cy = h * 0.5 + my * h * 0.18;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(mr * 0.28 * (pose.mode === 'still' || pose.mode === 'static' ? 0 : Math.max(0.25, pose.strength)));
        if (pose.mode === 'tumble') {
          ctx.scale(1, 0.72 + 0.28 * Math.cos(pose.clock * 1.4));
        }

        ctx.strokeStyle = '#a78bfa';
        ctx.fillStyle = 'rgba(167, 139, 250, 0.08)';
        ctx.lineWidth = 2;

        if (pose.mode === 'unroll') {
          const topY = -ph * 0.5;
          const visibleH = ph * (1 - 0.68 * pose.remaining * clamp01(pose.strength));
          ctx.beginPath();
          ctx.rect(-pw * 0.5, topY, pw, visibleH);
          ctx.fill();
          ctx.stroke();
          if (pose.remaining > 0.02) {
            ctx.beginPath();
            ctx.ellipse(0, topY + visibleH, pw * 0.5, 4 + 5 * pose.remaining, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(167, 139, 250, 0.18)';
            ctx.fill();
            ctx.stroke();
          }
        } else if (pose.mode === 'bow' || pose.mode === 'ripple' || pose.mode === 'hinge') {
          const steps = 16;
          const xAt = function (u, v) {
            let dx = 0;
            if (pose.mode === 'bow') dx = Math.sin(Math.PI * v) * (4 + 6 * Math.sin(pose.clock * 2)) * pose.strength * (u === 0 ? -1 : 1);
            if (pose.mode === 'ripple') dx = Math.sin(v * 8 - pose.clock * 5) * 6 * pose.strength;
            if (pose.mode === 'hinge') dx = v * v * Math.sin(pose.clock * 3) * 14 * pose.strength;
            return (u - 0.5) * pw + dx;
          };
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const v = i / steps, px = xAt(0, v), py = (v - 0.5) * ph;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          for (let i = steps; i >= 0; i--) {
            const v = i / steps, px = xAt(1, v), py = (v - 0.5) * ph;
            ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (pose.mode === 'uncurl') {
          const curlAmt = clamp01(pose.remaining * pose.strength * Math.max(0.3, cur.paperCurl)) * 20;
          const x0 = -pw * 0.5, y0 = -ph * 0.5, x1 = pw * 0.5, y1 = ph * 0.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y0);
          ctx.lineTo(x1, y1 - curlAmt);
          ctx.quadraticCurveTo(x1 - curlAmt * 0.35, y1 - curlAmt * 0.35, x1 - curlAmt, y1);
          ctx.lineTo(x0, y1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (curlAmt > 1) {
            ctx.beginPath();
            ctx.moveTo(x1, y1 - curlAmt);
            ctx.lineTo(x1 - curlAmt * 0.85, y1 - curlAmt * 0.85);
            ctx.lineTo(x1 - curlAmt, y1);
            ctx.closePath();
            ctx.fillStyle = 'rgba(167, 139, 250, 0.24)';
            ctx.fill();
            ctx.stroke();
          }
        } else {
          ctx.beginPath();
          ctx.rect(-pw * 0.5, -ph * 0.5, pw, ph);
          ctx.fill();
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
        ctx.lineWidth = 1.25;
        for (let li = 0; li < 3; li++) {
          const ly = -ph * 0.24 + li * ph * 0.18;
          if (pose.mode === 'unroll' && ly > -ph * 0.5 + ph * (1 - 0.68 * pose.remaining * clamp01(pose.strength)) - 6) continue;
          ctx.beginPath();
          ctx.moveTo(-pw * 0.3, ly);
          ctx.lineTo(pw * (li === 2 ? 0.1 : 0.3), ly);
          ctx.stroke();
        }
        ctx.restore();
      });
      const playBtn = motionPreview.querySelector('.rm-preset-play');
      if (playBtn) {
        playBtn.innerHTML = '<span style="display:flex;align-items:center;gap:8px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B794F4" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="#B794F4" stroke="none"/></svg><span>Preview motion</span></span>' +
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
      }
      const refreshMotionPreview = function () { motionPreview.refreshSample?.(); };
      $('#ts-paper-motion')?.addEventListener('change', refreshMotionPreview);
      $('#ts-foreground-paper')?.addEventListener('change', refreshMotionPreview);
      ['#ts-paper-speed', '#ts-paper-strength', '#ts-paper-delay', '#ts-paper-duration', '#ts-curl'].forEach(function (selId) {
        $(selId)?.addEventListener('input', refreshMotionPreview);
      });
    }
    bindSel('#ts-float-sheet','floatingPaper');
    bindRange('#ts-float-opacity','floatingOpacity',''); bindRange('#ts-float-blur','floatingBlur','');
    bindRange('#ts-dust-opacity','dustOpacity',''); bindRange('#ts-dust-size','dustSize','');
    bindRange('#ts-dust-speed','dustSpeed',''); bindColor('#ts-dust-color','dustColor');
    bindRange('#ts-bd-op', 'backdropOpacity', '');
    const bdf = $('#ts-backdrop-file');
    if (bdf) bdf.addEventListener('change', function () {
      if (!bdf.files[0]) return;
      downscaleImage(bdf.files[0], 1600, 'image/jpeg', 0.82, false, function (url) { updateData({ backdropImage: url }, true); });
    });
    const bdc = $('#ts-backdrop-clear'); if (bdc) bdc.addEventListener('click', function () { updateData({ backdropImage: '' }, true); });

    // document
    const dt = $('#ts-doctype');
    if (dt) dt.addEventListener('change', function () {
      const pr = PRESETS[dt.value];
      updateData(Object.assign({ docType: dt.value, paperStock: 'auto' }, deepClone(pr.content)), true);
    });
    window.RgInspectorUI?.wireTextPartEditor?.(container, {
      idPrefix: 'ts-copy', parts: tsCopyParts, activePart: d.activeTsCopyPart || 'title',
      onPartChange: function (key) { d.activeTsCopyPart = key; },
      onTextInput: function (key, val) { updateData({ [key]: val }); },
      onColorInput: function (val) { updateData({ documentInk: val }); },
      onFontChange: function (val) { updateData({ documentFont: val }); }
    });
    bindText('#ts-preamble', 'preamble'); bindText('#ts-body', 'bodyText'); bindSel('#ts-cols', 'columns', true); bindChk('#ts-photo', 'photoBlock'); bindSel('#ts-stock', 'paperStock');
    bindText('#ts-terms-heading', 'termsHeading');

    // terms
    const readTerms = function () { return normalizeConfig(window.tplGetContextualData(tplId)).dealTerms.map(function (t) { return Object.assign({}, t); }); };
    container.querySelectorAll('.ts-term').forEach(function (card) {
      const i = +card.dataset.i;
      card.addEventListener('toggle', function () {
        if (card.open) {
          window._tsExpandedTermIdx = i;
          container.querySelectorAll('.ts-term').forEach(function (other) {
            if (other !== card && other.open) other.open = false;
          });
        }
      });
      const upd = function (patch, rr) { const a = readTerms(); if (a[i]) { Object.assign(a[i], patch); updateData({ dealTerms: a }, rr); } };
      card.querySelector('.ts-t-hl')?.addEventListener('change', function (e) { upd({ highlighted: e.target.checked }, true); });
      card.querySelector('.ts-t-col')?.addEventListener('input', function (e) { upd({ color: e.target.value }, true); });
      card.querySelectorAll('.ts-t-swatch').forEach(function (sw) {
        sw.addEventListener('click', function () { upd({ color: sw.dataset.col }, true); });
      });
      card.querySelector('.ts-t-label')?.addEventListener('input', function (e) { upd({ label: e.target.value }); });
      card.querySelector('.ts-t-val')?.addEventListener('input', function (e) { upd({ value: e.target.value }); });
      card.querySelector('.ts-t-del')?.addEventListener('click', function () { const a = readTerms(); a.splice(i, 1); window._tsExpandedTermIdx = 0; updateData({ dealTerms: a }, true); });
    });
    $('#ts-term-add')?.addEventListener('click', function () {
      const a = readTerms(); a.push({ label: 'New Term:', value: 'Value', highlighted: false, color: '#FACC15' });
      window._tsExpandedTermIdx = a.length - 1;
      updateData({ dealTerms: a }, true);
    });

    // highlights
    const readHl = function () { return normalizeConfig(window.tplGetContextualData(tplId)).highlights.map(function (h) { return Object.assign({}, h); }); };
    container.querySelectorAll('.ts-hl').forEach(function (card) {
      const i = +card.dataset.i;
      const upd = function (patch, rr) { const a = readHl(); if (a[i]) { Object.assign(a[i], patch); updateData({ highlights: a }, rr); } };
      card.querySelector('.ts-h-on')?.addEventListener('change', function (e) { upd({ enabled: e.target.checked }); });
      card.querySelector('.ts-h-text')?.addEventListener('input', function (e) { upd({ text: e.target.value }); });
      card.querySelector('.ts-h-style')?.addEventListener('change', function (e) { upd({ style: e.target.value }); });
      card.querySelectorAll('.ts-h-style-card').forEach(function (sc) {
        sc.addEventListener('click', function () { upd({ style: sc.dataset.style }, true); });
      });
      card.querySelector('.ts-h-col')?.addEventListener('input', function (e) { upd({ color: e.target.value }, true); });
      card.querySelector('.ts-h-del')?.addEventListener('click', function () { const a = readHl(); a.splice(i, 1); updateData({ highlights: a }, true); });
    });
    $('#ts-hl-add')?.addEventListener('click', function () {
      const a = readHl(); a.push({ text: '', color: '#FFCE16', style: 'marker', enabled: true }); updateData({ highlights: a }, true);
    });

    // signature live cursive preview
    const sigSampleCv = $('#ts-sig-sample-canvas');
    if (sigSampleCv) {
      const drawSigSample = function (prog) {
        const sctx = sigSampleCv.getContext('2d');
        const sw = sigSampleCv.width, sh = sigSampleCv.height;
        sctx.clearRect(0, 0, sw, sh);
        sctx.fillStyle = '#EAE5DA';
        sctx.fillRect(0, 0, sw, sh);
        sctx.strokeStyle = 'rgba(15,23,42,0.22)';
        sctx.lineWidth = 1;
        sctx.beginPath(); sctx.moveTo(24, 72); sctx.lineTo(sw - 24, 72); sctx.stroke();
        sctx.fillStyle = 'rgba(71,85,105,0.75)';
        sctx.font = '600 9px Inter, sans-serif';
        sctx.textAlign = 'center';
        sctx.fillText('SIGNATURE PREVIEW', sw * 0.5, 86);
        const cur = normalizeConfig(typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(tplId) : d);
        const strokes = (typeof getPresetStrokes === 'function') ? getPresetStrokes(cur.sigPreset || 'quill') : [[[0.18,0.68],[0.32,0.22],[0.40,0.65],[0.52,0.45],[0.62,0.58],[0.78,0.44]]];
        sctx.save();
        sctx.strokeStyle = cur.sigColor || '#1e3a8a';
        sctx.lineWidth = 2.6;
        sctx.lineCap = 'round';
        sctx.lineJoin = 'round';
        const totalPts = strokes.reduce(function (acc, st) { return acc + st.length; }, 0);
        let drawn = 0, maxPts = Math.max(2, Math.floor(totalPts * prog));
        strokes.forEach(function (st) {
          if (drawn >= maxPts) return;
          sctx.beginPath();
          for (let k = 0; k < st.length && drawn < maxPts; k++, drawn++) {
            const pt = st[k];
            const px = 44 + pt[0] * (sw - 88);
            const py = 14 + pt[1] * 56;
            if (k === 0) sctx.moveTo(px, py); else sctx.lineTo(px, py);
          }
          sctx.stroke();
        });
        sctx.restore();
      };
      drawSigSample(1);
      $('#ts-sig-preview-play')?.addEventListener('click', function () {
        const start = performance.now();
        const anim = function (now) {
          const p = Math.min(1, (now - start) / 1100);
          drawSigSample(p);
          if (p < 1) requestAnimationFrame(anim);
        };
        requestAnimationFrame(anim);
      });
      $('#ts-sigpreset')?.addEventListener('change', function () { setTimeout(function () { drawSigSample(1); }, 0); });
    }

    // signature layer
    container.querySelectorAll('.ts-sig-mode').forEach(function (b) { b.addEventListener('click', function () { updateData({ sigMode: b.dataset.m }, true); }); });
    bindSel('#ts-sigpreset', 'sigPreset'); bindText('#ts-sigtyped', 'sigTyped'); bindChk('#ts-sigshow', 'sigShow'); bindChk('#ts-sigline', 'sigLine'); bindColor('#ts-sigcol', 'sigColor');
    bindRange('#ts-sigx', 'sigX', ''); bindRange('#ts-sigy', 'sigY', ''); bindRange('#ts-sigscale', 'sigScale', 'x'); bindRange('#ts-sigrot', 'sigRotation', '\u00b0');
    bindRange('#ts-sigstart', 'sigStart', '%'); bindRange('#ts-sigspan', 'sigSpan', '%');
    bindText('#ts-signee', 'signeeName'); bindText('#ts-signee-title', 'signeeTitle'); bindText('#ts-siglabel', 'signatureLabel');
    bindSel('#ts-sig-dir','sigDirection'); bindSel('#ts-sig-timing','sigTiming'); bindSel('#ts-sig-animation','sigAnimation');
    const sf = $('#ts-sig-file');
    if (sf) sf.addEventListener('change', function () {
      if (!sf.files[0]) return;
      if (/^image\/(gif|webp|apng)$/.test(sf.files[0].type)) {
        const reader=new FileReader();
        reader.onload=()=>updateData({sigImage:reader.result,sigMode:'upload',sigAnimation:'source'},true);
        reader.readAsDataURL(sf.files[0]);
        return;
      }
      downscaleImage(sf.files[0], 700, 'image/png', 1, $('#ts-sig-ko') ? $('#ts-sig-ko').checked : true, function (url) { updateData({ sigImage: url, sigMode: 'upload', sigAnimation:'reveal' }, true); });
    });
    const pad = $('#ts-sig-pad');
    if (pad) {
      const pctx = pad.getContext('2d');
      let strokes = deepClone(d.sigStrokes || []), cur = null, last = null;
      let clockOrigin=performance.now()-(strokes.at(-1)?.at(-1)?.t || 0);
      const paintPad = function () {
        pctx.clearRect(0, 0, pad.width, pad.height);
        pctx.strokeStyle = d.sigColor; pctx.lineCap = 'round'; pctx.lineJoin = 'round';
        strokes.concat(cur ? [cur] : []).forEach(function (s) {
          for (let i = 1; i < s.length; i++) {
            pctx.lineWidth = (s[i].w || 2.6) * 2.2;
            pctx.beginPath(); pctx.moveTo(s[i - 1].x * pad.width, s[i - 1].y * pad.height); pctx.lineTo(s[i].x * pad.width, s[i].y * pad.height); pctx.stroke();
          }
        });
      };
      const pt = function (e) {
        const r = pad.getBoundingClientRect();
        return { x: clamp01((e.clientX - r.left) / r.width), y: clamp01((e.clientY - r.top) / r.height), t: performance.now()-clockOrigin };
      };
      pad.addEventListener('pointerdown', function (e) { pad.setPointerCapture(e.pointerId); last = pt(e); cur = [{ x: last.x, y: last.y, w: 3, t:last.t }]; paintPad(); });
      pad.addEventListener('pointermove', function (e) {
        if (!cur) return;
        const p = pt(e), dist = Math.hypot((p.x - last.x) * pad.width, (p.y - last.y) * pad.height), dtm = Math.max(1, p.t - last.t);
        const w = Math.max(1.4, Math.min(4.4, 4.6 - (dist / dtm) * 1.4));
        cur.push({ x: p.x, y: p.y, w: w, t:p.t }); last = p; paintPad();
      });
      const end = function () {
        if (!cur) return;
        if (cur.length > 1) strokes.push(cur);
        cur = null; paintPad();
        updateData({ sigStrokes: strokes, sigMode: 'draw' });
      };
      pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
      $('#ts-sig-clear').addEventListener('click', function () { strokes = []; cur = null; clockOrigin=performance.now(); paintPad(); updateData({ sigStrokes: [] }); });
      paintPad();
    }

    // stamps
    [1, 2].forEach(function (n) {
      bindChk('#ts-st' + n + '-on', 'showStamp' + n); bindColor('#ts-st' + n + '-col', 'stamp' + n + 'Color'); bindText('#ts-st' + n + '-text', 'stamp' + n + 'Text');
      bindRange('#ts-st' + n + '-ang', 'stamp' + n + 'Angle', '\u00b0'); bindRange('#ts-st' + n + '-x', 'stamp' + n + 'X', ''); bindRange('#ts-st' + n + '-y', 'stamp' + n + 'Y', '');
    });

    $('#btn-ts-reset').addEventListener('click', function () {
      userOrbited = false;
      updateData(deepClone(DEFAULT_CONFIG), true);
    });
  };

  window.DEAL_TERM_SHEET_CONFIG = DEFAULT_CONFIG;
  window.DEAL_DOC_PRESETS = PRESETS;
  window.tplSyncDealTermSheet = syncLive;
  console.log('[Doc-Drama Engine] v3 ready');
})();

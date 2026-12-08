/*
 * Match Cut · Masked Editorial Pages
 * Editable text and article screenshots driven by a deterministic frame clock.
 */
(function () {
  'use strict';

  const ID = 'match-cut-mask';
  const activeID = () => window.topCustomizerState?.currentTpl?.id === 'match-cut-screenshots' ? 'match-cut-screenshots' : ID;
  const imageCache = new Map();
  const articleSources = [
    { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/World_War_II', file: 'wikipedia' },
    { name: 'Britannica', url: 'https://www.britannica.com/event/World-War-II', file: 'britannica' },
    { name: 'Simple English Wikipedia', url: 'https://simple.wikipedia.org/wiki/World_War_II', file: 'simple-wikipedia' }
  ];

  function screenshotPages(cfg) {
    return cfg.screenshotPages?.length ? cfg.screenshotPages
      : articleSources.map(source => '/assets/match-cut/articles/' + source.file + '-capture.webp');
  }

  function screenshotPage(cfg, index) {
    return screenshotPages(cfg)[index];
  }

  function screenshotGeometry(cfg, width, height, imageWidth, imageHeight) {
    const scale = Math.max(width / imageWidth, height / imageHeight) * cfg.screenshotScale;
    const w = imageWidth * scale;
    const h = imageHeight * scale;
    const left = (width - w) * cfg.screenshotX / 100;
    const top = (height - h) * cfg.screenshotY / 100;
    const stock = !cfg.screenshotPages?.length;
    return {
      left, top, w, h,
      highlightX: stock ? left + w / 2 : width / 2,
      highlightY: stock ? top + h * cfg.quotePosition / 100 : height * cfg.quotePosition / 100,
      highlightWidth: (stock ? w : width) * cfg.highlightWidth / 100,
      highlightHeight: (stock ? h : height) * cfg.highlightHeight / 100
    };
  }

  function imageFor(url) {
    if (!imageCache.has(url)) { const image = new Image(); image.crossOrigin = 'anonymous'; image.src = url; imageCache.set(url,image); }
    return imageCache.get(url);
  }
  const FPS = 30;
  const DEFAULTS = {
    version: 9,
    screenshotMode: false, screenshotPages: [], screenshotAlignments: {}, screenshotEditPage: 0, screenshotScale: 1, screenshotX: 50, screenshotY: 50, highlightWidth: 15, highlightHeight: 4.5, highlightOpacity: 0.7,
    title: '',
    leadIn: '',
    highlightText: 'World War II',
    articleText: [
      'Newly declassified FOIA cables show the briefing paper circulated across three ministries before dawn.',
      'Officials confirmed the memo existed, though two appendices were withheld under national security exemptions.',
      'Consultants were hired to audit the postwar ledger; their fee was never itemized in any public filing.',
      'Witnesses testified separately behind closed doors, yet the same phrase surfaced in every sworn transcript.',
      'Shipping manifests from three coastal ports recorded identical discrepancies in the quarter-end totals.',
      'Archivists cross-checked the citation against four microfilm reels stored in the basement vault.',
      'Courtroom filings unsealed on Friday revealed handwritten notes penciled along the upper margin.',
      'The oversight committee requested the unredacted folder after a second copy surfaced in Geneva.',
      'Transcripts from the autumn hearing show regulators flagged the same clause twelve months earlier.',
      'Independent historians traced the wording back to a draft memorandum typed on discontinued stationery.',
      'Customs stamps indicate the diplomatic pouch cleared inspection forty-eight hours ahead of schedule.',
      'The final addendum lists every primary source consulted before the inquiry adjourned for the winter.'
    ],
    paperColor: '#f2efe8', inkColor: '#25221e', highlightColor: '#f6df55',
    fontFamily: 'auto', fontSize: 36,
    pageWidth: 1080, pageHeight: 1100, pageCount: 12,
    cutsPerSecond: 20, endHold: 0.8,
    cutFrames: 7, holdFrames: 0, speed: 1, grain: 14, push: 0,
    focusPull: false, depthBlur: true, textBlur: 2.5, edgeShade: 0, quotePosition: 50
  };

  // Cohesive investigative-journalism article paragraphs with varied fonts, weights, and inline highlight context.
  const PAGE_STYLES = [
    {
      font: "Georgia, 'Times New Roman', serif", weight: '400', style: 'normal',
      deckFont: "Georgia, serif", deckStyle: 'italic',
      deck: 'The Washington Chronicle · Declassified FOIA Archive · Sec. A',
      preLines: [
        'Newly released cables show the briefing paper circulated before dawn, noting that'
      ],
      before: 'since ', after: ' no independent audit had cleared',
      postLines: [
        'the ledger, and the appendix was never mentioned again in public',
        'hearings despite repeated inquiries from the oversight committee.'
      ]
    },
    {
      font: "'Inter', 'Helvetica Neue', Arial, sans-serif", weight: '700', style: 'normal',
      deckFont: "'Inter', Arial, sans-serif", deckStyle: 'normal',
      deck: 'THE DAILY CRIER · VOL. 4 · SECTION B · LATE EDITION',
      preLines: [
        'Officials confirmed the memo existed, though two appendices were withheld.'
      ],
      before: '', after: ': still ongoing after decades',
      postLines: [
        'The hearing was rescheduled four times and then sealed. Experts called',
        'the omission "unusual" before leaving the annex without comment.'
      ]
    },
    {
      font: "'Times New Roman', Georgia, serif", weight: '400', style: 'normal',
      deckFont: "'Times New Roman', Georgia, serif", deckStyle: 'italic',
      deck: 'Consultants were hired to assess the postwar ledger. They reviewed',
      preLines: [
        'every shipping manifest from the coastal depot and concluded the fee for'
      ],
      before: '', after: ' was not disclosed in any',
      postLines: [
        'public filing. The spokesman said nothing that could be quoted, and',
        'the director resigned "to spend more time with his family" that Friday.'
      ]
    },
    {
      font: "'Playfair Display', Georgia, serif", weight: '500', style: 'normal',
      deckFont: "'Inter', Arial, sans-serif", deckStyle: 'normal',
      deck: 'SPECIAL INVESTIGATIVE DESK · NATIONAL HERALD',
      preLines: [
        'Witnesses testified separately over four days. Their sworn accounts'
      ],
      before: 'differed on dates, yet ', after: ' appeared in every statement',
      postLines: [
        'from the original docket. The presiding clerk sealed the folder',
        'without a docket number, leaving archivists to reconstruct the file.'
      ]
    },
    {
      font: "'Courier New', monospace", weight: '500', style: 'normal',
      deckFont: "'Courier New', monospace", deckStyle: 'normal',
      deck: 'FOIA FILE 19-B // ARCHIVE TRANSCRIPT · UNREDACTED COPY',
      preLines: [
        'Archivists checked the citation against four microfilm reels in London'
      ],
      before: 'and Geneva, finding ', after: ' penciled in block capitals',
      postLines: [
        'along the upper fold of every surviving carbon copy in the vault.',
        'Cross-referenced stamps indicate the pouch cleared customs early.'
      ]
    },
    {
      font: "'Inter', Helvetica, sans-serif", weight: '500', style: 'normal',
      deckFont: "Georgia, serif", deckStyle: 'italic',
      deck: 'Financial Observer · Markets & Policy · Morning Final',
      preLines: [
        'Shipping manifests from three coastal ports showed identical totals.'
      ],
      before: 'After ', after: ', the missing records vanished',
      postLines: [
        'from the regional warehouse where they had sat unindexed for years.',
        'Auditors spent six weeks reconstructing the quarter from carbon copies.'
      ]
    },
    {
      font: "Georgia, serif", weight: '400', style: 'normal',
      deckFont: "Georgia, serif", deckStyle: 'normal',
      deck: 'THE MORNING POST · METRO & COURTS · PAGE A3',
      preLines: [
        'Lawyers for both parties declined to comment outside the annex after'
      ],
      before: 'the ', after: ' files were unsealed by order',
      postLines: [
        'of the court. A binder of correspondence dating to the same autumn',
        'was entered into evidence without objection from defense counsel.'
      ]
    },
    {
      font: "'Playfair Display', Georgia, serif", weight: '600', style: 'italic',
      deckFont: "'Playfair Display', Georgia, serif", deckStyle: 'normal',
      deck: 'From our Washington correspondent · Evening Dispatch',
      preLines: [
        'The inquiry examined shipping logs, meeting notes, and cables from'
      ],
      before: 'before ', after: ' ended, when several pages',
      postLines: [
        'were removed from the first copy and transferred to a private vault.',
        'Its appendix contained a note absent from the published summary.'
      ]
    },
    {
      font: "'Times New Roman', serif", weight: '700', style: 'normal',
      deckFont: "'Inter', Arial, sans-serif", deckStyle: 'normal',
      deck: 'CONTINENTAL GAZETTE · INTERNATIONAL DESK · P. 7',
      preLines: [
        'A later transcript clarified the sequence across three ministries.'
      ],
      before: 'The ', after: ' connection remained intact',
      postLines: [
        'even after the stationery watermark was discontinued later that year.',
        'Archivists noted the second page was retyped on a different machine.'
      ]
    },
    {
      font: "'Inter', Arial, sans-serif", weight: '600', style: 'normal',
      deckFont: "Georgia, serif", deckStyle: 'italic',
      deck: 'The Weekly Examiner · Longform Review · Issue 89',
      preLines: [
        'A second source repeated the same phrase, although its explanation'
      ],
      before: 'tied it to ', after: ' in ways few historians',
      postLines: [
        'had anticipated when the collection was first catalogued in Boston.',
        'Further letters from the estate are scheduled for release next spring.'
      ]
    },
    {
      font: "Georgia, 'Times New Roman', serif", weight: '500', style: 'normal',
      deckFont: "'Courier New', monospace", deckStyle: 'normal',
      deck: 'MUNICIPAL ARCHIVE · PUBLIC RECORD FOLIO 11',
      preLines: [
        'Document 04-11 was catalogued alongside general correspondence while'
      ],
      before: 'references to ', after: ' stayed under review',
      postLines: [
        'by senior archivists. Every marginal note matched the handwriting',
        'found on the preliminary draft submitted earlier that same autumn.'
      ]
    },
    {
      font: "'Times New Roman', Georgia, serif", weight: '400', style: 'normal',
      deckFont: "'Times New Roman', Georgia, serif", deckStyle: 'italic',
      deck: 'The Standard Press · Late City Final · Page 1',
      preLines: [
        'The final entry lists the primary material consulted by the committee'
      ],
      before: 'throughout ', after: ' and beyond its recess,',
      postLines: [
        'noting that further records scheduled for release next spring may yet',
        'alter the accepted account of how the original archive was assembled.'
      ]
    }
  ];

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n)));
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeColor = (value, fallback) => /^#[\da-f]{6}$/i.test(String(value || '')) ? value : fallback;

  function sanitizeData(data) {
    const raw = Object.assign({}, data || {});
    if (!raw.version || Number(raw.version) < 8) {
      if (raw.title === 'MATCH CUT' || raw.title === 'MATCH CU') raw.title = '';
      if (raw.leadIn === 'Sources say it was always') raw.leadIn = '';
      if (raw.highlightText === 'World War') raw.highlightText = 'World War II';
      if (raw.holdFrames === 45 || raw.holdFrames === 5 || raw.holdFrames === 1) raw.holdFrames = DEFAULTS.holdFrames;
      if (raw.cutFrames === 3 || raw.cutFrames === 2) raw.cutFrames = DEFAULTS.cutFrames;
      if (raw.fontSize === 46 || raw.fontSize === 54) raw.fontSize = DEFAULTS.fontSize;
      if (raw.edgeShade === 12) raw.edgeShade = DEFAULTS.edgeShade;
      if (!raw.fontFamily || raw.fontFamily === "'Playfair Display', Georgia, serif") raw.fontFamily = 'auto';
      if (!raw.speed) raw.speed = 1;
      if (raw.cutsPerSecond === undefined) raw.cutsPerSecond = DEFAULTS.cutsPerSecond;
      if (raw.endHold === undefined) raw.endHold = DEFAULTS.endHold;
      if (raw.textBlur === undefined) raw.textBlur = DEFAULTS.textBlur;
      raw.version = 8;
    }
    const cfg = Object.assign({}, DEFAULTS, raw);
    if (cfg.screenshotMode && !cfg.screenshotPages?.length) {
      if (cfg.quotePosition === DEFAULTS.quotePosition) cfg.quotePosition = 32;
      if (cfg.highlightWidth === DEFAULTS.highlightWidth) cfg.highlightWidth = 27;
      if (cfg.highlightHeight === DEFAULTS.highlightHeight) cfg.highlightHeight = 11;
      if (cfg.cutsPerSecond === DEFAULTS.cutsPerSecond) cfg.cutsPerSecond = 2;
      if (cfg.endHold === DEFAULTS.endHold) cfg.endHold = 1.8;
    }
    return cfg;
  }

  function duration(data) {
    const cfg = sanitizeData(data);
    const count = cfg.screenshotMode ? screenshotPages(cfg).length : Math.round(clamp(cfg.pageCount, 2, 60));
    const cps = clamp(cfg.cutsPerSecond, 2, 50) * clamp(cfg.speed, 0.25, 15);
    return Math.max(0.4, (count - 1) / cps + clamp(cfg.endHold, 0, 3));
  }

  function frameState(time, data) {
    const cfg = sanitizeData(data);
    const count = cfg.screenshotMode ? screenshotPages(cfg).length : Math.round(clamp(cfg.pageCount, 2, 60));
    const speed = clamp(cfg.speed, 0.25, 15);
    const cps = clamp(cfg.cutsPerSecond, 2, 50) * speed;
    const endHold = clamp(cfg.endHold, 0, 3);
    const burstDuration = Math.max(0.05, (count - 1) / cps);
    const totalDuration = burstDuration + endHold;
    const tRaw = Math.max(0, Number(time) || 0);
    const tCycle = totalDuration > 0 ? (tRaw % totalDuration) : 0;
    const inEndHold = tCycle >= burstDuration;
    const page = inEndHold ? (count - 1) : Math.min(count - 1, Math.floor(tCycle * cps));
    const frame = Math.floor(tRaw * FPS);
    const phaseProgress = inEndHold ? 1 : ((tCycle * cps) % 1);
    const progress = totalDuration > 0 ? (tCycle / totalDuration) : 0;
    return {
      page,
      frame,
      inCut: !inEndHold && phaseProgress >= 0.72,
      inEndHold,
      progress,
      phaseProgress,
      count,
      cycle: Math.max(1, Math.round(FPS / Math.max(0.5, cps))),
      speed,
      cutsPerSecond: cps,
      totalDuration
    };
  }

  function computeSurroundingBlur(cfg, state) {
    const baseBlur = cfg.depthBlur ? clamp(cfg.textBlur, 0, 10) : 0;
    if (!cfg.focusPull) return baseBlur;
    // Focus pull racks softly on cut and settles sharp on the highlight.
    const rack = state.inCut ? Math.max(1.5, baseBlur + 1.8) : baseBlur * (1 - Math.min(1, state.phaseProgress * 1.4) * 0.55);
    return Math.max(0, rack);
  }

  function pageDesign(cfg, index) {
    const style = PAGE_STYLES[index % PAGE_STYLES.length];
    const customPages = Array.isArray(cfg.articleText)
      ? cfg.articleText
      : String(cfg.articleText || '').split(/\n-{3,}\n/).map(s => s.trim()).filter(Boolean);
    const customCopy = customPages[index % Math.max(1, customPages.length)] || '';
    const isCustomEdited = JSON.stringify(customPages) !== JSON.stringify(DEFAULTS.articleText) && customCopy;

    // Full paragraphs retain sentence order; page-specific typography supplies publication variety.
    const context = isCustomEdited ? customCopy : [
      ...style.preLines, style.before + cfg.highlightText + style.after + '.', ...style.postLines,
      DEFAULTS.articleText[index % DEFAULTS.articleText.length],
      'The published record includes correspondence, witness statements and the committee’s findings. Researchers compared the surviving copies to establish when each revision entered the archive.',
      'Several questions remain unresolved. The original documents are available for further examination, together with the notes and references used in preparing this account.'
    ].join(' ');
    const sentences = context.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [context];
    let preLines = [], postLines = [];
    const split = Math.max(1, Math.floor(sentences.length / 2));
    preLines = sentences.slice(0, split).map(t => t.trim());
    postLines = sentences.slice(split).map(t => t.trim());

    const leadOverride = String(cfg.leadIn || '').trim();
    const before = leadOverride ? `${leadOverride} ` : style.before;
    const mastOverride = String(cfg.title || '').trim();
    const deck = (mastOverride && mastOverride !== 'MATCH CUT' && mastOverride !== 'MATCH CU')
      ? mastOverride
      : style.deck;
    const fontOverride = String(cfg.fontFamily || 'auto').trim();
    const font = (fontOverride && fontOverride !== 'auto') ? fontOverride : style.font;
    const deckFont = (fontOverride && fontOverride !== 'auto') ? fontOverride : style.deckFont;
    return Object.assign({}, style, { deck, preLines, postLines, before, font, deckFont });
  }

  function installStyle() {
    const existing = document.getElementById('rg-match-cut-style');
    if (existing) existing.remove();
    const style = document.createElement('style');
    style.id = 'rg-match-cut-style';
    style.textContent = `
      .rg-match-cut{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:var(--mc-paper);color:var(--mc-ink);font:13px Inter,Arial,sans-serif;isolation:isolate}
      .rg-match-cut__page{position:relative;width:100%;height:100%;overflow:hidden;background:var(--mc-paper);color:var(--mc-ink);box-sizing:border-box}
      .rg-match-cut__paper-grain{position:absolute;inset:0;pointer-events:none;opacity:var(--mc-grain);background-image:radial-gradient(rgba(37,34,30,.18) 1px,transparent 0),radial-gradient(rgba(37,34,30,.12) 1px,transparent 0);background-size:6px 6px,9px 9px;background-position:0 0,3px 4px}
      .rg-match-cut__article{position:absolute;left:0;right:0;top:var(--mc-quote-y);transform:translate3d(var(--mc-motion-x,0px),calc(-50% + var(--mc-motion-y,0px)),0) scale(var(--mc-zoom,1));transform-origin:50% 50%;display:flex;flex-direction:column;align-items:center;text-align:center;gap:.35em;font-family:var(--mc-font);font-weight:var(--mc-weight,400);font-style:var(--mc-style,normal);font-size:clamp(13px,2vw,var(--mc-font-size));line-height:1.34;letter-spacing:-.015em;color:var(--mc-ink);pointer-events:none}
      .rg-match-cut__deck{font-family:var(--mc-deck-font);font-style:var(--mc-deck-style,italic);font-size:.78em;font-weight:500;opacity:.82;white-space:nowrap;overflow:hidden;max-width:100%;margin-bottom:.08em;filter:blur(var(--mc-text-blur,0px))}
      .rg-match-cut__line{white-space:normal;width:var(--mc-copy-width,90%);text-align:justify;line-height:1.48;max-width:100%;opacity:.92;filter:blur(var(--mc-text-blur,0px))}
      .rg-match-cut__line--anchor{display:grid;grid-template-columns:1fr auto 1fr;align-items:baseline;width:100%;max-width:100%;opacity:1;filter:none}
      .rg-match-cut__before{text-align:right;white-space:pre;overflow:hidden;filter:blur(var(--mc-text-blur,0px))}
      .rg-match-cut__after{text-align:left;white-space:pre;overflow:hidden;filter:blur(var(--mc-text-blur,0px))}
      .rg-match-cut__highlight{display:inline-block;padding:.02em .14em .05em;background:var(--mc-highlight);color:var(--mc-ink);font-weight:600;box-decoration-break:clone;-webkit-box-decoration-break:clone;white-space:nowrap;filter:none;position:relative;z-index:2}
      .rg-match-cut__screen-anchor{position:absolute;z-index:8;left:50%;top:var(--mc-quote-y);transform:translate(-50%,-50%);display:inline-block;white-space:nowrap;padding:.02em .14em .05em;background:var(--mc-highlight);color:var(--mc-ink);font:600 clamp(16px,2vw,var(--mc-font-size))/1.1 var(--mc-font);pointer-events:auto}
      .rg-match-cut__anchor-spacer{display:inline-block;visibility:hidden;white-space:nowrap;padding:.02em .14em .05em}
      .rg-match-cut.is-editing .rg-match-cut__article{pointer-events:auto}
      .rg-match-cut.is-editing .rg-match-cut__highlight{cursor:grab;outline:2px solid #9B6BFF;outline-offset:3px;border-radius:3px}
      .rg-match-cut__frame{position:absolute;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,transparent 68%,rgba(48,37,25,var(--mc-edge)) 100%)}
    `;
    document.head.appendChild(style);
  }

  function buildHtml(data) {
    const cfg = sanitizeData(data);
    const page = frameState(0, cfg).page;
    const d = pageDesign(cfg, page);
    const fontSize = clamp(cfg.fontSize, 24, 108);
    const sx = (clamp(cfg.pageWidth, 400, 2400) / 1080).toFixed(4);
    const sy = (clamp(cfg.pageHeight, 400, 2400) / 1100).toFixed(4);
    const preHtml = d.preLines.map(l => `<div class="rg-match-cut__line">${esc(l)}</div>`).join('');
    const postHtml = d.postLines.map(l => `<div class="rg-match-cut__line">${esc(l)}</div>`).join('');
    return `<div class="rg-match-cut" data-match-cut-root style="--mc-sx:${sx};--mc-sy:${sy};--mc-paper:${safeColor(cfg.paperColor,DEFAULTS.paperColor)};--mc-ink:${safeColor(cfg.inkColor,DEFAULTS.inkColor)};--mc-highlight:${safeColor(cfg.highlightColor,DEFAULTS.highlightColor)};--mc-grain:${clamp(cfg.grain,0,100)/100};--mc-zoom:1;--mc-font-size:${fontSize}px;--mc-quote-y:${clamp(cfg.quotePosition,30,70)}%;--mc-edge:${clamp(cfg.edgeShade,0,60)/100};--mc-text-blur:${cfg.depthBlur?clamp(cfg.textBlur,0,10):0}px;--mc-font:${esc(d.font)};--mc-weight:${esc(d.weight)};--mc-style:${esc(d.style)};--mc-deck-font:${esc(d.deckFont)};--mc-deck-style:${esc(d.deckStyle)}">
      <article class="rg-match-cut__page" data-match-cut-page>
        <div class="rg-match-cut__article" data-match-cut-copy>
          <div class="rg-match-cut__deck" data-match-cut-title>${esc(d.deck)}</div>
          ${preHtml}
          <div class="rg-match-cut__line rg-match-cut__line--anchor"><span class="rg-match-cut__before" data-match-cut-before>${esc(d.before)}</span><span class="rg-match-cut__anchor-spacer">${esc(cfg.highlightText)}</span><span class="rg-match-cut__after" data-match-cut-after>${esc(d.after)}</span></div>
          ${postHtml}
        </div>
        <div class="rg-match-cut__paper-grain"></div><div class="rg-match-cut__frame"></div>
      </article><span class="rg-match-cut__screen-anchor" data-match-cut-highlight>${esc(cfg.highlightText)}</span>
    </div>`;
  }

  function wireDirectEditing(stage) {
    const root = stage && stage.querySelector('[data-match-cut-root]');
    if (!root || root.dataset.mcEditWired) return;
    root.dataset.mcEditWired = '1';
    let dragging = false;
    let startY = 0;
    let startPos = 50;

    root.addEventListener('pointerdown', (e) => {
      if (!root.classList.contains('is-editing')) return;
      const hi = e.target.closest('[data-match-cut-highlight]');
      if (!hi) return;
      dragging = true;
      startY = e.clientY;
      startPos = Number(sanitizeData(window.tplGetContextualData?.(activeID())).quotePosition || 50);
      e.preventDefault();
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const rect = root.getBoundingClientRect();
      const deltaPct = ((e.clientY - startY) / Math.max(1, rect.height)) * 100;
      const nextPos = Math.round(clamp(startPos + deltaPct, 30, 70));
      root.style.setProperty('--mc-quote-y', `${nextPos}%`);
      const merged = Object.assign({}, sanitizeData(window.tplGetContextualData?.(activeID())), { quotePosition: nextPos, version: 6 });
      window.tplSetContextualData?.(activeID(), merged);
      const inp = document.querySelector('[data-mc-field="quotePosition"]');
      if (inp) inp.value = String(nextPos);
      const out = document.querySelector('[data-mc-value="quotePosition"]');
      if (out) out.textContent = `${nextPos}%`;
    });

    window.addEventListener('pointerup', () => { dragging = false; });

    root.addEventListener('dblclick', (e) => {
      if (!root.classList.contains('is-editing')) return;
      if (!e.target.closest('[data-match-cut-highlight]')) return;
      const cur = sanitizeData(window.tplGetContextualData?.(activeID()));
      const nextWord = window.prompt('Edit highlighted word or phrase:', cur.highlightText);
      if (nextWord !== null && nextWord.trim()) {
        const merged = Object.assign({}, cur, { highlightText: nextWord.trim(), version: 6 });
        window.tplSetContextualData?.(activeID(), merged);
        const hi = root.querySelector('[data-match-cut-highlight]');
        if (hi) hi.textContent = merged.highlightText;
        const inp = document.querySelector('[data-mc-field="highlightText"]');
        if (inp) inp.value = merged.highlightText;
      }
    });
  }

  function setEditMode(stage, enabled) {
    const root = stage && stage.querySelector('[data-match-cut-root]');
    if (!root) return;
    root.classList.toggle('is-editing', !!enabled);
    const hi = root.querySelector('[data-match-cut-highlight]');
    if (enabled && hi && window.RegaarderContextualToolbar && typeof window.RegaarderContextualToolbar.show === 'function') {
      try {
        window.RegaarderContextualToolbar.show({
          targetEl: hi,
          variant: 'text',
          objectName: 'Highlighted Word',
          onAction: (action) => {
            if (action === 'duplicate') {
              const btn = document.querySelector('[data-mc-add-page]');
              if (btn) btn.click();
            }
          }
        });
      } catch (_) {}
    } else if (!enabled && window.RegaarderContextualToolbar && typeof window.RegaarderContextualToolbar.hide === 'function') {
      try { window.RegaarderContextualToolbar.hide(); } catch (_) {}
    }
  }

  function mount(stage, data) {
    if (!stage) return;
    if (data?.auraMode) return window.AuraMatchCut.mount(stage, data);
    installStyle();
    const cfg = sanitizeData(data);
    stage.innerHTML = cfg.screenshotMode
      ? '<div class="rg-match-cut" data-match-cut-root><img data-mc-screenshot crossorigin="anonymous" alt="Article screenshot" style="position:absolute;width:100%;height:100%;object-fit:cover"><div data-mc-image-highlight style="position:absolute;mix-blend-mode:multiply;pointer-events:none"></div></div>'
      : buildHtml(data);
    if (cfg.screenshotMode) {
      const root = stage.querySelector('[data-match-cut-root]');
      root.matchCutImages = new Map(screenshotPages(cfg).map(url => [url, imageFor(url).cloneNode()]));
    }
    wireDirectEditing(stage);
    step(stage, 0, data);
  }

  function step(stage, time, data) {
    if (!stage) return;
    if (data?.auraMode) return window.AuraMatchCut.step(stage, time, data);
    const root = stage.querySelector('[data-match-cut-root]');
    if (!root) return;
    let cfg = sanitizeData(data);
    const state = frameState(time, cfg);
    if (cfg.screenshotMode) cfg = Object.assign({},cfg,cfg.screenshotAlignments?.[state.page] || {});
    if (cfg.screenshotMode) {
      const url = screenshotPage(cfg, state.page);
      const hi = root.querySelector('[data-mc-image-highlight]');
      root.matchCutImages ||= new Map();
      let next = root.matchCutImages.get(url);
      if (!next) {
        next = imageFor(url).cloneNode();
        root.matchCutImages.set(url, next);
      }
      const layout = () => {
        if (root.matchCutTarget !== url || !next.naturalWidth) return;
        const g = screenshotGeometry(cfg, root.clientWidth, root.clientHeight, next.naturalWidth, next.naturalHeight);
        Object.assign(next.style, { position: 'absolute', left: g.left + 'px', top: g.top + 'px', width: g.w + 'px', height: g.h + 'px' });
        const current = root.querySelector('[data-mc-screenshot]');
        if (current !== next) {
          next.dataset.mcScreenshot = '';
          next.alt = 'Article screenshot';
          current.replaceWith(next);
        }
        Object.assign(hi.style, {
          left: g.highlightX + 'px', top: g.highlightY + 'px', transform: 'translate(-50%,-50%)',
          width: g.highlightWidth + 'px', height: g.highlightHeight + 'px',
          background: cfg.highlightColor, opacity: cfg.highlightOpacity
        });
      };
      root.matchCutTarget = url;
      next.onload = layout;
      layout();
      return;
    }
    root.style.setProperty('--mc-copy-width', [94,80,108,88][state.page % 4] + '%');
    const d = pageDesign(cfg, state.page);
    const copyKey = `${state.page}|${d.deck}|${d.font}|${d.preLines.join('/')}|${d.postLines.join('/')}|${d.before}|${d.after}`;
    if (Number(root.dataset.pageIndex || -1) !== state.page || root.dataset.copyText !== copyKey) {
      root.style.setProperty('--mc-font', d.font);
      root.style.setProperty('--mc-weight', d.weight);
      root.style.setProperty('--mc-style', d.style);
      root.style.setProperty('--mc-deck-font', d.deckFont);
      root.style.setProperty('--mc-deck-style', d.deckStyle);
      const article = root.querySelector('[data-match-cut-copy]');
      if (article) {
        const preHtml = d.preLines.map(l => `<div class="rg-match-cut__line">${esc(l)}</div>`).join('');
        const postHtml = d.postLines.map(l => `<div class="rg-match-cut__line">${esc(l)}</div>`).join('');
        article.innerHTML = `<div class="rg-match-cut__deck" data-match-cut-title>${esc(d.deck)}</div>${preHtml}<div class="rg-match-cut__line rg-match-cut__line--anchor"><span class="rg-match-cut__before" data-match-cut-before>${esc(d.before)}</span><span class="rg-match-cut__anchor-spacer">${esc(cfg.highlightText)}</span><span class="rg-match-cut__after" data-match-cut-after>${esc(d.after)}</span></div>${postHtml}`;
      }
      root.dataset.pageIndex = String(state.page);
      root.dataset.copyText = copyKey;
    }
    const zoom = Math.max(0.4, 1 + (clamp(cfg.push, -50, 50) / 100) * state.progress);
    const sx = (clamp(cfg.pageWidth, 400, 2400) / 1080).toFixed(4);
    const sy = (clamp(cfg.pageHeight, 400, 2400) / 1100).toFixed(4);
    const direction = state.page % 2 ? -1 : 1;
    root.style.setProperty('--mc-zoom', zoom.toFixed(4));
    root.style.setProperty('--mc-motion-x', `${direction * state.phaseProgress * 12}px`);
    root.style.setProperty('--mc-motion-y', `${-direction * state.phaseProgress * 5}px`);
    root.style.setProperty('--mc-sx', sx);
    root.style.setProperty('--mc-sy', sy);
    const blurPx = computeSurroundingBlur(cfg, state);
    root.style.setProperty('--mc-text-blur', `${blurPx.toFixed(2)}px`);
    root.style.setProperty('--mc-paper', safeColor(cfg.paperColor, DEFAULTS.paperColor));
    root.style.setProperty('--mc-ink', safeColor(cfg.inkColor, DEFAULTS.inkColor));
    root.style.setProperty('--mc-highlight', safeColor(cfg.highlightColor, DEFAULTS.highlightColor));
    root.style.setProperty('--mc-grain', `${clamp(cfg.grain, 0, 100) / 100}`);
    root.style.setProperty('--mc-font-size', `${clamp(cfg.fontSize, 24, 108)}px`);
    root.style.setProperty('--mc-quote-y', `${clamp(cfg.quotePosition, 30, 70)}%`);
    root.style.setProperty('--mc-edge', `${clamp(cfg.edgeShade, 0, 60) / 100}`);
    const paper = root.querySelector('[data-match-cut-page]');
    if (paper) {
      paper.classList.toggle('is-cut', state.inCut);
      paper.classList.toggle('is-focus', !!cfg.focusPull && !state.inCut);
    }
  }

  function inspector(container, data) {
    if (!container) return;
    if (data?.auraMode) return window.AuraMatchCut.inspector(container, data);
    const baseConfig = sanitizeData(data);
    const cfg = Object.assign({},baseConfig,baseConfig.screenshotMode ? baseConfig.screenshotAlignments?.[baseConfig.screenshotEditPage || 0] : {});
    window.tplSetContextualData?.(activeID(), baseConfig);
    const label = (name, content) => `<label class="rg-match-control"><span>${name}</span>${content}</label>`;
    const field = (key, value, type='text', attrs='') => `<input data-mc-field="${key}" type="${type}" value="${esc(value)}" ${attrs}>`;
    const range = (key,value,min,max,unit='',stepVal='1') => `<div class="rg-match-range">${field(key,value,'range',`min="${min}" max="${max}" step="${stepVal}"`)}<output data-mc-value="${key}">${value}${unit}</output></div>`;
    const area = (key,value,rows=4) => `<textarea data-mc-field="${key}" rows="${rows}">${esc(value)}</textarea>`;
    const copies = (Array.isArray(cfg.articleText)?cfg.articleText:[]).join('\n---\n');
    const sources = cfg.screenshotMode && !cfg.screenshotPages?.length
      ? articleSources.map((source, index) => `<div style="display:flex;align-items:center;gap:8px">
          <button type="button" data-mc-shot="${index}" aria-pressed="${cfg.screenshotEditPage === index}" style="padding:0;border:1px solid ${cfg.screenshotEditPage === index ? '#a78bfa' : '#424252'};border-radius:5px;overflow:hidden;cursor:pointer">
            <img src="${screenshotPage(cfg,index)}" alt="Align shot ${index + 1} from ${source.name}" width="88" style="display:block">
          </button>
          <a href="${source.url}" target="_blank" rel="noopener noreferrer" style="color:#c8b5ff">${source.name}</a>
        </div>`).join('')
      : '';
    container.innerHTML = `<style>
      .rg-match-panel{display:grid;gap:12px;padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:linear-gradient(180deg,rgba(24,24,32,.92),rgba(16,16,23,.96));color:#eceaf2;font:12px Inter,Arial,sans-serif}
      .rg-match-panel h3{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c4a7ff;margin:0 0 2px}
      .rg-match-control{display:grid;gap:6px;color:#c9c6d2;font-size:11px}
      .rg-match-control input:not([type=range]),.rg-match-control textarea,.rg-match-control select{width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;background:#0d0d13;border:1px solid #30303a;color:#f4f2f8;font:12px Inter,Arial,sans-serif}
      .rg-match-control textarea{resize:vertical;line-height:1.45}
      .rg-match-colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      .rg-match-colors input{height:34px;padding:3px!important}
      .rg-match-colors input[type=color]{width:100%;box-sizing:border-box;border-radius:8px;background:#0d0d13;border:1px solid #30303a}
      .rg-match-range{display:flex;align-items:center;gap:9px}
      .rg-match-range input{flex:1;accent-color:#9353f5}
      .rg-match-range output{min-width:38px;text-align:right;color:#e5d9ff;font-variant-numeric:tabular-nums}
      .rg-match-toggle{display:flex;align-items:center;justify-content:space-between;padding:8px 0;color:#d8d5df;font-size:11px}
      .rg-match-note{color:#9793a3;font-size:10px;line-height:1.45}
      .rg-match-add-btn{width:100%;padding:8px 10px;border-radius:8px;border:1px dashed rgba(168,85,247,.55);background:rgba(147,83,245,.12);color:#e9d5ff;font:600 11px Inter,Arial,sans-serif;cursor:pointer;text-align:center}
      .rg-match-add-btn:hover{background:rgba(147,83,245,.22)}
    </style>
    ${cfg.screenshotMode ? '<details open data-rm-preserve="true" class="motion-effect-controls rg-inspector-section" data-mc-inspector><summary>Article shots and alignment</summary>' : ''}
    <section class="rg-match-panel"><h3>Content</h3>
      ${sources}
      ${cfg.screenshotMode ? label('Screenshot URLs · one per line',area('screenshotPages',(cfg.screenshotPages || []).join('\n'),5)) + '<input type="file" accept="image/*" multiple data-mc-upload>' : label('Word',field('highlightText',cfg.highlightText))}
    ${!cfg.screenshotMode ? `
      ${label('Custom masthead (optional)',field('title',cfg.title))}
      ${label('Optional lead-in',field('leadIn',cfg.leadIn))}
      ${label('Article pages · separate pages with ---',area('articleText',copies,6))}
      <button type="button" class="rg-match-add-btn" data-mc-add-page>+ Add Page</button>
      <div class="rg-match-note">The highlighted word stays dead-center while surrounding text blurs and hard-cuts around it.</div>` : ``}
    </section>
    ${cfg.screenshotMode ? `<section class="rg-match-panel"><h3>Screenshot alignment</h3>${label('Page to align',range('screenshotEditPage',cfg.screenshotEditPage,0,Math.max(0,screenshotPages(cfg).length-1),' (starts at 0)'))}${label('Crop scale',range('screenshotScale',cfg.screenshotScale,1,4,'x','0.05'))}${label('Crop horizontal',range('screenshotX',cfg.screenshotX,0,100,'%'))}${label('Crop vertical',range('screenshotY',cfg.screenshotY,0,100,'%'))}${label('Highlight width',range('highlightWidth',cfg.highlightWidth,1,80,'%'))}${label('Highlight height',range('highlightHeight',cfg.highlightHeight,1,25,'%'))}${label('Highlight opacity',range('highlightOpacity',cfg.highlightOpacity,0,1,'','0.05'))}<p>Article text is part of each image. Upload article captures without a baked highlight.</p></section>` : ''}
    ${!cfg.screenshotMode ? `
    <section class="rg-match-panel"><h3>Colours & Type</h3>
      <div class="rg-match-colors">${label('Highlight Color',field('highlightColor',cfg.highlightColor,'color'))}${label('Paper Color',field('paperColor',cfg.paperColor,'color'))}${label('Text Color',field('inkColor',cfg.inkColor,'color'))}</div>
      ${label('Font Style',`<select data-mc-field="fontFamily"><option value="auto">Auto (Varied per page)</option><option value="'Playfair Display', Georgia, serif">Editorial Serif (Playfair)</option><option value="Georgia, 'Times New Roman', serif">Georgia</option><option value="'Times New Roman', Georgia, serif">Times New Roman</option><option value="'Inter', 'Helvetica Neue', Arial, sans-serif">Clean Sans (Inter)</option><option value="'Courier New', monospace">Typewriter (Courier)</option></select>`)}
      ${label('Font Size',range('fontSize',cfg.fontSize,24,108,' px'))}
    </section>
    <section class="rg-match-panel"><h3>Effects</h3>
      ${label('Grain',range('grain',cfg.grain,0,100,'%'))}
      ${label('Push (Zoom Out / In)',range('push',cfg.push,-50,50,'%'))}
      <label class="rg-match-toggle">Focus Pull <input data-mc-field="focusPull" type="checkbox" ${cfg.focusPull?'checked':''}></label>
      <label class="rg-match-toggle">Depth Blur (Rest of Text) <input data-mc-field="depthBlur" type="checkbox" ${cfg.depthBlur?'checked':''}></label>
      ${label('Text Blur Amount',range('textBlur',cfg.textBlur,0,10,' px','0.5'))}
      ${label('Edge shade',range('edgeShade',cfg.edgeShade,0,60,'%'))}
      ${label('Vertical position',range('quotePosition',cfg.quotePosition,30,70,'%'))}
    </section>
` : `      ${label('Highlight color',field('highlightColor',cfg.highlightColor,'color'))}
      ${label('Highlight vertical position',range('quotePosition',cfg.quotePosition,30,70,'%'))}
`}    <section class="rg-match-panel"><h3>Page & Timing</h3>
      ${label('Cuts / Sec',range('cutsPerSecond',cfg.cutsPerSecond,2,50,'/s','1'))}
      ${label('End Hold',range('endHold',cfg.endHold,0,3,'s','0.1'))}
      ${label('Cut Speed (x)',range('speed',cfg.speed,0.25,15,'x','0.25'))}
    ${!cfg.screenshotMode ? `
      ${label('Page Width',range('pageWidth',cfg.pageWidth,400,2400,' px'))}
      ${label('Page Height',range('pageHeight',cfg.pageHeight,400,2400,' px'))}
      ${label('Page Count',range('pageCount',cfg.pageCount,2,60,' pages'))}
      ${label('Cut Frames',range('cutFrames',cfg.cutFrames,1,20,' f'))}
      ${label('Hold Frames',range('holdFrames',cfg.holdFrames,0,180,' f'))}` : ``}
    </section>${cfg.screenshotMode ? '</details>' : ''}`;
    const persist = patch => {
      const previous = sanitizeData(window.tplGetContextualData?.(activeID()));
      const alignKeys=['screenshotScale','screenshotX','screenshotY','highlightWidth','highlightHeight','quotePosition'];
      let merged = Object.assign({},previous,patch,{version:9});
      if(previous.screenshotMode && Object.keys(patch).some(k=>alignKeys.includes(k))) {
        const index=previous.screenshotEditPage || 0;
        merged.screenshotAlignments=Object.assign({},previous.screenshotAlignments,{[index]:Object.assign({},previous.screenshotAlignments?.[index],patch)});
        // Keep global defaults independent from this page's alignment.
        for(const key of alignKeys) merged[key]=previous[key];
      }
      if(previous.screenshotMode) {
        const cps=clamp(merged.cutsPerSecond,2,50)*clamp(merged.speed,.25,15);
        if(window.topCustomizerState) window.topCustomizerState.currentTime=(merged.screenshotEditPage || 0)/cps;
      }
      window.tplSetContextualData?.(activeID(), merged);
      if (window.topCustomizerState && window.topCustomizerState.currentTpl?.id === activeID()) {
        window.topCustomizerState.duration = duration(merged);
      }
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        const t = Number(window.topCustomizerState?.currentTime || 0);
        const root = stage.querySelector('[data-match-cut-root]');
        if (!root) mount(stage, merged);
        step(stage, t, merged);
        const activeRoot = stage.querySelector('[data-match-cut-root]');
        if (activeRoot) {
          const hi = activeRoot.querySelector('[data-match-cut-highlight]');
          if (hi) hi.textContent = merged.highlightText;
        }
      }
    };
    container.querySelector('[data-mc-upload]')?.addEventListener('change', async e => {
      const urls = await Promise.all(Array.from(e.target.files).map(file => new Promise((resolve,reject) => { const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file); })));
      if (!urls.length) return;
      persist({ screenshotPages: urls, screenshotEditPage: 0, screenshotAlignments: {} });
      refreshInspector();
    });
    const addBtn = container.querySelector('[data-mc-add-page]');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const cur = sanitizeData(window.tplGetContextualData?.(activeID()));
        const pages = Array.isArray(cur.articleText) ? [...cur.articleText] : String(cur.articleText || '').split(/\n-{3,}\n/).map(s => s.trim()).filter(Boolean);
        pages.push(`New article page ${pages.length + 1}. Investigators reviewed the updated record and noted the phrase in the margin.`);
        const nextCount = Math.min(60, Math.max(Number(cur.pageCount || 12) + 1, pages.length));
        const areaEl = container.querySelector('[data-mc-field="articleText"]');
        if (areaEl) areaEl.value = pages.join('\n---\n');
        const countEl = container.querySelector('[data-mc-field="pageCount"]');
        if (countEl) countEl.value = String(nextCount);
        const countOut = container.querySelector('[data-mc-value="pageCount"]');
        if (countOut) countOut.textContent = `${nextCount} pages`;
        persist({ articleText: pages, pageCount: nextCount });
      });
    }
    const controls = container.querySelector('[data-mc-inspector]') || container;
    const refreshInspector = () => {
      if (typeof window.tplRenderContextualInspector === 'function') {
        window.tplRenderContextualInspector(activeID());
      } else {
        inspector(container, window.tplGetContextualData?.(activeID()));
      }
    };
    controls.querySelectorAll('[data-mc-shot]').forEach(button => {
      button.onclick = () => {
        persist({ screenshotEditPage: Number(button.dataset.mcShot) });
        refreshInspector();
      };
    });
    container.querySelectorAll('[data-mc-field]').forEach(input => {
      const key = input.dataset.mcField;
      if (input.tagName === 'SELECT') input.value = cfg[key] || DEFAULTS[key];
      const onUpdate = () => {
        let value = input.type === 'checkbox' ? input.checked : input.value;
        if (input.type === 'range' || ['pageCount','fontSize','pageWidth','pageHeight','speed','textBlur','push','cutsPerSecond','endHold'].includes(key)) value = Number(value);
        if (key === 'screenshotPages') value = String(value).split(/\n/).map(s=>s.trim()).filter(Boolean);
        if (key === 'articleText') value = String(value).split(/\n-{3,}\n/).map(s => s.trim()).filter(Boolean);
        const out = controls.querySelector(`[data-mc-value="${key}"]`);
        if (out) out.textContent = `${value}${key==='pageCount'?' pages':key==='speed'?'x':key==='cutsPerSecond'?'/s':key==='endHold'?'s':['holdFrames','cutFrames'].includes(key)?' f':['grain','push','edgeShade','quotePosition'].includes(key)?'%':['fontSize','pageWidth','pageHeight','textBlur'].includes(key)?' px':''}`;
        if (key === 'screenshotPages') {
          if (JSON.stringify(value) === JSON.stringify(cfg.screenshotPages)) return;
          persist({ screenshotPages: value, screenshotEditPage: 0, screenshotAlignments: {} });
          refreshInspector();
          return;
        }
        persist({ [key]: value });
        if (key === 'screenshotEditPage') refreshInspector();
      };
      if (key !== 'screenshotPages' && key !== 'screenshotEditPage') input.addEventListener('input', onUpdate);
      input.addEventListener('change', onUpdate);
    });
  }

  function drawCanvas(ctx, width, height, data, time) {
    if (!ctx || !width || !height) return;
    if (data?.auraMode) return window.AuraMatchCut.draw(ctx, width, height, data, time);
    let cfg = sanitizeData(data);
    const state = frameState(time, cfg);
    if (cfg.screenshotMode) cfg = Object.assign({},cfg,cfg.screenshotAlignments?.[state.page] || {});
    if (cfg.screenshotMode) {
      const image=imageFor(screenshotPage(cfg,state.page));
      ctx.save(); ctx.fillStyle=cfg.paperColor; ctx.fillRect(0,0,width,height);
      if (image.complete && image.naturalWidth) {
        const g = screenshotGeometry(cfg, width, height, image.naturalWidth, image.naturalHeight);
        ctx.drawImage(image, g.left, g.top, g.w, g.h);
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = cfg.highlightOpacity;
        ctx.fillStyle = cfg.highlightColor;
        ctx.fillRect(g.highlightX - g.highlightWidth / 2, g.highlightY - g.highlightHeight / 2, g.highlightWidth, g.highlightHeight);
      }
      ctx.restore();return;
    }
    const d = pageDesign(cfg, state.page);
    const paper = safeColor(cfg.paperColor, DEFAULTS.paperColor);
    const ink = safeColor(cfg.inkColor, DEFAULTS.inkColor);
    const highlight = safeColor(cfg.highlightColor, DEFAULTS.highlightColor);
    const zoom = Math.max(0.4, 1 + (clamp(cfg.push, -50, 50) / 100) * state.progress);
    const sx = clamp(cfg.pageWidth, 400, 2400) / 1080;
    const sy = clamp(cfg.pageHeight, 400, 2400) / 1100;
    const size = clamp(cfg.fontSize, 24, 108) * (height / 1080);
    const lineH = size * 1.34;
    const blurPx = computeSurroundingBlur(cfg, state) * (height / 1080);
    const textFilter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';

    ctx.save();
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    if (typeof ctx.scale === 'function') ctx.scale(zoom * sx, zoom * sy);
    ctx.translate(-width / 2, -height / 2);

    const anchorY = height * clamp(cfg.quotePosition, 30, 70) / 100;
    const phrase = String(cfg.highlightText || '');

    // Blurred surrounding text (deck, preLines, postLines, before, after)
    ctx.filter = textFilter;
    const wrap = text => { const lines=[]; let line=''; for(const word of text.split(/\s+/)){ const next=line ? line+' '+word : word; if(ctx.measureText(next).width>width*.88 && line){lines.push(line);line=word;}else line=next;} if(line)lines.push(line);return lines; };
    ctx.font = `${d.style} ${d.weight} ${size}px ${d.font}`;
    d.preLines = d.preLines.flatMap(wrap); d.postLines = d.postLines.flatMap(wrap);
    const deckY = anchorY - (d.preLines.length + 1) * lineH;
    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.globalAlpha = .82;
    ctx.font = `${d.deckStyle} 500 ${size * .78}px ${d.deckFont}`;
    ctx.fillText(d.deck, width / 2, deckY);

    ctx.globalAlpha = .92;
    ctx.font = `${d.style} ${d.weight} ${size}px ${d.font}`;
    d.preLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, anchorY - (d.preLines.length - idx) * lineH);
    });

    ctx.textAlign = 'center';
    d.postLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, anchorY + (idx + 1) * lineH);
    });

    // Draw before/after blurred around the sharp centered highlight
    ctx.globalAlpha = 1;
    ctx.font = `${d.style} 600 ${size}px ${d.font}`;
    const phraseW = ctx.measureText(phrase).width;
    const hiPad = height * .01;
    ctx.font = `${d.style} ${d.weight} ${size}px ${d.font}`;
    if (d.before) {
      ctx.textAlign = 'right';
      ctx.fillText(d.before, width / 2 - phraseW / 2 - hiPad * .4, anchorY);
    }
    if (d.after) {
      ctx.textAlign = 'left';
      ctx.fillText(d.after, width / 2 + phraseW / 2 + hiPad * .4, anchorY);
    }

    // Highlighted word stays razor-sharp (filter = 'none')
    ctx.filter = 'none';
    const grain = clamp(cfg.grain, 0, 100) / 100;
    if (grain > 0) {
      let seed = 1741 + state.page * 7919;
      const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      ctx.globalAlpha = grain * .22; ctx.fillStyle = ink;
      const dots = Math.round(220 + grain * 6);
      for (let i = 0; i < dots; i++) ctx.fillRect(random() * width, random() * height, Math.max(.45, width / 1800), Math.max(.45, height / 900));
      ctx.globalAlpha = 1;
    }

    const shade = clamp(cfg.edgeShade, 0, 60) / 100;
    if (shade) {
      const g = ctx.createRadialGradient(width / 2, height / 2, height * .2, width / 2, height / 2, height * .8);
      g.addColorStop(0, 'rgba(45,34,20,0)');
      g.addColorStop(1, `rgba(45,34,20,${shade * .42})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
    // Keep the match word in screen space while the article copy moves beneath it.
    ctx.save();
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.fillStyle = highlight;
    ctx.fillRect((width - phraseW) / 2 - hiPad * .4, anchorY - size * .82, phraseW + hiPad * .8, size * 1.08);
    ctx.fillStyle = ink;
    ctx.font = `${d.style} 600 ${size}px ${d.font}`;
    ctx.textAlign = 'center';
    ctx.fillText(phrase, width / 2, anchorY);
    ctx.restore();
  }

  window.MATCH_CUT_MASK_DEFAULTS = DEFAULTS;
  window.MATCH_CUT_PAGE_STYLES = PAGE_STYLES;
  window.matchCutMaskFrameState = frameState;
  window.tplMountMatchCutMaskStage = mount;
  window.stepMatchCutMaskAnimation = step;
  window.drawMatchCutMaskCanvas = drawCanvas;
  window.tplBuildMatchCutMaskInspector = inspector;
  window.tplMatchCutDuration = duration;
  window.setMatchCutEditMode = setEditMode;
})();

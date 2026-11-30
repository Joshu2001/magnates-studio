/*
 * Match Cut · Masked Editorial Pages
 * Native HTML/CSS text layers and a deterministic frame clock; no raster assets.
 */
(function () {
  'use strict';

  const ID = 'match-cut-mask';
  const FPS = 30;
  const DEFAULTS = {
    title: 'MATCH CUT',
    leadIn: 'Sources say it was always',
    highlightText: 'World War II',
    articleText: [
      'The report is nineteen pages long. Investigators reviewed the surviving records and compared each account with the original archive.',
      'The council voted four to three to table the motion. A second review followed after new correspondence entered the public record.',
      'Witnesses were interviewed separately. Their accounts differed on dates, but the central detail appeared in every statement.',
      'The committee requested the original file. Its appendix contained a note that had not appeared in the published summary.',
      'Researchers checked the citation against three independent collections. Each copy preserved the same unusual wording.',
      'The finding was revised after the archive was reopened. Editors retained the earlier version for comparison.',
      'A handwritten annotation appeared in the margin. Its author and date remain unconfirmed in the available records.',
      'The inquiry examined shipping logs, meeting notes and letters from the period. Several pages were missing from the first copy.',
      'A later transcript clarified the sequence of events. The original page remained unchanged in the collection.',
      'The document was catalogued with other correspondence. Its provenance is still being reviewed by archivists.',
      'A second source repeated the same phrase, although its surrounding explanation was different.',
      'The final entry lists the source material consulted by the committee. Further records may alter the account.'
    ],
    paperColor: '#f2efe8', inkColor: '#25221e', highlightColor: '#f6df55',
    fontFamily: "'Playfair Display', Georgia, serif", fontSize: 46,
    pageWidth: 1080, pageHeight: 1100, pageCount: 12,
    cutFrames: 3, holdFrames: 45, grain: 18, push: 8,
    focusPull: false, depthBlur: true, edgeShade: 12, quotePosition: 50
  };

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n)));
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeColor = (value, fallback) => /^#[\da-f]{6}$/i.test(String(value || '')) ? value : fallback;
  const getConfig = data => Object.assign({}, DEFAULTS, data || {});

  function frameState(time, data) {
    const cfg = getConfig(data);
    const count = Math.round(clamp(cfg.pageCount, 2, 24));
    const hold = Math.round(clamp(cfg.holdFrames, 6, 180));
    const cut = Math.round(clamp(cfg.cutFrames, 1, 12));
    const cycle = hold + cut;
    const frame = Math.max(0, Math.floor(Math.max(0, Number(time) || 0) * FPS));
    const page = Math.floor(frame / cycle) % count;
    const phase = frame % cycle;
    return { page, frame, inCut: phase >= hold, progress: phase >= hold ? (phase - hold) / cut : 0, count, cycle };
  }

  function pageCopy(cfg, index) {
    const pages = Array.isArray(cfg.articleText) ? cfg.articleText : String(cfg.articleText || '').split(/\n-{3,}\n/);
    return pages[index % Math.max(1, pages.length)] || pages[0] || '';
  }

  function installStyle() {
    if (document.getElementById('rg-match-cut-style')) return;
    const style = document.createElement('style');
    style.id = 'rg-match-cut-style';
    style.textContent = `
      .rg-match-cut{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:#101014;color:#f3f0e9;font:13px Inter,Arial,sans-serif;isolation:isolate}
      .rg-match-cut__page{position:relative;width:min(91%,84vh);height:auto;max-width:92%;max-height:90%;aspect-ratio:var(--mc-ratio);overflow:hidden;padding:7.5% 8%;background:var(--mc-paper);color:var(--mc-ink);box-shadow:0 24px 70px #0009,0 3px 9px #0006;transform:translateY(var(--mc-push)) rotate(-.35deg);transition:filter .18s ease,transform .18s ease;}
      .rg-match-cut__paper-grain{position:absolute;inset:0;pointer-events:none;opacity:var(--mc-grain);mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.38'/%3E%3C/svg%3E")}
      .rg-match-cut__mast{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid color-mix(in srgb,var(--mc-ink) 45%,transparent);padding-bottom:1.2%;font:600 clamp(7px,.9vw,11px)/1.2 Inter,Arial,sans-serif;letter-spacing:.13em;text-transform:uppercase;opacity:.76}
      .rg-match-cut__copy{position:absolute;left:8%;right:8%;font:clamp(9px,1.38vw,17px)/1.58 var(--mc-serif);text-align:justify;column-count:2;column-gap:5%;margin:0;max-height:24%;overflow:hidden;opacity:.88}
      .rg-match-cut__copy--upper{top:17%}.rg-match-cut__copy--lower{top:68%;max-height:22%}
      .rg-match-cut__copy p{margin:0 0 .6em;break-inside:avoid}
      .rg-match-cut__quote{position:absolute;z-index:3;top:var(--mc-quote-y);left:6%;right:6%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;text-align:center;pointer-events:none;text-shadow:0 1px #fff8;}
      .rg-match-cut__lead{font:italic clamp(19px,3vw,39px)/1.12 var(--mc-serif);letter-spacing:-.025em;max-width:95%}
      .rg-match-cut__highlight{display:inline-block;margin-top:.08em;padding:.01em .11em .04em;background:var(--mc-highlight);color:var(--mc-ink);font:italic 600 clamp(25px,4vw,var(--mc-font-size))/1.12 var(--mc-serif);letter-spacing:-.035em;box-decoration-break:clone;-webkit-box-decoration-break:clone;}
      .rg-match-cut__rule{width:22%;height:1px;margin:1.4% auto;background:color-mix(in srgb,var(--mc-ink) 48%,transparent)}
      .rg-match-cut__bottom{position:absolute;left:8%;right:8%;bottom:6%;border-top:1px solid color-mix(in srgb,var(--mc-ink) 30%,transparent);padding-top:1%;display:flex;justify-content:space-between;font:500 clamp(7px,.8vw,10px)/1.2 Inter,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;opacity:.64}
      .rg-match-cut__frame{position:absolute;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,transparent 58%,rgba(48,37,25,var(--mc-edge)) 100%);}
      .rg-match-cut__page.is-cut{filter:blur(var(--mc-blur));transform:translateY(calc(var(--mc-push) - 1.2%)) rotate(.45deg)}
      .rg-match-cut__page.is-focus{filter:blur(.55px)}
      @media(max-width:700px){.rg-match-cut__page{padding:8% 7%}.rg-match-cut__copy{column-count:1;max-height:28%}.rg-match-cut__quote{left:5%;right:5%}}
    `;
    document.head.appendChild(style);
  }

  function buildHtml(data) {
    const cfg = getConfig(data);
    const page = frameState(0, cfg).page;
    const copy = pageCopy(cfg, page).split(/\n+/).filter(Boolean).map(line => `<p>${esc(line)}</p>`).join('');
    const fontSize = clamp(cfg.fontSize, 24, 108);
    return `<div class="rg-match-cut" data-match-cut-root style="--mc-ratio:${clamp(cfg.pageWidth,400,2400)}/${clamp(cfg.pageHeight,400,2400)};--mc-paper:${safeColor(cfg.paperColor,DEFAULTS.paperColor)};--mc-ink:${safeColor(cfg.inkColor,DEFAULTS.inkColor)};--mc-highlight:${safeColor(cfg.highlightColor,DEFAULTS.highlightColor)};--mc-grain:${clamp(cfg.grain,0,100)/100};--mc-push:${clamp(cfg.push,0,40)}px;--mc-font-size:${fontSize}px;--mc-quote-y:${clamp(cfg.quotePosition,30,70)}%;--mc-edge:${clamp(cfg.edgeShade,0,60)/100};--mc-blur:${cfg.depthBlur?clamp(cfg.push,0,40)/7:0}px;--mc-serif:${esc(cfg.fontFamily)}">
      <article class="rg-match-cut__page" data-match-cut-page>
        <div class="rg-match-cut__mast"><span data-match-cut-title>${esc(cfg.title)}</span><span>ARCHIVE · ${String(page+1).padStart(2,'0')}</span></div>
        <div class="rg-match-cut__copy rg-match-cut__copy--upper" data-match-cut-copy>${copy}</div>
        <div class="rg-match-cut__quote" aria-label="Highlighted quotation"><span class="rg-match-cut__lead" data-match-cut-lead>${esc(cfg.leadIn)}</span><span class="rg-match-cut__highlight" data-match-cut-highlight>${esc(cfg.highlightText)}</span><span class="rg-match-cut__rule"></span></div>
        <div class="rg-match-cut__copy rg-match-cut__copy--lower" data-match-cut-copy-lower>${copy}</div>
        <div class="rg-match-cut__bottom"><span>DOCUMENT REVIEW · ${esc(cfg.title)}</span><span data-match-cut-folio>PAGE ${String(page+1).padStart(2,'0')}</span></div>
        <div class="rg-match-cut__paper-grain"></div><div class="rg-match-cut__frame"></div>
      </article>
    </div>`;
  }

  function mount(stage, data) {
    if (!stage) return;
    installStyle();
    stage.innerHTML = buildHtml(data);
    step(stage, 0, data);
  }

  function step(stage, time, data) {
    if (!stage) return;
    const root = stage.querySelector('[data-match-cut-root]');
    if (!root) return;
    const cfg = getConfig(data);
    const state = frameState(time, cfg);
    const current = Number(root.dataset.pageIndex || 0);
    const copyText = pageCopy(cfg, state.page);
    if (current !== state.page || root.dataset.copyText !== copyText) {
      const copy = copyText.split(/(?<=[.!?])\s+/).filter(Boolean);
      const halfway = Math.max(1, Math.ceil(copy.length / 2));
      const upperHtml = copy.slice(0, halfway).map(line => `<p>${esc(line)}</p>`).join('');
      const lowerHtml = copy.slice(halfway).map(line => `<p>${esc(line)}</p>`).join('') || upperHtml;
      const upper = root.querySelector('[data-match-cut-copy]'); if (upper) upper.innerHTML = upperHtml;
      const lower = root.querySelector('[data-match-cut-copy-lower]'); if (lower) lower.innerHTML = lowerHtml;
      const folio = root.querySelector('[data-match-cut-folio]');
      if (folio) folio.textContent = `PAGE ${String(state.page+1).padStart(2,'0')}`;
      const mast = root.querySelector('.rg-match-cut__mast span:last-child');
      if (mast) mast.textContent = `ARCHIVE · ${String(state.page+1).padStart(2,'0')}`;
      root.dataset.pageIndex = String(state.page);
      root.dataset.copyText = copyText;
    }
    const paper = root.querySelector('[data-match-cut-page]');
    if (paper) {
      paper.classList.toggle('is-cut',state.inCut);
      paper.classList.toggle('is-focus',!!cfg.focusPull && !state.inCut);
      paper.style.setProperty('--mc-blur',cfg.depthBlur && state.inCut ? `${clamp(cfg.push,0,40)/7}px` : '0px');
    }
  }

  function inspector(container, data) {
    if (!container) return;
    const cfg = getConfig(data);
    const label = (name, content) => `<label class="rg-match-control"><span>${name}</span>${content}</label>`;
    const field = (key, value, type='text', attrs='') => `<input data-mc-field="${key}" type="${type}" value="${esc(value)}" ${attrs}>`;
    const range = (key,value,min,max,unit='') => `<div class="rg-match-range">${field(key,value,'range',`min="${min}" max="${max}"`)}<output data-mc-value="${key}">${value}${unit}</output></div>`;
    const area = (key,value,rows=4) => `<textarea data-mc-field="${key}" rows="${rows}">${esc(value)}</textarea>`;
    const copies = (Array.isArray(cfg.articleText)?cfg.articleText:[]).join('\n---\n');
    container.innerHTML = `<style>
      #tpl-modal-dynamic-controls .rg-match-panel{display:grid;gap:12px;padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:linear-gradient(180deg,rgba(24,24,32,.92),rgba(16,16,23,.96));color:#eceaf2;font:12px Inter,Arial,sans-serif}
      #tpl-modal-dynamic-controls .rg-match-panel h3{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c4a7ff;margin:0 0 2px}
      #tpl-modal-dynamic-controls .rg-match-control{display:grid;gap:6px;color:#c9c6d2;font-size:11px}
      #tpl-modal-dynamic-controls .rg-match-control input:not([type=range]),#tpl-modal-dynamic-controls .rg-match-control textarea,#tpl-modal-dynamic-controls .rg-match-control select{width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;background:#0d0d13;border:1px solid #30303a;color:#f4f2f8;font:12px Inter,Arial,sans-serif}
      #tpl-modal-dynamic-controls .rg-match-control textarea{resize:vertical;line-height:1.45}
      #tpl-modal-dynamic-controls .rg-match-colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      #tpl-modal-dynamic-controls .rg-match-colors input{height:34px;padding:3px!important}
      #tpl-modal-dynamic-controls .rg-match-colors input[type=color]{width:100%;box-sizing:border-box;border-radius:8px;background:#0d0d13;border:1px solid #30303a}
      #tpl-modal-dynamic-controls .rg-match-range{display:flex;align-items:center;gap:9px}
      #tpl-modal-dynamic-controls .rg-match-range input{flex:1;accent-color:#9353f5}
      #tpl-modal-dynamic-controls .rg-match-range output{min-width:38px;text-align:right;color:#e5d9ff;font-variant-numeric:tabular-nums}
      #tpl-modal-dynamic-controls .rg-match-toggle{display:flex;align-items:center;justify-content:space-between;padding:8px 0;color:#d8d5df;font-size:11px}
      #tpl-modal-dynamic-controls .rg-match-note{color:#9793a3;font-size:10px;line-height:1.45}
    </style>
    <section class="rg-match-panel"><h3>Content</h3>
      ${label('Article header',field('title',cfg.title))}
      ${label('Quote before highlight',field('leadIn',cfg.leadIn))}
      ${label('Highlighted phrase',field('highlightText',cfg.highlightText))}
      ${label('Article pages · separate pages with ---',area('articleText',copies,8))}
      <div class="rg-match-note">The quote and highlight remain registered while each article page hard-cuts behind them.</div>
    </section>
    <section class="rg-match-panel"><h3>Motion & timing</h3>
      ${label('Page count',range('pageCount',cfg.pageCount,2,24,' pages'))}
      ${label('Hold frames',range('holdFrames',cfg.holdFrames,6,180,' f'))}
      ${label('Cut frames',range('cutFrames',cfg.cutFrames,1,12,' f'))}
      ${label('Subtle page push',range('push',cfg.push,0,40,' px'))}
      <label class="rg-match-toggle">Focus pull <input data-mc-field="focusPull" type="checkbox" ${cfg.focusPull?'checked':''}></label>
      <label class="rg-match-toggle">Depth blur on cut <input data-mc-field="depthBlur" type="checkbox" ${cfg.depthBlur?'checked':''}></label>
    </section>
    <section class="rg-match-panel"><h3>Paper & typography</h3>
      <div class="rg-match-colors">${label('Paper',field('paperColor',cfg.paperColor,'color'))}${label('Ink',field('inkColor',cfg.inkColor,'color'))}${label('Highlight',field('highlightColor',cfg.highlightColor,'color'))}</div>
      ${label('Typeface',`<select data-mc-field="fontFamily"><option value="'Playfair Display', Georgia, serif">Editorial Serif</option><option value="Georgia, serif">Georgia</option><option value="'Times New Roman', serif">Times</option></select>`)}
      ${label('Highlight size',range('fontSize',cfg.fontSize,24,108,' px'))}
      ${label('Page width',range('pageWidth',cfg.pageWidth,400,2400,' px'))}
      ${label('Page height',range('pageHeight',cfg.pageHeight,400,2400,' px'))}
      ${label('Paper grain',range('grain',cfg.grain,0,100,'%'))}
      ${label('Edge shade',range('edgeShade',cfg.edgeShade,0,60,'%'))}
      ${label('Quote vertical position',range('quotePosition',cfg.quotePosition,30,70,'%'))}
    </section>`;
    const persist = patch => {
      const merged = Object.assign({}, getConfig(window.tplGetContextualData?.(ID)), patch);
      window.tplSetContextualData?.(ID, merged);
      if (window.topCustomizerState && window.topCustomizerState.currentTpl?.id === ID) {
        window.topCustomizerState.duration = Math.max(6, (clamp(merged.pageCount,2,24) * (clamp(merged.holdFrames,6,180) + clamp(merged.cutFrames,1,12))) / FPS);
      }
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        const t = Number(window.topCustomizerState?.currentTime || 0);
        const root = stage.querySelector('[data-match-cut-root]');
        if (!root) mount(stage, merged);
        step(stage, t, merged);
        if (root) {
          root.style.setProperty('--mc-paper', safeColor(merged.paperColor,DEFAULTS.paperColor));
          root.style.setProperty('--mc-ink', safeColor(merged.inkColor,DEFAULTS.inkColor));
          root.style.setProperty('--mc-highlight', safeColor(merged.highlightColor,DEFAULTS.highlightColor));
          root.style.setProperty('--mc-grain', `${clamp(merged.grain,0,100)/100}`);
          root.style.setProperty('--mc-font-size', `${clamp(merged.fontSize,24,108)}px`);
          root.style.setProperty('--mc-push', `${clamp(merged.push,0,40)}px`);
          root.style.setProperty('--mc-quote-y', `${clamp(merged.quotePosition,30,70)}%`);
          root.style.setProperty('--mc-edge', `${clamp(merged.edgeShade,0,60)/100}`);
          root.style.setProperty('--mc-ratio', `${clamp(merged.pageWidth,400,2400)}/${clamp(merged.pageHeight,400,2400)}`);
          root.style.setProperty('--mc-serif', merged.fontFamily || DEFAULTS.fontFamily);
          const lead = root.querySelector('[data-match-cut-lead]'); if (lead) lead.textContent = merged.leadIn;
          const hi = root.querySelector('[data-match-cut-highlight]'); if (hi) hi.textContent = merged.highlightText;
          const title = root.querySelector('[data-match-cut-title]'); if (title) title.textContent = merged.title;
        }
      }
    };
    container.querySelectorAll('[data-mc-field]').forEach(input => {
      const key = input.dataset.mcField;
      if (input.tagName === 'SELECT') input.value = cfg[key] || DEFAULTS[key];
      input.addEventListener(input.type === 'range' || input.type === 'color' ? 'input' : 'change', () => {
        let value = input.type === 'checkbox' ? input.checked : input.value;
        if (input.type === 'range' || ['pageCount','fontSize','pageWidth','pageHeight'].includes(key)) value = Number(value);
        if (key === 'articleText') value = String(value).split(/\n-{3,}\n/).map(s => s.trim()).filter(Boolean);
        const out = container.querySelector(`[data-mc-value="${key}"]`);
        if (out) out.textContent = `${value}${key==='pageCount'?' pages':['holdFrames','cutFrames'].includes(key)?' f':['grain','edgeShade','quotePosition'].includes(key)?'%':['fontSize','pageWidth','pageHeight','push'].includes(key)?' px':''}`;
        persist({ [key]: value });
      });
    });
  }

  function drawCanvas(ctx, width, height, data, time) {
    if (!ctx || !width || !height) return;
    const cfg = getConfig(data);
    const state = frameState(time, cfg);
    const paper = safeColor(cfg.paperColor, DEFAULTS.paperColor);
    const ink = safeColor(cfg.inkColor, DEFAULTS.inkColor);
    const highlight = safeColor(cfg.highlightColor, DEFAULTS.highlightColor);
    const ratio = clamp(cfg.pageWidth, 400, 2400) / clamp(cfg.pageHeight, 400, 2400);
    const pageH = Math.min(height * .88, width * .82 / ratio);
    const pageW = pageH * ratio;
    const x = (width - pageW) / 2;
    const y = (height - pageH) / 2 + clamp(cfg.push, 0, 40) * (height / 1080);
    const pad = pageW * .075;
    const copy = String(pageCopy(cfg, state.page)).split(/(?<=[.!?])\s+/).filter(Boolean);
    const mid = Math.max(1, Math.ceil(copy.length / 2));
    const size = clamp(cfg.fontSize, 24, 108) * (height / 1080);
    const cutBlur = state.inCut && cfg.depthBlur ? `${Math.max(0, clamp(cfg.push,0,40) / 7 * height / 1080)}px` : '0px';
    const fitText = (text, maxWidth, startSize, family, weight='400', style='normal') => {
      let current = startSize;
      ctx.font = `${style} ${weight} ${current}px ${family}`;
      while (current > 10 && ctx.measureText(text).width > maxWidth) {
        current -= 1;
        ctx.font = `${style} ${weight} ${current}px ${family}`;
      }
      return current;
    };
    const drawParagraphs = (lines, colX, top, colW, bottom) => {
      ctx.font = `${Math.max(10, height * .018)}px Georgia,serif`;
      ctx.fillStyle = ink;
      ctx.globalAlpha = .86;
      const lineH = Math.max(12, height * .023);
      let cy = top;
      for (const sentence of lines) {
        const words = sentence.split(/\s+/);
        let line = '';
        for (const word of words) {
          const candidate = line ? `${line} ${word}` : word;
          if (ctx.measureText(candidate).width > colW && line) {
            if (cy > bottom) break;
            ctx.fillText(line, colX, cy, colW);
            cy += lineH; line = word;
          } else line = candidate;
        }
        if (line && cy <= bottom) { ctx.fillText(line, colX, cy, colW); cy += lineH * 1.3; }
        if (cy > bottom) break;
      }
      ctx.globalAlpha = 1;
    };

    ctx.save();
    ctx.fillStyle = '#111014'; ctx.fillRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-.003);
    ctx.translate(-width / 2, -height / 2);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = height * .05; ctx.shadowOffsetY = height * .025;
    ctx.fillStyle = paper; ctx.fillRect(x, y, pageW, pageH);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.filter = cutBlur;
    const mastY = y + pageH * .105;
    ctx.fillStyle = ink; ctx.globalAlpha = .78;
    ctx.font = `600 ${Math.max(8,height*.012)}px Inter,Arial,sans-serif`;
    ctx.textAlign = 'left'; ctx.fillText(String(cfg.title || 'MATCH CUT').toUpperCase(), x + pad, mastY);
    ctx.textAlign = 'right'; ctx.fillText(`ARCHIVE · ${String(state.page+1).padStart(2,'0')}`, x + pageW - pad, mastY);
    ctx.globalAlpha = 1; ctx.strokeStyle = `${ink}66`; ctx.lineWidth = Math.max(1,height/1080); ctx.beginPath(); ctx.moveTo(x+pad,mastY+height*.012); ctx.lineTo(x+pageW-pad,mastY+height*.012); ctx.stroke();
    const colGap = pageW * .045;
    const colW = (pageW - pad*2-colGap)/2;
    drawParagraphs(copy.slice(0,mid), x+pad, y+pageH*.18, colW, y+pageH*.40);
    drawParagraphs(copy.slice(mid), x+pad+colW+colGap, y+pageH*.65, colW, y+pageH*.86);
    const quoteY = y + pageH * clamp(cfg.quotePosition,30,70)/100;
    const lead = String(cfg.leadIn || '');
    const phrase = String(cfg.highlightText || '');
    ctx.textAlign = 'center'; ctx.fillStyle = ink;
    const leadSize = fitText(lead, pageW-pad*2, size*.82, cfg.fontFamily || DEFAULTS.fontFamily, '400', 'italic');
    ctx.font = `italic ${leadSize}px ${cfg.fontFamily || DEFAULTS.fontFamily}`;
    ctx.fillText(lead, width/2, quoteY-size*.11, pageW-pad*2);
    const phraseSize = fitText(phrase, pageW-pad*2-height*.04, size, cfg.fontFamily || DEFAULTS.fontFamily, '600', 'italic');
    ctx.font = `italic 600 ${phraseSize}px ${cfg.fontFamily || DEFAULTS.fontFamily}`;
    const textW = Math.min(pageW-pad*2, ctx.measureText(phrase).width + height*.05);
    ctx.fillStyle = highlight; ctx.fillRect((width-textW)/2, quoteY-height*.012, textW, phraseSize*1.18);
    ctx.fillStyle = ink; ctx.fillText(phrase, width/2, quoteY+phraseSize*.82, pageW-pad*2);
    ctx.strokeStyle = `${ink}77`; ctx.beginPath(); ctx.moveTo(width-pageW*.38,quoteY+phraseSize*1.45); ctx.lineTo(width+pageW*.38,quoteY+phraseSize*1.45); ctx.stroke();
    const footerY = y + pageH * .93;
    ctx.font = `500 ${Math.max(7,height*.01)}px Inter,Arial,sans-serif`; ctx.fillStyle = ink; ctx.globalAlpha = .66;
    ctx.textAlign = 'left'; ctx.fillText(`DOCUMENT REVIEW · ${String(cfg.title || 'MATCH CUT').toUpperCase()}`,x+pad,footerY);
    ctx.textAlign = 'right'; ctx.fillText(`PAGE ${String(state.page+1).padStart(2,'0')}`,x+pageW-pad,footerY); ctx.globalAlpha = 1;
    ctx.filter = 'none';
    // Seeded paper grain: stable across frames and exports.
    const grain = clamp(cfg.grain,0,100)/100;
    if (grain > 0) {
      let seed = 1741 + state.page * 7919;
      const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      ctx.globalAlpha = grain * .16; ctx.fillStyle = ink;
      const dots = Math.round(120 + grain * 4);
      for (let i=0;i<dots;i++) ctx.fillRect(x+random()*pageW,y+random()*pageH,Math.max(.35,width/2200),Math.max(.35,height/1100));
      ctx.globalAlpha = 1;
    }
    const shade = clamp(cfg.edgeShade,0,60)/100;
    if (shade) { const g=ctx.createRadialGradient(width/2,height/2,height*.12,width/2,height/2,height*.72); g.addColorStop(0,'rgba(45,34,20,0)'); g.addColorStop(1,`rgba(45,34,20,${shade*.42})`); ctx.fillStyle=g; ctx.fillRect(x,y,pageW,pageH); }
    ctx.restore();
  }

  window.MATCH_CUT_MASK_DEFAULTS = DEFAULTS;
  window.matchCutMaskFrameState = frameState;
  window.tplMountMatchCutMaskStage = mount;
  window.stepMatchCutMaskAnimation = step;
  window.drawMatchCutMaskCanvas = drawCanvas;
  window.tplBuildMatchCutMaskInspector = inspector;
})();

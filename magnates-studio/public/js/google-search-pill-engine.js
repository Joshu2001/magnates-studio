/*
 * Google Search Pill · Animated Logo-to-Search Expansion
 * Native HTML/CSS + Canvas2D renderer with deterministic 30fps clock and direct edit mode.
 */
(function () {
  'use strict';

  const ID = 'google-search-pill';
  const DURATION = 4.9;
  const DEFAULTS = {
    query: 'how to add captions to a video',
    backgroundColor: '#f8f8f8',
    pillColor: '#ffffff',
    textColor: '#202124',
    isGradientText: true,
    textAnimation: 'typing', // 'typing' | 'word' | 'fade' | 'instant'
    speed: 1, pillWidth: 540, pillHeight: 68, pillRadius: 34, shadow: 100,
    textSize: 21, cursorColor: '#111111', logoColor: '#4285f4', logoStyle: 'Brand colors',
    logoSize: 44, cursorSize: 36, clickTime: 24, expandTime: 16, clickDepth: 8,
    showCursor: true, showRipple: true, rippleColor: '#5f6368', searchColor: '#202124',
    offsetX: 0,
    offsetY: 0
  };

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n)));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOutCubic = t => {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeColor = (v, fb) => /^#[\da-f]{6}$/i.test(String(v || '')) ? v : fb;
  const getConfig = data => Object.assign({}, DEFAULTS, data || {});

  function animState(time, data) {
    const cfg = getConfig(data);
    const speed = clamp(cfg.speed, 0.25, 4);
    const dur = DURATION / speed;
    const tRaw = Math.max(0, Number(time) || 0);
    const t = (tRaw % dur) / dur;

    const pop = easeOutCubic(clamp(t / 0.14, 0, 1));
    const introScale = 0.72 + 0.28 * pop;
    const introOpacity = pop;

    const click = clamp(cfg.clickTime, 18, 48) / 100;
    const expansion = clamp(cfg.expandTime, 6, 28) / 100;
    const reveal = click + .04 + expansion;
    const cursorMove = easeInOutCubic(clamp((t - 0.10) / (click - .10), 0, 1));
    const cursorOpacity = t < 0.10 ? 0 : t < 0.14 ? (t - 0.10) / 0.04 : t > click + .12 ? Math.max(0, 1 - (t - click - .12) / 0.08) : 1;
    const clickPulse = (t >= click && t <= click + .08) ? Math.sin(((t - click) / 0.08) * Math.PI) : 0;
    const ripple = cfg.showRipple && t >= click && t <= click + .14 ? clamp((t - click) / 0.14, 0, 1) : 0;

    const expand = easeInOutCubic(clamp((t - click - .04) / expansion, 0, 1));
    const logoOpacity = 1 - clamp((t - click - .04) / 0.08, 0, 1);
    const searchIconOpacity = clamp((t - click - .10) / 0.08, 0, 1);

    const typeProg = clamp((t - reveal) / Math.min(.38,1-reveal), 0, 1);
    const query = String(cfg.query ?? DEFAULTS.query);
    let typed = query;
    let textOpacity = 1;
    const mode = cfg.textAnimation || 'typing';
    if (mode === 'typing') {
      typed = query.slice(0, Math.round(typeProg * query.length));
    } else if (mode === 'word') {
      const words = query.split(/\s+/);
      const count = Math.max(0, Math.round(typeProg * words.length));
      typed = words.slice(0, count).join(' ');
    } else if (mode === 'fade') {
      typed = t >= reveal - .02 ? query : '';
      textOpacity = clamp((t - reveal + .02) / 0.22, 0, 1);
    } else if (mode === 'instant') {
      typed = t >= reveal - .02 ? query : '';
    }
    const caretVisible = (mode === 'typing' || mode === 'word') && t >= reveal - .02 && (Math.floor(tRaw * 2.2) % 2 === 0 || t < 0.82);

    return {
      t, introScale, introOpacity, cursorMove, cursorOpacity,
      clickPulse, ripple, expand, logoOpacity, searchIconOpacity,
      typed, textOpacity, caretVisible
    };
  }

  function installStyle() {
    const old = document.getElementById('rg-gsp-style');
    if (old) old.remove();
    const style = document.createElement('style');
    style.id = 'rg-gsp-style';
    style.textContent = `
      .rg-gsp{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:var(--gsp-bg,#f8f8f8);font-family:Inter,-apple-system,BlinkMacSystemFont,Arial,sans-serif;isolation:isolate}
      .rg-gsp__wrap{position:relative;display:grid;place-items:center;transform:translate(var(--gsp-ox,0px),var(--gsp-oy,0px)) scale(var(--gsp-scale,1));opacity:var(--gsp-opacity,1)}
      .rg-gsp__pill{position:relative;height:var(--gsp-height,68px);width:var(--gsp-pill-w,68px);border-radius:var(--gsp-radius,999px);background:var(--gsp-pill-bg,#fff);box-shadow:0 4px 28px rgb(0 0 0 / var(--gsp-shadow,.13));display:flex;align-items:center;overflow:hidden;transform:scale(var(--gsp-click-scale,1))}
      .rg-gsp__logo{position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none}
      .rg-gsp__search{position:absolute;left:22px;top:50%;width:24px;height:24px;transform:translateY(-50%);display:grid;place-items:center;pointer-events:none}
      .rg-gsp__text-wrap{margin-left:60px;margin-right:24px;display:flex;align-items:center;min-width:0;overflow:hidden;white-space:nowrap}
      .rg-gsp__text{font-size:var(--gsp-text-size,21px);font-weight:500;letter-spacing:-.015em;line-height:1.2;color:var(--gsp-text-color,#202124);opacity:var(--gsp-text-opacity,1)}
      .rg-gsp__text.is-gradient{background:linear-gradient(90deg,#4285f4 0%,#ea4335 35%,#fbbc05 65%,#34a853 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
      .rg-gsp__caret{width:2px;height:26px;background:var(--gsp-text-color,#202124);border-radius:1px;margin-left:2px;flex-shrink:0}
      .rg-gsp__ripple{position:absolute;width:68px;height:68px;border-radius:50%;border:2px solid #5f6368;pointer-events:none}
      .rg-gsp__cursor{position:absolute;width:36px;height:36px;pointer-events:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.3));transform-origin:top left}
      .rg-gsp.is-editing{cursor:pointer}
      .rg-gsp.is-editing .rg-gsp__pill{cursor:grab;outline:2px solid #9B6BFF;outline-offset:3px}
      .rg-gsp.is-editing.is-bg-selected{box-shadow:inset 0 0 0 3px #9B6BFF}
    `;
    document.head.appendChild(style);
  }

  const G_LOGO_SVG = `<svg width="44" height="44" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.07 24.07 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
  const SEARCH_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="7" stroke="currentColor" stroke-width="2"/><line x1="15.8" y1="15.8" x2="21.2" y2="21.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const CURSOR_SVG = `<svg width="36" height="36" viewBox="0 0 32 32"><path d="M4 2 L4 22 L9.5 17 L14 28 L17 27 L12.5 16 L20 16 Z" fill="#111" stroke="#fff" stroke-width="0.9"/></svg>`;

  function buildHtml(data) {
    const cfg = getConfig(data);
    return `<div class="rg-gsp" data-gsp-root style="--gsp-bg:${safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor)};--gsp-pill-bg:${safeColor(cfg.pillColor, DEFAULTS.pillColor)};--gsp-text-color:${safeColor(cfg.textColor, DEFAULTS.textColor)}">
      <div class="rg-gsp__wrap" data-gsp-wrap>
        <div class="rg-gsp__ripple" data-gsp-ripple style="opacity:0"></div>
        <div class="rg-gsp__pill" data-gsp-pill>
          <div class="rg-gsp__logo" data-gsp-logo>${G_LOGO_SVG}</div>
          <div class="rg-gsp__search" data-gsp-search style="opacity:0;color:var(--gsp-text-color,#202124)">${SEARCH_SVG}</div>
          <div class="rg-gsp__text-wrap">
            <span class="rg-gsp__text ${cfg.isGradientText ? 'is-gradient' : ''}" data-gsp-text></span>
            <span class="rg-gsp__caret" data-gsp-caret style="opacity:0"></span>
          </div>
        </div>
        <div class="rg-gsp__cursor" data-gsp-cursor style="opacity:0">${CURSOR_SVG}</div>
      </div>
    </div>`;
  }

  function applyPatch(stage, patch) {
    const merged = Object.assign({}, getConfig(window.tplGetContextualData?.(ID)), patch);
    window.tplSetContextualData?.(ID, merged);
    if (window.topCustomizerState?.currentTpl?.id === ID) {
      window.topCustomizerState.duration = DURATION / clamp(merged.speed, 0.25, 4);
    }
    step(stage, Number(window.topCustomizerState?.currentTime || 0), merged);
    return merged;
  }

  function wireDirectEditing(stage) {
    const root = stage && stage.querySelector('[data-gsp-root]');
    if (!root || root.dataset.gspEditWired) return;
    root.dataset.gspEditWired = '1';

    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    root.addEventListener('pointerdown', (e) => {
      if (!root.classList.contains('is-editing')) return;
      const pill = e.target.closest('[data-gsp-pill]');
      if (pill) {
        root.classList.remove('is-bg-selected');
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const cur = getConfig(window.tplGetContextualData?.(ID));
        origX = Number(cur.offsetX || 0);
        origY = Number(cur.offsetY || 0);
        showToolbarFor(stage, pill, 'text', 'Search Pill & Text');
        e.preventDefault();
      } else {
        root.classList.add('is-bg-selected');
        showToolbarFor(stage, root, 'shape', 'Search Background');
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const ox = Math.round(clamp(origX + (e.clientX - startX), -320, 320));
      const oy = Math.round(clamp(origY + (e.clientY - startY), -320, 320));
      applyPatch(stage, { offsetX: ox, offsetY: oy });
    });

    window.addEventListener('pointerup', () => { dragging = false; });

    root.addEventListener('dblclick', (e) => {
      if (!root.classList.contains('is-editing')) return;
      if (e.target.closest('[data-gsp-pill]')) {
        const cur = getConfig(window.tplGetContextualData?.(ID));
        const next = window.prompt('Edit search query:', cur.query);
        if (next !== null && next.trim()) {
          applyPatch(stage, { query: next.trim() });
          const inp = document.querySelector('[data-gsp-field="query"]');
          if (inp) inp.value = next.trim();
        }
      }
    });
  }

  function showToolbarFor(stage, targetEl, variant, objectName) {
    if (!window.RegaarderContextualToolbar || typeof window.RegaarderContextualToolbar.show !== 'function') return;
    try {
      window.RegaarderContextualToolbar.show({
        targetEl,
        variant,
        objectName,
        onAction: (action, payload) => {
          const cur = getConfig(window.tplGetContextualData?.(ID));
          if (action === 'color' && payload?.color) {
            if (objectName === 'Search Background') {
              applyPatch(stage, { backgroundColor: payload.color });
            } else {
              applyPatch(stage, { textColor: payload.color, isGradientText: false });
            }
          } else if (action === 'style') {
            const modes = ['typing', 'word', 'fade', 'instant'];
            const nextMode = modes[(modes.indexOf(cur.textAnimation || 'typing') + 1) % modes.length];
            applyPatch(stage, { textAnimation: nextMode });
          }
        }
      });
    } catch (_) {}
  }

  function setEditMode(stage, enabled) {
    const root = stage && stage.querySelector('[data-gsp-root]');
    if (!root) return;
    root.classList.toggle('is-editing', !!enabled);
    if (!enabled) {
      root.classList.remove('is-bg-selected');
      try { window.RegaarderContextualToolbar?.hide?.(); } catch (_) {}
    } else {
      const pill = root.querySelector('[data-gsp-pill]');
      if (pill) showToolbarFor(stage, pill, 'text', 'Search Pill & Text');
    }
  }

  function mount(stage, data) {
    if (!stage) return;
    installStyle();
    stage.innerHTML = buildHtml(data);
    wireDirectEditing(stage);
    step(stage, 0, data);
  }

  function step(stage, time, data) {
    if (!stage) return;
    const root = stage.querySelector('[data-gsp-root]');
    if (!root) return;
    const cfg = getConfig(data);
    const s = animState(time, cfg);
    const stageW = stage.clientWidth || 720;
    const size = Math.min(1, stageW / 520);
    const pillH = cfg.pillHeight * size;
    const maxPillW = Math.max(pillH,Math.min(cfg.pillWidth * size, stageW * .9));
    const pillW = pillH + (maxPillW - pillH) * s.expand;
    root.style.setProperty('--gsp-height',pillH+'px');
    root.style.setProperty('--gsp-radius',cfg.pillRadius*size+'px');
    root.style.setProperty('--gsp-shadow',cfg.shadow*.0013);
    root.style.setProperty('--gsp-text-size',cfg.textSize*size+'px');
    root.querySelector('.rg-gsp__text-wrap').style.marginLeft=pillH*.88+'px';
    root.querySelector('[data-gsp-ripple]').style.borderColor=safeColor(cfg.rippleColor,DEFAULTS.rippleColor);

    root.style.setProperty('--gsp-bg', safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor));
    root.style.setProperty('--gsp-pill-bg', safeColor(cfg.pillColor, DEFAULTS.pillColor));
    root.style.setProperty('--gsp-text-color', safeColor(cfg.textColor, DEFAULTS.textColor));
    root.style.setProperty('--gsp-text-opacity', s.textOpacity.toFixed(3));
    root.style.setProperty('--gsp-ox', `${Number(cfg.offsetX || 0)}px`);
    root.style.setProperty('--gsp-oy', `${Number(cfg.offsetY || 0)}px`);
    root.style.setProperty('--gsp-scale', s.introScale.toFixed(4));
    root.style.setProperty('--gsp-opacity', s.introOpacity.toFixed(4));
    root.style.setProperty('--gsp-pill-w', `${pillW.toFixed(1)}px`);
    root.style.setProperty('--gsp-click-scale', (1 - s.clickPulse * cfg.clickDepth / 100).toFixed(4));

    const logo = root.querySelector('[data-gsp-logo]');
    if (logo) {
      logo.style.opacity = cfg.logoStyle==='Hidden'?'0':s.logoOpacity.toFixed(3);
      logo.querySelector('svg').style.width=cfg.logoSize*size+'px';
      logo.querySelector('svg').style.height=cfg.logoSize*size+'px';
      logo.querySelectorAll('path').forEach(path=>{
        path.style.fill=cfg.logoStyle==='Single color'?safeColor(cfg.logoColor,DEFAULTS.logoColor):'';
      });
    }
    const search = root.querySelector('[data-gsp-search]');
    if (search) { search.style.opacity = s.searchIconOpacity.toFixed(3); search.style.color=safeColor(cfg.searchColor,DEFAULTS.searchColor); }

    const textEl = root.querySelector('[data-gsp-text]');
    if (textEl) {
      textEl.textContent = s.typed;
      textEl.classList.toggle('is-gradient', !!cfg.isGradientText);
    }
    const caret = root.querySelector('[data-gsp-caret]');
    if (caret) caret.style.opacity = (s.caretVisible && s.searchIconOpacity > 0.5) ? '1' : '0';

    const ripple = root.querySelector('[data-gsp-ripple]');
    if (ripple) {
      ripple.style.opacity = s.ripple > 0 ? (1 - s.ripple).toFixed(3) : '0';
      ripple.style.transform = `scale(${(1 + s.ripple * 0.65).toFixed(3)})`;
    }
    const cursor = root.querySelector('[data-gsp-cursor]');
    if (cursor) {
      const cx = (1 - s.cursorMove) * 110 + 6;
      const cy = (1 - s.cursorMove) * 85 + 8;
      cursor.style.opacity = cfg.showCursor?s.cursorOpacity.toFixed(3):'0';
      const svg=cursor.querySelector('svg');
      svg.style.width=cfg.cursorSize*size+'px';
      svg.style.height=cfg.cursorSize*size+'px';
      svg.querySelector('path').style.fill=safeColor(cfg.cursorColor,DEFAULTS.cursorColor);
      cursor.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${(1 - s.clickPulse * 0.16).toFixed(3)})`;
    }
  }

  function inspector(container, data, panes) {
    if (!container && !panes) return;
    const cfg=getConfig(data);
    const color=(key,label)=>window.tplBuildColorSwatchHtml?.(key,label,safeColor(cfg[key],DEFAULTS[key]))||'';
    const range=(key,label,min,max,unit='')=>`<label class="rm-property"><span>${label}<output>${esc(cfg[key])}${unit}</output></span>
      <input type="range" data-gsp-field="${key}" min="${min}" max="${max}" step="${key==='speed'?'.05':'1'}" value="${esc(cfg[key])}" data-unit="${unit}"></label>`;
    const toggle=(key,label)=>`<label class="rm-property-toggle">${label}<input type="checkbox" data-gsp-field="${key}" ${cfg[key]?'checked':''}></label>`;
    const select=(key,label,options)=>`<label class="rm-property"><span>${label}</span><select data-gsp-field="${key}">
      ${options.map(([value,text])=>`<option value="${value}" ${cfg[key]===value?'selected':''}>${text}</option>`).join('')}</select></label>`;
    const group=(title,body)=>`<section class="rg-inspector-section rm-gsp-controls" data-rm-preserve="true" data-rm-always-open="true"><div class="rg-section-header"><span class="rg-section-title">${title}</span></div>${body}</section>`;
    const blocks={
      content:group('Search text',`<label class="rm-property"><span>Search query</span><input class="rg-input" data-gsp-field="query" type="text" value="${esc(cfg.query)}"></label>`)+
        group('Logo and cursor',select('logoStyle','Opening logo',[['Brand colors','Google colors'],['Single color','Single color'],['Hidden','Hidden']])+range('logoSize','Logo size',18,64,' px')+color('logoColor','Single logo color')+toggle('showCursor','Show cursor')+range('cursorSize','Cursor size',16,64,' px')+color('cursorColor','Cursor color')),
      motion:group('Search animation',select('textAnimation','Text animation',[['typing','Typewriter'],['word','Word by word'],['fade','Smooth fade'],['instant','Instant']])+
        '<div class="rm-gsp-preview"></div>'+range('speed','Playback speed',.25,4,'×')+range('clickTime','Click at',18,48,'%')+range('expandTime','Expansion duration',6,28,'%')+range('clickDepth','Click compression',0,22,'%')),
      look:group('Search pill',range('pillWidth','Expanded width',180,900,' px')+range('pillHeight','Height',42,120,' px')+range('pillRadius','Corner radius',0,60,' px')+
        range('textSize','Text size',12,44,' px')+color('pillColor','Pill color')+toggle('isGradientText','Use gradient text')+color('textColor','Solid text color')+color('searchColor','Search icon color')+color('backgroundColor','Background color')),
      effects:group('Click and depth',toggle('showRipple','Show click ripple')+color('rippleColor','Ripple color')+range('shadow','Pill shadow',0,180,'%'))
    };
    if(container && !panes)container.innerHTML=Object.values(blocks).join('');
    if(panes)for(const [key,html] of Object.entries(blocks))panes[key].insertAdjacentHTML('afterbegin',html);
    const hosts=panes?Object.values(panes):[container];
    const preview=hosts.find(host=>host.querySelector('.rm-gsp-preview'))?.querySelector('.rm-gsp-preview');
    const patch=(key,value)=>{
      cfg[key]=value;
      applyPatch(document.getElementById('tpl-modal-preview-stage'),{[key]:value});
    };
    for(const host of hosts){
      for(const input of host.querySelectorAll('[data-gsp-field]')){
        input.addEventListener('input',()=>{
          const value=input.type==='checkbox'?input.checked:input.type==='range'?input.valueAsNumber:input.value;
          const output=input.closest('label')?.querySelector('output');
          if(output)output.textContent=value+input.dataset.unit;
          patch(input.dataset.gspField,value);
          preview?.refreshSample?.();
        });
      }
      for(const section of host.querySelectorAll('.rm-gsp-controls')){
        window.tplWireColorPickers?.(section,(key,hex)=>{
          patch(key,hex);
          preview?.refreshSample?.();
        });
      }
    }
    if(preview)window.tplMountInspectorSample?.(preview,(ctx,w,h,progress)=>{
      drawCanvas(ctx,w,h,cfg,progress*DURATION/clamp(cfg.speed,.25,4));
    });
  }

  function drawCanvas(ctx, width, height, data, time) {
    if (!ctx || !width || !height) return;
    const cfg = getConfig(data);
    const s = animState(time, cfg);
    const bg = safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor);
    const pillBg = safeColor(cfg.pillColor, DEFAULTS.pillColor);
    const textCol = safeColor(cfg.textColor, DEFAULTS.textColor);

    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = s.introOpacity;
    ctx.translate(width / 2 + Number(cfg.offsetX || 0), height / 2 + Number(cfg.offsetY || 0));
    if (typeof ctx.scale === 'function') ctx.scale(s.introScale, s.introScale);

    const unit = Math.min(width / 720,height / 405);
    const pillH = cfg.pillHeight * unit;
    const maxPillW = Math.max(pillH,Math.min(width * .9,cfg.pillWidth * unit));
    const pillW = pillH + (maxPillW - pillH) * s.expand;
    const r = Math.min(cfg.pillRadius * unit,pillH / 2);
    const x = -pillW / 2;
    const y = -pillH / 2;

    const compression=1-s.clickPulse*cfg.clickDepth/100;
    ctx.scale(compression,compression);
    ctx.shadowColor = 'rgba(0,0,0,'+cfg.shadow*.0013+')';
    ctx.shadowBlur = pillH * 0.35;
    ctx.shadowOffsetY = pillH * 0.06;
    ctx.fillStyle = pillBg;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, pillW, pillH, r);
    } else {
      ctx.rect(x, y, pillW, pillH);
    }
    ctx.fill();
    ctx.shadowColor = 'transparent';

    if(s.ripple>0){
      ctx.globalAlpha=s.introOpacity*(1-s.ripple);
      ctx.strokeStyle=safeColor(cfg.rippleColor,DEFAULTS.rippleColor);
      ctx.lineWidth=2*unit;
      ctx.beginPath();
      ctx.arc(0,0,pillH/2*(1+s.ripple*.65),0,Math.PI*2);
      ctx.stroke();
    }
    if(cfg.logoStyle!=='Hidden' && s.logoOpacity>0 && typeof Path2D==='function'){
      const size=cfg.logoSize*unit;
      ctx.save();
      ctx.globalAlpha=s.introOpacity*s.logoOpacity;
      ctx.translate(-size/2,-size/2);
      ctx.scale(size/48,size/48);
      for(const [,color,path] of G_LOGO_SVG.matchAll(/fill="([^"]+)" d="([^"]+)"/g)){
        ctx.fillStyle=cfg.logoStyle==='Single color'?safeColor(cfg.logoColor,DEFAULTS.logoColor):color;
        ctx.fill(new Path2D(path));
      }
      ctx.restore();
    }
    if(s.searchIconOpacity>0){
      const center=x+pillH*.48;
      const radius=pillH*.10;
      ctx.globalAlpha=s.introOpacity*s.searchIconOpacity;
      ctx.strokeStyle=safeColor(cfg.searchColor,DEFAULTS.searchColor);
      ctx.lineWidth=2*unit;
      ctx.beginPath();
      ctx.arc(center,-unit,radius,0,Math.PI*2);
      ctx.moveTo(center+radius*.7,radius*.7-unit);
      ctx.lineTo(center+radius*1.5,radius*1.5-unit);
      ctx.stroke();
    }
    const fontSize = cfg.textSize * unit;
    ctx.font = `500 ${fontSize}px Inter, Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = s.introOpacity * s.textOpacity;
    if (cfg.isGradientText && typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(x + pillH * 0.85, 0, x + pillW - pillH * 0.3, 0);
      grad.addColorStop(0, '#4285f4');
      grad.addColorStop(0.35, '#ea4335');
      grad.addColorStop(0.65, '#fbbc05');
      grad.addColorStop(1, '#34a853');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = textCol;
    }
    if (s.typed) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x+pillH*.85,y,Math.max(0,pillW-pillH*1.1),pillH);
      ctx.clip();
      ctx.fillText(s.typed, x + pillH * 0.85, 0);
      ctx.restore();
    }
    if(cfg.showCursor && s.cursorOpacity>0 && typeof Path2D==='function'){
      ctx.save();
      ctx.globalAlpha=s.cursorOpacity;
      ctx.translate(((1-s.cursorMove)*110+6)*unit,((1-s.cursorMove)*85+8)*unit);
      const scale=cfg.cursorSize*unit/32*(1-s.clickPulse*.16);
      ctx.scale(scale,scale);
      const path=new Path2D('M4 2 L4 22 L9.5 17 L14 28 L17 27 L12.5 16 L20 16 Z');
      ctx.fillStyle=safeColor(cfg.cursorColor,DEFAULTS.cursorColor);
      ctx.strokeStyle='#fff';
      ctx.lineWidth=.9;
      ctx.fill(path);
      ctx.stroke(path);
      ctx.restore();
    }
    ctx.restore();
  }

  window.GOOGLE_SEARCH_PILL_DEFAULTS = DEFAULTS;
  window.googleSearchPillState = animState;
  window.tplMountGoogleSearchPillStage = mount;
  window.stepGoogleSearchPillAnimation = step;
  window.drawGoogleSearchPillCanvas = drawCanvas;
  window.tplBuildGoogleSearchPillInspector = inspector;
  window.setGoogleSearchPillEditMode = setEditMode;
})();

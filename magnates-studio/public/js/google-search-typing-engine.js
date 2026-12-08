(function () {
  'use strict';

  // Published Google wordmark, without retypesetting or altering its colors.
  const wordmark = new Image();
  wordmark.src = '/assets/search-typing/google-wordmark.png';
  const controls = [
    ['typingSpeedMs', 'Time per character', 20, 160, 1, 42, ' ms'],
    ['startDelay', 'Start delay', 0, 2, .05, .3, ' s'],
    ['finalHold', 'Final hold', 0, 2, .05, .65, ' s'],
    ['searchAngle', 'Angle', -15, 15, .5, -2.5, '°'],
    ['searchScale', 'Scale', 60, 130, 1, 100, '%'],
    ['searchX', 'Horizontal position', -25, 25, 1, 0, '%'],
    ['searchY', 'Vertical position', -25, 25, 1, 0, '%']
  ];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity:'grapheme' }) : null;

  function config(data = {}) {
    const settings = { ...data, query:String(data.query ?? 'how to invest in index funds') };
    for (const [key, , min, max, , fallback] of controls) {
      const value = Number(data[key] ?? fallback);
      settings[key] = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    }
    settings.pageColor = /^#[0-9a-f]{6}$/i.test(data.pageColor) ? data.pageColor : '#b9b5a7';
    settings.searchPose = ['flat','push','tilt'].includes(data.searchPose) ? data.searchPose : 'push';
    return settings;
  }

  function tilt(value) {
    return Math.max(-45, Math.min(45, Number(value) || 0));
  }

  function draw(ctx, width, height, data, time, duration = 3) {
    const settings = config(data);
    const units = segmenter ? Array.from(segmenter.segment(settings.query), item => item.segment) : Array.from(settings.query);
    const seconds = Math.max(.1, Number(duration) || 3);
    const t = Math.max(0, Math.min(seconds, Number(time) || 0));
    const delay = Math.min(settings.startDelay, seconds * .6);
    const hold = Math.min(settings.finalHold, (seconds - delay) * .85);
    const interval = Math.min(settings.typingSpeedMs / 1000, (seconds - delay - hold) / Math.max(1,units.length));
    const typed = Math.min(units.length, Math.max(0, Math.floor((t - delay + 1e-6) / interval)));
    const submit = settings.searchEnter === true && t >= Math.max(delay + interval * units.length, seconds - .14);
    const progress = t / seconds;
    const sceneScale = Math.min(width / 960,height / 540) * settings.searchScale / 100;
    const motionScale = settings.searchPose === 'push' ? .93 + .12 * progress : 1;
    const angle = settings.searchPose === 'flat' ? 0 : settings.searchAngle * (settings.searchPose === 'tilt' ? .85 + .3 * progress : 1);

    ctx.save();
    ctx.fillStyle = settings.pageColor;
    ctx.fillRect(0,0,width,height);
    const pageLight = ctx.createRadialGradient(width*.47,height*.4,0,width*.47,height*.4,Math.max(width,height)*.64);
    pageLight.addColorStop(0,'rgba(255,255,255,.34)');
    pageLight.addColorStop(1,'rgba(106,99,82,.07)');
    ctx.fillStyle = pageLight;
    ctx.fillRect(0,0,width,height);
    ctx.translate(width * (.5 + settings.searchX / 100), height * (.5 + settings.searchY / 100));
    ctx.scale(sceneScale * motionScale, sceneScale * motionScale);
    ctx.rotate(angle * Math.PI / 180);
    // Project the search plane onto the canvas. The page is already painted.
    const pitch = tilt(settings.searchTiltX) * Math.PI / 180;
    const yaw = tilt(settings.searchTiltY) * Math.PI / 180;
    ctx.transform(Math.cos(yaw), 0, Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), 0, 0);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (wordmark.complete && wordmark.naturalWidth) {
      const logoWidth = 248;
      const logoHeight = logoWidth * wordmark.naturalHeight / wordmark.naturalWidth;
      ctx.drawImage(wordmark, -logoWidth / 2, -64 - logoHeight / 2, logoWidth, logoHeight);
    }

    function box(x,y,w,h,r,fill,stroke) {
      ctx.beginPath();
      ctx.roundRect(x,y,w,h,r);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
    }

    box(-280,-12,560,45,22,'rgba(255,255,255,.32)',submit ? '#6183b7' : 'rgba(61,61,54,.21)');
    ctx.strokeStyle = '#747872';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-255,9,5.5,0,Math.PI * 2);
    ctx.moveTo(-251,13);
    ctx.lineTo(-247,17);
    ctx.stroke();

    const right = settings.searchIcons === false ? 259 : 190;
    const inputLeft = -234;
    ctx.font = '19px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#272b29';
    ctx.save();
    ctx.beginPath();
    ctx.rect(inputLeft,-11,right-inputLeft,43);
    ctx.clip();
    const visible = units.slice(0,typed).join('');
    const textWidth = ctx.measureText(visible).width;
    const x = inputLeft - Math.max(0,textWidth - (right-inputLeft-4));
    ctx.fillText(visible,x,11);
    if (!submit && (settings.caretBlink === false || t < delay || Math.floor(t/.45)%2 === 0 || (typed > 0 && typed < units.length))) {
      ctx.fillRect(x+textWidth+2,1,1.4,20);
    }
    ctx.restore();

    const iconsProgress = Math.max(0, Math.min(1, (t - delay - interval * units.length) / .18));
    if (settings.searchIcons !== false && iconsProgress > 0) {
      ctx.save();
      ctx.globalAlpha = iconsProgress;
      box(203,3,22,15,2.5,'rgba(255,255,255,.18)','#626762');
      ctx.fillStyle = '#565c57';
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 5; col++) ctx.fillRect(206 + col * 3.4, 6 + row * 3.2, 2, 1.65);
      }
      ctx.fillRect(209,12.5,10,1.6);
      box(246,1,5,12,2.5,'#527ec4');
      ctx.strokeStyle = '#747872';
      ctx.beginPath();
      ctx.arc(248.5,9,6,0,Math.PI);
      ctx.moveTo(248.5,15);
      ctx.lineTo(248.5,19);
      ctx.stroke();
      ctx.restore();
    }
    const suggestionMode = settings.searchStyle === 'suggestions';
    const suggestions = [settings.suggestion, settings.suggestion2, settings.suggestion3]
      .map(text => String(text ?? '').trim()).filter(Boolean);
    const visibleRows = suggestionMode && !submit && typed >= units.length
      ? suggestions.slice(0, Math.min(suggestions.length, Math.floor((t - delay - interval * units.length) / .12)))
      : [];
    if (visibleRows.length) {
      box(-280,37,560,visibleRows.length * 30 + 12,14,'rgba(255,255,255,.40)','rgba(61,61,54,.18)');
      ctx.save();
      ctx.beginPath();
      ctx.rect(-267,39,532,visibleRows.length * 30 + 8);
      ctx.clip();
      ctx.textAlign = 'left';
      ctx.font = '16px Arial, sans-serif';
      visibleRows.forEach((text,index) => {
        const y = 58 + index * 30;
        ctx.strokeStyle = '#747872';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(-255,y-2,4.5,0,Math.PI * 2);
        ctx.moveTo(-252,y+1);
        ctx.lineTo(-248,y+5);
        ctx.stroke();
        ctx.fillStyle = '#323733';
        ctx.fillText(text,-234,y);
      });
      ctx.restore();
    } else if (settings.searchButtons !== false) {
      ctx.textAlign = 'center';
      ctx.font = '14px Arial, sans-serif';
      box(-103,53,102,30,5,submit ? '#dce6f4' : 'rgba(60,62,56,.07)');
      box(8,53,95,30,5,'rgba(60,62,56,.07)');
      ctx.fillStyle = '#484d48';
      ctx.fillText('Search',-52,68);
      ctx.fillText('Explore',55,68);
    }
    ctx.restore();
  }

  function step(stage, time, data, duration) {
    const canvas = stage?.querySelector('[data-search-typing-canvas]');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(2,window.devicePixelRatio || 1);
    const width = Math.max(1,Math.round(rect.width * scale));
    const height = Math.max(1,Math.round(rect.height * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    canvas.dataset.time = time;
    const interactive = stage.id === 'tpl-modal-preview-stage' && data?.is3DMode === true;
    canvas.style.cursor = interactive ? (canvas.dataset.pointer && canvas.hasPointerCapture(Number(canvas.dataset.pointer)) ? 'grabbing' : 'grab') : '';
    canvas.style.touchAction = interactive ? 'none' : '';
    draw(canvas.getContext('2d'),width,height,data,time,duration);
  }

  function mount(stage, data) {
    if (!stage) return;
    stage.innerHTML = '<canvas data-search-typing-canvas style="position:absolute;inset:0;width:100%;height:100%;display:block" aria-label="Search typing animation"></canvas>';
    step(stage,0,data,window.topCustomizerState?.duration);
    const canvas = stage.firstElementChild;
    if (stage.id === 'tpl-modal-preview-stage') {
      let drag;
      canvas.addEventListener('pointerdown', event => {
        const current = window.tplGetContextualData?.('google') || data;
        if (!current?.is3DMode || event.button !== 0 || drag) return;
        drag = { id:event.pointerId, x:event.clientX, y:event.clientY,
          pitch:tilt(current.searchTiltX), yaw:tilt(current.searchTiltY) };
        canvas.dataset.pointer = event.pointerId;
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = 'grabbing';
        event.preventDefault();
        event.stopPropagation();
      });
      canvas.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        window.tplSetContextualData?.('google',{
          searchTiltX:tilt(drag.pitch - (event.clientY - drag.y) * .24),
          searchTiltY:tilt(drag.yaw + (event.clientX - drag.x) * .24)
        });
      });
      canvas.addEventListener('lostpointercapture', () => {
        drag = null;
        delete canvas.dataset.pointer;
        canvas.style.cursor = window.tplGetContextualData?.('google')?.is3DMode ? 'grab' : '';
      });
    }
    if (!wordmark.complete) wordmark.addEventListener('load', () => {
      if (canvas.isConnected) step(stage, Number(canvas.dataset.time) || 0,
        window.tplGetContextualData?.('google') || data, window.topCustomizerState?.duration);
    }, { once:true });
  }

  function inspector(container, data) {
    const settings = config(data);
    const row = (label,key,field) => '<label style="display:grid;gap:5px"><span>' + label + '</span>' + field + '</label>';
    const sliders = controls.map(([key,label,min,max,step,,unit]) => row(label,key,
      '<input class="rg-range" type="range" data-search-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"><output data-search-readout="'+key+'" data-unit="'+unit+'"></output>')).join('');
    const toggles = [['searchIcons','Search icons'],['searchButtons','Action buttons'],['caretBlink','Blinking caret'],['searchEnter','Press Enter at end']]
      .map(([key,label]) => '<label><input data-search-key="'+key+'" type="checkbox"> '+label+'</label>').join('');
    container.innerHTML = '<details open data-rm-preserve="true" class="motion-effect-controls rg-inspector-section" style="width:100%"><summary>Scene Settings</summary><div style="display:grid;gap:12px;padding-top:12px">' +
      row('Search style','searchStyle','<select data-search-key="searchStyle"><option value="clean">Clean Search</option><option value="suggestions">Search Suggestions</option></select>') +
      row('Search query','query','<input data-search-key="query" type="text">') +
      '<div data-search-suggestions style="display:grid;gap:10px">' +
      ['suggestion','suggestion2','suggestion3'].map((key,index) =>
        row('Suggestion ' + (index + 1),key,'<input data-search-key="' + key + '" type="text">')).join('') +
      '</div>' +
      '<button type="button" data-search-reset-tilt>Reset 3D tilt</button>' +
      row('Page color','pageColor','<input data-search-key="pageColor" type="color">') +
      row('Camera','searchPose','<select data-search-key="searchPose"><option value="tilt">Gentle Tilt</option><option value="flat">Straight On</option><option value="push">Slow Push In</option></select>') +
      sliders + toggles + '</div></details>';
    const suggestionsPanel = container.querySelector('[data-search-suggestions]');
    function showSuggestions(style) {
      suggestionsPanel.style.display = style === 'suggestions' ? 'grid' : 'none';
    }
    showSuggestions(settings.searchStyle);
    container.querySelector('[data-search-reset-tilt]').addEventListener('click', () => {
      window.tplSetContextualData?.('google',{searchTiltX:0,searchTiltY:0});
    });
    for (const field of container.querySelectorAll('[data-search-key]')) {
      const key = field.dataset.searchKey;
      const output = container.querySelector('[data-search-readout="'+key+'"]');
      if (field.type === 'checkbox') field.checked = key === 'searchEnter' ? settings[key] === true : settings[key] !== false;
      else field.value = settings[key] ?? (key === 'searchStyle' ? 'clean' : '');
      if (output) output.textContent = field.value + output.dataset.unit;
      field.addEventListener('input', () => {
        const value = field.type === 'checkbox' ? field.checked : field.type === 'range' ? Number(field.value) : field.value;
        if (output) output.textContent = field.value + output.dataset.unit;
        if (key === 'searchStyle') showSuggestions(value);
        window.tplSetContextualData?.('google',{[key]:value});
      });
    }
  }

  window.GoogleSearchTyping = { draw, step };
  window.tplMountGoogleSearchTypingStage = mount;
  window.stepGoogleSearchTypingAnimation = step;
  window.tplBuildGoogleSearchTypingInspector = inspector;
})();

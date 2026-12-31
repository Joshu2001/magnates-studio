(() => {
  const flash = 'nonlinear-time-flash';
  const mono = 'monochromatic-crushed-grading';
  const decode = 'text-reveal-modifiers';
  const bass = 'subbass-drops-risers';
  const punch = 'anim-punch-zoom';
  const city = '/assets/device-flythrough/city.webp';
  const archive = '/paper_tear_stock_archival_news.jpg';
  const film = 'vintage-film-burn';
  const slide = 'horizontal-scene-reveal';
  const reveal = [
    ['reveal', 'End transition', ['Left slide', 'Off']],
    ['revealAt', 'Slide start', 0, .9, .01, .68],
    ['revealTime', 'Slide duration', .05, .7, .01, .28]
  ];
  const loupe = 'anim-loupe-callout';
  const editorial = [window.EditorialFlash, window.EditorialInterview, window.EditorialStage, window.EditorialMotionTrail, window.EditorialFlythrough].filter(Boolean);
  const renderer = id => editorial.find(module => Object.hasOwn(module.fields, id)) || window.CinematicPlates;
  const supportsEditorial = id => editorial.some(module => Object.hasOwn(module.fields, id));
  const isTypewriter = id => !!window.EditorialStage?.isTypewriter(id);
  const isPaperTemplate = id => id === 'receipt' || isTypewriter(id);
  const usesPlates = id => [punch, film, slide, loupe].includes(id) || supportsEditorial(id);
  const fields = {
    ...Object.assign({}, ...editorial.map(module => module.fields)),
    [flash]: [
      ['direction', 'Time jump', ['Flashback', 'Flashforward']],
      ['motion', 'Transition', ['Diagonal sweep', 'Exposure cut', 'Blur dissolve']],
      ['intensity', 'Flash intensity', 0, 1, .01, .55],
      ['color', 'Flash color', '#fff4de'],
      ['timing', 'Jump point', .15, .85, .01, .45],
      ['width', 'Transition width', .03, .3, .01, .12],
      ['speed', 'Playback rate', .5, 2, .05, 1]
    ],
    [mono]: [
      ['example', 'Preview image', ['Architecture', 'Night street', 'Archive']],
      ['saturation', 'Color saturation', 0, 1, .01, .15],
      ['intensity', 'Monochrome strength', 0, 1, .01, .85],
      ['contrast', 'Contrast', .5, 2, .01, 1.35],
      ['brightness', 'Brightness', .4, 1.5, .01, .88],
      ['vignette', 'Vignette strength', 0, 1, .01, .45],
      ['clouds', 'Moving cloud layer', ['On', 'Off']],
      ['cloudSpeed', 'Cloud drift speed', .1, 2, .05, .45]
    ],
    [decode]: [
      ['title', 'Text', 'DECODE LINES'],
      ['revealStyle', 'Reveal motion', ['Symbol decode', 'Left to right', 'Right to left', 'Center out', 'Word by word', 'Soft fade']],
      ['speed', 'Reveal speed', .5, 3, .05, 1],
      ['fontFamily', 'Typeface', ['Space Mono', 'IBM Plex Mono', 'Inter', 'Playfair Display', 'Arial']],
      ['textColor', 'Text color', '#b2f6df'],
      ['backdrop', 'Moving backdrop', ['Deep fog', 'Digital rain', 'Scanline haze', 'Black studio']],
      ['depthMotion', 'Depth motion', ['Float', 'Approach', 'Recede', 'Still']],
      ['depth', 'Text depth', 0, 1, .01, .38],
      ['exit', 'Ending transition', ['Off', 'Zoom out and flash']],
      ['exitImage', 'Replace ending shot', 'image', null, null, ''],
      ['haze', 'Atmosphere intensity', 0, 1, .01, .55],
      ['backdropSpeed', 'Backdrop speed', .1, 2, .05, .55]
    ],
    [bass]: [
      ['motion', 'Impact motion', ['Recoil', 'Vertical drop', 'Shockwave']],
      ['intensity', 'Impact intensity', 0, 1, .01, .65],
      ['timing', 'Drop point', .15, .8, .01, .55],
      ['decay', 'Decay', .1, .7, .01, .35],
      ['frequency', 'Shake frequency', 1, 16, .5, 7],
      ['bassHz', 'Sub-bass pitch (Hz)', 24, 80, 1, 32],
      ['volume', 'Audio level', 0, 1, .01, .55],
      ['color', 'Impact color', '#ff537b']
    ],
    [loupe]: [
      ['loopStart', 'Loop in', 0, .9, .01, .08],
      ['loopEnd', 'Loop out', .1, 1, .01, .92],
      ['startX', 'Start X', 0, 100, 1, 27],
      ['startY', 'Start Y', 0, 100, 1, 38],
      ['endX', 'End X', 0, 100, 1, 69],
      ['endY', 'End Y', 0, 100, 1, 55],
      ['lensSize', 'Lens diameter', .08, .6, .01, .27],
      ['magnification', 'Magnification', 1, 4, .05, 1.8],
      ['drift', 'Camera drift', 0, 1, .01, .45]
    ],
    [slide]: [
      ...reveal.slice(0, 1),
      ['revealAt', 'Slide start', 0, .9, .01, .28],
      ['revealTime', 'Slide duration', .05, .7, .01, .55]
    ],
    [film]: [
      ['burnMotion', 'Burn direction', ['Left edge', 'Right edge']],
      ['burn', 'Burn intensity', 0, 1, .01, .95],
      ['burnColor', 'Burn color', '#ff6b27'],
      ['cut', 'Scene cut', .15, .85, .01, .53],
      ['burnWidth', 'Burn duration', .04, .35, .01, .22],
      ['fog', 'Fog density', 0, 1, .01, .42],
      ['fogSpeed', 'Fog drift speed', 0, 3, .05, .9],
      ['parallax', 'Parallax amount', 0, 2, .05, 1]
    ],
    [punch]: [
      ['subject', 'Use case', ['Portrait', 'Studio photograph', 'Newspaper', 'Case file']],
      ['pose', 'Portrait pose', ['Turned right', 'Straight on', 'Turn on impact']],
      ['poseAt', 'Pose switch during punch', .1, .9, .01, .55],
      ['cutoutImage', 'Replace straight-on cutout', 'image', null, null, ''],
      ['turnedImage', 'Replace turned cutout', 'image', null, null, ''],
      ['studioImage', 'Replace studio backdrop', 'image', null, null, ''],
      ['studioLook', 'Backdrop look', ['Purple studio', 'Dark purple studio', 'Procedural studio']],
      ['direction', 'Punch direction', ['Centered', 'Punch left', 'Punch right', 'Countermotion right', 'Countermotion left']],
      ['travel', 'Subject travel', 0, 25, .5, 9],
      ['parallax', 'Backdrop travel', 0, 25, .5, 8],
      ['portraitSize', 'Opening subject scale', .6, 1.35, .01, 1],
      ['studioColor', 'Studio color', '#543383'],
      ['outlineGlow', 'Cutout glow radius', 0, 50, 1, 0],
      ['outlineColor', 'Cutout glow color', '#ac85ff'],
      ['outlineShimmer', 'Cutout shimmer speed', 0, 8, .1, 0],
      ['spill', 'Studio color on subject', 0, 1, .01, .24],
      ['lightColor', 'Key light color', '#eee3ff'],
      ['lightIntensity', 'Key light intensity', 0, 1, .01, .24],
      ['lightAngle', 'Key light angle', 0, 360, 1, 330],
      ['shade', 'Subject shadow intensity', 0, 1, .01, .22],
      ['shadeColor', 'Subject shadow color', '#161023'],
      ['edgeColor', 'Vignette color', '#080411'],
      ['edgeStrength', 'Vignette intensity', 0, 1, .01, .28],
      ['edgeRadius', 'Vignette clear area', .05, .75, .01, .40],
      ['portraitImage', 'Replace studio photograph', 'image', null, null, ''],
      ['newspaperImage', 'Replace newspaper', 'image', null, null, ''],
      ['highlight', 'Headline highlight', 0, 1, .05, .33],
      ['highlightX', 'Highlight left', 0, 100, 1, 4],
      ['highlightY', 'Highlight top', 0, 100, 1, 12],
      ['highlightWidth', 'Highlight width', 1, 100, 1, 92],
      ['highlightHeight', 'Highlight height', 1, 40, 1, 7],
      ['pageTravel', 'Newspaper travel', -30, 30, 1, 14],
      ['preZoom', 'Opening creep', 0, .25, .01, .04],
      ['exitImage', 'Replace ending shot', 'image', null, null, ''],
      ['reveal', 'End transition', ['Off', 'Left slide']],
      ...reveal.slice(1, 2),
      ['revealTime', 'Slide duration (seconds)', .1, 4, .05, .55],
      ['seam', 'Slide seam effect', ['Fog', 'Light', 'Fire', 'Off']],
      ['seamStrength', 'Seam opacity', 0, 1, .01, .75],
      ['seamWidth', 'Seam width', .03, .45, .01, .2],
      ['seamTint', 'Seam tint', '#e7edff'],
      ['tilt', 'Punch tilt (degrees)', -25, 25, 1, 0],
      ['sizeAfter', 'Size after punch', .65, 2, .01, 1.2],
      ['settleTime', 'Settle duration (seconds)', .1, 1.5, .05, .45],
      ['edgeStyle', 'Vignette style', ['Dark', 'Light', 'Off']],
      ['zoomTime', 'Zoom duration', .02, .5, .01, .17],
      ['pan', 'Horizontal pan', -15, 15, 1, 0],
      ['motion', 'Zoom motion', ['Snap and settle', 'Hard cut', 'Smooth punch']],
      ['scale', 'Zoom scale', 1, 3, .01, 1.5],
      ['timing', 'Impact point', .05, .7, .01, .22],
      ['bounce', 'Bounce', 0, .25, .01, .08],
      ['x', 'Focus X', 0, 100, 1, 50],
      ['y', 'Focus Y', 0, 100, 1, 38]
    ]
  };
  for (const id of [decode, punch, ...editorial.flatMap(module => Object.keys(module.fields))]) {
    fields[id].push(['zIndex', 'Timeline layer order', 0, 100, 1, 20]);
  }
  function settings(id, draft = window.tplGetContextualData?.(id)?.motionEffect || {}) {
    if (id==='screen-blur' && draft.recording===undefined) {
      const previous=window.tplGetContextualData?.(id)?.screenMediaUrl;
      if(previous && !previous.startsWith('blob:')) draft={...draft,recording:previous};
    }
    if (window.EditorialFlythrough?.fields[id] && draft.flyKeys?.length && !draft.flyPathPicked) {
      draft = {...draft, travelMode:'Recorded path'};
    }
    const alternate = id==='subject-25d-parallax' && draft.scenario==='Testimony reveal'
      ? {title:'THE PRICE',subtitle:'OF SILENCE',stamp:'DESPERATE'}
      : id==='sky-drop-report' ? (window.EditorialStage.skyScenarios[draft.skyScenario] || {}) : {};
    return Object.assign(Object.fromEntries(fields[id].map(([key, , spec, , , initial]) =>
      [key, draft[key] ?? alternate[key] ?? (Array.isArray(spec) ? spec[0] : initial ?? spec)])),
    { impactLayers:draft.impactLayers, handoffExtraLayers:draft.handoffExtraLayers, handoffRemovedLayers:draft.handoffRemovedLayers, flyLayers:draft.flyLayers, flyKeys:draft.flyKeys, viewZoom:draft.viewZoom ?? 1, viewX:draft.viewX ?? 0, viewY:draft.viewY ?? 0,
      viewOriginX:draft.viewOriginX ?? .5, viewOriginY:draft.viewOriginY ?? .5 });
  }
  function sceneDuration(id, base = 2) {
    if (id === 'empire-hall-traverse') return window.EmpireHallTraverse?.duration || 10.63;
    if (id === 'dual-comparison-bars') return window.DualComparisonBars?.duration || 9.5;
    if (id === 'grid-timeline-callout') return window.GridTimelineCallout?.duration || 6.2;
    if (id === 'sunburst-map-train') return window.SunburstMapTrain?.duration || 7.6;
    if (id === 'hands-portal-dossier') return window.HandsPortalDossier?.duration || 18.2;
    if (id === 'price-tag-persuasion') return window.PriceTagPersuasion?.duration || 26.0;
    if (id === 'framed-dollar-carousel') return window.FramedDollarCarousel?.duration || 6.5;
    if (id === 'diagonal-split-partners') return window.DiagonalSplitPartners?.duration || 6.5;
    if (id === 'storefront-sky-drop') return window.StorefrontSkyDrop?.duration || 8.2;
    if (id === 'storefront-cloud-wipe') return window.StorefrontCloudWipe?.duration || 6.2;
    if (id === 'ponzi-zoom-punch') return window.PonziZoomPunch?.duration || 22.8;
    if (id === 'ponzi-desk-collapse') return window.PonziDeskCollapse?.duration || 9.0;
    if (id === 'ponzi-route-pin-map') return window.PonziRoutePinMap?.duration || 5.0;
    if (id === 'ponzi-voyage-italy') return window.PonziVoyageItaly?.duration || 14.9;
    if (id === 'untold-truth-scam') return window.UntoldTruthScam?.duration || 3.55;
    if (id === 'tent-crowd-parallax') return window.TentCrowdParallax?.duration || 11.4;
    if (id === 'sideshow-archive-scroll') return window.SideshowArchiveScroll?.duration || 7.2;
    if (id === 'bethel-origin-reveal') return window.BethelOriginReveal?.duration || 8.2;
    if (id === 'circus-bigtop-quote') return window.BigTopQuote?.duration || 9.5;
    if (id === 'freak-show-phoenix-rise') return window.PhoenixRise?.duration || 5.5;
    if (id === 'freak-show-circus-25d') {
      const fs = settings(id).freakScene;
      if (fs === window.CarnivalArchive.scene) return 18;
      if (window.PhoenixRise && fs === window.PhoenixRise.scene) return window.PhoenixRise.duration || 5.5;
      return 12;
    }
    if (id === 'mask-reveal') return Number(settings(id).irisDuration);
    if (id === 'paper-cutout-transitions') return base * window.EditorialStage.paperTiming(settings(id)).scale;
    if (id === 'tension-text') {
      const c = settings(id);
      return Math.max(base, ((c.heHold + c.lostHold + c.lastHold) / c.wordSpeed + .12) / (1 - c.wordStart));
    }
    if (id === 'flash-frame') {
      const rate = Math.abs(settings(id).rate);
      return rate > 0 ? Math.max(base, 2 / rate) : base;
    }
    if (id !== punch) return base;
    const c = settings(id);
    return c.reveal === 'Left slide' ? Math.max(base, 2 * c.revealAt + c.revealTime + .25) : base;
  }
  function syncDuration(id, root) {
    if (!root || ![punch, 'tension-text', 'flash-frame', 'paper-cutout-transitions', 'mask-reveal', 'freak-show-circus-25d', 'freak-show-phoenix-rise', 'circus-bigtop-quote', 'bethel-origin-reveal', 'sideshow-archive-scroll', 'tent-crowd-parallax', 'empire-hall-traverse', 'dual-comparison-bars', 'grid-timeline-callout', 'sunburst-map-train', 'hands-portal-dossier', 'price-tag-persuasion', 'framed-dollar-carousel', 'diagonal-split-partners', 'storefront-sky-drop', 'storefront-cloud-wipe', 'ponzi-zoom-punch', 'ponzi-desk-collapse', 'ponzi-voyage-italy', 'ponzi-route-pin-map', 'untold-truth-scam'].includes(id)) return;
    const duration = sceneDuration(id, id === 'paper-cutout-transitions' ? 1 : id === 'tension-text' ? 3 : 2);
    root.dataset.duration = duration;
    if (window.topCustomizerState) window.topCustomizerState.duration = duration;
    if (typeof projectScenes !== 'undefined' && projectScenes[activeStoryboardSceneIndex]?.tplId === id) {
      projectScenes[activeStoryboardSceneIndex].duration = duration;
    }
  }
  function bindPreviewFraming(surface, {title,read,change,onOrbitMode}) {
    const stage = surface.closest('#tpl-modal-preview-stage');
    if (!stage) return;
    let drag, originPointer, mode=onOrbitMode?'orbit':'move', origin=[read().viewOriginX ?? .5,read().viewOriginY ?? .5];
    const clampView = (value,min,max) => Math.max(min,Math.min(max,value));
    const active = () => stage.contains(surface) && window.topCustomizerState?.is3DMode
      && !surface.closest('[data-interactive="false"]');
    const host = surface.parentElement;
    if (host && getComputedStyle(host).position === 'static') host.style.position='relative';
    const launcher = document.createElement('button');
    launcher.type='button';
    launcher.className='editorial-framing-launcher';
    launcher.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg><span>Framing</span>';
    launcher.title='Framing tools';
    launcher.setAttribute('aria-label',launcher.title);
    const panel=document.createElement('div');
    panel.className='editorial-zoom-panel';
    panel.hidden=true;
    const text=document.createElement('label');
    text.textContent='Zoom';
    const slider=document.createElement('input');
    Object.assign(slider,{type:'range',min:.4,max:3,step:.01});
    slider.setAttribute('aria-label','Zoom amount');
    const originButton=document.createElement('button');
    originButton.type='button'; originButton.textContent='Set zoom origin';
    const marker=document.createElement('span');
    marker.className='editorial-zoom-origin'; marker.hidden=true;
    marker.setAttribute('aria-hidden','true');
    text.append(slider); panel.append(text,originButton);
    host.append(launcher,panel,marker);
    const defaultTool = onOrbitMode ? 'orbit' : 'move';
    const sync = () => {
      onOrbitMode?.(active() && mode === 'orbit');
      launcher.hidden = !active();
      panel.hidden = !active() || !mode.startsWith('zoom');
      marker.hidden=panel.hidden;
      slider.value=read().viewZoom || 1;
      marker.style.left=origin[0]*100+'%'; marker.style.top=origin[1]*100+'%';
      originButton.setAttribute('aria-pressed',String(mode==='zoom-origin'));
      const originLabel = mode === 'zoom-origin' ? 'Tap the preview' : 'Set zoom origin';
      if (originButton.textContent !== originLabel) originButton.textContent = originLabel;
      surface.style.cursor=!active()?'':['move','orbit'].includes(mode)?'grab':mode==='zoom-origin'?'crosshair':'';
    };
    const zoom = value => {
      const {viewZoom=1,viewX=0,viewY=0}=read();
      const next=clampView(value,.4,3), ratio=next/viewZoom;
      change({viewZoom:next,
        viewOriginX:origin[0],viewOriginY:origin[1],
        viewX:clampView((viewX+.5-origin[0])*ratio+origin[0]-.5,-.8,.8),
        viewY:clampView((viewY+.5-origin[1])*ratio+origin[1]-.5,-.8,.8)});
      sync();
    };
    slider.oninput=()=>zoom(Number(slider.value));
    originButton.onclick=()=>{mode=mode==='zoom-origin'?'zoom-tool':'zoom-origin';sync();};
    const open = point => window.RegaarderContextualToolbar?.showForObject({
      contextType:'template', objectKey:title, label:title, variant:'object3d', anchorElement:surface,
      anchorRect:point?{left:point.x,top:point.y,right:point.x,bottom:point.y,width:0,height:0}:null,
      previewOrbit:!!onOrbitMode,
      previewTool:()=>mode==='zoom-origin'?'zoom-tool':mode,
      previewCommands:command=>{
        if (command==='reset-view') {
          surface.paperMesh?.reset();
          mode=defaultTool; origin=[.5,.5];change({viewZoom:1,viewX:0,viewY:0,viewOriginX:.5,viewOriginY:.5});
        } else if (command==='orbit' && onOrbitMode) {
          mode='orbit';
        } else if (command==='move') {
          mode='move';
        } else if (command==='zoom-tool') {
          mode=mode==='zoom-tool'?defaultTool:'zoom-tool';
        } else if (command==='undo') {
          window.undo?.();
        } else if (command==='redo') {
          window.redo?.();
        } else if (command==='duplicate') {
          const rect=surface.getBoundingClientRect();
          const id=window.topCustomizerState?.currentTpl?.id;
          const duration=window.topCustomizerState?.duration || 3;
          const isPaper=(id === 'deal-term-sheet' || isPaperTemplate(id));
          let source='', duplicateConfig=null;
          if (!isPaper) { try { source=surface.toDataURL('image/png'); } catch (_) {} }
          if (id==='deal-term-sheet') duplicateConfig={paperDocument:{...(window.tplGetContextualData?.(id)||{}),paperDisplay:'overlay'},template:{id}};
          else if (isPaper && window.MotionTemplateEffects?.clip) {
            const tpl=window.topCustomizerState?.currentTpl;
            duplicateConfig=tpl && window.MotionTemplateEffects.clip(tpl,0,duration,{} )?.motionTemplateEffect;
            if(duplicateConfig){
              duplicateConfig.settings={...duplicateConfig.settings,sceneBackdrop:'Paper only'};
              if(isTypewriter(id)) duplicateConfig.settings.look='Typing card';
            }
          }
          if ((source && source.length>1000) || duplicateConfig) {
            const clone=duplicateConfig?document.createElement('canvas'):document.createElement('img');
            if (duplicateConfig) {
              clone.width=id==='deal-term-sheet'?1280:960; clone.height=id==='deal-term-sheet'?720:540;
              const drawCopy=()=>{
                if(!clone.isConnected)return;
                const ctx=clone.getContext('2d');ctx.clearRect(0,0,clone.width,clone.height);
                if(id==='deal-term-sheet') window.renderPaperDocumentOverlay?.(ctx,duplicateConfig.paperDocument,window.topCustomizerState?.currentTime||0,clone.width,clone.height);
                else window.MotionTemplateEffects.draw(ctx,clone.width,clone.height,duplicateConfig,window.topCustomizerState?.currentTime||0,duration);
                requestAnimationFrame(drawCopy);
              };
              requestAnimationFrame(drawCopy);
            } else clone.src=source;
            clone.alt=(title||'Object')+' copy'; clone.dataset.rgStageDuplicate='true'; clone.setAttribute('aria-label',(title||'Object')+' copy');
            clone.style.cssText=`position:absolute;z-index:18;left:${Math.max(0,host.clientWidth*.52)}px;top:${Math.max(0,host.clientHeight*.18)}px;width:46%;height:64%;object-fit:contain;cursor:grab;filter:drop-shadow(0 10px 18px rgba(0,0,0,.35));touch-action:none`;
            host.append(clone);
            let move=null;
            clone.addEventListener('pointerdown',event=>{if(event.button!==0)return;move={x:event.clientX,y:event.clientY,left:parseFloat(clone.style.left)||0,top:parseFloat(clone.style.top)||0};clone.setPointerCapture(event.pointerId);clone.style.cursor='grabbing';event.preventDefault();event.stopPropagation();});
            clone.addEventListener('pointermove',event=>{if(!move||!event.buttons)return;clone.style.left=`${move.left+event.clientX-move.x}px`;clone.style.top=`${move.top+event.clientY-move.y}px`;});
            clone.addEventListener('pointerup',()=>{move=null;clone.style.cursor='grab';});
            clone.addEventListener('click',event=>{event.stopPropagation();window.RegaarderContextualToolbar?.showForObject({contextType:'template',objectKey:'image',label:(title||'Object')+' Copy',variant:'media',anchorElement:clone});});
          }
          return true;
        } else return true;
        sync(); open();
        return true;
      }
    });
    launcher.onclick=event=>{
      event.stopPropagation();
      if (active()) open();
    };
    surface.addEventListener('pointerdown',event=>{
      if (!active() || event.button!==0) return;
      if (mode==='zoom-origin') {
        const rect=surface.getBoundingClientRect();
        origin=[clampView((event.clientX-rect.left)/rect.width,0,1),clampView((event.clientY-rect.top)/rect.height,0,1)];
        mode='zoom-tool'; originPointer=event.pointerId; sync();
        event.stopImmediatePropagation();
        return;
      }
      if (mode==='orbit') {
        drag={id:event.pointerId,x:event.clientX,y:event.clientY,orbit:true};
        return;
      }
      if (mode!=='move') { event.stopPropagation(); open(); return; }
      const {viewX=0,viewY=0} = read();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,viewX,viewY,moved:false};
      surface.setPointerCapture(event.pointerId);
    },true);
    surface.addEventListener('pointermove',event=>{
      if (!active() || mode!=='move' || drag?.id!==event.pointerId || !event.buttons) return;
      const rect=surface.getBoundingClientRect();
      if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>3) drag.moved=true;
      change({viewX:clampView(drag.viewX+(event.clientX-drag.x)/rect.width,-.8,.8),
        viewY:clampView(drag.viewY+(event.clientY-drag.y)/rect.height,-.8,.8)});
      event.preventDefault();
      event.stopImmediatePropagation();
    },true);
    surface.addEventListener('pointerup',event=>{
      if (originPointer===event.pointerId) {
        originPointer=null; event.stopImmediatePropagation(); return;
      }
      if (drag?.id!==event.pointerId) return;
      const wasMoved=drag.orbit ? Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>5 : drag.moved;
      const wasOrbit=drag.orbit;
      drag=null;
      if (!wasMoved) open({x:event.clientX,y:event.clientY}); else if (!wasOrbit) event.stopImmediatePropagation();
    },true);
    surface.addEventListener('pointercancel',()=>{drag=null;});
    surface.addEventListener('wheel',event=>{
      if (!active()) return;
      if (!mode.startsWith('zoom')) {event.stopPropagation();return;}
      event.preventDefault(); event.stopImmediatePropagation();
      zoom((read().viewZoom||1)*Math.exp(-event.deltaY*.001));
    },{passive:false,capture:true});
    stage.editorialFramingDismiss=()=>{
      if (surface.isConnected && mode) {mode=defaultTool;drag=null;sync();}
    };
    stage.editorialFramingSync=sync;
    const modal=stage.closest('#modal-top-template-customizer');
    if (modal && !modal.dataset.editorialFramingKeys) {
      modal.dataset.editorialFramingKeys='true';
      modal.addEventListener('keydown',event=>{
        if (event.key==='Escape') stage.editorialFramingDismiss?.();
      });
    }
    sync();
  }
  window.bindEditorialPreviewFraming = bindPreviewFraming;

  // Other 3D engines keep their own gestures and use the same toolbar entry point.
  const previewStage = document.getElementById('tpl-modal-preview-stage');
  if (previewStage) {
    const fallback = document.createElement('button');
    fallback.type = 'button';
    fallback.className = 'editorial-framing-launcher';
    fallback.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg><span>Framing</span>';
    fallback.title = 'Framing tools';
    fallback.setAttribute('aria-label', fallback.title);
    fallback.hidden = true;
    const findSurface = () => Array.from(previewStage.children).find(node =>
      node !== fallback && node.getBoundingClientRect().width > 0 && getComputedStyle(node).visibility !== 'hidden'
      && !node.matches('button, [aria-hidden="true"]'));
    const refresh = () => {
      previewStage.editorialFramingSync?.();
      const hasLauncher = Array.from(previewStage.querySelectorAll('.editorial-framing-launcher'))
        .some(button => button !== fallback && !button.hidden);
      const edit3D = !!window.topCustomizerState?.is3DMode
        && !previewStage.querySelector('[data-interactive="false"]');
      if (edit3D && !hasLauncher && findSurface()) {
        if (fallback.parentElement !== previewStage) previewStage.append(fallback);
        fallback.hidden = false;
      } else fallback.hidden = true;
    };
    fallback.addEventListener('click', event => {
      event.stopPropagation();
      const surface = findSurface();
      if (!surface) return;
      const rect = fallback.getBoundingClientRect();
      const label = window.topCustomizerState?.currentTpl?.title || 'Layer';
      window.RegaarderContextualToolbar?.showForObject({
        contextType:'template', objectKey:label, label, variant:'object3d',
        anchorElement:surface, anchorRect:rect
      });
    });
    let refreshPending = false;
    const scheduleRefresh = () => {
      if (refreshPending) return;
      refreshPending = true;
      requestAnimationFrame(() => {
        refreshPending = false;
        refresh();
      });
    };
    new MutationObserver(records => {
      const hasNewSurface = records.some(record => [...record.addedNodes, ...record.removedNodes]
        .some(node => node.nodeType === Node.ELEMENT_NODE && node !== fallback));
      if (hasNewSurface) scheduleRefresh();
    }).observe(previewStage, {childList:true, subtree:true});
    document.addEventListener('click', scheduleRefresh, true);
  }

  function isPaperVideoMode() {
    const state = window.topCustomizerState;
    return state?.paperPreviewMode === 'video' ||
      (state?.paperPreviewMode !== '3d' && !state?.is3DMode);
  }

  // Universal backdrops own canvases of their own. Always render the paper
  // effect into its direct canvas, never a canvas nested inside that backdrop.
  const effectCanvas = root => root?.querySelector(':scope > canvas') || null;

  function startPaperPreview(root, host, id) {
    let previousFrame, lastDraw = -1, time = 0, wasVideo;
    const preview = root.paperPreview = {
      time:0, timelineTime:null, manual:false, lastAdvance:-Infinity,
      setTimelineTime(seconds, seek) {
        if (seek) this.manual = true;
        if (window.topCustomizerState?.isPlaying && seconds !== this.timelineTime) {
          this.lastAdvance = performance.now();
        }
        this.timelineTime = seconds;
      }
    };
    function frame(now) {
      if (!root.isConnected) return;
      requestAnimationFrame(frame);
      const state = window.topCustomizerState;
      const video = isPaperVideoMode();
      if (video !== wasVideo) {
        document.querySelectorAll(`[data-paper-effect-controls="${id}"]`).forEach(panel => {
          panel.inert = video;
        });
        wasVideo = video;
      }
      const duration = Number(root.dataset.duration) || 3;
      const elapsed = previousFrame === undefined ? 0 : Math.min(.1, (now - previousFrame) / 1000);
      previousFrame = now;
      const editing = document.activeElement?.matches(
        '.motion-effect-controls :is(input, textarea, select), #tpl-modal-preview-stage [contenteditable="true"]'
      );
      // Like the Deal Term Sheet, keep a local animation clock when there
      // is no advancing transport. A playback flag alone supplies no frames.
      const transportAdvancing = state?.isPlaying && now - preview.lastAdvance < 180;
      if (video) {
        time = (time + elapsed) % duration;
      } else if (transportAdvancing || (preview.manual && !state?.isPlaying)) {
        time = Math.max(0, Math.min(duration, preview.timelineTime ?? 0));
      } else if (!editing) {
        time = (time + elapsed) % duration;
      }
      preview.time = time;
      if (!effectCanvas(root)?.paperMesh?.active() && now - lastDraw >= 1000 / 30) {
        lastDraw = now;
        step(host, id, time);
      }
    }
    requestAnimationFrame(frame);
  }

  function stepEditorTimeline(host, id, seconds, seek = false) {
    const root = host?.querySelector('.motion-template-effect');
    if (root?.paperPreview) root.paperPreview.setTimelineTime(seconds, seek);
    else step(host, id, seconds);
  }

  async function mountPaperMesh(surface, tpl, orbitEnabled) {
    const THREE = window.THREE;
    if (!THREE || !surface.isConnected) return;
    const { width, height } = surface;
    const ink = document.createElement('canvas');
    ink.width = width;
    ink.height = height;
    const inkContext = ink.getContext('2d');
    const backdrop = surface.getContext('2d');

    let webgl;
    try {
      webgl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    } catch (err) {
      console.warn('Paper WebGL preview unavailable', err);
      return;
    }
    webgl.setSize(width, height, false);
    webgl.outputEncoding = THREE.sRGBEncoding;
    webgl.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:2';
    webgl.domElement.hidden = true;
    surface.after(webgl.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, -0.15, 1 / Math.tan(THREE.MathUtils.degToRad(35 / 2)));

    let controls = null;
    if (typeof THREE.OrbitControls === 'function') {
      controls = new THREE.OrbitControls(camera, surface);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = true;
      controls.saveState();
    }

    const texture = new THREE.CanvasTexture(ink);
    texture.encoding = THREE.sRGBEncoding;
    const geometry = new THREE.PlaneGeometry(2 * width / height, 2, 32, 40);
    const positions = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    let wasVideo, lastFrame = -Infinity;
    const active = () => !webgl.getContext().isContextLost();
    const drawFlat = () => {
      const root = surface.parentElement;
      if (!root) return;
      backdrop.clearRect(0, 0, width, height);
      renderer(tpl.id).draw(backdrop, width, height, tpl, settings(tpl.id),
        Number(root.dataset.time || 0), Number(root.dataset.duration) || 3);
    };
    webgl.domElement.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      webgl.domElement.hidden = true;
      drawFlat();
    });

    function frame(now) {
      if (!surface.isConnected) {
        controls?.dispose();
        geometry.dispose();
        material.dispose();
        texture.dispose();
        webgl.dispose();
        return;
      }
      requestAnimationFrame(frame);
      const usable = active();
      const video = isPaperVideoMode();
      if (controls) {
        controls.enabled = usable && !video && orbitEnabled();
        if (video && wasVideo === false) controls.reset();
      }
      wasVideo = video;
      webgl.domElement.hidden = !usable;
      if (!usable) {
        lastFrame = -Infinity;
        return;
      }
      const duration = Number(surface.parentElement.dataset.duration) || 3;
      if (now - lastFrame >= 1000 / 30) {
        lastFrame = now;
        const time = surface.parentElement.paperPreview?.time ?? 0;
        const c = settings(tpl.id);
        inkContext.clearRect(0, 0, width, height);
        renderer(tpl.id).draw(inkContext, width, height, tpl, { ...c, foregroundPass: true }, time, duration);
        texture.needsUpdate = true;

        const held = isTypewriter(tpl.id) || c.motion === 'Still';
        const bend = held ? 0 : Math.max(0.18, Math.min(1, c.bend || 0.45)) * 0.22;
        for (let i = 0; i < positions.count; i++) {
          const u = uv.getX(i);
          const v = uv.getY(i);
          const wave = Math.sin(v * Math.PI) * Math.sin(time * 2.1 + v * 4 + u * 1.4);
          positions.setZ(i, bend * wave);
        }
        positions.needsUpdate = true;

        // Subtle 3D tilt & float so the paper reads unmistakably in 3D space
        mesh.rotation.x = isTypewriter(tpl.id) ? 0 : held ? -0.14 : -0.16 + Math.sin(time * 1.2) * 0.06;
        mesh.rotation.y = isTypewriter(tpl.id) ? 0 : held ? 0.10 : Math.sin(time * 0.9) * 0.14;
        mesh.position.z = held ? 0 : Math.sin(time * 1.1) * 0.08;

        controls?.update();
        webgl.render(scene, camera);
        backdrop.clearRect(0, 0, width, height);
        renderer(tpl.id).draw(backdrop, width, height, tpl, { ...c, backdropPass: true }, time, duration);
      } else {
        controls?.update();
        webgl.render(scene, camera);
      }
    }
    surface.paperMesh = { active, reset: () => controls?.reset() };
    requestAnimationFrame(frame);
  }

  function mount(host, tpl) {
    const root = document.createElement('div');
    root.className = 'motion-template-effect';
    root.dataset.effect = tpl.id;
    root.dataset.duration = String(tpl.previewDuration || parseFloat(tpl.timeToApply) || 2);
    if (['paper-cutout-transitions', 'freak-show-circus-25d', 'freak-show-phoenix-rise', 'circus-bigtop-quote', 'bethel-origin-reveal', 'sideshow-archive-scroll', 'tent-crowd-parallax', 'empire-hall-traverse', 'dual-comparison-bars', 'grid-timeline-callout', 'sunburst-map-train', 'hands-portal-dossier', 'price-tag-persuasion', 'framed-dollar-carousel', 'diagonal-split-partners', 'storefront-sky-drop', 'storefront-cloud-wipe', 'ponzi-zoom-punch', 'ponzi-desk-collapse', 'ponzi-voyage-italy', 'ponzi-route-pin-map', 'untold-truth-scam'].includes(tpl.id)) {
      root.dataset.duration = sceneDuration(tpl.id, Number(root.dataset.duration));
    }
    const media = [punch, mono].includes(tpl.id) ? tpl.defaultImage : tpl.secondaryImage || tpl.defaultImage;
    if (usesPlates(tpl.id)) {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      const galleryCard=host.closest('.home-tpl-card');
      const bounds=galleryCard && host.getBoundingClientRect();
      canvas.height = bounds?.width && bounds.height
        ? Math.max(240,Math.round(960*bounds.height/bounds.width))
        : 540;
      canvas.style.cssText = 'width:100%;height:100%;object-fit:cover';
      root.motionTemplate = tpl;
      root.append(canvas);
      requestAnimationFrame(()=>{
        if (!canvas.closest('#tpl-modal-preview-stage')) return;
        const paper = isPaperTemplate(tpl.id);
        let orbit = false;
        bindPreviewFraming(canvas, {
          title:tpl.title,
          onOrbitMode:paper ? enabled=>{orbit=enabled;} : undefined,
          read:()=>settings(tpl.id),
          change:patch=>{
            const draft = window.tplGetContextualData(tpl.id)?.motionEffect || {};
            window.tplSetContextualData(tpl.id,{motionEffect:{...draft,...patch}});
            step(host,tpl.id,Number(root.dataset.time || 0));
          }
        });
        if (paper) {
          startPaperPreview(root, host, tpl.id);
          mountPaperMesh(canvas, tpl, ()=>orbit).catch(error=>{
            console.warn('Paper WebGL preview unavailable', error);
          });
        }
        if (tpl.id === 'carnival-archive-reveal' || tpl.id === 'freak-show-circus-25d') {
          let dragTarget = null;
          let lastX = 0, lastY = 0;
          canvas.addEventListener('pointerdown', ev => {
            if (!window.topCustomizerState?.is3DMode) return;
            const cur = settings(tpl.id);
            if (!window.CarnivalArchive?.matches(tpl.id, cur)) return;
            const r = canvas.getBoundingClientRect();
            const nx = (ev.clientX - r.left) / r.width;
            const ny = (ev.clientY - r.top) / r.height;
            const dur = Number(root.dataset.duration || 18);
            const prog = clamp(Number(root.dataset.time || 0) / Math.max(0.01, dur));
            const hit = window.CarnivalArchive.hitTest?.(cur, prog, nx, ny);
            if (!hit) return;
            if (hit.kind === 'frame') {
              const frameSel = document.querySelector('[aria-label="Photo frame style"]');
              if (frameSel) {
                frameSel.closest('.rg-inspector-pane')?.scrollIntoView?.({ block: 'nearest' });
                frameSel.focus();
              }
              return;
            }
            dragTarget = hit; lastX = nx; lastY = ny;
            canvas.setPointerCapture?.(ev.pointerId);
            ev.stopPropagation();
          });
          canvas.addEventListener('pointermove', ev => {
            if (!dragTarget) return;
            const r = canvas.getBoundingClientRect();
            const nx = (ev.clientX - r.left) / r.width;
            const ny = (ev.clientY - r.top) / r.height;
            const ddx = Math.round((nx - lastX) * 100);
            const ddy = Math.round((ny - lastY) * 100);
            if (!ddx && !ddy) return;
            lastX = nx; lastY = ny;
            const draft = window.tplGetContextualData(tpl.id)?.motionEffect || {};
            const cur = settings(tpl.id);
            const patch = {};
            if (dragTarget.kind === 'spectator') {
              const kx = `archive-layer-${dragTarget.id}-${dragTarget.mode === 'start' ? 'dx' : 'x'}`;
              const ky = `archive-layer-${dragTarget.id}-${dragTarget.mode === 'start' ? 'dy' : 'y'}`;
              patch[kx] = (cur[kx] ?? 0) + ddx;
              patch[ky] = (cur[ky] ?? 0) + ddy;
            } else if (dragTarget.kind === 'headline') {
              const ky = dragTarget.mode === 'start' ? 'archiveTitleStartY' : 'archiveTitleEndY';
              patch[ky] = clamp((cur[ky] ?? 55) + ddy, 25, 90);
            }
            window.tplSetContextualData(tpl.id, { motionEffect: { ...draft, ...patch } });
            for (const [k, v] of Object.entries(patch)) {
              const inp = document.getElementById('motion-effect-' + k);
              if (inp) inp.value = v;
            }
            step(host, tpl.id, Number(root.dataset.time || 0));
          });
          const endDrag = () => { dragTarget = null; };
          canvas.addEventListener('pointerup', endDrag);
          canvas.addEventListener('pointercancel', endDrag);
        }
      });
      if (tpl.id==='speaker-quote-card') canvas.addEventListener('click',event=>{
        if (!canvas.closest('#tpl-modal-preview-stage')) return;
        const bounds=canvas.getBoundingClientRect();
        const x=(event.clientX-bounds.left)/bounds.width;
        const y=(event.clientY-bounds.top)/bounds.height;
        const key=y>=.49?'speakerQuote':x<.28?'quotePortrait':y<.32?'speakerName':'speakerRole';
        const field=document.getElementById('motion-effect-'+key);
        if(!field) return;
        if(field.type==='file') field.click();
        else {
          field.scrollIntoView({block:'nearest'});
          field.focus();
          field.select();
        }
      });
      if (['split', 'split-reveal'].includes(tpl.id)) {
        let drag = null;
        canvas.addEventListener('pointerdown', event => {
          if (!root.closest('#tpl-modal-preview-stage') || !window.topCustomizerState?.is3DMode) return;
          drag = event.pointerId; canvas.setPointerCapture(drag);
          if (window.topCustomizerState) window.topCustomizerState.isPlaying = false;
          event.preventDefault();
        });
        const move = event => {
          if (drag !== event.pointerId) return;
          const c = settings(tpl.id);
          const rect = canvas.getBoundingClientRect();
          const a = ({'Left to right':0,'Right to left':180,'Top to bottom':90,'Bottom to top':-90,Diagonal:c.angle})[c.direction]*Math.PI/180;
          const x=Math.cos(a), y=Math.sin(a);
          const p=clamp(.5+((event.clientX-rect.left-rect.width/2)*x+(event.clientY-rect.top-rect.height/2)*y)/(Math.abs(x)*rect.width+Math.abs(y)*rect.height));
          const key=c.dragTarget==='End'?'end':'start';
          window.tplSetContextualData(tpl.id,{motionEffect:{...(window.tplGetContextualData(tpl.id)?.motionEffect || {}),[key]:p}});
          const input=document.getElementById('motion-effect-'+key);
          if(input) {input.value=p; if(input.previousElementSibling?.tagName==='OUTPUT') input.previousElementSibling.textContent=p.toFixed(2);}
          step(host,tpl.id,key==='start'?0:Number(root.dataset.duration),false,{...c,start:p,end:p});
        };
        canvas.addEventListener('pointermove',move);
        canvas.addEventListener('pointerup',event=>{move(event);drag=null;});
        canvas.addEventListener('pointercancel',()=>{drag=null;});
      }
      if (window.EditorialInterview?.supports(tpl.id)) {
        canvas.addEventListener('click', () => {
          if (!root.closest('#tpl-modal-preview-stage') || !window.topCustomizerState?.is3DMode) return;
          const field = document.getElementById(tpl.id === 'interview-cutin' ? 'motion-effect-subjectName' : 'motion-effect-text');
          field?.focus();
          field?.select();
        });
      }
    } else if (tpl.id === decode) {
      const ending = document.createElement('img');
      ending.className = 'motion-decode-ending';
      ending.alt = '';
      ending.hidden = true;
      root.append(ending);
      const title = document.createElement('span');
      title.className = 'motion-decode-title';
      title.textContent = 'DECODE LINES';
      title.tabIndex = 0;
      title.title = 'Enable editing, then click to edit this title';
      const toolbar = document.createElement('div');
      toolbar.className = 'motion-decode-toolbar';
      toolbar.hidden = true;
      toolbar.setAttribute('aria-label', 'Decode text formatting');
      for (const [key, name, choices] of fields[decode].filter(([key]) => ['fontFamily', 'textColor'].includes(key))) {
        const control = document.createElement(Array.isArray(choices) ? 'select' : 'input');
        control.setAttribute('aria-label', name);
        if (Array.isArray(choices)) {
          for (const choice of choices) control.add(new Option(choice));
        } else control.type = 'color';
        control.addEventListener('input', () => {
          const next = {...settings(decode), [key]: control.value};
          window.tplSetContextualData?.(decode, {motionEffect: next});
          const sidebar = document.getElementById(`motion-effect-${key}`);
          if (sidebar) sidebar.value = control.value;
          step(host, decode, Number(root.dataset.time || 0));
        });
        control.dataset.key = key;
        toolbar.append(control);
      }
      const edit = () => {
        if (!root.closest('#tpl-modal-preview-stage') || !window.topCustomizerState?.is3DMode) return;
        const current = settings(decode);
        for (const control of toolbar.children) control.value = current[control.dataset.key];
        toolbar.hidden = false;
        title.textContent = current.title;
        title.contentEditable = 'true';
        title.focus();
      };
      title.addEventListener('click', edit);
      title.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          if (title.isContentEditable) title.blur();
          else edit();
        }
      });
      root.addEventListener('focusout', event => {
        if (!root.contains(event.relatedTarget)) toolbar.hidden = true;
      });
      root.append(toolbar);
      title.addEventListener('blur', () => {
        title.contentEditable = 'false';
        const text = title.textContent.trim().slice(0, 80) || 'DECODE LINES';
        const current = settings(decode);
        current.title = text;
        window.tplSetContextualData?.(decode, {motionEffect: current});
        title.textContent = text;
      });
      root.append(title);
    } else {
      const sources = tpl.id === flash ? [tpl.defaultImage || city, tpl.secondaryImage || archive] : [media];
      for (const src of sources.filter(Boolean)) {
        const image = new Image();
        image.alt = '';
        image.src = src;
        if (tpl.id === mono) image.dataset.architecture = src;
        root.append(image);
      }
      if (tpl.id === mono) {
        const clouds = document.createElement('b');
        clouds.className = 'motion-mono-clouds';
        root.append(clouds);
      }
      root.append(document.createElement('i'));
    }
    host.replaceChildren(root);
    step(host, tpl.id, 0);
  }
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
  function bindFlyCamera(root, canvas, host, id) {
    if (root.flyCameraBound) return;
    root.flyCameraBound = true;
    root.style.touchAction = 'none';
    let drag;
    const hitAt = event => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * canvas.width;
      const y = (event.clientY - rect.top) / rect.height * canvas.height;
      return [...root.flyFrame.hits].reverse().find(item => Math.abs(item.x - x) <= item.width / 2 && Math.abs(item.y - y) <= item.height / 2);
    };
    const active = () => window.topCustomizerState?.is3DMode && !window.topCustomizerState.isPlaying && root.flyFrame;
    const refresh = () => step(host, id, Number(root.dataset.time || 0));
    root.addEventListener('wheel', event => {
      if (!active() || event.target.closest('[data-flythrough-route]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.shiftKey) root.flyZoom = Math.max(.35, Math.min(3, (root.flyZoom || 1) * Math.exp(-event.deltaY * .002)));
      else {
        root.flyCamera = [...root.flyFrame.camera];
        root.flyCamera[2] -= Math.sign(event.deltaY) * .65;
      }
      root.flyRecordSample?.();
      refresh();
    }, {capture: true, passive: false});
    root.addEventListener('pointerdown', event => {
      if (!active() || event.button !== 0 || event.target.closest('button,[data-flythrough-route]')) return;
      event.stopImmediatePropagation();
      drag = {id:event.pointerId, x:event.clientX, y:event.clientY, camera:[...root.flyFrame.camera]};
      if (root.flyTool !== 'hand' && !root.flyRecordSample) {
        const hit = hitAt(event);
        if (hit && !hit.object.key.includes(':')) drag.hit = hit;
        root.flySelected = hit?.object.key;
        root.dispatchEvent(new Event('fly-layer-selected'));
        refresh();
      }
      root.setPointerCapture(event.pointerId);
    }, true);
    root.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId || !active()) return;
      event.stopImmediatePropagation();
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) < 4 && !drag.moved) return;
      drag.moved = true;
      if (drag.hit) {
        const rect = canvas.getBoundingClientRect();
        const {object, scale} = drag.hit;
        const draft = window.tplGetContextualData(id)?.motionEffect || {};
        root.flyDragLayers = {...draft.flyLayers, [object.key]: {...draft.flyLayers?.[object.key],
          x:object.x + dx * canvas.width / rect.width / scale,
          y:object.y + dy * canvas.height / rect.height / scale}};
        refresh();
        return;
      }
      const factor = 8 / Math.max(1, canvas.getBoundingClientRect().width);
      root.flyCamera = [drag.camera[0] - dx * factor, drag.camera[1] - dy * factor, drag.camera[2]];
      root.flyRecordSample?.();
      refresh();
    }, true);
    root.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId) return;
      event.stopImmediatePropagation();
      if (drag.hit && root.flyDragLayers) {
        const previous = window.tplGetContextualData(id)?.motionEffect || {};
        window.tplSetContextualData(id, {motionEffect:{...previous, flyLayers:root.flyDragLayers}});
        root.flyDragLayers = null;
        root.dispatchEvent(new Event('fly-layer-selected'));
      } else if (!drag.moved && active() && root.flyTool === 'hand') {
        const hit = hitAt(event);
        if (hit) {
          root.flyCamera = [hit.object.x, hit.object.y, hit.object.z - 4.2];
          root.flyRecordSample?.();
        }
      }
      refresh();
      drag = null;
    }, true);
    root.addEventListener('lostpointercapture', () => { drag = null; if (root.flyDragLayers) {root.flyDragLayers = null; refresh();} });
  }

  function bindImpactSelection(root, canvas, host, id) {
    if (root.impactSelection) return;
    const box = document.createElement('div');
    box.className = 'rg-stage-selection-box';
    box.style.cssText = 'position:absolute;pointer-events:none;z-index:12;box-sizing:border-box';
    box.hidden = true;
    const handle = document.createElement('span');
    handle.className = 'rg-stage-selection-handle';
    handle.style.cssText='position:absolute;cursor:nwse-resize;pointer-events:auto';
    handle.title='Resize selected layer';
    box.append(handle);
    root.append(box);
    root.impactSelection = box;
    let drag;
    function commit(layers) {
      const draft = window.tplGetContextualData(id)?.motionEffect || {};
      window.tplSetContextualData(id, {motionEffect:{...draft, impactLayers:layers}});
    }
    const hitPixel = document.createElement('canvas');
    hitPixel.width = hitPixel.height = 1;
    const hitContext = hitPixel.getContext('2d', {willReadFrequently:true});
    function hitsLayer(layer, x, y) {
      if (!layer.visible || (layer.hit && !layer.hit(x,y))) return false;
      const dx = x-layer.x, dy = y-layer.y;
      if (Math.abs(dx) > layer.width/2 || Math.abs(dy) > layer.height/2) return false;
      const image = layer.image;
      if (!(image instanceof HTMLImageElement) || !image.naturalWidth || !hitContext || layer.rotation) return true;
      const px = Math.min(image.naturalWidth-1, Math.floor((dx/layer.width+.5)*image.naturalWidth));
      const py = Math.min(image.naturalHeight-1, Math.floor((dy/layer.height+.5)*image.naturalHeight));
      try {
        hitContext.clearRect(0,0,1,1);
        hitContext.drawImage(image,px,py,1,1,0,0,1,1);
        return hitContext.getImageData(0,0,1,1).data[3] > 16;
      } catch {
        hitPixel.width = 1;
        return true;
      }
    }
    function getBethelLayerSpec(layerId) {
      const specs = {
        'year-1810': { label: 'Year / Title', toggle: null, text: 'boYear', textDef: '1810', font: 'boYearFont', fontDef: 'Bethel Glow Script', size: ['boYearSize', 'Size', 0.4, 2.4, 0.05, 1.0], width: ['boYearThickness', 'Thickness', 0.4, 2.6, 0.05, 1.0], anim: 'boYearAnim', animDef: 'Write-On Pen', color: 'boYearColor', colorDef: '#fbe178', opacity: 'boYearOpacity', opacityDef: 1.0 },
        'location-caption': { label: 'Location Caption', toggle: null, text: 'boLocation', textDef: 'CONNECTICUT, BETHEL', font: 'boLocationFont', fontDef: 'Bethel Caption Brush', size: ['boLocationSize', 'Size', 0.4, 2.4, 0.05, 1.0], anim: 'boLocationAnim', animDef: 'Write-On Pen', color: 'boLocationColor', colorDef: '#fff5d6', opacity: 'boLocationOpacity', opacityDef: 1.0 },
        'card-border': { label: 'Card Frame Border', toggle: 'boBorderOn', color: 'boBorderColor', colorDef: '#fffdf6', opacity: 'boBorderOpacity', opacityDef: 0.94, width: ['boBorderWidth', 'Thickness', 0, 24, 0.5, 3.8], shape: 'boCardShape' },
        'cow-field-card': { label: 'Cow Field Card', toggle: 'boCowCardOn', color: 'boCowTint', colorDef: '#ffffff', opacity: 'boCowCardOpacity', opacityDef: 1.0, shape: 'boCardShape' },
        'cow-sweep-fx': { label: 'Sepia Brush Sweep', toggle: 'boSweepOn', color: 'boSweepColor', colorDef: '#181008', opacity: 'boSweepOpacity', opacityDef: 0.94 },
        'red-x-accent': { label: 'Red X Accent', toggle: 'boRedXOn', color: 'boRedXColor', colorDef: '#dc3b3b', opacity: 'boRedXOpacity', opacityDef: 0.96, width: ['boRedXWidth', 'Width', 0.4, 3.0, 0.05, 1.0] },
        'red-eye-bar': { label: 'Red Eye Bar', toggle: 'boRedEyeBarOn', color: 'boEyeBarColor', colorDef: '#dc3b3b', opacity: 'boEyeBarOpacity', opacityDef: 0.96, width: ['boEyeBarWidth', 'Width', 0.4, 3.0, 0.05, 1.0] },
        'sky-clouds': { label: 'Sky & Clouds', color: 'boSkyTint', colorDef: '#ffffff', opacity: 'boCloudOpacity', opacityDef: 0.22 },
        'horizon-sky': { label: 'Horizon Sky', color: 'boSkyTint', colorDef: '#ffffff', opacity: 'boCloudOpacity', opacityDef: 0.22 },
        'oak-branch-left': { label: 'Left Branch', toggle: 'boBranchesOn', color: 'boBranchTint', colorDef: '#ffffff', opacity: 'boBranchOpacity', opacityDef: 0.90 },
        'oak-branch-right': { label: 'Right Branch', toggle: 'boBranchesOn', color: 'boBranchTint', colorDef: '#ffffff', opacity: 'boBranchOpacity', opacityDef: 0.90 },
        'oak-branch-left-b': { label: 'Garden Left Branch', toggle: 'boBranchesOn', color: 'boBranchTint', colorDef: '#ffffff', opacity: 'boBranchOpacity', opacityDef: 0.90, blur: ['boBranchBlur', 'Blur', 0, 16, 0.5, 6.5] },
        'oak-branch-right-b': { label: 'Garden Right Branch', toggle: 'boBranchesOn', color: 'boBranchTint', colorDef: '#ffffff', opacity: 'boBranchOpacity', opacityDef: 0.90, blur: ['boBranchBlur', 'Blur', 0, 16, 0.5, 6.5] },
        'boy-portrait': { label: 'Hero Boy Portrait', color: 'boBoyTint', colorDef: '#ffffff', opacity: 'boBoyOpacity', opacityDef: 1.0 },
        'wildflowers': { label: 'Wildflowers Foreground', color: 'boFlowersTint', colorDef: '#ffffff', opacity: 'boFlowersOpacity', opacityDef: 1.0, blur: ['boFlowersBlur', 'Blur', 0, 26, 0.5, 19.5] },
        'attic-veil': { label: 'Attic Cloud Veil', toggle: 'boAtticVeilOn', color: 'boAtticVeilColor', colorDef: '#10100d' },
        'gold-coins': { label: 'Gold Coin Stacks', toggle: 'boCoinsOn', color: 'boCoinsTint', colorDef: '#ffffff', opacity: 'boCoinsOpacity', opacityDef: 1.0, blur: ['boCoinsBlur', 'Depth Blur', 0, 3.5, 0.1, 1.0] }
      };
      return specs[layerId] || null;
    }

    function openBethelQuickEditor(hit) {
      let pop = document.getElementById('rg-bo-quick-editor');
      if (!hit) {
        if (pop) pop.remove();
        return;
      }
      const spec = getBethelLayerSpec(hit.id);
      if (!spec) {
        if (pop) pop.remove();
        return;
      }
      const UI = window.RgInspectorUI;
      UI?.ensureStyles?.();
      if (!pop) {
        pop = document.createElement('div');
        pop.id = 'rg-bo-quick-editor';
        pop.className = 'rg-custom-layer-inspector rg-inspector-shell';
        pop.setAttribute('data-rm-preserve', 'true');
        // Calm 60-30-10 neutral panel matching native Studio Inspector, above modal (100010) & toolbar (100045)
        pop.style.cssText = 'position:fixed;z-index:100200;width:248px;max-height:min(420px,calc(100vh - 120px));overflow-y:auto;background:#111116;border:1px solid #262332;border-radius:12px;padding:12px 13px;color:#edebf2;font:12px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,0.74);display:flex;flex-direction:column;gap:11px;box-sizing:border-box;';
        for (const evName of ['pointerdown', 'mousedown', 'click']) {
          pop.addEventListener(evName, ev => ev.stopPropagation());
        }
        document.body.appendChild(pop);
        window.addEventListener('keydown', ev => { if (ev.key === 'Escape') { document.getElementById('rg-bo-quick-editor')?.remove(); } });
        document.addEventListener('pointerdown', ev => {
          const el = document.getElementById('rg-bo-quick-editor');
          if (!el) return;
          const t = ev.target;
          if (!t || typeof t.closest !== 'function') return;
          if (t.closest('#rg-bo-quick-editor') || t.closest('#tpl-modal-preview-canvas-box') || t.closest('.rg-ctx-toolbar') || t.closest('.rs-color-popover')) return;
          el.remove();
        });
      }
      pop.style.display = 'flex';
      const curCfg = settings(id) || {};
      const patchCfg = patch => {
        const cur = window.tplGetContextualData(id)?.motionEffect || {};
        window.tplSetContextualData(id, { motionEffect: { ...cur, ...patch } });
        step(host, id, Number(root.dataset.time));
      };

      const closeSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
      const esc = v => (UI?.esc ? UI.esc(v) : String(v ?? '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s])));
      const uid = 'rg-bo-qe';

      const parts = [];
      // Header (neutral 60-30-10 title + clean SVG close)
      parts.push(`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.07);">` +
        `<strong style="font-size:12.5px;font-weight:600;color:#f3effe;letter-spacing:0.01em;">${esc(spec.label)}</strong>` +
        `<button type="button" id="${uid}-close" aria-label="Close" title="Close" style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;border:none;background:transparent;color:#aeabb8;cursor:pointer;">${closeSvg}</button>` +
        `</div>`);

      // On/Off toggle using native RgInspectorUI.chk switch
      if (spec.toggle) {
        const isOn = (curCfg[spec.toggle] ?? 'On') !== 'Off';
        parts.push(UI?.chk ? UI.chk(`${uid}-toggle`, 'Visible', isOn)
          : `<label style="display:flex;justify-content:space-between;font-size:12px;"><span>Visible</span><input type="checkbox" id="${uid}-toggle" ${isOn ? 'checked' : ''}/></label>`);
      }

      // Direct inline text input using native RgInspectorUI.field
      if (spec.text) {
        const val = String(curCfg[spec.text] ?? spec.textDef ?? '');
        parts.push(UI?.field ? UI.field(`${uid}-text`, 'Text', val, spec.label)
          : `<input type="text" id="${uid}-text" value="${esc(val)}"/>`);
      }

      // Native RgInspectorUI.colorTargetPicker swatch row + hex input (no raw OS color box!)
      if (spec.color) {
        const hex = String(curCfg[spec.color] || spec.colorDef || '#ffffff');
        if (UI?.colorTargetPicker) {
          parts.push(UI.colorTargetPicker({ idPrefix: `${uid}-clr`, targets: [{ key: spec.color, label: 'Color', color: hex }], activeTarget: spec.color }));
        } else if (UI?.color) {
          parts.push(UI.color(`${uid}-clr-inp`, 'Color', hex));
        }
      }

      // Native RgInspectorUI.range sliders (custom fill track + inline editable numeric readout!)
      if (spec.opacity) {
        const pct = Math.round(Number(curCfg[spec.opacity] ?? spec.opacityDef ?? 1) * 100);
        parts.push(UI?.range ? UI.range(`${uid}-op`, 'Opacity', 0, 100, 1, pct, '%')
          : `<input type="range" id="${uid}-op" min="0" max="100" value="${pct}"/>`);
      }
      if (spec.size) {
        const sv = Number(curCfg[spec.size[0]] ?? spec.size[5]);
        parts.push(UI?.range ? UI.range(`${uid}-size`, spec.size[1], spec.size[2], spec.size[3], spec.size[4], sv, '×')
          : `<input type="range" id="${uid}-size" min="${spec.size[2]}" max="${spec.size[3]}" step="${spec.size[4]}" value="${sv}"/>`);
      }
      if (spec.width) {
        const wv = Number(curCfg[spec.width[0]] ?? spec.width[5]);
        const unit = spec.width[0] === 'boBorderWidth' ? 'px' : '×';
        parts.push(UI?.range ? UI.range(`${uid}-width`, spec.width[1], spec.width[2], spec.width[3], spec.width[4], wv, unit)
          : `<input type="range" id="${uid}-width" min="${spec.width[2]}" max="${spec.width[3]}" step="${spec.width[4]}" value="${wv}"/>`);
      }
      if (spec.blur) {
        const bv = Number(curCfg[spec.blur[0]] ?? spec.blur[5]);
        parts.push(UI?.range ? UI.range(`${uid}-blur`, spec.blur[1], spec.blur[2], spec.blur[3], spec.blur[4], bv, 'px')
          : `<input type="range" id="${uid}-blur" min="${spec.blur[2]}" max="${spec.blur[3]}" step="${spec.blur[4]}" value="${bv}"/>`);
      }

      // Rich visual dropdowns for Font, Animation & Frame shape (using native RgInspectorUI.richDropdown with SVG previews!)
      const wireRichList = [];
      if (spec.font) {
        const curFont = curCfg[spec.font] || spec.fontDef;
        const fOpts = ['Bethel Glow Script', 'Bethel Caption Brush', 'Caveat', 'Playfair Display', 'Bebas Neue', 'Space Grotesk', 'Inter'];
        if (UI?.richDropdown) {
          parts.push(UI.richDropdown({
            wrapId: `${uid}-font-wrap`, btnId: `${uid}-font-btn`, menuId: `${uid}-font-menu`,
            label: 'Font', value: curFont,
            items: fOpts.map(f => ({ value: f, label: f, thumb: `<span style="font-family:'${esc(f)}',Georgia,serif;font-size:12px;font-weight:700;color:#e1ceff;line-height:1;">Aa</span>` }))
          }));
          wireRichList.push([`${uid}-font-wrap`, val => patchCfg({ [spec.font]: val })]);
        } else {
          parts.push(UI?.sel ? UI.sel(`${uid}-font`, 'Font', fOpts, curFont) : '');
        }
      }
      if (spec.anim) {
        const curAnim = curCfg[spec.anim] || spec.animDef || 'Write-On Pen';
        const aMeta = [
          ['Write-On Pen', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="1.8" stroke-linecap="round"><path d="M4 17c4-8 7 4 11-6l5 3"/></svg>'],
          ['Fade In', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="4" y="6" width="16" height="12" rx="3" fill="#c4b5fd" fill-opacity="0.35" stroke="#c4b5fd" stroke-width="1.5"/></svg>'],
          ['Scale Pop', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="1.8"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'],
          ['Slide Up', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="1.8" stroke-linecap="round"><path d="M12 19V6M7 11l5-5 5 5"/></svg>'],
          ['Static', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9a95a8" stroke-width="1.8"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>']
        ];
        if (UI?.richDropdown) {
          parts.push(UI.richDropdown({
            wrapId: `${uid}-anim-wrap`, btnId: `${uid}-anim-btn`, menuId: `${uid}-anim-menu`,
            label: 'Animation', value: curAnim,
            items: aMeta.map(([v, svg]) => ({ value: v, label: v, thumb: svg }))
          }));
          wireRichList.push([`${uid}-anim-wrap`, val => patchCfg({ [spec.anim]: val })]);
        } else {
          parts.push(UI?.sel ? UI.sel(`${uid}-anim`, 'Animation', aMeta.map(x => x[0]), curAnim) : '');
        }
      }
      if (spec.shape) {
        const curShape = curCfg[spec.shape] || 'Pincushion Curved';
        const sMeta = [
          ['Pincushion Curved', '<svg width="20" height="14" viewBox="0 0 24 16" fill="none" stroke="#e1ceff" stroke-width="1.7"><path d="M2 2Q12 5 22 2Q20 8 22 14Q12 11 2 14Q4 8 2 2Z"/></svg>'],
          ['Subtle Curve', '<svg width="20" height="14" viewBox="0 0 24 16" fill="none" stroke="#e1ceff" stroke-width="1.7"><path d="M2 2Q12 3.6 22 2Q21 8 22 14Q12 12.4 2 14Q3 8 2 2Z"/></svg>'],
          ['Rounded Frame', '<svg width="20" height="14" viewBox="0 0 24 16" fill="none" stroke="#e1ceff" stroke-width="1.7"><rect x="2" y="2" width="20" height="12" rx="4"/></svg>'],
          ['Clean Rectangle', '<svg width="20" height="14" viewBox="0 0 24 16" fill="none" stroke="#e1ceff" stroke-width="1.7"><rect x="2" y="2" width="20" height="12" rx="0.5"/></svg>']
        ];
        if (UI?.richDropdown) {
          parts.push(UI.richDropdown({
            wrapId: `${uid}-shape-wrap`, btnId: `${uid}-shape-btn`, menuId: `${uid}-shape-menu`,
            label: 'Frame shape', value: curShape,
            items: sMeta.map(([v, svg]) => ({ value: v, label: v, thumb: svg }))
          }));
          wireRichList.push([`${uid}-shape-wrap`, val => patchCfg({ [spec.shape]: val })]);
        } else {
          parts.push(UI?.sel ? UI.sel(`${uid}-shape`, 'Frame shape', sMeta.map(x => x[0]), curShape) : '');
        }
      }

      pop.innerHTML = parts.join('');

      // Wire native event handlers cleanly
      pop.querySelector(`#${uid}-close`)?.addEventListener('click', ev => { ev.stopPropagation(); pop.remove(); });
      pop.querySelector(`#${uid}-toggle`)?.addEventListener('change', ev => patchCfg({ [spec.toggle]: ev.target.checked ? 'On' : 'Off' }));
      pop.querySelector(`#${uid}-text`)?.addEventListener('input', ev => patchCfg({ [spec.text]: ev.target.value }));
      if (spec.color) {
        if (UI?.wireColorTargetPicker && pop.querySelector(`#${uid}-clr-wrap`)) {
          UI.wireColorTargetPicker(pop, `${uid}-clr`, () => {}, (_k, hex) => patchCfg({ [spec.color]: hex }));
        } else {
          pop.querySelector(`#${uid}-clr-inp`)?.addEventListener('input', ev => patchCfg({ [spec.color]: ev.target.value }));
        }
      }
      if (spec.opacity) {
        if (UI?.bindRange) UI.bindRange(pop, `#${uid}-op`, '%', v => patchCfg({ [spec.opacity]: Math.max(0, Math.min(1, v / 100)) }));
        else pop.querySelector(`#${uid}-op`)?.addEventListener('input', ev => patchCfg({ [spec.opacity]: Number(ev.target.value) / 100 }));
      }
      if (spec.size) {
        if (UI?.bindRange) UI.bindRange(pop, `#${uid}-size`, '×', v => patchCfg({ [spec.size[0]]: v }));
        else pop.querySelector(`#${uid}-size`)?.addEventListener('input', ev => patchCfg({ [spec.size[0]]: Number(ev.target.value) }));
      }
      if (spec.width) {
        const unit = spec.width[0] === 'boBorderWidth' ? 'px' : '×';
        if (UI?.bindRange) UI.bindRange(pop, `#${uid}-width`, unit, v => patchCfg({ [spec.width[0]]: v }));
        else pop.querySelector(`#${uid}-width`)?.addEventListener('input', ev => patchCfg({ [spec.width[0]]: Number(ev.target.value) }));
      }
      if (spec.blur) {
        if (UI?.bindRange) UI.bindRange(pop, `#${uid}-blur`, 'px', v => patchCfg({ [spec.blur[0]]: v }));
        else pop.querySelector(`#${uid}-blur`)?.addEventListener('input', ev => patchCfg({ [spec.blur[0]]: Number(ev.target.value) }));
      }
      pop.querySelector(`#${uid}-font`)?.addEventListener('change', ev => patchCfg({ [spec.font]: ev.target.value }));
      pop.querySelector(`#${uid}-anim`)?.addEventListener('change', ev => patchCfg({ [spec.anim]: ev.target.value }));
      pop.querySelector(`#${uid}-shape`)?.addEventListener('change', ev => patchCfg({ [spec.shape]: ev.target.value }));
      for (const [wrapId, onPick] of wireRichList) {
        const wrap = pop.querySelector(`#${wrapId}`);
        if (wrap && UI?.wireDropdown) UI.wireDropdown(pop, wrapId, onPick);
      }

      // Smart side-dock placement: keeps preview canvas center & contextual toolbar completely unobstructed!
      const isFs = !!document.fullscreenElement;
      const cRect = canvas.getBoundingClientRect();
      const pw = pop.offsetWidth || 248;
      const ph = pop.offsetHeight || 280;
      const leftMargin = isFs ? 16 : 76;
      const rightLimit = isFs ? (window.innerWidth - 16) : (window.innerWidth - 356);
      let px, py;
      if (cRect.left - leftMargin >= pw + 8) {
        px = cRect.left - pw - 14;
        py = cRect.top + 8;
      } else if (rightLimit - cRect.right >= pw + 8) {
        px = cRect.right + 14;
        py = cRect.top + 8;
      } else {
        // Never sit dead-center over the subject: dock cleanly along the left rail edge beside the canvas
        px = leftMargin;
        py = Math.max(isFs ? 60 : 112, cRect.top + 4);
      }
      px = Math.max(leftMargin, Math.min(rightLimit - pw, px));
      py = Math.max(isFs ? 56 : 108, Math.min(window.innerHeight - ph - 16, py));
      pop.style.left = `${px}px`;
      pop.style.top = `${py}px`;
    }

    const classifyImpactVariant = hit => {
      if (!hit) return 'media';
      if (hit.kind === 'text' || /year|title|headline|caption|quote|label|text|subtitle|heading/i.test(hit.id || '')) return 'text';
      if (hit.kind === 'shape' || /border|accent|bar|sweep|veil|flare|streak|frame|iris|eye-bar/i.test(hit.id || '')) return 'shape';
      return 'media';
    };
    const showUniversalToolbarForHit = hit => {
      if (id === 'bethel-origin-reveal') openBethelQuickEditor(hit);
      if (hit && window.RegaarderContextualToolbar?.showForObject) {
        window.RegaarderContextualToolbar.showForObject({
          contextType: 'template',
          objectKey: hit.id,
          label: hit.name || hit.label || hit.id,
          variant: classifyImpactVariant(hit),
          anchorElement: root.impactSelection
        });
      } else if (!hit) {
        window.RegaarderContextualToolbar?.hide?.();
      }
    };
    window.selectImpactLayerById = layerId => {
      const activeRoot = document.querySelector('#tpl-modal-preview-stage .motion-template-effect');
      if (!activeRoot?.impactFrame?.length) return false;
      const target = activeRoot.impactFrame.find(layer => layer.id === layerId);
      if (!target) return false;
      activeRoot.impactSelected = target.id;
      const activeHost = activeRoot.parentElement;
      const activeId = activeRoot.dataset.effect;
      if (activeHost && activeId) step(activeHost, activeId, Number(activeRoot.dataset.time || 0));
      if (activeId === 'bethel-origin-reveal' && activeRoot === root) openBethelQuickEditor(target);
      window.RegaarderContextualToolbar?.showForObject?.({
        contextType: 'template',
        objectKey: target.id,
        label: target.name || target.label || target.id,
        variant: classifyImpactVariant(target),
        anchorElement: activeRoot.impactSelection
      });
      return true;
    };

    root.addEventListener('pointerdown', event => {
      const canTap = !!(root.impactFrame?.length);
      if (!canTap || (event.target !== canvas && event.target !== handle) || event.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX-rect.left)/rect.width*canvas.width;
      const y = (event.clientY-rect.top)/rect.height*canvas.height;
      // Pick smallest-area hit layer first (tie-broken by topmost draw order) so little items inside larger ones are always selectable & draggable!
      const hit = event.target === handle
        ? root.impactFrame.find(layer => layer.id === root.impactSelected)
        : root.impactFrame
            .map((layer, idx) => ({ layer, idx, area: Math.max(1, (layer.width || 1) * (layer.height || 1)) }))
            .filter(item => hitsLayer(item.layer, x, y))
            .sort((a, b) => (a.area - b.area) || (b.idx - a.idx))[0]?.layer;
      root.impactSelected = hit?.id;
      if (!hit) root.impactUserDeselected = true;
      else root.impactUserDeselected = false;
      step(host,id,Number(root.dataset.time));
      showUniversalToolbarForHit(hit);
      if (!hit) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      const layers = settings(id).impactLayers || {};
      drag = {pointer:event.pointerId,id:hit.id,x:event.clientX,y:event.clientY,rect,layers,resize:event.target===handle,width:hit.width/canvas.width*rect.width,height:hit.height/canvas.height*rect.height};
      root.setPointerCapture(event.pointerId);
    }, true);
    root.addEventListener('pointermove', event => {
      if (drag?.pointer !== event.pointerId) return;
      const previous = drag.layers[drag.id] || {};
      const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
      const edit = drag.resize
        ? {scale:Math.max(.1,Math.min(8,(previous.scale || 1)*(1+2*(dx*drag.width+dy*drag.height)/Math.max(1,drag.width**2+drag.height**2))))}
        : {x:(previous.x || 0)+dx/drag.rect.width,y:(previous.y || 0)+dy/drag.rect.height};
      root.impactDraft = {...drag.layers,[drag.id]:{...previous,...edit}};
      step(host,id,Number(root.dataset.time));
    });
    for (const type of ['pointerup','lostpointercapture','pointercancel']) {
      root.addEventListener(type, event => {
        if (drag?.pointer !== event.pointerId) return;
        const draft = root.impactDraft;
        drag = null;
        root.impactDraft = null;
        if (type === 'pointerup' && draft) commit(draft);
        step(host,id,Number(root.dataset.time));
      });
    }
  }

  function editorialLayerDepth(id) {
    const root = document.querySelector('#tpl-modal-preview-stage .motion-template-effect[data-effect='+id+']');
    const canvas = effectCanvas(root);
    if (!root?.impactFrame || !canvas) return null;
    const draft = window.tplGetContextualData(id)?.motionEffect || {};
    const layers = root.impactFrame.map(layer => ({...layer,
      name: layer.name || layer.label || layer.id,
      editScale:draft.impactLayers?.[layer.id]?.scale ?? 1,
      parallaxGain:draft.impactLayers?.[layer.id]?.parallaxGain ?? 1,
      x:layer.x-canvas.width/2, y:layer.y-canvas.height/2,
      width:layer.width/canvas.width*100, height:layer.height/canvas.height*100}));
    return {
      key:id, yDown:true, unit:canvas.width/2, layers, resize:true, rotate:true, parallaxGain:true,
      hasEdits: !!(Object.keys(draft.impactLayers || {}).length || draft.handoffExtraLayers?.length || draft.handoffRemovedLayers?.length || draft.depthOriginal),
      reset() {
        this.updateLayers({...draft.depthOriginal, impactLayers:{}, handoffExtraLayers:[], handoffRemovedLayers:[], depthOriginal:null});
      },
      setVisible(key, visible) {
        this.updateLayers({impactLayers:{...draft.impactLayers, [key]:{...draft.impactLayers?.[key], hidden:!visible}}});
      },
      updateLayers(patch) {
        const draft = window.tplGetContextualData(id)?.motionEffect || {};
        window.tplSetContextualData(id, {motionEffect:{...draft, ...patch}});
        step(root.parentElement,id,Number(root.dataset.time));
      },
      swapDepth(first, second) {
        const draft = window.tplGetContextualData(id)?.motionEffect || {};
        const impactLayers = {...draft.impactLayers,
          [first.id]:{...draft.impactLayers?.[first.id], z:second.z},
          [second.id]:{...draft.impactLayers?.[second.id], z:first.z}};
        window.tplSetContextualData(id, {motionEffect:{...draft, impactLayers}});
        step(root.parentElement,id,Number(root.dataset.time));
      },
      move(key, position) {
        const current = layers.find(layer => layer.id === key);
        const draft = window.tplGetContextualData(id)?.motionEffect || {};
        const previous = draft.impactLayers?.[key] || {};
        const impactLayers = {...draft.impactLayers, [key]:{
          ...previous, parallaxGain:Number.isFinite(position.parallaxGain) ? position.parallaxGain : previous.parallaxGain, rotation:position.rotation ?? previous.rotation, scale:Math.max(.1,Math.min(8,(previous.scale || 1)*(position.scale || 1))),
          x:(previous.x || 0)+(position.x-current.x)/(canvas.width*(current.worldScale || 1)),
          y:(previous.y || 0)+(position.y-current.y)/(canvas.height*(current.worldScale || 1)), z:position.z}};
        window.tplSetContextualData(id, {motionEffect:{...draft, impactLayers}});
        step(root.parentElement,id,Number(root.dataset.time));
      }
    };
  }
  const depthAdapters = window.RegaarderDepthAdapters ||= {};
  depthAdapters['alpine-scale-story'] = editorialLayerDepth;
  depthAdapters['color-impact'] = editorialLayerDepth;
  depthAdapters['background-handoff'] = editorialLayerDepth;
  depthAdapters['cinematic-parallax-reveal'] = editorialLayerDepth;
  depthAdapters['carnival-archive-reveal'] = editorialLayerDepth;
  depthAdapters['freak-show-circus-25d'] = editorialLayerDepth;
  depthAdapters['freak-show-phoenix-rise'] = editorialLayerDepth;
  depthAdapters['circus-bigtop-quote'] = editorialLayerDepth;
  depthAdapters['bethel-origin-reveal'] = editorialLayerDepth;
  depthAdapters['sideshow-archive-scroll'] = editorialLayerDepth;
  depthAdapters['empire-hall-traverse'] = editorialLayerDepth;
  depthAdapters['dual-comparison-bars'] = editorialLayerDepth;
  depthAdapters['grid-timeline-callout'] = editorialLayerDepth;
  depthAdapters['sunburst-map-train'] = editorialLayerDepth;
  depthAdapters['hands-portal-dossier'] = editorialLayerDepth;
  depthAdapters['price-tag-persuasion'] = editorialLayerDepth;
  depthAdapters['framed-dollar-carousel'] = editorialLayerDepth;
  depthAdapters['diagonal-split-partners'] = editorialLayerDepth;
  depthAdapters['storefront-sky-drop'] = editorialLayerDepth;
  depthAdapters['storefront-cloud-wipe'] = editorialLayerDepth;
  depthAdapters['ponzi-zoom-punch'] = editorialLayerDepth;
  depthAdapters['ponzi-desk-collapse'] = editorialLayerDepth;
  depthAdapters['ponzi-route-pin-map'] = editorialLayerDepth;
  depthAdapters['ponzi-voyage-italy'] = editorialLayerDepth;
  depthAdapters['untold-truth-scam'] = editorialLayerDepth;
  depthAdapters['tent-crowd-parallax'] = editorialLayerDepth;

  (window.RegaarderDepthAdapters ||= {}).flythrough = function (id) {
    const root = document.querySelector('#tpl-modal-preview-stage .motion-template-effect');
    if (root?.dataset.effect !== id || !root.flyFrame) return null;
    const layers = root.flyFrame.hits.filter(hit => !hit.object.key.includes(':')).map(({object}) => ({
      id:object.key, name:object.label || object.name || object.key,
      x:object.x, y:object.y, z:object.z
    }));
    return {
      key:id, layers, unit:10, yDown:true, camera:root.flyFrame.camera,
      hasEdits: !!Object.keys(window.tplGetContextualData(id)?.motionEffect?.flyLayers || {}).length,
      reset() {
        const draft = window.tplGetContextualData(id)?.motionEffect || {};
        window.tplSetContextualData(id,{motionEffect:{...draft,flyLayers:{}}});
        step(root.parentElement,id,Number(root.dataset.time));
      },
      move(key, position) {
        const draft = window.tplGetContextualData(id)?.motionEffect || {};
        const flyLayers = {...draft.flyLayers, [key]:{...draft.flyLayers?.[key],...position}};
        window.tplSetContextualData(id,{motionEffect:{...draft,flyLayers}});
        step(root.parentElement,id,Number(root.dataset.time));
      }
    };
  };

  function step(host, id, seconds, loop = false, config) {
    const root = host?.querySelector('.motion-template-effect');
    if (!root) return;
    const duration = Number(root.dataset.duration);
    if (root.paperPreview && isPaperVideoMode()) seconds = root.paperPreview.time;
    seconds = loop ? seconds % duration : Math.min(seconds, duration);
    root.dataset.time = seconds;
    const c = config || settings(id);
    if (usesPlates(id)) {
      const canvas = effectCanvas(root);
      if (canvas && !canvas.paperMesh?.active()) {
        const ctx=canvas.getContext('2d');
        ctx.clearRect(0,0,canvas.width,canvas.height);
        canvas.style.background=c.sceneBackdrop==='Black preview'?'#000':'';
        const fly = window.EditorialFlythrough?.fields[id] && host.id === 'tpl-modal-preview-stage';
        if (fly && window.topCustomizerState?.isPlaying) root.flyCamera = null;
        const impact = !fly && !!canvas.closest('#tpl-modal-preview-stage');
        if (impact) root.impactFrame = [];
        const frame = renderer(id).draw(ctx,canvas.width,canvas.height,root.motionTemplate,
          fly ? {...c, flyLayers:root.flyDragLayers || c.flyLayers, liveCamera: root.flyCamera, inspectZoom: root.flyZoom, selectedLayer: root.flySelected} : impact
            ? {...c, impactLayers:root.impactDraft || c.impactLayers, captureImpactLayer:layer=>root.impactFrame.push(layer)}
            : c,seconds,duration);
        if (impact) {
          bindImpactSelection(root,canvas,host,id);
          // First-time discoverability: auto-highlight one primary layer on load so creators see objects are directly editable!
          if (!root.impactSelected && !root.impactUserDeselected && root.impactFrame.length > 0) {
            const preferred = root.impactFrame.find(l => l.visible && l.width < canvas.width * 0.92 && l.height < canvas.height * 0.98)
              || root.impactFrame.find(l => l.visible);
            if (preferred) root.impactSelected = preferred.id;
          }
          const selected = root.impactFrame.find(layer => layer.id === root.impactSelected);
          const editDisabled = root.dataset.impactEditingDisabled === 'true';
          root.impactSelection.hidden = !selected?.visible || editDisabled;
          if (selected) Object.assign(root.impactSelection.style,{
            left:(selected.x-selected.width/2)/canvas.width*100+'%',
            top:(selected.y-selected.height/2)/canvas.height*100+'%',
            width:selected.width/canvas.width*100+'%', height:selected.height/canvas.height*100+'%'});
          if (selected) {
            const corner = root.impactSelection.firstElementChild;
            corner.style.left = Math.max(0,Math.min(100,(canvas.width-selected.x+selected.width/2)/selected.width*100)-3)+'%';
            corner.style.top = Math.max(0,Math.min(100,(canvas.height-selected.y+selected.height/2)/selected.height*100)-5)+'%';
          }
          const hasLayers = root.impactFrame.length > 0;
          if (root.hasImpactLayers !== hasLayers) {
            root.hasImpactLayers = hasLayers;
            window.refreshRegaarderDepthView?.();
          }
        }
        if (fly) {
          const firstFrame = !root.flyFrame;
          root.flyFrame = frame;
          if (firstFrame) window.refreshRegaarderDepthView?.();
          bindFlyCamera(root, canvas, host, id);
        }
        if (id === 'onion-skin-motion-trail') {
          const editing = host.id === 'tpl-modal-preview-stage' && window.topCustomizerState?.is3DMode
            && !window.topCustomizerState.isPlaying && c.trajectory === 'Custom path';
          canvas.motionTrailPathSettings = editing ? c : null;
          if (editing) {
            renderer(id).editPath(host, canvas, c, (patch, commit) => {
              const draft = window.tplGetContextualData(id)?.motionEffect || {};
              const values = settings(id, {...draft, ...patch});
              if (commit) window.tplSetContextualData(id, {motionEffect: {...draft, ...patch}});
              for (const [key, value] of Object.entries(patch)) {
                const input = document.getElementById('motion-effect-' + key);
                if (!input) continue;
                input.value = value;
                const output = input.parentElement.querySelector('output');
                if (output) output.textContent = value;
              }
              step(host, id, Number(root.dataset.time || 0), false, values);
            });
          }
        }
      }
      return;
    }
    const t = clamp(seconds / Number(root.dataset.duration));
    const [image, second] = root.querySelectorAll('img');
    const overlay = root.querySelector('i');
    if (id === flash) {
      const distance = (t - c.timing) * c.speed;
      const pulse = 1 - clamp(Math.abs(distance) / c.width);
      const blend = c.motion === 'Blur dissolve' ? smooth(.5 + distance / c.width) : Number(distance >= 0);
      const forward = c.direction === 'Flashforward';
      image.style.opacity = forward ? blend : 1;
      image.style.zIndex = forward ? 1 : 0;
      second.style.opacity = forward ? 1 : blend;
      second.style.filter = 'sepia(.32) saturate(.65)';
      root.style.filter = c.motion === 'Exposure cut' ? '' : `blur(${pulse * 3}px)`;
      for (const plate of [image, second]) {
        const sweep = c.motion === 'Diagonal sweep' ? pulse * (forward ? 3 : -3) : 0;
        plate.style.transform = `translate(${sweep}%, ${sweep}%) scale(1.08)`;
      }
      overlay.style.background = c.motion === 'Diagonal sweep'
        ? `linear-gradient(135deg, transparent ${35 + distance * 70}%, ${c.color}, transparent ${65 + distance * 70}%)`
        : c.color;
      overlay.style.opacity = pulse * c.intensity;
      overlay.dataset.position = distance;
    } else if (id === mono) {
      const choices = {Architecture: image.dataset.architecture, 'Night street': city, Archive: archive};
      const src = choices[c.example] || choices.Architecture;
      image.dataset.original ||= image.getAttribute('src');
      if (src && image.getAttribute('src') !== src) image.src = src;
      image.style.filter = `grayscale(${c.intensity}) saturate(${c.saturation}) contrast(${c.contrast}) brightness(${c.brightness})`;
      image.style.transform = `scale(${1.04 + t * .09})`;
      overlay.style.background = 'radial-gradient(ellipse, transparent 30%, black)';
      overlay.style.opacity = c.vignette;
      overlay.dataset.cloudSpeed = c.cloudSpeed;
      overlay.dataset.clouds = c.clouds === 'On' ? '1' : '0';
      const clouds = root.querySelector('.motion-mono-clouds');
      clouds.dataset.speed = c.cloudSpeed;
      clouds.style.opacity = c.clouds === 'On' ? '.32' : '0';
      clouds.style.transform = `translateX(${Math.sin(seconds * c.cloudSpeed) * 8}%)`;
    } else if (id === decode) {
      const title = String(c.title || 'DECODE LINES').toUpperCase();
      const glyphs = 'X7#A2%K9';
      const count = Math.floor(seconds * 16 * c.speed);
      const speed = Number(c.backdropSpeed || .55);
      root.style.setProperty('--decode-haze-x', `${50 + Math.sin(seconds * speed * .7) * 24 * c.haze}%`);
      root.style.setProperty('--decode-haze-y', `${42 + Math.cos(seconds * speed * .43) * 22 * c.haze}%`);
      root.style.setProperty('--decode-haze-opacity', String(.12 + Number(c.haze) * .38));
      root.dataset.backdrop = c.backdrop || 'Deep fog';
      if (!config) {
        const data = root.closest('#tpl-modal-preview-stage') ? window.tplGetContextualData?.(decode) || {} : {};
        const key = JSON.stringify(data);
        if (root.decodeBg !== key) {
          root.decodeBg = key;
          window.tplSyncUniversalBgStageLayer?.(root, {
            backdropStyle: 'decode_depth', fxEmbers: false, bottomFireGlow: false, ...data
          });
        }
      }
      const depthProgress = c.depthMotion === 'Approach' ? 2 * t - 1
        : c.depthMotion === 'Recede' ? 1 - 2 * t
          : c.depthMotion === 'Still' ? 0 : Math.sin(t * Math.PI * 2) * .45;
      const exit = c.exit === 'Zoom out and flash' ? clamp((t - .72) / .28) : 0;
      const ending = root.querySelector('.motion-decode-ending');
      const next = c.exitImage || '/paper_tear_revealed_city.jpg';
      if (exit > 0 && ending.getAttribute('src') !== next) ending.src = next;
      ending.hidden = exit <= 0;
      ending.style.opacity = clamp((exit - .28) * 2.5);
      root.style.setProperty('--decode-flash', Math.max(0, 1 - Math.abs(exit - .34) * 7) * .85);
      const node = root.querySelector('.motion-decode-title');
      node.style.transform = `translateY(${depthProgress * c.depth * 12}%) scale(${1 + depthProgress * c.depth * .35 - exit * .45})`;
      node.style.textShadow = `0 ${2 + c.depth * 8}px ${8 + c.depth * 27}px #4cc4a780`;
      node.style.color = c.textColor || '#b2f6df';
      node.style.fontFamily = ({'Space Mono': 'monospace', 'IBM Plex Mono': '"IBM Plex Mono", monospace', Inter: 'Inter, sans-serif', 'Playfair Display': '"Playfair Display", serif', Arial: 'Arial, sans-serif'})[c.fontFamily] || 'monospace';
      node.style.opacity = c.revealStyle === 'Soft fade' ? String(Math.min(1, seconds * c.speed * .7)) : '1';
      if (!node.isContentEditable) {
        const words = title.split(/\s+/);
        node.textContent = [...title].map((letter, index) => {
          const order = c.revealStyle === 'Right to left' ? title.length - 1 - index
            : c.revealStyle === 'Center out' ? 2 * Math.abs(index - (title.length - 1) / 2)
              : c.revealStyle === 'Word by word' ? Math.floor(index / Math.max(1, title.length / words.length)) : index;
          if (order < count || letter === ' ') return letter;
          return c.revealStyle === 'Symbol decode' ? glyphs[(Math.floor(seconds * 24 * speed) + index * 3) % glyphs.length] : '\u00a0';
        }).join('');
      }
    } else if (id === bass) {
      const elapsed = Math.max(0, t - c.timing);
      const hit = t >= c.timing ? (1 - clamp(elapsed / c.decay)) ** 2 * c.intensity : 0;
      const rise = clamp(t / c.timing);
      const shake = Math.sin(elapsed * Number(root.dataset.duration) * c.frequency * Math.PI * 2) * hit;
      const x = c.motion === 'Recoil' ? shake * 2.5 : 0;
      const y = c.motion === 'Vertical drop' ? hit * 4 : shake * 1.5;
      image.style.transform = `translate(${x}%, ${y}%) scale(${1.08 + rise * .04 + hit * .12})`;
      overlay.style.background = c.motion === 'Shockwave'
        ? `radial-gradient(circle, transparent ${elapsed * 135 + 8}%, ${c.color} ${elapsed * 135 + 10}%, transparent ${elapsed * 135 + 14}%)`
        : c.color;
      overlay.style.opacity = hit * .42;
      overlay.dataset.position = elapsed;

    }
  }
  function mountFlyControls(id, sections) {
    const stage = () => document.getElementById('tpl-modal-preview-stage');
    const root = () => stage()?.querySelector('.motion-template-effect');
    const draft = () => window.tplGetContextualData(id)?.motionEffect || {};
    const refresh = () => step(stage(), id, Number(root()?.dataset.time || 0));
    const save = patch => {
      window.tplSetContextualData(id, {motionEffect:{...draft(), ...patch}});
      refresh();
    };
    const button = (parent, label, action) => {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.onclick = action;
      parent.append(element);
      return element;
    };
    const paths = document.createElement('div');
    paths.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:5px';
    sections.camera.append(paths);
    const pathButtons = [];
    const syncPaths = () => {
      const value = settings(id).travelMode;
      pathButtons.forEach(([mode, tile]) => tile.setAttribute('aria-pressed', String(mode === value)));
    };
    for (const [mode, label] of [
      ['Forward','↑ Fly forward'], ['Left to right','→ Left to right'], ['Right to left','← Right to left'],
      ['Bottom to top','↑ Bottom to top'], ['Top to bottom','↓ Top to bottom'],
      ['Custom path','Custom path'], ['Recorded path','Recorded path']
    ]) {
      pathButtons.push([mode, button(paths, label, () => {
        if (root()) root().flyCamera = null;
        save({travelMode:mode, flyPathPicked:true});
        const select = sections.camera.querySelector('#motion-effect-travelMode');
        if (select) select.value = mode;
        syncPaths();
      })]);
    }
    sections.camera.addEventListener('input', syncPaths);
    syncPaths();
    const instructions = document.createElement('p');
    instructions.textContent = 'In 3D edit mode, use Select to drag a card or title. Use Hand to move the camera, tap to focus, and scroll to fly.';
    sections.camera.append(instructions);
    const cameraButtons = document.createElement('div');
    sections.camera.append(cameraButtons);
    const tools = [];
    for (const [mode,label] of [['select','Select'],['hand','Hand']]) {
      tools.push([mode, button(cameraButtons,label, () => {
        if (!root()) return;
        root().flyTool = mode;
        syncTools();
      })]);
    }
    const syncTools = () => tools.forEach(([mode, tool]) =>
      tool.setAttribute('aria-pressed', String(mode === (root()?.flyTool || 'select'))));
    syncTools();
    for (const [label, delta] of [['Zoom out', -.2], ['Zoom in', .2]]) {
      button(cameraButtons, label, () => {
        const scene = root();
        if (!scene) return;
        scene.flyZoom = Math.max(.35, Math.min(3, (scene.flyZoom || 1) + delta));
        refresh();
      });
    }
    button(cameraButtons, 'Reset view', () => {
      const scene = root();
      if (!scene) return;
      scene.flyZoom = 1;
      scene.flyCamera = null;
      refresh();
    });
    const keys = document.createElement('div');
    const renderKeys = () => {
      keys.replaceChildren();
      (draft().flyKeys || []).forEach((key, i) => {
        const row = document.createElement('div');
        const time = document.createElement('input');
        Object.assign(time,{type:'number', min:0, max:Number(root()?.dataset.duration || 8), step:.05, value:key.time});
        time.setAttribute('aria-label', 'Camera keyframe ' + (i + 1) + ' time in seconds');
        time.onchange = () => {
          if (!time.checkValidity()) return;
          const next = draft().flyKeys.map((item, index) => index === i ? {...item,time:Number(time.value)} : item);
          save({flyKeys:next.sort((a,b)=>a.time-b.time)});
          renderKeys();
        };
        row.append(time);
        button(row, 'Use pose', () => {
          if (!root()) return;
          root().flyCamera = [...key.pose];
          refresh();
        });
        button(row, 'Remove', () => {
          save({flyKeys:draft().flyKeys.filter((_, index)=>index !== i)});
          renderKeys();
        });
        keys.append(row);
      });
    };
    button(sections.camera, 'Capture camera at playhead', () => {
      const scene = root();
      if (!scene?.flyFrame) return;
      const time = Math.round(Number(scene.dataset.time || 0) * 100) / 100;
      const next = (draft().flyKeys || []).filter(key => key.time !== time);
      next.push({time,pose:[...scene.flyFrame.camera]});
      save({flyKeys:next.sort((a,b)=>a.time-b.time),travelMode:'Recorded path',flyPathPicked:true});
      syncPaths();
      renderKeys();
    });
    const record = button(sections.camera, 'Record camera path', () => {
      const scene = root();
      if (!scene?.flyFrame) return;
      if (scene.flyRecordSample) {
        scene.flyRecordSample(true);
        scene.flyRecordSample = null;
        record.textContent = 'Record camera path';
        return;
      }
      if (!window.topCustomizerState?.is3DMode || window.topCustomizerState.isPlaying) {
        instructions.textContent = 'Pause playback and enter 3D edit mode to record a path.';
        return;
      }
      scene.flyTool = 'hand';
      syncTools();
      const began = performance.now();
      const captured = [];
      scene.flyRecordSample = (finish = false) => {
        const elapsed = Math.min(Number(scene.dataset.duration || 8), (performance.now() - began) / 1000);
        const time = Math.round(elapsed * 100) / 100;
        if (finish || !captured.length || time - captured.at(-1).time >= .075) {
          const point = {time, pose:[...(scene.flyCamera || scene.flyFrame.camera)]};
          if (captured.at(-1)?.time === time) captured.pop();
          captured.push(point);
        }
        if (finish && captured.length > 1) {
          scene.flyCamera = null;
          save({flyKeys:captured,travelMode:'Recorded path',flyPathPicked:true});
          syncPaths();
          renderKeys();
        }
      };
      scene.flyRecordSample();
      record.textContent = 'Stop and save path';
    });
    sections.camera.append(keys);
    renderKeys();

    const list = document.createElement('select');
    list.setAttribute('aria-label', 'Scene layer');
    const layerControls = document.createElement('div');
    const thumbnailList = document.createElement('div');
    thumbnailList.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:6px 0';
    sections.content.append(thumbnailList, list, layerControls);
    const renderLayers = () => {
      const scene = root();
      const state = settings(id);
      const stored = draft().flyLayers || {};
      const selection = scene?.flySelected || list.value;
      const objects = [
        ...Array.from({length:5}, (_, i) => ['title'+i, state['title'+i]]).filter(([,name])=>name),
        ...Array.from({length:state.cardCount ? 12 : 4}, (_, i) => ['card'+i, 'Card ' + (i+1)])
          .filter(([key])=>state.cardCount || (state[key] && state[key] !== 'image'))
      ];
      list.replaceChildren(...objects.map(([key, name]) => new Option(name,key)));
      if (objects.some(([key]) => key === selection)) list.value = selection;
      thumbnailList.replaceChildren();
      const numbers = [...new Set([...String(state.cardOrder).split(',').map(Number)
        .filter(n => Number.isInteger(n) && n >= 1 && n <= 12), ...Array.from({length:12}, (_, i)=>i+1)])];
      for (const number of state.cardCount ? numbers.slice(0, state.cardCount) : numbers) {
        const layerKey = 'card' + (number - 1);
        if (!objects.some(([key]) => key === layerKey)) continue;
        const tile = button(thumbnailList, 'Card ' + number, () => {
          list.value = layerKey;
          list.onchange();
        });
        tile.style.cssText = 'padding:2px;min-width:0;font-size:11px';
        tile.setAttribute('aria-pressed', String(list.value === layerKey));
        const img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.src = state[layerKey] && state[layerKey] !== 'image' ? state[layerKey]
          : '/assets/cinematic-flythrough/card-' + number + '.webp';
        img.style.cssText = 'display:block;width:100%;aspect-ratio:16/10;object-fit:cover';
        tile.prepend(img);
        if (!state.cardCount) continue;
        tile.draggable = true;
        tile.ondragstart = event => event.dataTransfer.setData('application/x-flythrough-card', String(number));
        tile.ondragover = event => {
          if (event.dataTransfer.types.includes('application/x-flythrough-card')) event.preventDefault();
        };
        tile.ondrop = event => {
          const from = Number(event.dataTransfer.getData('application/x-flythrough-card'));
          if (!numbers.includes(from) || from === number) return;
          event.preventDefault();
          const next = numbers.filter(value => value !== from);
          next.splice(numbers.indexOf(number), 0, from);
          const value = next.join(', ');
          const order = sections.content.querySelector('#motion-effect-cardOrder');
          if (order) order.value = value;
          save({cardOrder:value});
          renderLayers();
        };
      }
      layerControls.replaceChildren();
      if (!list.value) return;
      const key = list.value;
      const layer = stored[key] || {};
      const shown = scene?.flyFrame?.hits.find(hit => hit.object.key === key)?.object || {};
      const update = patch => save({flyLayers:{...(draft().flyLayers || {}), [key]:{...layer,...patch}}});
      const closed = document.createElement('details');
      const heading = document.createElement('summary');
      heading.textContent = 'Layer transform';
      closed.append(heading);
      for (const [name,label,min,max,fallback] of [
        ['x','Horizontal position',-20,20,0],['y','Vertical position',-12,12,0],['z','Depth',.5,70,5],
        ['yaw','Turn',-1.4,1.4,0],['roll','Tilt',-3.14,3.14,0],['size','Scale',.1,4,1],['opacity','Opacity',0,1,1]
      ]) {
        const row = document.createElement('label');
        row.textContent = label;
        const input = document.createElement('input');
        Object.assign(input,{type:'range',min,max,step:.01,value:layer[name] ?? shown[name] ?? fallback});
        input.oninput = () => {
          layer[name] = Number(input.value);
          update({[name]:layer[name]});
        };
        row.append(input);
        closed.append(row);
      }
      button(closed, layer.hidden ? 'Show layer' : 'Hide layer', () => {update({hidden:!layer.hidden});renderLayers();});
      button(closed, 'Duplicate layer', () => {
        const copies = layer.copies || [];
        update({copies:[...copies, {hidden:false,x:(layer.x ?? shown.x ?? 0) + .65 + copies.length * .5}]});
        renderLayers();
      });
      if (layer.copies?.length) button(closed, 'Remove last duplicate', () => {
        update({copies:layer.copies.slice(0,-1)});
        renderLayers();
      });
      layerControls.append(closed);
    };
    list.onchange = () => {
      if (root()) root().flySelected = list.value;
      renderLayers();
      refresh();
    };
    sections.content.addEventListener('input', event => {
      if (!layerControls.contains(event.target)) queueMicrotask(renderLayers);
    });
    root()?.addEventListener('fly-layer-selected', renderLayers);
    renderLayers();
  }

  function inspector(id, host) {
    if (!host || !fields[id]) return false;
    host.replaceChildren();
    host.style.display = 'flex';
    const panel = document.createElement('div');
    panel.className = 'motion-effect-controls rg-inspector-section rg-custom-layer-inspector';
    if (isPaperTemplate(id)) {
      panel.dataset.paperEffectControls = id;
      panel.inert = isPaperVideoMode();
    }
    panel.dataset.rmPreserve = 'true';
    panel.dataset.rmAlwaysOpen = 'true';
    const heading = document.createElement('strong');
    heading.textContent = 'Effect controls';
    panel.append(heading);
    if (id === 'light-rays-lens-leaks') {
      const pick = document.createElement('button');
      const status = document.createElement('span');
      pick.type = 'button';
      pick.textContent = 'Pick light source';
      status.setAttribute('role', 'status');
      panel.append(pick, status);
      const editBeam = document.createElement('button');
      editBeam.type = 'button';
      editBeam.textContent = 'Edit beam on stage';
      editBeam.setAttribute('aria-pressed', 'false');
      panel.append(editBeam);
      editBeam.onclick = () => {
        const stage = document.getElementById('tpl-modal-preview-stage');
        const root = stage?.querySelector('.motion-template-effect');
        const canvas = effectCanvas(root);
        if (!canvas) return;
        const existing = root.querySelector('[data-beam-handles]');
        if (existing) {
          existing.remove();
          editBeam.setAttribute('aria-pressed', 'false');
          return;
        }
        pending?.abort();
        const overlay = document.createElement('div');
        overlay.dataset.beamHandles = '';
        overlay.style.cssText = 'position:absolute;inset:0;z-index:30;pointer-events:none';
        const handles = ['Light origin', 'Beam aim', 'Beam spread'].map(title => {
          const button = document.createElement('button');
          button.type = 'button';
          button.title = title;
          button.setAttribute('aria-label', title);
          button.style.cssText = 'position:absolute;width:22px;height:22px;padding:0;border:2px solid #fff;background:#823cf0;border-radius:50%;transform:translate(-50%,-50%);pointer-events:auto;touch-action:none;cursor:grab;box-shadow:0 0 0 2px #171722';
          overlay.append(button);
          return button;
        });
        root.append(overlay);
        editBeam.setAttribute('aria-pressed', 'true');
        const redraw = (values = settings(id)) => {
          const w = canvas.width, h = canvas.height;
          const angle = renderer(id).lightAngle(values) * Math.PI / 180;
          const arm = values.lightType === 'Window sunlight' ? w * values.windowCastDistance
            : Math.min(w * values.reach, Math.min(w, h) * .26);
          const side = Math.min(w, h) * (.05 + values.span * .22);
          const x = values.x * w, y = values.y * h;
          const tx = x + arm * Math.cos(angle), ty = y + arm * Math.sin(angle);
          [[x, y], [tx, ty], [tx - side * Math.sin(angle), ty + side * Math.cos(angle)]].forEach(([px, py], i) => {
            handles[i].style.left = (Math.min(.98, Math.max(.02, px / w)) * 100) + '%';
            handles[i].style.top = (Math.min(.97, Math.max(.03, py / h)) * 100) + '%';
          });
        };
        const apply = (patch, save = true) => {
          const draft = window.tplGetContextualData(id)?.motionEffect || {};
          const next = {...draft, ...patch};
          if (save) {
            Object.assign(current, patch);
            window.tplSetContextualData(id, {motionEffect: next});
            for (const [key, value] of Object.entries(patch)) {
              const field = panel.querySelector('#motion-effect-' + key);
              if (!field) continue;
              field.value = value;
              const output = field.parentElement.querySelector('output');
              if (output && field.type === 'range') output.textContent = field.value;
            }
          }
          const values = settings(id, next);
          redraw(values);
          step(stage, id, Number(root.dataset.time || 0), false, values);
        };
        handles.forEach((handle, index) => {
          let drag;
          handle.onpointerdown = event => {
            if (event.button !== 0) return;
            event.stopPropagation();
            drag = {id: event.pointerId, initial: settings(id)};
            handle.setPointerCapture(event.pointerId);
          };
          handle.onpointermove = event => {
            if (!drag || drag.id !== event.pointerId) return;
            event.stopPropagation();
            const rect = canvas.getBoundingClientRect();
            const x = clamp((event.clientX - rect.left) / rect.width);
            const y = clamp((event.clientY - rect.top) / rect.height);
            const c = drag.initial;
            const dx = (x - c.x) * canvas.width, dy = (y - c.y) * canvas.height;
            const angle = renderer(id).lightAngle(c) * Math.PI / 180;
            const normal = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle));
            drag.patch = index === 0 ? {x, y} : index === 1
              ? {aim: 'Custom angle', angle: Math.round(Math.atan2(dy, dx) * 180 / Math.PI)}
              : {span: Math.min(1.5, Math.max(.04, (normal / Math.min(canvas.width, canvas.height) - .05) / .22))};
            if (index === 1 && c.lightType === 'Window sunlight') {
              drag.patch.windowCastDistance = Math.min(1.4, Math.max(.07, Math.hypot(dx, dy) / canvas.width));
            }
            if (c.motion === 'Classic sweep' || c.motion === 'Orbit') drag.patch.motion = 'Still';
            apply(drag.patch, false);
          };
          handle.onlostpointercapture = () => {
            if (drag?.patch && root.isConnected) apply(drag.patch);
            drag = null;
          };
          handle.onclick = event => event.stopPropagation();
          handle.onkeydown = event => {
            if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
            event.preventDefault();
            const c = settings(id);
            const delta = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
            if (index === 0) {
              const axis = ['ArrowLeft', 'ArrowRight'].includes(event.key) ? 'x' : 'y';
              apply({[axis]: clamp(c[axis] + .01 * delta)});
            } else if (index === 1) {
              apply({aim: 'Custom angle', angle: ((renderer(id).lightAngle(c) + delta * 5 + 540) % 360) - 180});
            } else {
              apply({span: Math.min(1.5, Math.max(.04, c.span + .025 * delta))});
            }
          };
        });
        panel.oninput = () => { if (overlay.isConnected) queueMicrotask(() => redraw()); };
        overlay.onkeydown = event => {
          if (event.key === 'Escape') { overlay.remove(); editBeam.setAttribute('aria-pressed', 'false'); editBeam.focus(); }
        };
        redraw();
      };
      let pending;
      pick.onclick = () => {
        if (pending) { pending.abort(); return; }
        const stage = document.getElementById('tpl-modal-preview-stage');
        const root = stage?.querySelector('.motion-template-effect');
        const canvas = effectCanvas(root);
        if (!canvas) return;
        pending = new AbortController();
        const {signal} = pending;
        const cursor = stage.style.cursor;
        stage.style.cursor = 'crosshair';
        pick.setAttribute('aria-pressed', 'true');
        status.textContent = 'Click the light in the preview.';
        signal.addEventListener('abort', () => {
          pending = null;
          stage.style.cursor = cursor;
          pick.setAttribute('aria-pressed', 'false');
          status.textContent = '';
        }, {once: true});
        document.addEventListener('keydown', event => {
          if (event.key === 'Escape') pending?.abort();
        }, {signal});
        stage.addEventListener('click', event => {
          if (!pick.isConnected || !canvas.isConnected) { pending?.abort(); return; }
          const rect = canvas.getBoundingClientRect();
          const x = clamp((event.clientX - rect.left) / rect.width);
          const y = clamp((event.clientY - rect.top) / rect.height);
          event.stopImmediatePropagation();
          const c = settings(id);
          const color = renderer(id).sampleLight(root.motionTemplate, c, canvas.width, canvas.height, x, y);
          pending?.abort();
          const patch = {x, y, ...(color ? {color} : {})};
          if (c.motion === 'Classic sweep' || c.motion === 'Orbit') patch.motion = 'Sweep';
          Object.assign(current, patch);
          window.tplSetContextualData(id, {motionEffect: {...(window.tplGetContextualData(id)?.motionEffect || {}), ...patch}});
          for (const [key, value] of Object.entries(patch)) {
            const input = panel.querySelector('#motion-effect-' + key);
            if (!input) continue;
            input.value = value;
            const output = input.parentElement.querySelector('output');
            if (output && input.type === 'range') output.textContent = input.value;
          }
          status.textContent = color ? 'Origin and color matched.' : 'Origin placed. This image could not be sampled.';
          step(stage, id, Number(root.dataset.time || 0));
        }, {capture: true, signal});
      };
    }
    if (id === 'onion-skin-motion-trail') {
      const help = document.createElement('p');
      help.textContent = 'Choose Custom path and enable editing. Drag the start, bend, or end handle on the stage.';
      panel.append(help);
    }
    if (id === 'whoosh-slide' || id === 'kinetic-type' || id === 'static-transition' || id === 'teleport-glitch') {
      const usage=document.createElement('p');
      usage.textContent=id==='whoosh-slide'
        ? 'Use between chapters, locations, or speaker introductions. Upload a transparent subject and choose the two scenes.'
        : id==='kinetic-type' ? 'Use for chapter titles or a key line. Each word enters in order with its own movement.'
          : id==='static-transition' ? 'Use TV static to break between shots; the handoff can reveal the next shot with a light leak or a white flash.'
            : 'Use for a sharp subject reveal, title pop, or scene change. Upload a transparent cutout and tune its direction, scale, glitch, and impact flash.';
      panel.append(usage);
    }

    if (isPaperTemplate(id)) {
      const copy=document.createElement('button');
      copy.type='button'; copy.textContent='Copy paper overlay';
      copy.onclick=()=>window.copyPaperOverlay?.();
      panel.append(copy);
    }
    const isFlythrough = !!window.EditorialFlythrough?.fields[id];
    const flySections = {};
    if (isFlythrough) {
      heading.hidden = true;
      const chevSvg = window.RgInspectorUI?.CHEV || '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
      for (const [secKey, title] of [
        ['content', id === 'cinematic-card-flythrough' ? 'Cards & Motion' : 'Titles & Motion'],
        ['camera', 'Camera & Timing'],
        ['look', 'Look & Backdrop']
      ]) {
        const card = document.createElement('div');
        card.style.cssText = 'padding:0;margin-bottom:14px;';
        const hdr = document.createElement('div');
        hdr.setAttribute('role', 'button');
        hdr.tabIndex = 0;
        hdr.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:space-between;background:transparent;border:0;padding:0;margin:0 0 12px;cursor:pointer;color:#EDEBF2;font-size:13px;font-weight:600;text-align:left;';
        hdr.innerHTML = `<span>${title}</span><span class="rg-fly-chev" style="display:inline-flex;color:#AEABB8;transition:transform .16s ease;">${chevSvg}</span>`;
        const body = document.createElement('div');
        body.style.cssText = 'display:flex;flex-direction:column;gap:14px;';
        hdr.addEventListener('click', () => {
          const open = body.style.display !== 'none';
          body.style.display = open ? 'none' : 'flex';
          hdr.style.marginBottom = open ? '0' : '12px';
          const ch = hdr.querySelector('.rg-fly-chev');
          if (ch) ch.style.transform = open ? 'rotate(-90deg)' : '';
        });
        card.append(hdr, body);
        panel.append(card);
        flySections[secKey] = body;
      }
      mountFlyControls(id, flySections);
      const path = document.createElement('canvas');
      path.width = 320;
      path.height = 100;
      path.style.cssText = 'width:100%;height:100px;touch-action:none;background:#14151e;border-radius:8px;cursor:grab';
      path.setAttribute('aria-label', 'Camera path. Drag its three waypoints or use the waypoint sliders below.');
      flySections.camera.append(path);
      const stageEdit = document.createElement('button');
      stageEdit.type = 'button';
      stageEdit.textContent = 'Edit path on stage';
      stageEdit.setAttribute('aria-pressed', 'false');
      flySections.camera.insertBefore(stageEdit, path);
      const diagramStyle = path.style.cssText;
      const restoreDiagram = () => {
        flySections.camera.insertBefore(path, stageEdit.nextSibling);
        path.style.cssText = diagramStyle;
        stageEdit.setAttribute('aria-pressed', 'false');
      };
      stageEdit.onclick = () => {
        if (path.parentElement !== flySections.camera && path.isConnected) {
          restoreDiagram();
          return;
        }
        const root = document.getElementById('tpl-modal-preview-stage')?.querySelector('.motion-template-effect');
        if (!root || root.dataset.effect !== id) return;
        root.querySelector('[data-flythrough-route]')?.remove();
        path.dataset.flythroughRoute = '';
        path.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;pointer-events:auto;cursor:grab;z-index:15;background:#10152220';
        root.append(path);
        stageEdit.setAttribute('aria-pressed', 'true');
      };
      path.tabIndex = 0;
      path.onkeydown = event => { if (event.key === 'Escape') { restoreDiagram(); stageEdit.focus(); } };
      const ctx = path.getContext('2d');
      const map = (x, y) => [15 + (x + 100) * 1.45, 12 + (y + 100) * .38];
      const showPath = () => {
        const c = settings(id);
        const points = Array.from({length: 3}, (_, i) => map(c['wayX' + i], c['wayY' + i]));
        ctx.clearRect(0, 0, path.width, path.height);
        ctx.strokeStyle = '#ad8bef';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        ctx.quadraticCurveTo(...points[1], ...points[2]);
        ctx.stroke();
        ctx.font = '11px system-ui';
        for (const [i, [x, y]] of points.entries()) {
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#f3eaff';
          ctx.fill();
          ctx.fillText(String(i + 1), x + 9, y + 4);
        }
        return points;
      };
      let active = -1;
      let pointer;
      const position = event => {
        const rect = path.getBoundingClientRect();
        return [(event.clientX - rect.left) / rect.width * 320, (event.clientY - rect.top) / rect.height * 100];
      };
      path.onpointerdown = event => {
        if (event.button !== 0 || pointer !== undefined) return;
        const [x, y] = position(event);
        active = showPath().map(([px, py]) => Math.hypot(px - x, py - y)).reduce((best, distance, i, all) =>
          distance < 18 && (best < 0 || distance < all[best]) ? i : best, -1);
        if (active < 0) return;
        pointer = event.pointerId;
        path.setPointerCapture(pointer);
      };
      path.onpointermove = event => {
        if (event.pointerId !== pointer) return;
        const [x, y] = position(event);
        for (const [axis, value] of [['X', (x - 15) / 1.45 - 100], ['Y', (y - 12) / .38 - 100]]) {
          const slider = panel.querySelector('#motion-effect-way' + axis + active);
          slider.value = Math.round(Math.max(-100, Math.min(100, value)));
          slider.dispatchEvent(new Event('input', {bubbles: true}));
        }
      };
      path.onlostpointercapture = () => { pointer = undefined; active = -1; };
      panel.addEventListener('input', showPath);
      showPath();
    }
    const skySections = new Map();
    if (id === 'sky-drop-report') {
      heading.textContent = 'Sky Drop Report';
      for (const name of ['Copy and media', 'Sky and shadow', 'Headline motion', 'Reader and paper motion', 'Parcel motion', 'Chart and counter motion']) {
        const section = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = name;
        section.open = name === 'Copy and media';
        section.append(summary);
        skySections.set(name, section);
        panel.append(section);
      }
    }
    const skySection = key => {
      if (/^skyParcel\d/.test(key)) return 'Parcel motion';
      if (/^sky(?:Grid|Drift|Focus|Shadow)/.test(key)) return 'Sky and shadow';
      if (/^skyOpening/.test(key)) return 'Headline motion';
      if (/^sky(?:Bar|Counter(?!Label))/.test(key)) return 'Chart and counter motion';
      if (/^sky(?:In|Out|Paper(?!Headline)|Reader[XY]|ReaderSize|ReaderMotionBlur|Zoom|Punch|Focus[XY]|Sway)/.test(key)) return 'Reader and paper motion';
      return 'Copy and media';
    };
    const current = settings(id);
    const paperUpload = document.createElement('details');
    const paperUploadHeading = document.createElement('summary');
    paperUploadHeading.textContent = 'Upload a paper image (optional)';
    paperUpload.append(paperUploadHeading);
    paperUpload.open = !!current.paperImage;
    const atmosphere = document.createElement('details');
    atmosphere.className = 'motion-effect-atmosphere';
    const atmosphereHeading = document.createElement('summary');
    atmosphereHeading.textContent = 'Backdrop and particles';
    atmosphere.append(atmosphereHeading);
    for (const [key, title, spec, max, increment] of fields[id]) {
      if (id === 'freak-show-circus-25d' && key !== 'freakScene' && key !== 'zIndex') {
        const archiveSelected = current.freakScene === window.CarnivalArchive.scene;
        if (archiveSelected !== key.startsWith('archive')) continue;
      }
      const label = document.createElement('label');
      label.setAttribute('data-field-key', key);
      const caption = document.createElement('span');
      caption.textContent = title;
      label.append(caption);
      const select = Array.isArray(spec);
      const mediaInput = spec === 'media';
      const imageInput = spec === 'image' || mediaInput;
      const textInput = !imageInput && !select && typeof spec === 'string' && !/^#[0-9a-f]{6}$/i.test(spec);
      const input = document.createElement(select ? 'select' : 'input');
      if (select) {
        for (const choice of spec) input.add(new Option(choice));
      } else if (typeof spec === 'number') {
        Object.assign(input, {type: 'range', min: spec, max, step: increment});
      } else input.type = imageInput ? 'file' : textInput ? 'text' : 'color';
      if (imageInput) input.accept = id === 'onion-skin-motion-trail' && key === 'video'
        ? 'video/*' : mediaInput ? 'image/*,video/*' : 'image/*';
      input.id = `motion-effect-${key}`;
      input.setAttribute('aria-label', title);
      label.htmlFor = input.id;
      if (input.type !== 'file') input.value = current[key];
      const value = document.createElement('output');
      const format = () => ['saturation', 'intensity', 'vignette', 'haze'].includes(key)
        ? `${Math.round(Number(input.value) * 100)}%` : input.value;
      if (input.type === 'range') value.textContent = format();
      input.addEventListener('input', () => {
        if (input.type === 'file') {
          const file = input.files?.[0];
          if (!file) return;
          if (mediaInput) {
            if (id === 'onion-skin-motion-trail' && key === 'video' && !file.type.startsWith('video/')) return;
            const form=new FormData();
            const extension=file.name.match(/\.[a-z0-9]+$/i)?.[0] || '';
            form.append('files',file,`recording-${crypto.randomUUID()}${extension}`);
            const previous=input.parentElement.querySelector('[role="status"]');
            previous?.remove();
            const status=document.createElement('span');
            status.setAttribute('role','status');
            status.textContent='Uploading media…';
            input.after(status);
            fetch('/api/upload',{method:'POST',body:form})
              .then(response=>response.json())
              .then(result=>{
                const url=result.files?.[0]?.url;
                if (!result.success || !url) throw new Error('Upload failed');
                const draft={...(window.tplGetContextualData(id)?.motionEffect || {}),[key]:url};
                if (id === 'onion-skin-motion-trail' && key === 'video') {
                  draft.scene = 'Video footage';
                  current.scene = draft.scene;
                  const select = panel.querySelector('#motion-effect-scene');
                  if (select) select.value = draft.scene;
                }
                if(id==='grunge-text' && key==='grungeMedia') {
                  draft.grungeFill='Image or video';
                  current.grungeFill=draft.grungeFill;
                  const fillSelect=panel.querySelector('#motion-effect-grungeFill');
                  if(fillSelect) fillSelect.value=draft.grungeFill;
                }
                window.tplSetContextualData(id,{motionEffect:draft});
                status.textContent='Media ready';
                const stage=document.getElementById('tpl-modal-preview-stage');
                const root=stage?.querySelector('.motion-template-effect');
                if(root?.dataset.effect===id) step(stage,id,Number(root.dataset.time || 0));
              }).catch(()=>{status.textContent='Could not upload media';});
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            const settings = {...(window.tplGetContextualData(id)?.motionEffect || {}), [key]: reader.result};
            if (id === 'onion-skin-motion-trail' && key === 'backdropImage') {
              settings.background = 'Image';
              current.background = 'Image';
              const backdrop = panel.querySelector('#motion-effect-background');
              if (backdrop) backdrop.value = 'Image';
            }
            window.tplSetContextualData(id, {motionEffect: settings});
            if (key.startsWith('archive-')) panel.dispatchEvent(new Event('archive-media-change'));
            const primaryPhotoKeys = ['image', 'thrillerImage', 'impactBackground', 'quoteBackdrop', 'roomImage', 'paperImage', 'grungeBackgroundImage', 'plate', 'firstBackground', 'outgoing', 'subjectImage', 'portraitImage', 'device'];
            if (primaryPhotoKeys.includes(key) && window.topCustomizerState?.currentTpl?.id === id) {
              window.topCustomizerState.primaryUrl = reader.result;
              if (Array.isArray(window.projectScenes) && typeof window.activeStoryboardSceneIndex === 'number' && window.projectScenes[window.activeStoryboardSceneIndex]) {
                window.projectScenes[window.activeStoryboardSceneIndex].thumb = reader.result;
              }
            }
            const stage = document.getElementById('tpl-modal-preview-stage');
            step(stage, id, Number(stage?.querySelector('.motion-template-effect')?.dataset.time || 0));
          };
          reader.readAsDataURL(file);
          return;
        }
        if (key === 'freakScene') {
          const motionEffect = window.tplGetContextualData(id)?.motionEffect || {};
          window.tplSetContextualData(id, {motionEffect: {...motionEffect, freakScene: input.value}});
          const replacement = document.createElement('div');
          inspector(id, replacement);
          panel.replaceWith(replacement.firstElementChild);
          const stage = document.getElementById('tpl-modal-preview-stage');
          syncDuration(id, stage?.querySelector('.motion-template-effect'));
          step(stage, id, 0);
          window.replayCustomizerMotion?.();
          window.organizeUniversalTemplateControls?.();
          return;
        }
        if (id === 'sky-drop-report' && key === 'skyScenario') {
          window.tplSetContextualData(id, {motionEffect:{skyScenario:input.value}});
          const replacement = document.createElement('div');
          inspector(id, replacement);
          panel.replaceWith(replacement.firstElementChild);
          const stage = document.getElementById('tpl-modal-preview-stage');
          step(stage,id,0);
          window.replayCustomizerMotion?.();
          return;
        }
        current[key] = input.type === 'range' ? Number(input.value) : input.value;
        const patch = {[key]: current[key]};
        if (isFlythrough && key === 'travelMode') {
          patch.flyPathPicked = true;
          const scene = document.getElementById('tpl-modal-preview-stage')?.querySelector('.motion-template-effect');
          if (scene) scene.flyCamera = null;
        }
        if (isFlythrough && key.startsWith('way')) {
          patch.travelMode = 'Custom path';
          patch.flyPathPicked = true;
          const mode = panel.querySelector('#motion-effect-travelMode');
          if (mode) mode.value = patch.travelMode;
          const scene = document.getElementById('tpl-modal-preview-stage')?.querySelector('.motion-template-effect');
          if (scene) scene.flyCamera = null;
        }
        if (id === 'light-rays-lens-leaks' && key === 'scenePreset' && current[key] === 'Coastal lighthouse') {
          Object.assign(patch, renderer(id).lighthouseLight);
          Object.assign(current, patch);
          for (const [name, next] of Object.entries(patch)) {
            const field = panel.querySelector('#motion-effect-' + name);
            if (!field) continue;
            field.value = next;
            const output = field.parentElement.querySelector('output');
            if (output && field.type === 'range') output.textContent = field.value;
          }
        }
        // A custom color is an explicit fill choice; select solid lettering so
        // the preset's material fill cannot hide the chosen color.
        if (id === 'grunge-text' && key === 'grungeTextColor') {
          current.grungeFill = 'Solid color';
          patch.grungeFill = current.grungeFill;
          const fillMode = panel.querySelector('#motion-effect-grungeFill');
          if (fillMode) fillMode.value = current.grungeFill;
        }
        // Picking a color is an explicit override: switch the source mode too,
        // otherwise the preset accent masks the new value until another click.
        if (id === 'countdown-timer' && key === 'accent') {
          current.customAccent = 'Custom color';
          patch.customAccent = 'Custom color';
          const source = panel.querySelector('#motion-effect-customAccent');
          if (source) source.value = 'Custom color';
        }
        if (input.type === 'range') value.textContent = format();
        window.tplSetContextualData(id, {motionEffect: {...(window.tplGetContextualData(id)?.motionEffect || {}), ...patch}});
        const stage = document.getElementById('tpl-modal-preview-stage');
        const root = stage?.querySelector('.motion-template-effect');
        if (root) { syncDuration(id, root); step(stage, id, Number(root.dataset.time || 0)); }
        if (id==='imessage' && key==='motion') window.replayCustomizerMotion?.();
        if (key==='scenario' && id==='subject-25d-parallax') {
          const updated = settings(id);
          for (const titleKey of ['title','subtitle','stamp']) {
            const field = panel.querySelector('#motion-effect-'+titleKey);
            if (field) field.value = updated[titleKey];
          }
        }
      });
      label.append(value, input);
      const isTrailPreview = id === 'onion-skin-motion-trail' && key === 'scene';
      const isSkyPreview = id === 'sky-drop-report' && key === 'skyScenario';
      if (isSkyPreview) {
        const note = window.EditorialStage.skyStoryNotes[current.skyScenario];
        if (note) {
          const description = document.createElement('small');
          description.textContent = note;
          label.append(description);
        }
      }
      if (isSkyPreview || isTrailPreview || (id==='paper-cutout-transitions' && key==='paperMotion')) {
        const preview=document.createElement('canvas');
        preview.width=256;
        preview.height=144;
        preview.style.cssText='display:block;width:100%;height:105px;object-fit:contain';
        preview.setAttribute('aria-label', isSkyPreview ? 'Selected story preview' : isTrailPreview ? 'Preview of the subject and ghost frames' : 'Animated preview of the selected cutout and motion');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const ctx=preview.getContext('2d');
        let lastFrame=-Infinity;
        function animate(now) {
          if (!preview.isConnected) return;
          if (now-lastFrame>=66 && preview.getClientRects().length) {
            lastFrame=now;
            const c=settings(id);
            const stage = document.getElementById('tpl-modal-preview-stage');
            const effect = stage?.querySelector('.motion-template-effect');
            const duration = isTrailPreview && c.scene === 'Video footage'
              ? Number(effect?.dataset.duration || 3) : sceneDuration(id,isSkyPreview ? 12 : isTrailPreview ? 3 : 1);
            const time = isTrailPreview && c.scene === 'Video footage'
              ? Number(effect?.dataset.time || 0)
              : reducedMotion.matches ? duration*.57 : Math.min(duration,(now/1000)%(duration+.45));
            ctx.clearRect(0,0,preview.width,preview.height);
            renderer(id).draw(ctx,preview.width,preview.height,{id},c,time,duration);
          }
          requestAnimationFrame(animate);
        }
        label.append(preview);
        requestAnimationFrame(animate);
      } else if (select && id === 'light-rays-lens-leaks' && key === 'scenePreset') {
        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:6px;';
        const choices = [
          { val: 'Twilight sailboat', label: 'Sailboat', img: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=360&auto=format&fit=crop&q=70' },
          { val: 'Foggy castle', label: 'Castle', img: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=360&auto=format&fit=crop&q=70' },
          { val: 'Coastal lighthouse', label: 'Lighthouse', img: '/assets/lighthouse-scene.jpg' }
        ];
        const syncCards = () => {
          const curVal = input.value;
          Array.from(grid.children).forEach((card) => {
            const active = card.dataset.presetVal === curVal;
            card.style.borderColor = active ? '#8b5cf6' : 'rgba(255,255,255,0.12)';
            card.style.boxShadow = active ? '0 0 0 1px rgba(139,92,246,0.55)' : 'none';
          });
        };
        choices.forEach((ch) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.presetVal = ch.val;
          btn.style.cssText = 'display:flex;flex-direction:column;gap:3px;padding:3px;border-radius:7px;border:1.5px solid rgba(255,255,255,0.12);background:#0b0d14;cursor:pointer;overflow:hidden;text-align:center;';
          btn.innerHTML = `<img src="${ch.img}" alt="${ch.label}" style="width:100%;height:42px;object-fit:cover;border-radius:4px;display:block;"><span style="font-size:10px;font-weight:600;color:#e2e8f0;line-height:1.2;">${ch.label}</span>`;
          btn.addEventListener('click', () => {
            const draft = { ...(window.tplGetContextualData(id)?.motionEffect || {}), scenePreset: ch.val };
            delete draft.image;
            if (ch.val === 'Coastal lighthouse') {
              const lighthouse = renderer(id).lighthouseLight;
              Object.assign(draft, lighthouse);
              Object.keys(lighthouse).forEach((k) => {
                current[k] = draft[k];
                const el = panel.querySelector(`#motion-effect-${k}`);
                if (el) el.value = String(draft[k]);
              });
            }
            input.value = ch.val;
            current.scenePreset = ch.val;
            window.tplSetContextualData(id, { motionEffect: draft });
            syncCards();
            panel.querySelector('#motion-effect-lightType')?.dispatchEvent(new Event('input', { bubbles: true }));
            const stage = document.getElementById('tpl-modal-preview-stage');
            step(stage, id, Number(stage?.querySelector('.motion-template-effect')?.dataset.time || 0));
          });
          grid.append(btn);
        });
        input.addEventListener('input', syncCards);
        syncCards();
        label.append(grid);
      } else if (select && id === 'light-rays-lens-leaks' && (key === 'lightType' || key === 'motion')) {
        const preview = document.createElement('canvas');
        preview.width = 240;
        preview.height = 96;
        preview.style.cssText = 'display:block;width:100%;height:78px;border-radius:8px;background:#070912;margin-top:6px;border:1px solid rgba(255,255,255,0.08);';
        const pCtx = preview.getContext('2d');
        let lastFrame = -Infinity;
        function animateLightPreview(now) {
          if (!preview.isConnected) return;
          if (now - lastFrame >= 66 && preview.getClientRects().length) {
            lastFrame = now;
            const c = { ...settings(id), beamOnly: 'On' };
            pCtx.clearRect(0, 0, preview.width, preview.height);
            pCtx.fillStyle = '#070912';
            pCtx.fillRect(0, 0, preview.width, preview.height);
            renderer(id).draw(pCtx, preview.width, preview.height, { id }, c, (now / 1000) % 4, 4);
          }
          requestAnimationFrame(animateLightPreview);
        }
        label.append(preview);
        requestAnimationFrame(animateLightPreview);
      } else if (select && ((id==='grunge-text' && ['grungeLook','grungeBackdrop'].includes(key)) || (id==='heavy-elliptical-vignette' && key==='thrillerBackdrop') || (id==='map-pin-drop' && key.startsWith('mapLeg')) || (id==='archival-highlight' && key==='documentMotion') || ((isPaperTemplate(id) || id === 'imessage' || id === 'static-transition' || id === 'classified-stamp' || id === 'paper-cutout-transitions' || id === 'ink-recede')) && (['style','paperStyle','sceneBackdrop','backdrop'].includes(key) || (isTypewriter(id) && key==='look') || (id==='paper-cutout-transitions' && key==='paperMotion') || (id==='ink-recede' && ['inkRetreat','inkPreset','inkOverlay','inkDirection'].includes(key))))) {
        const thumbnail = document.createElement('img');
        thumbnail.alt = '';
        thumbnail.style.cssText = 'width:100%;height:86px;object-fit:contain;pointer-events:none';
        const refresh = () => {
          const url = window.EditorialStage?.previewImage(id,key,input.value,current.style);
          thumbnail.hidden = !url;
          if (url) thumbnail.src=url;
          else thumbnail.removeAttribute('src');
        };
        input.addEventListener('input',refresh);
        if (key==='paperMotion') panel.querySelector('#motion-effect-style')?.addEventListener('input',refresh);
        refresh();
        label.append(thumbnail);
      }
      if (select && !input.hidden &&
          /backdrop|background|animation|motion|transition|entrance|reveal|preset|appearance|style|^look$|^theme$|^direction$/i.test(title) &&
          !label.querySelector('canvas,.motion-grain-tiles,button')){
        const preview = document.createElement('canvas');
        preview.className = 'rm-preset-frame';
        preview.width = 256;
        preview.height = 144;
        preview.setAttribute('aria-hidden','true');
        const play = document.createElement('button');
        play.type = 'button';
        play.className = 'rm-preset-play';
        play.textContent = 'Play preview';
        play.setAttribute('aria-label', 'Play ' + title.toLowerCase() + ' preview');
        const surface = preview.getContext('2d');
        const config = {template: {...window.topCustomizerState?.currentTpl, id}, settings: {}};
        const length = sceneDuration(id, 3);
        let frame = 0;
        const paint = (seconds) => {
          if (!surface || !preview.isConnected) return;
          const image = label.querySelector('img');
          preview.hidden = !!(image && !image.hidden && image.getAttribute('src'));
          if (preview.hidden) return;
          config.settings = {...settings(id), [key]: input.value};
          surface.clearRect(0, 0, preview.width, preview.height);
          draw(surface, preview.width, preview.height, config, seconds, length);
        };
        const refresh = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => paint(length * .42));
        };
        input.addEventListener('input', refresh);
        input.addEventListener('change', refresh);
        if (/animation|motion|transition|entrance|reveal|direction/i.test(title)){
          play.addEventListener('click', () => {
            cancelAnimationFrame(frame);
            const start = performance.now();
            const tick = (now) => {
              if (!preview.isConnected) return;
              const elapsed = (now-start)/1000;
              paint(Math.min(elapsed,length));
              if (elapsed < length) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
          });
          label.append(preview, play);
        } else label.append(preview);
        refresh();
        // The renderer may be waiting for a preset image on the first frame.
        const firstFrame = frame;
        window.setTimeout(() => { if (frame === firstFrame) paint(length * .42); }, 450);
      }
      if (imageInput) {
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.textContent = id === 'sky-drop-report' ? 'Remove' : 'Use preset image';
        if (id === 'sky-drop-report') {
          reset.setAttribute('aria-label', 'Remove custom image for ' + title.toLowerCase());
          label.style.cssText += ';display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center';
          caption.style.gridColumn = '1 / -1';
          input.style.cssText += ';min-width:0;width:100%';
        }
        reset.hidden = id === 'sky-drop-report'
          ? !window.tplGetContextualData(id)?.motionEffect?.[key] : !current[key];
        input.addEventListener('change', () => { reset.hidden = !input.files?.length; });
        reset.addEventListener('click', () => {
          const draft = {...(window.tplGetContextualData(id)?.motionEffect || {})};
          delete draft[key];
          window.tplSetContextualData(id, {motionEffect: draft});
          input.value = ''; reset.hidden = true;
          if (key.startsWith('archive-')) panel.dispatchEvent(new Event('archive-media-change'));
          const stage = document.getElementById('tpl-modal-preview-stage');
          step(stage, id, Number(stage?.querySelector('.motion-template-effect')?.dataset.time || 0));
        });
        label.append(reset);
      }
      if (key === 'grainStyle') {
        const tiles = document.createElement('div');
        tiles.className = 'motion-grain-tiles';
        const sync = () => {
          for (const button of tiles.children) button.setAttribute('aria-pressed', String(button.textContent === input.value));
        };
        for (const choice of spec) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = choice;
          button.onclick = () => {
            input.value = choice;
            input.dispatchEvent(new Event('input', {bubbles: true}));
          };
          tiles.append(button);
        }
        input.hidden = true;
        input.addEventListener('input', sync);
        label.append(tiles);
        sync();
      }
      const backdropControl = id === 'interview-cutin' && key.startsWith('dust')
        || id === 'flash-frame' && key.startsWith('grain')
        || id === 'fast-cut-montage' && key.startsWith('target')
        || id === punch && /^(studio|spill|light|shade|edge)/.test(key);
      const optionalPaperImage = key === 'paperImage' && isPaperTemplate(id);
      if (isFlythrough) {
        const group = ['lookStyle','atmosphere','solidColor','backgroundEnd','backgroundImage','backgroundFit','backgroundParallax','outlineColor','outlineWidth','rounding','shadow','extrusion','haze','stars'].includes(key)
          ? flySections.look : key.startsWith('way') || ['travelMode','travel','spacing','holdAt','holdTime'].includes(key)
            ? flySections.camera : flySections.content;
        if (key === 'lookStyle') {
          const tiles = document.createElement('div');
          tiles.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';
          for (const [name, style] of Object.entries(window.EditorialFlythrough.styles)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = name;
            button.style.cssText = `min-height:52px;border-radius:7px;background:linear-gradient(${style[0]},${style[1]});color:${style[2]};font-family:${style[4]};font-weight:${style[3]};border:1px solid #9c91ad`;
            const sync = () => {
              button.setAttribute('aria-pressed', String(input.value === name));
              button.style.outline = input.value === name ? '2px solid #b28af6' : '';
            };
            input.addEventListener('input', sync);
            button.onclick = () => { input.value = name; input.dispatchEvent(new Event('input', {bubbles: true})); };
            sync();
            tiles.append(button);
          }
          group.append(tiles);
        }
        if (/^card\d+$/.test(key)) {
          const thumbnail = document.createElement('img');
          thumbnail.alt = '';
          thumbnail.src = current[key] && current[key] !== 'image' ? current[key]
            : '/assets/cinematic-flythrough/card-' + (Number(key.slice(4)) + 1) + '.webp';
          thumbnail.style.cssText = 'width:64px;height:38px;object-fit:cover;border-radius:4px';
          label.insertBefore(thumbnail, input);
          input.addEventListener('input', () => {
            if (input.files?.[0]) {
              const reader = new FileReader();
              reader.onload = () => { thumbnail.src = reader.result; };
              reader.readAsDataURL(input.files[0]);
            }
          });
        }
        group.append(label);
        continue;
      }
      (skySections.get(skySection(key)) || (optionalPaperImage ? paperUpload : backdropControl ? atmosphere : panel)).append(label);
    }
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset effect';
    reset.addEventListener('click', () => {
      window.tplSetContextualData(id, {motionEffect: {}});
      const owner = panel.parentElement;
      if (owner === host) inspector(id, host);
      else {
        const replacement = document.createElement('div');
        inspector(id, replacement);
        panel.replaceWith(replacement.firstElementChild);
      }
      const stage = document.getElementById('tpl-modal-preview-stage');
      step(stage, id, Number(stage?.querySelector('.motion-template-effect')?.dataset.time || 0));
    });
    if (paperUpload.children.length > 1) panel.append(paperUpload);
    if (atmosphere.children.length > 1) panel.append(atmosphere);
    panel.append(reset);
    if (id === decode && window.tplBuildUniversalBgHtml) {
      const backdrop = document.createElement('div');
      backdrop.className = 'ubg-backdrop-host';
      backdrop.innerHTML = window.tplBuildUniversalBgHtml({
        backdropStyle: 'decode_depth', fxEmbers: false, ...window.tplGetContextualData?.(id)
      }, id);
      panel.append(backdrop);
      window.tplWireUniversalBgControls?.(id, backdrop);
    }
    if (id === 'light-rays-lens-leaks') {
      const lensOnlyKeys = new Set(['orbMidColor', 'orbOuterColor', 'orbIntensity', 'orbSize', 'ray1Color', 'ray2Color', 'ray3Color', 'conicIntensity', 'conicSpeed', 'streakCoreColor', 'streakIntensity', 'streakThickness']);
      const syncLightFields = () => {
        const lt = panel.querySelector('#motion-effect-lightType')?.value || current.lightType || 'Lens leak & rays';
        const isLens = lt === 'Lens leak & rays';
        panel.querySelectorAll('[data-field-key]').forEach((el) => {
          const k = el.getAttribute('data-field-key');
          if (lensOnlyKeys.has(k)) el.style.display = isLens ? '' : 'none';
          if (k === 'projectorProp') el.style.display = lt === 'Projector' ? '' : 'none';
          if (k.startsWith('window')) el.style.display = lt === 'Window sunlight' ? '' : 'none';
          if (k === 'count') el.style.display = lt === 'Laser fan' ? '' : 'none';
        });
      };
      panel.querySelector('#motion-effect-lightType')?.addEventListener('input', syncLightFields);
      syncLightFields();
    }
    if (isFlythrough) enhanceFlythroughInspector(id, flySections, panel);
    host.append(panel);
    return true;
  }

  function enhanceFlythroughInspector(id, flySections, panel) {
    const UI = window.RgInspectorUI;
    if (!UI) return;
    const hideEl = el => {
      if (!el) return;
      el.hidden = true;
      el.setAttribute('aria-hidden', 'true');
      el.style.setProperty('display', 'none', 'important');
    };
    const setField = (key, val) => {
      const inp = panel.querySelector('#motion-effect-' + key);
      if (!inp) return;
      inp.value = val;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const svgFor = (anim, active) => (typeof UI.motionSchematicSvg === 'function' ? UI.motionSchematicSvg(anim, active) : '');

    // Normalize all range labels inside flySections into 14px .rg-slider-stack with .ts-uni-slider
    for (const sec of Object.values(flySections)) {
      if (!sec) continue;
      sec.style.cssText = 'display:flex;flex-direction:column;gap:14px;';
      sec.querySelectorAll('input[type="range"]').forEach(r => {
        r.classList.add('ts-uni-slider');
        const lbl = r.closest('label');
        if (lbl) lbl.style.cssText = 'display:flex;flex-direction:column;gap:8px;font-size:12px;color:#AEABB8;margin:0;';
      });
    }

    // 1. Content / Titles: Scene display 3-tile tray + Copy overlay + Text Part Editor
    const contentSec = flySections.content;
    if (contentSec) {
      const draft = window.tplGetContextualData?.(id)?.motionEffect || {};
      const curDisp = draft.sceneDisplay || 'full';
      const dispWrap = document.createElement('div');
      dispWrap.className = 'rg-slider-stack';
      const trayTiles = [
        ['full', 'Full scene', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>'],
        ['black', 'Black', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>'],
        ['titles-only', 'Titles only', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>']
      ];
      dispWrap.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:8px;">` +
        `<span style="${UI.LB}">Scene display</span>` +
        `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;background:#1B1921;padding:4px;border-radius:10px;border:1px solid #36333F;">` +
        trayTiles.map(([v, lbl, ico]) => {
          const act = curDisp === v;
          return `<button type="button" class="rg-fly-disp-btn" data-disp="${v}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:9px 4px;border-radius:7px;border:1px solid ${act ? '#9863E5' : 'transparent'};background:${act ? '#281C3D' : 'transparent'};color:${act ? '#EDEBF2' : '#AEABB8'};font-size:11px;font-weight:600;white-space:nowrap;cursor:pointer;">${ico}<span>${lbl}</span></button>`;
        }).join('') +
        `</div></div>` +
        (UI.copyOverlayBtn ? UI.copyOverlayBtn({ id: 'fly-copy-overlay-btn', label: 'Copy title overlay' }) : '');

      dispWrap.querySelectorAll('.rg-fly-disp-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.disp;
          dispWrap.querySelectorAll('.rg-fly-disp-btn').forEach(b => {
            const a = b.dataset.disp === val;
            b.style.borderColor = a ? '#9863E5' : 'transparent';
            b.style.background = a ? '#281C3D' : 'transparent';
            b.style.color = a ? '#EDEBF2' : '#AEABB8';
          });
          const cur = window.tplGetContextualData?.(id)?.motionEffect || {};
          window.tplSetContextualData?.(id, { motionEffect: { ...cur, sceneDisplay: val } });
          const stage = document.getElementById('tpl-modal-preview-stage');
          if (stage) step(stage, id, Number(stage.querySelector('.motion-template-effect')?.dataset.time || 0));
        });
      });
      dispWrap.querySelector('#fly-copy-overlay-btn')?.addEventListener('click', () => {
        window.copyPaperOverlay?.();
      });

      if (UI.textPartEditor && UI.wireTextPartEditor) {
        const titleInputs = Array.from({ length: 5 }, (_, i) => panel.querySelector('#motion-effect-title' + i)).filter(Boolean);
        if (titleInputs.length) {
          const parts = titleInputs.map((inp, i) => ({
            key: 'title' + i,
            label: 'Title ' + (i + 1),
            value: inp.value || '',
            placeholder: 'Enter Title ' + (i + 1),
            hint: 'Edit Title ' + (i + 1)
          }));
          titleInputs.forEach(inp => hideEl(inp.closest('label')));
          const txtHost = document.createElement('div');
          const colInp = panel.querySelector('#motion-effect-textColor');
          const sizeInp = panel.querySelector('#motion-effect-titleSize');
          const fontInp = panel.querySelector('#motion-effect-fontFamily');
          if (fontInp) hideEl(fontInp.closest('label'));
          txtHost.innerHTML = UI.textPartEditor({
            idPrefix: 'fly-txt', label: '', parts, activePart: 'title0',
            showAddPart: false, showColor: !!colInp, textColor: colInp?.value || '#f2f4f6',
            showFont: true, showSize: true, showMotion: true
          });
          UI.wireTextPartEditor(txtHost, {
            idPrefix: 'fly-txt', parts, activePart: 'title0',
            onTextInput: (k, val) => setField(k, val),
            onColorInput: (hex) => setField('textColor', hex),
            onFontChange: (f) => {
              const map = { Inter: 'Inter', 'Playfair Display': 'Playfair Display', 'Space Mono': 'Space Mono', Georgia: 'Georgia', Arial: 'Arial' };
              setField('fontFamily', map[f] || 'Style default');
            },
            onSizeChange: (sz) => { if (sizeInp) setField('titleSize', Math.max(0.55, Math.min(1.6, sz / 22)).toFixed(2)); },
            onMotionChange: (anim, eeMode) => {
              const cur = window.tplGetContextualData?.(id)?.universalMotion || {};
              const m = anim === 'none' ? 'none' : (eeMode || 'entry');
              window.tplSetContextualData?.(id, { universalMotion: { ...cur, target: 'all', mode: m, entryAnim: anim, exitAnim: anim === 'slide-up' ? 'slide-down' : anim === 'pop' ? 'scale' : 'fade' } });
              const dur = Number(window.topCustomizerState?.duration) || 8;
              const previewT = anim === 'none' ? (window.topCustomizerState?.currentTime || 0) : (m === 'exit' ? Math.max(0, dur - 0.25) : 0.18);
              if (anim !== 'none' && typeof window.seekTopCustomizerTo === 'function') window.seekTopCustomizerTo(previewT, { seek: true });
              else window.renderCustomizerFrameAtTime?.(previewT);
            }
          });
          contentSec.prepend(txtHost);
        }
      }
      contentSec.prepend(dispWrap);
    }

    // 2. Camera: Clean Dropdown + Motion Preview + Entrance & Exit + Collapsible Path/Keyframe Drawer
    const camSec = flySections.camera;
    if (camSec && UI.richDropdown && UI.motionPreviewCard) {
      const rawModeSel = panel.querySelector('#motion-effect-travelMode');
      const rawPathGrid = camSec.querySelector('div[style*="grid-template-columns:1fr 1fr"]');
      hideEl(rawPathGrid);
      hideEl(rawModeSel?.closest('label'));
      camSec.querySelectorAll('p').forEach(p => hideEl(p));

      const motionMeta = {
        'Forward': ['Fly forward', 'push'],
        'Left to right': ['Left to right', 'pan-right'],
        'Right to left': ['Right to left', 'pan-left'],
        'Bottom to top': ['Bottom to top', 'tilt'],
        'Top to bottom': ['Top to bottom', 'drift'],
        'Horizontal glide': ['Horizontal glide', 'pan-right'],
        'Vertical glide': ['Vertical glide', 'tilt'],
        'Orbit sweep': ['Orbit sweep', 'orbit'],
        'Zoom burst': ['Zoom burst', 'zoom'],
        'Custom path': ['Custom path', 'orbit'],
        'Recorded path': ['Recorded path', 'orbit']
      };
      const curMode = rawModeSel?.value || 'Forward';
      const camHost = document.createElement('div');
      camHost.className = 'rg-slider-stack';
      const items = Object.entries(motionMeta).map(([value, [lbl, anim]]) => ({
        value, label: lbl, thumb: svgFor(anim, false)
      }));
      camHost.innerHTML =
        UI.richDropdown({
          wrapId: 'fly-cam-dd-wrap', btnId: 'fly-cam-dd-btn', menuId: 'fly-cam-dd-menu',
          label: 'Camera movement', sublabel: 'Camera trajectory', value: curMode, items
        }) +
        UI.motionPreviewCard({ previewId: 'fly-cam-prev', playId: 'fly-cam-prev-play', anim: motionMeta[curMode]?.[1] || 'push' });
      camSec.prepend(camHost);

      UI.wireDropdown(camHost, '#fly-cam-dd-btn', '#fly-cam-dd-menu', (val) => {
        const meta = motionMeta[val] || [val, 'push'];
        const btn = camHost.querySelector('#fly-cam-dd-btn');
        const lblSpan = btn?.querySelector('span > span > span:first-child');
        const thumbSpan = btn?.querySelector('span > span:first-child');
        if (lblSpan) lblSpan.textContent = meta[0];
        if (thumbSpan && thumbSpan.querySelector('svg')) thumbSpan.innerHTML = svgFor(meta[1], false);
        const box = camHost.querySelector('#fly-cam-prev');
        if (box) box.innerHTML = svgFor(meta[1], true);
        setField('travelMode', val);
      });
      UI.wireMotionPreview(camHost, 'fly-cam-prev', 'fly-cam-prev-play', () => {
        const stage = document.getElementById('tpl-modal-preview-stage');
        const cur = rawModeSel?.value || 'Forward';
        const box = camHost.querySelector('#fly-cam-prev');
        if (box) box.innerHTML = svgFor(motionMeta[cur]?.[1] || 'push', true);
        if (stage) step(stage, id, 0);
      });

      if (UI.universalMotionSection && UI.wireUniversalMotionSection) {
        const umWrap = document.createElement('div');
        const umState = window.tplGetContextualData?.(id)?.universalMotion || {};
        umWrap.innerHTML = UI.universalMotionSection({
          idPrefix: 'fly-um',
          value: umState,
          targets: [['all', 'All layers'], ['text', 'Titles & text']]
        });
        UI.wireUniversalMotionSection(umWrap, {
          idPrefix: 'fly-um',
          value: umState,
          onChange: (nextUm) => {
            window.tplSetContextualData?.(id, { universalMotion: nextUm });
            window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime || 0);
          }
        });
        camSec.append(umWrap);
      }

      const adv = document.createElement('details');
      adv.className = 'rg-inline-advanced-card';
      const advSum = document.createElement('summary');
      advSum.textContent = 'Path & Keyframe Controls';
      const advBody = document.createElement('div');
      advBody.className = 'rg-slider-stack';
      advBody.style.marginTop = '10px';
      adv.append(advSum, advBody);

      const moveToAdv = [];
      for (const ch of [...camSec.children]) {
        if (ch === camHost || ch.querySelector?.('[data-um-mode]')) continue;
        const inp = ch.querySelector?.('input[id^="motion-effect-way"]');
        if (inp || ch.tagName === 'BUTTON' || ch.tagName === 'CANVAS' || (ch.tagName === 'DIV' && ch.querySelector('button') && !ch.querySelector('select'))) {
          moveToAdv.push(ch);
        }
      }
      moveToAdv.forEach(ch => advBody.append(ch));
      camSec.append(adv);
    }

    // 3. Look: Style Preset Dropdown + Target-First Color Picker + Grouped Property Selector
    const lookSec = flySections.look;
    if (lookSec && UI.richDropdown && UI.colorTargetPicker) {
      const rawStyleSel = panel.querySelector('#motion-effect-lookStyle');
      const rawTileGrid = lookSec.querySelector('div[style*="grid-template-columns:1fr 1fr"]');
      hideEl(rawTileGrid);
      hideEl(rawStyleSel?.closest('label'));

      const stylesMap = window.EditorialFlythrough?.styles || {};
      const curStyle = rawStyleSel?.value || 'Modern';
      const styleThumb = (name) => {
        const s = stylesMap[name] || ['#161b22', '#080a0f', '#f2f4f6'];
        return `<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:20px;border-radius:4px;background:linear-gradient(135deg,${s[0]},${s[1]});color:${s[2]};font-size:10px;font-weight:800;border:1px solid rgba(255,255,255,0.18);">Aa</span>`;
      };
      const lookHead = document.createElement('div');
      lookHead.className = 'rg-slider-stack';
      lookHead.innerHTML = UI.richDropdown({
        wrapId: 'fly-style-dd-wrap', btnId: 'fly-style-dd-btn', menuId: 'fly-style-dd-menu',
        label: 'Style preset', sublabel: 'Typography & atmosphere', value: curStyle,
        items: Object.keys(stylesMap).map(name => ({ value: name, label: name, thumb: styleThumb(name) }))
      });

      UI.wireDropdown(lookHead, '#fly-style-dd-btn', '#fly-style-dd-menu', (val) => {
        const btn = lookHead.querySelector('#fly-style-dd-btn');
        const lblSpan = btn?.querySelector('span > span > span:first-child');
        const thumbSpan = btn?.querySelector('span > span:first-child');
        if (lblSpan) lblSpan.textContent = val;
        if (thumbSpan) thumbSpan.innerHTML = styleThumb(val);
        setField('lookStyle', val);
      });

      const colorKeys = [
        ['textColor', 'Text', '#F2F4F6'],
        ['solidColor', 'Backdrop', '#121722'],
        ['backgroundEnd', 'Gradient end', '#53627A'],
        ['outlineColor', 'Outline', '#D8DFEB']
      ];
      const targets = colorKeys.map(([key, label, def]) => {
        const inp = panel.querySelector('#motion-effect-' + key);
        if (inp) {
          const lbl = inp.closest('label');
          hideEl(lbl);
          hideEl(inp);
          lbl?.querySelectorAll('.rm-inspector-color').forEach(hideEl);
        }
        return inp ? { key, label, color: inp.value || def } : null;
      }).filter(Boolean);

      if (targets.length) {
        const colHost = document.createElement('div');
        colHost.innerHTML = UI.colorTargetPicker({ idPrefix: 'fly-col', targets, activeTarget: targets[0].key });
        UI.wireColorTargetPicker(colHost, {
          idPrefix: 'fly-col', targets, activeTarget: targets[0].key,
          onColorChange: (k, hex) => setField(k, hex)
        });
        lookHead.append(colHost);
      }

      for (const k of ['textTexture', 'textTextureStrength', 'atmosphere']) {
        const row = panel.querySelector('#motion-effect-' + k)?.closest('label');
        if (row) lookHead.append(row);
      }

      // Target-First Grouped Property Selector for the remaining Look/Depth sliders (never dump a 7-slider wall)
      const propGroups = {
        text: ['extrusion', 'outlineWidth'],
        backdrop: ['backgroundDepth', 'backgroundParallax', 'haze', 'stars'],
        cards: ['rounding', 'shadow']
      };
      if (UI.sel) {
        const grpHost = document.createElement('div');
        grpHost.className = 'rg-slider-stack';
        grpHost.innerHTML = UI.sel('fly-look-prop-grp', 'Editing property', [
          ['text', 'Text depth & outline'],
          ['backdrop', 'Backdrop depth & haze'],
          ...(id === 'cinematic-card-flythrough' ? [['cards', 'Card radius & shadow']] : []),
          ['all', 'All properties']
        ], 'text', UI.ICONS?.sliders);
        const grpSel = grpHost.querySelector('#fly-look-prop-grp');
        const syncPropGroup = () => {
          const val = grpSel?.value || 'text';
          for (const [gk, keys] of Object.entries(propGroups)) {
            const show = val === 'all' || val === gk;
            for (const k of keys) {
              const r = panel.querySelector('#motion-effect-' + k)?.closest('label');
              if (r) r.style.display = show ? 'flex' : 'none';
            }
          }
        };
        grpSel?.addEventListener('change', syncPropGroup);
        lookHead.append(grpHost);
        lookSec.prepend(lookHead);
        syncPropGroup();
      } else {
        lookSec.prepend(lookHead);
      }
    }
  }
  const renderHosts = new WeakMap();
  function draw(ctx, width, height, config, time, duration) {
    if (config.paperDocument) {
      window.renderPaperDocumentOverlay?.(ctx,config.paperDocument,time,width,height);
      return;
    }
    const values = settings(config.template.id, config.settings || {});
    const effectiveTemplate = (config.clipUrl && config.clipUrl !== config.template?.defaultImage)
      ? { ...config.template, defaultImage: config.clipUrl, secondaryImage: config.clipUrl }
      : config.template;
    if (usesPlates(config.template.id)) {
      const ownsFraming=(isPaperTemplate(config.template.id) || config.template.id === 'imessage');
      if (!ownsFraming) {
        ctx.save();
        ctx.translate(width/2+(values.viewX||0)*width,height/2+(values.viewY||0)*height);
        ctx.scale(values.viewZoom||1,values.viewZoom||1);
        ctx.translate(-width/2,-height/2);
      }
      renderer(config.template.id).draw(ctx, width, height, effectiveTemplate, values, time, duration);
      if (!ownsFraming) ctx.restore();
      return;
    }
    let host = renderHosts.get(config);
    if (!host) {
      host = document.createElement('div');
      mount(host, config.template);
      if (config.backdrop) host.renderBackdrop = window.tplCreateBackdropFrame?.(config.backdrop);
      renderHosts.set(config, host);
    }
    const {id} = config.template;
    const root = host.firstElementChild;
    root.dataset.duration = duration;
    step(host, id, time, false, values);
    ctx.save();
    ctx.translate(width/2+(values.viewX||0)*width,height/2+(values.viewY||0)*height);
    ctx.scale(values.viewZoom||1,values.viewZoom||1);
    ctx.translate(-width/2,-height/2);
    ctx.fillStyle = '#080b13';
    ctx.fillRect(0, 0, width, height);
    if (id === decode) {
      const hazeX = width * (.5 + Math.sin(time * Number(values.backdropSpeed || .55) * .7) * .24 * values.haze);
      const hazeY = height * (.42 + Math.cos(time * Number(values.backdropSpeed || .55) * .43) * .22 * values.haze);
      const glow = ctx.createRadialGradient(hazeX, hazeY, 0, hazeX, hazeY, width * .62);
      const backdrop = values.backdrop || 'Deep fog';
      glow.addColorStop(0, backdrop === 'Black studio' ? '#080a10' : backdrop === 'Digital rain' ? '#071712' : '#111b25');
      glow.addColorStop(.52, backdrop === 'Digital rain' ? '#07110f' : '#0a1019');
      glow.addColorStop(1, '#030407');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      if (backdrop !== 'Black studio') {
        ctx.save();
        ctx.globalAlpha = Number(values.haze) * .22;
        const drift = (time * Number(values.backdropSpeed || .55) * width * .08) % width;
        const haze = ctx.createLinearGradient(0, height * .25, width, height * .9);
        haze.addColorStop(0, 'transparent'); haze.addColorStop(.5, backdrop === 'Digital rain' ? '#52dfa7' : '#b9d8e8'); haze.addColorStop(1, 'transparent');
        ctx.fillStyle = haze;
        ctx.fillRect(-drift, height * .2, width * 1.6, height * .7);
        if (backdrop === 'Digital rain') {
          ctx.globalAlpha = Number(values.haze) * .22;
          ctx.strokeStyle = '#4be0a0'; ctx.lineWidth = Math.max(1, width / 700);
          for (let x = 0; x < width; x += width / 24) {
            const y = ((time * Number(values.backdropSpeed || .55) * 90 + x * 1.7) % (height * 1.3)) - height * .15;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + height * .08); ctx.stroke();
          }
        }
        ctx.restore();
      }
      ctx.fillStyle = values.textColor || '#b2f6df';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const font = ({'Space Mono': 'monospace', 'IBM Plex Mono': 'monospace', Inter: 'sans-serif', 'Playfair Display': 'serif', Arial: 'Arial'})[values.fontFamily] || 'monospace';
      ctx.font = `700 ${width * .045}px ${font}`;
      if ((config.backdrop?.fxZIndex ?? 0) < 3) host.renderBackdrop?.(ctx, width, height, time);
      const title = root.querySelector('.motion-decode-title');
      const scale = Number(title.style.transform.match(/scale\(([^)]+)\)/)?.[1] || 1);
      ctx.font = `700 ${width * .045 * scale}px ${font}`;
      ctx.globalAlpha = Number(title.style.opacity || 1);
      ctx.shadowColor = '#4cc4a780';
      ctx.shadowBlur = width * .025 * values.depth;
      ctx.fillText(title.textContent, width / 2, height / 2);
      ctx.shadowBlur = 0;
      if ((config.backdrop?.fxZIndex ?? 0) >= 3) {
        ctx.globalAlpha = 1;
        host.renderBackdrop?.(ctx, width, height, time);
      }
      const ending = root.querySelector('.motion-decode-ending');
      if (!ending.hidden && ending.naturalWidth) {
        const fit = Math.max(width / ending.naturalWidth, height / ending.naturalHeight);
        const w = ending.naturalWidth * fit, h = ending.naturalHeight * fit;
        ctx.globalAlpha = Number(ending.style.opacity);
        ctx.drawImage(ending, (width - w) / 2, (height - h) / 2, w, h);
      }
      ctx.globalAlpha = Number(root.style.getPropertyValue('--decode-flash'));
      ctx.fillStyle = '#eefaff'; ctx.fillRect(0, 0, width, height);
    } else {
      const images = [...root.querySelectorAll('img')].sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex));
      for (const image of images) {
        if (!image.naturalWidth) continue;
        const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const w = image.naturalWidth * cover;
        const h = image.naturalHeight * cover;
        const [x, y] = (image.style.transformOrigin || '50% 50%').split(' ').map(parseFloat);
        const translate = image.style.transform.match(/translate\(([-.0-9]+)%, ([-.0-9]+)%\)/);
        const scale = Number(image.style.transform.match(/scale\(([^)]+)\)/)?.[1] || 1);
        ctx.save();
        ctx.globalAlpha = Number(image.style.opacity || 1);
        ctx.filter = [image.style.filter, root.style.filter].filter(Boolean).join(' ') || 'none';
        if (translate) ctx.translate(width * Number(translate[1]) / 100, height * Number(translate[2]) / 100);
        ctx.translate(width * x / 100, height * y / 100);
        ctx.scale(scale, scale);
        ctx.drawImage(image, (width - w) / 2 - width * x / 100, (height - h) / 2 - height * y / 100, w, h);
        ctx.restore();
      }
      const clouds = root.querySelector('.motion-mono-clouds');
      if (clouds && clouds.style.opacity !== '0') {
        ctx.save();
        ctx.globalAlpha = Number(clouds.style.opacity || .32);
        ctx.globalCompositeOperation = 'screen';
        const shift = Math.sin(time * Number(clouds.dataset.speed || .45)) * width * .08;
        ctx.translate(-width * .15 + shift, -height * .12);
        window.CinematicPlates.plate(ctx, '/parallax_cloud_wisps.png', width * 1.3, height * .67);
        ctx.restore();
      }
      const overlay = root.querySelector('i');
      const {color, motion} = values;
      const position = Number(overlay.dataset.position || 0);
      ctx.globalAlpha = Number(overlay.style.opacity || 0);
      ctx.globalCompositeOperation = id === mono ? 'source-over' : 'screen';
      let fill = color || '#fff';
      if (id === mono) {
        fill = ctx.createRadialGradient(width / 2, height / 2, height * .18, width / 2, height / 2, width * .58);
        fill.addColorStop(0, 'transparent');
        fill.addColorStop(1, '#000');
      } else if (motion === 'Diagonal sweep') {
        const offset = width * position * .7;
        fill = ctx.createLinearGradient(width * .3 + offset, height * .2, width * .7 + offset, height * .8);
        fill.addColorStop(0, 'transparent');
        fill.addColorStop(.5, color);
        fill.addColorStop(1, 'transparent');
      } else if (motion === 'Shockwave') {
        const radius = Math.hypot(width, height) * (.06 + position * .7);
        fill = ctx.createRadialGradient(width / 2, height / 2, radius, width / 2, height / 2, radius + width * .06);
        fill.addColorStop(0, 'transparent');
        fill.addColorStop(.33, color);
        fill.addColorStop(1, 'transparent');
      }
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
  function clip(tpl, start, duration, options) {
    const id = tpl.id;
    if (!fields[id]) return null;
    const values = settings(id);
    const primaryPhotoKeys = ['image', 'thrillerImage', 'impactBackground', 'quoteBackdrop', 'roomImage', 'paperImage', 'grungeBackgroundImage', 'plate', 'firstBackground', 'outgoing', 'subjectImage', 'portraitImage', 'device'];
    const uploadedPrimary = primaryPhotoKeys.map(k => values[k]).find(v => typeof v === 'string' && v.trim() !== '');
    const url = uploadedPrimary || options.prim || tpl.defaultImage;
    return {
      id: `motion-effect-${globalThis.crypto.randomUUID()}`, name: tpl.title, url,
      file: {name: tpl.title, url, isImage: true}, start, duration, opacity: 1, scale: 1, zIndex: values.zIndex ?? 20,
      motionTemplateEffect: {
        template: {id, defaultImage: url, secondaryImage: options.sec || tpl.secondaryImage},
        settings: values,
        ...(id === decode && {backdrop: Object.fromEntries(Object.entries(window.tplGetContextualData?.(id) || {}).filter(([key]) => key !== 'motionEffect'))})
      }
    };
  }
  function audioClip(clip) {
    const config = clip.motionTemplateEffect;
    const effectId = config?.template.id;
    if (['whoosh-slide','static-transition','teleport-glitch'].includes(effectId) && config.settings.sound !== 'Off') {
      const whoosh = effectId === 'whoosh-slide';
      const cue = whoosh ? config.settings.hold : effectId==='teleport-glitch' ? .12/(Number(config.settings.speed)||1) : config.settings.cutAt;
      const offset = Math.min(Math.max(0,clip.duration-.03),cue*clip.duration);
      const url = whoosh ? '/sfx_whoosh_swipe.wav' : '/assets/documentary-previews/channel-change.wav';
      const name = whoosh ? 'Whoosh slide' : effectId==='teleport-glitch' ? 'Teleport glitch click' : 'Channel change click';
      return {id:clip.id+'-audio',name,url,file:{name,url,isAudio:true},
        start:clip.start+offset,duration:Math.min(whoosh?.42:.15,clip.duration-offset),volume:.75};
    }
    if (config?.template.id !== bass || !config.settings.volume) return null;
    const {timing, bassHz, volume, decay} = config.settings;
    const rate = 16000;
    const count = Math.ceil(rate * clip.duration);
    const bytes = new Uint8Array(44 + count * 2);
    const wav = new DataView(bytes.buffer);
    const mark = (offset, tag) => bytes.set([...tag].map(letter => letter.charCodeAt(0)), offset);
    mark(0, 'RIFF');
    wav.setUint32(4, bytes.length - 8, true);
    mark(8, 'WAVEfmt ');
    wav.setUint32(16, 16, true);
    wav.setUint16(20, 1, true);
    wav.setUint16(22, 1, true);
    wav.setUint32(24, rate, true);
    wav.setUint32(28, rate * 2, true);
    wav.setUint16(32, 2, true);
    wav.setUint16(34, 16, true);
    mark(36, 'data');
    wav.setUint32(40, count * 2, true);
    const drop = timing * clip.duration;
    const tail = decay * clip.duration;
    for (let i = 0; i < count; i++) {
      const t = i / rate;
      const elapsed = t - drop;
      const rise = clamp(t / drop);
      const signal = elapsed < 0
        ? Math.sin(2 * Math.PI * (80 * t + 220 * t * rise)) * .24 * Math.sin(Math.PI * rise) * rise
        : Math.sin(2 * Math.PI * bassHz * elapsed) * clamp(elapsed / .012) * (1 - clamp(elapsed / tail)) ** 2;
      wav.setInt16(44 + i * 2, signal * volume * 32767, true);
    }
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const url = `data:audio/wav;base64,${btoa(binary)}`;
    const name = 'Sub-bass riser and drop.wav';
    return {id: clip.id + '-audio', name, url, file: {name, url, isAudio: true}, start: clip.start, duration: clip.duration, volume: 1};
  }
  window.MotionTemplateEffects = {sceneDuration, supportsEditorial: id => id !== 'cinematic-card-flythrough' && supportsEditorial(id), supports: id => id !== 'cinematic-card-flythrough' && Object.hasOwn(fields, id), mount, step, stepEditorTimeline, inspector, draw, clip, audioClip};
})();

/**
 * Documentary Letterbox & Animated Caption Engine
 * 
 * Replicating the signature high-end video essay letterbox format:
 * 1. Original, replaceable 2.5D documentary scene with customizable letterbox matte bars
 * 2. Independent or unified color selection for top and bottom bars (default pure black #000000)
 * 3. Draggable, scalable media placement in the middle aperture
 * 4. Independent caption text layer with direct editing, dragging, style, timing and animation controls
 * 5. Optional corner labels and film texture
 * 6. Subtle camera push and foreground parallax
 */

(function() {
  'use strict';

  const TEMPLATE_ID = 'jani-cinematic-letterbox';
  const DEFAULT_IMAGE = '/assets/letterbox/documentary-research-room.webp';
  const DEFAULT_VIDEO = '/cinematic_footage_loop.mp4';

  const DEFAULT_CONFIG = {
    version: 4,
    // 1. Media Source
    mediaUrl: DEFAULT_IMAGE,
    mediaType: 'image', // 'image' or 'video'
    mediaScale: 1.0,
    mediaX: 0,
    mediaY: 0,
    mediaFit: 'cover', // 'cover' or 'contain'
    parallaxDepth: 7,

    // 2. Letterbox Matte Bars (Top & Bottom)
    barColor: '#000000',
    topBarColor: '#000000',
    bottomBarColor: '#000000',
    separateBarColors: false,
    barHeightPercent: 14, // 14% top and bottom (2.35:1 anamorphic ratio feel)
    barPreset: 'cinemascope', // 'cinemascope' (14%), 'anamorphic' (16%), 'univisium' (11%), 'deep' (20%), 'custom'

    // 3. Lower Caption Space (Text under media)
    captionText: 'THE CLUES WERE HIDING IN PLAIN SIGHT.',
    captionFont: 'Oswald, "Bebas Neue", "Impact", -apple-system, sans-serif',
    captionSize: 35,
    captionColor: '#ffffff',
    captionLetterSpacing: 2.5,
    captionUppercase: true,
    captionAnim: 'typewriter', // 'typewriter', 'fade', 'rise', 'pop', 'static'
    captionOffsetY: 0,
    captionX: 0,
    captionStart: 0.12,
    captionDuration: 1.6,
    captionWeight: 700,
    captionStyle: 'editorial',

    // 4. Subtle Channel Mark & Corner Badges (Image fidelity)
    showChannelTag: false,
    channelTagText: '',
    channelTagColor: 'rgba(255, 255, 255, 0.45)',
    showActionTag: false,
    actionTagText: '',
    actionTagColor: 'rgba(255, 255, 255, 0.55)',

    // 5. Camera & Film Motion
    cameraMotion: 'slow-push', // 'static', 'slow-push', 'drift'
    motionIntensity: 0.05,     // 5% zoom over duration
    grainOverlay: true,
    grainOpacity: 0.12,
    duration: 6.0
  };

  // Keep live state
  let activeConfig = Object.assign({}, DEFAULT_CONFIG);
  let activeStageEl = null;
  let isMediaDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let initialMediaX = 0;
  let initialMediaY = 0;
  let animFrameId = null;

  function getConfig(state) {
    const raw = (typeof window.tplGetContextualData === 'function') 
      ? window.tplGetContextualData(TEMPLATE_ID) 
      : (state && state.letterboxConfig);
    const cfg = Object.assign({}, DEFAULT_CONFIG, raw || {});
    if (!raw || Number(raw.version || 0) < DEFAULT_CONFIG.version) {
      if (Number(cfg.captionDuration) === 4.8) cfg.captionDuration = DEFAULT_CONFIG.captionDuration;
      if (Number(cfg.captionStart) === 0.35) cfg.captionStart = DEFAULT_CONFIG.captionStart;
    }
    const legacyCaptions = ['SPUN OVER THE COURSE OF A FEW YEARS.', 'DOCUMENTARY LETTERBOX', 'CINEMATIC SEQUENCE'];
    if (legacyCaptions.includes(String(cfg.captionText || '').trim().toUpperCase())) {
      cfg.captionText = DEFAULT_CONFIG.captionText;
      cfg.captionAnim = DEFAULT_CONFIG.captionAnim;
      cfg.captionColor = DEFAULT_CONFIG.captionColor;
      cfg.captionFont = DEFAULT_CONFIG.captionFont;
      cfg.captionSize = DEFAULT_CONFIG.captionSize;
    }
    if (!raw || raw.version !== DEFAULT_CONFIG.version) {
      cfg.mediaUrl = DEFAULT_IMAGE;
      cfg.mediaType = 'image';
      cfg.showChannelTag = false;
      cfg.showActionTag = false;
      cfg.channelTagText = '';
      cfg.actionTagText = '';
      cfg.version = DEFAULT_CONFIG.version;
    }
    return cfg;
  }

  window.getJaniCinematicLetterboxDefaultConfig = function() {
    return Object.assign({}, DEFAULT_CONFIG);
  };

  /**
   * Compute proportional caption font-size (px) based on actual stage pixel width.
   * This avoids cqw/container-query issues in fullscreen and in iframes.
   * Scale factor: captionSize=28 is 28px on the 1280px composition.
   */
  function jclComputeCaptionFontPx(stage, cfg) {
    const stageW = (stage && (stage.offsetWidth || stage.clientWidth)) || 787;
    const size = Number((cfg || activeConfig).captionSize || 28);
    const spacing = Number((cfg || activeConfig).captionLetterSpacing || 2.5);
    const fontSizePx = size * stageW / 1280;
    const letterSpacingPx = spacing * stageW / 1280;
    return { fontSizePx, letterSpacingPx };
  }

  /**
   * Apply computed px font-size/letter-spacing to a caption element.
   */
  function jclApplyCaptionFont(captionEl, stage, cfg) {
    if (!captionEl) return;
    const { fontSizePx, letterSpacingPx } = jclComputeCaptionFontPx(stage, cfg);
    captionEl.style.fontFamily = cfg.captionFont;
    captionEl.style.whiteSpace = 'nowrap';
    captionEl.style.width = 'max-content';
    captionEl.style.fontSize = fontSizePx + 'px';
    captionEl.style.letterSpacing = letterSpacingPx + 'px';
  }

  /**
   * Mount interactive stage into Top Template Customizer Modal
   */
  window.tplMountJaniCinematicLetterboxStage = function(stage, data) {
    if (!stage) return;
    activeStageEl = stage;

    // Merge stored contextual data with passed data
    const stored = (typeof window.tplGetContextualData === 'function') ? window.tplGetContextualData(TEMPLATE_ID) : {};
    const normalizedConfig = getConfig();
    // Never let an older persisted object overwrite migrated caption defaults.
    activeConfig = data && Number(data.version || 0) >= DEFAULT_CONFIG.version
      ? Object.assign({}, normalizedConfig, data)
      : normalizedConfig;
    if (!activeConfig.mediaUrl || String(activeConfig.mediaUrl).includes('jani_cinematic_letterbox_ref.png') || /(?:^|\/)assets\/letterbox\/documentary-research-room\.webp(?:[?#].*)?$/.test(String(activeConfig.mediaUrl))) {
      activeConfig.mediaUrl = DEFAULT_IMAGE;
      activeConfig.mediaType = 'image';
    }

    // If topCustomizerState has primaryUrl, check if user updated media
    if (typeof topCustomizerState !== 'undefined' && topCustomizerState && topCustomizerState.primaryUrl) {
      const selectedUrl = String(topCustomizerState.primaryUrl);
      activeConfig.mediaUrl = /(?:^|\/)assets\/letterbox\/documentary-research-room\.webp(?:[?#].*)?$/.test(selectedUrl) ? DEFAULT_IMAGE : selectedUrl;
      activeConfig.mediaType = topCustomizerState.primaryIsVideo ? 'video' : (/\.(mp4|webm|mov)(\?|$)/i.test(activeConfig.mediaUrl) ? 'video' : 'image');
    }

    const isVideo = activeConfig.mediaType === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(activeConfig.mediaUrl);
    const topColor = activeConfig.separateBarColors ? (activeConfig.topBarColor || '#000000') : (activeConfig.barColor || '#000000');
    const bottomColor = activeConfig.separateBarColors ? (activeConfig.bottomBarColor || '#000000') : (activeConfig.barColor || '#000000');
    const barH = activeConfig.barHeightPercent || 14;

    stage.innerHTML = `
      <style>
        @keyframes jcl-typewriter { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes jcl-fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes jcl-rise-in { from { opacity: 0; transform: translate(-50%, calc(-50% + 18px)); } to { opacity: 1; transform: translate(-50%, calc(-50% + var(--jcl-caption-y, 0px))); } }
        @keyframes jcl-pop-in { 0% { opacity: 0; transform: translate(-50%, calc(-50% + var(--jcl-caption-y, 0px))) scale(.86); } 75% { opacity: 1; transform: translate(-50%, calc(-50% + var(--jcl-caption-y, 0px))) scale(1.04); } 100% { opacity: 1; transform: translate(-50%, calc(-50% + var(--jcl-caption-y, 0px))) scale(1); } }
        @keyframes jcl-camera-push { from { scale: 1; } to { scale: 1.05; } }
        #jcl-caption-text:focus { outline: 2px solid #9b6bff !important; background: rgba(0,0,0,.48); box-shadow: 0 0 0 5px rgba(155,107,255,.2); }
      </style>
      <div id="jcl-root" style="
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #000000;
        display: flex;
        align-items: center;
        justify-content: center;
        user-select: none;
        box-sizing: border-box;
      ">
        <!-- Center Stage 16:9 Letterbox Viewport -->
        <div id="jcl-viewport" style="
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: #000000;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <!-- 1. Middle Media Layer (Draggable Photo or Video) -->
          <div id="jcl-media-wrapper" style="
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: grab;
            z-index: 2;
            transform: translate(${activeConfig.mediaX}px, ${activeConfig.mediaY}px) scale(${activeConfig.mediaScale});
            transform-origin: center center;
            will-change: transform;
            transition: box-shadow 0.2s ease;
            animation: ${activeConfig.cameraMotion === 'slow-push' ? `jcl-camera-push ${activeConfig.duration || 6}s ease-in-out infinite alternate` : 'none'};
          " title="Drag to reposition media inside frame">
            ${isVideo ? `
              <video id="jcl-video-el" src="${activeConfig.mediaUrl}" autoplay loop muted playsinline style="
                width: 100%;
                height: 100%;
                object-fit: ${activeConfig.mediaFit || 'cover'};
                pointer-events: none;
              "></video>
            ` : `
              <img id="jcl-image-el" src="${activeConfig.mediaUrl}" alt="Letterbox Media" style="
                width: 100%;
                height: 100%;
                object-fit: ${activeConfig.mediaFit || 'cover'};
                pointer-events: none;
              " />
            `}
            ${!isVideo ? `<img id="jcl-parallax-foreground" src="${activeConfig.mediaUrl}" alt="" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;object-fit:${activeConfig.mediaFit || 'cover'};pointer-events:none;clip-path:inset(72% 0 0 0);transform:translateX(${activeConfig.parallaxDepth || 0}px);filter:drop-shadow(0 -7px 10px rgba(0,0,0,.18));will-change:transform;" />` : ''}

            <!-- Draggable outline indicator (shows on hover) -->
            <div id="jcl-drag-outline" style="
              position: absolute;
              inset: 0;
              border: 1px dashed rgba(0, 240, 255, 0.35);
              pointer-events: none;
              opacity: 0;
              transition: opacity 0.2s ease;
            "></div>
          </div>

          <!-- 2. Subtle Cinematic Film Grain (Over media only) -->
          <div id="jcl-film-grain" style="
            position: absolute;
            inset: 0;
            background-image: radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 0);
            background-size: 3px 3px;
            opacity: ${activeConfig.grainOverlay ? activeConfig.grainOpacity : 0};
            pointer-events: none;
            mix-blend-mode: overlay;
            z-index: 3;
          "></div>

          <!-- 3. TOP MATTE BAR (Custom color) -->
          <div id="jcl-top-bar" style="
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: ${barH}%;
            background-color: ${topColor};
            z-index: 10;
            pointer-events: none;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 16px;
            box-sizing: border-box;
          ">


          </div>

          <!-- 4. BOTTOM MATTE BAR & LOWER CAPTION SPACE (Custom color + text area) -->
          <div id="jcl-bottom-bar" style="
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: ${barH + 1.5}%;
            background-color: ${bottomColor};
            z-index: 10;
            pointer-events: none;
            border-top: 1px solid rgba(255, 255, 255, 0.04);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 24px;
            box-sizing: border-box;
          ">
            <!-- Optional editable corner label -->
            <div id="jcl-channel-tag" style="
              position: absolute;
              left: 18px;
              bottom: 8px;
              font-family: 'Oswald', 'Bebas Neue', 'Impact', sans-serif;
              font-size: 16px;
              font-weight: 800;
              letter-spacing: 1.5px;
              color: ${activeConfig.channelTagColor || 'rgba(255, 255, 255, 0.45)'};
              display: ${activeConfig.showChannelTag ? 'block' : 'none'};
              pointer-events: none;
              line-height: 1;
              text-transform: uppercase;
            ">${activeConfig.channelTagText || ''}</div>

            <!-- Main Documentary Caption (User editable & draggable) -->
            <div id="jcl-caption-text" contenteditable="true" spellcheck="false" tabindex="0" role="textbox" aria-label="Editable documentary caption" data-object-name="Caption" style="
              position: absolute;
              left: calc(50% + ${activeConfig.captionX || 0}px);
              top: calc(50% + ${activeConfig.captionOffsetY || 0}px);
              color: ${activeConfig.captionColor || '#ffffff'};
              font-family: ${String(activeConfig.captionFont || 'Oswald, sans-serif').replace(/"/g, "'")};
              font-size: 28px;
              font-weight: ${activeConfig.captionWeight || 700};
              letter-spacing: 2.5px;
              text-transform: ${activeConfig.captionUppercase ? 'uppercase' : 'none'};
              text-align: center;
              line-height: 1.15;
              padding: 4px 14px;
              border-radius: 4px;
              outline: none;
              max-width: 92%;
              white-space: nowrap;
              word-break: normal;
              width: max-content;
              overflow: visible;
              cursor: grab;
              user-select: text;
              pointer-events: auto;
              --jcl-caption-y: ${activeConfig.captionOffsetY || 0}px;
              transform: translate(-50%, calc(-50% + ${activeConfig.captionOffsetY || 0}px));
              transition: border 0.15s, background 0.15s;
              z-index: 40;
              animation: ${activeConfig.captionAnim === 'typewriter' ? `jcl-typewriter ${activeConfig.captionDuration || 4.8}s steps(${Math.max(8, String(activeConfig.captionText || '').length)}, end) ${activeConfig.captionStart || 0}s both` : activeConfig.captionAnim === 'fade' ? `jcl-fade-in .65s ease ${activeConfig.captionStart || 0}s both` : activeConfig.captionAnim === 'rise' ? `jcl-rise-in .7s cubic-bezier(.2,.8,.2,1) ${activeConfig.captionStart || 0}s both` : activeConfig.captionAnim === 'pop' ? `jcl-pop-in .55s cubic-bezier(.2,.85,.25,1.2) ${activeConfig.captionStart || 0}s both` : 'none'};
            " title="Click to edit subtitle text directly">${activeConfig.captionText || DEFAULT_CONFIG.captionText}</div>

            <!-- Right Action / Subscribe Watermark -->
            <div id="jcl-action-tag" style="
              position: absolute;
              right: 18px;
              bottom: 10px;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              font-size: 8px;
              font-weight: 800;
              letter-spacing: 1.5px;
              color: ${activeConfig.actionTagColor || 'rgba(255, 255, 255, 0.55)'};
              display: ${activeConfig.showActionTag ? 'block' : 'none'};
              pointer-events: none;
              text-transform: uppercase;
            ">${activeConfig.actionTagText || 'SUBSCRIBE'}</div>
          </div>

        </div>
      </div>
    `;

    const mainImage = stage.querySelector('#jcl-image-el');
    const foregroundImage = stage.querySelector('#jcl-parallax-foreground');
    // Apply proportional font-size/letter-spacing based on actual stage pixel width
    // (must happen after innerHTML is set, before paint, so layout is available)
    requestAnimationFrame(() => {
      const captionEl = stage.querySelector('#jcl-caption-text');
      jclApplyCaptionFont(captionEl, stage, activeConfig);
    });
    [mainImage, foregroundImage].filter(Boolean).forEach((img) => {
      img.onerror = () => {
        if (img.dataset.jclFallback !== '1') {
          img.dataset.jclFallback = '1';
          img.src = DEFAULT_IMAGE;
        } else {
          img.style.display = 'none';
          if (img === mainImage) {
            const fallback = document.createElement('div');
            fallback.setAttribute('role', 'status');
            fallback.textContent = 'Scene image could not be loaded. Use Replace Scene Image to choose another asset.';
            fallback.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;padding:24px;color:#cbd5e1;text-align:center;font:500 14px Inter,sans-serif;background:linear-gradient(135deg,#111827,#030712);';
            img.parentElement?.appendChild(fallback);
          }
        }
      };
    });

    // Bind Stage Interactions
    wireStageInteractions(stage);

    // Sync contextual data to persistent store
    persistConfig();

    // Re-render Inspector Controls to ensure UI is in complete sync
    if (typeof window.tplRenderContextualInspector === 'function') {
      window.tplRenderContextualInspector(TEMPLATE_ID);
    }

    if (typeof window.updateJaniCinematicLetterboxFrame === 'function') {
      window.updateJaniCinematicLetterboxFrame(window.topCustomizerState?.currentTime || 0);
    }
  };

  /**
   * Wire Mouse Dragging, Editing, and Stage Controls
   */
  function wireStageInteractions(stage) {
    const mediaWrapper = stage.querySelector('#jcl-media-wrapper');
    const dragOutline = stage.querySelector('#jcl-drag-outline');
    const recenterBtn = stage.querySelector('#jcl-btn-recenter');
    const captionEl = stage.querySelector('#jcl-caption-text');

    if (!mediaWrapper) return;

    // Re-scale caption font when stage size changes (e.g. entering fullscreen)
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        jclApplyCaptionFont(stage.querySelector('#jcl-caption-text'), stage, activeConfig);
      });
      ro.observe(stage);
    }

    // Hover outline
    mediaWrapper.onmouseenter = () => { if (dragOutline) dragOutline.style.opacity = '1'; };
    mediaWrapper.onmouseleave = () => { if (!isMediaDragging && dragOutline) dragOutline.style.opacity = '0'; };

    // Mouse Down: Start dragging media
    mediaWrapper.onmousedown = (e) => {
      // Don't drag if clicking caption or matte bar
      if (e.target.closest('#jcl-top-bar') || e.target.closest('#jcl-bottom-bar')) return;
      isMediaDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      initialMediaX = activeConfig.mediaX || 0;
      initialMediaY = activeConfig.mediaY || 0;
      mediaWrapper.style.cursor = 'grabbing';
      if (dragOutline) dragOutline.style.opacity = '1';

      const onMouseMove = (ev) => {
        if (!isMediaDragging) return;
        const dx = ev.clientX - dragStartX;
        const dy = ev.clientY - dragStartY;
        activeConfig.mediaX = Math.round(initialMediaX + dx);
        activeConfig.mediaY = Math.round(initialMediaY + dy);
        updateMediaTransform(stage);

        // Update inspector slider values in real-time
        const sliderX = document.getElementById('jcl-slider-pos-x');
        const valX = document.getElementById('jcl-val-pos-x');
        if (sliderX) sliderX.value = activeConfig.mediaX;
        if (valX) valX.textContent = activeConfig.mediaX + 'px';

        const sliderY = document.getElementById('jcl-slider-pos-y');
        const valY = document.getElementById('jcl-val-pos-y');
        if (sliderY) sliderY.value = activeConfig.mediaY;
        if (valY) valY.textContent = activeConfig.mediaY + 'px';
      };

      const onMouseUp = () => {
        isMediaDragging = false;
        mediaWrapper.style.cursor = 'grab';
        if (dragOutline) dragOutline.style.opacity = '0';
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        persistConfig();
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    };

    // Recenter button
    if (recenterBtn) {
      recenterBtn.onclick = (e) => {
        e.stopPropagation();
        activeConfig.mediaX = 0;
        activeConfig.mediaY = 0;
        activeConfig.mediaScale = 1.0;
        updateMediaTransform(stage);
        persistConfig();
        if (typeof window.tplRenderContextualInspector === 'function') {
          window.tplRenderContextualInspector(TEMPLATE_ID);
        }
      };
    }

    // Caption editing owns pointer input; the transport HUD must not cover it.
    const host = stage.closest('#tpl-modal-preview-stage-container') || stage.parentElement;
    const setCaptionEditing = (enabled) => {
      host?.classList.toggle('jcl-caption-editing', enabled);
      captionEl?.setAttribute('contenteditable', String(enabled));
      if (enabled) {
        if (typeof topCustomizerState !== 'undefined') topCustomizerState.isPlaying = false;
        captionEl?.focus();
        window.RegaarderContextualToolbar?.showForObject({contextType: 'template', objectKey: 'text', label: 'Caption', variant: 'text', anchorElement: captionEl});
        const animation = document.getElementById('jcl-select-caption-animation');
        animation?.closest('div')?.scrollIntoView({block: 'nearest'});
      } else window.RegaarderContextualToolbar?.hide();
    };
    const editToggle = document.getElementById('btn-toggle-3d-interactive-mode');
    if (editToggle) {
      editToggle.addEventListener('click', (event) => {
        event.preventDefault(); event.stopImmediatePropagation();
        setCaptionEditing(!host?.classList.contains('jcl-caption-editing'));
        editToggle.setAttribute('aria-pressed', String(host?.classList.contains('jcl-caption-editing')));
      }, {capture: true});
    }
    if (captionEl) {
      captionEl.addEventListener('click', (event) => {event.stopPropagation(); setCaptionEditing(true);});
      captionEl.addEventListener('keydown', (event) => {if(event.key === 'Escape'){captionEl.blur();setCaptionEditing(false);}});
    }
    if (!document.getElementById('jcl-edit-hud-style')) {
      const style = document.createElement('style'); style.id = 'jcl-edit-hud-style';
      style.textContent = '.jcl-caption-editing #tpl-modal-player-hud{display:none!important;pointer-events:none!important} #tpl-modal-player-hud{pointer-events:none} #tpl-modal-player-hud button,#tpl-modal-player-hud input,#tpl-modal-player-hud select{pointer-events:auto}';
      document.head.appendChild(style);
    }

    // Direct inline subtitle editing
    if (captionEl) {
      captionEl.oninput = () => {
        activeConfig.captionText = captionEl.innerText.trim();
        const inp = document.getElementById('jcl-input-caption-text');
        if (inp) inp.value = activeConfig.captionText;
        persistConfig();
      };
      captionEl.onfocus = () => {
        captionEl.style.border = '1px solid #9b6bff';
        captionEl.style.background = 'rgba(0, 0, 0, 0.42)';
      };
      captionEl.onblur = () => {
        captionEl.style.border = '1px solid transparent';
        captionEl.style.background = 'transparent';
        activeConfig.captionText = captionEl.innerText.trim();
        persistConfig();
      };
      let drag = null;
      captionEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: activeConfig.captionX || 0, startY: activeConfig.captionOffsetY || 0, moved: false };
        captionEl.setPointerCapture?.(e.pointerId);
      });
      captionEl.addEventListener('pointermove', (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
        if (!drag.moved) return;
        activeConfig.captionX = Math.round(drag.startX + dx);
        activeConfig.captionOffsetY = Math.round(drag.startY + dy);
        captionEl.style.left = `calc(50% + ${activeConfig.captionX}px)`;
        captionEl.style.top = `calc(50% + ${activeConfig.captionOffsetY}px)`;
        captionEl.style.setProperty('--jcl-caption-y', `${activeConfig.captionOffsetY}px`);
        captionEl.style.transform = `translate(-50%, calc(-50% + ${activeConfig.captionOffsetY}px))`;
      });
      const endCaptionDrag = (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        if (drag.moved) persistConfig();
        drag = null;
      };
      captionEl.addEventListener('pointerup', endCaptionDrag);
      captionEl.addEventListener('pointercancel', endCaptionDrag);
    }
  }

  function updateMediaTransform(stage) {
    const el = (stage || activeStageEl)?.querySelector('#jcl-media-wrapper');
    if (el) {
      el.style.transform = `translate(${activeConfig.mediaX}px, ${activeConfig.mediaY}px) scale(${activeConfig.mediaScale})`;
    }
  }

  function persistConfig() {
    if (typeof window.tplSetContextualData === 'function') {
      window.tplSetContextualData(TEMPLATE_ID, activeConfig);
    }
  }

  /**
   * Renders Granular Contextual Inspector Controls into Studio Inspector Panel
   */
  window.tplRenderJaniCinematicLetterboxInspector = function(container) {
    if (!container) return;
    const cfg = getConfig();
    activeConfig = cfg;

    const topColor = cfg.separateBarColors ? (cfg.topBarColor || '#000000') : (cfg.barColor || '#000000');
    const bottomColor = cfg.separateBarColors ? (cfg.bottomBarColor || '#000000') : (cfg.barColor || '#000000');
    const isVideo = cfg.mediaType === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(cfg.mediaUrl);

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; padding-bottom: 24px; color: #f8fafc;">
        
        <!-- Header Banner -->
        <div style="background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(8, 12, 20, 0.95)); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 10px; padding: 12px 14px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
            <div style="font-size: 12px; font-weight: 800; color: #38bdf8; letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px;">
              <span>&#x1f3ac;</span> DOCUMENTARY LETTERBOX
            </div>
            <span style="font-size: 9px; padding: 2px 6px; border-radius: 4px; background: rgba(56,189,248,0.2); color: #7dd3fc; font-weight: 700;">PRO MATTE</span>
          </div>
          <div style="font-size: 11px; color: #94a3b8; line-height: 1.4;">
            Original layered still with a separately editable caption. Select the caption in the preview to type or drag it.
          </div>
        </div>

        <!-- SECTION 1: REPLACEABLE SCENE IMAGE -->
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label style="font-size: 11px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">1. Middle Media Source</label>
            <span style="font-size: 10px; color: #38bdf8; font-weight: 600;">Original Still</span>
          </div>

          <!-- Replace the original scene image -->
          <div style="display: flex; gap: 8px;">
            <label style="
              flex: 1; padding: 8px 12px; border-radius: 6px; background: rgba(56, 189, 248, 0.15);
              border: 1px solid rgba(56, 189, 248, 0.35); color: #38bdf8; font-size: 11px; font-weight: 700;
              display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; text-align: center;
              transition: all 0.2s ease;
            " onmouseover="this.style.background='rgba(56,189,248,0.25)';" onmouseout="this.style.background='rgba(56,189,248,0.15)';">
              <svg viewBox="0 0 24 24" style="width: 13px; height: 13px; fill: currentColor;"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>
              <span>Replace Scene Image</span>
              <input type="file" id="jcl-file-media-input" accept="image/*" style="display: none;" />
            </label>
            <button type="button" id="jcl-btn-default-ref" style="
              padding: 8px 10px; font-size: 11px; font-weight: 600; border-radius: 6px; cursor: pointer;
              background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12); color: #cbd5e1;
            " title="Reset to the original documentary scene">Reset Scene</button>
          </div>

          <!-- Sample Media Presets -->
          <div>
            <div style="font-size: 10px; color: #64748b; margin-bottom: 5px; font-weight: 600;">SAMPLE PRESETS</div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;">
              <button type="button" class="jcl-media-preset-btn" data-url="/assets/letterbox/documentary-research-room.webp" data-type="image" style="padding: 5px 4px; font-size: 10px; border-radius: 5px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">Research Room</button>
              <button type="button" class="jcl-media-preset-btn" data-url="/assets/barry-sacramento-interior-flythrough/assets/corridor-clean.webp" data-type="image" style="padding: 5px 4px; font-size: 10px; border-radius: 5px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">Construction Corridor</button>
              <button type="button" class="jcl-media-preset-btn" data-url="/boardroom_scene_hd.jpg" data-type="image" style="padding: 5px 4px; font-size: 10px; border-radius: 5px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">Boardroom</button>
              <button type="button" class="jcl-media-preset-btn" data-url="/cctv_surveillance_scene.jpg" data-type="image" style="padding: 5px 4px; font-size: 10px; border-radius: 5px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">CCTV</button>
            </div>
          </div>
        </div>

        <!-- SECTION 2: TOP & BOTTOM MATTE BAR COLORS (THE REQUESTED KEY FEATURE) -->
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label style="font-size: 11px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">2. Top & Bottom Bar Color</label>
            <label style="font-size: 10.5px; color: #94a3b8; display: flex; align-items: center; gap: 5px; cursor: pointer;">
              <input type="checkbox" id="jcl-check-separate-colors" ${cfg.separateBarColors ? 'checked' : ''} style="cursor: pointer;" />
              <span>Independent Top / Down Colors</span>
            </label>
          </div>

          <!-- Unified Color Controls -->
          <div id="jcl-wrap-unified-color" style="display: ${cfg.separateBarColors ? 'none' : 'flex'}; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <input type="color" id="jcl-picker-bar-color" value="${cfg.barColor || '#000000'}" style="width: 38px; height: 32px; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; background: transparent; cursor: pointer;" />
              <input type="text" id="jcl-text-bar-color" value="${cfg.barColor || '#000000'}" style="flex: 1; padding: 6px 10px; font-size: 11px; font-family: monospace; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; color: #f8fafc;" />
            </div>
          </div>

          <!-- Independent Separate Colors Controls -->
          <div id="jcl-wrap-separate-colors" style="display: ${cfg.separateBarColors ? 'grid' : 'none'}; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <div style="font-size: 10px; color: #94a3b8; margin-bottom: 4px; font-weight: 600;">TOP BAR COLOR</div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <input type="color" id="jcl-picker-top-color" value="${topColor}" style="width: 32px; height: 28px; border: 1px solid rgba(255,255,255,0.2); border-radius: 5px; background: transparent; cursor: pointer;" />
                <input type="text" id="jcl-text-top-color" value="${topColor}" style="width: 100%; padding: 5px 8px; font-size: 10px; font-family: monospace; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; color: #f8fafc;" />
              </div>
            </div>
            <div>
              <div style="font-size: 10px; color: #94a3b8; margin-bottom: 4px; font-weight: 600;">BOTTOM BAR COLOR</div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <input type="color" id="jcl-picker-bottom-color" value="${bottomColor}" style="width: 32px; height: 28px; border: 1px solid rgba(255,255,255,0.2); border-radius: 5px; background: transparent; cursor: pointer;" />
                <input type="text" id="jcl-text-bottom-color" value="${bottomColor}" style="width: 100%; padding: 5px 8px; font-size: 10px; font-family: monospace; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; color: #f8fafc;" />
              </div>
            </div>
          </div>

          <!-- Quick Color Presets -->
          <div>
            <div style="font-size: 10px; color: #64748b; margin-bottom: 5px; font-weight: 600;">COLOR PRESETS</div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              <button type="button" class="jcl-color-preset-pill" data-color="#000000" style="padding: 4px 8px; font-size: 10px; border-radius: 4px; background: #000000; border: 1px solid rgba(255,255,255,0.25); color: #fff; cursor: pointer;">&#x25aa; Pure Black</button>
              <button type="button" class="jcl-color-preset-pill" data-color="#080c14" style="padding: 4px 8px; font-size: 10px; border-radius: 4px; background: #080c14; border: 1px solid rgba(56,189,248,0.3); color: #7dd3fc; cursor: pointer;">Obsidian Navy</button>
              <button type="button" class="jcl-color-preset-pill" data-color="#18181b" style="padding: 4px 8px; font-size: 10px; border-radius: 4px; background: #18181b; border: 1px solid rgba(255,255,255,0.15); color: #e4e4e7; cursor: pointer;">Studio Charcoal</button>
              <button type="button" class="jcl-color-preset-pill" data-color="#1a0a0d" style="padding: 4px 8px; font-size: 10px; border-radius: 4px; background: #1a0a0d; border: 1px solid rgba(244,63,94,0.3); color: #fda4af; cursor: pointer;">Crimson Noir</button>
              <button type="button" class="jcl-color-preset-pill" data-color="#f4eedb" style="padding: 4px 8px; font-size: 10px; border-radius: 4px; background: #f4eedb; border: 1px solid rgba(0,0,0,0.2); color: #1e293b; cursor: pointer;">Vintage Ivory</button>
            </div>
          </div>

          <!-- Matte Bar Height / Aspect Ratio Presets -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #cbd5e1;">Letterbox Bar Height</span>
              <span id="jcl-val-bar-height" style="color: #38bdf8; font-family: monospace;">${cfg.barHeightPercent}%</span>
            </div>
            <input type="range" id="jcl-slider-bar-height" min="6" max="28" step="1" value="${cfg.barHeightPercent}" style="width: 100%; accent-color: #38bdf8;" />
            <div style="display: flex; gap: 6px; margin-top: 6px;">
              <button type="button" class="jcl-ratio-btn" data-pct="14" style="flex: 1; padding: 4px; font-size: 10px; border-radius: 4px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">2.35:1 Anamorphic (14%)</button>
              <button type="button" class="jcl-ratio-btn" data-pct="16" style="flex: 1; padding: 4px; font-size: 10px; border-radius: 4px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">2.39:1 CinemaScope (16%)</button>
              <button type="button" class="jcl-ratio-btn" data-pct="11" style="flex: 1; padding: 4px; font-size: 10px; border-radius: 4px; background: #1e293b; border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; cursor: pointer;">2.0:1 Univisium (11%)</button>
            </div>
          </div>
        </div>

        <!-- SECTION 3: MEDIA PLACEMENT & DRAGGABILITY -->
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label style="font-size: 11px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">3. Media Drag & Framing</label>
            <button type="button" id="jcl-btn-reset-pos" style="padding: 3px 8px; font-size: 10px; font-weight: 600; border-radius: 4px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.15); color: #94a3b8; cursor: pointer;">Reset to Center</button>
          </div>

          <!-- Scale Slider -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #cbd5e1;">Media Scale / Crop</span>
              <span id="jcl-val-scale" style="color: #38bdf8; font-family: monospace;">${Math.round(cfg.mediaScale * 100)}%</span>
            </div>
            <input type="range" id="jcl-slider-scale" min="0.6" max="2.0" step="0.02" value="${cfg.mediaScale}" style="width: 100%; accent-color: #38bdf8;" />
          </div>

          <!-- Horizontal Position Offset -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #cbd5e1;">Horizontal Offset (X)</span>
              <span id="jcl-val-pos-x" style="color: #38bdf8; font-family: monospace;">${cfg.mediaX}px</span>
            </div>
            <input type="range" id="jcl-slider-pos-x" min="-300" max="300" step="2" value="${cfg.mediaX}" style="width: 100%; accent-color: #38bdf8;" />
          </div>

          <!-- Vertical Position Offset -->
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #cbd5e1;">Vertical Offset (Y)</span>
              <span id="jcl-val-pos-y" style="color: #38bdf8; font-family: monospace;">${cfg.mediaY}px</span>
            </div>
            <input type="range" id="jcl-slider-pos-y" min="-200" max="200" step="2" value="${cfg.mediaY}" style="width: 100%; accent-color: #38bdf8;" />
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="font-weight: 600; color: #cbd5e1;">Foreground Parallax Depth</span>
              <span id="jcl-val-parallax" style="color: #38bdf8; font-family: monospace;">${cfg.parallaxDepth}px</span>
            </div>
            <input type="range" id="jcl-slider-parallax" min="0" max="28" step="1" value="${cfg.parallaxDepth}" style="width: 100%; accent-color: #38bdf8;" />
          </div>
          <div style="font-size: 10px; color: #64748b; font-style: italic;">
            Drag the scene to reframe it. Click the caption to edit it, or drag the caption to reposition it.
          </div>
        </div>

        <!-- SECTION 4: LOWER CAPTION TEXT & TYPOGRAPHY -->
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label style="font-size: 11px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">4. Lower Caption Space (Text)</label>
            <span style="font-size: 10px; color: #38bdf8; font-weight: 600;">Bottom Matte</span>
          </div>

          <!-- Text Input -->
          <div>
            <div style="font-size: 10px; color: #94a3b8; margin-bottom: 4px; font-weight: 600;">SUBTITLE CAPTION TEXT</div>
            <textarea id="jcl-input-caption-text" rows="2" style="
              width: 100%; padding: 8px 10px; font-size: 12px; font-weight: 600;
              background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px;
              color: #f8fafc; font-family: ${cfg.captionFont}; resize: vertical; box-sizing: border-box;
            ">${cfg.captionText || ''}</textarea>
          </div>

          <!-- Font Size & Font Color -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
                <span style="font-weight: 600; color: #cbd5e1;">Font Size</span>
                <span id="jcl-val-font-size" style="color: #38bdf8; font-family: monospace;">${cfg.captionSize}px</span>
              </div>
              <input type="range" id="jcl-slider-font-size" min="16" max="52" step="1" value="${cfg.captionSize}" style="width: 100%; accent-color: #38bdf8;" />
            </div>
            <div>
              <div style="font-size: 10px; color: #94a3b8; margin-bottom: 4px; font-weight: 600;">TEXT COLOR</div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <input type="color" id="jcl-picker-text-color" value="${cfg.captionColor || '#ffffff'}" style="width: 32px; height: 28px; border: 1px solid rgba(255,255,255,0.2); border-radius: 5px; background: transparent; cursor: pointer;" />
                <input type="text" id="jcl-text-text-color" value="${cfg.captionColor || '#ffffff'}" style="width: 100%; padding: 5px 8px; font-size: 10px; font-family: monospace; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; color: #f8fafc;" />
              </div>
            </div>
          </div>

          <!-- Font Family & Letter Spacing -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <div style="font-size: 10px; color: #94a3b8; margin-bottom: 4px; font-weight: 600;">FONT FAMILY</div>
              <select id="jcl-select-font" style="width: 100%; padding: 6px 8px; font-size: 11px; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; color: #f8fafc;">
                <option value="Oswald, 'Bebas Neue', Impact, sans-serif" ${cfg.captionFont.includes('Oswald') ? 'selected' : ''}>Oswald Condensed</option>
                <option value="'Bebas Neue', sans-serif" ${cfg.captionFont.includes('Bebas') ? 'selected' : ''}>Bebas Neue</option>
                <option value="'Inter', sans-serif" ${cfg.captionFont.includes('Inter') ? 'selected' : ''}>Inter Modern</option>
                <option value="'Cinzel', Georgia, serif" ${cfg.captionFont.includes('Cinzel') ? 'selected' : ''}>Cinzel Serif</option>
                <option value="'JetBrains Mono', monospace" ${cfg.captionFont.includes('Mono') ? 'selected' : ''}>Mono Terminal</option>
              </select>
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
                <span style="font-weight: 600; color: #cbd5e1;">Letter Spacing</span>
                <span id="jcl-val-spacing" style="color: #38bdf8; font-family: monospace;">${cfg.captionLetterSpacing}px</span>
              </div>
              <input type="range" id="jcl-slider-spacing" min="0" max="10" step="0.5" value="${cfg.captionLetterSpacing}" style="width: 100%; accent-color: #38bdf8;" />
            </div>
          </div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 11px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">Caption Animation & Timing</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <label style="font-size:10px;color:#94a3b8;">ANIMATION
              <select id="jcl-select-caption-animation" style="display:block;width:100%;margin-top:4px;padding:6px 8px;background:#0f172a;border:1px solid rgba(255,255,255,.15);border-radius:6px;color:#f8fafc;">
                <option value="typewriter" ${cfg.captionAnim === 'typewriter' ? 'selected' : ''}>Letter by letter, left to right</option>
                <option value="fade" ${cfg.captionAnim === 'fade' ? 'selected' : ''}>Fade in</option>
                <option value="rise" ${cfg.captionAnim === 'rise' ? 'selected' : ''}>Rise into place</option>
                <option value="pop" ${cfg.captionAnim === 'pop' ? 'selected' : ''}>Scale pop</option>
                <option value="static" ${cfg.captionAnim === 'static' ? 'selected' : ''}>No animation</option>
              </select>
            </label>
            <label style="font-size:10px;color:#94a3b8;">TEXT CASE
              <select id="jcl-select-caption-case" style="display:block;width:100%;margin-top:4px;padding:6px 8px;background:#0f172a;border:1px solid rgba(255,255,255,.15);border-radius:6px;color:#f8fafc;">
                <option value="uppercase" ${cfg.captionUppercase ? 'selected' : ''}>Uppercase</option>
                <option value="as-typed" ${!cfg.captionUppercase ? 'selected' : ''}>As typed</option>
              </select>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <label style="font-size:10px;color:#94a3b8;">START (SECONDS)
              <input id="jcl-input-caption-start" type="number" min="0" max="30" step="0.1" value="${cfg.captionStart}" style="display:block;width:100%;margin-top:4px;padding:6px 8px;background:#0f172a;border:1px solid rgba(255,255,255,.15);border-radius:6px;color:#f8fafc;box-sizing:border-box;">
            </label>
            <label style="font-size:10px;color:#94a3b8;">DURATION (SECONDS)
              <input id="jcl-input-caption-duration" type="number" min="0.2" max="30" step="0.1" value="${cfg.captionDuration}" style="display:block;width:100%;margin-top:4px;padding:6px 8px;background:#0f172a;border:1px solid rgba(255,255,255,.15);border-radius:6px;color:#f8fafc;box-sizing:border-box;">
            </label>
          </div>
          <div style="font-size:10px;color:#64748b;">The caption is a separate text object on the timeline; its timing and animation stay editable after applying.</div>
        </div>

        <!-- SECTION 5: OPTIONAL CORNER LABELS & FILM GRAIN -->
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 11px; font-weight: 700; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">5. Branding & Ambiance</label>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <!-- Left Channel Watermark -->
            <div>
              <label style="font-size: 10.5px; color: #94a3b8; display: flex; align-items: center; gap: 5px; cursor: pointer; margin-bottom: 4px;">
                <input type="checkbox" id="jcl-check-channel-tag" ${cfg.showChannelTag ? 'checked' : ''} style="cursor: pointer;" />
                <span style="font-weight: 600;">Left Channel Tag</span>
              </label>
              <input type="text" id="jcl-input-channel-tag" value="${cfg.channelTagText || ''}" style="width: 100%; padding: 5px 8px; font-size: 11px; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; color: #f8fafc; font-weight: 700;" />
            </div>

            <!-- Right Action Tag -->
            <div>
              <label style="font-size: 10.5px; color: #94a3b8; display: flex; align-items: center; gap: 5px; cursor: pointer; margin-bottom: 4px;">
                <input type="checkbox" id="jcl-check-action-tag" ${cfg.showActionTag ? 'checked' : ''} style="cursor: pointer;" />
                <span style="font-weight: 600;">Right Action Tag</span>
              </label>
              <input type="text" id="jcl-input-action-tag" value="${cfg.actionTagText || ''}" style="width: 100%; padding: 5px 8px; font-size: 11px; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; color: #f8fafc; font-weight: 700;" />
            </div>
          </div>

          <!-- Film Grain Toggle -->
          <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 4px;">
            <label style="font-size: 11px; color: #cbd5e1; display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="checkbox" id="jcl-check-grain" ${cfg.grainOverlay ? 'checked' : ''} style="cursor: pointer;" />
              <span>35mm Analog Film Grain Texture</span>
            </label>
            <label style="font-size: 11px; color: #cbd5e1; display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="checkbox" id="jcl-check-motion" ${cfg.cameraMotion === 'slow-push' ? 'checked' : ''} style="cursor: pointer;" />
              <span>Slow Camera Push-In</span>
            </label>
          </div>
        </div>

      </div>
    `;

    // Wire up all Inspector Events
    wireInspectorEvents(container);
  };

  /**
   * Wire Inspector Event Listeners
   */
  function wireInspectorEvents(container) {
    const stage = activeStageEl || document.getElementById('tpl-modal-preview-stage');

    // 1. File Upload (Photo or Video)
    const fileInp = container.querySelector('#jcl-file-media-input');
    if (fileInp) {
      fileInp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        const isVid = file.type.startsWith('video/') || /\.(mp4|webm|mov)(\?|$)/i.test(file.name);
        activeConfig.mediaUrl = url;
        activeConfig.mediaType = isVid ? 'video' : 'image';
        if (typeof topCustomizerState !== 'undefined' && topCustomizerState) {
          topCustomizerState.primaryUrl = url;
          topCustomizerState.primaryIsVideo = isVid;
        }
        persistConfig();
        window.tplMountJaniCinematicLetterboxStage(stage, activeConfig);
      };
    }

    // Default Ref button
    const defaultRefBtn = container.querySelector('#jcl-btn-default-ref');
    if (defaultRefBtn) {
      defaultRefBtn.onclick = () => {
        activeConfig.mediaUrl = DEFAULT_IMAGE;
        activeConfig.mediaType = 'image';
        activeConfig.mediaX = 0;
        activeConfig.mediaY = 0;
        activeConfig.mediaScale = 1.0;
        persistConfig();
        window.tplMountJaniCinematicLetterboxStage(stage, activeConfig);
      };
    }

    // Media Preset buttons
    container.querySelectorAll('.jcl-media-preset-btn').forEach(btn => {
      btn.onclick = () => {
        const url = btn.dataset.url;
        const type = btn.dataset.type || 'image';
        activeConfig.mediaUrl = url;
        activeConfig.mediaType = type;
        if (typeof topCustomizerState !== 'undefined' && topCustomizerState) {
          topCustomizerState.primaryUrl = url;
          topCustomizerState.primaryIsVideo = (type === 'video');
        }
        persistConfig();
        window.tplMountJaniCinematicLetterboxStage(stage, activeConfig);
      };
    });

    // 2. Color Controls
    const checkSeparate = container.querySelector('#jcl-check-separate-colors');
    const wrapUnified = container.querySelector('#jcl-wrap-unified-color');
    const wrapSeparate = container.querySelector('#jcl-wrap-separate-colors');

    const pickerBar = container.querySelector('#jcl-picker-bar-color');
    const textBar = container.querySelector('#jcl-text-bar-color');
    const pickerTop = container.querySelector('#jcl-picker-top-color');
    const textTop = container.querySelector('#jcl-text-top-color');
    const pickerBottom = container.querySelector('#jcl-picker-bottom-color');
    const textBottom = container.querySelector('#jcl-text-bottom-color');

    const updateStageColors = () => {
      const topBarEl = stage?.querySelector('#jcl-top-bar');
      const bottomBarEl = stage?.querySelector('#jcl-bottom-bar');
      const tc = activeConfig.separateBarColors ? (activeConfig.topBarColor || '#000000') : (activeConfig.barColor || '#000000');
      const bc = activeConfig.separateBarColors ? (activeConfig.bottomBarColor || '#000000') : (activeConfig.barColor || '#000000');
      if (topBarEl) topBarEl.style.backgroundColor = tc;
      if (bottomBarEl) bottomBarEl.style.backgroundColor = bc;
      persistConfig();
    };

    if (checkSeparate) {
      checkSeparate.onchange = (e) => {
        activeConfig.separateBarColors = e.target.checked;
        if (wrapUnified) wrapUnified.style.display = activeConfig.separateBarColors ? 'none' : 'flex';
        if (wrapSeparate) wrapSeparate.style.display = activeConfig.separateBarColors ? 'grid' : 'none';
        updateStageColors();
      };
    }

    const bindColorPair = (picker, text, prop) => {
      if (!picker || !text) return;
      picker.oninput = (e) => {
        text.value = e.target.value;
        activeConfig[prop] = e.target.value;
        updateStageColors();
      };
      text.oninput = (e) => {
        if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
          picker.value = e.target.value;
          activeConfig[prop] = e.target.value;
          updateStageColors();
        }
      };
    };

    bindColorPair(pickerBar, textBar, 'barColor');
    bindColorPair(pickerTop, textTop, 'topBarColor');
    bindColorPair(pickerBottom, textBottom, 'bottomBarColor');

    // Preset color pills
    container.querySelectorAll('.jcl-color-preset-pill').forEach(btn => {
      btn.onclick = () => {
        const c = btn.dataset.color || '#000000';
        activeConfig.barColor = c;
        activeConfig.topBarColor = c;
        activeConfig.bottomBarColor = c;
        if (pickerBar) pickerBar.value = c;
        if (textBar) textBar.value = c;
        if (pickerTop) pickerTop.value = c;
        if (textTop) textTop.value = c;
        if (pickerBottom) pickerBottom.value = c;
        if (textBottom) textBottom.value = c;
        updateStageColors();
      };
    });

    // Bar Height Slider & Presets
    const sliderBarH = container.querySelector('#jcl-slider-bar-height');
    const valBarH = container.querySelector('#jcl-val-bar-height');

    const updateBarHeight = (pct) => {
      activeConfig.barHeightPercent = pct;
      if (valBarH) valBarH.textContent = pct + '%';
      if (sliderBarH) sliderBarH.value = pct;
      const topBarEl = stage?.querySelector('#jcl-top-bar');
      const bottomBarEl = stage?.querySelector('#jcl-bottom-bar');
      const ratioTag = stage?.querySelector('#jcl-top-ratio-tag');
      if (topBarEl) topBarEl.style.height = `${pct}%`;
      if (bottomBarEl) bottomBarEl.style.height = `${pct + 1.5}%`;
      if (ratioTag) ratioTag.textContent = `${pct}%`;
      persistConfig();
    };

    if (sliderBarH) {
      sliderBarH.oninput = (e) => updateBarHeight(parseInt(e.target.value, 10));
    }

    container.querySelectorAll('.jcl-ratio-btn').forEach(btn => {
      btn.onclick = () => updateBarHeight(parseInt(btn.dataset.pct, 10));
    });

    // 3. Media Placement & Drag Controls
    const sliderScale = container.querySelector('#jcl-slider-scale');
    const valScale = container.querySelector('#jcl-val-scale');
    const sliderX = container.querySelector('#jcl-slider-pos-x');
    const valX = container.querySelector('#jcl-val-pos-x');
    const sliderY = container.querySelector('#jcl-slider-pos-y');
    const valY = container.querySelector('#jcl-val-pos-y');
    const resetPosBtn = container.querySelector('#jcl-btn-reset-pos');

    if (sliderScale) {
      sliderScale.oninput = (e) => {
        activeConfig.mediaScale = parseFloat(e.target.value);
        if (valScale) valScale.textContent = Math.round(activeConfig.mediaScale * 100) + '%';
        updateMediaTransform(stage);
        persistConfig();
      };
    }

    if (sliderX) {
      sliderX.oninput = (e) => {
        activeConfig.mediaX = parseInt(e.target.value, 10);
        if (valX) valX.textContent = activeConfig.mediaX + 'px';
        updateMediaTransform(stage);
        persistConfig();
      };
    }

    if (sliderY) {
      sliderY.oninput = (e) => {
        activeConfig.mediaY = parseInt(e.target.value, 10);
        if (valY) valY.textContent = activeConfig.mediaY + 'px';
        updateMediaTransform(stage);
        persistConfig();
      };
    }

    const sliderParallax = container.querySelector('#jcl-slider-parallax');
    if (sliderParallax) sliderParallax.oninput = (e) => {
      activeConfig.parallaxDepth = parseInt(e.target.value, 10);
      const val = container.querySelector('#jcl-val-parallax');
      if (val) val.textContent = `${activeConfig.parallaxDepth}px`;
      const foreground = stage?.querySelector('#jcl-parallax-foreground');
      if (foreground) foreground.style.transform = `translateX(${activeConfig.parallaxDepth}px)`;
      persistConfig();
    };

    if (resetPosBtn) {
      resetPosBtn.onclick = () => {
        activeConfig.mediaX = 0;
        activeConfig.mediaY = 0;
        activeConfig.mediaScale = 1.0;
        if (sliderX) sliderX.value = 0;
        if (valX) valX.textContent = '0px';
        if (sliderY) sliderY.value = 0;
        if (valY) valY.textContent = '0px';
        if (sliderScale) sliderScale.value = 1.0;
        if (valScale) valScale.textContent = '100%';
        updateMediaTransform(stage);
        persistConfig();
      };
    }

    // 4. Caption Text & Typography
    const inpCaption = container.querySelector('#jcl-input-caption-text');
    const sliderFontSize = container.querySelector('#jcl-slider-font-size');
    const valFontSize = container.querySelector('#jcl-val-font-size');
    const pickerTextColor = container.querySelector('#jcl-picker-text-color');
    const textTextColor = container.querySelector('#jcl-text-text-color');
    const selectFont = container.querySelector('#jcl-select-font');
    const sliderSpacing = container.querySelector('#jcl-slider-spacing');
    const valSpacing = container.querySelector('#jcl-val-spacing');

    const updateCaptionStyle = () => {
      const captionEl = stage?.querySelector('#jcl-caption-text');
      if (captionEl) {
        captionEl.innerText = activeConfig.captionText || '';
        jclApplyCaptionFont(captionEl, stage, activeConfig);
        captionEl.style.color = activeConfig.captionColor || '#ffffff';
        captionEl.style.fontFamily = activeConfig.captionFont;
        captionEl.style.fontWeight = String(activeConfig.captionWeight || 700);
        // font-size + letter-spacing handled by jclApplyCaptionFont (px, proportional to stage width)
        captionEl.style.textTransform = activeConfig.captionUppercase ? 'uppercase' : 'none';
        captionEl.style.left = `calc(50% + ${activeConfig.captionX || 0}px)`;
        captionEl.style.top = `calc(50% + ${activeConfig.captionOffsetY || 0}px)`;
        captionEl.style.setProperty('--jcl-caption-y', `${activeConfig.captionOffsetY || 0}px`);
        const duration = Math.max(0.1, parseFloat(activeConfig.captionDuration) || 4.8);
        const delay = Math.max(0, parseFloat(activeConfig.captionStart) || 0);
        const textLength = Math.max(8, String(activeConfig.captionText || '').length);
        captionEl.style.animation = activeConfig.captionAnim === 'typewriter'
          ? `jcl-typewriter ${duration}s steps(${textLength}, end) ${delay}s both`
          : activeConfig.captionAnim === 'fade' ? `jcl-fade-in .65s ease ${delay}s both`
          : activeConfig.captionAnim === 'rise' ? `jcl-rise-in .7s cubic-bezier(.2,.8,.2,1) ${delay}s both`
          : activeConfig.captionAnim === 'pop' ? `jcl-pop-in .55s cubic-bezier(.2,.85,.25,1.2) ${delay}s both`
          : 'none';
      }
      persistConfig();
    };

    if (inpCaption) {
      inpCaption.oninput = (e) => {
        activeConfig.captionText = e.target.value;
        const captionEl = stage?.querySelector('#jcl-caption-text');
        if (captionEl) captionEl.innerText = activeConfig.captionText;
        persistConfig();
      };
    }

    if (sliderFontSize) {
      sliderFontSize.oninput = (e) => {
        activeConfig.captionSize = parseInt(e.target.value, 10);
        if (valFontSize) valFontSize.textContent = activeConfig.captionSize + 'px';
        updateCaptionStyle();
      };
    }

    bindColorPair(pickerTextColor, textTextColor, 'captionColor');
    if (pickerTextColor) pickerTextColor.oninput = (e) => {
      if (textTextColor) textTextColor.value = e.target.value;
      activeConfig.captionColor = e.target.value;
      updateCaptionStyle();
    };
    if (textTextColor) textTextColor.oninput = (e) => {
      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
        if (pickerTextColor) pickerTextColor.value = e.target.value;
        activeConfig.captionColor = e.target.value;
        updateCaptionStyle();
      }
    };

    if (selectFont) {
      selectFont.onchange = (e) => {
        activeConfig.captionFont = e.target.value;
        if (inpCaption) inpCaption.style.fontFamily = activeConfig.captionFont;
        updateCaptionStyle();
      };
    }

    if (sliderSpacing) {
      sliderSpacing.oninput = (e) => {
        activeConfig.captionLetterSpacing = parseFloat(e.target.value);
        if (valSpacing) valSpacing.textContent = activeConfig.captionLetterSpacing + 'px';
        updateCaptionStyle();
      };
    }

    const atmosphere = document.createElement('section');
    atmosphere.className = 'motion-effect-controls rg-inspector-section';
    atmosphere.dataset.rmPreserve = 'true';
    atmosphere.dataset.rmAlwaysOpen = 'true';
    const heading = document.createElement('strong');
    heading.textContent = 'Lighting, rain, particles and caption glow';
    atmosphere.append(heading);
    const preset = document.createElement('select');
    preset.setAttribute('aria-label', 'Lighting example');
    preset.add(new Option('Choose a lighting example', ''));
    for (const [name, url] of [['Research room',DEFAULT_IMAGE], ['Night newsroom','/assets/letterbox/night-newsroom.webp'], ['Harbor radio room','/assets/letterbox/harbor-radio.webp']]) preset.add(new Option(name,url));
    preset.value = activeConfig.mediaUrl || '';
    preset.onchange = () => {
      if (!preset.value) return;
      activeConfig.mediaUrl = preset.value; activeConfig.mediaType = 'image';
      if (window.topCustomizerState) {
        window.topCustomizerState.primaryUrl = preset.value;
        window.topCustomizerState.primaryIsVideo = false;
      }
      persistConfig(); window.tplMountJaniCinematicLetterboxStage(stage, activeConfig);
    };
    atmosphere.append(preset);
    const help = document.createElement('small');
    help.textContent = 'Use an image with a visible window and a separate light source. Mark the glass to confine rain and window light, and mark a lamp to place its glow.';
    atmosphere.append(help);
    const tools = document.createElement('details');
    const toolIcon = document.createElement('summary');
    toolIcon.textContent = '◎';
    toolIcon.title = 'Edit effect regions';
    toolIcon.setAttribute('aria-label', toolIcon.title);
    toolIcon.style.cssText = 'cursor:pointer;width:2rem;height:2rem;border-radius:50%;display:grid;place-items:center;background:#39235b';
    const shape = document.createElement('select');
    shape.setAttribute('aria-label', 'Window selection tool');
    shape.append(new Option('Rectangle', 'rectangle'), new Option('Freehand lasso', 'lasso'));
    tools.append(toolIcon, shape);
    atmosphere.append(tools);
    for (const [key, label] of [['window','Mark window'],['lamp','Mark lamp'],['rim','Mark subject rim']]) {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = label;
      button.onclick = () => {
        const media = (activeStageEl || stage)?.querySelector('#jcl-media-wrapper');
        if (!media) return;
        const overlay = document.createElement('div');
        document.querySelector('.jcl-marker-tool')?.remove();
        overlay.className = 'jcl-marker-tool';
        const bounds = media.getBoundingClientRect();
        overlay.style.cssText = `position:fixed;left:${bounds.left}px;top:${bounds.top}px;width:${bounds.width}px;height:${bounds.height}px;z-index:2147483647;cursor:crosshair;touch-action:none;pointer-events:auto;`;
        const guide = document.createElement('canvas');
        guide.width = Math.ceil(bounds.width); guide.height = Math.ceil(bounds.height);
        guide.style.cssText = 'width:100%;height:100%;pointer-events:none';
        overlay.append(guide);
        const lasso = key === 'window' && shape.value === 'lasso';
        overlay.tabIndex = 0;
        (media.closest('dialog[open]') || document.body).append(overlay); overlay.focus();
        const point = event => {
          const rect=overlay.getBoundingClientRect();
          return [Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)), Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height))];
        };
        let points = [];
        overlay.onkeydown = e => { if (e.key==='Escape') overlay.remove(); };
        overlay.onpointerdown = e => {
          e.preventDefault(); e.stopPropagation(); points=[point(e)]; overlay.setPointerCapture(e.pointerId);
          help.textContent = key==='window'?'Drag across the glass area.':key==='rim'?'Trace along the subject edge.':'Click the light source.';
        };
        overlay.onpointercancel = () => overlay.remove();
        overlay.onpointermove = e => {
          if (!points.length || !e.buttons) return;
          const end = point(e);
          if (key === 'rim' || lasso) points.push(end);
          const ctx = guide.getContext('2d');
          const {width, height} = guide;
          ctx.clearRect(0, 0, width, height);
          ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2;
          ctx.beginPath();
          if (key === 'window' && !lasso) {
            ctx.rect(points[0][0]*width, points[0][1]*height, (end[0]-points[0][0])*width, (end[1]-points[0][1])*height);
          } else {
            points.forEach(([x,y], i) => i ? ctx.lineTo(x*width,y*height) : ctx.moveTo(x*width,y*height));
            if (lasso) ctx.closePath();
          }
          ctx.stroke();
        };
        overlay.onpointerup = e => {
          e.stopPropagation();
          if (!points.length) return;
          let end=point(e);
          if (lasso) points.push(end);
          const start = lasso ? [Math.min(...points.map(p=>p[0])), Math.min(...points.map(p=>p[1]))] : points[0];
          if (lasso) end=[Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
          if (key==='window' && (Math.abs(end[0]-start[0])<.02 || Math.abs(end[1]-start[1])<.02)) { points=[]; return; }
          const value=key==='window' ? [Math.min(start[0],end[0]),Math.min(start[1],end[1]),Math.abs(end[0]-start[0]),Math.abs(end[1]-start[1])]
            : key==='rim' ? [...points,end] : end;
          const url=activeConfig.mediaUrl || DEFAULT_IMAGE;
          const regions={...(activeConfig.regions||{})};
          regions[url]={...(regions[url]||{}),[key]:value};
          if (key === 'window') regions[url].windowPath = lasso ? points : null;
          activeConfig.regions=regions;
          overlay.remove();
          help.textContent=label.replace('Mark','Marked')+'. Effects follow this area for the selected image.';
          persistConfig(); window.updateJaniCinematicLetterboxFrame(window.topCustomizerState?.currentTime ?? 0);
        };
      };
      tools.append(button);
    }
    for (const [key, label, value, type, max] of [
      ['sceneEdge', 'Vignette opacity', .28], ['sceneEdgeColor', 'Vignette color', '#060a10', 'color'],
      ['windowShade', 'Window shadow opacity', .24], ['windowShadowColor','Window shadow color','#030914','color'],
      ['beamSpread','Window light spread',.25,'range',.8], ['beamTravel','Window light travel',.12,'range',.35], ['beamLight', 'Left window light intensity', .35],
      ['beamColor', 'Left window light color', '#91e4ff', 'color'],
      ['rightLight', 'Right lamp glow intensity', .45], ['rightColor', 'Right lamp glow color', '#ffbf72', 'color'],
      ['rightSpread', 'Right lamp glow spread', .19, 'range', .5], ['rightPulse', 'Right lamp pulse speed', .8, 'range', 5],
      ['rimLight', 'Subject rim light intensity', 0], ['rimColor', 'Subject rim light color', '#86d9ef', 'color'],
      ['rimWidth', 'Subject rim light width', 2, 'range', 12], ['beamRate', 'Left window light speed', .7, 'range', 3],
      ['windowRain', 'Rain intensity', .35], ['rainRate', 'Rain speed', .65, 'range', 3],
      ['windowMotes', 'Particle opacity', .22], ['particleRate', 'Particle shimmer speed', 2, 'range', 8],
      ['rainColor','Rain color','#b6dae8','color'],
      ['particleColor', 'Particle color', '#c4eaff', 'color'],
      ['mediaOpacity', 'Scene image opacity', 1], ['captionOpacity', 'Caption opacity', 1],
      ['captionGlow', 'Caption glow radius', 0, 'range', 38],
      ['captionGlowColor', 'Caption glow color', '#8be4ff', 'color'],
      ['captionShimmer', 'Caption shimmer speed', 0, 'range', 8]
    ]) {
      const row = document.createElement('label');
      const input = document.createElement('input');
      row.style.display = 'block';
      input.id = 'jcl-look-' + key;
      row.htmlFor = input.id;
      input.setAttribute('aria-label', label);
      input.type = type || 'range';
      if (input.type === 'range') { input.min = 0; input.max = max ?? 1; input.step = .01; }
      input.value = activeConfig[key] ?? value;
      input.oninput = () => {
        activeConfig[key] = input.type === 'range' ? Number(input.value) : input.value;
        persistConfig();
        window.updateJaniCinematicLetterboxFrame(window.topCustomizerState?.currentTime ?? 0);
      };
      row.append(label, input); atmosphere.append(row);
    }
    container.prepend(atmosphere);
    const selectCaptionAnimation = container.querySelector('#jcl-select-caption-animation');
    const selectCaptionCase = container.querySelector('#jcl-select-caption-case');
    const inputCaptionStart = container.querySelector('#jcl-input-caption-start');
    const inputCaptionDuration = container.querySelector('#jcl-input-caption-duration');
    selectCaptionAnimation?.add(new Option('Reveal from right', 'reverse-reveal'));
    selectCaptionAnimation?.add(new Option('Focus pull', 'focus-pull'));
    if (selectCaptionAnimation) selectCaptionAnimation.value = activeConfig.captionAnim;
    if (selectCaptionAnimation) selectCaptionAnimation.onchange = (e) => {
      activeConfig.captionAnim = e.target.value;
      updateCaptionStyle();
    };
    if (selectCaptionCase) selectCaptionCase.onchange = (e) => {
      activeConfig.captionUppercase = e.target.value === 'uppercase';
      updateCaptionStyle();
    };
    if (inputCaptionStart) inputCaptionStart.oninput = (e) => {
      activeConfig.captionStart = Math.max(0, parseFloat(e.target.value) || 0);
      updateCaptionStyle();
    };
    if (inputCaptionDuration) inputCaptionDuration.oninput = (e) => {
      activeConfig.captionDuration = Math.max(0.2, parseFloat(e.target.value) || 0.2);
      updateCaptionStyle();
    };

    // 5. Branding Badges & Film Grain
    const checkChannel = container.querySelector('#jcl-check-channel-tag');
    const inpChannel = container.querySelector('#jcl-input-channel-tag');
    const checkAction = container.querySelector('#jcl-check-action-tag');
    const inpAction = container.querySelector('#jcl-input-action-tag');
    const checkGrain = container.querySelector('#jcl-check-grain');
    const checkMotion = container.querySelector('#jcl-check-motion');

    if (checkChannel) {
      checkChannel.onchange = (e) => {
        activeConfig.showChannelTag = e.target.checked;
        const tagEl = stage?.querySelector('#jcl-channel-tag');
        if (tagEl) tagEl.style.display = activeConfig.showChannelTag ? 'block' : 'none';
        persistConfig();
      };
    }

    if (inpChannel) {
      inpChannel.oninput = (e) => {
        activeConfig.channelTagText = e.target.value;
        const tagEl = stage?.querySelector('#jcl-channel-tag');
        if (tagEl) tagEl.textContent = activeConfig.channelTagText;
        persistConfig();
      };
    }

    if (checkAction) {
      checkAction.onchange = (e) => {
        activeConfig.showActionTag = e.target.checked;
        const tagEl = stage?.querySelector('#jcl-action-tag');
        if (tagEl) tagEl.style.display = activeConfig.showActionTag ? 'block' : 'none';
        persistConfig();
      };
    }

    if (inpAction) {
      inpAction.oninput = (e) => {
        activeConfig.actionTagText = e.target.value;
        const tagEl = stage?.querySelector('#jcl-action-tag');
        if (tagEl) tagEl.textContent = activeConfig.actionTagText;
        persistConfig();
      };
    }

    if (checkGrain) {
      checkGrain.onchange = (e) => {
        activeConfig.grainOverlay = e.target.checked;
        const grainEl = stage?.querySelector('#jcl-film-grain');
        if (grainEl) grainEl.style.opacity = activeConfig.grainOverlay ? activeConfig.grainOpacity : 0;
        persistConfig();
      };
    }

    if (checkMotion) {
      checkMotion.onchange = (e) => {
        activeConfig.cameraMotion = e.target.checked ? 'slow-push' : 'static';
        persistConfig();
      };
    }
  }

  /**
   * Frame-accurate timeline sync for Studio Editor playback & scrubbing
   */
  function paintWindowEffects(ctx, w, h, cfg, time) {
    ctx.save();
    const shade = ctx.createRadialGradient(w * .49, h * .47, h * .12, w * .49, h * .47, w * .62);
    shade.addColorStop(0, 'transparent');
    shade.addColorStop(1, cfg.sceneEdgeColor || '#060a10');
    ctx.globalAlpha = cfg.sceneEdge ?? .28;
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
    const stock = cfg.mediaUrl === DEFAULT_IMAGE;
    const regions = cfg.regions?.[cfg.mediaUrl] || {};
    const examples = {
      '/assets/letterbox/night-newsroom.webp': {panes:[[.008,.035,.057,.67],[.106,.04,.078,.57],[.198,.04,.095,.51],[.318,.04,.056,.48]],lamp:[.816,.328]},
      '/assets/letterbox/harbor-radio.webp': {panes:[[.01,.04,.095,.61],[.132,.06,.215,.46]],lamp:[.926,.382]}
    };
    const example=examples[cfg.mediaUrl];
    const panes = regions.window ? [regions.window] : stock ? [[.28,.04,.08,.29],[.37,.04,.09,.16],[.50,.04,.22,.29],[.73,.04,.08,.18]] : example?.panes || [];
    const lampPoint = regions.lamp || (stock ? [.755,.29] : example?.lamp);
    if (lampPoint) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = (cfg.rightLight ?? .45) * (.8+.2*Math.sin(time*(cfg.rightPulse ?? .8)));
      const [x,y]=[lampPoint[0]*w,lampPoint[1]*h], radius=w*Math.max(.01,cfg.rightSpread ?? .19);
      const lamp = ctx.createRadialGradient(x,y,0,x,y,radius);
      lamp.addColorStop(0,cfg.rightColor || '#ffbf72'); lamp.addColorStop(1,'transparent');
      ctx.fillStyle = lamp; ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
      ctx.restore();
    }
    if (regions.rim?.length > 1 && cfg.rimLight > 0) {
      ctx.save(); ctx.globalAlpha=cfg.rimLight; ctx.strokeStyle=cfg.rimColor || '#86d9ef';
      ctx.shadowColor=ctx.strokeStyle; ctx.shadowBlur=w*.007; ctx.lineWidth=(cfg.rimWidth ?? 2)*w/960; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(regions.rim[0][0]*w,regions.rim[0][1]*h);
      for (const [x,y] of regions.rim.slice(1)) ctx.lineTo(x*w,y*h);
      ctx.stroke(); ctx.restore();
    }
    if (panes.length) {
      ctx.beginPath();
      if (regions.windowPath?.length > 2) {
        regions.windowPath.forEach(([x,y], i) => i ? ctx.lineTo(x*w,y*h) : ctx.moveTo(x*w,y*h));
        ctx.closePath();
      } else {
        for (const [x,y,width,height] of panes) ctx.rect(x*w,y*h,width*w,height*h);
      }
      ctx.clip();
      ctx.globalAlpha = cfg.windowShade ?? .24;
      ctx.fillStyle = cfg.windowShadowColor || '#030914'; ctx.fillRect(0, 0, w, h);
      const x = w * ((regions.window ? regions.window[0]+regions.window[2]/2 : example ? .20 : .55) + Math.sin(time * (cfg.beamRate ?? .7)) * (cfg.beamTravel ?? .12));
      const lightY = h*(regions.window ? regions.window[1]+regions.window[3]*.47 : .1);
      const light = ctx.createRadialGradient(x, lightY, 0, x, lightY, w*Math.max(.025,cfg.beamSpread ?? .25));
      light.addColorStop(0, cfg.beamColor || '#91e4ff'); light.addColorStop(1, 'transparent');
      ctx.globalAlpha = cfg.beamLight ?? .35;
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = light; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) {
        const px = ((i * .618) % 1) * w;
        const py = ((i * .193 + time * (cfg.rainRate ?? .65) * (.15 + i%5*.06)) % 1) * h;
        ctx.globalAlpha = (cfg.windowRain ?? .35) * (.25 + i%4*.12);
        ctx.fillStyle = cfg.rainColor || '#b6dae8'; ctx.fillRect(px, py, w*.001, h*(.012+i%4*.004));
        ctx.globalAlpha = (cfg.windowMotes ?? .22) * (.5 + .5*Math.sin(time*(cfg.particleRate ?? 2)+i));
        ctx.fillStyle = cfg.particleColor || '#c4eaff';
        ctx.fillRect(px, py+h*.028, w*.002, w*.002);
      }
    }
    ctx.restore();
  }

  window.paintJaniLetterboxWindowEffects = paintWindowEffects;

  window.updateJaniCinematicLetterboxFrame = function(localSceneT) {
    const stage = activeStageEl || document.getElementById('tpl-modal-preview-stage');
    if (!stage) return;
    const captionEl = stage.querySelector('#jcl-caption-text');
    const mediaWrap = stage.querySelector('#jcl-media-wrapper');
    const cfg = activeConfig || getConfig();
    const t = Math.max(0, Number(localSceneT) || 0);
    const totalDur = Math.max(1, Number(cfg.duration) || 6);

    if (mediaWrap && cfg.cameraMotion === 'slow-push') {
      const pushProg = Math.min(1, t / totalDur);
      const scale = (Number(cfg.mediaScale) || 1) * (1 + 0.05 * pushProg);
      mediaWrap.style.animation = 'none';
      mediaWrap.style.transform = `translate(${cfg.mediaX || 0}px, ${cfg.mediaY || 0}px) scale(${scale.toFixed(4)})`;
    }

    if (mediaWrap) {
      let fx = mediaWrap.querySelector('.jcl-window-effects');
      if (!fx) {
        fx = document.createElement('canvas');
        fx.className = 'jcl-window-effects';
        fx.width = 960; fx.height = 540;
        fx.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
        mediaWrap.append(fx);
      }
      const ctx = fx.getContext('2d');
      ctx.clearRect(0, 0, fx.width, fx.height);
      paintWindowEffects(ctx, fx.width, fx.height, cfg, t);
    }
    if (mediaWrap) mediaWrap.style.opacity = String(cfg.mediaOpacity ?? 1);
    if (!captionEl) return;
    const glowRadius = (cfg.captionGlow ?? 0) * (cfg.captionShimmer > 0 ? .65 + .35 * Math.sin(t*cfg.captionShimmer) ** 2 : 1);
    captionEl.style.textShadow = glowRadius > 0 ? `0 0 ${glowRadius}px ${cfg.captionGlowColor || '#8be4ff'}` : '';
    captionEl.style.setProperty('filter', `opacity(${cfg.captionOpacity ?? 1})`);
    if (document.activeElement === captionEl) {
      captionEl.style.animation = 'none';
      captionEl.style.clipPath = 'none';
      captionEl.style.opacity = '1';
      return;
    }

    const start = Math.max(0, Number(cfg.captionStart) || 0.12);
    const dur = Math.max(0.15, Number(cfg.captionDuration) || 1.6);
    const elapsed = Math.max(0, t - start);
    const progress = Math.min(1, elapsed / dur);
    const anim = cfg.captionAnim || 'typewriter';
    const baseY = Number(cfg.captionOffsetY) || 0;

    captionEl.style.animation = 'none';
    captionEl.style.filter = `opacity(${cfg.captionOpacity ?? 1})`;
    if (anim === 'reverse-reveal' || anim === 'focus-pull') {
      captionEl.style.opacity = String(t < start ? 0 : progress);
      captionEl.style.transform = `translate(-50%, calc(-50% + ${baseY}px))`;
      captionEl.style.clipPath = anim === 'reverse-reveal' ? `inset(0 0 0 ${100*(1-progress)}%)` : 'none';
      if (anim === 'focus-pull') captionEl.style.filter = `opacity(${cfg.captionOpacity ?? 1}) blur(${8*(1-progress)}px)`;
      return;
    }

    if (anim === 'typewriter') {
      captionEl.style.opacity = '1';
      captionEl.style.transform = `translate(-50%, calc(-50% + ${baseY}px))`;
      if (t < start) {
        captionEl.style.clipPath = 'inset(0 100% 0 0)';
      } else if (progress >= 1) {
        captionEl.style.clipPath = 'inset(0 0 0 0)';
      } else {
        const chars = Math.max(8, String(cfg.captionText || '').length);
        const stepped = Math.floor(progress * chars) / chars;
        const rightInset = ((1 - stepped) * 100).toFixed(2);
        captionEl.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
      }
    } else if (anim === 'fade') {
      captionEl.style.clipPath = 'none';
      captionEl.style.transform = `translate(-50%, calc(-50% + ${baseY}px))`;
      captionEl.style.opacity = t < start ? '0' : Math.min(1, elapsed / 0.65).toFixed(3);
    } else if (anim === 'rise') {
      captionEl.style.clipPath = 'none';
      const p = t < start ? 0 : Math.min(1, elapsed / 0.7);
      const ease = 1 - Math.pow(1 - p, 3);
      captionEl.style.opacity = ease.toFixed(3);
      captionEl.style.transform = `translate(-50%, calc(-50% + ${(baseY + (1 - ease) * 18).toFixed(2)}px))`;
    } else if (anim === 'pop') {
      captionEl.style.clipPath = 'none';
      const p = t < start ? 0 : Math.min(1, elapsed / 0.55);
      const scale = p < 0.75 ? 0.86 + (p / 0.75) * 0.18 : 1.04 - ((p - 0.75) / 0.25) * 0.04;
      captionEl.style.opacity = Math.min(1, p * 1.4).toFixed(3);
      captionEl.style.transform = `translate(-50%, calc(-50% + ${baseY}px)) scale(${scale.toFixed(3)})`;
    } else {
      captionEl.style.clipPath = 'none';
      captionEl.style.opacity = '1';
      captionEl.style.transform = `translate(-50%, calc(-50% + ${baseY}px))`;
    }
  };

  /**
   * Universal Canvas Renderer for Timeline Frame Playback
   * Can be invoked directly during studio timeline playback to draw the letterbox matte bars & caption
   */
  window.renderJaniCinematicLetterboxCanvasFrame = function(ctx, w, h, clip, timeElapsed) {
    if (!ctx) return;
    const cfg = Object.assign({}, DEFAULT_CONFIG, clip?.letterboxConfig || {});
    const barH = (cfg.barHeightPercent || 14) / 100 * h;
    const topColor = cfg.separateBarColors ? (cfg.topBarColor || '#000000') : (cfg.barColor || '#000000');
    const bottomColor = cfg.separateBarColors ? (cfg.bottomBarColor || '#000000') : (cfg.barColor || '#000000');

    paintWindowEffects(ctx, w, h, cfg, timeElapsed || 0);
    // 1. Draw Top Matte Bar
    ctx.save();
    ctx.fillStyle = topColor;
    ctx.fillRect(0, 0, w, barH);
    ctx.restore();

    // 2. Draw Bottom Matte Bar
    ctx.save();
    const bottomH = barH * 1.1;
    const bottomY = h - bottomH;
    ctx.fillStyle = bottomColor;
    ctx.fillRect(0, bottomY, w, bottomH);

    // Caption typography is rendered by its own editable timeline text clip.
    ctx.restore();
  };

  /**
   * Helper to build timeline clips when user commits/applies template
   */
  window.tplJaniCinematicLetterboxMakeClips = function(scTpl, sceneStart, dur, opts) {
    const cfg = getConfig();
    const mediaUrl = opts.prim || cfg.mediaUrl || DEFAULT_IMAGE;
    const safeTop = /^#[\da-f]{6}$/i.test(cfg.separateBarColors ? cfg.topBarColor : cfg.barColor) ? (cfg.separateBarColors ? cfg.topBarColor : cfg.barColor) : '#000000';
    const safeBottom = /^#[\da-f]{6}$/i.test(cfg.separateBarColors ? cfg.bottomBarColor : cfg.barColor) ? (cfg.separateBarColors ? cfg.bottomBarColor : cfg.barColor) : '#000000';
    const barHeight = Math.max(5, Math.min(25, Number(cfg.barHeightPercent) || 14));
    const matteSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect x="0" y="0" width="1280" height="${Math.round(barHeight * 7.2)}" fill="${safeTop}"/><rect x="0" y="${720 - Math.round(barHeight * 7.2 * 1.1)}" width="1280" height="${Math.round(barHeight * 7.2 * 1.1)}" fill="${safeBottom}"/></svg>`;
    const matteUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(matteSvg)}`;

    // Media Clip in the middle
    const mediaClip = {
      id: `clip-media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: 'Documentary_Research_Room.webp',
      url: mediaUrl,
      file: { name: 'Documentary_Research_Room.webp', url: mediaUrl, isVideo: false, isImage: true },
      start: sceneStart,
      duration: dur,
      scale: cfg.mediaScale || 1.0,
      x: cfg.mediaX || 0,
      y: cfg.mediaY || 0,
      soundEnabled: true,
      volume: 100,
      cinematicLetterbox: true,
      sourceImageUrl: mediaUrl,
      parallaxRig: 'bg',
      parallaxDepth: Math.max(4, Math.min(80, Number(cfg.parallaxDepth) || 7)),
      parallaxMotion: 'push',
      letterboxConfig: Object.assign({}, cfg, {mediaUrl}),
      zIndex: 15
    };

    const matteClip = {
      id: `clip-matte-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: 'Editable_Letterbox_Matte.svg',
      url: matteUrl,
      file: { name: 'Editable_Letterbox_Matte.svg', url: matteUrl, isVideo: false, isImage: true },
      start: sceneStart,
      duration: dur,
      scale: 1,
      x: 0,
      y: 0,
      letterboxMatte: true,
      zIndex: 27,
      layerOrder: 'front'
    };

    // Subtitle Text Clip in the bottom matte space
    const captionClip = {
      id: `clip-text-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      start: sceneStart + Math.max(0, Math.min(dur - 0.1, Number(cfg.captionStart) || 0)),
      duration: Math.max(0.1, Math.min(Number(cfg.captionDuration) || dur, dur - Math.max(0, Number(cfg.captionStart) || 0))),
      text: cfg.captionText || DEFAULT_CONFIG.captionText,
      highlight: '',
      fontFamily: cfg.captionFont || 'Oswald, sans-serif',
      fontSize: cfg.captionSize || 32,
      textColor: cfg.captionColor || '#ffffff',
      highlightColor: '#ff334b',
      anim: cfg.captionAnim === 'typewriter' ? 'letter_reveal' : (cfg.captionAnim === 'rise' ? 'slide_up' : (cfg.captionAnim || 'pop')),
      revealDuration: 0.95,
      sfx: 'whoosh',
      position: 'bottom',
      x: 640 + (Number(cfg.captionX) || 0),
      y: 665 + (Number(cfg.captionOffsetY) || 0),
      letterSpacing: cfg.captionLetterSpacing || 2.5,
      fontWeight: cfg.captionWeight || 700,
      textTransform: cfg.captionUppercase ? 'uppercase' : 'none',
      captionObject: true,
      zIndex: 35,
      layerOrder: 'front'
    };

    return {
      imageClips: [mediaClip, matteClip],
      videoClips: [],
      textClips: [captionClip],
      focusClip: mediaClip
    };
  };

})();

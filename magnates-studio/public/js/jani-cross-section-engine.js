/**
 * James Jani Vertical Layered Occlusion Engine
 * 
 * Signature cinematic storytelling transition:
 * 1. Ambient Floating Dust: Procedural glowing dust particles drifting over the scene.
 * 2. Slow Zoom-Out (The Hold): Camera gently scales down from zoomed-in state, creating suspense.
 * 3. Transition Hold: a short still pause before the move, without a reverse bump.
 * 4. Downward Pan / Cross-Section Reveal: the camera travels down while the foreground soil lip
 *    moves slightly faster and passes in front of independently layered fossils.
 * 5. Smooth Deceleration: Soft settle onto the bottom image.
 */
(function() {
  'use strict';

  const TEMPLATE_ID = 'jani-cross-section-reveal';

  const DEFAULT_CONFIG = {
    topImageUrl: '/jani-cross-section/orchard-plate.webp',
    bottomImageUrl: '/jani-cross-section/earth-strata.webp',
    soilEdgeImageUrl: '/jani-cross-section/soil-edge.webp',
    skullImageUrl: '/jani-cross-section/fossil-skull.webp',
    bonesImageUrl: '/jani-cross-section/fossil-bones.webp',
    dustImageUrl: '/assets/ambient-dust-motes.webp',
    topCaption: 'THE ILLUSION',
    bottomCaption: 'THE REALITY',
    showCaptions: false,
    
    // Timing (Seconds)
    duration: 6.0,
    holdDuration: 2.2,         // Phase 1: Dust floating + slow zoom out
    anticipationDuration: 0.35, // Brief transition pause; no reverse motion
    scrollDuration: 2.45,       // Phase 3: Seamless scroll down
    settleDuration: 1.0,       // Phase 4: Settle hold on bottom
    
    // Zoom & Motion Calibration
    startZoom: 1.08,           // Initial close framing
    holdEndZoom: 1.02,         // Settle before the downward move
    anticipationZoom: 1.02,    // Kept for old saved projects; no punch is applied
    settleZoom: 1.00,          // Final zoom on bottom image
    anticipationYOffset: 0,    // Kept for old saved projects; no upward bump is applied
    parallaxDepth: 0.24,       // Foreground soil edge advances ahead of the deeper layers
    
    // Dust Particles
    dustEnabled: true,
    dustParticleCount: 45,
    dustSpeed: 1.0,
    dustMode: 'procedural', // procedural | image | both; procedural remains the default
    dustImageCount: 14,
    dustSpeedVariation: 0.78,
    dustDrift: 0.7,
    dustDirection: 0,
    dustScale: 1.0,
    dustOpacity: 0.42,
    dustPath: 'float', // float | fall | rise | swirl
    dustColor: 'rgba(255, 235, 190, 0.85)',
    
    // Atmosphere & Cross-Section Seam
    seamShadowIntensity: 0.65,
    underworldDarken: 0.15,
    vignetteIntensity: 0.45
  };

  function phaseTotal(config) {
    const n = (value, fallback) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
    };
    return n(config.holdDuration, 2.2) + n(config.anticipationDuration, 0.35) +
      Math.max(0.2, n(config.scrollDuration, 2.45)) + n(config.settleDuration, 1.0);
  }

  function crossSectionConfig(data) {
    const config = Object.assign({}, DEFAULT_CONFIG, data || {});
    // Migrate the old blurred plates in saved template state while preserving
    // custom image URLs that a user intentionally selected.
    if (config.topImageUrl === '/jani_cross_top.png') config.topImageUrl = DEFAULT_CONFIG.topImageUrl;
    if (config.bottomImageUrl === '/jani_cross_bottom.png') config.bottomImageUrl = DEFAULT_CONFIG.bottomImageUrl;
    // The scene length always follows its phases, so lengthening the downward
    // travel extends the scene instead of cutting off the settle / bones.
    config.duration = phaseTotal(config);
    return config;
  }

  // Keep the studio scene length in step with the phase timings so slowing a
  // phase pushes later scenes back instead of truncating this one.
  window.tplSyncJaniCrossDuration = function(data) {
    const total = Number(phaseTotal(crossSectionConfig(data)).toFixed(2));
    let changed = false;
    try {
      const tcs = window.topCustomizerState;
      if (tcs && tcs.currentTpl && tcs.currentTpl.id === TEMPLATE_ID) {
        if (Math.abs((Number(tcs.duration) || 0) - total) > 0.001) changed = true;
        tcs.duration = total;
      }
      if (typeof projectScenes !== 'undefined' && Array.isArray(projectScenes)) {
        const sc = projectScenes[typeof activeStoryboardSceneIndex !== 'undefined' ? activeStoryboardSceneIndex : 0];
        if (sc && sc.tplId === TEMPLATE_ID) {
          if (Math.abs((Number(sc.duration) || 0) - total) > 0.001) changed = true;
          sc.duration = total;
        }
      }
      if (changed && typeof window.populateModalScenesStoryboard === 'function') window.populateModalScenesStoryboard();
    } catch (error) { /* storyboard not ready yet */ }
    return total;
  };

  // Stage Overlay Effects (embers, rain, snow, dust, fog...) share the same
  // universal layer used by Tweet / Stage Backdrop so the options match.
  function syncUniversalFx(container, data) {
    const viewport = container && container.querySelector('.jani-cross-viewport');
    if (!viewport || typeof window.tplSyncUniversalBgStageLayer !== 'function' || !data) return;
    const hasFx = Object.keys(data).some(key => /^fx[A-Z]/.test(key) && data[key] === true) ||
      (data.bgPreset && data.bgPreset !== 'default') || data.bgMediaUrl;
    if (hasFx || viewport.querySelector('.tpl-universal-bg-layer')) {
      window.tplSyncUniversalBgStageLayer(viewport, data);
    }
  }
  window.tplSyncJaniCrossFx = syncUniversalFx;

  let activeEngineInstance = null;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function computeCrossSectionState(data, t) {
    const d = crossSectionConfig(data);
    const totalDur = d.duration;
    const progressTime = Math.min(Math.max(0, t), totalDur);

    const tHold = d.holdDuration;
    const tAntic = tHold + d.anticipationDuration;
    const tScroll = tAntic + d.scrollDuration;

    let currentScale = 1.0;
    let currentYPercent = 0; // 0 = viewing top scene, -50 = viewing bottom scene
    let extraYOffsetPx = 0;
    let travelProgress = 0;
    let phase = 'hold';

    if (progressTime <= tHold) {
      phase = 'hold';
      const p1 = Math.min(1, Math.max(0, progressTime / Math.max(0.001, tHold)));
      const easedP1 = easeOutCubic(p1);
      currentScale = d.startZoom - (d.startZoom - d.holdEndZoom) * easedP1;
      currentYPercent = 0;
      extraYOffsetPx = 0;
    } else if (progressTime <= tAntic) {
      phase = 'anticipation';
      // Preserve a short tension hold without a reverse lift or zoom punch.
      currentScale = d.holdEndZoom;
      currentYPercent = 0;
    } else if (progressTime <= tScroll) {
      phase = 'scroll';
      const p3 = Math.min(1, Math.max(0, (progressTime - tAntic) / d.scrollDuration));
      const easedP3 = easeInOutCubic(p3);
      currentScale = d.holdEndZoom - (d.holdEndZoom - d.settleZoom) * easedP3;
      currentYPercent = -50 * easedP3;
      extraYOffsetPx = 0;
      travelProgress = easedP3;
    } else {
      phase = 'settle';
      currentScale = d.settleZoom;
      currentYPercent = -50;
      extraYOffsetPx = 0;
      travelProgress = 1;
    }

    return {
      scale: currentScale,
      yPercent: currentYPercent,
      extraYOffsetPx: extraYOffsetPx,
      phase: phase,
      travelProgress: travelProgress
    };
  }

  function buildCrossSectionHtml(tplId, data) {
    const d = crossSectionConfig(data);
    const topImg = d.topImageUrl || DEFAULT_CONFIG.topImageUrl;
    const bottomImg = d.bottomImageUrl || DEFAULT_CONFIG.bottomImageUrl;
    const soilEdgeImg = d.soilEdgeImageUrl || DEFAULT_CONFIG.soilEdgeImageUrl;
    const skullImg = d.skullImageUrl || DEFAULT_CONFIG.skullImageUrl;
    const bonesImg = d.bonesImageUrl || DEFAULT_CONFIG.bonesImageUrl;

    return `
      <div id="jani-cross-viewport-${tplId}" class="jani-cross-viewport" style="position: absolute; inset: 0; background: #050608; overflow: hidden; display: flex; align-items: center; justify-content: center; user-select: none;">
        <div id="jani-cross-rig-${tplId}" class="jani-cross-rig" style="position: absolute; top: 0; left: 0; width: 100%; height: 200%; transform-origin: center 25%; will-change: transform;">
          
          <!-- Top Scene (The Illusion) -->
          <div id="jani-cross-top-${tplId}" class="jani-scene-top" data-cross-asset="topImageUrl" title="Select orchard plate">
            <img src="${topImg}" alt="" draggable="false" />
          </div>

          <img class="jani-cross-earth" src="${bottomImg}" data-cross-asset="bottomImageUrl" alt="" draggable="false" title="Select underground plate" />

          <!-- Bottom Scene (The Underground Reality) -->
          <div id="jani-cross-bottom-${tplId}" class="jani-scene-bottom" style="position: absolute; top: 50%; left: 0; width: 100%; height: 50%; overflow: hidden;">
            <div class="jani-cross-fossils">
              <img class="jani-cross-fossil jani-cross-skull" src="${skullImg}" data-cross-asset="skullImageUrl" alt="" draggable="false" title="Select fossil skull" />
              ${[1, 2, 3, 4, 5].map(index => `
                <img class="jani-cross-fossil jani-cross-bones jani-cross-bones-${index}" src="${bonesImg}" data-cross-asset="bonesImageUrl" alt="" draggable="false" title="Select fossil bones" />`
              ).join('')}
            </div>
          </div>

          <!-- Foreground cutaway lip is separate and occludes the fossils as it advances. -->
          <img class="jani-cross-soil-edge" src="${soilEdgeImg}" data-cross-asset="soilEdgeImageUrl" alt="" draggable="false" title="Select soil lip" />
        </div>

        <!-- Dust Particle Overlay Layer -->
        <canvas id="jani-cross-dust-${tplId}" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10; mix-blend-mode: screen;"></canvas>

        <!-- Cinematic Vignette -->
        <div style="position: absolute; inset: 0; pointer-events: none; z-index: 12; background: radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${d.vignetteIntensity}) 100%);"></div>
      </div>
    `;
  }

  function applyCrossSectionStateToDOM(container, tplId, st, data) {
    if (!container) return;
    const rig = container.querySelector(`#jani-cross-rig-${tplId}`) || container.querySelector('.jani-cross-rig');
    if (rig) {
      rig.style.transform = `translate3d(0, calc(${st.yPercent.toFixed(2)}% + ${st.extraYOffsetPx.toFixed(1)}px), 0) scale(${st.scale.toFixed(4)})`;
    }

    // Keep each plate and cutout independently replaceable.
    const images = [
      [`#jani-cross-top-${tplId} img`, 'topImageUrl', DEFAULT_CONFIG.topImageUrl],
      ['.jani-cross-earth', 'bottomImageUrl', DEFAULT_CONFIG.bottomImageUrl],
      [`#jani-cross-bottom-${tplId} .jani-cross-skull`, 'skullImageUrl', DEFAULT_CONFIG.skullImageUrl],
      [`#jani-cross-bottom-${tplId} .jani-cross-bones`, 'bonesImageUrl', DEFAULT_CONFIG.bonesImageUrl],
      ['.jani-cross-soil-edge', 'soilEdgeImageUrl', DEFAULT_CONFIG.soilEdgeImageUrl]
    ];
    for (const [selector, key, fallback] of images) {
      const nextUrl = data?.[key] || fallback;
      for (const img of container.querySelectorAll(selector)) {
        if (img.getAttribute('src') !== nextUrl) img.src = nextUrl;
      }
    }
    const travel = Math.max(0, st.travelProgress || 0) * Math.max(0, container.clientHeight || 0);
    container.style.setProperty('--jani-cross-camera-travel', `${travel.toFixed(1)}px`);
    const depth = Math.max(0, Math.min(.3, Number(data?.parallaxDepth ?? DEFAULT_CONFIG.parallaxDepth) || 0));
    container.style.setProperty('--jani-cross-edge-shift', `${(-travel * depth).toFixed(1)}px`);
    container.style.setProperty('--jani-cross-fossil-shift', `${(-travel * depth * .38).toFixed(1)}px`);
  }

  class JaniCrossSectionEngine {
    constructor(container, options = {}) {
      this.container = container;
      this.config = crossSectionConfig(options);
      this.particles = [];
      
      this.container.innerHTML = buildCrossSectionHtml(TEMPLATE_ID, this.config);
      this.dustCanvas = this.container.querySelector(`#jani-cross-dust-${TEMPLATE_ID}`);
      if (this.dustCanvas) {
        this.dustCtx = this.dustCanvas.getContext('2d');
      }
      this.dustSprite = new Image();
      this.dustSpriteUrl = this.config.dustImageUrl || DEFAULT_CONFIG.dustImageUrl;
      this.dustSprite.src = this.dustSpriteUrl;
      this.dustSprite.onload = () => this.stepAt(this.manualTime, this.config);

      this.initParticles();
      this.resizeCanvas();
      this.bindControls();
      this.manualTime = 0;
      this.stepAt(0, this.config);
    }

    resizeCanvas() {
      if (!this.dustCanvas) return;
      const rect = this.container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.dustCanvas.width = (rect.width || 800) * dpr;
      this.dustCanvas.height = (rect.height || 450) * dpr;
    }

    initParticles() {
      this.particles = [];
      const count = Math.max(1, Math.min(120, Number.parseInt(this.config.dustParticleCount, 10) || 45));
      // Seed every mote so scrubbing, rerendering, and recreating the template
      // produce the same motion instead of a different random field each frame.
      let seed = 84721;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < count; i++) {
        const r1 = random();
        const r2 = random();
        this.particles.push({
          x: random(), y: random(), size: 0.65 + random() * 1.7,
          phase: random() * Math.PI * 2,
          phaseY: random() * Math.PI * 2,
          speed: 0.28 + r1 * 1.65,
          drift: 0.25 + r2 * 1.4,
          opacity: 0.22 + random() * 0.58,
          pulse: 0.18 + random() * 0.35,
          frequency: 0.28 + random() * 0.75,
          directionJitter: (random() - 0.5) * 0.9,
          seed: random()
        });
      }
    }

    renderParticles(ctx, w, h, time = 0) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      if (!this.config.dustEnabled) return;
      const d = this.config;
      const mode = d.dustMode || 'procedural';
      const speed = Math.max(0, Number(d.dustSpeed) || 0);
      const direction = (Number(d.dustDirection) || 0) * Math.PI / 180;
      const drift = Math.max(0, Number(d.dustDrift) ?? 0.7);
      const variation = Math.max(0, Math.min(1, Number(d.dustSpeedVariation) ?? 0.78));
      const elapsed = Math.max(0, Number(time) || 0);
      const motionTime = elapsed * speed;
      const dpr = window.devicePixelRatio || 1;
      const wrap = value => ((value % 1) + 1) % 1;

      if (mode === 'procedural' || mode === 'both') {
        for (const p of this.particles) {
          const pSpeed = speed * p.speed * (1 + (p.seed * 2 - 1) * variation);
          const angle = direction + p.directionJitter;
          const path = d.dustPath || 'float';
          let dx = Math.cos(angle) * drift * p.drift * motionTime * 0.018;
          let dy = Math.sin(angle) * drift * p.drift * motionTime * 0.018;
          if (path === 'fall') dy += elapsed * pSpeed * 0.022;
          else if (path === 'rise') dy -= elapsed * pSpeed * 0.018;
          else if (path === 'swirl') {
            dx += Math.sin(motionTime * p.frequency + p.phase) * 0.035;
            dy += Math.cos(motionTime * p.frequency + p.phaseY) * 0.035;
          } else {
            dx += Math.sin(motionTime * p.frequency + p.phase) * 0.025;
            dy += Math.cos(motionTime * p.frequency * 0.73 + p.phaseY) * 0.022;
          }
          const px = wrap(p.x + dx) * w;
          const py = wrap(p.y + dy) * h;
          const currentOpacity = Math.max(0.04, p.opacity + Math.sin(motionTime * p.frequency + p.phase) * p.pulse);
          const rad = p.size * (Number(d.dustScale) || 1) * dpr;
          const gradient = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.4);
          gradient.addColorStop(0, `rgba(255, 240, 205, ${currentOpacity})`);
          gradient.addColorStop(0.5, `rgba(255, 215, 160, ${currentOpacity * 0.45})`);
          gradient.addColorStop(1, 'rgba(255, 215, 160, 0)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(px, py, rad * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if ((mode === 'image' || mode === 'both') && this.dustSprite?.complete && this.dustSprite.naturalWidth) {
        const count = Math.max(1, Math.min(48, Number(d.dustImageCount) || 14));
        const imageSpeed = speed;
        const imageScale = Math.max(0.08, Number(d.dustScale) || 1);
        const imageOpacity = Math.max(0, Math.min(1, Number(d.dustOpacity) ?? 0.42));
        for (let i = 0; i < count; i++) {
          const p = this.particles[i % this.particles.length];
          const spread = (i + 1) / (count + 1);
          const individualSpeed = imageSpeed * (0.2 + p.speed * 0.8) * (1 + (p.seed * 2 - 1) * variation);
          const phase = p.phase + i * 1.71;
          const width = w * imageScale * (0.12 + p.size * 0.045);
          const height = width * this.dustSprite.naturalHeight / this.dustSprite.naturalWidth;
          let x = wrap(p.x + Math.sin(phase + elapsed * individualSpeed * p.frequency) * 0.08 + Math.cos(direction) * elapsed * drift * individualSpeed * 0.009) * w;
          let y = wrap(p.y + Math.cos(phase + elapsed * individualSpeed * p.frequency * 0.8) * 0.08 + Math.sin(direction) * elapsed * drift * individualSpeed * 0.009) * h;
          if (d.dustPath === 'fall') y = wrap(y / h + elapsed * individualSpeed * 0.012) * h;
          if (d.dustPath === 'rise') y = wrap(y / h - elapsed * individualSpeed * 0.01) * h;
          ctx.save();
          ctx.globalAlpha = imageOpacity * (0.25 + p.opacity * 0.7);
          ctx.translate(x, y);
          ctx.rotate(Math.sin(phase + elapsed * 0.12) * 0.12);
          ctx.drawImage(this.dustSprite, -width / 2, -height / 2, width, height);
          ctx.restore();
        }
      }
    }

    stepAt(time, data = this.config) {
      this.manualTime = Math.max(0, Number(time) || 0);
      this.config = crossSectionConfig(Object.assign({}, this.config, data || {}));
      const viewport = this.container.querySelector('.jani-cross-viewport');
      const editMode = !!(window.topCustomizerState?.is3DMode || window.topCustomizerState?.paperPreviewMode === '3d');
      viewport?.classList.toggle('is-cross-editing', editMode);
      const st = computeCrossSectionState(this.config, this.manualTime);
      applyCrossSectionStateToDOM(this.container, TEMPLATE_ID, st, this.config);
      if (this.dustCanvas && this.dustCtx) {
        this.renderParticles(this.dustCtx, this.dustCanvas.width, this.dustCanvas.height, this.manualTime);
      }
    }

    bindControls() {
      this.resizeHandler = () => this.resizeCanvas();
      window.addEventListener('resize', this.resizeHandler);
      this.stageAssetClick = event => {
        const assetNode = event.target.closest?.('[data-cross-asset]');
        const editing = !!(window.topCustomizerState?.is3DMode || window.topCustomizerState?.paperPreviewMode === '3d');
        if (!editing || !assetNode || !this.container.contains(assetNode)) return;
        const key = assetNode.dataset.crossAsset;
        if (!key) return;
        event.preventDefault();
        event.stopPropagation();
        const picker = document.createElement('input');
        picker.type = 'file';
        picker.accept = 'image/*';
        picker.onchange = () => {
          const file = picker.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result !== 'string') return;
            const patch = { [key]: reader.result };
            this.updateConfig(patch);
            window.tplSetContextualData?.(TEMPLATE_ID, patch);
          };
          reader.readAsDataURL(file);
        };
        picker.click();
      };
      this.container.addEventListener('click', this.stageAssetClick);
      this.container.addEventListener('pointerover', event => {
        if (!window.topCustomizerState?.is3DMode) return;
        const asset = event.target.closest?.('[data-cross-asset]');
        if (asset) asset.style.cursor = 'pointer';
      });
    }

    updateConfig(newOptions) {
      const previousParticleCount = this.config.dustParticleCount;
      this.config = crossSectionConfig(Object.assign({}, this.config, newOptions));
      if (newOptions.dustParticleCount !== undefined && Number(newOptions.dustParticleCount) !== Number(previousParticleCount)) {
        this.initParticles();
      }
      if (newOptions.dustImageUrl && newOptions.dustImageUrl !== this.dustSpriteUrl) {
        this.dustSprite = new Image();
        this.dustSprite.onload = () => this.stepAt(this.manualTime, this.config);
        this.dustSpriteUrl = newOptions.dustImageUrl;
        this.dustSprite.src = this.dustSpriteUrl;
      }
      this.stepAt(this.manualTime, this.config);
    }

    destroy() {
      if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
      if (this.stageAssetClick) this.container.removeEventListener('click', this.stageAssetClick);
      this.container.innerHTML = '';
    }
  }

  // Global Mounting Functions for Magnates Studio
  window.tplMountJaniCrossSectionStage = function(stageElement, customData = {}) {
    if (!stageElement) return null;
    if (activeEngineInstance) {
      activeEngineInstance.destroy();
      activeEngineInstance = null;
    }
    activeEngineInstance = new JaniCrossSectionEngine(stageElement, customData);
    syncUniversalFx(stageElement, customData);
    window.tplSyncJaniCrossDuration(customData);
    return activeEngineInstance;
  };

  window.tplUnmountJaniCrossSectionStage = function() {
    if (activeEngineInstance) {
      activeEngineInstance.destroy();
      activeEngineInstance = null;
    }
  };

  window.tplUpdateJaniCrossSection = function(newData) {
    if (activeEngineInstance) {
      activeEngineInstance.updateConfig(newData);
    }
  };

  window.buildCrossSectionHtml = buildCrossSectionHtml;
  window.stepJaniCrossSectionAnimation = function(container, tplId, manualT, data) {
    if (!container) return;
    const d = crossSectionConfig(data);
    if (activeEngineInstance?.container === container) {
      activeEngineInstance.stepAt(manualT, d);
    } else {
      const st = computeCrossSectionState(d, manualT);
      applyCrossSectionStateToDOM(container, tplId, st, d);
    }
  };

  window.JANI_CROSS_SECTION_CONFIG = DEFAULT_CONFIG;
  window.computeCrossSectionState = computeCrossSectionState;

  console.log('[Jani Cross-Section Engine] Initialized James Jani Cross-Section Reveal Engine');
})();

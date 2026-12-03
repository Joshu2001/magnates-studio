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
    dustColor: 'rgba(255, 235, 190, 0.85)',
    
    // Atmosphere & Cross-Section Seam
    seamShadowIntensity: 0.65,
    underworldDarken: 0.15,
    vignetteIntensity: 0.45
  };

  function crossSectionConfig(data) {
    const config = Object.assign({}, DEFAULT_CONFIG, data || {});
    // Migrate the old blurred plates in saved template state while preserving
    // custom image URLs that a user intentionally selected.
    if (config.topImageUrl === '/jani_cross_top.png') config.topImageUrl = DEFAULT_CONFIG.topImageUrl;
    if (config.bottomImageUrl === '/jani_cross_bottom.png') config.bottomImageUrl = DEFAULT_CONFIG.bottomImageUrl;
    return config;
  }

  let activeEngineInstance = null;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function computeCrossSectionState(data, t) {
    const d = crossSectionConfig(data);
    const totalDur = d.duration || 6.0;
    const progressTime = t % (totalDur + 0.6); // loop pacing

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
      const p1 = Math.min(1, Math.max(0, progressTime / tHold));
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
          <div id="jani-cross-top-${tplId}" class="jani-scene-top" style="position: absolute; top: 0; left: 0; width: 100%; height: 50%; overflow: hidden; background: #0b0f14;">
            <img src="${topImg}" alt="" draggable="false" />
          </div>

          <img class="jani-cross-earth" src="${bottomImg}" alt="" draggable="false" />

          <!-- Bottom Scene (The Underground Reality) -->
          <div id="jani-cross-bottom-${tplId}" class="jani-scene-bottom" style="position: absolute; top: 50%; left: 0; width: 100%; height: 50%; overflow: hidden;">
            <div class="jani-cross-fossils">
              <img class="jani-cross-fossil jani-cross-skull" src="${skullImg}" alt="" draggable="false" />
              ${[1, 2, 3, 4, 5].map(index => `
                <img class="jani-cross-fossil jani-cross-bones jani-cross-bones-${index}" src="${bonesImg}" alt="" draggable="false" />`
              ).join('')}
            </div>
          </div>

          <!-- Foreground cutaway lip is separate and occludes the fossils as it advances. -->
          <img class="jani-cross-soil-edge" src="${soilEdgeImg}" alt="" draggable="false" />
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
      const count = this.config.dustParticleCount;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random(),
          y: Math.random(),
          size: Math.random() * 2.2 + 0.8,
          speedX: (Math.random() - 0.45) * 0.04 * this.config.dustSpeed,
          speedY: (Math.random() - 0.5) * 0.05 * this.config.dustSpeed,
          opacity: Math.random() * 0.65 + 0.25,
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: Math.random() * 0.04 + 0.01
        });
      }
    }

    renderParticles(ctx, w, h) {
      if (!this.config.dustEnabled || !ctx) return;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.x += p.speedX * 0.016;
        p.y += p.speedY * 0.016;
        p.pulse += p.pulseSpeed;

        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.y > 1.05) p.y = -0.05;

        const currentOpacity = Math.max(0.1, p.opacity + Math.sin(p.pulse) * 0.2);
        const px = p.x * w;
        const py = p.y * h;

        ctx.beginPath();
        const rad = p.size * (window.devicePixelRatio || 1);
        const gradient = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.5);
        gradient.addColorStop(0, `rgba(255, 240, 205, ${currentOpacity})`);
        gradient.addColorStop(0.5, `rgba(255, 215, 160, ${currentOpacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(255, 215, 160, 0)');
        
        ctx.fillStyle = gradient;
        ctx.arc(px, py, rad * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    stepAt(time, data = this.config) {
      this.manualTime = Math.max(0, Number(time) || 0);
      this.config = crossSectionConfig(Object.assign({}, this.config, data || {}));
      const st = computeCrossSectionState(this.config, this.manualTime);
      applyCrossSectionStateToDOM(this.container, TEMPLATE_ID, st, this.config);
      if (this.dustCanvas && this.dustCtx) {
        this.renderParticles(this.dustCtx, this.dustCanvas.width, this.dustCanvas.height);
      }
    }

    bindControls() {
      this.resizeHandler = () => this.resizeCanvas();
      window.addEventListener('resize', this.resizeHandler);
    }

    updateConfig(newOptions) {
      this.config = crossSectionConfig(Object.assign({}, this.config, newOptions));
      if (newOptions.dustParticleCount !== undefined) {
        this.initParticles();
      }
      this.stepAt(this.manualTime, this.config);
    }

    destroy() {
      if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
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

/* Animated lake refraction layer for the Depth Parallax template. */
(function () {
  const VERTEX = `attribute vec2 a_position; varying vec2 v_uv; void main(){ v_uv=(a_position+1.0)*0.5; gl_Position=vec4(a_position,0.0,1.0); }`;
  const FRAGMENT = `precision mediump float; varying vec2 v_uv; uniform sampler2D u_scene; uniform sampler2D u_mask; uniform float u_time; uniform float u_speed; uniform float u_strength; uniform float u_reflection;
    void main(){ vec2 uv=v_uv; float t=u_time*u_speed; float waveA=sin(uv.y*104.0+t+sin(uv.x*17.0+t*.31)); float waveB=sin(uv.y*231.0-t*.73+cos(uv.x*31.0+t*.19)); float waveC=cos(uv.x*76.0+t*.52+uv.y*19.0); uv.x+=(waveA*.72+waveB*.28)*u_strength*.0042; uv.y+=waveC*u_strength*.0021; vec4 reflected=texture2D(u_scene,clamp(uv,vec2(.001),vec2(.999))); float mask=texture2D(u_mask,v_uv).a; float shimmer=pow(max(0.0,sin(v_uv.y*205.0+t*1.35+waveA*.5)),12.0)*.12*u_reflection; vec3 cool=reflected.rgb*vec3(.84,.94,1.02); vec3 color=mix(reflected.rgb,cool,.22)+vec3(.36,.63,.73)*shimmer; gl_FragColor=vec4(color,mask*u_reflection*.52); }`;

  function shader(gl, type, source) {
    const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function texture(gl, source, unit) {
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); return tex;
  }
  function makeMask(w, h, offset = 0) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#fff';
    const poly = points => { x.beginPath(); points.forEach(([px, py], i) => { const y = Math.max(0, Math.min(1, py + offset)); i ? x.lineTo(px*w, y*h) : x.moveTo(px*w, y*h); }); x.closePath(); x.fill(); };
    // Shoreline-shaped masks for the supplied alpine lake plate; kept clear of its foreground ridge.
    poly([[0,.66],[.12,.63],[.22,.64],[.30,.69],[.37,.75],[.44,.80],[.45,.84],[.35,.85],[.26,.82],[.16,.78],[0,.76]]);
    poly([[.56,.78],[.64,.73],[.73,.68],[.85,.65],[1,.64],[1,.80],[.91,.83],[.82,.82],[.72,.80],[.63,.82],[.57,.84]]);
    return c;
  }
  window.RegaarderParallaxWater = {
    mount(root, imageUrl, options = {}) {
      const previous = root.__parallaxWaterFrame; if (previous) cancelAnimationFrame(previous);
      root.querySelector('.px-water-canvas')?.remove();
      if (options.enabled === false || !imageUrl) return;
      const canvas = document.createElement('canvas'); canvas.className = 'px-water-canvas'; canvas.dataset.parallaxLayer = 'water';
      canvas.__pxWaterOptions = { ...options };
      canvas.setAttribute('aria-hidden', 'true'); root.appendChild(canvas);
      const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
      if (!gl) { canvas.classList.add('px-water-fallback'); return; }
      try {
        const program = gl.createProgram(); gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
        const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
        gl.useProgram(program); const pos = gl.getAttribLocation(program, 'a_position'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
        const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => {
          if (!canvas.isConnected) return;
          texture(gl, img, 0); const maskTexture = texture(gl, makeMask(512, 288, Number(options.waterline ?? 0)), 1);
          gl.uniform1i(gl.getUniformLocation(program, 'u_scene'), 0); gl.uniform1i(gl.getUniformLocation(program, 'u_mask'), 1);
          const t0 = performance.now();
          const draw = now => {
            if (!canvas.isConnected) return;
            const box = root.getBoundingClientRect(), dpr = Math.min(1.5, window.devicePixelRatio || 1);
            const w = Math.max(1, Math.round(box.width*dpr)), h = Math.max(1, Math.round(box.height*dpr));
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0,0,w,h); }
            gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            const live = canvas.__pxWaterOptions || {};
            gl.uniform1f(gl.getUniformLocation(program,'u_time'), (now-t0)/1000); gl.uniform1f(gl.getUniformLocation(program,'u_speed'), Math.max(.05, Number(live.speed ?? .45)));
            gl.uniform1f(gl.getUniformLocation(program,'u_strength'), Math.max(0, Number(live.strength ?? .55))); gl.uniform1f(gl.getUniformLocation(program,'u_reflection'), Math.max(0, Number(live.reflection ?? .72)));
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); root.__parallaxWaterFrame = requestAnimationFrame(draw);
          };
          canvas.__pxWaterSetMask = value => {
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, maskTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeMask(512, 288, Number(value || 0)));
          };
          root.__parallaxWaterFrame = requestAnimationFrame(draw);
        };
        img.onerror = () => canvas.remove(); img.src = imageUrl;
      } catch (_) { canvas.classList.add('px-water-fallback'); }
    },
    update(root, options = {}) {
      const canvas = root?.querySelector('.px-water-canvas');
      if (!canvas) return;
      const previous = Number(canvas.__pxWaterOptions?.waterline ?? 0);
      canvas.__pxWaterOptions = { ...(canvas.__pxWaterOptions || {}), ...options };
      const next = Number(canvas.__pxWaterOptions.waterline ?? 0);
      if (previous !== next) canvas.__pxWaterSetMask?.(next);
    }
  };
})();

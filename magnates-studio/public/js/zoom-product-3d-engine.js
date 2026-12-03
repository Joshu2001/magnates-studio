(function () {
  'use strict';
  const active = new WeakMap();

  function mount(root, config = {}) {
    if (!root || !window.THREE || !THREE.GLTFLoader) return;
    const old = active.get(root);
    old?.dispose();
    const viewport = root.querySelector('.zoom-product-viewport');
    if (!viewport) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);
    camera.position.set(0, 0.15, 6.2);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = Number(config.lightIntensity ?? 1.2);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    viewport.replaceChildren(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xc6dcff, 0x10131d, 1.1));
    const key = new THREE.DirectionalLight(0xffe4bd, 3.2);
    key.position.set(-3, 4, 5); key.castShadow = true; scene.add(key);
    const rim = new THREE.DirectionalLight(0x48cfff, 2.6);
    rim.position.set(3, 1, -4); scene.add(rim);
    const fill = new THREE.PointLight(0xffffff, 1.4, 15);
    fill.position.set(2, -1, 4); scene.add(fill);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x10141e, roughness: 0.32, metalness: 0.34 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.75; floor.receiveShadow = true; scene.add(floor);
    const productRoot = new THREE.Group(); scene.add(productRoot);
    let frame = 0, disposed = false, modelUrl = '';
    const loader = new THREE.GLTFLoader();

    function resize() {
      const w = Math.max(1, viewport.clientWidth), h = Math.max(1, viewport.clientHeight);
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const observer = new ResizeObserver(resize); observer.observe(viewport); resize();

    function loadModel(url) {
      modelUrl = url;
      loader.load(url, (gltf) => {
        if (disposed || modelUrl !== url) return;
        while (productRoot.children.length) productRoot.remove(productRoot.children[0]);
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        model.scale.setScalar(3.4 / Math.max(size.x, size.y, size.z));
        model.traverse((node) => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
        productRoot.add(model);
      }, undefined, (err) => console.error('[Product Zoom] GLB load failed', err));
    }
    loadModel(config.modelUrl || '/assets/smartphone.glb');

    function tick() {
      if (disposed) return;
      frame = requestAnimationFrame(tick);
      productRoot.rotation.y += Number(config.spinSpeed ?? 0.12) * 0.003;
      renderer.render(scene, camera);
    }
    tick();
    const api = {
      setModel: loadModel,
      setLighting(intensity, color) { renderer.toneMappingExposure = Number(intensity); key.color.set(color || '#ffe4bd'); },
      setBackdrop(preset, url) {
        if (url) { root.style.backgroundImage = `linear-gradient(rgba(2,5,12,.24),rgba(2,5,12,.4)),url("${url}")`; root.style.backgroundSize = 'cover'; return; }
        const backgrounds = {
          'dark-studio': 'radial-gradient(ellipse at 50% 38%,#263449 0%,#0c111b 52%,#03050a 100%)',
          'white-cyclorama': 'radial-gradient(ellipse at 50% 38%,#fff 0%,#dbe2ea 70%,#aeb9c7 100%)',
          'warm-editorial': 'radial-gradient(ellipse at 50% 38%,#70452d 0%,#21140f 62%,#080606 100%)',
          'tech-grid': 'radial-gradient(ellipse at 50% 35%,#482873 0%,#100d20 65%,#04040a 100%)',
          'neon-rim': 'radial-gradient(ellipse at 50% 38%,#54243f 0%,#160c1b 60%,#05040b 100%)'
        };
        root.style.backgroundImage = backgrounds[preset] || backgrounds['dark-studio'];
      },
      dispose() { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); renderer.dispose(); viewport.replaceChildren(); }
    };
    api.setBackdrop(config.backdropPreset || 'dark-studio', config.customBgUrl || '');
    api.setLighting(config.lightIntensity ?? 1.2, config.keyLightColor || '#ffe4bd');
    root._rgZoom3D = api; active.set(root, api);
  }
  window.tplMountZoomProduct3D = mount;
})();

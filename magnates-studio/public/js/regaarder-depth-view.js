(() => {
  'use strict';

  const adapters = window.RegaarderDepthAdapters ||= {};
  const button = document.getElementById('rg-depth-toggle');
  const stage = document.getElementById('tpl-modal-preview-stage-container');
  const resetScene = document.createElement('button');
  resetScene.type = 'button';
  resetScene.className = 'rg-depth-reset-scene';
  resetScene.textContent = 'Reset depth';
  resetScene.hidden = true;
  stage?.append(resetScene);
  const modal = document.getElementById('modal-top-template-customizer');
  if (!button || !stage || !modal) return;

  const panel = document.createElement('section');
  panel.className = 'rg-depth-view';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Depth view');
  panel.innerHTML = `
    <div class="rg-depth-toolbar">
      <div class="rg-depth-tools" aria-label="Depth tools">
        <button type="button" data-mode="edit"><svg class="rg-depth-tool-art" viewBox="0 0 80 44" aria-hidden="true"><rect x="25" y="9" width="30" height="26"/><path d="M40 4v36M35 9l5-5 5 5M35 35l5 5 5-5M15 22h50M20 17l-5 5 5 5M60 17l5 5-5 5"/><rect x="52" y="32" width="6" height="6"/></svg><span>Move &amp; Resize</span></button>
        <button type="button" data-mode="swap"><svg class="rg-depth-tool-art" viewBox="0 0 80 44" aria-hidden="true"><rect x="10" y="10" width="24" height="25"/><rect x="46" y="9" width="24" height="25"/><path d="M30 15h20m-4-4 4 4-4 4M50 29H30m4-4-4 4 4 4"/></svg><span>Swap &amp; Freehand</span></button>
      </div>
      <div class="rg-depth-views" aria-label="Depth viewing angle">
        <button type="button" data-angle="front"><svg class="rg-depth-preset-art" viewBox="0 0 80 44" aria-hidden="true"><rect x="15" y="7" width="50" height="30" rx="1"/><rect x="20" y="11" width="40" height="22" rx="1"/></svg>Front</button>
        <button type="button" data-angle="orbit"><svg class="rg-depth-preset-art" viewBox="0 0 80 44" aria-hidden="true"><path d="M7 9h29v26H7zM26 6h29v30H26zM45 3h28v33H45z"/></svg>3/4 Orbit</button>
      </div>
      <label class="rg-depth-spread">Layer separation <input data-view="separation" type="range" min="0" max="150" value="100"><output data-value="separation"></output></label>
      <button type="button" class="rg-depth-reopen" hidden>Depth settings</button>
      <div class="rg-depth-layer-bar" aria-label="Depth layers"></div>
    </div>
    <div class="rg-depth-diagram" aria-label="Spatial layers"></div>
    <div class="rg-depth-inspector">
      <header><strong>▱ Depth view</strong><span class="rg-depth-drag-hint">Drag to move</span><button type="button" data-close aria-label="Close Depth inspector">×</button></header>
      <label>Tool <select data-tool><option value="edit">Move and resize</option><option value="orbit" selected>Freehand Orbit</option><option value="z">Move in depth</option><option value="swap">Swap &amp; Freehand</option></select></label>
      <p class="rg-depth-status" aria-live="polite"></p>
      <label>Camera orbit <output data-value="orbit"></output><input data-view="orbit" type="range" min="-85" max="85" value="28"></label>
      <label>Camera pitch <output data-value="pitch"></output><input data-view="pitch" type="range" min="-48" max="48" value="-12"></label>
      <div class="rg-depth-options">
        <label>Layer names <input data-view="names" type="checkbox" role="switch" checked></label>
        <label>Z-axis values <input data-view="depth" type="checkbox" role="switch" checked></label>
        <label>Bounding planes <input data-view="planes" type="checkbox" role="switch" checked></label>
        <label>Camera position <input data-view="camera" type="checkbox" role="switch" checked></label>
        <label>Motion paths <input data-view="paths" type="checkbox" role="switch" checked></label>
      </div>
      <button type="button" data-reset>↶ Reset viewing angle</button>
      <form>
        <label>Layer <select name="layer"></select></label>
        <div class="rg-depth-position">
          <label>Offset X <input name="x" type="number" step="any" required></label>
          <label>Offset Y <input name="y" type="number" step="any" required></label>
          <label>Z-depth plane <input name="z" type="number" step="any" required></label>
          <label data-rotation>Rotation ° <input name="rotation" type="number" step="any"></label>
        </div>
        <label>Z-depth plane <input name="depthSlider" type="range" min="-100" max="100" step="any"></label>
        <div class="rg-depth-position" aria-label="Depth plane presets">
          <button type="button" data-plane="-1">Back</button>
          <button type="button" data-plane="0">Mid</button>
          <button type="button" data-plane=".5">Hero</button>
          <button type="button" data-plane="1">Fore</button>
        </div>
        <div class="rg-depth-position">
          <label data-scale>Scale % <input name="layerScale" type="number" min="10" max="800" step="any"></label>
          <label data-gain>Parallax gain <input name="gain" type="number" min="0" max="3" step=".01"></label>
        </div>
        <div class="rg-depth-order" aria-label="Z-depth presets">
          <button type="button" data-order="back" title="Move selected layer behind all other layers"><svg viewBox="0 0 64 40" aria-hidden="true"><rect x="6" y="10" width="28" height="20"/><rect x="20" y="6" width="28" height="20"/><rect x="32" y="2" width="26" height="20"/></svg>Send to back</button>
          <button type="button" data-order="front" title="Move selected layer in front of all other layers"><svg viewBox="0 0 64 40" aria-hidden="true"><rect x="32" y="2" width="26" height="20"/><rect x="20" y="6" width="28" height="20"/><rect x="6" y="10" width="28" height="20"/></svg>Bring to front</button>
        </div>
        <button type="button" data-stack>Match Z of…</button>
        <select data-stack-target aria-label="Layer to match depth with" hidden></select>
        <button type="submit">Apply position</button>
      </form>
    </div>`;
  stage.append(panel);
  // Keep the visualization and the controls in the same component, while
  // positioning the controls outside the preview frame.
  const toolbar = panel.querySelector('.rg-depth-toolbar');
  const side = panel.querySelector('.rg-depth-inspector');
  side.insertBefore(toolbar, side.querySelector('label'));
  panel.append(toolbar.querySelector('.rg-depth-reopen'));
  const menu = document.createElement('div');
  menu.className = 'rg-3d-tools-menu';
  const menuButton = document.createElement('button');
  menuButton.type = 'button';
  menuButton.className = 'rg-3d-tools-trigger';
  menuButton.setAttribute('aria-label', '3D tools');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.innerHTML = '<span aria-hidden="true">☷</span> <svg class="rg-tools-chevron" aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4 6 4 4 4-4"/></svg>';
  const menuList = document.createElement('div');
  menuList.className = 'rg-3d-tools-list';
  menuList.hidden = true;
  button.before(menu);
  menu.append(menuButton, menuList);
  menuList.append(button);
  button.innerHTML = '<span aria-hidden="true">▱</span> Depth';
  const menuEntries = [ ['Layers', 'layers'], ['Transform', 'transform'], ['Replace', 'replace'], ['Camera', 'camera'] ];
  menuEntries.forEach(([label, destination]) => {
    const entry = document.createElement('button');
    entry.type = 'button'; entry.textContent = label;
    entry.addEventListener('click', () => {
      menuList.hidden = true; menuButton.setAttribute('aria-expanded', 'false');
      if (panel.hidden && !button.hidden) button.click();
      if (panel.hidden) return;
      setInspector(true);
      showTab(destination === 'replace' ? 'layers' : destination);
      const target = destination === 'layers' ? layerBar : destination === 'camera' ? controls.orbit : destination === 'transform' ? form : null;
      if (destination === 'replace') {
        const current = scene.layers.find(layer => layer.id === selected);
        const asset = current?.image instanceof HTMLImageElement ? current.image : null;
        const field = asset?.closest('[data-object-type]')?.querySelector('input[type="file"]');
        if (field) field.click();
        else status.textContent = 'Replace this layer from its asset field in Content.';
      }
      (target || status).scrollIntoView({ block: 'nearest' });
    });
    menuList.append(entry);
  });
  menuList.prepend(menuList.children[1]);
  const quick = document.createElement('details');
  quick.className = 'rg-depth-quick';
  quick.innerHTML = '<summary aria-label="Quick 3D tools">☷</summary><div class="rg-depth-wheel"></div>';
  for (const entry of menuList.children) {
    const shortcut = document.createElement('button');
    shortcut.type = 'button';
    shortcut.textContent = entry.textContent.trim().replace(/^▱ /, '');
    shortcut.addEventListener('click', () => {
      quick.open = false;
      entry.click();
    });
    quick.lastElementChild.append(shortcut);
  }
  panel.append(quick);
  menuButton.addEventListener('click', () => {
    menuList.hidden = !menuList.hidden;
    menuButton.setAttribute('aria-expanded', String(!menuList.hidden));
    positionInspector();
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.contains(event.target)) { menuList.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); }
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { menuList.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); menuButton.focus(); }
  });

  // Preview media can be muted without changing the source clip's settings.
  const audioControl = document.createElement('div');
  audioControl.className = 'rg-preview-volume';
  audioControl.innerHTML = '<button type="button" aria-label="Mute preview audio" aria-pressed="false" title="Mute preview audio"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5 6 9H3v6h3l5 4zM15 8a5 5 0 0 1 0 8"/></svg></button><input type="range" min="0" max="100" value="100" aria-label="Preview media volume">';
  document.getElementById('tpl-stage-record-slot')?.after(audioControl);
  const volumeButton = audioControl.querySelector('button');
  const volumeSlider = audioControl.querySelector('input');
  let previewVolume = 1;
  let previewMuted = false;
  function applyPreviewVolume(media) {
    media.volume = previewVolume;
    media.muted = previewMuted;
  }
  function updateVolume() {
    stage.querySelectorAll('video, audio').forEach(applyPreviewVolume);
    volumeButton.setAttribute('aria-pressed', String(previewMuted));
    volumeButton.setAttribute('aria-label', previewMuted ? 'Unmute preview audio' : 'Mute preview audio');
  }
  volumeButton.addEventListener('click', () => { previewMuted = !previewMuted; updateVolume(); });
  volumeSlider.addEventListener('input', () => {
    previewVolume = Number(volumeSlider.value) / 100;
    previewMuted = previewVolume === 0;
    updateVolume();
  });
  stage.addEventListener('play', event => {
    if (event.target instanceof HTMLMediaElement) applyPreviewVolume(event.target);
  }, true);

  const diagram = panel.querySelector('.rg-depth-diagram');
  const world = document.createElement('div');
  world.className = 'rg-depth-world';
  const floor = document.createElement('div');
  floor.className = 'rg-depth-floor';
  world.append(floor);
  diagram.append(world);
  const form = panel.querySelector('form');
  const layerSelect = form.elements.layer;
  const stack = form.querySelector('[data-stack-target]');
  const controls = Object.fromEntries(Array.from(panel.querySelectorAll('[data-view]'), input => [input.dataset.view, input]));
  const inspector = panel.querySelector('.rg-depth-inspector');
  inspector.hidden = true;

  let panelPosition = null;
  function positionInspector() {
    if (inspector.hidden) return;
    const host = document.fullscreenElement || document.body;
    if (inspector.parentElement !== host) host.append(inspector);
    const bounds = stage.getBoundingClientRect();
    const rail = modal.querySelector('.rg-template-rail, .rg-studio-rail');
    const leftEdge = Math.max(12, (rail?.getBoundingClientRect().right || 0) + 10, 64);
    const width = Math.min(380, innerWidth - leftEdge - 12);
    const top = Math.min(Math.max(10, bounds.top), Math.max(10, innerHeight - 220));
    const menuBottom = menuList.hidden ? 0 : menuList.getBoundingClientRect().bottom + 8;
    const panelTop = Math.max(top, Math.min(menuBottom, innerHeight - 100));
    inspector.style.width = width + 'px';
    const left = panelPosition ? Math.max(8, Math.min(panelPosition.left, innerWidth - width - 8)) : Math.max(leftEdge, Math.min(bounds.left - width - 12, innerWidth - width - 12));
    const y = panelPosition ? Math.max(8, Math.min(panelPosition.top, innerHeight - 100)) : panelTop;
    inspector.style.left = left + 'px';
    inspector.style.top = y + 'px';
    inspector.style.maxHeight = (innerHeight - y - 12) + 'px';
  }

  const header = inspector.querySelector('header');
  let panelDrag = null;
  try { if (localStorage.getItem('rg-depth-drag-seen')) inspector.querySelector('.rg-depth-drag-hint').hidden = true; } catch (_) {}
  header.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    const rect = inspector.getBoundingClientRect();
    panelDrag = { pointer: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top };
    header.setPointerCapture(event.pointerId);
    inspector.querySelector('.rg-depth-drag-hint').hidden = true;
    try { localStorage.setItem('rg-depth-drag-seen', '1'); } catch (_) {}
  });
  header.addEventListener('pointermove', event => {
    if (!panelDrag || panelDrag.pointer !== event.pointerId) return;
    panelPosition = { left: event.clientX - panelDrag.x, top: event.clientY - panelDrag.y };
    positionInspector();
  });
  header.addEventListener('lostpointercapture', () => { panelDrag = null; });
  window.addEventListener('resize', positionInspector);
  window.addEventListener('scroll', positionInspector, true);
  document.addEventListener('fullscreenchange', positionInspector);
  new ResizeObserver(positionInspector).observe(stage);
  const reopen = panel.querySelector('.rg-depth-reopen');
  const tool = panel.querySelector('[data-tool]');
  const layerBar = panel.querySelector('.rg-depth-layer-bar');
  let depthUnit = 1;
  const status = panel.querySelector('.rg-depth-status');
  const tabs = document.createElement('nav');
  tabs.className = 'rg-depth-tabs';
  tabs.setAttribute('aria-label', '3D inspector sections');
  const sections = {};
  for (const name of ['layers', 'depth', 'camera', 'transform']) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = name[0].toUpperCase() + name.slice(1);
    tab.dataset.section = name;
    tab.addEventListener('click', () => showTab(name));
    tabs.append(tab);
    const section = document.createElement('div');
    section.dataset.sectionContent = name;
    sections[name] = section;
  }
  inspector.querySelector('header').after(tabs);
  inspector.append(...Object.values(sections));
  sections.layers.append(layerBar);
  const layerActions = document.createElement('div');
  layerActions.className = 'rg-depth-layer-actions';
  layerActions.innerHTML = '<button type="button" data-add>+ Add layer</button><button type="button" data-replace>Replace layer</button>';
  sections.layers.append(layerActions);
  sections.depth.append(toolbar.querySelector('.rg-depth-spread'), toolbar.querySelector('.rg-depth-views'), inspector.querySelector('.rg-depth-options'));
  sections.camera.append(controls.orbit.closest('label'), controls.pitch.closest('label'), inspector.querySelector('[data-reset]'));
  sections.transform.append(toolbar.querySelector('.rg-depth-tools'), tool.closest('label'), status, form);
  toolbar.remove();
  function showTab(name) {
    if (!sections[name]) name = 'depth';
    for (const [key, section] of Object.entries(sections)) section.hidden = key !== name;
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.section === name));
  }
  showTab('depth');
  for (const select of [tool, layerSelect]) {
    const wrapper = document.createElement('div');
    wrapper.className = 'rg-depth-custom-select';
    const trigger = document.createElement('button');
    trigger.type = 'button'; trigger.setAttribute('aria-expanded', 'false');
    const list = document.createElement('div'); list.className = 'rg-depth-select-options'; list.hidden = true;
    select.after(wrapper); wrapper.append(trigger, list); select.classList.add('rg-depth-native-select');
    const toolArt = {
      orbit: '<ellipse cx="40" cy="22" rx="29" ry="10" transform="rotate(-20 40 22)"/><path d="M62 7l6 2-2 6M25 10h30v24H25z"/>',
      edit: '<rect x="25" y="9" width="30" height="26"/><path d="M40 4v36M15 22h50M20 17l-5 5 5 5M60 17l5 5-5 5"/>',
      z: '<rect x="18" y="10" width="27" height="24"/><rect x="35" y="6" width="27" height="24"/><path d="M20 37h40m-5-4 5 4-5 4"/>',
      swap: '<rect x="10" y="10" width="24" height="25"/><rect x="46" y="9" width="24" height="25"/><path d="M30 15h20m-4-4 4 4-4 4M50 29H30m4-4-4 4 4 4"/>'
    };
    function optionContent(target, option) {
      target.replaceChildren();
      if (select === tool && toolArt[option?.value]) {
        const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
        icon.setAttribute('viewBox','0 0 80 44');
        icon.setAttribute('aria-hidden','true');
        icon.classList.add('rg-depth-option-art');
        icon.innerHTML = toolArt[option.value];
        target.append(icon);
      }
      target.append(document.createTextNode(option?.textContent || 'Choose'));
    }
    function renderOptions() {
      optionContent(trigger, select.selectedOptions[0]);
      list.replaceChildren(...Array.from(select.options, option => {
        const item = document.createElement('button'); item.type = 'button'; optionContent(item, option);
        item.setAttribute('aria-pressed', String(option.value === select.value));
        item.onclick = () => { select.value = option.value; select.dispatchEvent(new Event('change', {bubbles:true})); list.hidden = true; trigger.setAttribute('aria-expanded','false'); renderOptions(); };
        return item;
      }));
    }
    trigger.onclick = () => { renderOptions(); list.hidden = !list.hidden; trigger.setAttribute('aria-expanded', String(!list.hidden)); };
    select.addEventListener('change', renderOptions);
    new MutationObserver(renderOptions).observe(select, {childList:true, subtree:true});
    document.addEventListener('pointerdown', event => { if (!wrapper.contains(event.target)) { list.hidden = true; trigger.setAttribute('aria-expanded','false'); } });
    renderOptions();
  }
  document.body.append(inspector);
  let scene, owner, selected, drag, swapSource;
  let scale = 1;
  const hiddenLayers = new Set();

  function setInspector(open, focus = false) {
    inspector.hidden = !open;
    if (open) positionInspector();
    reopen.hidden = open;
    panel.classList.toggle('is-inspector-closed', !open);
    if (focus) (open ? inspector.querySelector('[data-close]') : reopen).focus();
  }

  const parallaxPlates = {
    background: ['Background plate', 10],
    mountain: ['Mountain ridge', 20],
    subject: ['Foreground subject', 30],
    ledge: ['Foreground ledge', 40]
  };

  function parallaxElements(root) {
    return Array.from(root.querySelectorAll('[data-parallax-layer], .px-extra-layer')).flatMap(element => {
      const id = element.dataset.parallaxLayer;
      if (id && parallaxPlates[id]) return [{ id, element, meta: parallaxPlates[id] }];
      if (element.dataset.extraId) return [{ id: 'extra:' + element.dataset.extraId, element }];
      return [];
    });
  }

  window.applyParallaxDepthPositions = function (root, data) {
    const positions = data.depthPositions || {};
    if (!root) return;
    root.classList.toggle('has-depth-order', Object.values(positions).some(position => Number.isFinite(position.z)));
    const plates = parallaxElements(root).map(({ id, element, meta }) => {
      const position = positions[id];
      const extra = data.extraLayers?.find(layer => 'extra:' + layer.id === id);
      element.style.visibility = (data.depthHiddenLayers?.includes(id) || data.depthRemovedLayers?.includes(id)) ? 'hidden' : '';
      element.style.rotate = position?.rotation ? position.rotation + 'deg' : '';
      element.style.scale = position?.scale ?? '';
      element.style.translate = position ? `${position.x * root.clientWidth / 100}px ${position.y * root.clientHeight / 100}px` : '';
      return { element, depth: position?.z ?? meta?.[1] ?? (extra?.zIndex ?? 3)*10 };
    });
    if (!root.classList.contains('has-depth-order')) return;
    const layers = [
      ...plates,
      { element: root.querySelector('.layer-back'), depth: 25 },
      { element: root.querySelector('.layer-text-behind'), depth: 29 }
    ];
    layers.sort((a, b) => a.depth - b.depth).forEach(({ element }, index) => {
      if (element) element.style.zIndex = String(index + 1);
    });
  };

  adapters.parallax = function () {
    const root = document.querySelector('#tpl-modal-preview-stage .tpl-parallax');
    if (!root) return null;
    const data = window.tplGetContextualData('parallax') || {};
    const layers = parallaxElements(root).flatMap(({ id, element, meta }) => {
      if (data.depthRemovedLayers?.includes(id) || getComputedStyle(element).display === 'none') return [];
      const extra = data.extraLayers?.find(layer => 'extra:' + layer.id === id);
      let image = element instanceof HTMLImageElement ? element : element.querySelector('img, video');
      if (id === 'background') {
        const url = element.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
        if (url) { image = new Image(); image.src = url; }
      }
      return [{
        id, editScale: data.depthPositions?.[id]?.scale ?? 1, rotation: data.depthPositions?.[id]?.rotation ?? 0,
        visibleInVideo: !data.depthHiddenLayers?.includes(id), name: meta?.[0] || extra?.name || 'Image layer', image,
        x: data.depthPositions?.[id]?.x ?? 0, y: data.depthPositions?.[id]?.y ?? 0,
        z: data.depthPositions?.[id]?.z ?? meta?.[1] ?? (extra?.zIndex ?? 3)*10
      }];
    });
    return {
      key: 'parallax', layers, unit: 38, yDown: true, resize: true, rotate: true,
      hasEdits: !!(Object.keys(data.depthPositions || {}).length || data.depthHiddenLayers?.length || data.depthRemovedLayers?.length || data.depthOriginal),
      reset() {
        window.tplSetContextualData('parallax', {...data.depthOriginal, depthOriginal:null, depthPositions:{}, depthHiddenLayers:[], depthRemovedLayers:[]});
        const fresh = window.tplGetContextualData('parallax');
        window.applyParallaxDepthPositions(root, fresh);
        for (const {element, id, meta} of parallaxElements(root)) {
          element.style.zIndex = meta ? '' : String(fresh.extraLayers?.find(layer => 'extra:' + layer.id === id)?.zIndex ?? 3);
        }
      },
      setVisible(id, visible) {
        const ids = (data.depthHiddenLayers || []).filter(key => key !== id);
        if (!visible) ids.push(id);
        window.tplSetContextualData('parallax', {depthHiddenLayers:ids});
        window.applyParallaxDepthPositions(root, {...data, depthHiddenLayers:ids});
      },
      move(id, position) {
        const original = layers.find(layer => layer.id === id);
        const previous = data.depthPositions?.[id];
        const next = { ...previous, x: position.x, y: position.y, rotation: position.rotation ?? previous?.rotation, scale:(previous?.scale ?? 1)*(position.scale ?? 1) };
        if (position.z !== original.z || Number.isFinite(previous?.z)) next.z = position.z;
        const updated = { ...data.depthPositions, [id]: next };
        window.tplSetContextualData('parallax', { depthPositions: updated });
        window.applyParallaxDepthPositions(root, { ...data, depthPositions: updated });
      }
    };
  };

  function readScene() {
    const state = window.topCustomizerState;
    const id = state?.currentTpl?.id;
    if (!id) return null;
    const adapter = adapters[id] || (window.EditorialFlythrough?.fields[id] && adapters.flythrough) || adapters.chapter;
    const res = adapter?.(id, state.currentTime || 0);
    if (res && (res.layers?.length || res.reset)) return res;
    const stageEl = document.getElementById('tpl-modal-preview-stage');
    if (!stageEl) return null;
    const nodes = [...stageEl.querySelectorAll('[data-object-type], canvas, svg, img')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width >= 24 && r.height >= 24;
    }).slice(0, 6);
    const targets = nodes.length ? nodes : [stageEl];
    const data = window.tplGetContextualData ? (window.tplGetContextualData(id) || {}) : {};
    const saved = data.depthLayerTransforms || {};
    const layers = targets.map((el, idx) => {
      const lid = el.dataset?.layerId || el.id || ('stage-layer-' + idx);
      const tf = saved[lid] || {};
      return {
        id: lid,
        name: el.getAttribute?.('aria-label') || el.dataset?.objectType || (el.tagName === 'CANVAS' ? '3D Stage Canvas' : ('Layer ' + (idx + 1))),
        kind: el.tagName === 'CANVAS' ? 'stage' : 'media',
        image: el instanceof HTMLImageElement ? el : undefined,
        x: Number(tf.x ?? 0),
        y: Number(tf.y ?? 0),
        z: Number(tf.z ?? (idx === 0 ? 0 : idx * 12)),
        scale: Number(tf.scale ?? 1),
        editScale: 1
      };
    });
    return {
      key: id,
      yDown: true,
      hasEdits: Object.keys(saved).length > 0,
      layers,
      move: (lid, tf) => {
        const next = { ...(window.tplGetContextualData?.(id)?.depthLayerTransforms || {}), [lid]: { x: tf.x || 0, y: tf.y || 0, z: tf.z || 0, scale: tf.scale ?? 1 } };
        window.tplSetContextualData?.(id, { depthLayerTransforms: next });
        const target = targets.find((el, i) => (el.dataset?.layerId || el.id || ('stage-layer-' + i)) === lid);
        if (target && target !== stageEl) {
          target.style.transform = `translate3d(${(tf.x || 0).toFixed(1)}px, ${(tf.y || 0).toFixed(1)}px, ${(tf.z || 0).toFixed(1)}px) scale(${(tf.scale ?? 1).toFixed(3)})`;
        }
      },
      reset: () => {
        window.tplSetContextualData?.(id, { depthLayerTransforms: {} });
        targets.forEach((el) => { if (el !== stageEl) el.style.transform = ''; });
      }
    };
  }

  const cutoutBounds = new WeakMap();
  function visibleBounds(image) {
    if (!(image instanceof HTMLImageElement) || !image.naturalWidth || !image.naturalHeight) return null;
    if (cutoutBounds.has(image)) return cutoutBounds.get(image);
    const sample = document.createElement('canvas');
    sample.width = sample.height = 128;
    const ctx = sample.getContext('2d', {willReadFrequently:true});
    let bounds = null;
    try {
      ctx.drawImage(image,0,0,128,128);
      const pixels = ctx.getImageData(0,0,128,128).data;
      let left=128, top=128, right=-1, bottom=-1;
      for (let y=0; y<128; y++) for (let x=0; x<128; x++) {
        if (pixels[(y*128+x)*4+3] < 24) continue;
        left=Math.min(left,x); right=Math.max(right,x);
        top=Math.min(top,y); bottom=Math.max(bottom,y);
      }
      if (right >= left && bottom >= top && (right-left < 127 || bottom-top < 127)) {
        bounds = [left/128,top/128,(right+1)/128,(bottom+1)/128];
      }
    } catch {
      // Remote media can restrict pixel access.
    }
    cutoutBounds.set(image,bounds);
    return bounds;
  }

  function draw() {
    if (!scene) return;
    const angle = Number(controls.orbit.value) * Math.PI / 180;
    const separation = Number(controls.separation.value) / 100;
    const pitch = Number(controls.pitch.value) * Math.PI / 180;
    const layers = scene.layers.map(layer => {
      if (layer.id !== selected) return layer;
      const draft = { ...layer };
      for (const axis of ['x', 'y', 'z']) {
        const value = form.elements[axis].valueAsNumber;
        if (Number.isFinite(value)) draft[axis] = value;
      }
      if (scene.rotate) draft.rotation = form.elements.rotation.valueAsNumber || 0;
      draft.width = (layer.width ?? 28*(layer.editScale ?? 1))*scale;
      draft.height = (layer.height ?? 44*(layer.editScale ?? 1))*scale;
      return draft;
    });
    form.elements.depthSlider.value = form.elements.z.value;
    const unit = scene.unit || 100;
    const depths = scene.layers.map(layer => layer.z);
    if (!depths.length) depths.push(0);
    const zCenter = (Math.min(...depths) + Math.max(...depths)) / 2;
    const pixels = Math.min(diagram.clientWidth, diagram.clientHeight * 1.5) * .24 / unit;
    // Fit the inspection spread to the viewport. Compressed Z values in
    // templates still need enough screen space to reveal the individual planes.
    const zRange = Math.max(...depths) - Math.min(...depths);
    const span = Math.min(diagram.clientWidth*.86, diagram.clientHeight*1.65, 480);
    depthUnit = zRange > 0 ? span/zRange : pixels;
    const focal = 750;
    const centerX = diagram.clientWidth / 2, centerY = diagram.clientHeight / 2;
    world.style.transform = `rotateX(${controls.pitch.value}deg) rotateY(${controls.orbit.value}deg)`;
    controls.camera.disabled = !scene.camera;
    controls.paths.disabled = !layers.some(layer => layer.path?.length > 1);
    inspector.querySelector('[data-value="orbit"]').textContent = controls.orbit.value + '°';
    inspector.querySelector('[data-value="separation"]').textContent = controls.separation.value + '%';
    inspector.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === tool.value)));
    inspector.querySelector('[data-value="pitch"]').textContent = controls.pitch.value + '°';
    inspector.querySelectorAll('[data-angle]').forEach(preset => {
      const isFront = Number(controls.orbit.value) === 0 && Number(controls.pitch.value) === 0;
      const isOrbit = Number(controls.orbit.value) === 28 && Number(controls.pitch.value) === -12;
      preset.setAttribute('aria-pressed', String(preset.dataset.angle === 'front' ? isFront : isOrbit));
    });
    diagram.querySelectorAll('.rg-depth-path, .rg-depth-camera').forEach(node => node.remove());
    const remaining = new Map([...world.querySelectorAll('[data-layer-id]')].map(plane => [plane.dataset.layerId, plane]));
    const coordinates = (x, y, z) => [x*pixels, y*pixels*(scene.yDown ? 1 : -1), (z-zCenter)*depthUnit*separation];
    const project = (...point) => {
      const [wx, wy, wz] = coordinates(...point);
      const x = wx*Math.cos(angle) + wz*Math.sin(angle);
      const z = -wx*Math.sin(angle) + wz*Math.cos(angle);
      const y = wy*Math.cos(pitch) - z*Math.sin(pitch);
      const depth = wy*Math.sin(pitch) + z*Math.cos(pitch);
      const perspective = focal / Math.max(1, focal-depth);
      return [(centerX+x*perspective)/diagram.clientWidth*100, (centerY+y*perspective)/diagram.clientHeight*100];
    };

    const sorted = layers.filter(layer => !hiddenLayers.has(layer.id) && layer.visibleInVideo !== false).sort((a, b) => a.z - b.z);
    sorted.forEach(layer => {
      const [x, y, z] = coordinates(layer.x, layer.y, layer.z);
      const existing = remaining.get(layer.id);
      remaining.delete(layer.id);
      const plane = existing || document.createElement('button');
      plane.type = 'button';
      plane.className = 'rg-depth-plane';
      plane.classList.toggle('has-outline', controls.planes.checked);
      plane.classList.toggle('is-selected', layer.id === selected);
      plane.classList.toggle('is-swap-source', layer.id === swapSource);
      plane.setAttribute('aria-pressed', String(layer.id === selected));
      plane.setAttribute('aria-label', layer.name);
      plane.style.transform = `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%) rotate(${layer.rotation || 0}deg)`;
      const width = layer.width ?? 28*(layer.editScale ?? 1);
      const height = layer.height ?? 44*(layer.editScale ?? 1);
      // Keep a fixed scene scale so resizing changes the actual displayed bounds.
      const framing = .64;
      plane.style.width = width*framing + '%';
      plane.style.height = height*framing + '%';
      const asset = layer.image instanceof HTMLImageElement ? layer.image.currentSrc || layer.image.src : layer.image;
      if (plane.depthAsset !== asset) {
        plane.querySelector('img, canvas')?.remove();
        plane.depthAsset = asset;
      }
      if (!plane.querySelector('img, canvas') && layer.image instanceof HTMLImageElement) {
        const image = new Image();
        image.alt = '';
        const url = layer.image.currentSrc || layer.image.getAttribute('src');
        if (url) image.src = url;
        plane.append(image);
      } else if (!plane.querySelector('img, canvas') && layer.image instanceof HTMLCanvasElement) {
        const image = document.createElement('canvas');
        image.width = layer.image.width;
        image.height = layer.image.height;
        image.getContext('2d').drawImage(layer.image, 0, 0);
        plane.append(image);
      }
      if (asset instanceof HTMLVideoElement && !plane.querySelector('canvas')) {
        const preview = document.createElement('canvas');
        plane.append(preview);
        const frame = () => {
          if (!preview.isConnected) return;
          if (!panel.hidden && asset.readyState >= 2 && asset.videoWidth && asset.videoHeight) {
            const ratio = Math.min(1, 1920 / Math.max(asset.videoWidth, asset.videoHeight));
            const width = Math.max(1, Math.round(asset.videoWidth * ratio));
            const height = Math.max(1, Math.round(asset.videoHeight * ratio));
            if (preview.width !== width) preview.width = width;
            if (preview.height !== height) preview.height = height;
            const context = preview.getContext('2d');
            context.imageSmoothingQuality = 'high';
            context.clearRect(0, 0, width, height);
            context.drawImage(asset, 0, 0, width, height);
          }
          asset.requestVideoFrameCallback?.(frame);
        };
        queueMicrotask(frame);
      }
      const label = plane.querySelector('.rg-depth-label') || document.createElement('span');
      label.className = 'rg-depth-label';
      label.textContent = [controls.names.checked ? layer.name : '', controls.depth.checked ? 'Z ' + Number(layer.z.toFixed(2)) : ''].filter(Boolean).join(' · ');
      if (label.textContent) plane.append(label);
      else label.remove();
      plane.querySelector('.rg-depth-resize')?.remove();
      plane.querySelector('.rg-depth-anchor')?.remove();
      if (layer.id === selected) {
        const anchor = document.createElement('span');
        anchor.className = 'rg-depth-anchor';
        anchor.setAttribute('aria-hidden', 'true');
        plane.append(anchor);
      }
      plane.querySelector('.rg-depth-object-box')?.remove();
      if (scene.resize && tool.value === 'edit' && layer.id === selected) {
        const bounds = visibleBounds(layer.image);
        const box = document.createElement('div');
        box.className = 'rg-depth-object-box';
        if (bounds) {
          // The preview uses object-fit: contain inside the projected plane.
          const ratio = layer.image.naturalWidth/layer.image.naturalHeight;
          const planeRatio = width*diagram.clientWidth/(height*diagram.clientHeight);
          const fitX = Math.min(1,ratio/planeRatio);
          const fitY = Math.min(1,planeRatio/ratio);
          const [left,top,right,bottom] = bounds;
          Object.assign(box.style,{
            left:((1-fitX)/2+left*fitX)*100+'%',
            top:((1-fitY)/2+top*fitY)*100+'%',
            width:(right-left)*fitX*100+'%',
            height:(bottom-top)*fitY*100+'%'
          });
        }
        for (const [x,y] of [[0,0],[1,0],[0,1],[1,1]]) {
          const handle = document.createElement('div');
          handle.className = 'rg-depth-resize';
          handle.style.left = x*100+'%';
          handle.style.top = y*100+'%';
          handle.title = 'Resize object';
          box.append(handle);
        }
        plane.append(box);
      }
      plane.dataset.layerId = layer.id;
      if (!existing) plane.addEventListener('click', event => {
        if (event.detail !== 0) return;
        if (tool.value === 'swap') return swapLayer(layer.id);
        select(layer.id);
        if (!inspector.hidden) form.elements.x.focus();
      });
      if (!existing) world.append(plane);

      if (controls.paths.checked) {
        const points = layer.path?.map(point => project(...point));
        points?.slice(1).forEach(([px, py], index) => {
          const [sx, sy] = points[index];
          const line = document.createElement('i');
          line.className = 'rg-depth-path';
          line.style.cssText = `left:${sx}%;top:${sy}%;width:${Math.hypot((px-sx)*diagram.clientWidth,(py-sy)*diagram.clientHeight)/100}px;transform:rotate(${Math.atan2((py-sy)*diagram.clientHeight,(px-sx)*diagram.clientWidth)}rad)`;
          diagram.append(line);
        });
      }
    });

    remaining.forEach(plane => plane.remove());

    if (controls.camera.checked && scene.camera) {
      const [x, y] = project(...scene.camera);
      const camera = document.createElement('span');
      camera.className = 'rg-depth-camera';
      camera.textContent = 'Camera';
      camera.style.left = Math.max(8, Math.min(92, x)) + '%';
      camera.style.top = Math.max(8, Math.min(92, y)) + '%';
      diagram.append(camera);
    }
  }

  function select(id) {
    const layer = scene.layers.find(item => item.id === id);
    if (!layer) return;
    selected = id;
    scale = 1;
    form.querySelector('[data-scale]').hidden = !scene.resize;
    form.querySelector('[data-gain]').hidden = !scene.parallaxGain;
    form.elements.layerScale.value = (layer.editScale ?? 1)*100;
    form.elements.gain.value = layer.parallaxGain ?? 1;
    const depthLimit = Math.max(100, ...scene.layers.map(item => Math.abs(item.z)));
    form.elements.depthSlider.min = -depthLimit;
    form.elements.depthSlider.max = depthLimit;
    for (const row of layerBar.children) {
      const button = row.querySelector('[data-layer]');
      const item = scene.layers.find(layer => layer.id === button.dataset.layer);
      button.setAttribute('aria-pressed', String(item.id === id));
      row.querySelector('small').textContent = 'Z ' + Number(item.z.toFixed(2));
    }
    form.querySelector('[data-rotation]').hidden = !scene.rotate;
    form.elements.rotation.value = layer.rotation ?? 0;
    layerSelect.value = id;
    layerSelect.nextElementSibling?.querySelector('button')?.replaceChildren(document.createTextNode(layerSelect.selectedOptions[0]?.textContent || 'Choose'));
    for (const axis of ['x', 'y', 'z']) form.elements[axis].value = Number(layer[axis].toFixed(3));
    form.querySelector('[data-stack]').disabled = scene.layers.length < 2;
    stack.replaceChildren(new Option('Choose layer', ''), ...scene.layers.filter(item => item.id !== id).map(item => new Option(item.name, item.id)));
    stack.hidden = true;
    draw();
  }

  function close(restoreFocus = false) {
    panel.hidden = true;
    inspector.hidden = true;
    quick.open = false;
    menuList.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    modal.classList.remove('rg-depth-active');
    button.setAttribute('aria-pressed', 'false');
    if (restoreFocus && !menu.hidden) menuButton.focus();
  }

  function sync() {
    const current = readScene();
    button.hidden = !current || (!current.layers.length && !current.reset);
    resetScene.hidden = !current?.hasEdits || !current.reset || !!window.topCustomizerState?.is3DMode;
    if (!window.topCustomizerState?.is3DMode && (!panel.hidden || !menuList.hidden)) close();
    form.hidden = !current?.layers.length;
    menu.hidden = button.hidden || !window.topCustomizerState?.is3DMode;
    if (!panel.hidden && (button.hidden || owner !== current?.key || modal.hidden || modal.style.display === 'none')) close();
  }

  resetScene.addEventListener('click', () => {
    const current = readScene();
    if (!current?.reset) return;
    current.reset();
    if (!panel.hidden) refreshLayers();
    sync();
  });

  const isVideo = url => /^data:video\//i.test(url) || /\.(mp4|webm|mov)(?:[?#]|$)/i.test(url);
  async function askImage(allowVideo = true) {
    const url = window.prompt('Paste a media URL, or leave empty to choose a file:');
    if (url === null) return null;
    if (url.trim()) {
      try {
        const parsed = new URL(url.trim(), location.href);
        if (!['http:', 'https:'].includes(parsed.protocol) || (!allowVideo && isVideo(parsed.href))) return null;
        return parsed.href;
      } catch (_) { return null; }
    }
    return new Promise(resolve => {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = allowVideo ? 'image/*,video/mp4,video/webm' : 'image/*';
      input.oncancel = () => resolve(null);
      input.onchange = () => {
        if (!input.files.length) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(input.files[0]);
      };
      input.click();
    });
  }
  function refreshLayers() {
    close(); button.click(); showTab('layers');
  }
  layerActions.querySelector('[data-add]').addEventListener('click', async () => {
    if (!['background-handoff', 'color-impact', 'parallax'].includes(owner)) return;
    const targetOwner = owner;
    const url = await askImage();
    if (!url || owner !== targetOwner) return;
    if (owner === 'parallax') {
      const data = window.tplGetContextualData('parallax') || {};
      window.tplSetContextualData('parallax', {depthOriginal:{extraLayers:data.extraLayers || [], ...data.depthOriginal}, extraLayers:[...(data.extraLayers || []), {id:'depth-' + Date.now(), name:'Media layer', src:url, zIndex:4, scale:1, x:0, y:0}]});
      refreshLayers();
      return;
    }
    const draft = window.tplGetContextualData(owner)?.motionEffect || {};
    const extra = [...(draft.handoffExtraLayers || []), {id:'extra-' + Date.now(), name:isVideo(url) ? 'Video layer' : 'Image layer', url, z:Math.max(0, ...scene.layers.map(layer => layer.z)) + 20}];
    readScene()?.updateLayers({handoffExtraLayers:extra});
    refreshLayers();
  });
  layerActions.querySelector('[data-replace]').addEventListener('click', async () => {
    if (!selected || !['background-handoff', 'color-impact', 'parallax'].includes(owner)) return;
    const targetOwner = owner, id = selected;
    const url = await askImage(owner !== 'parallax' || id.startsWith('extra:'));
    if (!url || owner !== targetOwner) return;
    if (owner === 'parallax') {
      const data = window.tplGetContextualData('parallax') || {};
      const fields = {background:'mountainsImg', mountain:'ridgeImg', subject:'figureImg', ledge:'ledgeImg'};
      const field = fields[id];
      if (field) window.tplSetContextualData('parallax', {depthOriginal:{[field]:data[field] ?? '', ...data.depthOriginal}, [field]:url});
      else if (id.startsWith('extra:')) window.tplSetContextualData('parallax', {depthOriginal:{extraLayers:data.extraLayers || [], ...data.depthOriginal}, extraLayers:(data.extraLayers || []).map(layer => 'extra:' + layer.id === id ? {...layer, src:url} : layer)});
      refreshLayers();
      return;
    }
    const draft = window.tplGetContextualData(owner)?.motionEffect || {};
    const key = owner === 'color-impact' && !id.startsWith('extra-') ? id : {opening:'firstBackground', revealed:'nextBackground', foreground:'handoffSubject'}[id];
    const patch = key ? {[key]:url} : {handoffExtraLayers:(draft.handoffExtraLayers || []).map(layer => layer.id === id ? {...layer, url} : layer)};
    if (key) patch.depthOriginal = {[key]:draft[key] ?? '', ...draft.depthOriginal};
    readScene()?.updateLayers(patch);
    refreshLayers();
  });
  button.addEventListener('click', () => {
    menuList.hidden = true; menuButton.setAttribute('aria-expanded', 'false');
    if (!panel.hidden) return close();
    scene = readScene();
    if (!window.topCustomizerState?.is3DMode || !scene || (!scene.layers.length && !scene.reset)) return;
    if (owner !== scene.key) {
      selected = null;
      hiddenLayers.clear();
    }
    owner = scene.key;
    layerActions.querySelectorAll('button').forEach(action => { action.disabled = !['background-handoff', 'color-impact', 'parallax'].includes(owner); });
    layerSelect.replaceChildren(...scene.layers.map(layer => new Option(layer.name, layer.id)));
    layerBar.replaceChildren(...scene.layers.map(layer => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.dataset.layer = layer.id;
      const row = document.createElement('div');
      row.className = 'rg-depth-layer';
      const info = document.createElement('span');
      info.textContent = layer.name;
      info.append(document.createElement('small'));
      if (layer.image instanceof HTMLImageElement && (layer.image.currentSrc || layer.image.getAttribute('src'))) {
        const thumb = new Image();
        thumb.alt = '';
        thumb.src = layer.image.currentSrc || layer.image.src;
        chip.append(thumb);
      }
      chip.append(info);
      const visibility = document.createElement('button');
      visibility.type = 'button';
      const updateVisibility = () => {
        const visible = scene.setVisible ? layer.visibleInVideo !== false : !hiddenLayers.has(layer.id);
        visibility.textContent = visible ? '◉' : '○';
        visibility.setAttribute('aria-pressed', String(visible));
        visibility.setAttribute('aria-label', 'Show ' + layer.name + (scene.setVisible ? ' in video' : ' in Depth View'));
      };
      visibility.addEventListener('click', () => {
        if (scene.setVisible) {
          scene.setVisible(layer.id, layer.visibleInVideo === false);
          refreshLayers();
          return;
        }
        if (!hiddenLayers.delete(layer.id)) hiddenLayers.add(layer.id);
        updateVisibility();
        draw();
      });
      updateVisibility();
      row.append(chip, visibility);
      if (owner === 'background-handoff' || owner === 'color-impact' || owner === 'parallax') {
        const remove = document.createElement('button');
        remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', 'Remove ' + layer.name);
        remove.addEventListener('click', () => {
          if (owner === 'parallax') {
            const data = window.tplGetContextualData('parallax') || {};
            if (!layer.id.startsWith('extra:')) {
              const depthRemovedLayers = [...(data.depthRemovedLayers || []), layer.id];
              window.tplSetContextualData('parallax', {depthRemovedLayers});
              window.applyParallaxDepthPositions(stage.querySelector('.tpl-parallax'), {...data, depthRemovedLayers});
              refreshLayers();
              return;
            }
            window.tplSetContextualData('parallax', {depthOriginal:{extraLayers:data.extraLayers || [], ...data.depthOriginal}, extraLayers:(data.extraLayers || []).filter(item => 'extra:' + item.id !== layer.id)});
            refreshLayers();
            return;
          }
          const draft = window.tplGetContextualData(owner)?.motionEffect || {};
          const extra = draft.handoffExtraLayers || [];
          const patch = layer.id.startsWith('extra-') ? {handoffExtraLayers:extra.filter(item => item.id !== layer.id)} : {handoffRemovedLayers:[...new Set([...(draft.handoffRemovedLayers || []),layer.id])]};
          readScene()?.updateLayers(patch);
          refreshLayers();
        });
        row.append(remove);
      }
      chip.addEventListener('click', () => tool.value === 'swap' ? swapLayer(layer.id) : select(layer.id));
      return row;
    }));
    layerActions.querySelector('[data-replace]').disabled ||= !scene.layers.length;
    if (!scene.layers.length) layerBar.textContent = 'No layers';
    panel.hidden = false;
    modal.classList.add('rg-depth-active');
    button.setAttribute('aria-pressed', 'true');
    selected = scene.layers.find(layer => layer.id === selected)?.id || scene.layers[0]?.id;
    if (selected) select(selected);
    else draw();
    sync();
    setInspector(true);
    showTab('depth');
  });
  inspector.querySelector('[data-close]').addEventListener('click', event => {
    event.stopPropagation();
    setInspector(false, true);
  });
  reopen.addEventListener('click', () => setInspector(true, true));
  function updateTool() {
    swapSource = null;
    const hints = {
      swap: 'Select two layers to swap their Z positions.',
      z: 'Drag a layer horizontally at an angle, then apply its position.',
      orbit: 'Drag to orbit the layer stack.'
    };
    status.textContent = hints[tool.value] || '';
    draw();
  }
  tool.addEventListener('change', updateTool);
  inspector.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
    tool.value = button.dataset.mode;
    updateTool();
  }));
  function swapLayer(id) {
    if (!swapSource || swapSource === id) {
      swapSource = id;
      select(id);
      status.textContent = 'Select the second layer.';
      return;
    }
    const current = readScene();
    const first = current?.layers.find(layer => layer.id === swapSource);
    const second = current?.layers.find(layer => layer.id === id);
    if (!first || !second || current.key !== owner) return updateTool();
    if (current.swapDepth) current.swapDepth(first, second);
    else {
      const firstDepth = first.z;
      current.move(first.id, {...first, z:second.z});
      const updated = readScene();
      const target = updated?.layers.find(layer => layer.id === second.id);
      if (updated?.key === owner && target) updated.move(second.id, {...target, z:firstDepth});
    }
    scene = readScene();
    swapSource = null;
    status.textContent = 'Layer depths swapped.';
    if (scene?.key === owner) select(id);
  }
  inspector.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (!inspector.hidden) setInspector(false, true);
    }
  });
  layerSelect.addEventListener('change', () => select(layerSelect.value));
  Object.values(controls).forEach(input => input.addEventListener('input', draw));
  inspector.querySelector('[data-reset]').addEventListener('click', () => {
    controls.orbit.value = 28;
    controls.pitch.value = -12;
    controls.separation.value = 100;
    draw();
  });
  inspector.querySelectorAll('[data-angle]').forEach(button => button.addEventListener('click', () => {
    const front = button.dataset.angle === 'front';
    controls.orbit.value = front ? 0 : 28;
    controls.pitch.value = front ? 0 : -12;
    draw();
  }));
  form.querySelectorAll('[data-order]').forEach(button => button.addEventListener('click', () => {
    const depths = scene.layers.filter(layer => layer.id !== selected).map(layer => layer.z);
    if (!depths.length) return;
    const step = (scene.unit || 100)*.1;
    form.elements.z.value = button.dataset.order === 'front'
      ? Math.max(...depths) + step : Math.min(...depths) - step;
    draw();
  }));
  form.querySelector('[data-stack]').addEventListener('click', () => {
    stack.hidden = !stack.hidden;
    if (!stack.hidden) stack.focus();
  });
  stack.addEventListener('change', () => {
    const layer = scene.layers.find(item => item.id === stack.value);
    if (layer) { form.elements.z.value = layer.z; draw(); }
  });
  form.addEventListener('input', event => {
    if (event.target === form.elements.depthSlider) form.elements.z.value = event.target.value;
    if (event.target === form.elements.layerScale && Number.isFinite(event.target.valueAsNumber)) {
      const layer = scene.layers.find(item => item.id === selected);
      scale = event.target.valueAsNumber / (100*(layer?.editScale ?? 1));
    }
    draw();
  });
  form.querySelectorAll('[data-plane]').forEach(preset => preset.addEventListener('click', () => {
    form.elements.z.value = Number(preset.dataset.plane)*Number(form.elements.depthSlider.max);
    form.requestSubmit();
  }));
  diagram.addEventListener('pointerdown', event => {
    const plane = event.target.closest('[data-layer-id]');
    if (event.button !== 0) return;
    event.preventDefault();
    const id = plane?.dataset.layerId;

    const operation = !id || tool.value === 'orbit' ? 'orbit'
      : event.target.closest('.rg-depth-resize') ? 'resize' : tool.value;
    const bounds = plane?.getBoundingClientRect();
    const resizeCenter = bounds && [bounds.left+bounds.width/2,bounds.top+bounds.height/2];
    if (id && id !== selected && operation !== 'orbit') select(id);
    const rect = diagram.getBoundingClientRect();
    const yaw = Number(controls.orbit.value)*Math.PI/180;
    const pitch = Number(controls.pitch.value)*Math.PI/180;
    const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
    const cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
    const pixelScale = Math.min(diagram.clientWidth,diagram.clientHeight*1.5)*.24/(scene.unit || 100);
    const depths = scene.layers.map(layer => layer.z);
    const centerZ = (Math.min(...depths) + Math.max(...depths))/2;
    const planeZ = (form.elements.z.valueAsNumber - centerZ)*depthUnit*Number(controls.separation.value)/100;
    // Intersect the pointer ray with the selected layer's plane in world coordinates.
    const toPlane = (clientX, clientY) => {
      const x = clientX-rect.left-rect.width/2, y = clientY-rect.top-rect.height/2;
      const inverse = (px, py, pz) => {
        const unpitchedY = py*cosPitch + pz*sinPitch;
        const unpitchedZ = -py*sinPitch + pz*cosPitch;
        return [px*cosYaw-unpitchedZ*sinYaw, unpitchedY, px*sinYaw+unpitchedZ*cosYaw];
      };
      const origin = inverse(0,0,750), target = inverse(x,y,0);
      const distance = (planeZ-origin[2])/(target[2]-origin[2]);
      return origin.slice(0,2).map((value,index) => (value+(target[index]-value)*distance)/pixelScale);
    };
    drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, operation, resizeCenter, scale, id, toPlane, anchor:toPlane(event.clientX,event.clientY),
      yaw: Number(controls.orbit.value), pitch: Number(controls.pitch.value),
      startX: form.elements.x.valueAsNumber, startY: form.elements.y.valueAsNumber,
      startZ: form.elements.z.valueAsNumber };
    diagram.setPointerCapture(event.pointerId);
  });
  diagram.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    const pixelX = event.clientX - drag.x;
    const pixelY = event.clientY - drag.y;
    if (drag.operation === 'swap' && Math.hypot(pixelX,pixelY) < 4) return;
    if (drag.operation === 'orbit' || drag.operation === 'swap') {
      drag.orbited = true;
      controls.orbit.value = drag.yaw + pixelX*.35;
      controls.pitch.value = drag.pitch - pixelY*.25;
      draw();
      return;
    }
    if (drag.operation === 'resize') {
      const [cx,cy] = drag.resizeCenter;
      const start = drag.toPlane(drag.x,drag.y);
      const center = drag.toPlane(cx,cy);
      const point = drag.toPlane(event.clientX,event.clientY);
      const initial = Math.hypot(start[0]-center[0],start[1]-center[1]);
      const distance = Math.hypot(point[0]-center[0],point[1]-center[1]);
      if (!Number.isFinite(distance) || initial < .001) return;
      const layer = scene.layers.find(item => item.id === selected);
      const baseScale = layer?.editScale ?? 1;
      const percent = Math.max(10, Math.min(800, drag.scale*distance/initial*baseScale*100));
      scale = percent/(baseScale*100);
      form.elements.layerScale.value = percent;
      draw();
      return;
    }
    const angle = Number(controls.orbit.value) * Math.PI / 180;
    if (drag.operation === 'z') {
      const spread = Number(controls.separation.value) / 100;
      const direction = Math.sin(angle);
      if (spread > .01 && Math.abs(direction) > .05) {
        form.elements.z.value = Number((drag.startZ + pixelX / (depthUnit * spread * direction)).toFixed(3));
        draw();
      }
      return;
    }
    const point = drag.toPlane(event.clientX,event.clientY);
    const dx = point[0]-drag.anchor[0];
    const dy = (point[1]-drag.anchor[1])*(scene.yDown ? 1 : -1);
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    form.elements.x.value = Number((drag.startX + dx).toFixed(3));
    form.elements.y.value = Number((drag.startY + dy).toFixed(3));
    draw();
  });
  diagram.addEventListener('pointerup', event => {
    if (drag?.pointer !== event.pointerId) return;
    if (drag.operation === 'swap' && !drag.orbited && drag.id) swapLayer(drag.id);
    else if (drag.operation === 'orbit' && !drag.orbited && drag.id) select(drag.id);
    else if (['edit', 'resize', 'z'].includes(drag.operation) && drag.id) form.requestSubmit();
  });
  diagram.addEventListener('lostpointercapture', () => { drag = null; });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const current = readScene();
    if (current?.key !== owner || !current.layers.some(layer => layer.id === selected)) return close(true);
    if (!form.reportValidity()) return;
    current.move(selected, {...Object.fromEntries(['x', 'y', 'z'].map(axis => [axis, form.elements[axis].valueAsNumber])), scale, parallaxGain: current.parallaxGain ? form.elements.gain.valueAsNumber : undefined, rotation: current.rotate ? form.elements.rotation.valueAsNumber || 0 : undefined});
    scene = readScene();
    sync();
    if (scene?.key === owner) select(selected);
    else close(true);
  });
  new ResizeObserver(() => { if (!panel.hidden) draw(); }).observe(diagram);
  new MutationObserver(sync).observe(modal, {attributes: true, attributeFilter: ['class', 'style', 'hidden']});
  document.querySelectorAll('[id$=mode-video], #btn-toggle-3d-interactive-mode').forEach(control => {
    control.addEventListener('click', () => queueMicrotask(sync));
  });
  const editToggle = document.getElementById('btn-toggle-3d-interactive-mode');
  if (editToggle) new MutationObserver(sync).observe(editToggle, {attributeFilter: ['aria-pressed']});
  const workspace = button.closest('.rg-studio-body');
  if (workspace && workspace !== modal) new MutationObserver(sync).observe(workspace, {attributeFilter: ['class']});
  new ResizeObserver(() => {
    const root = stage.querySelector('.tpl-parallax');
    if (root) window.applyParallaxDepthPositions(root, window.tplGetContextualData('parallax'));
  }).observe(stage);
  new MutationObserver(sync).observe(document.getElementById('tpl-modal-preview-stage'), {childList: true});
  window.refreshRegaarderDepthView = sync;
  sync();
})();

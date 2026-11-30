/*
 * iMessage / Chat Bubbles · Full-Screen & Normal Box Motion Engine
 * Native HTML/CSS + Canvas2D renderer with bubble styles, colors, and text animations.
 */
(function () {
  'use strict';

  const ID = 'imessage';
  const DURATION = 4.0;
  const STYLE_PRESETS = {
    imessage: { bgColor: '#f5f5f7', boxBg: '#ffffff', headerText: '#111827', sentBubbleColor: '#007aff', sentTextColor: '#ffffff', recvBubbleColor: '#e9e9eb', recvTextColor: '#111827' },
    whatsapp: { bgColor: '#efeae2', boxBg: '#efeae2', headerText: '#111b21', sentBubbleColor: '#d9fdd3', sentTextColor: '#111b21', recvBubbleColor: '#ffffff', recvTextColor: '#111b21' },
    discord:  { bgColor: '#1e1f22', boxBg: '#2b2d31', headerText: '#f2f3f5', sentBubbleColor: '#5865f2', sentTextColor: '#ffffff', recvBubbleColor: '#383a40', recvTextColor: '#dbdee1' },
    glass:    { bgColor: '#0f172a', boxBg: 'rgba(255,255,255,0.08)', headerText: '#f8fafc', sentBubbleColor: '#3b82f6', sentTextColor: '#ffffff', recvBubbleColor: '#1e293b', recvTextColor: '#f1f5f9' },
    minimal:  { bgColor: '#ffffff', boxBg: '#ffffff', headerText: '#0f172a', sentBubbleColor: '#111827', sentTextColor: '#ffffff', recvBubbleColor: '#f8fafc', recvTextColor: '#0f172a' }
  };

  const DEFAULTS = {
    type: 'imessage',
    contact: 'Insider Source',
    msg1: 'hey, are you up?',
    msg2: 'look at institutional inflow right now',
    msg3: 'already positioned before the announcement',
    msg4: 'send me the filing PDF',
    frameMode: 'fullscreen', // 'fullscreen' | 'box'
    bubbleStyle: 'imessage', // 'imessage' | 'whatsapp' | 'discord' | 'glass' | 'minimal'
    textAnimation: 'pop',    // 'pop' | 'typing' | 'typewriter' | 'fade'
    bgColor: '#f5f5f7',
    sentBubbleColor: '#007aff',
    sentTextColor: '#ffffff',
    recvBubbleColor: '#e9e9eb',
    recvTextColor: '#111827',
    fontSize: 16,
    boxWidth: 460,
    boxPadding: 22,
    boxRadius: 22,
    bubbleScale: 1,
    speed: 1
  };

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n)));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeColor = (v, fb) => /^#[\da-f]{6}$/i.test(String(v || '')) ? v : fb;
  const getConfig = data => Object.assign({}, DEFAULTS, data || {});

  function installStyle() {
    const old = document.getElementById('rg-imessage-style');
    if (old) old.remove();
    const style = document.createElement('style');
    style.id = 'rg-imessage-style';
    style.textContent = `
      .rg-im{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:var(--im-bg,#f5f5f7);font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;isolation:isolate;box-sizing:border-box}
      .rg-im__box{width:100%;height:100%;display:flex;flex-direction:column;justify-content:flex-start;gap:12px;padding:var(--im-pad,24px) clamp(20px,5%,48px);background:var(--im-box-bg,transparent);box-sizing:border-box;overflow:hidden;transform:scale(var(--im-bscale,1));transform-origin:center center}
      .rg-im.is-box .rg-im__box{width:min(92%,var(--im-box-w,460px));height:auto;max-height:88%;border-radius:var(--im-radius,22px);padding:var(--im-pad,22px);box-shadow:0 18px 50px rgba(0,0,0,.18),0 2px 10px rgba(0,0,0,.08);border:1px solid rgba(128,128,128,.16)}
      .rg-im__header{display:flex;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid rgba(128,128,128,.18);flex-shrink:0}
      .rg-im__avatar{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#3b82f6);color:#fff;font-weight:700;font-size:14px;display:grid;place-items:center;flex-shrink:0}
      .rg-im__contact{font-size:14px;font-weight:600;color:var(--im-header,#111827);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rg-im__list{display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center;min-width:0}
      .rg-im__row{display:flex;width:100%;transition:opacity .15s ease,transform .15s ease}
      .rg-im__row--them{justify-content:flex-start}
      .rg-im__row--me{justify-content:flex-end}
      .rg-im__bubble{max-width:78%;padding:10px 15px;border-radius:18px;font-size:var(--im-fs,16px);line-height:1.38;word-break:break-word;box-sizing:border-box}
      .rg-im__row--them .rg-im__bubble{background:var(--im-recv-bg,#e9e9eb);color:var(--im-recv-fg,#111827);border-bottom-left-radius:5px}
      .rg-im__row--me .rg-im__bubble{background:var(--im-sent-bg,#007aff);color:var(--im-sent-fg,#ffffff);border-bottom-right-radius:5px}
      .rg-im.style-whatsapp .rg-im__bubble{border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.08)}
      .rg-im.style-discord .rg-im__bubble{border-radius:10px}
      .rg-im.style-glass .rg-im__bubble{backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.18)}
      .rg-im.style-minimal .rg-im__row--them .rg-im__bubble{border:1.5px solid #cbd5e1}
      .rg-im__dots{display:inline-flex;gap:4px;align-items:center;height:1em}
      .rg-im__dots i{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.55;display:inline-block}
      .rg-im.is-editing .rg-im__bubble{cursor:pointer;outline:2px dashed rgba(155,107,255,.65);outline-offset:2px}
    `;
    document.head.appendChild(style);
  }

  function messagesFor(cfg) {
    return [
      { side: 'them', text: cfg.msg1 || '' },
      { side: 'me',   text: cfg.msg2 || '' },
      { side: 'them', text: cfg.msg3 || '' },
      { side: 'me',   text: cfg.msg4 || '' }
    ].filter(m => m.text.trim().length > 0);
  }

  function buildHtml(data) {
    const cfg = getConfig(data);
    const preset = STYLE_PRESETS[cfg.bubbleStyle] || STYLE_PRESETS.imessage;
    const contact = String(cfg.contact || DEFAULTS.contact);
    const msgs = messagesFor(cfg);
    const rowsHtml = msgs.map((m, idx) =>
      `<div class="rg-im__row rg-im__row--${m.side}" data-im-row="${idx}"><div class="rg-im__bubble" data-im-bubble="${idx}">${esc(m.text)}</div></div>`
    ).join('');
    return `<div class="rg-im ${cfg.frameMode === 'box' ? 'is-box' : ''} style-${esc(cfg.bubbleStyle)}" data-im-root style="--im-bg:${safeColor(cfg.bgColor, preset.bgColor)};--im-box-bg:${cfg.frameMode === 'box' ? preset.boxBg : 'transparent'};--im-header:${preset.headerText};--im-sent-bg:${safeColor(cfg.sentBubbleColor, preset.sentBubbleColor)};--im-sent-fg:${safeColor(cfg.sentTextColor, preset.sentTextColor)};--im-recv-bg:${safeColor(cfg.recvBubbleColor, preset.recvBubbleColor)};--im-recv-fg:${safeColor(cfg.recvTextColor, preset.recvTextColor)};--im-fs:${clamp(cfg.fontSize, 12, 32)}px;--im-box-w:${clamp(cfg.boxWidth, 320, 960)}px;--im-pad:${clamp(cfg.boxPadding, 10, 48)}px;--im-radius:${clamp(cfg.boxRadius, 0, 32)}px;--im-bscale:${clamp(cfg.bubbleScale, 0.6, 1.5)}">
      <div class="rg-im__box" data-im-box>
        <div class="rg-im__header">
          <div class="rg-im__avatar" data-im-avatar>${esc(contact.charAt(0).toUpperCase() || 'I')}</div>
          <span class="rg-im__contact" data-im-contact>${esc(contact)}</span>
        </div>
        <div class="rg-im__list" data-im-list>${rowsHtml}</div>
      </div>
    </div>`;
  }

  function step(stage, time, data) {
    if (!stage) return;
    const root = stage.querySelector('[data-im-root]');
    if (!root) return;
    const cfg = getConfig(data);
    const preset = STYLE_PRESETS[cfg.bubbleStyle] || STYLE_PRESETS.imessage;

    root.className = `rg-im ${cfg.frameMode === 'box' ? 'is-box' : ''} style-${cfg.bubbleStyle} ${root.classList.contains('is-editing') ? 'is-editing' : ''}`.trim();
    root.style.setProperty('--im-bg', safeColor(cfg.bgColor, preset.bgColor));
    root.style.setProperty('--im-box-bg', cfg.frameMode === 'box' ? preset.boxBg : 'transparent');
    root.style.setProperty('--im-header', preset.headerText);
    root.style.setProperty('--im-sent-bg', safeColor(cfg.sentBubbleColor, preset.sentBubbleColor));
    root.style.setProperty('--im-sent-fg', safeColor(cfg.sentTextColor, preset.sentTextColor));
    root.style.setProperty('--im-recv-bg', safeColor(cfg.recvBubbleColor, preset.recvBubbleColor));
    root.style.setProperty('--im-recv-fg', safeColor(cfg.recvTextColor, preset.recvTextColor));
    root.style.setProperty('--im-fs', `${clamp(cfg.fontSize, 12, 32)}px`);
    root.style.setProperty('--im-box-w', `${clamp(cfg.boxWidth, 320, 960)}px`);
    root.style.setProperty('--im-pad', `${clamp(cfg.boxPadding, 10, 48)}px`);
    root.style.setProperty('--im-radius', `${clamp(cfg.boxRadius, 0, 32)}px`);
    root.style.setProperty('--im-bscale', `${clamp(cfg.bubbleScale, 0.6, 1.5)}`);

    const msgs = messagesFor(cfg);
    const speed = clamp(cfg.speed, 0.25, 4);
    const dur = DURATION / speed;
    const tNorm = (Math.max(0, Number(time) || 0) % dur) / dur;
    const anim = cfg.textAnimation || 'pop';
    const stepSpan = 0.72 / Math.max(1, msgs.length);

    msgs.forEach((m, idx) => {
      const row = root.querySelector(`[data-im-row="${idx}"]`);
      const bub = root.querySelector(`[data-im-bubble="${idx}"]`);
      if (!row || !bub) return;
      const start = idx * stepSpan;
      const local = clamp((tNorm - start) / stepSpan, 0, 1);

      if (tNorm < start) {
        row.style.opacity = '0';
        row.style.transform = 'translateY(10px) scale(0.95)';
        return;
      }

      if (anim === 'typing' && local < 0.45) {
        row.style.opacity = '1';
        row.style.transform = 'translateY(0) scale(1)';
        bub.innerHTML = '<span class="rg-im__dots"><i></i><i></i><i></i></span>';
      } else if (anim === 'typewriter') {
        row.style.opacity = '1';
        row.style.transform = 'translateY(0) scale(1)';
        const chars = Math.max(1, Math.round(local * m.text.length));
        bub.textContent = m.text.slice(0, chars);
      } else if (anim === 'fade') {
        const p = clamp(local / 0.45, 0, 1);
        row.style.opacity = p.toFixed(3);
        row.style.transform = `translateY(${((1 - p) * 14).toFixed(1)}px)`;
        bub.textContent = m.text;
      } else {
        const p = clamp(local / 0.35, 0, 1);
        const s = 0.86 + 0.14 * p;
        row.style.opacity = p.toFixed(3);
        row.style.transform = `translateY(${((1 - p) * 10).toFixed(1)}px) scale(${s.toFixed(3)})`;
        bub.textContent = m.text;
      }
    });
  }

  function applyPatch(stage, patch) {
    const merged = Object.assign({}, getConfig(window.tplGetContextualData?.(ID)), patch);
    window.tplSetContextualData?.(ID, merged);
    if (window.topCustomizerState?.currentTpl?.id === ID) {
      window.topCustomizerState.duration = DURATION / clamp(merged.speed, 0.25, 4);
    }
    const root = stage && stage.querySelector('[data-im-root]');
    if (root && ('contact' in patch || 'msg1' in patch || 'msg2' in patch || 'msg3' in patch || 'msg4' in patch)) {
      mount(stage, merged);
    } else if (stage) {
      step(stage, Number(window.topCustomizerState?.currentTime || 0), merged);
    }
    return merged;
  }

  function wireDirectEditing(stage) {
    const root = stage && stage.querySelector('[data-im-root]');
    if (!root || root.dataset.imEditWired) return;
    root.dataset.imEditWired = '1';
    root.addEventListener('dblclick', (e) => {
      if (!root.classList.contains('is-editing')) return;
      const bub = e.target.closest('[data-im-bubble]');
      if (!bub) return;
      const idx = Number(bub.dataset.imBubble);
      const key = `msg${idx + 1}`;
      const cur = getConfig(window.tplGetContextualData?.(ID));
      const next = window.prompt(`Edit message ${idx + 1}:`, cur[key] || '');
      if (next !== null) {
        applyPatch(stage, { [key]: next });
        const inp = document.querySelector(`[data-im-field="${key}"]`);
        if (inp) inp.value = next;
      }
    });
  }

  function setEditMode(stage, enabled) {
    const root = stage && stage.querySelector('[data-im-root]');
    if (!root) return;
    root.classList.toggle('is-editing', !!enabled);
    const box = root.querySelector('[data-im-box]');
    if (enabled && box && window.RegaarderContextualToolbar?.show) {
      try {
        window.RegaarderContextualToolbar.show({
          targetEl: box,
          variant: 'text',
          objectName: 'Chat Bubbles',
          onAction: (action, payload) => {
            const cur = getConfig(window.tplGetContextualData?.(ID));
            if (action === 'color' && payload?.color) {
              applyPatch(stage, { sentBubbleColor: payload.color });
            } else if (action === 'style') {
              const keys = Object.keys(STYLE_PRESETS);
              const next = keys[(keys.indexOf(cur.bubbleStyle) + 1) % keys.length];
              const p = STYLE_PRESETS[next];
              applyPatch(stage, Object.assign({ bubbleStyle: next }, p));
            }
          }
        });
      } catch (_) {}
    } else if (!enabled) {
      try { window.RegaarderContextualToolbar?.hide?.(); } catch (_) {}
    }
  }

  function mount(stage, data) {
    if (!stage) return;
    installStyle();
    stage.innerHTML = buildHtml(data);
    wireDirectEditing(stage);
    step(stage, 0, data);
  }

  function inspector(container, data) {
    if (!container) return;
    const cfg = getConfig(data);
    const label = (n, c) => `<label class="rg-im-ctrl"><span>${n}</span>${c}</label>`;
    const field = (k, v, type='text', attrs='') => `<input data-im-field="${k}" type="${type}" value="${esc(v)}" ${attrs}>`;
    const range = (k, v, min, max, unit='', st='1') => `<div class="rg-im-range">${field(k,v,'range',`min="${min}" max="${max}" step="${st}"`)}<output data-im-val="${k}">${v}${unit}</output></div>`;

    container.innerHTML = `<style>
      #tpl-modal-dynamic-controls .rg-im-panel{display:grid;gap:11px;padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:linear-gradient(180deg,rgba(24,24,32,.92),rgba(16,16,23,.96));color:#eceaf2;font:12px Inter,Arial,sans-serif}
      #tpl-modal-dynamic-controls .rg-im-ctrl{display:grid;gap:5px;color:#c9c6d2;font-size:11px}
      #tpl-modal-dynamic-controls .rg-im-ctrl input:not([type=range]),#tpl-modal-dynamic-controls .rg-im-ctrl select{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;background:#0d0d13;border:1px solid #30303a;color:#f4f2f8;font:12px Inter,Arial,sans-serif}
      #tpl-modal-dynamic-controls .rg-im-colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      #tpl-modal-dynamic-controls .rg-im-colors input{height:34px;padding:2px!important}
      #tpl-modal-dynamic-controls .rg-im-range{display:flex;align-items:center;gap:8px}
      #tpl-modal-dynamic-controls .rg-im-range input{flex:1;accent-color:#9353f5}
    </style>
    <section class="rg-im-panel">
      ${label('Contact', field('contact', cfg.contact))}
      ${label('Message 1', field('msg1', cfg.msg1))}
      ${label('Message 2', field('msg2', cfg.msg2))}
      ${label('Message 3', field('msg3', cfg.msg3))}
      ${label('Message 4', field('msg4', cfg.msg4))}
      ${label('Frame Mode', `<select data-im-field="frameMode"><option value="fullscreen">Full Screen (Default)</option><option value="box">Normal Box</option></select>`)}
      ${label('Bubble Style', `<select data-im-field="bubbleStyle"><option value="imessage">iMessage Classic</option><option value="whatsapp">WhatsApp</option><option value="discord">Discord Dark</option><option value="glass">Frosted Glass</option><option value="minimal">Minimal Outline</option></select>`)}
      ${label('Text Animation', `<select data-im-field="textAnimation"><option value="pop">Pop & Slide</option><option value="typing">Typing Dots → Pop</option><option value="typewriter">Typewriter</option><option value="fade">Smooth Fade</option></select>`)}
      <div class="rg-im-colors">
        ${label('Background Color', field('bgColor', cfg.bgColor, 'color'))}
        ${label('Sent Bubble Color', field('sentBubbleColor', cfg.sentBubbleColor, 'color'))}
        ${label('Sent Text Color', field('sentTextColor', cfg.sentTextColor, 'color'))}
      </div>
      <div class="rg-im-colors">
        ${label('Received Bubble Color', field('recvBubbleColor', cfg.recvBubbleColor, 'color'))}
        ${label('Received Text Color', field('recvTextColor', cfg.recvTextColor, 'color'))}
      </div>
      ${label('Font Size', range('fontSize', cfg.fontSize, 12, 32, ' px'))}
      ${label('Box Width', range('boxWidth', cfg.boxWidth, 320, 960, ' px'))}
      ${label('Box Padding', range('boxPadding', cfg.boxPadding, 10, 48, ' px'))}
      ${label('Box Radius', range('boxRadius', cfg.boxRadius, 0, 32, ' px'))}
      ${label('Bubble Scale', range('bubbleScale', cfg.bubbleScale, 0.6, 1.5, 'x', '0.05'))}
      ${label('Speed', range('speed', cfg.speed, 0.25, 4, 'x', '0.25'))}
    </section>`;

    container.querySelectorAll('[data-im-field]').forEach(input => {
      const key = input.dataset.imField;
      if (input.tagName === 'SELECT') input.value = cfg[key] || DEFAULTS[key];
      const onUpdate = () => {
        let val = input.value;
        if (['fontSize','boxWidth','boxPadding','boxRadius','bubbleScale','speed'].includes(key)) val = Number(val);
        const out = container.querySelector(`[data-im-val="${key}"]`);
        if (out) out.textContent = `${val}${['bubbleScale','speed'].includes(key) ? 'x' : ' px'}`;
        const patch = { [key]: val };
        if (key === 'bubbleStyle' && STYLE_PRESETS[val]) {
          Object.assign(patch, STYLE_PRESETS[val]);
          for (const ck of ['bgColor','sentBubbleColor','sentTextColor','recvBubbleColor','recvTextColor']) {
            const ci = container.querySelector(`[data-im-field="${ck}"]`);
            if (ci && STYLE_PRESETS[val][ck]) ci.value = STYLE_PRESETS[val][ck];
          }
        }
        const stage = document.getElementById('tpl-modal-preview-stage');
        if (stage) applyPatch(stage, patch);
        else window.tplSetContextualData?.(ID, Object.assign({}, getConfig(window.tplGetContextualData?.(ID)), patch));
      };
      input.addEventListener('input', onUpdate);
      input.addEventListener('change', onUpdate);
    });
  }

  window.IMESSAGE_CHAT_DEFAULTS = DEFAULTS;
  window.IMESSAGE_STYLE_PRESETS = STYLE_PRESETS;
  window.tplMountIMessageStage = mount;
  window.stepIMessageAnimation = step;
  window.tplBuildIMessageInspector = inspector;
  window.setIMessageEditMode = setEditMode;
})();

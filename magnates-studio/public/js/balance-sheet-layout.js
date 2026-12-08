(function () {
  'use strict';

  const filingUrl = 'https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/aapl-20240928.htm';
  const branches = [
    { id: 'assets', label: 'Assets', key: 'Assets', color: '#72dca6', y: 45.1, value: '$365.0B', delta: '+3.5%', start: .2, row: '.b-row-assets-total' },
    { id: 'liab', label: 'Liabilities', key: 'Liab', color: '#ff938f', y: 75.8, value: '$308.0B', delta: '+6.1%', start: .9, row: '.sweep-liab' },
    { id: 'equity', label: 'Shareholders’ equity', key: 'Equity', color: '#c4a7ff', y: 93.7, value: '$57.0B', delta: '−8.4%', start: 1.6, row: '.sweep-equity' }
  ];
  const stages = { none: 'None', charcoal: 'Charcoal Desk', cream: 'Archival Cream', slate: 'Midnight Slate' };
  const papers = {
    clean: 'Bright bond · SEC filing',
    stock: 'Warm annual report',
    aged: 'Aged paper · archival finance',
    ledger: 'Ruled ledger · debit / credit',
    carbon: 'Blue carbon copy',
    journal: 'Accountant journal · ruled',
    office: 'Plain office paper',
    audit: 'Green audit working paper',
    trial: 'Trial balance · columnar worksheet',
    schedule: 'Financial schedule · blue grid',
    quarterly: 'Quarterly report · matte white',
    notebook: 'Torn spiral notebook',
    binder: 'Punched loose-leaf stack',
    clipped: 'Clipped document stack',
    curled: 'Folded-corner sheet',
    form: 'Boxed balance sheet form'
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const progress = (time, start, duration) => clamp((time - start) / Math.max(.01, duration), 0, 1);
  const eased = value => 1 - Math.pow(1 - value, 3);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const isFiling = data => (data.balanceSource || (data.company && data.company !== 'APPLE INC.' ? 'editable' : 'filing')) === 'filing';

  function settings(data, branch) {
    return Object.assign({
      y: branch.y, start: branch.start, draw: .38, reveal: .28, delay: 0, offset: 0, bend: 48,
      thickness: 2.5, highlight: .2, motion: 'slide', ease: 'out', enabled: true, color: data['card' + branch.key + 'Dot'] || branch.color
    }, data.balanceBranches?.[branch.id]);
  }

  const filingMarkup = () => {
    const row = (label, curr, prev, opts = {}) => {
      const cls = ['b-filing-row', opts.cls || ''].filter(Boolean).join(' ');
      const attr = opts.branch ? ` data-b-row="${opts.branch}"` : '';
      return `<div class="${cls}"${attr}>
        <span class="b-f-label">${label}</span>
        <span class="b-f-curr">${opts.dollar ? '<span class="b-f-cur">$</span>' : ''}${curr}</span>
        <span class="b-f-prev">${opts.dollar ? '<span class="b-f-cur">$</span>' : ''}${prev}</span>
      </div>`;
    };
    return `<div class="b-filing-doc" aria-label="Apple Inc. consolidated balance sheets from the 2024 Form 10-K">
      <div class="b-filing-head">
        <div class="b-f-company">Apple Inc.</div>
        <div class="b-f-title">CONSOLIDATED BALANCE SHEETS</div>
        <div class="b-f-unit">(In millions, except number of shares, which are reflected in thousands, and par value)</div>
      </div>
      <div class="b-filing-cols">
        <span></span>
        <span>September 28,<br>2024</span>
        <span>September 30,<br>2023</span>
      </div>
      <div class="b-filing-sec">ASSETS:</div>
      <div class="b-filing-sub">Current assets:</div>
      ${row('Cash and cash equivalents', '29,943', '29,965', { dollar: true, cls: 'is-alt' })}
      ${row('Marketable securities', '35,228', '31,590')}
      ${row('Accounts receivable, net', '33,410', '29,508', { cls: 'is-alt' })}
      ${row('Vendor non-trade receivables', '32,833', '31,477')}
      ${row('Inventories', '7,286', '6,331', { cls: 'is-alt' })}
      ${row('Other current assets', '14,287', '14,695')}
      ${row('Total current assets', '152,987', '143,566', { cls: 'is-subtotal' })}
      <div class="b-filing-sub">Non-current assets:</div>
      ${row('Marketable securities', '91,479', '100,544', { cls: 'is-alt' })}
      ${row('Property, plant and equipment, net', '45,680', '43,715')}
      ${row('Other non-current assets', '74,834', '64,758', { cls: 'is-alt' })}
      ${row('Total non-current assets', '211,993', '209,017', { cls: 'is-subtotal' })}
      ${row('Total assets', '364,980', '352,583', { dollar: true, cls: 'is-total', branch: 'assets' })}
      <div class="b-filing-sec">LIABILITIES AND SHAREHOLDERS’ EQUITY:</div>
      <div class="b-filing-sub">Current liabilities:</div>
      ${row('Accounts payable', '68,960', '62,611', { dollar: true, cls: 'is-alt' })}
      ${row('Other current liabilities', '78,304', '58,829')}
      ${row('Deferred revenue', '8,249', '8,061', { cls: 'is-alt' })}
      ${row('Commercial paper', '9,967', '5,985')}
      ${row('Term debt', '10,912', '9,822', { cls: 'is-alt' })}
      ${row('Total current liabilities', '176,392', '145,308', { cls: 'is-subtotal' })}
      <div class="b-filing-sub">Non-current liabilities:</div>
      ${row('Term debt', '85,750', '95,281', { cls: 'is-alt' })}
      ${row('Other non-current liabilities', '45,888', '49,848')}
      ${row('Total non-current liabilities', '131,638', '145,129', { cls: 'is-subtotal' })}
      ${row('Total liabilities', '308,030', '290,437', { cls: 'is-subtotal is-key', branch: 'liab' })}
      <div class="b-filing-sub is-note">Commitments and contingencies</div>
      <div class="b-filing-sub">Shareholders’ equity:</div>
      ${row('Common stock and additional paid-in capital, $0.00001 par value: 50,400,000 shares authorized; 15,116,786 and 15,550,061 shares issued and outstanding, respectively', '83,276', '73,812', { cls: 'is-alt is-wrap' })}
      ${row('Accumulated deficit', '(19,154)', '(214)')}
      ${row('Accumulated other comprehensive loss', '(7,172)', '(11,452)', { cls: 'is-alt' })}
      ${row('Total shareholders’ equity', '56,950', '62,146', { cls: 'is-subtotal is-key', branch: 'equity' })}
      ${row('Total liabilities and shareholders’ equity', '364,980', '352,583', { dollar: true, cls: 'is-total' })}
    </div>`;
  };

  function prepare(root, data) {
    if (!root) return;
    root.classList.add('b-editorial-layout');
    root.dataset.bDesk = data.balanceDesk || 'charcoal';
    root.dataset.bPaper = data.balancePaper || (isFiling(data) ? 'clean' : 'stock');
    root.dataset.bSource = isFiling(data) ? 'filing' : 'editable';
    const sheet = root.querySelector('.b-sheet-asset');
    sheet.style.backgroundImage = /^data:image\/(?:png|jpeg|webp);base64,/.test(data.balancePaperImage || '') && data.balancePaper === 'custom'
      ? 'url("' + data.balancePaperImage + '")' : '';
    if (!sheet.querySelector('.b-filing-doc')) {
      sheet.insertAdjacentHTML('afterbegin', filingMarkup());
      const motionOverlay = document.createElement('div');
      motionOverlay.className = 'b-document-motion-overlay';
      motionOverlay.setAttribute('aria-hidden', 'true');
      sheet.appendChild(motionOverlay);
      for (const branch of branches) {
        const marker = document.createElement('div');
        marker.className = 'b-branch-marker';
        marker.dataset.branch = branch.id;
        sheet.appendChild(marker);
        const card = root.querySelector('.b-hud-' + branch.id);
        if (root.closest('#tpl-modal-preview-stage')) {
          card.tabIndex = 0;
          card.setAttribute('role', 'button');
          const selectBranch = () => {
            window.tplSetContextualData('balance', { balanceSelectedBranch: branch.id });
            window.tplRenderContextualInspector('balance');
            document.querySelector('[data-balance-section="' + branch.id + '"]')?.scrollIntoView({ block: 'nearest' });
          };
          card.addEventListener('click', selectBranch);
          card.addEventListener('keydown', event => {
            if (!['Enter', ' '].includes(event.key)) return;
            event.preventDefault();
            selectBranch();
          });
        }
      }
    }
    for (const branch of branches) {
      const card = root.querySelector('.b-hud-' + branch.id);
      const config = settings(data, branch);
      card.querySelector('.b-hud-tag').textContent = config.label || data['card' + branch.key + 'Tag'] || branch.label;
      card.querySelector('.b-hud-dot').style.background = config.color;
      const value = card.querySelector('.b-hud-val');
      const delta = card.querySelector('.b-delta-pct');
      if (isFiling(data)) {
        value.textContent = data['card' + branch.key + 'Val'] || branch.value;
        delta.textContent = data['card' + branch.key + 'Pct'] || branch.delta;
        if (!data['card' + branch.key + 'Pct']) {
          const negative = branch.delta.startsWith('−');
          delta.classList.toggle('pct-green', !negative);
          delta.classList.toggle('pct-red', negative);
        }
        card.querySelector('.b-delta-vs').textContent = 'vs. FY 2023';
      }
      if (config.value) value.textContent = config.value;
      if (config.caption) card.querySelector('.b-hud-sub').textContent = config.caption;
    }
  }

  function step(root, time, data) {
    if (!root?.classList.contains('b-editorial-layout')) return;
    const view = root.querySelector('.b-viewport');
    const sheet = root.querySelector('.b-sheet-asset');
    const viewRect = view.getBoundingClientRect();
    if (!viewRect.width || !viewRect.height) return;
    const sx = 1280 / viewRect.width;
    const sy = 720 / viewRect.height;
    const paperEntrance = eased(progress(time, 0, .4));
    const paperMove = data.balancePaperMotion || 'lift';
    view.style.setProperty('--b-paper-entry', paperMove === 'lift' ? (1 - paperEntrance) * 12 + 'px' : '0px');
    const documentZoom = clamp(Number(data.balanceDocumentZoom) || 100, 80, 106) / 100;
    const zoom = paperMove === 'push' ? documentZoom * (.94 + .06 * paperEntrance) : documentZoom;
    view.style.setProperty('--b-paper-alpha', paperMove === 'still' ? 1 : .75 + .25 * paperEntrance);
    const motion = root.balanceMotionPreview?.id ?? data.balanceDocumentMotion;
    const motionTime = root.balanceMotionPreview ? (performance.now() - root.balanceMotionPreview.start) / 1000 : time;
    const amount = eased(progress(motionTime, .05, .85));
    view.style.setProperty('--b-document-zoom', Math.min(1.10, zoom * (motion === 'punch-zoom' ? 1 + .10 * amount : 1)));
    view.style.setProperty('--b-document-scroll', motion === 'camera-scroll' ? -46 * amount + 'px' : '0px');
    root.dataset.bMotion = motion || '';
    sheet.style.setProperty('--b-motion-amount', amount);
    const focusBranch = branches.findLast(branch => time >= settings(data, branch).start) || branches[0];
    const focus = settings(data, focusBranch);
    const motionOverlay = sheet.querySelector('.b-document-motion-overlay');
    const focusCard = root.querySelector('.b-hud-' + focusBranch.id);
    motionOverlay.textContent = motion === 'loupe' ? focusCard.querySelector('.b-hud-tag').textContent + '  ' + focusCard.querySelector('.b-hud-val').textContent : '';
    const focusRow = isFiling(data)
      ? sheet.querySelector('[data-b-row="' + focusBranch.id + '"]')
      : sheet.querySelector(focusBranch.row);
    const focusSheetRect = sheet.getBoundingClientRect();
    const focusRowRect = focusRow?.getBoundingClientRect();
    const focusPercent = focusRowRect && focusSheetRect.height
      ? 100 * (focusRowRect.top + focusRowRect.height / 2 - focusSheetRect.top) / focusSheetRect.height
      : focus.y;
    sheet.style.setProperty('--b-motion-row', clamp(focusPercent, 9, 91) + '%');
    const sheetRect = sheet.getBoundingClientRect();
    const filingRect = isFiling(data) ? sheet.querySelector('.b-filing-doc')?.getBoundingClientRect() : null;
    branches.forEach((branch, index) => {
      const config = settings(data, branch);
      const card = root.querySelector('.b-hud-' + branch.id);
      const line = root.querySelector('.line-' + branch.id);
      const dot = root.querySelector('.b-leader-dot.dot-' + branch.id);
      const marker = sheet.querySelector('[data-branch="' + branch.id + '"]');
      const hasCustomY = isFiling(data) && data.balanceBranches?.[branch.id]?.y !== undefined;
      const pickedRow = hasCustomY
        ? null
        : (isFiling(data) ? sheet.querySelector('[data-b-row="' + branch.id + '"]') : sheet.querySelector(branch.row));
      const rowRect = pickedRow?.getBoundingClientRect();
      const y = rowRect ? rowRect.top + rowRect.height / 2 : (filingRect || sheetRect).top + (filingRect || sheetRect).height * config.y / 100;
      const ax = (sheetRect.right - viewRect.left) * sx - 18;
      const ay = (y - viewRect.top) * sy;
      const cy = 205 + index * 156 + config.offset;
      const curve = config.ease === 'linear' ? value => value : eased;
      const lineStart = config.start + config.highlight;
      const lineProgress = config.enabled ? curve(progress(time, lineStart, config.draw)) : 0;
      const revealProgress = config.enabled ? curve(progress(time, lineStart + config.draw * .72 + config.delay, config.reveal)) : 0;
      const markerProgress = config.enabled ? curve(progress(time, config.start, config.highlight)) : 0;
      const slide = config.motion === 'slide' ? (1 - revealProgress) * 18 : 0;
      const cardX = 805 + slide;
      const middle = ax + (cardX - ax) * config.bend / 100;
      line.setAttribute('points', `${ax},${ay} ${middle - 20},${ay} ${middle + 20},${cy} ${cardX},${cy}`);
      line.setAttribute('pathLength', '1');
      line.style.cssText = `stroke:${config.color};stroke-width:${config.thickness};stroke-dasharray:1;stroke-dashoffset:${1-lineProgress};opacity:${lineProgress > 0 ? 1 : 0}`;
      dot.setAttribute('cx', ax);
      dot.setAttribute('cy', ay);
      dot.style.fill = config.color;
      dot.style.opacity = markerProgress;
      marker.style.top = (y - sheetRect.top) / Math.max(1, sheetRect.height) * 100 + '%';
      marker.style.background = config.color;
      marker.style.opacity = markerProgress * .38;
      marker.style.transform = `translateY(-50%) scaleX(${markerProgress})`;
      card.style.left = cardX + 'px';
      card.style.top = cy + 'px';
      card.style.opacity = revealProgress;
      card.style.visibility = revealProgress ? 'visible' : 'hidden';
      card.style.transform = `translateY(-50%) scale(${config.motion === 'rise' ? .94 + revealProgress * .06 : 1})`;
    });
  }

  function controls(data) {
    const select = (key, items, value) => `<select data-balance-field="${key}">${Object.entries(items).map(([id, label]) => `<option value="${id}" ${value === id ? 'selected' : ''}>${label}</option>`).join('')}</select>`;
    const range = (key, label, value, min, max, step) => `<label>${label}<input data-balance-branch="${key}" type="range" value="${value}" min="${min}" max="${max}" step="${step}"><output>${value}</output></label>`;
    return `<div class="b-editorial-controls">
      <details open><summary>Document and surface</summary>
        <label>Document${select('balanceSource', { filing: 'Apple FY 2024 Form 10-K', editable: 'Editable table' }, isFiling(data) ? 'filing' : 'editable')}</label>
        <a href="${filingUrl}" target="_blank" rel="noopener noreferrer">View the original SEC filing</a>
        <label>Paper style${select('balancePaper', data.balancePaperImage ? { ...papers, custom: 'Uploaded paper texture' } : papers, data.balancePaper || (isFiling(data) ? 'clean' : 'stock'))}</label>
        <label>Upload a paper texture<input data-balance-paper-upload type="file" accept="image/png,image/jpeg,image/webp"></label>
        <label>Paper entrance${select('balancePaperMotion', { lift: 'Soft lift', push: 'Push in', fade: 'Fade', still: 'Still' }, data.balancePaperMotion || 'lift')}</label>
        <label>Document zoom <input data-balance-field="balanceDocumentZoom" type="range" min="80" max="106" value="${clamp(Number(data.balanceDocumentZoom) || 100, 80, 106)}"><output data-balance-zoom-value>${Number(data.balanceDocumentZoom) || 100}%</output></label>
        <button type="button" data-balance-reset-zoom>Reset zoom</button>

      </details>
      ${branches.map(branch => {
        const config = settings(data, branch);
        return `<details data-balance-section="${branch.id}" ${data.balanceSelectedBranch === branch.id ? 'open' : ''}><summary>${branch.label}</summary>
          <label>Show branch<input type="checkbox" data-balance-branch="enabled" ${config.enabled ? 'checked' : ''}></label>
          <label>Card label<input data-balance-branch="label" value="${escape(config.label || '')}" placeholder="${branch.label}"></label>
          <label>Card value<input data-balance-branch="value" value="${escape(config.value || '')}" placeholder="Use document value"></label>
          <label>Card caption<input data-balance-branch="caption" value="${escape(config.caption || '')}" placeholder="Use template caption"></label>
          <label>Connector color<input type="color" data-balance-branch="color" value="${escape(config.color)}"></label>
          ${isFiling(data) ? range('y', 'Filing row position', config.y, 4, 96, .1) : ''}
          ${range('offset', 'Card vertical position', config.offset, -64, 64, 1)}
          ${range('bend', 'Connector elbow', config.bend, 20, 80, 1)}
          ${range('thickness', 'Line width', config.thickness, 1, 6, .25)}
          ${range('start', 'Highlight starts (s)', config.start, 0, 2.7, .05)}
          ${range('highlight', 'Highlight duration (s)', config.highlight, .05, .8, .01)}
          <label>Easing<select data-balance-branch="ease"><option value="out" ${config.ease === 'out' ? 'selected' : ''}>Ease out</option><option value="linear" ${config.ease === 'linear' ? 'selected' : ''}>Linear</option></select></label>
          ${range('draw', 'Line draw duration (s)', config.draw, .05, 1.5, .01)}
          ${range('delay', 'Pause before card (s)', config.delay, 0, 1, .05)}
          ${range('reveal', 'Card reveal duration (s)', config.reveal, .05, 1.25, .01)}
          <label>Card entrance<select data-balance-branch="motion">${Object.entries({slide:'Slide', rise:'Scale up', fade:'Fade'}).map(([id,label]) => `<option value="${id}" ${id === config.motion ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        </details>`;
      }).join('')}
    </div>`;
  }

  function wire(container) {
    container.querySelector('[data-balance-reset-zoom]')?.addEventListener('click', () => {
      window.tplSetContextualData('balance', { balanceDocumentZoom: 100 });
      window.tplRenderContextualInspector('balance');
    });
    const zoomInput = container.querySelector('[data-balance-field="balanceDocumentZoom"]');
    if (zoomInput) zoomInput.oninput = () => {
      container.querySelector('[data-balance-zoom-value]').value = zoomInput.value + '%';
      window.tplSetContextualData('balance', { balanceDocumentZoom: Number(zoomInput.value) });
    };
    const upload = container.querySelector('[data-balance-paper-upload]');
    upload?.addEventListener('change', async () => {
      const file = upload.files[0];
      if (!file) return;
      try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        window.tplSetContextualData('balance', { balancePaper: 'custom', balancePaperImage: canvas.toDataURL('image/webp', .82) });
        window.tplRenderContextualInspector('balance');
      } catch {
        upload.setCustomValidity('Choose a readable PNG, JPEG, or WebP image.');
        upload.reportValidity();
        upload.setCustomValidity('');
      }
    });
    container.querySelectorAll('[data-balance-field]').forEach(input => {
      input.onchange = () => {
        const changes = { [input.dataset.balanceField]: input.value };
        if (changes.balancePaper === 'form') changes.balanceSource = 'editable';
        if (changes.balanceSource === 'filing') changes.balancePaper = 'clean';
        window.tplSetContextualData('balance', changes);
        window.tplRenderContextualInspector('balance');
      };
    });
    container.querySelectorAll('[data-balance-branch]').forEach(input => {
      const section = input.closest('[data-balance-section]');
      input.oninput = () => {
        const data = window.tplGetContextualData('balance');
        const id = section.dataset.balanceSection;
        const key = input.dataset.balanceBranch;
        const value = input.type === 'range' ? Number(input.value) : input.type === 'checkbox' ? input.checked : input.value;
        if (input.nextElementSibling?.tagName === 'OUTPUT') input.nextElementSibling.value = value;
        window.tplSetContextualData('balance', {
          balanceSelectedBranch: id,
          balanceBranches: { ...data.balanceBranches, [id]: { ...data.balanceBranches?.[id], [key]: value } }
        });
      };
    });
  }

  function previewMotion(root, id) {
    cancelAnimationFrame(root.balanceMotionFrame);
    root.balanceMotionPreview = id ? { id, start: performance.now() } : null;
    const frame = () => {
      if (!root.isConnected) return;
      step(root, Number(window.topCustomizerState?.currentTime) || 0, window.tplGetContextualData('balance'));
      if (root.balanceMotionPreview && performance.now() - root.balanceMotionPreview.start < 1000) {
        root.balanceMotionFrame = requestAnimationFrame(frame);
      }
    };
    frame();
  }

  function backdropControls(data) {
    return `<label>Desk <select data-balance-field="balanceDesk">${Object.entries(stages).map(([id, label]) =>
      `<option value="${id}" ${(data.balanceDesk || 'charcoal') === id ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`;
  }

  window.RegaarderBalanceSheet = { prepare, step, controls, wire, previewMotion, backdropControls };
})();

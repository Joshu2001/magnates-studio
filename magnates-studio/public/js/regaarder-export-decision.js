(() => {
  'use strict';

  const HISTORY_KEY = 'regaarder_export_history_v1';
  let lastEvaluation = null;

  function collectProjectAssets() {
    const assets = [];
    const seen = new Set();

    const tpl = window.topCustomizerState?.currentTpl;
    if (tpl && tpl.id && !seen.has(tpl.id)) {
      seen.add(tpl.id);
      if (window.RegaarderEntitlements?.enrichTemplateMetadata) {
        window.RegaarderEntitlements.enrichTemplateMetadata(tpl);
      }
      assets.push({
        id: tpl.id,
        title: tpl.title || tpl.name || tpl.id,
        tier: tpl.tier || 'free',
        licenseType: tpl.licenseType,
        packId: tpl.packId || null
      });
    }

    const clips = window.timelineClips || {};
    for (const trackType of ['image', 'video', 'voiceover', 'music']) {
      const list = Array.isArray(clips[trackType]) ? clips[trackType] : [];
      for (const clip of list) {
        const file = clip?.file;
        if (file && file.isStock) {
          const stockId = file.id || file.name || `${trackType}_stock`;
          if (!seen.has(stockId)) {
            seen.add(stockId);
            assets.push({
              id: stockId,
              title: file.name || 'Bundled Stock Media',
              tier: file.tier || 'creator',
              licenseType: 'stock_restricted'
            });
          }
        }
      }
    }
    return assets;
  }

  function getHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function recordExportHistory(entry) {
    const list = getHistory();
    list.unshift({
      id: `exp_${Date.now()}`,
      filename: entry.filename || 'Regaarder_Export.mp4',
      url: entry.url && !entry.url.startsWith('blob:') ? entry.url : null,
      resolution: entry.resolution || 720,
      aspectRatio: entry.aspectRatio || '16:9',
      watermarked: Boolean(entry.watermarked),
      createdAt: Date.now()
    });
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
    } catch (_) {}
    window.RegaarderAnalytics?.track?.(
      entry.watermarked ? 'free_export_completed' : 'paid_export_completed',
      { resolution: entry.resolution, aspectRatio: entry.aspectRatio }
    );
    renderDecisionPanel();
  }

  function ensureDecisionPanel() {
    const modalBody = document.querySelector('#export-studio-modal .export-modal-body');
    if (!modalBody) return null;

    let panel = document.getElementById('rm-export-decision-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'rm-export-decision-panel';
      panel.style.cssText =
        'border-radius:11px;padding:11px 12px;background:rgba(255,255,255,0.035);border:1px solid rgba(167,139,250,0.22);display:flex;flex-direction:column;gap:8px;font-size:11.5px;color:#cbd5e1;';
      const progressBox = document.getElementById('export-progress-container');
      if (progressBox) {
        modalBody.insertBefore(panel, progressBox);
      } else {
        modalBody.appendChild(panel);
      }
    }
    return panel;
  }

  function formatDurationShort(sec) {
    const total = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function evaluateCurrentExport(config = {}) {
    const requestedResolution = Number(config.resolution || window.exportStudioConfig?.resolution || 1080);
    const assets = collectProjectAssets();
    const result = await window.RegaarderEntitlements?.evaluateExport?.({
      requestedResolution,
      assets
    });
    if (result) {
      lastEvaluation = result;
      return result;
    }

    const ent = window.RegaarderEntitlements?.getEntitlements?.() || {
      isAuthenticated: false,
      planId: 'free',
      planName: 'Free',
      watermarkRequired: true,
      maxResolution: 720,
      remainingExports: 5
    };
    const canExportClean = Boolean(ent.isAuthenticated && !ent.watermarkRequired && requestedResolution <= ent.maxResolution);
    lastEvaluation = {
      entitlements: ent,
      requestedResolution,
      maxAllowedResolution: ent.maxResolution || 720,
      watermarkRequired: !canExportClean,
      canExportClean,
      canExportFreeWatermarked: (ent.remainingExports ?? 5) > 0,
      requiresAuth: !ent.isAuthenticated && requestedResolution > 720,
      resolutionExceedsPlan: requestedResolution > (ent.maxResolution || 720),
      missingEntitlements: [],
      recommendedPlan: canExportClean ? null : (requestedResolution > 1080 ? 'pro_annual' : 'creator_annual'),
      recommendedPlanDisclosure: null,
      assetRightsSummary: assets
    };
    return lastEvaluation;
  }

  function renderDecisionPanel(evalData = lastEvaluation) {
    const panel = ensureDecisionPanel();
    if (!panel) return;

    const cfg = window.exportStudioConfig || { aspectRatio: '16:9', resolution: 1080 };
    const dur = typeof window.duration === 'number' ? window.duration : 30;
    const data = evalData || lastEvaluation;
    const isWatermarked = data ? data.watermarkRequired : true;
    const isSignedIn = Boolean(data?.entitlements?.isAuthenticated);
    const maxFreeRes = data?.maxAllowedResolution || 720;

    const watermarkPreviewBadge = isWatermarked
      ? `<span style="color:#fde68a;font-weight:700;">Regaarder Watermark Included</span>`
      : `<span style="color:#86efac;font-weight:700;">Clean Export (No Watermark)</span>`;

    const rightsRows = (data?.assetRightsSummary || []).length
      ? data.assetRightsSummary
          .map(
            (a) =>
              `<div style="display:flex;justify-content:space-between;gap:8px;font-size:10.5px;color:#94a3b8;">
                <span>${a.title}</span>
                <span style="color:${a.tier === 'free' ? '#86efac' : '#d8b4fe'};">${a.licenseLabel || a.tierLabel || 'Free'}</span>
              </div>`
          )
          .join('')
      : `<div style="font-size:10.5px;color:#94a3b8;">Standard scene · Personal &amp; creator editing enabled.</div>`;

    let actionBlock = '';
    if (data && !data.canExportClean) {
      const disc = data.recommendedPlanDisclosure;
      const planText = disc
        ? `${disc.intervalLabel} (${disc.monthlyEquivalent} · ${disc.renewalSummary})`
        : 'Creator ($12/mo or $120/yr) or Pro ($24/mo or $240/yr)';

      const authBtn = !isSignedIn
        ? `<button type="button" id="rm-export-signin-btn" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(167,139,250,0.45);background:rgba(130,60,240,0.22);color:#f3e8ff;font-size:11px;font-weight:600;cursor:pointer;">Sign in to sync &amp; unlock</button>`
        : `<button type="button" id="rm-export-upgrade-btn" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(167,139,250,0.45);background:rgba(130,60,240,0.22);color:#f3e8ff;font-size:11px;font-weight:600;cursor:pointer;">View Upgrade Plan</button>`;

      const freeExportBtn = data.canExportFreeWatermarked
        ? `<button type="button" id="rm-export-free-btn" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:#e2e8f0;font-size:11px;font-weight:600;cursor:pointer;">Export Free (${Math.min(cfg.resolution, maxFreeRes)}p · Watermarked)</button>`
        : `<span style="color:#fca5a5;font-size:10.5px;">Monthly free export allowance reached.</span>`;

      actionBlock = `
        <div style="padding:8px 10px;border-radius:8px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:6px;">
          <div style="font-size:11px;color:#e2e8f0;font-weight:600;">Clean ${cfg.resolution}p export requires ${data.recommendedPlan?.startsWith('pro') ? 'Pro' : 'Creator'}</div>
          <div style="font-size:10.5px;color:#94a3b8;">${planText}</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;">
            ${authBtn}
            ${freeExportBtn}
          </div>
        </div>
      `;
    }

    const history = getHistory();
    const historyHtml = history.length
      ? `<details style="margin-top:2px;">
          <summary style="cursor:pointer;font-size:10.5px;color:#94a3b8;font-weight:600;">Recent Exports (${history.length})</summary>
          <div style="display:flex;flex-direction:column;gap:4px;margin-top:6px;max-height:92px;overflow-y:auto;">
            ${history
              .slice(0, 5)
              .map(
                (h) => `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#cbd5e1;padding:3px 6px;border-radius:6px;background:rgba(255,255,255,0.03);">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px;" title="${h.filename}">${h.filename}</span>
                  <span style="color:#94a3b8;">${h.resolution}p ${h.watermarked ? '· WM' : '· Clean'}${h.url ? ` · <a href="${h.url}" download="${h.filename}" style="color:#c4b5fd;">Download</a>` : ''}</span>
                </div>`
              )
              .join('')}
          </div>
        </details>`
      : '';

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span style="font-weight:700;color:#f8fafc;">Export Preview &amp; Rights</span>
        ${watermarkPreviewBadge}
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:10.5px;color:#cbd5e1;padding:6px 8px;border-radius:7px;background:rgba(8,9,15,0.5);">
        <div><span style="color:#64748b;">Ratio:</span> ${cfg.aspectRatio}</div>
        <div><span style="color:#64748b;">Res:</span> ${cfg.resolution}p</div>
        <div><span style="color:#64748b;">Duration:</span> ${formatDurationShort(dur)}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:3px;">${rightsRows}</div>
      ${actionBlock}
      <div id="rm-export-error-recovery" style="display:none;padding:7px 9px;border-radius:7px;background:rgba(239,68,68,0.14);border:1px solid rgba(248,113,113,0.4);color:#fecaca;font-size:11px;justify-content:space-between;align-items:center;gap:8px;">
        <span data-export-err-msg>Export failed.</span>
        <button type="button" data-export-retry-btn style="padding:4px 9px;border-radius:6px;border:0;background:#ef4444;color:#fff;font-size:10.5px;font-weight:700;cursor:pointer;">Retry</button>
      </div>
      ${historyHtml}
    `;

    panel.querySelector('#rm-export-signin-btn')?.addEventListener('click', () => {
      window.RegaarderEntitlements?.requireAuthForAction?.(
        'Sign in or create an account to sync your project and unlock clean exports.',
        async () => {
          const refreshed = await evaluateCurrentExport(window.exportStudioConfig);
          renderDecisionPanel(refreshed);
        }
      );
    });

    panel.querySelector('#rm-export-upgrade-btn')?.addEventListener('click', () => {
      const tier = data?.recommendedPlan?.startsWith('pro') ? 'pro' : 'creator';
      window.RegaarderDraftMode?.openPlanInfoModal?.(tier);
    });

    panel.querySelector('#rm-export-free-btn')?.addEventListener('click', () => {
      if (window.exportStudioConfig) {
        window.exportStudioConfig.resolution = Math.min(window.exportStudioConfig.resolution || 720, maxFreeRes);
        document.querySelectorAll('#export-resolution-chips .export-chip').forEach((c) => {
          c.classList.toggle('active', parseInt(c.dataset.res, 10) === window.exportStudioConfig.resolution);
        });
      }
      window.__rgForceFreeWatermarkedExport = true;
      document.getElementById('btn-export-start')?.click();
    });

    panel.querySelector('[data-export-retry-btn]')?.addEventListener('click', () => {
      const errBox = document.getElementById('rm-export-error-recovery');
      if (errBox) errBox.style.display = 'none';
      document.getElementById('btn-export-start')?.click();
    });
  }

  function showFailureRecovery(message) {
    const errBox = document.getElementById('rm-export-error-recovery');
    if (!errBox) return;
    const msgEl = errBox.querySelector('[data-export-err-msg]');
    if (msgEl) msgEl.textContent = message || 'Export failed. You can retry with the same settings.';
    errBox.style.display = 'flex';
  }

  async function refresh() {
    const evalData = await evaluateCurrentExport(window.exportStudioConfig);
    renderDecisionPanel(evalData);
    return evalData;
  }

  window.RegaarderExportDecision = {
    refresh,
    evaluateCurrentExport,
    renderDecisionPanel,
    recordExportHistory,
    showFailureRecovery,
    getHistory,
    getLastEvaluation: () => lastEvaluation
  };

  window.addEventListener('regaarder:entitlements-updated', () => {
    const modal = document.getElementById('export-studio-modal');
    if (modal && modal.style.display !== 'none') {
      refresh();
    }
  });
})();

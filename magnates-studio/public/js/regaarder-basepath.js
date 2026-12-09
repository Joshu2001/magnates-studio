(() => {
  'use strict';

  const base =
    window.location.pathname === '/motion' || window.location.pathname.startsWith('/motion/')
      ? '/motion'
      : '';

  window.__RG_BASE_PATH = base;

  function rgUrl(path) {
    if (typeof path !== 'string' || !base) return path;
    if (!path.startsWith('/') || path.startsWith('//') || path === base || path.startsWith(`${base}/`)) {
      return path;
    }
    return `${base}${path}`;
  }

  window.rgUrl = rgUrl;

  if (!base) return;

  // Rewrite root-relative fetch() calls (/api/..., /assets/..., /regaarder-documentary/...)
  if (typeof window.fetch === 'function' && !window.fetch.__rgBaseWrapped) {
    const origFetch = window.fetch.bind(window);
    const wrappedFetch = function (input, init) {
      if (typeof input === 'string') {
        return origFetch(rgUrl(input), init);
      }
      if (input && typeof input === 'object' && typeof input.url === 'string') {
        try {
          const parsed = new URL(input.url, window.location.origin);
          if (parsed.origin === window.location.origin && parsed.pathname.startsWith('/') && !parsed.pathname.startsWith(`${base}/`) && parsed.pathname !== base) {
            const nextUrl = `${parsed.origin}${base}${parsed.pathname}${parsed.search}${parsed.hash}`;
            return origFetch(new Request(nextUrl, input), init);
          }
        } catch (_) {}
      }
      return origFetch(input, init);
    };
    wrappedFetch.__rgBaseWrapped = true;
    window.fetch = wrappedFetch;
  }

  function rewriteNodeAttrs(root) {
    if (!root || root.nodeType !== 1) return;
    const targets = root.matches?.('a[href^="/"], img[src^="/"], source[src^="/"], video[src^="/"], audio[src^="/"], link[href^="/"], script[src^="/"]')
      ? [root]
      : [];
    const nested = root.querySelectorAll?.('a[href^="/"], img[src^="/"], source[src^="/"], video[src^="/"], audio[src^="/"], link[href^="/"], script[src^="/"]') || [];
    for (const el of [...targets, ...nested]) {
      if (el.hasAttribute('href')) {
        const v = el.getAttribute('href');
        const next = rgUrl(v);
        if (next !== v) el.setAttribute('href', next);
      }
      if (el.hasAttribute('src')) {
        const v = el.getAttribute('src');
        const next = rgUrl(v);
        if (next !== v) el.setAttribute('src', next);
      }
    }
  }

  const initObserver = () => {
    rewriteNodeAttrs(document.documentElement);
    new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.type === 'attributes') {
          rewriteNodeAttrs(rec.target);
        } else {
          for (const n of rec.addedNodes) rewriteNodeAttrs(n);
        }
      }
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href', 'src']
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initObserver);
  } else {
    initObserver();
  }
})();

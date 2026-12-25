/* ============================================================================
   REGAARDER STUDIO — UNIVERSAL UI/UX ARCHITECTURE & CONTEXTUAL INSPECTOR ENGINE
   Standardizes:
   1. #modal-magnates-paper-blueprint-suite (All 6 Documentary Scenes)
   2. #modal-top-template-customizer (All 50+ Studio Templates)
   3. Standalone 3D / Investigative Suite Modals (.vector-export-modal)
   ============================================================================ */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. CENTRALIZED LUCIDE SVG ICON REGISTRY (Matches Reference Image 2)
     -------------------------------------------------------------------------- */
  const LUCIDE_ICONS = {
    // Pixel-accurate vector render of Logo 1 (Far-left topbar purple wing/leaf emblem from Reference Image 2)
    railWingLogo: '<svg viewBox="0 0 22 18" width="24" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.2 15.2C1.9 14.8 1.8 13.2 1.8 11.2C1.8 8.2 3.2 5.4 5.8 3.4C7.8 1.9 10.2 1.4 13.8 1.4C16.4 1.4 18.2 2.1 18.4 3.8C18.6 5.4 17.4 7.2 15.2 8.1C13.6 8.7 12.1 8.8 11.6 9.3C11.2 9.8 11.4 11.2 11.2 12.6C10.9 14.3 9.4 15.4 6.4 15.4C4.8 15.4 3.8 15.3 3.2 15.2Z" fill="#9458F8" stroke="none"/><path d="M4.2 8.8C4.8 5.9 6.6 3.7 9.4 2.4C11.5 1.5 14.0 1.4 16.2 1.8C17.6 2.1 18.3 2.9 18.2 4.1C18.0 5.4 16.8 6.8 14.8 7.6C12.8 8.4 10.4 8.5 8.1 9.0C6.2 9.4 4.7 9.6 4.2 8.8Z" fill="#A266FC" stroke="none"/><path d="M11.4 9.2C12.1 8.6 13.7 8.5 15.3 7.9C16.3 7.5 17.1 6.9 17.6 6.2C17.2 7.5 16.0 8.5 14.3 9.0C13.0 9.4 12.0 9.6 11.4 10.4V9.2Z" fill="#6E3FD1" stroke="none"/><path d="M1.9 10.8C1.9 12.8 2.1 14.7 3.5 15.1C4.5 15.4 6.6 15.4 8.2 15.1C9.9 14.7 10.9 13.7 11.1 12.0C9.2 12.5 6.8 12.4 4.6 11.8C3.2 11.4 2.4 11.0 1.9 10.8Z" fill="#8A4DF6" stroke="none"/></svg>',
    // Pixel-accurate vector render of Logo 2 (Stylized purple stencil "R" monogram next to Regaarder Studio from Reference Image 2)
    brandRLogo: '<svg viewBox="0 0 18 17" width="19" height="19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.6 3.8C2.6 2.6 3.5 1.8 4.8 1.8H11.6C14.1 1.8 15.6 3.1 15.6 5.2C15.6 6.9 14.5 8.2 12.6 8.7L15.4 13.1C15.8 13.7 15.4 14.5 14.6 14.5H12.4C11.8 14.5 11.3 14.2 11.0 13.6L8.2 9.0C7.6 8.1 7.6 7.3 8.5 7.0L10.6 6.4C11.6 6.1 12.2 5.6 12.2 4.9C12.2 4.1 11.5 3.7 10.3 3.7H6.0V13.4C6.0 14.0 5.5 14.5 4.9 14.5H3.7C3.1 14.5 2.6 14.0 2.6 13.4V3.8Z" fill="#9656F6" stroke="none"/><path d="M2.6 3.8C2.6 2.6 3.5 1.8 4.8 1.8H11.6C13.9 1.8 15.4 2.9 15.6 4.8C13.6 4.2 10.6 3.9 6.0 4.2V7.2H2.6V3.8Z" fill="#A468F8" stroke="none"/><path d="M8.3 8.6L11.6 8.2L15.4 13.1C15.8 13.7 15.4 14.5 14.6 14.5H12.4C11.8 14.5 11.3 14.2 11.0 13.6L8.3 8.6Z" fill="#863FF3" stroke="none"/></svg>',
    aperture: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="14.31" y1="8" x2="20.05" y2="17.94"/><line x1="9.69" y1="8" x2="21.17" y2="8"/><line x1="7.38" y1="12" x2="13.12" y2="2.06"/><line x1="9.69" y1="16" x2="3.95" y2="6.06"/><line x1="14.31" y1="16" x2="2.83" y2="16"/><line x1="16.62" y1="12" x2="10.88" y2="21.94"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    studio: '<svg viewBox="0 0 24 24"><rect width="18" height="15" x="3" y="6" rx="2"/><path d="M3 10h18"/><path d="m8 6 2.5 4"/><path d="m14 6 2.5 4"/></svg>',
    templatesTop: '<svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 8h10"/><path d="M7 12h10"/><path d="M7 16h6"/><circle cx="10" cy="8" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/></svg>',
    assetsFolder: '<svg viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>',
    exportTray: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    assets: '<svg viewBox="0 0 24 24"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg>',
    audio: '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><path d="m9 9 12-2"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    text: '<svg viewBox="0 0 24 24"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/></svg>',
    layers: '<svg viewBox="0 0 24 24"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
    effects: '<svg viewBox="0 0 24 24"><path d="m15 4-1 1 4 4 1-1a2.83 2.83 0 1 0-4-4Z"/><path d="m13 6-8.5 8.5a2.12 2.12 0 1 0 3 3L16 9"/><path d="M19 2v3"/><path d="M20.5 3.5h-3"/><path d="M6 3v3"/><path d="M7.5 4.5h-3"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    aiDirector: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>',
    storyboard: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="7" rx="1.2"/><rect x="13" y="4" width="8" height="7" rx="1.2"/><rect x="3" y="13" width="8" height="7" rx="1.2"/><rect x="13" y="13" width="8" height="7" rx="1.2"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    wand: '<svg viewBox="0 0 24 24"><path d="m15 4-1 1 4 4 1-1a2.83 2.83 0 1 0-4-4Z"/><path d="m13 6-8.5 8.5a2.12 2.12 0 1 0 3 3L16 9"/><path d="M19 2v3"/><path d="M20.5 3.5h-3"/><path d="M6 3v3"/><path d="M7.5 4.5h-3"/></svg>',
    starOutline: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    sceneTray: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
    check: '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
    moreHorizontal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>',
    play: '<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    volume: '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    maximize: '<svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/><circle cx="9" cy="6" r="2" fill="#14141F"/><circle cx="15" cy="12" r="2" fill="#14141F"/><circle cx="9" cy="18" r="2" fill="#14141F"/></svg>',
    star: '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    contentTab: '<svg viewBox="0 0 24 24"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
    motionTab: '<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    lookTab: '<svg viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    effectsTab: '<svg viewBox="0 0 24 24"><path d="m15 4-1 1 4 4 1-1a2.83 2.83 0 1 0-4-4Z"/><path d="m13 6-8.5 8.5a2.12 2.12 0 1 0 3 3L16 9"/><path d="M19 2v3"/><path d="M20.5 3.5h-3"/><path d="M6 3v3"/><path d="M7.5 4.5h-3"/></svg>',
    imageIcon: '<svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    cursorSelect: '<svg viewBox="0 0 24 24"><path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/><path d="m13 13 6 6"/></svg>',
    move: '<svg viewBox="0 0 24 24"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/></svg>',
    rotate: '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
    crop: '<svg viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>',
    duplicate: '<svg viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    alignCenter: '<svg viewBox="0 0 24 24"><line x1="12" x2="12" y1="2" y2="22"/><rect width="16" height="6" x="4" y="5" rx="1"/><rect width="10" height="6" x="7" y="13" rx="1"/></svg>',
    arrangeLayers: '<svg viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    unlock: '<svg viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
    cube3d: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/></svg>',
    shapeSquare: '<svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="3"/></svg>',
    boldIcon: '<svg viewBox="0 0 24 24"><path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>',
    userPlus: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>'
  };

  /* --------------------------------------------------------------------------
     2. REUSABLE SHELL BUILDERS (Top Bar, Left Rail, Scene Toolbar, Playback Bar)
     -------------------------------------------------------------------------- */
  function renderTopbarAuthSlot(slot) {
    if (!slot) return;
    const user = window.RegaarderEntitlements?.getUser?.() || null;
    const signedIn = Boolean(user && user.email);
    slot.innerHTML = '';

    if (!signedIn) {
      const loginBtn = document.createElement('button');
      loginBtn.type = 'button';
      loginBtn.className = 'rg-topbar-login-btn';
      loginBtn.setAttribute('data-action', 'login');
      loginBtn.textContent = 'Log in';
      loginBtn.addEventListener('click', () => {
        if (typeof window.openRegaarderAuthModal === 'function') {
          window.openRegaarderAuthModal('login');
        } else {
          document.getElementById('btn-auth-login')?.click();
        }
      });
      slot.appendChild(loginBtn);
      return;
    }

    const display = String(user.name || user.email.split('@')[0] || '').trim();
    const initials = display
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'RM';

    const avatarBtn = document.createElement('button');
    avatarBtn.type = 'button';
    avatarBtn.className = 'rg-avatar-pill';
    avatarBtn.setAttribute('data-action', 'profile');
    avatarBtn.setAttribute('aria-label', `${display} profile`);
    avatarBtn.title = `${display} (${user.email})`;

    const initialsSpan = document.createElement('span');
    initialsSpan.className = 'rg-avatar-initials';
    initialsSpan.textContent = initials;
    avatarBtn.appendChild(initialsSpan);

    const rawAvatarUrl = typeof user.avatarUrl === 'string' ? user.avatarUrl.trim() : '';
    if (/^https?:\/\//i.test(rawAvatarUrl)) {
      const img = document.createElement('img');
      img.className = 'rg-avatar-img';
      img.src = rawAvatarUrl;
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('load', () => avatarBtn.classList.add('has-photo'));
      img.addEventListener('error', () => {
        avatarBtn.classList.remove('has-photo');
        img.remove();
      });
      avatarBtn.appendChild(img);
    }

    avatarBtn.addEventListener('click', () => {
      if (typeof window.toggleRegaarderProfilePopover === 'function') {
        window.toggleRegaarderProfilePopover(avatarBtn);
      } else if (typeof window.openRegaarderAccountModal === 'function') {
        window.openRegaarderAccountModal();
      } else {
        document.getElementById('btn-auth-user')?.click();
      }
    });

    slot.appendChild(avatarBtn);
  }

  if (!window.__rgTopbarAuthSyncBound) {
    window.__rgTopbarAuthSyncBound = true;
    window.addEventListener('regaarder:entitlements-updated', () => {
      document.querySelectorAll('[data-role="topbar-auth-slot"]').forEach(renderTopbarAuthSlot);
    });
  }

  function createGlobalTopbar(options) {
    const bar = document.createElement('header');
    bar.className = 'rg-global-topbar';
    bar.innerHTML = `
      <div class="rg-topbar-left">
        <div class="rg-brand-group" data-action="close-to-home" title="Return to Regaarder Studio">
          <div class="rg-brand-logo"><img src="/assets/regaarder-ribbon.svg" alt="" width="28" height="20"></div>
          <span class="rg-brand-title">REGAARDER <span class="rm-brand-accent">MOTION</span></span>
        </div>
      </div>
      <div class="rg-top-mode-pills">
        <button type="button" class="rg-top-mode-pill is-active" data-mode="studio">
          ${LUCIDE_ICONS.studio}
          <span>Edit</span>
        </button>
        <button type="button" class="rg-top-mode-pill" data-mode="templates">
          ${LUCIDE_ICONS.templatesTop}
          <span>Templates</span>
        </button>
        <button type="button" class="rg-top-mode-pill" data-mode="assets">
          ${LUCIDE_ICONS.assetsFolder}
          <span>Assets</span>
        </button>
        <button type="button" class="rg-top-mode-pill" data-mode="export">
          ${LUCIDE_ICONS.exportTray}
          <span>Export</span>
        </button>
      </div>
      <div class="rg-topbar-right">
        <button type="button" class="rg-icon-btn" data-action="search" title="Search Studio">${LUCIDE_ICONS.search}</button>
        <button type="button" class="rg-icon-btn" data-action="notifications" title="Notifications">
          ${LUCIDE_ICONS.bell}
          <span class="rg-notif-dot"></span>
        </button>
        <div class="rg-topbar-auth-slot" data-role="topbar-auth-slot"></div>
      </div>
    `;

    const authSlot = bar.querySelector('[data-role="topbar-auth-slot"]');
    if (authSlot) renderTopbarAuthSlot(authSlot);

    const handleCloseHome = () => {
      if (window.RegaarderContextualToolbar) window.RegaarderContextualToolbar.hide();
      if (typeof window.deselectMagnatesBPLayer === 'function') window.deselectMagnatesBPLayer();
      if (options && typeof options.onClose === 'function') options.onClose();
    };

    bar.querySelector('[data-action="close-to-home"]').addEventListener('click', handleCloseHome);

    bar.querySelectorAll('.rg-top-mode-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const mode = pill.getAttribute('data-mode');
        bar.querySelectorAll('.rg-top-mode-pill').forEach((p) => p.classList.remove('is-active'));
        pill.classList.add('is-active');

        if (mode === 'templates') {
          if (options && typeof options.onOpenTemplates === 'function') {
            options.onOpenTemplates();
          } else if (options && typeof options.onClose === 'function') {
            options.onClose();
          }
        } else if (mode === 'assets') {
          if (options && typeof options.onOpenAssets === 'function') {
            options.onOpenAssets();
          } else {
            const contentTab = document.querySelector('.rg-inspector-tab[data-tab="content"]');
            if (contentTab) contentTab.click();
          }
        } else if (mode === 'export') {
          if (options && typeof options.onExport === 'function') {
            options.onExport();
          } else if (typeof window.openExportStudioModal === 'function') {
            window.openExportStudioModal();
          }
        }
      });
    });

    const searchBtn = bar.querySelector('[data-action="search"]');
    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        if (typeof window.openRegaarderGlobalSearch === 'function') {
          window.openRegaarderGlobalSearch();
        } else if (options && typeof options.onOpenTemplates === 'function') {
          options.onOpenTemplates();
        }
      });
    }

    return bar;
  }

  window.openRegaarderGlobalSearch = function openRegaarderGlobalSearch() {
    let modal = document.getElementById('rg-global-search-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'rg-global-search-modal';
      modal.hidden = true;
      modal.innerHTML = `
        <div class="rg-gsearch-dialog" role="dialog" aria-modal="true" aria-label="Global search">
          <div class="rg-gsearch-top">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="search" class="rg-gsearch-input" data-role="gsearch-input" aria-label="Search all libraries" placeholder="Search anything..." /><button type="button" class="rg-gsearch-close" aria-label="Close search">Esc</button>
          </div>
          <div class="rg-gsearch-results" data-role="gsearch-results"></div>
          <footer class="rg-gsearch-footer"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate &nbsp; <kbd>↵</kbd> Open</span><span>All libraries</span></footer>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.hidden = true;
      });
      modal.querySelector('.rg-gsearch-close').onclick = () => { modal.hidden = true; };
      modal.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          modal.hidden = true;
          return;
        }
        const rows = [...modal.querySelectorAll('.rg-gsearch-item')];
        const selected = rows.findIndex(row => row.classList.contains('is-active'));
        if (!rows.length || !['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) return;
        if (event.key === 'Enter' && event.target !== input) return;
        event.preventDefault();
        if (event.key === 'Enter') {
          rows[Math.max(0, selected)].click();
          return;
        }
        const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
        rows.forEach((row, index) => row.classList.toggle('is-active', index === next));
        rows[next].scrollIntoView({ block: 'nearest' });
      });
      const input = modal.querySelector('[data-role="gsearch-input"]');
      if (input) input.addEventListener('input', () => modal.dispatchEvent(new Event('rg:gsearch-render')));

      modal.addEventListener('rg:gsearch-render', () => {
        const q = ((input && input.value) || '').toLowerCase().trim();
        const resultsEl = modal.querySelector('[data-role="gsearch-results"]');
        if (!resultsEl) return;

        const items = [];
        if (typeof EFFECT_TEMPLATES_DATA !== 'undefined') {
          EFFECT_TEMPLATES_DATA.filter((t) => !t.hidden).forEach((t) => {
            const title = t.title || t.id;
            const sub = t.badge || t.category || 'Motion Preset';
            const hay = `${title} ${sub} ${t.description || ''} ${(t.tags || []).join(' ')}`.toLowerCase();
            items.push({
              kind: 'Templates',
              image: t.defaultImage || (typeof window.tplGetSnapshot === 'function' && window.tplGetSnapshot(t.id)),
              title,
              sub,
              search: hay,
              onPick: () => {
                modal.hidden = true;
                if (typeof window.modalSelectTemplateCard === 'function') window.modalSelectTemplateCard(t.id);
                else if (typeof window.openTopTemplateCustomizer === 'function') window.openTopTemplateCustomizer(t);
              }
            });
          });
        }
        if (q && /effect|cinematic|motion|glow|blur/.test(q)) {
          items.push({
            kind: 'Effects',
            title: `Search ${input.value.trim()} effects`,
            sub: 'Browse effects in the editor',
            search: q,
            onPick: () => {
              modal.hidden = true;
              document.querySelector('#modal-tpl-outer-wrapper [data-mode="templates"]')?.click();
              const drawer = document.getElementById('modal-tpl-sidebar-drawer');
              drawer?.querySelector('[data-role="tpl-lib-switcher"]')?.click();
              drawer?.querySelector('[data-lib-id="effects"]')?.click();
              const search = drawer?.querySelector('[data-role="tpl-lib-search"]');
              if (search) {
                search.value = input.value;
                search.dispatchEvent(new Event('input', { bubbles: true }));
                search.focus();
              }
            }
          });
        }
        if (typeof STUDIO_FILTER_PRESETS !== 'undefined') {
          STUDIO_FILTER_PRESETS.forEach(preset => {
            items.push({
              kind: 'Filters & Looks',
              image: typeof getPreviewImageSource === 'function' ? getPreviewImageSource() : '',
              filter: preset.previewCss,
              title: preset.name,
              sub: 'Color grading & visual look',
              search: `${preset.name} ${preset.cat === 'cinema' ? 'cinema youtube cinematic' : preset.cat}`.toLowerCase(),
              onPick: () => {
                modal.hidden = true;
                window.rgOpenFilterModal?.();
                const panel = document.getElementById('cbar-filter-modal');
                panel?.querySelector(`[data-fcat="${CSS.escape(preset.cat)}"]`)?.click();
                const card = panel?.querySelector(`[data-filter-id="${CSS.escape(preset.id)}"]`);
                if (card) {
                  card.tabIndex = -1;
                  card.focus();
                }
              }
            });
          });
        }

        const readRecent = key => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
        const remember = (key, value) => { try { localStorage.setItem(key, JSON.stringify([value, ...readRecent(key).filter(x => x !== value)].slice(0, 5))); } catch {} };
        resultsEl.replaceChildren();
        if (!q) {
          const recent = readRecent('rg-search-recent-items');
          const recentItems = recent.map(title => items.find(item => item.title === title)).filter(Boolean);
          const suggestions = recentItems.length ? recentItems : items.filter(item => item.kind === 'Templates').slice(0, 3);
          items.splice(0, items.length, ...suggestions.map(item => ({ ...item, kind: 'Recently opened' })));
          for (const query of readRecent('rg-search-recent-queries').slice(0, 3)) items.push({ kind: 'Recent searches', title: query, sub: 'Search again', onPick: () => { input.value = query; modal.dispatchEvent(new Event('rg:gsearch-render')); input.focus(); } });
          for (const [label, id] of [['Templates', 'templates'], ['Filters & Looks', 'filters'], ['Effects', 'effects'], ['Transitions', 'transitions']]) items.push({ kind: 'Quick access', title: label, sub: 'Open library', onPick: () => { modal.hidden = true; if (id === 'filters') { window.rgOpenFilterModal?.(); return; } const drawer = document.getElementById('modal-tpl-sidebar-drawer'); if (drawer && getComputedStyle(drawer).display === 'none') document.querySelector('#modal-tpl-outer-wrapper [data-mode="templates"]')?.click(); if (id !== 'templates') { drawer?.querySelector('[data-role="tpl-lib-switcher"]')?.click(); drawer?.querySelector(`[data-lib-id="${id}"]`)?.click(); } } });
        }
        for (const kind of (q ? ['Templates', 'Filters & Looks', 'Effects'] : ['Recently opened', 'Recent searches', 'Quick access'])) {
          const matches = items.filter(item => item.kind === kind && (!q || item.search.includes(q))).slice(0, 10);
          if (!matches.length) continue;
          const heading = document.createElement('h3');
          heading.textContent = kind;
          resultsEl.append(heading);
          for (const item of matches) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'rg-gsearch-item';
            const icon = document.createElement('span');
            icon.className = 'rg-gsearch-kind-icon';
            icon.setAttribute('aria-hidden', 'true');
            if (item.image) {
              const img = document.createElement('img'); img.src = item.image; img.alt = ''; if (item.filter) img.style.filter = item.filter; img.onerror = () => { img.remove(); icon.innerHTML = LUCIDE_ICONS.templatesTop; }; icon.classList.add('has-image'); icon.append(img);
            } else icon.innerHTML = kind === 'Effects' ? LUCIDE_ICONS.effectsTab : kind === 'Filters & Looks' ? LUCIDE_ICONS.lookTab : LUCIDE_ICONS.templatesTop;
            const title = document.createElement('span');
            title.textContent = item.title;
            const subtitle = document.createElement('small');
            subtitle.textContent = /^[^a-z]*[A-Z]/.test(item.sub) ? item.sub.toLowerCase().replace(/^./, c => c.toUpperCase()) : item.sub;
            const copy = document.createElement('span');
            copy.append(title, subtitle);
            const arrow = document.createElement('span');
            arrow.textContent = '↵'; arrow.className = 'rg-gsearch-enter';
            arrow.setAttribute('aria-hidden', 'true');
            button.append(icon, copy, arrow);
            button.onclick = event => {
              event.stopPropagation();
              if (q) remember('rg-search-recent-queries', input.value.trim());
              if (!['Quick access', 'Recent searches'].includes(kind)) remember('rg-search-recent-items', item.title);
              item.onPick();
            };
            resultsEl.append(button);
          }
        }
        const first = resultsEl.querySelector('button');
        if (first) first.classList.add('is-active');
        else resultsEl.textContent = 'No matching templates, filters, or effects.';
      });
    }
    modal.hidden = false;
    const input = modal.querySelector('[data-role="gsearch-input"]');
    if (input) input.value = '';
    modal.dispatchEvent(new Event('rg:gsearch-render'));
    if (input) setTimeout(() => input.focus(), 20);
  };

  function createLeftNavRail(options) {
    const rail = document.createElement('aside');
    rail.className = 'rg-left-rail';

    const topItems = [
      { id: 'home', label: 'Home', icon: LUCIDE_ICONS.home },
      { id: 'studio', label: 'Edit', icon: LUCIDE_ICONS.studio, active: true },
      { id: 'layers', label: 'Scene Layers', icon: LUCIDE_ICONS.layers },
      { id: 'audio', label: 'Audio & Score', icon: LUCIDE_ICONS.audio },
      { id: 'text', label: 'Typography', icon: LUCIDE_ICONS.text },
      { id: 'assets', label: 'Apps & Templates', icon: LUCIDE_ICONS.assets },
      { id: 'effects', label: 'AI & Visual Effects', icon: LUCIDE_ICONS.effects },
      ...(options?.showBackdrops ? [{ id: 'backdrops', label: 'Backdrops', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 5"/><circle cx="16" cy="8" r="1.5"/></svg>' }] : []),
      { id: 'ai', label: 'AI Director Chat', icon: LUCIDE_ICONS.aiDirector, isAI: true },
      { id: 'storyboard', label: 'Storyboard Mode', icon: LUCIDE_ICONS.storyboard, isStoryboard: true }
    ];
    const settingsItem = { id: 'settings', label: 'Controls & Settings', icon: LUCIDE_ICONS.settings, isBottom: true };
    const items = [...topItems, settingsItem];

    let html = '';
    items.forEach((item) => {
      if (item.isAI) html += '<div class="rg-rail-divider" aria-hidden="true"></div>';
      html += `
        <button type="button" class="rg-rail-btn ${item.active ? 'is-active' : ''} ${item.isAI ? 'rg-rail-btn-ai' : ''} ${item.isStoryboard ? 'rg-rail-btn-storyboard' : ''} ${item.isBottom ? 'rg-rail-btn-bottom' : ''}" data-rail="${item.id}" data-tooltip="${item.label}" aria-label="${item.label}">
          ${item.icon}
        </button>
      `;
    });

    rail.innerHTML = html;

    const setActiveRail = (targetId) => {
      rail.querySelectorAll('.rg-rail-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-rail') === targetId);
      });
    };

    function toggleInlineStoryboardMode(forceOpen) {
      const studioBody = rail.closest('.rg-studio-body');
      const stageContainer = studioBody?.querySelector('#tpl-modal-preview-stage-container, #magnates-bp-stage, .rg-stage-frame');
      if (!stageContainer) return;
      let sbHost = stageContainer.querySelector('.rg-inline-storyboard-host');
      const isCurrentlyOpen = !!(sbHost && sbHost.style.display !== 'none');
      const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !isCurrentlyOpen;

      if (nextOpen) {
        if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.close === 'function') {
          const shell = studioBody?.querySelector('.rg-inspector-shell');
          window.RegaarderAIDirector.close(shell);
        }
        if (!sbHost) {
          sbHost = document.createElement('div');
          sbHost.className = 'rg-inline-storyboard-host';
          sbHost.style.cssText = 'position:absolute;inset:0;z-index:60;background:#0B0B0E;display:flex;flex-direction:column;border-radius:inherit;overflow:hidden;';
          stageContainer.appendChild(sbHost);
        }
        sbHost.style.display = 'flex';
        studioBody?.classList.add('is-sketch-workspace');
        document.getElementById('rg-stage-backdrop-toolbar')?.remove();
        if (window.RegaarderStoryboardSketch && typeof window.RegaarderStoryboardSketch.openInline === 'function') {
          const topbarHostEl = studioBody?.querySelector('#tpl-modal-stage-toolbar') || stageContainer.previousElementSibling;
          const sidebarHostEl = studioBody?.querySelector('.rg-inspector-shell');
          window.RegaarderStoryboardSketch.openInline(sbHost, {
            topbarHostEl,
            sidebarHostEl,
            onSaveAndBack: () => toggleInlineStoryboardMode(false)
          });
        }
        setActiveRail('storyboard');
      } else {
        if (window.RegaarderStoryboardSketch && typeof window.RegaarderStoryboardSketch.closeInline === 'function') {
          window.RegaarderStoryboardSketch.closeInline();
        }
        if (sbHost) sbHost.style.display = 'none';
        studioBody?.classList.remove('is-sketch-workspace');
        if (window.RegaarderAIDirector?.isOpen?.()) {
          setActiveRail('ai');
        } else {
          setActiveRail('edit');
        }
      }
    }

    function openSceneLayers() {
      const body=rail.closest('.rg-studio-body');if(!body)return;
      let drawer=body.querySelector('.rg-scene-layer-drawer');
      if(drawer){drawer.remove();return;}
      drawer=document.createElement('section');drawer.className='rg-scene-layer-drawer';drawer.setAttribute('aria-label','Scene layers');
      drawer.innerHTML='<header><strong>Scene layers</strong><button type="button" data-close aria-label="Close layers">×</button></header><p>Select a layer to edit it. Available actions depend on the template.</p><div data-layer-list></div><button type="button" data-cutout>Create cutout</button>';
      body.appendChild(drawer);drawer.querySelector('[data-close]').onclick=()=>drawer.remove();
      const list=drawer.querySelector('[data-layer-list]');
      let selectedDeviceLayer=null;
      const render=()=>{
        if(!drawer.isConnected)return;list.replaceChildren();
        const rows=[...body.querySelectorAll('[data-device-layer]')];
        if(rows.length){for(const source of rows){
          const row=document.createElement('div');row.className='rg-scene-layer-row';
          const name=document.createElement('button');name.type='button';name.className='rg-scene-layer-name';name.textContent=source.querySelector('strong')?.textContent||source.dataset.deviceLayer;name.onclick=()=>{selectedDeviceLayer=source;list.querySelectorAll('.rg-scene-layer-row').forEach(el=>el.classList.remove('is-selected'));row.classList.add('is-selected');};
          const replace=document.createElement('button');replace.type='button';replace.textContent='Replace';replace.onclick=()=>source.querySelector('[data-replace]')?.click();
          const toggle=document.createElement('button');toggle.type='button';toggle.textContent=source.querySelector('[data-toggle]')?.textContent||'Hide';toggle.onclick=()=>{source.querySelector('[data-toggle]')?.click();toggle.textContent=source.querySelector('[data-toggle]')?.textContent||'Hide';};
          row.append(name,replace,toggle);list.append(row);
        }} else {
          const found=new Map();body.querySelectorAll('#tpl-modal-preview-stage [data-object-key]').forEach(el=>{const key=el.dataset.objectKey;if(key&&!found.has(key))found.set(key,el);});
          for(const [key,source] of found){const b=document.createElement('button');b.type='button';b.className='rg-scene-layer-select';b.textContent=key.replace(/[-_]/g,' ');b.onclick=()=>source.dispatchEvent(new MouseEvent('click',{bubbles:true}));list.append(b);}
          if(!found.size){const p=document.createElement('p');p.textContent='This template does not expose individual layers here. Open its Content inspector to edit the scene.';list.append(p);}
        }
      };
      drawer.querySelector('[data-cutout]').onclick=()=>{
        if(selectedDeviceLayer){
          const key=selectedDeviceLayer.dataset.deviceLayer,src=selectedDeviceLayer.querySelector('.wf-thumb img')?.src,active=window.topCustomizerState?.currentTpl?.id;
          if(!src||!active){window.showTextTimingAlert?.('Select an image layer first.','info');return;}
          if(typeof window.openCutoutTraceEditor==='function') window.openCutoutTraceEditor(src, result=>{if(result?.cutoutDataUrl)window.tplSetContextualData?.(active,{[key]:result.cutoutDataUrl,...(active==='living-photograph' && key==='screenUrl'?{livingScene:'custom',screenType:'image'}:{})});});
          return;
        }
        const selected=body.querySelector('#tpl-modal-preview-stage [data-object-key].is-selected, #tpl-modal-preview-stage [data-object-key][aria-selected="true"]');
        if(window.RegaarderCutoutStudio?.openForSelection) window.RegaarderCutoutStudio.openForSelection({contextType:'template',objectKey:selected?.dataset.objectKey||'image',objectName:selected?.dataset.objectKey||'Image',variant:'media',anchorElement:selected||body.querySelector('#tpl-modal-preview-stage')});
        else window.openCutoutTraceEditor?.();
      };
      requestAnimationFrame(render);
    }

    rail.querySelectorAll('.rg-rail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-rail');
        if (id === 'home') {
          toggleInlineStoryboardMode(false);
          if (window.RegaarderContextualToolbar) window.RegaarderContextualToolbar.hide();
          if (typeof window.deselectMagnatesBPLayer === 'function') window.deselectMagnatesBPLayer();
          if (options && typeof options.onClose === 'function') options.onClose();
          return;
        }
        if (id === 'storyboard') {
          toggleInlineStoryboardMode();
          return;
        }
        if (id === 'ai') {
          toggleInlineStoryboardMode(false);
          const shell = rail.closest('.rg-studio-body')?.querySelector('.rg-inspector-shell');
          if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.toggle === 'function') {
            window.RegaarderAIDirector.toggle(shell);
          }
          return;
        }
        if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.close === 'function') {
          const shell = rail.closest('.rg-studio-body')?.querySelector('.rg-inspector-shell');
          window.RegaarderAIDirector.close(shell);
        }
        setActiveRail(id);

        if (id === 'settings') {
          const advTrigger = document.querySelector('.rg-inline-advanced-trigger');
          if (advTrigger) advTrigger.click();
        }

        if (options && typeof options.onSelectRail === 'function') {
          options.onSelectRail(id);
        }
        if (id === 'layers') openSceneLayers();
        else rail.closest('.rg-studio-body')?.querySelector('.rg-scene-layer-drawer')?.remove();
      });
    });

    return rail;
  }

  function createSceneToolbar(options) {
    const toolbar = document.createElement('div');
    toolbar.className = 'rg-scene-toolbar';
    toolbar.innerHTML = `
      <div class="rg-scene-toolbar-left" style="display:flex;align-items:center;gap:10px;">
        <span style="width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;color:#AEABB8;flex-shrink:0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4"/></svg>
        </span>
        <h2 class="rg-scene-title" style="font-size:14px;font-weight:600;color:#EDEBF2;margin:0;">${(options && options.title) || 'Scene Editor'}</h2>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#AEABB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
      <div class="rg-scene-toolbar-center" ${options && options.hidePager ? 'style="display:none;"' : ''}>
        <span class="rg-scene-counter-icon">${LUCIDE_ICONS.sceneTray}</span>
        <span class="rg-scene-counter-text">${(options && options.counterText) || 'Scene 6 of 6'}</span>
        <div class="rg-scene-pager-group">
          <button type="button" class="rg-scene-pager-btn" data-action="prev-scene" title="Previous Scene">${LUCIDE_ICONS.chevronLeft}</button>
          <button type="button" class="rg-scene-pager-btn" data-action="next-scene" title="Next Scene">${LUCIDE_ICONS.chevronRight}</button>
        </div>
      </div>
      <div class="rg-scene-toolbar-right">
        <button type="button" class="rg-btn-secondary" data-action="invite-access" title="Invite collaborators & manage access">
          ${LUCIDE_ICONS.userPlus}
          <span>Invite</span>
        </button>
        <button type="button" class="rg-btn-secondary" data-action="turn-into-template">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.5"/><rect x="3" y="11" width="6" height="9" rx="1.5"/><rect x="11" y="11" width="10" height="9" rx="1.5"/></svg>
          <span>Turn into template</span>
        </button>
        <button type="button" class="rg-btn-secondary" data-action="export-direct" title="Commit sequence and open Export">
          <span>Export</span>
        </button>
        <button type="button" class="rg-btn-primary" data-action="apply-to-timeline">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          <span>Apply to timeline</span>
        </button>
      </div>
    `;

    const prevBtn = toolbar.querySelector('[data-action="prev-scene"]');
    if (prevBtn && options && typeof options.onPrevScene === 'function') {
      prevBtn.addEventListener('click', options.onPrevScene);
    }

    const nextBtn = toolbar.querySelector('[data-action="next-scene"]');
    if (nextBtn && options && typeof options.onNextScene === 'function') {
      nextBtn.addEventListener('click', options.onNextScene);
    }

    toolbar.querySelector('[data-action="invite-access"]')?.addEventListener('click', (e) => {
      if (options && typeof options.onInvite === 'function') {
        options.onInvite(e);
      } else if (typeof window.openGlobalShareModal === 'function') {
        window.openGlobalShareModal(e);
      }
    });

    toolbar.querySelector('[data-action="turn-into-template"]').addEventListener('click', () => {
      if (options && typeof options.onTurnIntoTemplate === 'function') {
        options.onTurnIntoTemplate();
      } else if (typeof window.openSaveAsTemplateModal === 'function') {
        window.openSaveAsTemplateModal();
      }
    });

    toolbar.querySelector('[data-action="apply-to-timeline"]').addEventListener('click', () => {
      if (options && typeof options.onApply === 'function') options.onApply();
    });
    toolbar.querySelector('[data-action="export-direct"]')?.addEventListener('click', () => {
      if (options && typeof options.onExportDirect === 'function') options.onExportDirect();
      else if (typeof window.exportTopCustomizerDirectly === 'function') window.exportTopCustomizerDirectly();
    });

    toolbar.querySelector('[data-action="more"]')?.addEventListener('click', () => {
      if (options && typeof options.onMore === 'function') options.onMore();
    });

    return toolbar;
  }

  function createUnifiedPlaybackBar(options) {
    const bar = document.createElement('div');
    bar.className = 'rg-playback-bar';
    bar.innerHTML = `
      <button type="button" class="rg-play-circle-btn" data-action="toggle-play" title="Play / Pause">
        ${LUCIDE_ICONS.play}
      </button>
      <span class="rg-timecode-text" data-role="timecode">0:01 / 0:05</span>
      <div class="rg-scrubber-area" data-role="scrubber">
        <div class="rg-scrubber-track">
          <div class="rg-scrubber-fill" data-role="scrubber-fill" style="width: 30%;"></div>
        </div>
      </div>
      <div class="rg-playback-right">
        <div class="rg-volume-wrap">
          <button type="button" class="rg-playback-icon-btn" data-action="mute" title="Mute / Unmute">
            ${LUCIDE_ICONS.volume}
          </button>
          <input type="range" class="rg-volume-slider" min="0" max="100" value="80" title="Volume">
        </div>
        <button type="button" class="rg-playback-icon-btn" data-action="fullscreen" title="Fullscreen Preview">
          ${LUCIDE_ICONS.maximize}
        </button>
      </div>
    `;

    const playBtn = bar.querySelector('[data-action="toggle-play"]');
    let playing = true;
    playBtn.addEventListener('click', () => {
      if (options && typeof options.onTogglePlay === 'function') {
        const state = options.onTogglePlay();
        if (typeof state === 'boolean') playing = state;
        else playing = !playing;
      } else {
        playing = !playing;
      }
      playBtn.innerHTML = playing ? LUCIDE_ICONS.pause : LUCIDE_ICONS.play;
    });

    const scrubber = bar.querySelector('[data-role="scrubber"]');
    const fill = bar.querySelector('[data-role="scrubber-fill"]');
    scrubber.addEventListener('click', (e) => {
      const rect = scrubber.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      fill.style.width = `${Math.round(pct * 100)}%`;
      if (options && typeof options.onSeek === 'function') options.onSeek(pct);
    });

    const volSlider = bar.querySelector('.rg-volume-slider');
    volSlider.addEventListener('input', () => {
      if (options && typeof options.onVolume === 'function') {
        options.onVolume(parseFloat(volSlider.value) / 100);
      }
    });

    const fsBtn = bar.querySelector('[data-action="fullscreen"]');
    fsBtn.addEventListener('click', () => {
      if (options && typeof options.onFullscreen === 'function') options.onFullscreen();
    });

    return bar;
  }

  /* --------------------------------------------------------------------------
     3. CUSTOM LOOK PRESET SAVING ENGINE (LocalStorage + Default Curated Presets)
     -------------------------------------------------------------------------- */
  const CUSTOM_LOOK_STORAGE_KEY = 'regaarder_studio_custom_looks_v1';

  const DEFAULT_LOOK_PRESETS = [
    { id: 'pure_white', name: 'Pure Studio', swatch: '#F8FAFC', filter: 'contrast(1.04) brightness(1.04)' },
    { id: 'obsidian', name: 'Obsidian Noir', swatch: '#4C1D95', filter: 'contrast(1.18) brightness(0.92) saturate(1.12)' },
    { id: 'warm_editorial', name: 'Warm Editorial', swatch: '#F59E0B', filter: 'sepia(0.16) contrast(1.08) brightness(1.02)' },
    { id: 'cyber_violet', name: 'Cyber Violet', swatch: '#8B5CF6', filter: 'hue-rotate(8deg) contrast(1.14) saturate(1.25)' }
  ];

  function loadSavedLookPresets() {
    try {
      const raw = localStorage.getItem(CUSTOM_LOOK_STORAGE_KEY);
      const custom = raw ? JSON.parse(raw) : [];
      return [...DEFAULT_LOOK_PRESETS, ...custom];
    } catch (e) {
      return [...DEFAULT_LOOK_PRESETS];
    }
  }

  function saveCustomLookPreset(name, filterValue) {
    try {
      const raw = localStorage.getItem(CUSTOM_LOOK_STORAGE_KEY);
      const custom = raw ? JSON.parse(raw) : [];
      const newPreset = {
        id: 'custom_' + Date.now(),
        name: name || ('Look ' + (custom.length + 1)),
        swatch: '#A855F7',
        filter: filterValue || 'contrast(1.12) saturate(1.15)'
      };
      custom.push(newPreset);
      localStorage.setItem(CUSTOM_LOOK_STORAGE_KEY, JSON.stringify(custom));
      return newPreset;
    } catch (e) {
      return null;
    }
  }

  function createLookPresetsCard(stageElementGetter) {
    const card = document.createElement('div');
    card.className = 'rg-inspector-section';

    function renderChips(activeId) {
      const presets = loadSavedLookPresets();
      const activePreset = presets.find((p) => p.id === activeId) || presets[0] || { name: 'Pure Studio', filter: 'none' };
      card.innerHTML = `
        <div class="rg-custom-presets-wrap rg-look-presets-flat">
          <div class="rg-custom-presets-header" style="margin-bottom:8px;">
            <span class="rg-section-title" style="font-size:13px;font-weight:600;color:#EDEBF2;letter-spacing:0;">Look presets</span>
            <details class="rm-picker-actions"><summary aria-label="Look preset actions" style="background:transparent;border:none;color:#AEABB8;">⋯</summary><div><button type="button" data-action="save-look">Save current look</button></div></details>
          </div>
          <div class="rg-custom-preset-chips">
            ${presets.map((p) => `
              <button type="button" class="rg-preset-chip ${p.id === activeId ? 'is-active' : ''}" data-preset-id="${p.id}" data-filter="${p.filter}" aria-pressed="${p.id === activeId}">
                <span class="rm-visual-sample rm-look-sample" aria-hidden="true"></span>
                <span>${p.name}</span>
              </button>
            `).join('')}
          </div>
          <div class="rg-look-object-preview" data-role="look-style-preview">
            <div class="rg-look-object-stage" style="filter:${activePreset.filter || 'none'};">
              <div class="rg-look-object-shadow"></div>
              <div class="rg-look-object-doc">
                <div class="rg-look-object-doc-title">TERM SHEET</div>
                <div class="rg-look-object-doc-lines">
                  <span></span><span></span><span></span><span></span>
                </div>
                <svg class="rg-look-object-doc-sig" viewBox="0 0 64 16" fill="none" aria-hidden="true">
                  <path d="M2 12C8 4 12 13 18 7C23 2 27 12 34 8C40 4 46 11 58 6" stroke="#2D4A9E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
            </div>
            <div class="rg-look-object-footer">
              <span>Style preview</span>
              <span class="rg-look-object-expand" aria-hidden="true">⤢</span>
            </div>
          </div>
          <div class="rg-field-row-2" data-role="save-look-form" style="display:none; margin-top:4px;">
            <input type="text" class="rg-input" data-role="look-name-input" placeholder="Preset name (e.g. Neon Film)">
            <button type="button" class="rg-btn-primary" data-action="confirm-save-look" style="justify-content:center;">Save</button>
          </div>
        </div>
      `;

      const choices=[...card.querySelectorAll('.rg-preset-chip')];
      for(const choice of choices){
        choice.querySelector('.rm-look-sample').style.filter=choice.dataset.filter;
      }
      window.tplMountVisualPicker?.(card.querySelector('.rg-custom-preset-chips'),choices,{placeholder:'Choose a look',subtitle:'Look preset'});
      const previewStage = card.querySelector('.rg-look-object-stage');
      choices.forEach((chip) => {
        chip.addEventListener('click', () => {
          card.querySelectorAll('.rg-preset-chip').forEach((c) => c.classList.remove('is-active'));
          chip.classList.add('is-active');
          for(const choice of choices) choice.setAttribute('aria-pressed',String(choice===chip));
          const filter = chip.getAttribute('data-filter');
          if (previewStage) previewStage.style.filter = filter || 'none';
          const stage = typeof stageElementGetter === 'function' ? stageElementGetter() : null;
          if (stage) stage.style.filter = filter;
        });
      });

      const saveBtn = card.querySelector('[data-action="save-look"]');
      const saveForm = card.querySelector('[data-role="save-look-form"]');
      const nameInput = card.querySelector('[data-role="look-name-input"]');
      const confirmBtn = card.querySelector('[data-action="confirm-save-look"]');

      saveBtn.addEventListener('click', () => {
        saveBtn.closest('details').open=false;
        saveForm.style.display = saveForm.style.display === 'none' ? 'grid' : 'none';
        if (saveForm.style.display !== 'none') nameInput.focus();
      });

      confirmBtn.addEventListener('click', () => {
        const val = nameInput.value.trim();
        if (!val) return;
        const stage = typeof stageElementGetter === 'function' ? stageElementGetter() : null;
        const currentFilter = (stage && stage.style.filter) ? stage.style.filter : 'contrast(1.1) saturate(1.18)';
        const created = saveCustomLookPreset(val, currentFilter);
        if (created) renderChips(created.id);
      });
    }

    renderChips('pure_white');
    return card;
  }

  /* --------------------------------------------------------------------------
     4. PART A: 6-SCENE MAGNATES BLUEPRINT SUITE (#modal-magnates-paper-blueprint-suite)
        Schema-Driven 4-Tab Contextual Inspector for All 6 Scenes
     -------------------------------------------------------------------------- */
  const BLUEPRINT_SCENE_META = {
    'brand_wavy_intro': {
      index: 1,
      title: 'Cinematic Brand Logo Hook & Wavy Typography',
      duration: '0:03'
    },
    'products_unfurl': {
      index: 2,
      title: 'Concentric Plates & Product Price Unfurl',
      duration: '0:02'
    },
    'globe_wavy_nothing': {
      index: 3,
      title: 'Spinning 3D Earth Globe & Wavy Headline',
      duration: '0:03'
    },
    'dual_silhouette': {
      index: 4,
      title: '$1,000,000 Dual Silhouette Cutout Reveal',
      duration: '0:05'
    },
    'article_capitol_zoom': {
      index: 5,
      title: 'Editorial Article Highlight & Capitol Trackback',
      duration: '0:04'
    },
    'room_spawn': {
      index: 5,
      title: 'Editorial Article Highlight & Capitol Trackback',
      duration: '0:04'
    },
    'printer_glitch_card': {
      index: 1,
      title: 'Ch 1 (0:00–0:19): Studio Printer, 0:05 Light-Slit Unfold & LCD Warning',
      duration: '0:19'
    },
    'hp_ch2_block_earth': {
      index: 2,
      title: 'Ch 2 (0:19–0:40): Block Cartridge UI, Glowing HP Logo & Orbital Earth',
      duration: '0:21'
    },
    'hp_ch3_smart_tank_razor': {
      index: 3,
      title: 'Ch 3 (0:40–1:04): Smart Tank 7000 Split & Razor-and-Blades Pricing Cards',
      duration: '0:24'
    },
    'hp_ch4_petapixel_ceo': {
      index: 4,
      title: 'Ch 4 (1:04–1:30): PetaPixel CEO "Bad Investment" Article & CNBC HPQ Chart',
      duration: '0:26'
    },
    'hp_ch5_supplies_phone': {
      index: 5,
      title: 'Ch 5 (1:30–2:02): Original HP Supplies 5-Cartridge Lineup & Mobile Store Scroll',
      duration: '0:32'
    },
    'hp_ch6_isometric_chips': {
      index: 6,
      title: 'Ch 6 (2:02–2:58): 3D Isometric Skyscraper/Factory Islands & Cartridge Chips',
      duration: '0:56'
    },
    'hp_ch7_accc_firmware': {
      index: 7,
      title: 'Ch 7 (2:58–3:27): ACCC Press Release & Firmware Update "Non-HP Chip" Lockout',
      duration: '0:29'
    },
    'hp_ch8_cat_attack_cve': {
      index: 8,
      title: 'Ch 8 (3:27–4:00): CAT-ATTACK.BAT Green CRT Terminal & CVE-2022-28722 Article',
      duration: '0:33'
    },
    'hp_ch9_microchip_instant_ink': {
      index: 9,
      title: 'Ch 9 (4:00–4:49): Glowing Silicon Microchip, Dynamic Security & Instant Ink Holograms',
      duration: '0:49'
    },
    'hp_ch10_500m_neon_lock': {
      index: 10,
      title: 'Ch 10 (4:49–6:30): Usage Bar Chart, CRN $500M Article & Neon Remote Cartridge Lock',
      duration: '1:41'
    },
    'hp_full_6m30s_doc': {
      index: 1,
      title: 'HP Printer Opening',
      duration: '0:19'
    },
    'full_story_flow': {
      index: 1,
      title: 'Full 6-Scene Documentary Blueprint Sequence',
      duration: '0:22'
    }
  };

  const BLUEPRINT_SCENE_ORDER = [
    'printer_glitch_card',
    'hp_ch2_block_earth',
    'hp_ch3_smart_tank_razor',
    'hp_ch4_petapixel_ceo',
    'hp_ch5_supplies_phone',
    'hp_ch6_isometric_chips',
    'hp_ch7_accc_firmware',
    'hp_ch8_cat_attack_cve',
    'hp_ch9_microchip_instant_ink',
    'hp_ch10_500m_neon_lock'
  ];

  function triggerBlueprintRender() {
    if (typeof window.renderMagnatesBpCurrentFrame === 'function') {
      window.renderMagnatesBpCurrentFrame();
    } else if (typeof window.magnatesBpRequestRender === 'function') {
      window.magnatesBpRequestRender();
    }
  }

  function getBpParams() {
    if (typeof window.magnatesBpParams === 'object' && window.magnatesBpParams) {
      return window.magnatesBpParams;
    }
    window.magnatesBpParams = {};
    return window.magnatesBpParams;
  }

  function readDomVal(id, fallback) {
    const el = document.getElementById(id);
    return el && typeof el.value === 'string' && el.value.length > 0 ? el.value : fallback;
  }

  function readDomChecked(id, fallback) {
    const el = document.getElementById(id);
    return el && typeof el.checked === 'boolean' ? el.checked : fallback;
  }

  function writeDomVal(id, val) {
    const el = document.getElementById(id);
    if (el && el.value !== String(val)) {
      el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function writeDomChecked(id, checked) {
    const el = document.getElementById(id);
    if (el && el.checked !== Boolean(checked)) {
      el.checked = Boolean(checked);
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function buildBlueprintSceneInspector(sceneKey, panes, advSubEl, advDrawer) {
    const p = getBpParams();
    panes.content.innerHTML = '';
    panes.motion.innerHTML = '';
    panes.look.innerHTML = '';
    panes.effects.innerHTML = '';
    if (advDrawer) advDrawer.innerHTML = '';

    const curBgDarkGlobal = parseFloat(readDomVal('magnates-bp-bg-darkness', '88'));
    const curZ0Color = readDomVal('magnates-bp-z0-color', '#1a0b2e');
    const curZ0GlowSpread = parseFloat(readDomVal('magnates-bp-z0-glow-spread', '55'));
    const curCreatorProfile = readDomVal('magnates-bp-creator-style-select', 'custom');

    const createGlobalAtmosphereLookCard = () => {
      const card = document.createElement('div');
      card.className = 'rg-inspector-section';
      card.innerHTML = `
        <div class="rg-section-header">
          <span class="rg-section-title">Creator Grade & Environment</span>
          <span class="rg-section-subtitle">Apply signature documentary grading and 3D stage lighting.</span>
        </div>
        <div class="rg-field-group">
          <label class="rg-field-label">Creator Style Profile</label>
          <select class="rg-input" data-select-target="magnates-bp-creator-style-select">
            <option value="custom" ${curCreatorProfile === 'custom' ? 'selected' : ''}>Custom / Manual Calibration</option>
            <option value="magnates" ${curCreatorProfile === 'magnates' ? 'selected' : ''}>Magnates Media (High-Contrast Red/Noir)</option>
            <option value="james_jani" ${curCreatorProfile === 'james_jani' ? 'selected' : ''}>James Jani (WarmAmber Documentary)</option>
            <option value="johnny_harris" ${curCreatorProfile === 'johnny_harris' ? 'selected' : ''}>Johnny Harris (Tactical Map & Paper)</option>
            <option value="coldfusion" ${curCreatorProfile === 'coldfusion' ? 'selected' : ''}>ColdFusion (Cyber Cyan & Violet)</option>
            <option value="vox" ${curCreatorProfile === 'vox' ? 'selected' : ''}>Vox Editorial (Clean Newsprint & Marker)</option>
          </select>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">3D Stage Atmosphere</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-z0-color" value="${curZ0Color}">
            <span class="rg-color-hex">${curZ0Color.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-swatch-strip">
          ${['#1a0b2e', '#09192f', '#2a080c', '#062419', '#2b1b06', '#0a0a0f'].map((hex) => `
            <button type="button" class="rg-swatch-chip" style="background:${hex};" data-swatch-color="${hex}" data-swatch-target="magnates-bp-z0-color" title="${hex}"></button>
          `).join('')}
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Radial Glow Spread</span>
            <span class="rg-slider-val" data-val="z0GlowSpread_${sceneKey}">${curZ0GlowSpread}%</span>
          </div>
          <input type="range" class="rg-range" min="0" max="100" step="1" value="${curZ0GlowSpread}" data-dom-target="magnates-bp-z0-glow-spread" data-slider="z0GlowSpread_${sceneKey}" data-unit="%">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Backdrop Vignette Darkness</span>
            <span class="rg-slider-val" data-val="bgDarkGlobal_${sceneKey}">${curBgDarkGlobal}%</span>
          </div>
          <input type="range" class="rg-range" min="20" max="100" step="2" value="${curBgDarkGlobal}" data-dom-target="magnates-bp-bg-darkness" data-slider="bgDarkGlobal_${sceneKey}" data-unit="%">
        </div>
      `;
      return card;
    };

    if (sceneKey === 'printer_glitch_card') {
      if (advSubEl) advSubEl.textContent = 'Comparison cards, keyframe timing, and custom shapes.';

      const curThumbEl = document.getElementById('magnates-bp-thumb-printer-card');
      const isRemoved = p.printerCardImgRemoved === true;
      const curThumbSrc = isRemoved
        ? ''
        : ((curThumbEl && curThumbEl.getAttribute('src')) || p.printerCardImgUrl || '/printer_card_thumb.png');
      const curTitle = readDomVal('magnates-bp-input-printer-title', p.printerCardTitle || 'Wireless Color All-in-One Printer');
      const curSeries = readDomVal('magnates-bp-input-printer-series', p.printerCardSeries || 'PRO SERIES // WIRELESS INKJET');
      const curSalePrice = readDomVal('magnates-bp-input-printer-discount', p.printerCardPrice || '$99.99');
      const curOldPrice = readDomVal('magnates-bp-input-printer-price', p.printerCardOldPrice || '$149.99');
      const curStock = readDomVal('magnates-bp-input-printer-stock', p.printerCardStock || 'In Stock - Ships Today');
      const curCta = readDomVal('magnates-bp-input-printer-cta', p.printerCardCta || 'Add to Cart');
      const curStars = typeof p.printerCardStarCount === 'number' ? p.printerCardStarCount : 5;

      // SCENE 6: Matches Reference Image 2 Pixel-for-Pixel + Hover/Tap Zoom with Replace & Remove + Series & Stock fields
      const productCard = document.createElement('div');
      productCard.className = 'rg-inspector-section';
      productCard.setAttribute('data-sync-target', 'card');
      productCard.innerHTML = `
        <div class="rg-section-header">
          <span class="rg-section-title">Product Card</span>
          <span class="rg-section-subtitle">Edit the product details and call to action.</span>
        </div>
        <div class="rg-product-card-grid">
          <div class="rg-product-large-thumb ${!curThumbSrc ? 'is-empty' : ''}" data-role="large-product-thumb" title="Hover or tap to Replace or Remove product image">
            <img id="rg-bp-card-thumb-preview" src="${curThumbSrc || '/printer_card_thumb.png'}" style="${!curThumbSrc ? 'display:none;' : ''}" onerror="this.style.display='none'" alt="Product">
            <span class="rg-product-thumb-empty-hint">No Image<br>Tap to Add</span>
            <div class="rg-product-thumb-overlay">
              <button type="button" class="rg-thumb-action-btn rg-thumb-action-replace" data-action="replace-card-image">
                ${LUCIDE_ICONS.imageIcon}
                <span>Replace</span>
              </button>
              <button type="button" class="rg-thumb-action-btn rg-thumb-action-remove" data-action="remove-card-image">
                ${LUCIDE_ICONS.trash}
                <span>Remove</span>
              </button>
            </div>
            <input type="file" accept="image/*" data-role="local-thumb-file-input" style="display:none;">
          </div>
          <div class="rg-product-fields-col">
            <div class="rg-field-group">
              <label class="rg-field-label">Product Name</label>
              <input type="text" class="rg-input" data-dom-target="magnates-bp-input-printer-title" data-bind="printerCardTitle" value="${curTitle.replace(/"/g, '&quot;')}">
            </div>
            <div class="rg-field-row-2">
              <div class="rg-field-group">
                <label class="rg-field-label">Price</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-printer-discount" data-bind="printerCardPrice" value="${curSalePrice.replace(/"/g, '&quot;')}">
              </div>
              <div class="rg-field-group">
                <label class="rg-field-label">Original Price</label>
                <input type="text" class="rg-input rg-input-muted" data-dom-target="magnates-bp-input-printer-price" data-bind="printerCardOldPrice" value="${curOldPrice.replace(/"/g, '&quot;')}">
              </div>
            </div>
            <div class="rg-field-row-2">
              <div class="rg-field-group">
                <label class="rg-field-label">Rating</label>
                <div class="rg-rating-stars-open" data-role="rating-stars">
                  ${[1, 2, 3, 4, 5].map((n) => `
                    <button type="button" class="rg-star-btn ${n > curStars ? 'is-dim' : ''}" data-star="${n}" title="${n} Stars">${LUCIDE_ICONS.star}</button>
                  `).join('')}
                </div>
              </div>
              <div class="rg-field-group">
                <label class="rg-field-label">Button Text</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-printer-cta" data-bind="printerCardCta" value="${curCta.replace(/"/g, '&quot;')}">
              </div>
            </div>
          </div>
        </div>
        <div class="rg-field-row-2" style="margin-top:4px;">
          <div class="rg-field-group">
            <label class="rg-field-label">Series Picker</label>
            <select class="rg-select" data-dom-target="magnates-bp-input-printer-series" data-bind="printerCardSeries">
              ${[
                { val: 'PREMIUM SERIES', label: 'PREMIUM SERIES' },
                { val: 'PRO SERIES // WIRELESS INKJET', label: 'PRO SERIES // WIRELESS' },
                { val: 'STUDIO SERIES // LASER PRO', label: 'STUDIO SERIES // LASER' },
                { val: 'HOME OFFICE // ALL-IN-ONE', label: 'HOME OFFICE // ALL-IN-ONE' },
                { val: 'CREATOR // PHOTO EDITION', label: 'CREATOR // PHOTO EDITION' }
              ].map((opt) => `
                <option value="${opt.val}" ${curSeries.toUpperCase().includes(opt.label.split(' ')[0]) ? 'selected' : ''}>${opt.label}</option>
              `).join('')}
            </select>
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Stock Badge</label>
            <div class="rg-stock-input-wrap">
              <span class="rg-stock-status-dot"></span>
              <input type="text" class="rg-input" data-dom-target="magnates-bp-input-printer-stock" data-bind="printerCardStock" value="${curStock.replace(/"/g, '&quot;')}">
            </div>
          </div>
        </div>
      `;

      // Quick Style Card with 4 realistic material preview swatches (Clean | Glass | Glow | Outline)
      const activeStyle = p.printerCardQuickStyle || 'clean';
      const quickStyleCard = document.createElement('div');
      quickStyleCard.className = 'rg-inspector-section';
      quickStyleCard.innerHTML = `
        <div class="rg-section-header">
          <div class="rg-section-title-row">
            <span class="rg-section-caret">${LUCIDE_ICONS.chevronRight}</span>
            <span class="rg-section-title">Quick Style</span>
          </div>
        </div>
        <div class="rg-style-cards-grid">
          ${[
            { id: 'clean', label: 'Clean', cls: 'is-clean' },
            { id: 'glass', label: 'Glass', cls: 'is-glass' },
            { id: 'glow', label: 'Glow', cls: 'is-glow' },
            { id: 'outline', label: 'Outline', cls: 'is-outline' }
          ].map((st) => `
            <button type="button" class="rg-style-card ${activeStyle === st.id ? 'is-active' : ''}" data-style-preset="${st.id}">
              <span class="rg-style-card-check">${LUCIDE_ICONS.check}</span>
              <div class="rg-style-card-preview ${st.cls}">
                <div class="rg-mini-card"></div>
              </div>
              <span class="rg-style-card-name">${st.label}</span>
            </button>
          `).join('')}
        </div>
      `;

      // Card Animation section (Side-by-side Smooth Reveal wand dropdown + Speed: Slow | Normal | Fast)
      const activeAnim = p.printerCardAnimPreset || 'smooth_reveal';
      const activeSpeed = p.printerCardSpeedPreset || 'normal';
      const cardAnimSection = document.createElement('div');
      cardAnimSection.className = 'rg-inspector-section';
      cardAnimSection.innerHTML = `
        <div class="rg-section-header">
          <div class="rg-section-title-row">
            <span class="rg-section-caret">${LUCIDE_ICONS.chevronRight}</span>
            <span class="rg-section-title">Card Animation</span>
          </div>
          <span class="rg-section-subtitle">How the card appears and moves.</span>
        </div>
        <div class="rg-card-anim-row">
          <div class="rg-anim-select-wrap">
            <span class="rg-anim-select-icon">${LUCIDE_ICONS.wand}</span>
            <select class="rg-anim-select" data-role="card-anim-select">
              <option value="smooth_reveal" ${activeAnim === 'smooth_reveal' ? 'selected' : ''}>Smooth Reveal</option>
              <option value="spring_pop" ${activeAnim === 'spring_pop' ? 'selected' : ''}>Spring Pop</option>
              <option value="glitch_snap" ${activeAnim === 'glitch_snap' ? 'selected' : ''}>Glitch Snap</option>
              <option value="cinematic_float" ${activeAnim === 'cinematic_float' ? 'selected' : ''}>Cinematic Float</option>
              <option value="whip_pan" ${activeAnim === 'whip_pan' ? 'selected' : ''}>Whip Pan</option>
            </select>
            <span class="rg-anim-select-chevron">${LUCIDE_ICONS.chevronDown}</span>
          </div>
          <div class="rg-speed-col">
            <span class="rg-speed-label">Speed</span>
            <div class="rg-speed-pills">
              <button type="button" class="rg-speed-pill ${activeSpeed === 'slow' ? 'is-active' : ''}" data-speed="slow">Slow</button>
              <button type="button" class="rg-speed-pill ${activeSpeed === 'normal' ? 'is-active' : ''}" data-speed="normal">Normal</button>
              <button type="button" class="rg-speed-pill ${activeSpeed === 'fast' ? 'is-active' : ''}" data-speed="fast">Fast</button>
            </div>
          </div>
        </div>
      `;

      // Scene Stage Objects & Layers Card (Visible right in Content tab + clickable to select on stage)
      const heroThumbEl = document.getElementById('magnates-bp-thumb-printer-hero');
      const accThumbEl = document.getElementById('magnates-bp-thumb-printer-acc');
      const cartThumbEl = document.getElementById('magnates-bp-thumb-printer-cartridge');
      const compThumbEl = document.getElementById('magnates-bp-thumb-printer-compatible');
      const heroSrc = (heroThumbEl && heroThumbEl.getAttribute('src')) || '/printer_hero_cutout.png';
      const accSrc = (accThumbEl && accThumbEl.getAttribute('src')) || '/printer_accessories_cutout.png';
      const cartSrc = (cartThumbEl && cartThumbEl.getAttribute('src')) || '/printer_cartridge_thumb.png';
      const compSrc = (compThumbEl && compThumbEl.getAttribute('src')) || '/printer_compatible_thumb.png';

      const stageLayersCard = document.createElement('div');
      stageLayersCard.className = 'rg-inspector-section';
      stageLayersCard.innerHTML = `
        <div class="rg-section-header">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="rg-section-title">Scene Stage Layers</span>
            <button type="button" class="rg-action-pill-btn is-accent" data-file-trigger="magnates-bp-add-extra-layer-input" title="Add extra PNG/WebP cutout layer">
              ${LUCIDE_ICONS.plus}
              <span>Add Layer</span>
            </button>
          </div>
          <span class="rg-section-subtitle">Click any object to select it on stage or replace its media.</span>
        </div>
        <div class="rg-media-asset-row is-selectable" data-select-stage-layer="printer_hero">
          <div class="rg-media-asset-info">
            <img class="rg-media-asset-thumb" src="${heroSrc}" alt="Hero Printer">
            <div class="rg-media-asset-meta">
              <span class="rg-media-asset-name">Hero Printer</span>
              <span class="rg-media-asset-sub">3D Object • Foreground Cutout</span>
            </div>
          </div>
          <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-hero">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        </div>
        <div class="rg-media-asset-row is-selectable" data-select-stage-layer="card">
          <div class="rg-media-asset-info">
            <img class="rg-media-asset-thumb" src="${curThumbSrc || '/printer_card_thumb.png'}" alt="Product Card">
            <div class="rg-media-asset-meta">
              <span class="rg-media-asset-name">Product Card</span>
              <span class="rg-media-asset-sub">Card Layer • ${curSalePrice}</span>
            </div>
          </div>
          <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-card-thumb">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        </div>
        <div class="rg-media-asset-row is-selectable" data-select-stage-layer="cartridge">
          <div class="rg-media-asset-info">
            <img class="rg-media-asset-thumb" src="${cartSrc}" alt="Comparison Card 1">
            <div class="rg-media-asset-meta">
              <span class="rg-media-asset-name">Comparison Card 1</span>
              <span class="rg-media-asset-sub">Original Ink Cartridge Card</span>
            </div>
          </div>
          <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-cartridge">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        </div>
        <div class="rg-media-asset-row is-selectable" data-select-stage-layer="compatible">
          <div class="rg-media-asset-info">
            <img class="rg-media-asset-thumb" src="${compSrc}" alt="Comparison Card 2">
            <div class="rg-media-asset-meta">
              <span class="rg-media-asset-name">Comparison Card 2</span>
              <span class="rg-media-asset-sub">Compatible Ink Cartridge Card</span>
            </div>
          </div>
          <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-compatible">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        </div>
        <div class="rg-media-asset-row is-selectable" data-select-stage-layer="printer_acc">
          <div class="rg-media-asset-info">
            <img class="rg-media-asset-thumb" src="${accSrc}" alt="Desk Props">
            <div class="rg-media-asset-meta">
              <span class="rg-media-asset-name">Desk Props</span>
              <span class="rg-media-asset-sub">Midground Tabletop Layer</span>
            </div>
          </div>
          <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-acc">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        </div>
        <div class="rg-media-asset-row is-selectable" data-select-stage-layer="backdrop">
          <div class="rg-media-asset-info">
            <div class="rg-media-asset-icon">${LUCIDE_ICONS.lookTab}</div>
            <div class="rg-media-asset-meta">
              <span class="rg-media-asset-name">Studio Backdrop</span>
              <span class="rg-media-asset-sub">Environment Background Plate</span>
            </div>
          </div>
          <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-upload-z0">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        </div>
      `;

      // Shape Cards & Callouts Builder
      const shapeBuilderCard = document.createElement('div');
      shapeBuilderCard.className = 'rg-inspector-section';
      shapeBuilderCard.innerHTML = `
        <div class="rg-section-header">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="rg-section-title">Shape Cards & Callouts</span>
            <button type="button" class="rg-action-pill-btn is-danger" data-shape-clear="1">Clear</button>
          </div>
          <span class="rg-section-subtitle">Add vector callout badges or geometric overlays to the 3D stage.</span>
        </div>
        <div class="rg-action-pills-grid">
          <button type="button" class="rg-action-pill-btn is-accent" data-add-shape="rounded">+ Card</button>
          <button type="button" class="rg-action-pill-btn" data-add-shape="pill">+ Capsule</button>
          <button type="button" class="rg-action-pill-btn" data-add-shape="circle">+ Circle</button>
          <button type="button" class="rg-action-pill-btn" data-add-shape="hexagon">+ Hex</button>
          <button type="button" class="rg-action-pill-btn" data-add-shape="diamond">+ Diamond</button>
          <button type="button" class="rg-action-pill-btn" data-add-shape="star">+ Star</button>
          <button type="button" class="rg-action-pill-btn" data-add-shape="callout">+ Callout</button>
        </div>
      `;

      panes.content.appendChild(productCard);
      panes.content.appendChild(quickStyleCard);
      panes.motion.appendChild(cardAnimSection);
      panes.content.appendChild(stageLayersCard);
      panes.content.appendChild(shapeBuilderCard);

      // Motion Tab (3D Float & Camera Drift + Cursor Path & Timing)
      const curZoomScale = parseFloat(readDomVal('magnates-bp-printer-zoom-scale', '1.50'));
      const curZoomDur = parseFloat(readDomVal('magnates-bp-printer-zoom-dur', '1.55'));
      const curUnfoldDur = parseFloat(readDomVal('magnates-bp-printer-unfold-dur', '0.85'));
      const curParallaxScale = parseFloat(readDomVal('magnates-bp-printer-parallax-scale', '1.14'));
      const curParallaxDur = parseFloat(readDomVal('magnates-bp-printer-parallax-dur', '1.70'));
      const curCursorDur = parseFloat(readDomVal('magnates-bp-easy-cursor-dur', '0.50'));
      const curCursorPause = parseFloat(readDomVal('magnates-bp-printer-cursor-pause', '0.18'));
      const curCursorSpeed = parseFloat(readDomVal('magnates-bp-printer-cursor-speed', '1.0'));
      const curCursorScale = parseFloat(readDomVal('magnates-bp-printer-cursor-scale', '1.0'));
      const curCursorStyle = readDomVal('magnates-bp-printer-cursor-style', 'arc_right');

      const motionCard = document.createElement('div');
      motionCard.className = 'rg-inspector-section';
      motionCard.innerHTML = `
        <div class="rg-section-header">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="rg-section-title">3D Float & Camera Drift</span>
            <button type="button" class="rg-action-pill-btn" data-btn-target="btn-magnates-bp-printer-reset-pos">Reset Positions</button>
          </div>
          <span class="rg-section-subtitle">Control camera push-in, parallax, and card reveal choreography.</span>
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Hero Camera Zoom</span>
            <span class="rg-slider-val" data-val="printerZoomScale">${curZoomScale.toFixed(2)}x</span>
          </div>
          <input type="range" class="rg-range" min="1.1" max="2.0" step="0.05" value="${curZoomScale}" data-dom-target="magnates-bp-printer-zoom-scale" data-slider="printerZoomScale" data-unit="x">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Camera Push Duration</span>
            <span class="rg-slider-val" data-val="printerZoomDur">${curZoomDur.toFixed(2)}s</span>
          </div>
          <input type="range" class="rg-range" min="0.5" max="3.0" step="0.05" value="${curZoomDur}" data-dom-target="magnates-bp-printer-zoom-dur" data-slider="printerZoomDur" data-unit="s">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Card Unfold Duration</span>
            <span class="rg-slider-val" data-val="printerUnfoldDur">${curUnfoldDur.toFixed(2)}s</span>
          </div>
          <input type="range" class="rg-range" min="0.2" max="2.0" step="0.05" value="${curUnfoldDur}" data-dom-target="magnates-bp-printer-unfold-dur" data-slider="printerUnfoldDur" data-unit="s">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Foreground Parallax Scale</span>
            <span class="rg-slider-val" data-val="printerParallaxScale">${curParallaxScale.toFixed(2)}x</span>
          </div>
          <input type="range" class="rg-range" min="1.0" max="1.45" step="0.02" value="${curParallaxScale}" data-dom-target="magnates-bp-printer-parallax-scale" data-slider="printerParallaxScale" data-unit="x">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Parallax Drift Duration</span>
            <span class="rg-slider-val" data-val="printerParallaxDur">${curParallaxDur.toFixed(2)}s</span>
          </div>
          <input type="range" class="rg-range" min="0.6" max="3.0" step="0.05" value="${curParallaxDur}" data-dom-target="magnates-bp-printer-parallax-dur" data-slider="printerParallaxDur" data-unit="s">
        </div>
      `;

      const cursorMotionCard = document.createElement('div');
      cursorMotionCard.className = 'rg-inspector-section';
      cursorMotionCard.innerHTML = `
        <div class="rg-section-header">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="rg-section-title">Cursor Path & Click Timing</span>
            <div style="display:flex;gap:5px;">
              <button type="button" class="rg-action-pill-btn is-accent" data-btn-target="btn-magnates-bp-pick-cursor-target">Pick Target</button>
              <button type="button" class="rg-action-pill-btn" data-btn-target="btn-magnates-bp-reset-cursor-target">Auto</button>
            </div>
          </div>
          <span class="rg-section-subtitle">Configure pointer curve trajectory and click hesitation.</span>
        </div>
        <div class="rg-field-group">
          <label class="rg-field-label">Pointer Trajectory Curve</label>
          <select class="rg-input" data-select-target="magnates-bp-printer-cursor-style">
            <option value="arc_right" ${curCursorStyle === 'arc_right' ? 'selected' : ''}>Natural Right Arc (Human Hand)</option>
            <option value="direct" ${curCursorStyle === 'direct' ? 'selected' : ''}>Direct Linear Snap</option>
            <option value="swoop_bottom" ${curCursorStyle === 'swoop_bottom' ? 'selected' : ''}>Bottom Swoop Approach</option>
            <option value="overshoot" ${curCursorStyle === 'overshoot' ? 'selected' : ''}>Spring Overshoot & Settle</option>
          </select>
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Cursor Path Duration</span>
            <span class="rg-slider-val" data-val="printerCursorPathDur">${curCursorDur.toFixed(2)}s</span>
          </div>
          <input type="range" class="rg-range" min="0.15" max="1.5" step="0.05" value="${curCursorDur}" data-dom-target="magnates-bp-easy-cursor-dur" data-slider="printerCursorPathDur" data-unit="s">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Pre-Click Hesitation Pause</span>
            <span class="rg-slider-val" data-val="printerCursorPause">${curCursorPause.toFixed(2)}s</span>
          </div>
          <input type="range" class="rg-range" min="0" max="0.8" step="0.02" value="${curCursorPause}" data-dom-target="magnates-bp-printer-cursor-pause" data-slider="printerCursorPause" data-unit="s">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Cursor Click Speed</span>
            <span class="rg-slider-val" data-val="printerCursorSpeed">${curCursorSpeed.toFixed(1)}x</span>
          </div>
          <input type="range" class="rg-range" min="0.5" max="2.5" step="0.1" value="${curCursorSpeed}" data-dom-target="magnates-bp-printer-cursor-speed" data-slider="printerCursorSpeed" data-unit="x">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Pointer Size Scale</span>
            <span class="rg-slider-val" data-val="printerCursorScale">${curCursorScale.toFixed(2)}x</span>
          </div>
          <input type="range" class="rg-range" min="0.6" max="1.8" step="0.05" value="${curCursorScale}" data-dom-target="magnates-bp-printer-cursor-scale" data-slider="printerCursorScale" data-unit="x">
        </div>
      `;

      panes.motion.appendChild(motionCard);
      panes.motion.appendChild(cursorMotionCard);

      // Look Tab (Saved Look Presets + Card Surface & Typography Colors + Global Atmosphere)
      panes.look.appendChild(createLookPresetsCard(() => document.getElementById('magnates-bp-stage')));

      const curCardBg = readDomVal('magnates-bp-printer-card-bg', '#ffffff');
      const curCardRadius = parseFloat(readDomVal('magnates-bp-printer-card-radius', '14'));
      const curFontScale = parseFloat(readDomVal('magnates-bp-printer-font-scale', '100'));
      const curTitleColor = readDomVal('magnates-bp-printer-title-color', '#0f172a');
      const curDiscountColor = readDomVal('magnates-bp-printer-discount-color', '#16a34a');
      const curStrikeChecked = readDomChecked('magnates-bp-toggle-printer-strike', true);
      const curStrikeColor = readDomVal('magnates-bp-printer-strike-color', '#ef4444');
      const curStarColor = readDomVal('magnates-bp-printer-star-color', '#f59e0b');
      const curStockColor = readDomVal('magnates-bp-printer-stock-color', '#10b981');
      const curCtaBg = readDomVal('magnates-bp-printer-cta-bg', '#f59e0b');
      const curCursorColor = readDomVal('magnates-bp-printer-cursor-color', '#ffffff');

      const cardLookSection = document.createElement('div');
      cardLookSection.className = 'rg-inspector-section';
      cardLookSection.innerHTML = `
        <div class="rg-section-header">
          <span class="rg-section-title">Card Surface & Typography</span>
          <span class="rg-section-subtitle">Customize card colors, price strikethrough, and corner radius.</span>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Card Surface Fill</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-card-bg" value="${curCardBg}">
            <span class="rg-color-hex">${curCardBg.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Product Title Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-title-color" value="${curTitleColor}">
            <span class="rg-color-hex">${curTitleColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Sale Price Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-discount-color" value="${curDiscountColor}">
            <span class="rg-color-hex">${curDiscountColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-toggle-row">
          <span class="rg-toggle-label">Red Price Strikethrough</span>
          <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-printer-strike" ${curStrikeChecked ? 'checked' : ''}>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Strikethrough Line Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-strike-color" value="${curStrikeColor}">
            <span class="rg-color-hex">${curStrikeColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Star Rating Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-star-color" value="${curStarColor}">
            <span class="rg-color-hex">${curStarColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Stock Badge Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-stock-color" value="${curStockColor}">
            <span class="rg-color-hex">${curStockColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">CTA Button Fill</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-cta-bg" value="${curCtaBg}">
            <span class="rg-color-hex">${curCtaBg.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Pointer Fill Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-cursor-color" value="${curCursorColor}">
            <span class="rg-color-hex">${curCursorColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Card Corner Radius</span>
            <span class="rg-slider-val" data-val="printerCardRadius">${curCardRadius}px</span>
          </div>
          <input type="range" class="rg-range" min="0" max="28" step="1" value="${curCardRadius}" data-dom-target="magnates-bp-printer-card-radius" data-slider="printerCardRadius" data-unit="px">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Typography Scale</span>
            <span class="rg-slider-val" data-val="printerFontScale">${curFontScale}%</span>
          </div>
          <input type="range" class="rg-range" min="75" max="135" step="5" value="${curFontScale}" data-dom-target="magnates-bp-printer-font-scale" data-slider="printerFontScale" data-unit="%">
        </div>
      `;

      panes.look.appendChild(cardLookSection);
      panes.look.appendChild(createGlobalAtmosphereLookCard());

      // Effects Tab (Glitch, Sheen Flash, Card Glow, Exit Blur, LCD Blinks)
      const curFlashInt = parseFloat(readDomVal('magnates-bp-printer-flash-intensity', '95'));
      const curFlashDur = parseFloat(readDomVal('magnates-bp-printer-flash-dur', '0.42'));
      const curGlitchInt = parseFloat(readDomVal('magnates-bp-printer-glitch-intensity', '100'));
      const curGlowColor = readDomVal('magnates-bp-printer-glow-color', '#38bdf8');
      const curGlowRadius = parseFloat(readDomVal('magnates-bp-printer-glow-radius', '42'));
      const curExitBlur = parseFloat(readDomVal('magnates-bp-printer-exit-blur', '14'));
      const curWarnBlinks = parseFloat(readDomVal('magnates-bp-printer-warn-blinks', '3'));

      const fxCard = document.createElement('div');
      fxCard.className = 'rg-inspector-section';
      fxCard.innerHTML = `
        <div class="rg-section-header">
          <span class="rg-section-title">Glitch, Sheen & Glow Optics</span>
          <span class="rg-section-subtitle">Adjust the cinematic flash, halo bloom, and chromatic displacement.</span>
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>White Sheen Flash</span>
            <span class="rg-slider-val" data-val="printerFlashStrength">${curFlashInt}%</span>
          </div>
          <input type="range" class="rg-range" min="0" max="150" step="5" value="${curFlashInt}" data-dom-target="magnates-bp-printer-flash-intensity" data-slider="printerFlashStrength" data-unit="%">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Sheen Flash Duration</span>
            <span class="rg-slider-val" data-val="printerFlashDur">${curFlashDur.toFixed(2)}s</span>
          </div>
          <input type="range" class="rg-range" min="0.1" max="1.2" step="0.02" value="${curFlashDur}" data-dom-target="magnates-bp-printer-flash-dur" data-slider="printerFlashDur" data-unit="s">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Glitch Displacement</span>
            <span class="rg-slider-val" data-val="printerGlitchAmount">${curGlitchInt}%</span>
          </div>
          <input type="range" class="rg-range" min="0" max="200" step="5" value="${curGlitchInt}" data-dom-target="magnates-bp-printer-glitch-intensity" data-slider="printerGlitchAmount" data-unit="%">
        </div>
        <div class="rg-color-row">
          <span class="rg-color-label">Card Rim Glow Color</span>
          <div class="rg-color-picker-wrap">
            <input type="color" class="rg-color-input" data-color-target="magnates-bp-printer-glow-color" value="${curGlowColor}">
            <span class="rg-color-hex">${curGlowColor.toUpperCase()}</span>
          </div>
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Card Glow Radius</span>
            <span class="rg-slider-val" data-val="printerGlowRadius">${curGlowRadius}px</span>
          </div>
          <input type="range" class="rg-range" min="0" max="100" step="2" value="${curGlowRadius}" data-dom-target="magnates-bp-printer-glow-radius" data-slider="printerGlowRadius" data-unit="px">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>Exit Motion Blur</span>
            <span class="rg-slider-val" data-val="printerExitBlur">${curExitBlur}px</span>
          </div>
          <input type="range" class="rg-range" min="0" max="32" step="1" value="${curExitBlur}" data-dom-target="magnates-bp-printer-exit-blur" data-slider="printerExitBlur" data-unit="px">
        </div>
        <div class="rg-slider-row">
          <div class="rg-slider-header">
            <span>LCD Warning Blinks</span>
            <span class="rg-slider-val" data-val="printerWarnBlinks">${curWarnBlinks}</span>
          </div>
          <input type="range" class="rg-range" min="0" max="6" step="1" value="${curWarnBlinks}" data-dom-target="magnates-bp-printer-warn-blinks" data-slider="printerWarnBlinks" data-unit="">
        </div>
      `;
      panes.effects.appendChild(fxCard);

      // Scene 6 Advanced Controls Drawer
      if (advDrawer) {
        const curCartTitle = readDomVal('magnates-bp-input-cartridge-title', 'Original Brand Cartridge XL');
        const curCartPrice = readDomVal('magnates-bp-input-cartridge-price', '$65.99');
        const curCartSub = readDomVal('magnates-bp-input-cartridge-sub', 'GENUINE OEM INK // HIGH YIELD');
        const curCartCta = readDomVal('magnates-bp-input-cartridge-cta', 'Buy Original');
        const curCartPriceColor = readDomVal('magnates-bp-cartridge-price-color', '#ef4444');
        const curCartStrike = readDomChecked('magnates-bp-toggle-cartridge-strike', false);

        const curCompTitle = readDomVal('magnates-bp-input-compatible-title', 'Compatible Cartridge XL');
        const curCompPrice = readDomVal('magnates-bp-input-compatible-price', '$14.99');
        const curCompSub = readDomVal('magnates-bp-input-compatible-sub', '3RD-PARTY CHIP // BLOCKED BY FIRMWARE');
        const curCompCta = readDomVal('magnates-bp-input-compatible-cta', 'Firmware Blocked');
        const curCompPriceColor = readDomVal('magnates-bp-compatible-price-color', '#16a34a');
        const curCompStrike = readDomChecked('magnates-bp-toggle-compatible-strike', true);

        const curGlitchTime = parseFloat(readDomVal('magnates-bp-printer-glitch-time', '1.15'));
        const curGlitchDur = parseFloat(readDomVal('magnates-bp-printer-glitch-dur', '0.45'));
        const curSlitDelay = parseFloat(readDomVal('magnates-bp-printer-slit-delay', '1.85'));
        const curTopCardY = parseFloat(readDomVal('magnates-bp-printer-topcard-y', '-105'));
        const curCardGap = parseFloat(readDomVal('magnates-bp-printer-card-gap', '165'));
        const curCartY = parseFloat(readDomVal('magnates-bp-printer-cart-y', '45'));

        const advComparisonCard = document.createElement('div');
        advComparisonCard.className = 'rg-inspector-section';
        advComparisonCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Secondary Comparison Cards</span>
            <span class="rg-section-subtitle">Configure the unfolded cartridge comparison stack.</span>
          </div>
          <div class="rg-adv-subcard">
            <div class="rg-adv-subcard-title">
              <span>Comparison Card 1 (Original)</span>
              <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-cartridge">
                ${LUCIDE_ICONS.imageIcon}
                <span>Replace Image</span>
              </button>
            </div>
            <div class="rg-field-row-2">
              <div class="rg-field-group">
                <label class="rg-field-label">Card Title</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-cartridge-title" data-bind="cartridgeTitle" value="${curCartTitle.replace(/"/g, '&quot;')}">
              </div>
              <div class="rg-field-group">
                <label class="rg-field-label">Price</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-cartridge-price" data-bind="cartridgePrice" value="${curCartPrice.replace(/"/g, '&quot;')}">
              </div>
            </div>
            <div class="rg-field-row-2">
              <div class="rg-field-group">
                <label class="rg-field-label">Subtitle / Spec</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-cartridge-sub" data-bind="cartridgeSub" value="${curCartSub.replace(/"/g, '&quot;')}">
              </div>
              <div class="rg-field-group">
                <label class="rg-field-label">Button Label</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-cartridge-cta" data-bind="cartridgeCta" value="${curCartCta.replace(/"/g, '&quot;')}">
              </div>
            </div>
            <div class="rg-color-row">
              <span class="rg-color-label">Price Color</span>
              <div class="rg-color-picker-wrap">
                <input type="color" class="rg-color-input" data-color-target="magnates-bp-cartridge-price-color" value="${curCartPriceColor}">
                <span class="rg-color-hex">${curCartPriceColor.toUpperCase()}</span>
              </div>
            </div>
            <div class="rg-toggle-row">
              <span class="rg-toggle-label">Price Strikethrough</span>
              <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-cartridge-strike" ${curCartStrike ? 'checked' : ''}>
            </div>
          </div>
          <div class="rg-adv-subcard">
            <div class="rg-adv-subcard-title">
              <span>Comparison Card 2 (Compatible)</span>
              <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-printer-compatible">
                ${LUCIDE_ICONS.imageIcon}
                <span>Replace Image</span>
              </button>
            </div>
            <div class="rg-field-row-2">
              <div class="rg-field-group">
                <label class="rg-field-label">Card Title</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-compatible-title" data-bind="compatibleTitle" value="${curCompTitle.replace(/"/g, '&quot;')}">
              </div>
              <div class="rg-field-group">
                <label class="rg-field-label">Price</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-compatible-price" data-bind="compatiblePrice" value="${curCompPrice.replace(/"/g, '&quot;')}">
              </div>
            </div>
            <div class="rg-field-row-2">
              <div class="rg-field-group">
                <label class="rg-field-label">Subtitle / Spec</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-compatible-sub" data-bind="compatibleSub" value="${curCompSub.replace(/"/g, '&quot;')}">
              </div>
              <div class="rg-field-group">
                <label class="rg-field-label">Button Label</label>
                <input type="text" class="rg-input" data-dom-target="magnates-bp-input-compatible-cta" data-bind="compatibleCta" value="${curCompCta.replace(/"/g, '&quot;')}">
              </div>
            </div>
            <div class="rg-color-row">
              <span class="rg-color-label">Price Color</span>
              <div class="rg-color-picker-wrap">
                <input type="color" class="rg-color-input" data-color-target="magnates-bp-compatible-price-color" value="${curCompPriceColor}">
                <span class="rg-color-hex">${curCompPriceColor.toUpperCase()}</span>
              </div>
            </div>
            <div class="rg-toggle-row">
              <span class="rg-toggle-label">Price Strikethrough</span>
              <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-compatible-strike" ${curCompStrike ? 'checked' : ''}>
            </div>
          </div>
        `;

        const advTimingCard = document.createElement('div');
        advTimingCard.className = 'rg-inspector-section';
        advTimingCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Timing & Spatial Fine-Tuning</span>
            <span class="rg-section-subtitle">Precision keyframe offsets and card stack geometry.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Glitch Entry Time</span>
              <span class="rg-slider-val" data-val="printerGlitchTime">${curGlitchTime.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.2" max="2.5" step="0.05" value="${curGlitchTime}" data-dom-target="magnates-bp-printer-glitch-time" data-slider="printerGlitchTime" data-unit="s">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Glitch Duration</span>
              <span class="rg-slider-val" data-val="printerGlitchDur">${curGlitchDur.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.15" max="1.2" step="0.05" value="${curGlitchDur}" data-dom-target="magnates-bp-printer-glitch-dur" data-slider="printerGlitchDur" data-unit="s">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Card Unfold Delay</span>
              <span class="rg-slider-val" data-val="printerSlitDelay">${curSlitDelay.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.8" max="3.2" step="0.05" value="${curSlitDelay}" data-dom-target="magnates-bp-printer-slit-delay" data-slider="printerSlitDelay" data-unit="s">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Primary Card Y-Offset</span>
              <span class="rg-slider-val" data-val="printerTopCardY">${curTopCardY}px</span>
            </div>
            <input type="range" class="rg-range" min="-200" max="20" step="5" value="${curTopCardY}" data-dom-target="magnates-bp-printer-topcard-y" data-slider="printerTopCardY" data-unit="px">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Card Stack Gap</span>
              <span class="rg-slider-val" data-val="printerCardGap">${curCardGap}px</span>
            </div>
            <input type="range" class="rg-range" min="110" max="230" step="5" value="${curCardGap}" data-dom-target="magnates-bp-printer-card-gap" data-slider="printerCardGap" data-unit="px">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Cartridge Stack Y-Offset</span>
              <span class="rg-slider-val" data-val="printerCartY">${curCartY}px</span>
            </div>
            <input type="range" class="rg-range" min="-60" max="140" step="5" value="${curCartY}" data-dom-target="magnates-bp-printer-cart-y" data-slider="printerCartY" data-unit="px">
          </div>
        `;

        advDrawer.appendChild(advComparisonCard);
        advDrawer.appendChild(advTimingCard);
      }

      // Bindings for Scene 6 Large Thumbnail (Tap to toggle zoom/actions + Replace & Remove)
      const largeThumbBox = productCard.querySelector('[data-role="large-product-thumb"]');
      const replaceBtn = productCard.querySelector('[data-action="replace-card-image"]');
      const removeBtn = productCard.querySelector('[data-action="remove-card-image"]');
      const localFileInput = productCard.querySelector('[data-role="local-thumb-file-input"]');
      const previewImg = productCard.querySelector('#rg-bp-card-thumb-preview');

      if (largeThumbBox) {
        largeThumbBox.addEventListener('click', (e) => {
          if (e.target.closest('button') || e.target.closest('input')) return;
          largeThumbBox.classList.toggle('is-tapped');
        });
      }

      const applyNewCardThumbSrc = (dataUrl) => {
        p.printerCardImgRemoved = false;
        p.printerCardImgUrl = dataUrl;
        if (previewImg) {
          previewImg.src = dataUrl;
          previewImg.style.display = '';
        }
        if (largeThumbBox) {
          largeThumbBox.classList.remove('is-empty', 'is-tapped');
        }
        const origThumb = document.getElementById('magnates-bp-thumb-printer-card');
        if (origThumb) {
          origThumb.src = dataUrl;
          origThumb.style.display = '';
        }
        const stageCardImg = document.querySelector('#magnates-bp-spec-card img');
        if (stageCardImg) {
          stageCardImg.src = dataUrl;
          stageCardImg.style.display = '';
        }
        triggerBlueprintRender();
      };

      if (replaceBtn) {
        replaceBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const legacyUpload =
            document.getElementById('magnates-bp-input-printer-card-thumb') ||
            document.getElementById('magnates-bp-input-printer-compatible') ||
            document.getElementById('bp-printer-card-upload-btn');
          if (legacyUpload) {
            legacyUpload.click();
          } else if (localFileInput) {
            localFileInput.click();
          }
        });
      }

      if (localFileInput) {
        localFileInput.addEventListener('change', () => {
          const file = localFileInput.files && localFileInput.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            if (ev.target && ev.target.result) {
              applyNewCardThumbSrc(ev.target.result);
            }
          };
          reader.readAsDataURL(file);
        });
      }

      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          p.printerCardImgRemoved = true;
          p.printerCardImgUrl = '';
          if (previewImg) {
            previewImg.removeAttribute('src');
            previewImg.style.display = 'none';
          }
          if (largeThumbBox) {
            largeThumbBox.classList.add('is-empty');
            largeThumbBox.classList.remove('is-tapped');
          }
          const origThumb = document.getElementById('magnates-bp-thumb-printer-card');
          if (origThumb) {
            origThumb.style.display = 'none';
          }
          const stageCardImg = document.querySelector('#magnates-bp-spec-card img');
          if (stageCardImg) {
            stageCardImg.style.display = 'none';
          }
          triggerBlueprintRender();
        });
      }

      // Interactive 5 Gold Stars Rating
      productCard.querySelectorAll('.rg-star-btn').forEach((starBtn) => {
        starBtn.addEventListener('click', () => {
          const chosen = parseInt(starBtn.getAttribute('data-star') || '5', 10);
          p.printerCardStarCount = chosen;
          p.printerCardRating = chosen + '.0';
          productCard.querySelectorAll('.rg-star-btn').forEach((b) => {
            const n = parseInt(b.getAttribute('data-star') || '5', 10);
            b.classList.toggle('is-dim', n > chosen);
          });
          triggerBlueprintRender();
        });
      });

      quickStyleCard.querySelectorAll('.rg-style-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          quickStyleCard.querySelectorAll('.rg-style-card').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const styleId = btn.getAttribute('data-style-preset');
          p.printerCardQuickStyle = styleId;

          const specCard = document.getElementById('magnates-bp-spec-card');
          const compCard = document.getElementById('magnates-bp-compatible-card');

          if (styleId === 'glow') {
            writeDomVal('magnates-bp-printer-flash-intensity', 135);
            if (specCard) {
              specCard.style.background = '#ffffff';
              specCard.style.backdropFilter = 'none';
              specCard.style.border = '2px solid #a855f7';
              specCard.style.boxShadow = '0 0 45px rgba(168, 85, 247, 0.85), 0 20px 50px rgba(0, 0, 0, 0.6)';
            }
            if (compCard) {
              compCard.style.background = '#ffffff';
              compCard.style.border = '2px solid #a855f7';
              compCard.style.boxShadow = '0 0 45px rgba(168, 85, 247, 0.85), 0 20px 50px rgba(0, 0, 0, 0.6)';
            }
          } else if (styleId === 'clean') {
            writeDomVal('magnates-bp-printer-flash-intensity', 95);
            if (specCard) {
              specCard.style.background = '#ffffff';
              specCard.style.backdropFilter = 'none';
              specCard.style.border = '1px solid rgba(0, 0, 0, 0.08)';
              specCard.style.boxShadow = '0 16px 42px rgba(0, 0, 0, 0.45)';
            }
            if (compCard) {
              compCard.style.background = '#ffffff';
              compCard.style.border = '1px solid rgba(0, 0, 0, 0.08)';
              compCard.style.boxShadow = '0 16px 42px rgba(0, 0, 0, 0.45)';
            }
          } else if (styleId === 'glass') {
            writeDomVal('magnates-bp-printer-flash-intensity', 115);
            if (specCard) {
              specCard.style.background = 'linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.72) 100%)';
              specCard.style.backdropFilter = 'blur(16px)';
              specCard.style.border = '1.5px solid rgba(255, 255, 255, 0.6)';
              specCard.style.boxShadow = '0 20px 48px rgba(0, 0, 0, 0.4), 0 0 16px rgba(56, 189, 248, 0.25)';
            }
            if (compCard) {
              compCard.style.background = 'linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.72) 100%)';
              compCard.style.backdropFilter = 'blur(16px)';
              compCard.style.border = '1.5px solid rgba(255, 255, 255, 0.6)';
              compCard.style.boxShadow = '0 20px 48px rgba(0, 0, 0, 0.4), 0 0 16px rgba(56, 189, 248, 0.25)';
            }
          } else if (styleId === 'outline') {
            writeDomVal('magnates-bp-printer-flash-intensity', 60);
            if (specCard) {
              specCard.style.background = '#f8fafc';
              specCard.style.backdropFilter = 'none';
              specCard.style.border = '2.5px solid #38bdf8';
              specCard.style.boxShadow = '0 0 25px rgba(56, 189, 248, 0.45), 0 15px 40px rgba(0, 0, 0, 0.5)';
            }
            if (compCard) {
              compCard.style.background = '#f8fafc';
              compCard.style.backdropFilter = 'none';
              compCard.style.border = '2.5px solid #38bdf8';
              compCard.style.boxShadow = '0 0 25px rgba(56, 189, 248, 0.45), 0 15px 40px rgba(0, 0, 0, 0.5)';
            }
          }
          triggerBlueprintRender();
        });
      });

      const animSelect = cardAnimSection.querySelector('[data-role="card-anim-select"]');
      if (animSelect) {
        animSelect.addEventListener('change', () => {
          p.printerCardAnimPreset = animSelect.value;
          if (animSelect.value === 'spring_pop') writeDomVal('magnates-bp-printer-unfold-dur', '0.55');
          else if (animSelect.value === 'glitch_snap') writeDomVal('magnates-bp-printer-glitch-intensity', '160');
          else if (animSelect.value === 'cinematic_float') writeDomVal('magnates-bp-printer-zoom-dur', '2.10');
          else if (animSelect.value === 'whip_pan') {
            writeDomVal('magnates-bp-printer-unfold-dur', '0.65');
            const stage = document.getElementById('tpl-modal-preview-stage');
            if (stage) {
              stage.style.animation = 'none';
              void stage.offsetWidth;
              stage.style.animation = 'rg-whip-pan-pulse 0.85s cubic-bezier(0.22, 1, 0.36, 1)';
            }
          }
          else writeDomVal('magnates-bp-printer-unfold-dur', '0.85');
          triggerBlueprintRender();
        });
      }

      cardAnimSection.querySelectorAll('.rg-speed-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          cardAnimSection.querySelectorAll('.rg-speed-pill').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const spd = btn.getAttribute('data-speed');
          p.printerCardSpeedPreset = spd;
          if (spd === 'slow') writeDomVal('magnates-bp-printer-unfold-dur', '1.25');
          else if (spd === 'fast') writeDomVal('magnates-bp-printer-unfold-dur', '0.50');
          else writeDomVal('magnates-bp-printer-unfold-dur', '0.85');
          triggerBlueprintRender();
        });
      });

    } else {
      // SCENES 1–5: Standardized 4-Tab Contextual Inspector + Complete Scene-Specific Controls
      const meta = BLUEPRINT_SCENE_META[sceneKey] || BLUEPRINT_SCENE_META['brand_wavy_intro'];
      if (advSubEl) advSubEl.textContent = 'Fine-tune scene parameters, camera, and timing.';

      if (sceneKey === 'brand_wavy_intro') {
        const curLine1 = readDomVal('magnates-bp-input-wavy-line1', 'ONE OF THE STRANGEST BUSINESSES');
        const curLine2 = readDomVal('magnates-bp-input-wavy-line2', 'ON THE INTERNET.');
        const curWavyToggle = readDomChecked('magnates-bp-toggle-wavy', true);
        const curLogoRise = parseFloat(readDomVal('magnates-bp-logo-rise-time', '0.80'));
        const curLogoShift = parseFloat(readDomVal('magnates-bp-logo-shift-time', '2.20'));
        const curRevealSpeed = parseFloat(readDomVal('magnates-bp-wavy-reveal-speed', '1.0'));
        const curLineGap = parseFloat(readDomVal('magnates-bp-wavy-line-gap', '16'));
        const curGlowColor = readDomVal('magnates-bp-logo-glow-color', '#f97316');
        const curGlowInt = parseFloat(readDomVal('magnates-bp-logo-glow-intensity', '90'));

        const contentCard = document.createElement('div');
        contentCard.className = 'rg-inspector-section';
        contentCard.setAttribute('data-sync-target', 'headline');
        contentCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">${meta.title}</span>
            <span class="rg-section-subtitle">Edit the wavy intro headline and 3D emblem plate.</span>
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Primary Wavy Headline</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-wavy-line1" data-bind="headline_brand_wavy_intro" value="${curLine1.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Secondary Line</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-wavy-line2" data-bind="sub_brand_wavy_intro" value="${curLine2.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-toggle-row">
            <span class="rg-toggle-label">Enable Wavy Text Backdrop</span>
            <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-wavy" ${curWavyToggle ? 'checked' : ''}>
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="logo">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.cube3d}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Brand Hero Emblem</span>
                <span class="rg-media-asset-sub">Center 3D floating logo plate</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-brand-logo">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
        `;
        panes.content.appendChild(contentCard);
        panes.content.appendChild(createFallbackQuickStyleCard());

        panes.motion.appendChild(createFallbackSceneAnimationCard());

        const motionCard = document.createElement('div');
        motionCard.className = 'rg-inspector-section';
        motionCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Logo Rise & Wavy Choreography</span>
            <span class="rg-section-subtitle">Control emblem entrance and wavy text reveal speed.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Logo Rise Duration</span>
              <span class="rg-slider-val" data-val="logoRiseTime">${curLogoRise.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.2" max="2.5" step="0.05" value="${curLogoRise}" data-dom-target="magnates-bp-logo-rise-time" data-slider="logoRiseTime" data-unit="s">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Logo Shift Right Time</span>
              <span class="rg-slider-val" data-val="logoShiftTime">${curLogoShift.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.5" max="4.0" step="0.05" value="${curLogoShift}" data-dom-target="magnates-bp-logo-shift-time" data-slider="logoShiftTime" data-unit="s">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Wavy Reveal Pacing</span>
              <span class="rg-slider-val" data-val="wavyRevealSpeed">${curRevealSpeed.toFixed(1)}x</span>
            </div>
            <input type="range" class="rg-range" min="0.4" max="2.2" step="0.1" value="${curRevealSpeed}" data-dom-target="magnates-bp-wavy-reveal-speed" data-slider="wavyRevealSpeed" data-unit="x">
          </div>
        `;
        panes.motion.appendChild(motionCard);

        panes.look.appendChild(createLookPresetsCard(() => document.getElementById('magnates-bp-stage')));
        panes.look.appendChild(createGlobalAtmosphereLookCard());

        const fxCard = document.createElement('div');
        fxCard.className = 'rg-inspector-section';
        fxCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Emblem Rim Glow & Spacing</span>
            <span class="rg-section-subtitle">Customize emblem neon halo and line geometry.</span>
          </div>
          <div class="rg-color-row">
            <span class="rg-color-label">Logo Rim Glow Color</span>
            <div class="rg-color-picker-wrap">
              <input type="color" class="rg-color-input" data-color-target="magnates-bp-logo-glow-color" value="${curGlowColor}">
              <span class="rg-color-hex">${curGlowColor.toUpperCase()}</span>
            </div>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Rim Glow Intensity</span>
              <span class="rg-slider-val" data-val="logoGlowInt">${curGlowInt}%</span>
            </div>
            <input type="range" class="rg-range" min="0" max="150" step="5" value="${curGlowInt}" data-dom-target="magnates-bp-logo-glow-intensity" data-slider="logoGlowInt" data-unit="%">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Typography Line Spacing</span>
              <span class="rg-slider-val" data-val="wavyLineGap">${curLineGap}px</span>
            </div>
            <input type="range" class="rg-range" min="4" max="42" step="2" value="${curLineGap}" data-dom-target="magnates-bp-wavy-line-gap" data-slider="wavyLineGap" data-unit="px">
          </div>
        `;
        panes.effects.appendChild(fxCard);

      } else if (sceneKey === 'products_unfurl') {
        const curProd1 = readDomVal('magnates-bp-input-prod1-price', '$2.00');
        const curProd2 = readDomVal('magnates-bp-input-prod2-price', '$5.00');
        const curUnfurlSpd = parseFloat(readDomVal('magnates-bp-prod-unfurl-speed', '1.0'));
        const curLogoShift = parseFloat(readDomVal('magnates-bp-logo-shift-time', '2.20'));
        const curOuterRing = readDomChecked('magnates-bp-toggle-concentric-outer', true);
        const curOuterColor = readDomVal('magnates-bp-concentric-outer-color', '#f97316');
        const curInnerRing = readDomChecked('magnates-bp-toggle-concentric-inner', true);
        const curInnerColor = readDomVal('magnates-bp-concentric-inner-color', '#ffffff');
        const curRingInset = parseFloat(readDomVal('magnates-bp-concentric-inset', '14'));
        const curCardGlow = parseFloat(readDomVal('magnates-bp-concentric-glow', '65'));
        const curLeftVeil = parseFloat(readDomVal('magnates-bp-prod1-veil', '25'));
        const curRightVeil = parseFloat(readDomVal('magnates-bp-prod2-veil', '25'));

        const contentCard = document.createElement('div');
        contentCard.className = 'rg-inspector-section';
        contentCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">${meta.title}</span>
            <span class="rg-section-subtitle">Edit product price callouts and cutout layers.</span>
          </div>
          <div class="rg-field-row-2">
            <div class="rg-field-group">
              <label class="rg-field-label">Left Product Price</label>
              <input type="text" class="rg-input" data-dom-target="magnates-bp-input-prod1-price" data-bind="prod1Price" value="${curProd1.replace(/"/g, '&quot;')}">
            </div>
            <div class="rg-field-group">
              <label class="rg-field-label">Right Product Price</label>
              <input type="text" class="rg-input" data-dom-target="magnates-bp-input-prod2-price" data-bind="prod2Price" value="${curProd2.replace(/"/g, '&quot;')}">
            </div>
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="prod1">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.imageIcon}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Left Product Cutout</span>
                <span class="rg-media-asset-sub">Unfurling card subject 1</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-prod1-img">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="prod2">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.imageIcon}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Right Product Cutout</span>
                <span class="rg-media-asset-sub">Unfurling card subject 2</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-prod2-img">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
        `;
        panes.content.appendChild(contentCard);
        panes.content.appendChild(createFallbackQuickStyleCard());

        const motionCard = document.createElement('div');
        motionCard.className = 'rg-inspector-section';
        motionCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Unfurl & Split Choreography</span>
            <span class="rg-section-subtitle">Adjust card unfurl velocity and emblem split timing.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Product Unfurl Speed</span>
              <span class="rg-slider-val" data-val="prodUnfurlSpd">${curUnfurlSpd.toFixed(1)}x</span>
            </div>
            <input type="range" class="rg-range" min="0.4" max="2.5" step="0.1" value="${curUnfurlSpd}" data-dom-target="magnates-bp-prod-unfurl-speed" data-slider="prodUnfurlSpd" data-unit="x">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Logo Shift Right Time</span>
              <span class="rg-slider-val" data-val="prodLogoShift">${curLogoShift.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.5" max="4.0" step="0.05" value="${curLogoShift}" data-dom-target="magnates-bp-logo-shift-time" data-slider="prodLogoShift" data-unit="s">
          </div>
        `;
        panes.motion.appendChild(motionCard);

        const ringLookCard = document.createElement('div');
        ringLookCard.className = 'rg-inspector-section';
        ringLookCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Concentric Frame Rings</span>
            <span class="rg-section-subtitle">Customize outer and inner product ring borders.</span>
          </div>
          <div class="rg-toggle-row">
            <span class="rg-toggle-label">Outer Ring Border</span>
            <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-concentric-outer" ${curOuterRing ? 'checked' : ''}>
          </div>
          <div class="rg-color-row">
            <span class="rg-color-label">Outer Ring Color</span>
            <div class="rg-color-picker-wrap">
              <input type="color" class="rg-color-input" data-color-target="magnates-bp-concentric-outer-color" value="${curOuterColor}">
              <span class="rg-color-hex">${curOuterColor.toUpperCase()}</span>
            </div>
          </div>
          <div class="rg-toggle-row">
            <span class="rg-toggle-label">Inner Ring Border</span>
            <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-concentric-inner" ${curInnerRing ? 'checked' : ''}>
          </div>
          <div class="rg-color-row">
            <span class="rg-color-label">Inner Ring Color</span>
            <div class="rg-color-picker-wrap">
              <input type="color" class="rg-color-input" data-color-target="magnates-bp-concentric-inner-color" value="${curInnerColor}">
              <span class="rg-color-hex">${curInnerColor.toUpperCase()}</span>
            </div>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Inner Ring Inset</span>
              <span class="rg-slider-val" data-val="ringInset">${curRingInset}px</span>
            </div>
            <input type="range" class="rg-range" min="4" max="32" step="1" value="${curRingInset}" data-dom-target="magnates-bp-concentric-inset" data-slider="ringInset" data-unit="px">
          </div>
        `;
        panes.look.appendChild(createLookPresetsCard(() => document.getElementById('magnates-bp-stage')));
        panes.look.appendChild(ringLookCard);
        panes.look.appendChild(createGlobalAtmosphereLookCard());

        const fxCard = document.createElement('div');
        fxCard.className = 'rg-inspector-section';
        fxCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Card Glow & Veil Contrast</span>
            <span class="rg-section-subtitle">Balance card bloom and dark veil overlays.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Concentric Card Glow</span>
              <span class="rg-slider-val" data-val="concentricGlow">${curCardGlow}%</span>
            </div>
            <input type="range" class="rg-range" min="0" max="150" step="5" value="${curCardGlow}" data-dom-target="magnates-bp-concentric-glow" data-slider="concentricGlow" data-unit="%">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Left Card Dark Veil</span>
              <span class="rg-slider-val" data-val="prod1Veil">${curLeftVeil}%</span>
            </div>
            <input type="range" class="rg-range" min="0" max="85" step="5" value="${curLeftVeil}" data-dom-target="magnates-bp-prod1-veil" data-slider="prod1Veil" data-unit="%">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Right Card Dark Veil</span>
              <span class="rg-slider-val" data-val="prod2Veil">${curRightVeil}%</span>
            </div>
            <input type="range" class="rg-range" min="0" max="85" step="5" value="${curRightVeil}" data-dom-target="magnates-bp-prod2-veil" data-slider="prod2Veil" data-unit="%">
          </div>
        `;
        panes.effects.appendChild(fxCard);

      } else if (sceneKey === 'globe_wavy_nothing') {
        if (window.RegaarderGlobeScene?.inspectorPanes) {
          window.RegaarderGlobeScene.inspectorPanes(panes);
          return;
        }
        const curGlobeText = readDomVal('magnates-bp-input-globe-text', 'FOR ALMOST NOTHING.');
        const curGlobeToggle = readDomChecked('magnates-bp-toggle-globe', true);
        const curSpinSpeed = parseFloat(readDomVal('magnates-bp-globe-spin-speed', '1.0'));
        const curSpinDir = readDomVal('magnates-bp-globe-spin-dir', 'ccw');

        const contentCard = document.createElement('div');
        contentCard.className = 'rg-inspector-section';
        contentCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">${meta.title}</span>
            <span class="rg-section-subtitle">Edit the 3D wireframe globe headline and visibility.</span>
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Globe Wavy Headline</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-globe-text" data-bind="globeText" value="${curGlobeText.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-toggle-row">
            <span class="rg-toggle-label">Show 3D Wireframe Globe</span>
            <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-globe" ${curGlobeToggle ? 'checked' : ''}>
          </div>
        `;
        panes.content.appendChild(contentCard);
        panes.content.appendChild(createFallbackQuickStyleCard());

        const motionCard = document.createElement('div');
        motionCard.className = 'rg-inspector-section';
        motionCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">3D Globe Rotation</span>
            <span class="rg-section-subtitle">Control orbital spin velocity and direction.</span>
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Orbital Spin Direction</label>
            <select class="rg-input" data-select-target="magnates-bp-globe-spin-dir">
              <option value="ccw" ${curSpinDir === 'ccw' ? 'selected' : ''}>Counter-Clockwise (Eastward)</option>
              <option value="cw" ${curSpinDir === 'cw' ? 'selected' : ''}>Clockwise (Westward)</option>
            </select>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Globe Spin Velocity</span>
              <span class="rg-slider-val" data-val="globeSpinSpeed">${curSpinSpeed.toFixed(1)}x</span>
            </div>
            <input type="range" class="rg-range" min="0.2" max="3.0" step="0.1" value="${curSpinSpeed}" data-dom-target="magnates-bp-globe-spin-speed" data-slider="globeSpinSpeed" data-unit="x">
          </div>
        `;
        panes.motion.appendChild(motionCard);
        panes.look.appendChild(createLookPresetsCard(() => document.getElementById('magnates-bp-stage')));
        panes.look.appendChild(createGlobalAtmosphereLookCard());

      } else if (sceneKey === 'dual_silhouette') {
        const curCounterText = readDomVal('magnates-bp-input-counter-text', '$1,000,000');
        const curCounterSub = readDomVal('magnates-bp-input-counter-sub', 'REWARD FOR INFORMATION');
        const curCounterToggle = readDomChecked('magnates-bp-toggle-counter', true);
        const curLeftIn = readDomVal('magnates-bp-sil-left-in', 'slide_left');
        const curLeftOut = readDomVal('magnates-bp-sil-left-out', 'dissolve');
        const curRightIn = readDomVal('magnates-bp-sil-right-in', 'slide_right');
        const curRightOut = readDomVal('magnates-bp-sil-right-out', 'dissolve');
        const curSilGlowColor = readDomVal('magnates-bp-sil-glow-color', '#38bdf8');
        const curSilGlowInt = parseFloat(readDomVal('magnates-bp-sil-glow-intensity', '95'));

        const contentCard = document.createElement('div');
        contentCard.className = 'rg-inspector-section';
        contentCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">${meta.title}</span>
            <span class="rg-section-subtitle">Configure the $1M counter and dual subject silhouettes.</span>
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Counter Headline</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-counter-text" data-bind="counterText" value="${curCounterText.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Sub-Caption Callout</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-counter-sub" data-bind="counterSub" value="${curCounterSub.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-toggle-row">
            <span class="rg-toggle-label">Show Center Counter Overlay</span>
            <input type="checkbox" class="rg-toggle-switch" data-check-target="magnates-bp-toggle-counter" ${curCounterToggle ? 'checked' : ''}>
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="sil_left">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.imageIcon}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Left Silhouette Cutout</span>
                <span class="rg-media-asset-sub">Primary foreground figure</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-sil-left">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="sil_right">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.imageIcon}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Right Silhouette Cutout</span>
                <span class="rg-media-asset-sub">Secondary foreground figure</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-sil-right">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
        `;
        panes.content.appendChild(contentCard);

        const motionCard = document.createElement('div');
        motionCard.className = 'rg-inspector-section';
        motionCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Silhouette Entrance & Exit</span>
            <span class="rg-section-subtitle">Choreograph left and right figure transitions.</span>
          </div>
          <div class="rg-field-row-2">
            <div class="rg-field-group">
              <label class="rg-field-label">Left Entrance</label>
              <select class="rg-input" data-select-target="magnates-bp-sil-left-in">
                <option value="slide_left" ${curLeftIn === 'slide_left' ? 'selected' : ''}>Slide Left</option>
                <option value="rise_up" ${curLeftIn === 'rise_up' ? 'selected' : ''}>Rise Up</option>
                <option value="zoom_in" ${curLeftIn === 'zoom_in' ? 'selected' : ''}>Zoom In</option>
              </select>
            </div>
            <div class="rg-field-group">
              <label class="rg-field-label">Left Exit</label>
              <select class="rg-input" data-select-target="magnates-bp-sil-left-out">
                <option value="dissolve" ${curLeftOut === 'dissolve' ? 'selected' : ''}>Dissolve</option>
                <option value="drop_down" ${curLeftOut === 'drop_down' ? 'selected' : ''}>Drop Down</option>
              </select>
            </div>
          </div>
          <div class="rg-field-row-2">
            <div class="rg-field-group">
              <label class="rg-field-label">Right Entrance</label>
              <select class="rg-input" data-select-target="magnates-bp-sil-right-in">
                <option value="slide_right" ${curRightIn === 'slide_right' ? 'selected' : ''}>Slide Right</option>
                <option value="rise_up" ${curRightIn === 'rise_up' ? 'selected' : ''}>Rise Up</option>
                <option value="zoom_in" ${curRightIn === 'zoom_in' ? 'selected' : ''}>Zoom In</option>
              </select>
            </div>
            <div class="rg-field-group">
              <label class="rg-field-label">Right Exit</label>
              <select class="rg-input" data-select-target="magnates-bp-sil-right-out">
                <option value="dissolve" ${curRightOut === 'dissolve' ? 'selected' : ''}>Dissolve</option>
                <option value="drop_down" ${curRightOut === 'drop_down' ? 'selected' : ''}>Drop Down</option>
              </select>
            </div>
          </div>
        `;
        panes.motion.appendChild(motionCard);
        panes.look.appendChild(createLookPresetsCard(() => document.getElementById('magnates-bp-stage')));
        panes.look.appendChild(createGlobalAtmosphereLookCard());

        const fxCard = document.createElement('div');
        fxCard.className = 'rg-inspector-section';
        fxCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Silhouette Rim Backlight</span>
            <span class="rg-section-subtitle">Control neon rim glow around both silhouettes.</span>
          </div>
          <div class="rg-color-row">
            <span class="rg-color-label">Rim Glow Color</span>
            <div class="rg-color-picker-wrap">
              <input type="color" class="rg-color-input" data-color-target="magnates-bp-sil-glow-color" value="${curSilGlowColor}">
              <span class="rg-color-hex">${curSilGlowColor.toUpperCase()}</span>
            </div>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Rim Glow Intensity</span>
              <span class="rg-slider-val" data-val="silGlowInt">${curSilGlowInt}%</span>
            </div>
            <input type="range" class="rg-range" min="0" max="150" step="5" value="${curSilGlowInt}" data-dom-target="magnates-bp-sil-glow-intensity" data-slider="silGlowInt" data-unit="%">
          </div>
        `;
        panes.effects.appendChild(fxCard);

      } else {
        // Scene 5: article_capitol_zoom / room_spawn
        const curKicker = readDomVal('magnates-bp-input-article-kicker', 'TECH & ECONOMY // INVESTIGATIVE REPORT');
        const curLine1 = readDomVal('magnates-bp-input-article-line1', 'Temu Emerges as the Biggest');
        const curLine2 = readDomVal('magnates-bp-input-article-line2', 'Shopping App in the U.S.');
        const curBody1 = readDomVal('magnates-bp-input-article-body1', 'In a matter of months, the ultra-low-cost marketplace surged past retail giants.');
        const curMarkerColor = readDomVal('magnates-bp-article-marker-color', '#fde047');
        const curSweepSpeed = parseFloat(readDomVal('magnates-bp-article-sweep-speed', '1.0'));
        const curTrackbackDur = parseFloat(readDomVal('magnates-bp-room-trackback-dur', '1.80'));

        const contentCard = document.createElement('div');
        contentCard.className = 'rg-inspector-section';
        contentCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">${meta.title}</span>
            <span class="rg-section-subtitle">Edit the investigative article card and 3D environment layers.</span>
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Section Kicker</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-article-kicker" data-bind="articleKicker" value="${curKicker.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Headline Line 1</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-article-line1" data-bind="articleLine1" value="${curLine1.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Highlighted Line 2</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-article-line2" data-bind="articleLine2" value="${curLine2.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-field-group">
            <label class="rg-field-label">Lead Paragraph</label>
            <input type="text" class="rg-input" data-dom-target="magnates-bp-input-article-body1" data-bind="articleBody1" value="${curBody1.replace(/"/g, '&quot;')}">
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="article">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.imageIcon}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Article Screenshot Card</span>
                <span class="rg-media-asset-sub">Upload custom press clipping</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-article-img">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
          <div class="rg-media-asset-row is-selectable" data-select-stage-layer="capitol">
            <div class="rg-media-asset-info">
              <div class="rg-media-asset-icon">${LUCIDE_ICONS.cube3d}</div>
              <div class="rg-media-asset-meta">
                <span class="rg-media-asset-name">Capitol Building Cutout</span>
                <span class="rg-media-asset-sub">Foreground architectural layer</span>
              </div>
            </div>
            <button type="button" class="rg-asset-replace-btn" data-file-trigger="magnates-bp-input-capitol-img">
              ${LUCIDE_ICONS.imageIcon}
              <span>Replace</span>
            </button>
          </div>
        `;
        panes.content.appendChild(contentCard);

        const motionCard = document.createElement('div');
        motionCard.className = 'rg-inspector-section';
        motionCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Highlight Sweep & Camera Pullback</span>
            <span class="rg-section-subtitle">Control marker sweep speed and 3D room trackback.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Highlight Sweep Speed</span>
              <span class="rg-slider-val" data-val="articleSweepSpeed">${curSweepSpeed.toFixed(1)}x</span>
            </div>
            <input type="range" class="rg-range" min="0.4" max="2.5" step="0.1" value="${curSweepSpeed}" data-dom-target="magnates-bp-article-sweep-speed" data-slider="articleSweepSpeed" data-unit="x">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>3D Room Trackback Duration</span>
              <span class="rg-slider-val" data-val="roomTrackbackDur">${curTrackbackDur.toFixed(2)}s</span>
            </div>
            <input type="range" class="rg-range" min="0.8" max="3.5" step="0.05" value="${curTrackbackDur}" data-dom-target="magnates-bp-room-trackback-dur" data-slider="roomTrackbackDur" data-unit="s">
          </div>
        `;
        panes.motion.appendChild(motionCard);

        const markerLookCard = document.createElement('div');
        markerLookCard.className = 'rg-inspector-section';
        markerLookCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Editorial Marker & Strip</span>
            <span class="rg-section-subtitle">Customize highlighter ink color and opacity.</span>
          </div>
          <div class="rg-color-row">
            <span class="rg-color-label">Highlighter Marker Ink</span>
            <div class="rg-color-picker-wrap">
              <input type="color" class="rg-color-input" data-color-target="magnates-bp-article-marker-color" value="${curMarkerColor}">
              <span class="rg-color-hex">${curMarkerColor.toUpperCase()}</span>
            </div>
          </div>
        `;
        panes.look.appendChild(createLookPresetsCard(() => document.getElementById('magnates-bp-stage')));
        panes.look.appendChild(markerLookCard);
        panes.look.appendChild(createGlobalAtmosphereLookCard());
      }

      // Always ensure Effects tab has Optical & Atmosphere card if not already populated
      if (panes.effects.children.length === 0) {
        const curGlowVal = parseFloat(readDomVal('magnates-bp-logo-glow-intensity', '90'));
        const fxCard = document.createElement('div');
        fxCard.className = 'rg-inspector-section';
        fxCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Optical & Atmosphere</span>
            <span class="rg-section-subtitle">Fine-tune rim glow and vignette falloff.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Rim Glow Intensity</span>
              <span class="rg-slider-val" data-val="glow_${sceneKey}">${curGlowVal}%</span>
            </div>
            <input type="range" class="rg-range" min="0" max="100" value="${curGlowVal}" data-dom-target="magnates-bp-logo-glow-intensity" data-slider="glow_${sceneKey}" data-unit="%">
          </div>
        `;
        panes.effects.appendChild(fxCard);
      }

      // Scene-scoped Advanced Controls for Scenes 1–5
      if (advDrawer) {
        const curLineGap = parseFloat(readDomVal('magnates-bp-wavy-line-gap', '16'));
        const curRevealSpeed = parseFloat(readDomVal('magnates-bp-wavy-reveal-speed', '1.0'));

        const sceneAdvCard = document.createElement('div');
        sceneAdvCard.className = 'rg-inspector-section';
        sceneAdvCard.innerHTML = `
          <div class="rg-section-header">
            <span class="rg-section-title">Scene Timing & Spatial Calibration</span>
            <span class="rg-section-subtitle">Precision controls for ${meta.title}.</span>
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Backdrop Darkness</span>
              <span class="rg-slider-val" data-val="bgDark_${sceneKey}">${curBgDarkGlobal}%</span>
            </div>
            <input type="range" class="rg-range" min="20" max="100" step="2" value="${curBgDarkGlobal}" data-dom-target="magnates-bp-bg-darkness" data-slider="bgDark_${sceneKey}" data-unit="%">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Typography Line Spacing</span>
              <span class="rg-slider-val" data-val="lineGap_${sceneKey}">${curLineGap}px</span>
            </div>
            <input type="range" class="rg-range" min="4" max="42" step="2" value="${curLineGap}" data-dom-target="magnates-bp-wavy-line-gap" data-slider="lineGap_${sceneKey}" data-unit="px">
          </div>
          <div class="rg-slider-row">
            <div class="rg-slider-header">
              <span>Reveal Pacing</span>
              <span class="rg-slider-val" data-val="revealSpd_${sceneKey}">${curRevealSpeed.toFixed(1)}x</span>
            </div>
            <input type="range" class="rg-range" min="0.4" max="2.2" step="0.1" value="${curRevealSpeed}" data-dom-target="magnates-bp-wavy-reveal-speed" data-slider="revealSpd_${sceneKey}" data-unit="x">
          </div>
        `;
        advDrawer.appendChild(sceneAdvCard);
      }
    }

    // Wire inputs, sliders, color pickers, checkboxes, selects, action buttons, shape builders, and stage layer selection across all 4 panes + Advanced Controls drawer
    const allContainers = [...Object.values(panes), advDrawer].filter(Boolean);
    allContainers.forEach((container) => {
      container.querySelectorAll('input[data-bind]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const key = inp.getAttribute('data-bind');
          const domTargetId = inp.getAttribute('data-dom-target');
          p[key] = inp.value;
          if (domTargetId) {
            writeDomVal(domTargetId, inp.value);
          }
          triggerBlueprintRender();
        });
      });

      container.querySelectorAll('input[data-slider]').forEach((rng) => {
        rng.addEventListener('input', () => {
          const key = rng.getAttribute('data-slider');
          const unit = rng.getAttribute('data-unit') || '';
          const domTargetId = rng.getAttribute('data-dom-target');
          p[key] = parseFloat(rng.value);
          const valSpan = container.querySelector(`[data-val="${key}"]`);
          if (valSpan) valSpan.textContent = rng.value + unit;
          if (domTargetId) {
            writeDomVal(domTargetId, rng.value);
          }
          triggerBlueprintRender();
        });
      });

      container.querySelectorAll('input[data-color-target]').forEach((colInput) => {
        colInput.addEventListener('input', () => {
          const targetId = colInput.getAttribute('data-color-target');
          const hexEl = colInput.parentElement && colInput.parentElement.querySelector('.rg-color-hex');
          if (hexEl) hexEl.textContent = (colInput.value || '').toUpperCase();
          if (targetId) writeDomVal(targetId, colInput.value);
          triggerBlueprintRender();
        });
      });

      container.querySelectorAll('[data-swatch-color]').forEach((swatchBtn) => {
        swatchBtn.addEventListener('click', () => {
          const hex = swatchBtn.getAttribute('data-swatch-color');
          const targetId = swatchBtn.getAttribute('data-swatch-target');
          if (hex && targetId) {
            writeDomVal(targetId, hex);
            const colInp = container.querySelector(`input[data-color-target="${targetId}"]`);
            if (colInp) {
              colInp.value = hex;
              const hexSpan = colInp.parentElement && colInp.parentElement.querySelector('.rg-color-hex');
              if (hexSpan) hexSpan.textContent = hex.toUpperCase();
            }
            triggerBlueprintRender();
          }
        });
      });

      container.querySelectorAll('input[data-check-target]').forEach((chk) => {
        chk.addEventListener('change', () => {
          const targetId = chk.getAttribute('data-check-target');
          if (targetId) writeDomChecked(targetId, chk.checked);
          triggerBlueprintRender();
        });
      });

      container.querySelectorAll('select[data-select-target]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const targetId = sel.getAttribute('data-select-target');
          if (targetId) writeDomVal(targetId, sel.value);
          triggerBlueprintRender();
        });
      });

      container.querySelectorAll('[data-btn-target]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-btn-target');
          const origBtn = targetId ? document.getElementById(targetId) : null;
          if (origBtn) origBtn.click();
        });
      });

      container.querySelectorAll('[data-add-shape]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const shapeType = btn.getAttribute('data-add-shape');
          if (typeof window.addMagnatesBPCustomShape === 'function') {
            window.addMagnatesBPCustomShape(shapeType);
          }
        });
      });

      container.querySelectorAll('[data-shape-clear]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof window.clearMagnatesBPCustomShapes === 'function') {
            window.clearMagnatesBPCustomShapes();
          }
        });
      });

      container.querySelectorAll('[data-select-stage-layer]').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          const layerKey = row.getAttribute('data-select-stage-layer');
          if (layerKey && typeof window.selectMagnatesBPLayer === 'function') {
            window.selectMagnatesBPLayer(layerKey);
          }
        });
      });

      container.querySelectorAll('[data-file-trigger]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const targetId = btn.getAttribute('data-file-trigger');
          const fileInput = targetId ? document.getElementById(targetId) : null;
          if (fileInput) {
            fileInput.click();
          }
        });
      });
    });
  }

  let syncBlueprintSceneUIRef = null;

  function mountMagnatesBlueprintRedesign() {
    const modal = document.getElementById('modal-magnates-paper-blueprint-suite');
    const modalBox = document.getElementById('magnates-bp-modal-box');
    const previewCol = document.getElementById('magnates-bp-preview-col');
    const canvasBox = document.getElementById('magnates-bp-canvas-box');
    const stage = document.getElementById('magnates-bp-stage');
    const inspectorCol = document.getElementById('magnates-bp-inspector-col');
    if (!modal || !modalBox || !canvasBox || !stage || !inspectorCol) return;
    if (modalBox.dataset.rgMounted === '1') return;
    modalBox.dataset.rgMounted = '1';

    // Hide the legacy header bar (first child of modalBox)
    const legacyHeader = modalBox.children[0];
    if (legacyHeader) legacyHeader.classList.add('rg-legacy-header-hidden');

    // Hide all legacy playback rows/pills beneath #magnates-bp-stage inside #magnates-bp-canvas-box (keep stage and unified .rg-stage-toolbar visible)
    Array.from(canvasBox.children).forEach((child) => {
      if (child !== stage && !child.classList.contains('rg-stage-toolbar')) {
        child.classList.add('rg-legacy-playback-hidden');
      }
    });

    // Wire Aspect Ratio Switcher inside #magnates-bp-stage-toolbar
    const bpAspectBtn = document.getElementById('bp-modal-btn-aspect');
    const bpAspectMenu = document.getElementById('bp-modal-aspect-menu');
    const bpAspectVal = document.getElementById('bp-modal-val-aspect');
    if (bpAspectBtn && bpAspectMenu && !bpAspectBtn.dataset.boundAspect) {
      bpAspectBtn.dataset.boundAspect = '1';
      const aspectLabels = { '16:9': '16:9 YouTube', '9:16': '9:16 TikTok', '1:1': '1:1 Square', '4:5': '4:5 Portrait', '21:9': '21:9 Cinema' };
      bpAspectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        bpAspectMenu.style.display = bpAspectMenu.style.display === 'none' || !bpAspectMenu.style.display ? 'block' : 'none';
      });
      bpAspectMenu.querySelectorAll('[data-bp-ratio]').forEach((opt) => {
        opt.addEventListener('click', (e) => {
          e.stopPropagation();
          const ratio = opt.getAttribute('data-bp-ratio') || '16:9';
          stage.style.aspectRatio = ratio.replace(':', ' / ');
          if (bpAspectVal) bpAspectVal.textContent = aspectLabels[ratio] || ratio;
          bpAspectMenu.querySelectorAll('[data-bp-ratio]').forEach((b) => b.classList.toggle('active', b === opt));
          bpAspectMenu.style.display = 'none';
        });
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('#bp-modal-btn-aspect') && !e.target.closest('#bp-modal-aspect-menu')) {
          bpAspectMenu.style.display = 'none';
        }
      });
    }

    // CRITICAL FIX: workspaceRow is the parent of #magnates-bp-preview-col AND #magnates-bp-inspector-col
    const workspaceRow = previewCol ? previewCol.parentElement : canvasBox.parentElement;
    if (workspaceRow) workspaceRow.classList.add('rg-workspace-split');
    if (previewCol) previewCol.classList.add('rg-center-column');

    const closeSuite = () => {
      if (window.RegaarderContextualToolbar) window.RegaarderContextualToolbar.hide();
      if (typeof window.deselectMagnatesBPLayer === 'function') window.deselectMagnatesBPLayer();
      const closeBtn = document.getElementById('btn-close-magnates-bp-suite');
      if (closeBtn) closeBtn.click();
      else modal.style.display = 'none';
    };

    const applySuite = () => {
      const applyBtn = document.getElementById('btn-apply-magnates-bp-suite');
      if (applyBtn) applyBtn.click();
    };

    const getActiveSceneKey = () => {
      const presetSelect = document.getElementById('magnates-bp-select-preset');
      if (presetSelect && presetSelect.value && BLUEPRINT_SCENE_META[presetSelect.value] && presetSelect.value !== 'full_story_flow') {
        return presetSelect.value;
      }
      const activePill = document.querySelector('.btn-bp-scene-pill.active');
      if (activePill) {
        const pKey = activePill.getAttribute('data-preset') || activePill.getAttribute('data-scene');
        if (pKey && BLUEPRINT_SCENE_META[pKey] && pKey !== 'full_story_flow') return pKey;
      }
      return 'printer_glitch_card';
    };

    const switchScene = (sceneKey) => {
      if (window.HPDocEngine && window.HPDocEngine.chapterMap && window.HPDocEngine.chapterMap[sceneKey]) {
        window.HPDocEngine.selectChapter(sceneKey);
        syncBlueprintSceneUI(sceneKey);
        return;
      }
      const card = document.querySelector(`.bp-storyboard-scene-card[data-scene-card="${sceneKey}"]`);
      const pill = document.querySelector(`.btn-bp-scene-pill[data-preset="${sceneKey}"], .btn-bp-scene-pill[data-scene="${sceneKey}"]`);
      if (card) card.click();
      else if (pill) pill.click();
      syncBlueprintSceneUI(sceneKey);
    };

    const BP_PRESET_TO_TPL_ID = {
      printer_glitch_card: 'magnates-media-printer-glitch-card',
      full_story_flow: 'magnates-media-paper-blueprint',
      brand_wavy_intro: 'magnates-media-brand-wavy-hook',
      products_unfurl: 'magnates-media-product-price-unfurl',
      globe_wavy_nothing: 'magnates-media-globe-wavy-nothing',
      dual_silhouette: 'magnates-media-dual-silhouettes',
      article_capitol_zoom: 'magnates-media-article-capitol-zoom',
      room_spawn: 'magnates-media-article-capitol-zoom'
    };

    const BP_TPL_ID_TO_PRESET = {
      'magnates-media-printer-glitch-card': 'printer_glitch_card',
      'magnates-media-paper-blueprint': 'full_story_flow',
      'magnates-media-brand-wavy-hook': 'brand_wavy_intro',
      'magnates-media-product-price-unfurl': 'products_unfurl',
      'magnates-media-globe-wavy-nothing': 'globe_wavy_nothing',
      'magnates-media-dual-silhouettes': 'dual_silhouette',
      'magnates-media-article-capitol-zoom': 'article_capitol_zoom'
    };

    const CURATED_TEMPLATE_CARD_META = {
      'regaarder-origins-slow-reveal': {
        shortTitle: 'Origins Slow Reveal',
        shortSub: 'Eye Strip & Paper Tears',
        cat: 'Cinematic',
        thumb: '/assets/regaarder-motion/portrait.png',
        priority: 0
      },
      'regaarder-pele-pact-chapter': {
        shortTitle: 'The Pelé Pact',
        shortSub: 'Chapter 6 · 18:50–20:14',
        cat: 'Documentary',
        thumb: '/assets/regaarder-motion/portrait.png',
        priority: 1
      },
      'regaarder-minute16-chapter': {
        shortTitle: 'Minute 16 Chapter',
        shortSub: 'Ships & Warehouse',
        cat: 'Documentary',
        thumb: '/assets/regaarder-motion/portrait.png',
        priority: 2
      },
      'regaarder-minute17-chapter': {
        shortTitle: 'Minute 17 Chapter',
        shortSub: 'Next Gen & Split Flare',
        cat: 'Documentary',
        thumb: '/assets/regaarder-motion/portrait.png',
        priority: 3
      },
      'regaarder-final-chapter': {
        shortTitle: 'The Final Chapter',
        shortSub: 'Revival & Flame Overlays',
        cat: 'Documentary',
        thumb: '/assets/regaarder-motion/fire.png',
        priority: 4
      },
      'regaarder-native3d-surface-builder': {
        shortTitle: 'Native 3D Builder',
        shortSub: 'Multires & Surface UV',
        cat: '3D Spatial',
        thumb: '/assets/regaarder-motion/standing.png',
        priority: 5
      },
      'magnates-media-printer-glitch-card': {
        shortTitle: 'Cinematic White Glitch',
        shortSub: 'Floating Card Reveal',
        cat: 'Product',
        thumb: '/jani_cinematic_letterbox_ref.png',
        priority: 1
      },
      'jani-spin-flash-glitch-reveal': {
        shortTitle: 'Circular Spin',
        shortSub: 'Falling Particles',
        cat: 'Motion',
        thumb: '/interview_cutin_cinematic.jpg',
        priority: 2
      },
      'jani-flash-quad-sequence': {
        shortTitle: '4-Beat Flash',
        shortSub: 'Directional Slide',
        cat: 'Cinematic',
        thumb: '/assets/editorial-motion/quad-engineer-1.webp',
        priority: 3
      },
      'magnates-media-globe-wavy-nothing': {
        shortTitle: 'Spinning Earth',
        shortSub: 'Globe Reveal',
        cat: 'Cinematic',
        thumb: '/globe_atlantic_clean.svg',
        priority: 4
      },
      'jani-cinematic-letterbox': {
        shortTitle: 'Documentary Letterbox',
        shortSub: 'Animated Captions',
        cat: 'Cinematic',
        thumb: '/assets/letterbox/documentary-research-room.webp',
        priority: 5
      },
      'magnates-media-product-price-unfurl': {
        shortTitle: 'Product Unfurl',
        shortSub: 'Price Tag Reveal',
        cat: 'Product',
        thumb: '/printer_card_thumb.png',
        priority: 6
      },
      'magnates-media-brand-wavy-hook': {
        shortTitle: 'Brand Wavy Hook',
        shortSub: 'Logo & Grid Intro',
        cat: 'Motion',
        thumb: '/temu_logo_cutout.png',
        priority: 7
      },
      'magnates-media-dual-silhouettes': {
        shortTitle: 'Dual Silhouettes',
        shortSub: 'Split Character Reveal',
        cat: 'Cinematic',
        thumb: '/silhouettes_reference.png',
        priority: 8
      },
      'magnates-media-article-capitol-zoom': {
        shortTitle: 'Article Callout',
        shortSub: '3D Pedestal Zoom',
        cat: 'Text',
        thumb: '/forbes_article_reference.png',
        priority: 9
      },
      'magnates-media-paper-blueprint': {
        shortTitle: '6-Scene Storyboard',
        shortSub: 'Full Documentary Flow',
        cat: 'Cinematic',
        thumb: '/magnates_paper_blueprint_thumbnail.svg',
        priority: 10
      }
    };

    function getCleanTemplateCardMeta(t) {
      if (!t) return { shortTitle: 'Studio Template', shortSub: 'Motion Scene', cat: 'Cinematic', priority: 999 };
      if (CURATED_TEMPLATE_CARD_META[t.id]) {
        return CURATED_TEMPLATE_CARD_META[t.id];
      }
      let rawTitle = (t.title || 'Studio Scene').split('(')[0].trim();
      rawTitle = rawTitle
        .replace(/^(James Jani|Magnates Media|Alex Hormozi|Vox Style|Johnny Harris|Iman Gadzhi|Ali Abdaal|MrBeast)\s+/i, '')
        .trim();

      let shortTitle = rawTitle;
      let shortSub = '';

      if (rawTitle.includes('&')) {
        const parts = rawTitle.split('&');
        shortTitle = parts[0].trim();
        shortSub = parts.slice(1).join('&').trim();
      } else if (rawTitle.includes(' - ')) {
        const parts = rawTitle.split(' - ');
        shortTitle = parts[0].trim();
        shortSub = parts.slice(1).join(' ').trim();
      } else {
        const words = rawTitle.split(/\s+/);
        if (words.length > 3) {
          shortTitle = words.slice(0, 3).join(' ');
          shortSub = words.slice(3, 6).join(' ');
        }
      }

      if (!shortSub) {
        if (t.badge) {
          shortSub = String(t.badge).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
        } else if (t.category) {
          shortSub = `${t.category} Preset`;
        } else {
          shortSub = 'Motion Preset';
        }
      }

      const hay = `${t.title || ''} ${t.description || ''} ${t.category || ''} ${(t.tags || []).join(' ')}`.toLowerCase();
      let cat = 'Cinematic';
      if (hay.includes('product') || hay.includes('price') || hay.includes('card') || hay.includes('printer') || hay.includes('commerce')) {
        cat = 'Product';
      } else if (hay.includes('text') || hay.includes('caption') || hay.includes('quote') || hay.includes('title') || hay.includes('article') || hay.includes('kinetic')) {
        cat = 'Text';
      } else if (hay.includes('spin') || hay.includes('motion') || hay.includes('zoom') || hay.includes('transition') || hay.includes('wavy') || hay.includes('swipe')) {
        cat = 'Motion';
      }

      return {
        shortTitle,
        shortSub,
        cat,
        priority: 100
      };
    }

    function renderTransitionLibrary(drawerEl) {
      const grid=drawerEl.querySelector('[data-role="tpl-lib-grid"]');if(!grid)return;
      const list=typeof getStoryboardTransitions==='function'?getStoryboardTransitions():[];
      grid.replaceChildren();
      for(const item of list){
        const card=document.createElement('button');card.type='button';card.className='rg-tpl-lib-card rg-transition-library-card';card.dataset.transitionId=item.id;card.dataset.tplCat='All';card.dataset.tplSearch=`${item.name||''} ${item.desc||''}`.toLowerCase();card.setAttribute('aria-pressed','false');
        const thumb=document.createElement('div');thumb.className='rg-tpl-lib-thumb';
        if(item.previewHtml)thumb.innerHTML=item.previewHtml;else{const stage=document.createElement('div');stage.className='rg-sb-transition-sample';stage.dataset.effect=item.id;stage.append(document.createElement('span'),document.createElement('span'));thumb.append(stage);}
        const meta=document.createElement('div');meta.className='rg-tpl-lib-meta';const title=document.createElement('span');title.className='rg-tpl-lib-title';title.textContent=item.name||item.id;const sub=document.createElement('span');sub.className='rg-tpl-lib-sub';sub.textContent=item.duration?`${item.duration}s`:'Direct cut';meta.append(title,sub);card.append(thumb,meta);
        card.onclick=()=>{grid.querySelectorAll('.rg-tpl-lib-card').forEach(x=>{x.classList.toggle('is-selected',x===card);x.setAttribute('aria-pressed',String(x===card));});drawerEl.dataset.selectedTransitionId=item.id;drawerEl.querySelector('[data-role="tpl-lib-footer-status"]').textContent=`Selected: ${title.textContent}`;drawerEl.querySelector('[data-role="tpl-lib-footer"]').hidden=false;};grid.append(card);
      }
      drawerEl.querySelector('[data-role="tpl-lib-footer"]').hidden=true;
      const preview=drawerEl.querySelector('[data-role="tpl-lib-footer-preview"]');if(preview)preview.onclick=()=>{const card=grid.querySelector('.is-selected');if(card){card.classList.remove('is-previewing');void card.offsetWidth;card.classList.add('is-previewing');setTimeout(()=>card.classList.remove('is-previewing'),2200);}};
    }

    function renderUnifiedTemplatesLibraryDrawer(drawerEl, opts) {
      if (!drawerEl) return;
      const options = opts || {};

      if (typeof EFFECT_TEMPLATES_DATA !== 'undefined' && Array.isArray(EFFECT_TEMPLATES_DATA)) {
        if (!EFFECT_TEMPLATES_DATA.some((t) => t.id === 'jani-cinematic-letterbox')) {
          EFFECT_TEMPLATES_DATA.unshift({
            id: 'jani-cinematic-letterbox',
            title: 'Documentary Letterbox & Animated Captions',
            category: 'Documentary',
            badge: 'EDITABLE CAPTIONS',
            description: 'Black cinema bars frame the shot while an animated caption glides across a layered scene.',
            defaultImage: '/assets/letterbox/documentary-research-room.webp',
            timeToApply: '6s',
            tags: ['documentary', 'letterbox', 'caption', 'kinetic typography', 'parallax']
          });
        }
        const removedTemplateIds = new Set(['barry-minkow-contract-deception', 'barry-sacramento-interior-flythrough', 'barry-sacramento-searchlight']);
        EFFECT_TEMPLATES_DATA.splice(0, EFFECT_TEMPLATES_DATA.length, ...EFFECT_TEMPLATES_DATA.filter((t) => !removedTemplateIds.has(t.id)));
        if (Array.isArray(window.NEW_TESTER_TEMPLATES)) {
          window.NEW_TESTER_TEMPLATES = window.NEW_TESTER_TEMPLATES.filter((t) => !removedTemplateIds.has(t.id));
        }
      }

      if (!drawerEl.dataset.rgUpgradedV2) {
        drawerEl.dataset.rgUpgradedV2 = '1';
        drawerEl.dataset.activeCat = 'All';
        drawerEl.setAttribute('role','region');
        drawerEl.setAttribute('aria-label','Templates');
        const LIBRARY_MODES = [
          { id: 'templates', title: 'Templates', sub: 'Ready-made animated scenes', icon: LUCIDE_ICONS.templatesTop, cols: 2 },
          { id: 'filters', title: 'Filters & Looks', sub: 'Color grading and visual styles', icon: '<svg viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>', cols: 3 },
          { id: 'transitions', title: 'Transitions', sub: 'Movement between scenes', icon: '<svg viewBox="0 0 24 24"><path d="m17 2 4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14"></path><path d="m7 22-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path></svg>', cols: 3 },
          { id: 'effects', title: 'Effects', sub: 'Overlays and visual effects', icon: '<svg viewBox="0 0 24 24"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path></svg>', cols: 3 },
          { id: 'assets', title: 'Assets', sub: 'Images, videos and objects', icon: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg>', cols: 2 },
          { id: 'audio', title: 'Audio', sub: 'Music and sound effects', icon: '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>', cols: 2 }
        ];
        drawerEl.dataset.activeLib = drawerEl.dataset.activeLib || 'templates';
        drawerEl.innerHTML = `
          <div class="rg-tpl-lib-header">
            <div class="rg-tpl-lib-header-left">
              <button type="button" class="rg-tpl-lib-switcher-btn" data-role="tpl-lib-switcher" aria-expanded="false" aria-haspopup="menu">
                <span class="rg-tpl-lib-icon" aria-hidden="true">${LUCIDE_ICONS.templatesTop}</span>
                <span class="rg-tpl-lib-title-text" data-role="tpl-lib-heading">Templates</span>
                <span class="rg-tpl-lib-chevron" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"></path></svg>
                </span>
              </button>
            </div>
            <div class="rg-tpl-lib-header-actions">
              <div class="rg-tpl-lib-view-wrap">
                <button type="button" class="rg-tpl-lib-view-trigger" aria-label="Library layout" aria-haspopup="true" aria-expanded="false">⋯</button>
                <div class="rg-tpl-lib-view-options" role="group" aria-label="Library layout" hidden>
                  <button type="button" data-lib-view="compact" aria-pressed="true">Compact</button>
                  <button type="button" data-lib-view="expanded" aria-pressed="false">Expanded</button>
                  <button type="button" data-lib-view="large" aria-pressed="false">Large previews</button>
                </div>
              </div>
              <button type="button" class="rg-tpl-lib-expand" data-role="tpl-lib-expand" aria-label="Expand library width" title="Expand / collapse width">
                <svg viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
              </button>
              <button type="button" class="rg-tpl-lib-close" data-role="tpl-lib-close" aria-label="Close library">&#x2715;</button>
            </div>
            <div class="rg-tpl-lib-menu" data-role="tpl-lib-menu" role="menu" hidden>
              <div class="rg-tpl-lib-menu-label">Browse library</div>
              ${LIBRARY_MODES.map((m) => `
                <button type="button" class="rg-tpl-lib-menu-item ${m.id === 'templates' ? 'is-active' : ''}" data-lib-id="${m.id}" role="menuitem">
                  <span class="rg-tpl-lib-menu-item-icon" aria-hidden="true">${m.icon}</span>
                  <span class="rg-tpl-lib-menu-item-copy">
                    <span class="rg-tpl-lib-menu-item-title">${m.title}</span>
                    <span class="rg-tpl-lib-menu-item-sub">${m.sub}</span>
                  </span>
                  <span class="rg-tpl-lib-menu-item-check" aria-hidden="true">&#x2713;</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="rg-tpl-lib-search-row">
            <div class="rg-tpl-lib-search-wrap">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="search" aria-label="Search templates" class="rg-tpl-lib-search-input" data-role="tpl-lib-search" placeholder="Search templates..." /><span class="rg-tpl-lib-search-count" data-role="tpl-lib-search-count"></span>
            </div>
          </div>
          <div class="rg-tpl-lib-cats" data-role="tpl-lib-cats" role="group" aria-label="Template categories">
            ${['All', 'Product', 'Cinematic', 'Text', 'Motion'].map((c) => `
              <button type="button" class="rg-tpl-lib-cat-pill ${c === 'All' ? 'is-active' : ''}" data-cat="${c}" aria-pressed="${c === 'All'}">${c}</button>
            `).join('')}
          </div>
          <div class="rg-tpl-lib-count" data-role="tpl-lib-count">Templates</div>
          <div class="rg-tpl-lib-grid" data-role="tpl-lib-grid"></div>
          <p class="rg-tpl-lib-empty" role="status" hidden>No templates match your search.</p>
          <div class="rg-tpl-lib-footer" data-role="tpl-lib-footer" hidden>
            <span class="rg-tpl-lib-footer-status" data-role="tpl-lib-footer-status">Select an item</span>
            <button type="button" class="rg-tpl-lib-footer-btn" data-role="tpl-lib-footer-preview">Preview</button><button type="button" class="rg-tpl-lib-footer-btn" data-role="tpl-lib-footer-apply">Use template</button>
          </div>
        `;

        const switcherBtn = drawerEl.querySelector('[data-role="tpl-lib-switcher"]');
        const switcherMenu = drawerEl.querySelector('[data-role="tpl-lib-menu"]');
        const expandBtn = drawerEl.querySelector('[data-role="tpl-lib-expand"]');
        const closeBtn = drawerEl.querySelector('[data-role="tpl-lib-close"]');
        const closeMenu = () => {
          if (switcherMenu) switcherMenu.hidden = true;
          if (switcherBtn) switcherBtn.setAttribute('aria-expanded', 'false');
        };
        if (switcherBtn && switcherMenu) {
          switcherBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const nextOpen = switcherMenu.hidden;
            switcherMenu.hidden = !nextOpen;
            switcherBtn.setAttribute('aria-expanded', String(nextOpen));
          });
          document.addEventListener('click', (e) => {
            if (!switcherMenu.hidden && !drawerEl.contains(e.target)) closeMenu();
          });
          switcherMenu.querySelectorAll('.rg-tpl-lib-menu-item').forEach((item) => {
            item.addEventListener('click', event => {
              const libId = item.getAttribute('data-lib-id') || 'templates';
              closeMenu();
              if (libId === 'filters') {
                event.stopPropagation();
                drawerEl.style.display = 'none';
                if (typeof window.rgOpenFilterModal === 'function') {
                  window.rgOpenFilterModal();
                } else {
                  const filterBtn = document.getElementById('btn-cbar-filter') || document.getElementById('btn-rail-filters');
                  const filterModal = document.getElementById('cbar-filter-modal');
                  if (filterModal) {
                    if (filterModal.parentElement !== document.body) document.body.appendChild(filterModal);
                    filterModal.style.position = 'fixed';
                    filterModal.style.zIndex = '2147483647';
                    filterModal.style.top = '96px';
                    filterModal.style.left = '72px';
                    filterModal.style.display = 'block';
                    if (typeof renderFilterPresetsUI === 'function') renderFilterPresetsUI();
                  } else if (filterBtn) {
                    filterBtn.click();
                  }
                }
                return;
              }
              if (libId === 'assets' || libId === 'audio') {
                const railTarget = document.getElementById(libId === 'assets' ? 'btn-rail-assets' : 'btn-rail-audio')
                  || document.querySelector(`[data-rail-tab="${libId}"]`);
                if (railTarget) {
                  drawerEl.style.display = 'none';
                  railTarget.click();
                  return;
                }
              }
              const mode = LIBRARY_MODES.find((m) => m.id === libId) || LIBRARY_MODES[0];
              drawerEl.dataset.activeLib = libId;
              switcherMenu.querySelectorAll('.rg-tpl-lib-menu-item').forEach((el) => {
                el.classList.toggle('is-active', el === item);
              });
              const headingEl = drawerEl.querySelector('[data-role="tpl-lib-heading"]');
              const iconEl = switcherBtn.querySelector('.rg-tpl-lib-icon');
              const searchEl = drawerEl.querySelector('[data-role="tpl-lib-search"]');
              const gridEl = drawerEl.querySelector('[data-role="tpl-lib-grid"]');
              if (headingEl) headingEl.textContent = mode.title;
              if (iconEl) iconEl.innerHTML = mode.icon;
              if (searchEl) searchEl.placeholder = `Search ${mode.title.toLowerCase()}...`;
              if (gridEl) gridEl.classList.toggle('is-3col', mode.cols === 3);
              const catMap = { templates: 'All', transitions: 'All', effects: 'Cinematic', assets: 'Product', audio: 'All' };
              const targetCat = catMap[libId] || 'All';
              drawerEl.dataset.activeCat = targetCat;
              drawerEl.querySelectorAll('.rg-tpl-lib-cat-pill').forEach((p) => {
                const isTarget = (p.getAttribute('data-cat') || 'All') === targetCat;
                p.classList.toggle('is-active', isTarget);
                p.setAttribute('aria-pressed', String(isTarget));
              });
              const cats = drawerEl.querySelector('[data-role="tpl-lib-cats"]'); if(cats) cats.hidden = libId === 'transitions';
              const applyLabel = drawerEl.querySelector('[data-role="tpl-lib-footer-apply"]'); if(applyLabel) applyLabel.textContent = libId === 'transitions' ? 'Use transition' : 'Use template';
              if (libId === 'transitions') renderTransitionLibrary(drawerEl);
              else if (libId === 'templates') renderUnifiedTemplatesLibraryDrawer(drawerEl, options);
              drawerEl.dispatchEvent(new Event('rg:templates-rendered'));
            });
          });
        }
        const viewTrigger = drawerEl.querySelector('.rg-tpl-lib-view-trigger');
        const viewMenu = drawerEl.querySelector('.rg-tpl-lib-view-options');
        viewTrigger.addEventListener('click', () => {
          viewMenu.hidden = !viewMenu.hidden;
          viewTrigger.setAttribute('aria-expanded', String(!viewMenu.hidden));
        });
        document.addEventListener('pointerdown', event => {
          if (!event.target.closest('.rg-tpl-lib-view-wrap')) {
            viewMenu.hidden = true;
            viewTrigger.setAttribute('aria-expanded', 'false');
          }
        });
        const setLibraryView = view => {
          drawerEl.dataset.libView = view;
          drawerEl.classList.toggle('is-expanded', view !== 'compact');
          drawerEl.querySelectorAll('[data-lib-view]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.libView === view));
          });
          expandBtn?.setAttribute('aria-label', view === 'compact' ? 'Expand library width' : 'Collapse library width');
        };
        drawerEl.querySelectorAll('[data-lib-view]').forEach(button => {
          button.addEventListener('click', () => { setLibraryView(button.dataset.libView); viewMenu.hidden = true; viewTrigger.setAttribute('aria-expanded', 'false'); });
        });
        if (expandBtn) {
          expandBtn.addEventListener('click', () => setLibraryView(drawerEl.dataset.libView === 'compact' ? 'expanded' : 'compact'));
        }
        setLibraryView('compact');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            closeMenu();
            drawerEl.style.display = 'none';
          });
        }

        drawerEl.addEventListener('keydown', event => {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          if (!viewMenu.hidden) {
            viewMenu.hidden = true;
            viewTrigger.setAttribute('aria-expanded', 'false');
            viewTrigger.focus();
            return;
          }
          if (switcherMenu && !switcherMenu.hidden) {
            closeMenu();
            return;
          }
          drawerEl.style.display = 'none';
        });

        const applyFilters = () => {
          const searchInput = drawerEl.querySelector('[data-role="tpl-lib-search"]');
          const q = ((searchInput && searchInput.value) || '').toLowerCase().trim();
          const activeCat = drawerEl.dataset.activeCat || 'All';
          const gridEl = drawerEl.querySelector('[data-role="tpl-lib-grid"]');
          const countEl = drawerEl.querySelector('[data-role="tpl-lib-count"]');
          if (!gridEl) return;

          let visible = 0;
          gridEl.querySelectorAll('.rg-tpl-lib-card').forEach((card) => {
            const cardCat = card.getAttribute('data-tpl-cat') || 'Cinematic';
            const hay = (card.getAttribute('data-tpl-search') || '').toLowerCase();
            const catMatch = (activeCat === 'All') || (cardCat.toLowerCase() === activeCat.toLowerCase());
            const qMatch = !q || hay.includes(q);
            card.hidden = !(catMatch && qMatch);
            if (!card.hidden) visible++;
          });
          const searchCount = drawerEl.querySelector('[data-role="tpl-lib-search-count"]');
          if (searchCount) searchCount.textContent = '';
          if (countEl) {
            const libLabel = (drawerEl.querySelector('[data-role="tpl-lib-heading"]')?.textContent || 'templates').toLowerCase();
            countEl.hidden = !q && activeCat === 'All';
            countEl.textContent = `${visible} matching ${libLabel}`;
          }
          drawerEl.querySelector('.rg-tpl-lib-empty').hidden = visible > 0;
        };
        drawerEl.addEventListener('rg:templates-rendered', applyFilters);

        const searchInput = drawerEl.querySelector('[data-role="tpl-lib-search"]');
        if (searchInput) {
          searchInput.addEventListener('input', applyFilters);
        }

        drawerEl.querySelectorAll('.rg-tpl-lib-cat-pill').forEach((pill) => {
          pill.addEventListener('click', () => {
            const cat = pill.getAttribute('data-cat') || 'All';
            drawerEl.dataset.activeCat = cat;
            drawerEl.querySelectorAll('.rg-tpl-lib-cat-pill').forEach((p) => {
              p.classList.toggle('is-active', p === pill);
              p.setAttribute('aria-pressed', String(p === pill));
            });
            applyFilters();
          });
        });

        const footerApply = drawerEl.querySelector('[data-role="tpl-lib-footer-apply"]');
        if (footerApply) {
          footerApply.addEventListener('click', () => {
            if (drawerEl.dataset.activeLib === 'transitions') {
              const selected=drawerEl.dataset.selectedTransitionId;
              const index=typeof activeStoryboardSceneIndex==='number'?activeStoryboardSceneIndex:0;
              const current=typeof projectScenes!=='undefined'?projectScenes[index]:null;
              if (!current || !projectScenes[index+1]) { if(typeof showTextTimingAlert==='function') showTextTimingAlert('Add a second scene to use a transition.','info'); return; }
              current.transitionOut=selected==='none'?'':selected; current.transitionDuration=null;current.transitionDirection=null;
              if(typeof populateModalScenesStoryboard==='function') populateModalScenesStoryboard();
              drawerEl.style.display='none'; return;
            }
            const selected = drawerEl.querySelector('.rg-tpl-lib-card.is-selected');
            if (selected) {
              const tplId = selected.dataset.templateId;
              const tpl = EFFECT_TEMPLATES_DATA.find(item => item.id === tplId);
              drawerEl.style.display = 'none';
              if (typeof options.onSelectTemplate === 'function') options.onSelectTemplate(tplId, tpl);
              else if (BP_TPL_ID_TO_PRESET[tplId]) switchScene(BP_TPL_ID_TO_PRESET[tplId]);
              else if (typeof window.modalSelectTemplateCard === 'function') { closeSuite(); window.modalSelectTemplateCard(tplId); }
              else if (tpl && typeof window.openTopTemplateCustomizer === 'function') { closeSuite(); window.openTopTemplateCustomizer(tpl); }
            }
          });
        }
      }

      const gridContainer = drawerEl.querySelector('[data-role="tpl-lib-grid"]');
      if (!gridContainer || typeof EFFECT_TEMPLATES_DATA === 'undefined') return;
      if (drawerEl.dataset.activeLib === 'transitions') { renderTransitionLibrary(drawerEl); drawerEl.dispatchEvent(new Event('rg:templates-rendered')); return; }

      const currentTplId = drawerEl.dataset.selectedTemplateId || '';

      const sortedTemplates = EFFECT_TEMPLATES_DATA
        .filter((t) => !t.hidden)
        .slice()
        .sort((a, b) => {
          const ma = getCleanTemplateCardMeta(a);
          const mb = getCleanTemplateCardMeta(b);
          return (ma.priority || 100) - (mb.priority || 100);
        });

      let selectedTitle = '';
      gridContainer.innerHTML = sortedTemplates.map((t) => {
        const isSelected = (t.id === currentTplId);
        const meta = getCleanTemplateCardMeta(t);
        if (isSelected) selectedTitle = meta.shortTitle;
        const thumbSrc = meta.thumb || (typeof window.tplGetSnapshot === 'function' && window.tplGetSnapshot(t.id)) || t.defaultImage || '/jani_cinematic_letterbox_ref.png';
        const searchHaystack = `${meta.shortTitle} ${meta.shortSub} ${t.title || ''} ${t.description || ''} ${t.badge || ''} ${(t.tags || []).join(' ')}`.replace(/"/g, '&quot;');

        return `
          <button type="button" data-template-id="${t.id}" aria-pressed="${isSelected}"
               data-tpl-cat="${meta.cat}"
               data-tpl-search="${searchHaystack}"
               title="${meta.shortTitle} — ${meta.shortSub}"
               class="rg-tpl-lib-card ${isSelected ? 'is-selected active-tpl-card' : ''}">
            <div class="rg-tpl-lib-thumb">
              <img id="sidecard-thumb-${t.id}" src="${thumbSrc}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.onerror=null;this.src='/jani_cinematic_letterbox_ref.png';" />
              <div id="sidecard-fx-${t.id}" style="display: none; position: absolute; inset: 0; overflow: hidden; pointer-events: none;"></div>
              <span class="rg-tpl-lib-play" aria-hidden="true"><svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></span>
              ${isSelected ? `<div class="rg-tpl-lib-check">\u2713</div>` : ''}
            </div>
            <div class="rg-tpl-lib-meta">
              <span class="rg-tpl-lib-title">${meta.shortTitle}</span>
              <span class="rg-tpl-lib-sub">${meta.shortSub}</span>
            </div>
          </button>
        `;
      }).join('');

      const footerStatusEl = drawerEl.querySelector('[data-role="tpl-lib-footer-status"]');
      const footerApplyEl = drawerEl.querySelector('[data-role="tpl-lib-footer-apply"]');
      if (footerStatusEl) {
        footerStatusEl.textContent = selectedTitle ? `Selected: ${selectedTitle}` : 'Select an item';
      }
      if (footerApplyEl) footerApplyEl.classList.toggle('is-ready', Boolean(selectedTitle));
      drawerEl.querySelector('[data-role="tpl-lib-footer"]').hidden = !selectedTitle;
      drawerEl.querySelector('[data-role="tpl-lib-footer-preview"]').onclick = () => {
        const card = gridContainer.querySelector('.rg-tpl-lib-card.is-selected');
        const tpl = EFFECT_TEMPLATES_DATA.find(item => item.id === card?.dataset.templateId);
        if (card && tpl && typeof window.startSidebarTemplateHover === 'function') window.startSidebarTemplateHover(card, tpl);
      };

      gridContainer.querySelectorAll('.rg-tpl-lib-card').forEach((card) => {
        const tplId = card.getAttribute('data-template-id');
        const tpl = EFFECT_TEMPLATES_DATA.find((t) => t.id === tplId);
        if (tpl && typeof window.startSidebarTemplateHover === 'function' && typeof window.stopSidebarTemplateHover === 'function') {
          card.addEventListener('mouseenter', () => window.startSidebarTemplateHover(card, tpl));
          card.addEventListener('mouseleave', () => window.stopSidebarTemplateHover(card, tpl));
        }
        card.addEventListener('click', () => {
          gridContainer.querySelectorAll('.rg-tpl-lib-card').forEach(item => {
            const active = item === card;
            item.classList.toggle('is-selected', active);
            item.setAttribute('aria-pressed', String(active));
            item.querySelector('.rg-tpl-lib-check')?.remove();
          });
          const check = document.createElement('span');
          check.className = 'rg-tpl-lib-check';
          check.setAttribute('aria-hidden', 'true');
          check.textContent = '✓';
          card.querySelector('.rg-tpl-lib-thumb').append(check);
          drawerEl.dataset.selectedTemplateId = tplId;
          footerStatusEl.textContent = `Selected: ${getCleanTemplateCardMeta(tpl).shortTitle}`;
          footerApplyEl.classList.add('is-ready');
          drawerEl.querySelector('[data-role="tpl-lib-footer"]').hidden = false;
        });
      });

      drawerEl.dispatchEvent(new Event('rg:templates-rendered'));
      bindStealthRedScrollbars();
    }

    function ensureVisualTemplatesLibraryDrawer() {
      const bpDrawer = document.getElementById('magnates-bp-tpl-drawer');
      if (!bpDrawer) return;
      renderUnifiedTemplatesLibraryDrawer(bpDrawer, {
        getActiveTemplateId: () => BP_PRESET_TO_TPL_ID[getActiveSceneKey()] || 'magnates-media-printer-glitch-card'
      });
    }

    // Expose shared builder so Universal 50+ Template Customizer (#modal-tpl-sidebar-drawer) uses the exact same 2-column Templates Library UI
    window.rgRenderUnifiedTemplatesLibrary = renderUnifiedTemplatesLibraryDrawer;

    const toggleBpTemplatesDrawer = () => {
      const bpDrawer = document.getElementById('magnates-bp-tpl-drawer');
      if (!bpDrawer) return;
      const isHidden = window.getComputedStyle(bpDrawer).display === 'none';
      if (isHidden) {
        ensureVisualTemplatesLibraryDrawer();
        bpDrawer.style.display = 'flex';
      } else {
        bpDrawer.style.display = 'none';
      }
    };

    const topbar = createGlobalTopbar({
      onClose: closeSuite,
      onOpenTemplates: toggleBpTemplatesDrawer,
      onExport: applySuite
    });

    const leftRail = createLeftNavRail({
      onClose: closeSuite,
      showBackdrops: true,
      onSelectRail: (railId) => {
        const map = { assets: 'content', text: 'content', layers: 'content', studio: 'motion', effects: 'effects', backdrops: 'look' };
        const targetTab = map[railId];
        if (targetTab) {
          const tabBtn = inspectorCol.querySelector(`.rg-inspector-tab[data-tab="${targetTab}"]`);
          if (tabBtn) tabBtn.click();
        }
      }
    });

    const sceneToolbar = createSceneToolbar({
      title: 'Cinematic White Glitch & Floating Card Reveal',
      counterText: 'Scene 6 of 6',
      onClose: closeSuite,
      onApply: applySuite,
      onTurnIntoTemplate: () => {
        const turnBtn = document.getElementById('btn-cancel-magnates-bp-suite');
        if (turnBtn) turnBtn.click();
        else if (typeof window.openSaveAsTemplateModal === 'function') window.openSaveAsTemplateModal();
      },
      onPrevScene: () => {
        const cur = getActiveSceneKey();
        const idx = Math.max(0, BLUEPRINT_SCENE_ORDER.indexOf(cur));
        const prevIdx = (idx - 1 + BLUEPRINT_SCENE_ORDER.length) % BLUEPRINT_SCENE_ORDER.length;
        switchScene(BLUEPRINT_SCENE_ORDER[prevIdx]);
      },
      onNextScene: () => {
        const cur = getActiveSceneKey();
        const idx = Math.max(0, BLUEPRINT_SCENE_ORDER.indexOf(cur));
        const nextIdx = (idx + 1) % BLUEPRINT_SCENE_ORDER.length;
        switchScene(BLUEPRINT_SCENE_ORDER[nextIdx]);
      }
    });

    const studioBody = document.createElement('div');
    studioBody.className = 'rg-studio-body';

    const studioMain = document.createElement('div');
    studioMain.className = 'rg-studio-main';

    modalBox.insertBefore(topbar, modalBox.firstChild);
    modalBox.insertBefore(sceneToolbar, topbar.nextSibling);
    modalBox.insertBefore(studioBody, sceneToolbar.nextSibling);

    studioBody.appendChild(leftRail);
    studioBody.appendChild(studioMain);
    if (workspaceRow) studioMain.appendChild(workspaceRow);

    // Build 4-Tab Contextual Inspector with Stacked SVG Icon + Label + Inline Advanced Controls Card
    const shell = document.createElement('div');
    shell.className = 'rg-inspector-shell';
    shell.innerHTML = `
      <div class="rg-inspector-tabs">
        <button type="button" class="rg-inspector-tab is-active" data-tab="content">
          ${LUCIDE_ICONS.contentTab}
          <span>Content</span>
        </button>
        <button type="button" class="rg-inspector-tab" data-tab="motion">
          ${LUCIDE_ICONS.motionTab}
          <span>Motion</span>
        </button>
        <button type="button" class="rg-inspector-tab" data-tab="look">
          ${LUCIDE_ICONS.lookTab}
          <span>Look</span>
        </button>
        <button type="button" class="rg-inspector-tab" data-tab="effects">
          ${LUCIDE_ICONS.effectsTab}
          <span>Effects</span>
        </button>
      </div>
      <div class="rg-inspector-scroll">
        <div class="rg-tab-pane is-active" data-pane="content"></div>
        <div class="rg-tab-pane" data-pane="motion"></div>
        <div class="rg-tab-pane" data-pane="look"></div>
        <div class="rg-tab-pane" data-pane="effects"></div>
        <div class="rg-inline-advanced-card">
          <button type="button" class="rg-inline-advanced-trigger" data-action="toggle-advanced">
            <div class="rg-inline-advanced-left">
              <div class="rg-inline-advanced-icon">${LUCIDE_ICONS.sliders}</div>
              <div class="rg-inline-advanced-text">
                <span class="rg-inline-advanced-title">Advanced Controls</span>
                <span class="rg-inline-advanced-sub" data-role="adv-sub">Fine-tune timing, zoom, flash, and parallax.</span>
              </div>
            </div>
            <span class="rg-advanced-chevron">${LUCIDE_ICONS.chevronDown}</span>
          </button>
          <div class="rg-advanced-drawer" data-role="advanced-drawer"></div>
        </div>
      </div>
    `;

    // Keep all legacy inspector DOM nodes inside a hidden headless staging container so app.js can read/write them without exposing legacy UI
    const headlessStaging = document.createElement('div');
    headlessStaging.id = 'rg-bp-headless-staging';
    headlessStaging.style.cssText = 'display:none !important;';
    while (inspectorCol.firstChild) {
      headlessStaging.appendChild(inspectorCol.firstChild);
    }
    inspectorCol.appendChild(headlessStaging);
    inspectorCol.appendChild(shell);

    const advDrawer = shell.querySelector('[data-role="advanced-drawer"]');
    const panes = {
      content: shell.querySelector('[data-pane="content"]'),
      motion: shell.querySelector('[data-pane="motion"]'),
      look: shell.querySelector('[data-pane="look"]'),
      effects: shell.querySelector('[data-pane="effects"]')
    };
    const advSubEl = shell.querySelector('[data-role="adv-sub"]');

    shell.querySelectorAll('.rg-inspector-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.close === 'function') {
          window.RegaarderAIDirector.close(shell);
        }
        const target = tabBtn.getAttribute('data-tab');
        shell.querySelectorAll('.rg-inspector-tab').forEach((b) => b.classList.remove('is-active'));
        tabBtn.classList.add('is-active');
        Object.keys(panes).forEach((k) => {
          panes[k].classList.toggle('is-active', k === target);
        });
      });
    });

    const advBtn = shell.querySelector('[data-action="toggle-advanced"]');
    advBtn.addEventListener('click', () => {
      advBtn.classList.toggle('is-open');
      advDrawer.classList.toggle('is-open');
    });

    function syncBlueprintSceneUI(sceneKey) {
      const normalizedKey = (sceneKey === 'room_spawn') ? 'article_capitol_zoom' : (sceneKey || getActiveSceneKey());
      const meta = BLUEPRINT_SCENE_META[normalizedKey] || BLUEPRINT_SCENE_META['printer_glitch_card'];
      const titleEl = sceneToolbar.querySelector('.rg-scene-title');
      const counterEl = sceneToolbar.querySelector('.rg-scene-counter-text');
      if (titleEl) titleEl.textContent = meta.title;
      if (counterEl) counterEl.textContent = `Chapter ${meta.index} of ${BLUEPRINT_SCENE_ORDER.length}`;
      if (window.HPDocEngine && typeof window.HPDocEngine.buildInspector === 'function' && normalizedKey !== 'printer_glitch_card' && window.HPDocEngine.chapterMap && window.HPDocEngine.chapterMap[normalizedKey]) {
        window.HPDocEngine.buildInspector(normalizedKey, panes, advSubEl, advDrawer);
        return;
      }
      if (normalizedKey === 'full_story_flow' && window.RegaarderPaperBlueprint?.inspectorPanes) {
        window.RegaarderPaperBlueprint.inspectorPanes(panes);
        return;
      }
      buildBlueprintSceneInspector(
        normalizedKey === 'full_story_flow'
          ? 'brand_wavy_intro'
          : (normalizedKey === 'hp_full_6m30s_doc' ? 'printer_glitch_card' : normalizedKey),
        panes,
        advSubEl,
        advDrawer
      );
    }

    syncBlueprintSceneUIRef = syncBlueprintSceneUI;

    // Listen to storyboard scene card & pill clicks
    document.querySelectorAll('.bp-storyboard-scene-card[data-scene-card], .btn-bp-scene-pill[data-preset], .btn-bp-scene-pill[data-scene]').forEach((el) => {
      el.addEventListener('click', () => {
        const k = el.getAttribute('data-scene-card') || el.getAttribute('data-preset') || el.getAttribute('data-scene');
        if (k) setTimeout(() => syncBlueprintSceneUI(k), 20);
      });
    });

    // Keep thumbnail preview synced when user replaces printer card image via legacy input
    const cardFileInput = document.getElementById('magnates-bp-input-printer-card-thumb');
    if (cardFileInput) {
      cardFileInput.addEventListener('change', () => {
        setTimeout(() => {
          const origThumb = document.getElementById('magnates-bp-thumb-printer-card');
          const previewImg = document.getElementById('rg-bp-card-thumb-preview');
          const largeThumbBox = document.querySelector('[data-role="large-product-thumb"]');
          if (origThumb && previewImg && origThumb.src) {
            const p = getBpParams();
            p.printerCardImgRemoved = false;
            p.printerCardImgUrl = origThumb.src;
            previewImg.src = origThumb.src;
            previewImg.style.display = '';
            if (largeThumbBox) largeThumbBox.classList.remove('is-empty', 'is-tapped');
          }
        }, 120);
      });
    }

    // Direct On-Canvas Selection Sync
    stage.addEventListener('click', (e) => {
      if (e.target.closest('#magnates-bp-player-hud')) return;
      const contentTabBtn = shell.querySelector('.rg-inspector-tab[data-tab="content"]');
      if (contentTabBtn) contentTabBtn.click();
      const firstCard = panes.content.querySelector('.rg-inspector-section');
      if (firstCard) {
        firstCard.classList.remove('rg-card-pulse-highlight');
        void firstCard.offsetWidth;
        firstCard.classList.add('rg-card-pulse-highlight');
      }
    });

    syncBlueprintSceneUI(getActiveSceneKey());
  }

  /* --------------------------------------------------------------------------
     5. PART B: UNIVERSAL 50+ TEMPLATE CUSTOMIZER (#modal-top-template-customizer)
        Headless Staging Pool + Standardized Regaarder Studio Inspector Adapter
     -------------------------------------------------------------------------- */
  let universalShellRefs = null;
  const distributedNodesLog = [];

  function restoreDistributedNodes() {
    while (distributedNodesLog.length > 0) {
      const entry = distributedNodesLog.pop();
      if (entry && entry.node && entry.parent) {
        try {
          if (entry.nextSibling && entry.nextSibling.parentNode === entry.parent) {
            entry.parent.insertBefore(entry.node, entry.nextSibling);
          } else {
            entry.parent.appendChild(entry.node);
          }
        } catch (e) {
          entry.parent.appendChild(entry.node);
        }
      }
    }
  }

  function mountTemplateLayoutDividers(workspace, preview, stage, inspector) {
    const storyboard = preview.querySelector('#tpl-modal-storyboard-container');
    if (!storyboard) return;
    workspace.classList.add('rg-template-layout');
    const storageKey = 'regaarder-template-layout-v1';
    const defaults = {inspector: 388, storyboard: 110};
    let preferences = {...defaults};
    try { Object.assign(preferences, JSON.parse(localStorage.getItem(storageKey) || '{}')); } catch {}
    const update = () => dividers.forEach(divider => divider.update());
    const save = () => {
      try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
    };

    function divider(key, orientation, target, min, max, measure) {
      const vertical = orientation === 'vertical';
      const handle = document.createElement('div');
      handle.className = 'rg-template-divider rg-template-divider-' + orientation;
      handle.tabIndex = 0;
      handle.setAttribute('role', 'separator');
      handle.setAttribute('aria-orientation', orientation);
      handle.setAttribute('aria-controls', target.id);
      handle.setAttribute('aria-label', vertical ? 'Inspector width' : 'Storyboard height');
      const minimum = () => vertical ? min : preferences.storyboardMode === 'compact' ? 88 : 112;
      const size = value => Math.min(max(), Math.max(minimum(), Number.isFinite(value) ? value : defaults[key]));
      const update = () => {
        const value = Math.round(size(preferences[key]));
        workspace.style.setProperty('--rg-template-' + key, value + 'px');
        handle.setAttribute('aria-valuemin', minimum());
        handle.setAttribute('aria-valuemax', Math.round(max()));
        handle.setAttribute('aria-valuenow', value);
      };
      const set = value => { preferences[key] = size(value); update(); };
      let start;
      const position = event => vertical ? event.clientX : event.clientY;
      handle.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        start = {position: position(event), value: measure()};
        handle.setPointerCapture(event.pointerId);
        if (!vertical) workspace.classList.add('is-resizing-storyboard');
        event.preventDefault();
      });
      handle.addEventListener('pointermove', event => {
        if (start && handle.hasPointerCapture(event.pointerId)) {
          const next = start.value + start.position - position(event);
          if (!vertical && next < 64) {
            preferences.storyboardMode = 'collapsed';
            syncStoryboard();
            preferences[key] = 38;
            update();
          } else if (!vertical && next < 112) {
            preferences.storyboardMode = 'compact';
            syncStoryboard();
            set(next);
          } else {
            if (!vertical && preferences.storyboardMode === 'collapsed') preferences.storyboardMode = 'compact';
            if (!vertical && preferences.storyboardMode === 'compact' && next >= 112) preferences.storyboardMode = 'standard';
            if (!vertical) syncStoryboard();
            set(next);
          }
        }
      });
      handle.addEventListener('lostpointercapture', () => {
        start = null;
        if (!vertical) workspace.classList.remove('is-resizing-storyboard');
        save();
      });
      handle.addEventListener('keydown', event => {
        const increase = vertical ? 'ArrowLeft' : 'ArrowUp';
        const decrease = vertical ? 'ArrowRight' : 'ArrowDown';
        if (![increase, decrease, 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? minimum() : event.key === 'End' ? max() : measure() + (event.key === increase ? 8 : -8);
        if (!vertical && next < 64) {
          preferences.storyboardMode = 'collapsed';
          syncStoryboard();
          preferences[key] = 38;
          update();
        } else if (!vertical && next < 112) {
          preferences.storyboardMode = 'compact';
          syncStoryboard();
          set(next);
        } else {
          if (!vertical && preferences.storyboardMode === 'collapsed') preferences.storyboardMode = 'compact';
          if (!vertical && preferences.storyboardMode === 'compact' && next >= 112) preferences.storyboardMode = 'standard';
          if (!vertical) syncStoryboard();
          set(next);
        }
        save();
      });
      handle.addEventListener('dblclick', () => { set(defaults[key]); save(); });
      if (vertical) inspector.before(handle);
      else storyboard.prepend(handle);
      return {update};
    }

    const dividers = [
      divider('inspector', 'vertical', inspector, 280, () => Math.max(280, Math.min(560, workspace.clientWidth * .48)),
        () => inspector.getBoundingClientRect().width),
      divider('storyboard', 'horizontal', storyboard, 38, () => Math.max(120, Math.min(320, workspace.clientHeight * .45)),
        () => storyboard.getBoundingClientRect().height)
    ];
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'rg-template-inspector-toggle';
    toggle.setAttribute('aria-controls', inspector.id);
    const syncInspector = () => {
      const collapsed = preferences.inspectorCollapsed === true;
      workspace.classList.toggle('is-inspector-collapsed', collapsed);
      toggle.classList.toggle('is-collapsed', collapsed);
      toggle.setAttribute('aria-expanded', String(!collapsed));
      const label = collapsed ? 'Show sidebar' : 'Hide sidebar';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.innerHTML = `<span class="rg-insp-toggle-lbl">${label}</span><svg class="rg-insp-toggle-ico" viewBox="0 0 16 16" aria-hidden="true">${collapsed ? '<path d="M10 3.5 5.5 8 10 12.5"/>' : '<path d="M6 3.5 10.5 8 6 12.5"/>'}</svg>`;
    };
    window.RegaarderSetInspectorCollapsed = (collapsed, persist) => {
      preferences.inspectorCollapsed = Boolean(collapsed);
      syncInspector();
      if (persist !== false) save();
    };
    toggle.addEventListener('click', () => {
      preferences.inspectorCollapsed = preferences.inspectorCollapsed !== true;
      syncInspector();
    });
    // Always start with the sidebar open in Storyboard mode; only auto-hide when user clicks Timeline
    preferences.inspectorCollapsed = false;
    workspace.append(toggle);
    syncInspector();

    const storyboardToggle = storyboard.querySelector('#rg-storyboard-toggle');
    const syncStoryboard = () => {
      const collapsed = preferences.storyboardCollapsed === true;
      workspace.classList.toggle('is-storyboard-collapsed', collapsed);
      storyboardToggle.setAttribute('aria-expanded', String(!collapsed));
    };
    storyboardToggle.addEventListener('click', () => {
      preferences.storyboardCollapsed = !preferences.storyboardCollapsed;
      syncStoryboard();
      save();
    });
    syncStoryboard();

    const canvasBox = preview.querySelector('#tpl-modal-preview-canvas-box');
    const modal = preview.closest('#modal-top-template-customizer');
    canvasBox.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') canvasBox.setAttribute('data-stage-touch', '');
    }, true);
    canvasBox.addEventListener('pointermove', event => {
      if (event.pointerType !== 'touch' && canvasBox.hasAttribute('data-stage-touch')) {
        canvasBox.removeAttribute('data-stage-touch');
        canvasBox.removeAttribute('data-stage-controls-open');
      }
    }, true);
    modal.addEventListener('pointerup', event => {
      if (event.pointerType !== 'touch') return;
      if (!canvasBox.contains(event.target)) canvasBox.removeAttribute('data-stage-controls-open');
      else if (modal.classList.contains('is-3d-stage') && !event.target.closest('#tpl-modal-stage-toolbar')) {
        canvasBox.toggleAttribute('data-stage-controls-open');
      }
    });
    modal.addEventListener('keydown', event => {
      if (event.key === 'Escape') canvasBox.removeAttribute('data-stage-controls-open');
    });

    update();
    const observer = new ResizeObserver(() => { if (workspace.clientWidth) update(); });
    observer.observe(workspace);

    const ratios = {'16-9':16/9, '9-16':9/16, '1-1':1, '4-5':4/5, '21-9':21/9};
    const syncRatio = () => {
      const key = Array.from(stage.classList).find(name => name.startsWith('aspect-'))?.slice(7);
      workspace.style.setProperty('--rg-template-aspect', ratios[key] ?? 16/9);
    };
    syncRatio();
    new MutationObserver(syncRatio).observe(stage, {attributeFilter:['class']});
  }

  function mountUniversalTemplateCustomizerShell() {
    const modal = document.getElementById('modal-top-template-customizer');
    const outerWrapper = document.getElementById('modal-tpl-outer-wrapper');
    const previewCol = document.getElementById('tpl-modal-preview-column');
    const stageContainer = document.getElementById('tpl-modal-preview-stage-container');
    const layersPanel = document.getElementById('tpl-modal-layers-panel');
    if (!modal || !outerWrapper || !previewCol || !stageContainer || !layersPanel) return;
    if (outerWrapper.dataset.rgMounted === '1') return;
    outerWrapper.dataset.rgMounted = '1';

    stageContainer.classList.add('tpl-stage-hover-parent');

    const previewMode = document.createElement('button');
    previewMode.id = 'rg-template-preview-mode';
    previewMode.type = 'button';
    previewMode.textContent = '3D preview';
    previewMode.title = 'Switch to Video mode';
    previewMode.setAttribute('aria-label', '3D preview, switch to Video mode');
    previewMode.addEventListener('click', () => {
      const documentVideo = document.getElementById('btn-doc-mode-video');
      if (documentVideo?.getClientRects().length) documentVideo.click();
      else document.getElementById('btn-toggle-3d-interactive-mode')?.click();
    });
    previewCol.prepend(previewMode);


    const workspaceSplit = previewCol.parentElement;
    if (workspaceSplit) workspaceSplit.classList.add('rg-workspace-split');

    const closeModal = () => {
      if (window.RegaarderContextualToolbar) window.RegaarderContextualToolbar.hide();
      if (typeof window.deselectMagnatesBPLayer === 'function') window.deselectMagnatesBPLayer();
      const closeBtn = document.getElementById('btn-close-tpl-customizer');
      if (closeBtn) closeBtn.click();
      else modal.style.display = 'none';
    };

    const applyTemplate = () => {
      const applyBtn = document.getElementById('btn-apply-top-tpl-timeline') || document.getElementById('btn-tpl-modal-apply');
      if (applyBtn) applyBtn.click();
    };

    const turnIntoTemplate = () => {
      const saveBtn = document.getElementById('btn-tpl-modal-save-custom');
      if (saveBtn) saveBtn.click();
      else if (typeof window.openSaveAsTemplateModal === 'function') window.openSaveAsTemplateModal();
    };

    const topbar = createGlobalTopbar({
      onClose: closeModal,
      onOpenTemplates: () => {
        const drawer = document.getElementById('modal-tpl-sidebar-drawer');
        if (!drawer) return;
        const isHidden = window.getComputedStyle(drawer).display === 'none';
        if (isHidden) {
          if (typeof window.rgRenderUnifiedTemplatesLibrary === 'function') {
            window.rgRenderUnifiedTemplatesLibrary(drawer, {
              getActiveTemplateId: () => window.topCustomizerState?.currentTpl?.id,
              onSelectTemplate: (tplId, tpl) => {
                if (typeof window.modalSelectTemplateCard === 'function') {
                  window.modalSelectTemplateCard(tplId);
                } else if (tpl && typeof window.openTopTemplateCustomizer === 'function') {
                  window.openTopTemplateCustomizer(tpl);
                }
              }
            });
          }
          drawer.style.display = 'flex';
        } else {
          drawer.style.display = 'none';
        }
      },
      onExport: () => {
        if (typeof window.exportTopCustomizerDirectly === 'function') window.exportTopCustomizerDirectly();
        else applyTemplate();
      }
    });

    const leftRail = createLeftNavRail({
      onClose: closeModal,
      onSelectRail: (railId) => {
        const map = { assets: 'content', text: 'content', layers: 'content', studio: 'motion', effects: 'effects', backdrops: 'look' };
        const targetTab = map[railId];
        if (targetTab && universalShellRefs) {
          const btn = universalShellRefs.shell.querySelector(`.rg-inspector-tab[data-tab="${targetTab}"]`);
          if (btn) btn.click();
          if (railId === 'backdrops') universalShellRefs.shell.querySelector('[data-stage-backdrops]')?.scrollIntoView({ block: 'nearest' });
        }
      }
    });

    const sceneToolbar = createSceneToolbar({
      title: 'Studio Scene Editor',
      counterText: 'Active Scene',
      hidePager: true,
      onClose: closeModal,
      onApply: applyTemplate,
      onExportDirect: () => {
        if (typeof window.exportTopCustomizerDirectly === 'function') window.exportTopCustomizerDirectly();
        else applyTemplate();
      },
      onTurnIntoTemplate: turnIntoTemplate,
      onMore: () => {
        const resetBtn = document.getElementById('btn-tpl-modal-reset-defaults');
        if (resetBtn) resetBtn.click();
      }
    });

    const studioBody = document.createElement('div');
    studioBody.className = 'rg-studio-body';

    const studioMain = document.createElement('div');
    studioMain.className = 'rg-studio-main';

    outerWrapper.insertBefore(topbar, outerWrapper.firstChild);
    outerWrapper.insertBefore(sceneToolbar, topbar.nextSibling);
    outerWrapper.insertBefore(studioBody, sceneToolbar.nextSibling);

    studioBody.appendChild(leftRail);
    studioBody.appendChild(studioMain);
    if (workspaceSplit) studioMain.appendChild(workspaceSplit);
    if (workspaceSplit) mountTemplateLayoutDividers(workspaceSplit, previewCol, stageContainer, layersPanel);

    // Wire preview zoom controls & narrow-screen overflow inside #tpl-modal-stage-toolbar
    const stageToolbarEl = outerWrapper.querySelector('#tpl-modal-stage-toolbar');
    const zoomStageEl = outerWrapper.querySelector('#tpl-modal-preview-stage');
    const zoomOutBtn = outerWrapper.querySelector('#btn-tpl-stage-zoom-out');
    const zoomResetBtn = outerWrapper.querySelector('#btn-tpl-stage-zoom-reset');
    const zoomInBtn = outerWrapper.querySelector('#btn-tpl-stage-zoom-in');
    const overflowBtn = outerWrapper.querySelector('#btn-tpl-stage-overflow');
    const overflowMenu = outerWrapper.querySelector('#tpl-stage-overflow-menu');
    const overflowZoomVal = overflowMenu?.querySelector('.rg-stage-overflow-zoom-val');
    if (zoomStageEl && zoomOutBtn && zoomResetBtn && zoomInBtn && !zoomResetBtn.dataset.rgZoomBound) {
      zoomResetBtn.dataset.rgZoomBound = '1';
      let stageZoom = 1;
      const applyStageZoom = (next) => {
        stageZoom = Math.min(2, Math.max(0.5, Math.round(next * 100) / 100));
        zoomStageEl.style.transformOrigin = 'center center';
        zoomStageEl.style.transition = 'transform 0.18s ease';
        zoomStageEl.style.transform = stageZoom === 1 ? '' : `scale(${stageZoom})`;
        const pctLabel = `${Math.round(stageZoom * 100)}%`;
        zoomResetBtn.textContent = pctLabel;
        if (overflowZoomVal) overflowZoomVal.textContent = pctLabel;
      };
      zoomOutBtn.addEventListener('click', () => applyStageZoom(stageZoom - 0.15));
      zoomInBtn.addEventListener('click', () => applyStageZoom(stageZoom + 0.15));
      zoomResetBtn.addEventListener('click', () => applyStageZoom(1));
      if (overflowMenu) {
        overflowMenu.addEventListener('click', (e) => {
          const actionEl = e.target.closest('[data-overflow-action]');
          if (!actionEl) return;
          const act = actionEl.dataset.overflowAction;
          if (act === 'zoom-out') applyStageZoom(stageZoom - 0.15);
          else if (act === 'zoom-in') applyStageZoom(stageZoom + 0.15);
          else if (act === 'theater') outerWrapper.querySelector('#btn-tpl-modal-theater')?.click();
          else if (act === 'fullscreen') outerWrapper.querySelector('#btn-tpl-modal-fullscreen')?.click();
          if (act === 'theater' || act === 'fullscreen') {
            overflowMenu.hidden = true;
            overflowBtn?.setAttribute('aria-expanded', 'false');
          }
        });
      }
    }
    if (stageToolbarEl && !stageToolbarEl.dataset.rgOverflowBound) {
      stageToolbarEl.dataset.rgOverflowBound = '1';
      if (overflowBtn && overflowMenu) {
        overflowBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = overflowMenu.hidden;
          overflowMenu.hidden = !willOpen;
          overflowBtn.setAttribute('aria-expanded', String(willOpen));
        });
        document.addEventListener('click', (e) => {
          if (!overflowMenu.hidden && !e.target.closest('.rg-stage-overflow-wrap')) {
            overflowMenu.hidden = true;
            overflowBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }
      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const width = entry.contentRect.width;
            const narrow = width > 0 && width < 535;
            stageToolbarEl.style.setProperty('--rg-toolbar-available', width + 'px');
            stageToolbarEl.dataset.density = narrow ? 'narrow' : width < 710 ? 'compact' : 'standard';
            stageToolbarEl.classList.toggle('is-narrow', narrow);
            if (!narrow && overflowMenu && !overflowMenu.hidden) {
              overflowMenu.hidden = true;
              overflowBtn?.setAttribute('aria-expanded', 'false');
            }
          }
        });
        ro.observe(previewCol);
      }
    }

    // Keep all original #tpl-modal-layers-panel children in a hidden headless staging pool so app.js can always read/write them cleanly
    const stagingPool = document.createElement('div');
    stagingPool.id = 'rg-tpl-staging-pool';
    stagingPool.style.cssText = 'display:none !important;';
    while (layersPanel.firstChild) {
      stagingPool.appendChild(layersPanel.firstChild);
    }
    layersPanel.appendChild(stagingPool);

    // Build 4-Tab Contextual Inspector Shell matching Reference Image 2
    const shell = document.createElement('div');
    shell.className = 'rg-inspector-shell';
    shell.innerHTML = `
      <div class="rg-inspector-tabs">
        <button type="button" class="rg-inspector-tab is-active" data-tab="content">
          ${LUCIDE_ICONS.contentTab}
          <span>Content</span>
        </button>
        <button type="button" class="rg-inspector-tab" data-tab="motion">
          ${LUCIDE_ICONS.motionTab}
          <span>Motion</span>
        </button>
        <button type="button" class="rg-inspector-tab" data-tab="look">
          ${LUCIDE_ICONS.lookTab}
          <span>Look</span>
        </button>
        <button type="button" class="rg-inspector-tab" data-tab="effects">
          ${LUCIDE_ICONS.effectsTab}
          <span>Effects</span>
        </button>
      </div>
      <div class="rg-inspector-scroll">
        <div class="rg-tab-pane is-active" data-pane="content"></div>
        <div class="rg-tab-pane" data-pane="motion"></div>
        <div class="rg-tab-pane" data-pane="look"></div>
        <div class="rg-tab-pane" data-pane="effects"></div>
        <div class="rg-inline-advanced-card">
          <button type="button" class="rg-inline-advanced-trigger" data-action="toggle-advanced">
            <div class="rg-inline-advanced-left">
              <div class="rg-inline-advanced-icon">${LUCIDE_ICONS.sliders}</div>
              <div class="rg-inline-advanced-text">
                <span class="rg-inline-advanced-title">Advanced Controls</span>
                <span class="rg-inline-advanced-sub">Fine-tune timing, zoom, flash, and parallax.</span>
              </div>
            </div>
            <span class="rg-advanced-chevron">${LUCIDE_ICONS.chevronDown}</span>
          </button>
          <div class="rg-advanced-drawer" data-role="advanced-drawer"></div>
        </div>
      </div>
    `;
    layersPanel.appendChild(shell);

    const panes = {
      content: shell.querySelector('[data-pane="content"]'),
      motion: shell.querySelector('[data-pane="motion"]'),
      look: shell.querySelector('[data-pane="look"]'),
      effects: shell.querySelector('[data-pane="effects"]')
    };
    const advDrawer = shell.querySelector('[data-role="advanced-drawer"]');

    shell.querySelectorAll('.rg-inspector-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.close === 'function') {
          window.RegaarderAIDirector.close(shell);
        }
        const target = tabBtn.getAttribute('data-tab');
        shell.querySelectorAll('.rg-inspector-tab').forEach((b) => b.classList.remove('is-active'));
        tabBtn.classList.add('is-active');
        Object.keys(panes).forEach((k) => {
          panes[k].classList.toggle('is-active', k === target);
        });
      });
    });

    const advBtn = shell.querySelector('[data-action="toggle-advanced"]');
    advBtn.addEventListener('click', () => {
      advBtn.classList.toggle('is-open');
      advDrawer.classList.toggle('is-open');
    });

    // Direct On-Canvas Click Sync
    const stageEl = document.getElementById('tpl-modal-preview-stage');
    if (stageEl) {
      stageEl.addEventListener('click', (e) => {
        if (e.target.closest('#tpl-modal-player-hud')) return;
        const contentBtn = shell.querySelector('.rg-inspector-tab[data-tab="content"]');
        if (contentBtn) contentBtn.click();
        const firstCard = panes.content.querySelector('.rg-inspector-section');
        if (firstCard) {
          firstCard.classList.remove('rg-card-pulse-highlight');
          void firstCard.offsetWidth;
          firstCard.classList.add('rg-card-pulse-highlight');
        }
      });
    }

    universalShellRefs = {
      shell,
      panes,
      advDrawer,
      stagingPool,
      sceneToolbar
    };
    if (typeof window.mountRegaarderTextControls === 'function') {
      window.mountRegaarderTextControls(panes);
    }
  }

  function cleanInspectorLabelText(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(/[\uFE0E\uFE0F]/g, '')
      .replace(/\(Z\s*=\s*[^)]+\)/gi, '')
      .replace(/\bZ\s*=\s*\d+(\.\.\d+)?\b/gi, '')
      .replace(/#[a-z0-9_-]+/gi, '')
      .replace(/\((?:TAG ORDERED|RELEVANCE SORTED|\d+\s*Stacked)\)/gi, '')
      .replace(/^[\u2000-\u27BF\uE000-\uF8FF\uD83C-\uDBFF\uDC00-\uDFFF\s•·\-:]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function classifyControlCategory(label, ctrlType) {
    const t = (label || '').toLowerCase();
    if (/^shimmer/.test(t)) return 'motion';
    if (/^(stroke pattern|border width|fill style|connector path|arrow head|element opacity|node diameter)$/.test(t)) return 'look';
    if (/simulation|motes|smoke|rain|snow|dust|sparks|fog|fireworks/.test(t) && ctrlType !== 'file') return 'effects';
    if (ctrlType === 'file' || ctrlType === 'text') {
      if (t.includes('color') || t.includes('hex') || t.includes('tint')) return 'look';
      return 'content';
    }
    if (ctrlType === 'color') return 'look';
    if (/\banimation\b|\bappear at\b|\btransition\b/.test(t) || t.includes('speed') || t.includes('duration') || t.includes('delay') || t.includes('zoom') || t.includes('scale') || t.includes('pan') || t.includes('tilt') || t.includes('orbit') || t.includes('parallax') || t.includes('motion') || t.includes('camera') || t.includes('push') || t.includes('wipe') || t.includes('offset') || t.includes('position') || t.includes('gap') || t.includes('spacing') || t.includes('spring') || t.includes('velocity') || t.includes('cut frames') || t.includes('hold frames') || t.includes('page count')) {
      return 'motion';
    }
    if (t.includes('color') || t.includes('palette') || t.includes('grade') || t.includes('tint') || t.includes('backdrop') || t.includes('darkness') || t.includes('brightness') || t.includes('contrast') || t.includes('saturation') || t.includes('exposure') || t.includes('lighting') || t.includes('theme') || t.includes('matte') || t.includes('letterbox') || t.includes('font') || t.includes('page width') || t.includes('page height')) {
      return 'look';
    }
    if (t.includes('glow') || t.includes('blur') || t.includes('glitch') || t.includes('flash') || t.includes('grain') || t.includes('vignette') || t.includes('shadow') || t.includes('particle') || t.includes('choke') || t.includes('decontamination') || t.includes('feather') || t.includes('bloom') || t.includes('opacity') || t.includes('atmosphere')) {
      return 'effects';
    }
    return 'content';
  }

  function extractControlLabel(el, rootContainer) {
    const accessible = el.getAttribute('aria-label');
    if (accessible) return cleanInspectorLabelText(accessible);
    if (el.id) {
      const explicitLbl = rootContainer.querySelector(`label[for="${el.id}"]`);
      if (explicitLbl) {
        const cleaned = cleanInspectorLabelText(explicitLbl.textContent);
        if (cleaned) return cleaned;
      }
    }
    let cur = el.parentElement;
    for (let depth = 0; depth < 3 && cur && cur !== rootContainer; depth++) {
      if (cur.tagName === 'LABEL') {
        const text = cleanInspectorLabelText([...cur.childNodes].filter(node => node.nodeType === 3).map(node => node.textContent).join(' '));
        if (text) return text;
      }
      const lblEl = cur.querySelector(':scope > label, :scope > span, :scope > div');
      if (lblEl && !lblEl.contains(el)) {
        const txt = cleanInspectorLabelText(lblEl.textContent);
        if (txt && txt.length > 1 && txt.length < 48 && !/^[\d.%spx+-]+$/i.test(txt)) {
          return txt;
        }
      }
      cur = cur.parentElement;
    }
    const placeholder = cleanInspectorLabelText(el.getAttribute('placeholder') || el.getAttribute('title') || '');
    if (placeholder && placeholder.length < 44) return placeholder;
    if (el.id) {
      return cleanInspectorLabelText(
        el.id
          .replace(/^(tpl-modal-|magnates-bp-|input-|slider-|select-)+/i, '')
          .replace(/[-_]+/g, ' ')
      ).replace(/\b\w/g, (c) => c.toUpperCase());
    }
    return 'Parameter';
  }

  function createFallbackQuickStyleCard() {
    const card = document.createElement('div');
    card.className = 'rg-inspector-section';
    card.innerHTML = `
      <div class="rg-section-header">
        <div class="rg-section-title-row">
          <span class="rg-section-caret">${LUCIDE_ICONS.chevronRight}</span>
          <span class="rg-section-title" style="font-size:13px;font-weight:600;color:#EDEBF2;">Quick style</span>
        </div>
      </div>
      <div class="rg-style-cards-grid">
        ${[
          { id: 'clean', label: 'Clean', cls: 'is-clean', filter: 'none' },
          { id: 'glass', label: 'Glass', cls: 'is-glass', filter: 'contrast(1.06) brightness(1.05)' },
          { id: 'glow', label: 'Glow', cls: 'is-glow', filter: 'contrast(1.12) saturate(1.22)' },
          { id: 'outline', label: 'Outline', cls: 'is-outline', filter: 'contrast(1.18) brightness(0.96)' }
        ].map((st, idx) => `
          <button type="button" class="rg-style-card ${idx === 0 ? 'is-active' : ''}" data-filter="${st.filter}" data-style-name="${st.label}">
            <span class="rg-style-card-check">${LUCIDE_ICONS.check}</span>
            <div class="rg-style-card-preview ${st.cls}">
              <div class="rg-mini-card"></div>
            </div>
            <span class="rg-style-card-name">${st.label}</span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;font-size:12px;">
        <span style="color:#AEABB8;">Selected style</span>
        <span class="rg-selected-style-name" style="color:#B794F4;font-weight:500;">Clean</span>
      </div>
    `;
    card.querySelectorAll('.rg-style-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        card.querySelectorAll('.rg-style-card').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const nameEl = card.querySelector('.rg-selected-style-name');
        if (nameEl) nameEl.textContent = btn.dataset.styleName || 'Clean';
        const stage = document.getElementById('tpl-modal-preview-stage');
        if (stage) stage.style.filter = btn.getAttribute('data-filter') || 'none';
      });
    });
    return card;
  }

  function createFallbackSceneAnimationCard() {
    const card = document.createElement('div');
    card.className = 'rg-inspector-section';
    card.innerHTML = `
      <div class="rg-section-header">
        <div class="rg-section-title-row">
          <span class="rg-section-caret">${LUCIDE_ICONS.chevronRight}</span>
          <span class="rg-section-title" style="font-size:13px;font-weight:600;color:#EDEBF2;">Card animation</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;flex-direction:column;gap:8px;">
          <span style="font-size:12px;font-weight:500;color:#AEABB8;">Animation style</span>
          <div class="rg-anim-select-wrap" style="width:100%;height:40px;background:#1C1B23;border:1px solid #36333F;border-radius:8px;">
            <span class="rg-anim-select-icon" style="color:#B794F4;">${LUCIDE_ICONS.wand}</span>
            <select class="rg-anim-select" style="color:#EDEBF2;font-size:12.5px;">
              <option value="smooth_reveal" selected>Smooth Reveal</option>
              <option value="spring_pop">Dynamic Spring</option>
              <option value="cinematic_push">Cinematic Push</option>
              <option value="editorial_snap">Editorial Snap</option>
              <option value="whip_pan">Whip Pan</option>
            </select>
            <span class="rg-anim-select-chevron">${LUCIDE_ICONS.chevronDown}</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:12px;font-weight:500;color:#AEABB8;">Speed</span>
            <output style="min-width:52px;height:26px;background:#1C1B23;border:1px solid #36333F;border-radius:6px;color:#EDEBF2;font-size:11.5px;font-weight:500;display:inline-flex;align-items:center;justify-content:center;padding:0 8px;">1.00×</output>
          </div>
          <div class="rg-speed-pills" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:10px;background:#1B1921;">
            <button type="button" class="rg-speed-pill" data-speed="0.7" style="height:30px;border-radius:7px;font-size:12px;font-weight:500;">Slow</button>
            <button type="button" class="rg-speed-pill is-active" data-speed="1.0" style="height:30px;border-radius:7px;font-size:12px;font-weight:500;">Normal</button>
            <button type="button" class="rg-speed-pill" data-speed="1.4" style="height:30px;border-radius:7px;font-size:12px;font-weight:500;">Fast</button>
          </div>
          <input class="rg-range" type="range" min=".25" max="2" step=".05" value="1" aria-label="Playback speed" style="width:100%;">
        </div>
      </div>
    `;
    const speed = card.querySelector('input[type="range"]');
    const output = card.querySelector('output');
    speed.addEventListener('input', () => {
      const rate = Number(speed.value);
      output.textContent = rate.toFixed(2) + '×';
      card.querySelectorAll('.rg-speed-pill').forEach(button => {
        button.classList.toggle('is-active', Number(button.dataset.speed) === rate);
      });
      const video = document.getElementById('tpl-modal-preview-video');
      if (video) video.playbackRate = rate;
    });
    card.querySelectorAll('.rg-speed-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        speed.value = btn.dataset.speed;
        speed.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    return card;
  }

  function buildStandardizedControlDom(descriptor) {
    const { type, label, el } = descriptor;

    if (type === 'text') {
      const wrap = document.createElement('div');
      wrap.className = 'rg-field-group';
      const lbl = document.createElement('label');
      lbl.className = 'rg-field-label';
      lbl.textContent = label;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'rg-input';
      inp.value = el.value || '';
      if (el.placeholder) inp.placeholder = el.placeholder;
      inp.addEventListener('input', () => {
        el.value = inp.value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      wrap.appendChild(lbl);
      wrap.appendChild(inp);
      return wrap;
    }

    if (type === 'range') {
      const wrap = document.createElement('div');
      wrap.className = 'rg-slider-row';
      const min = el.min !== '' ? el.min : '0';
      const max = el.max !== '' ? el.max : '100';
      const step = el.step !== '' ? el.step : '1';
      const curVal = el.value !== '' ? el.value : '50';
      const lowLbl = label.toLowerCase();
      const unit = descriptor.unit ?? (lowLbl.includes('count')
        ? ''
        : lowLbl.includes('thickness')
          ? 'mm'
          : (parseFloat(max) <= 3 && parseFloat(step) < 1)
            ? 'x'
            : (lowLbl.includes('duration') || lowLbl.includes('delay') ? 's' : '%'));

      wrap.innerHTML = `
        <div class="rg-slider-header">
          <span>${label}</span>
          <span class="rg-slider-val">${curVal}${unit}</span>
        </div>
        <input type="range" class="rg-range" min="${min}" max="${max}" step="${step}" value="${curVal}">
      `;
      const rng = wrap.querySelector('input[type="range"]');
      const valSpan = wrap.querySelector('.rg-slider-val');
      rng.addEventListener('input', () => {
        valSpan.textContent = rng.value + unit;
        el.value = rng.value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      return wrap;
    }

    if (type === 'select') {
      const wrap = document.createElement('div');
      wrap.className = 'rg-field-group';
      const lbl = document.createElement('label');
      lbl.className = 'rg-field-label';
      lbl.textContent = label;
      const selWrap = document.createElement('div');
      selWrap.className = 'rg-anim-select-wrap';
      const sel = document.createElement('select');
      sel.className = 'rg-anim-select';
      sel.style.padding = '0 34px 0 12px';
      sel.style.lineHeight = 'normal';
      Array.from(el.options).forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt.value;
        o.textContent = cleanInspectorLabelText(opt.textContent) || opt.value;
        if (opt.selected) o.selected = true;
        sel.appendChild(o);
      });
      sel.setAttribute('aria-label',label);
      sel.addEventListener('change', () => {
        el.value = sel.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      selWrap.appendChild(sel);
      selWrap.insertAdjacentHTML('beforeend', `<span class="rg-anim-select-chevron" aria-hidden="true">${LUCIDE_ICONS.chevronDown}</span>`);
      wrap.appendChild(lbl);
      wrap.appendChild(selWrap);
      if (!el.inspectorSample && /animation|transition|entrance|exit/i.test(label)) {
        const sample=document.createElement('div');
        sample.className='rm-animation-diagram';
        wrap.append(sample);
        window.tplMountInspectorSample?.(sample,(ctx,w,h,t)=>{
          const mode=(sel.selectedOptions[0]?.textContent||'').toLowerCase();
          ctx.fillStyle='#171924';
          ctx.fillRect(0,0,w,h);
          ctx.textAlign='center';
          ctx.textBaseline='middle';
          let x=w/2,y=h/2,scale=1;
          if (/left|right|slide/.test(mode)) x+=(1-t)*w*.35*(mode.includes('right')?1:-1);
          if (/rise|up|down|drop/.test(mode)) y+=(1-t)*h*.35*(mode.includes('down')?-1:1);
          if (/pop|zoom|scale/.test(mode)) scale=.45+.55*t;
          if (/fade|dissolve/.test(mode)) ctx.globalAlpha=t;
          const text=/type|word/.test(mode)?'Sample text'.slice(0,Math.ceil(t*11)):'Sample text';
          ctx.font='600 '+Math.round(25*scale)+'px sans-serif';
          ctx.fillStyle='#e8e9f0';
          ctx.fillText(text,x,y);
        });
        sel.addEventListener('change',()=>sample.refreshSample?.());
      }
      return wrap;
    }

    if (type === 'color') {
      const wrap = document.createElement('div');
      wrap.className = 'rg-color-row';
      const curHex = el.value || '#8b5cf6';
      wrap.innerHTML = `
        <span class="rg-color-label">${label}</span>
        <div class="rg-color-picker-wrap">
          <input type="color" class="rg-color-input" value="${curHex}">
          <span class="rg-color-hex">${curHex.toUpperCase()}</span>
        </div>
      `;
      const cInp = wrap.querySelector('.rg-color-input');
      const hexSpan = wrap.querySelector('.rg-color-hex');
      cInp.addEventListener('input', () => {
        hexSpan.textContent = cInp.value.toUpperCase();
        el.value = cInp.value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      return wrap;
    }

    if (type === 'checkbox') {
      const wrap = document.createElement('div');
      wrap.className = 'rg-toggle-row';
      wrap.innerHTML = `
        <span class="rg-toggle-label">${label}</span>
        <input type="checkbox" class="rg-toggle-switch" ${el.checked ? 'checked' : ''}>
      `;
      const chk = wrap.querySelector('.rg-toggle-switch');
      chk.addEventListener('change', () => {
        el.checked = chk.checked;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      return wrap;
    }

    if (type === 'file') {
      const wrap = document.createElement('div');
      wrap.className = 'rg-media-asset-row';
      wrap.innerHTML = `
        <div class="rg-media-asset-info">
          <div class="rg-media-asset-icon">${LUCIDE_ICONS.imageIcon}</div>
          <div class="rg-media-asset-meta">
            <span class="rg-media-asset-name">${label}</span>
            <span class="rg-media-asset-sub">Scene media asset</span>
          </div>
        </div>
        <button type="button" class="rg-asset-replace-btn">
          ${LUCIDE_ICONS.imageIcon}
          <span>Replace</span>
        </button>
      `;
      const name = wrap.querySelector('.rg-media-asset-name');
      const adding = /add\s*(layer|media|image)/i.test(label);
      if (name && /^(replace|add layer)$/i.test(label.replace(/^\+\s*/, '').trim())) name.textContent = adding ? 'New media layer' : 'Scene media';
      wrap.querySelector('.rg-asset-replace-btn span').textContent = adding ? 'Upload media' : 'Change media';
      const mediaRoot = el.closest('#tpl-modal-wrap-primary,#tpl-modal-wrap-secondary,[data-layer-id],.layer-row,.media-row');
      const sourceImage = mediaRoot?.querySelector('img');
      const semanticName = mediaRoot?.querySelector('[id^="tpl-modal-label-"]')?.textContent;
      if (semanticName && name) name.textContent = cleanInspectorLabelText(semanticName);
      const mediaActions = mediaRoot ? [...mediaRoot.querySelectorAll('button')].filter(button => {
        for (let node = button; node && node !== mediaRoot; node = node.parentElement) {
          if (node.hidden || node.style.display === 'none' || getComputedStyle(node).display === 'none') return false;
        }
        return button.id !== 'tpl-modal-btn-sec-backdrop';
      }) : [];
      if (mediaActions.length) {
        const actions = document.createElement('div'); actions.className = 'rm-media-tools';
        for (const original of mediaActions) {
          const action = document.createElement('button'); action.type = 'button'; action.className = 'rg-btn-secondary';
          action.textContent = original.id === 'btn-tpl-modal-edit-cutout' ? 'Edit cutout' : cleanInspectorLabelText(original.textContent) || original.title || 'Edit media';
          action.disabled = original.disabled; action.title = original.title; action.addEventListener('click', () => original.click()); actions.appendChild(action);
        }
        wrap.appendChild(actions);
      }
      const backdrop = mediaRoot?.querySelector('#tpl-modal-sec-backdrop-popover');
      if (backdrop) {
        const picker = document.createElement('details'); picker.className = 'rm-background-picker';
        const summary = document.createElement('summary'); summary.textContent = 'Choose background'; picker.appendChild(summary);
        const grid = document.createElement('div'); grid.className = 'rm-background-grid';
        for (const original of backdrop.querySelectorAll('button:not(#tpl-modal-sec-backdrop-close)')) {
          const action = original.cloneNode(true); action.removeAttribute('id'); action.type = 'button';
          for (const node of [action,...action.querySelectorAll('*')]) for (const attr of [...node.attributes]) if (attr.name === 'id' || attr.name.startsWith('on')) node.removeAttribute(attr.name);
          action.addEventListener('click', () => original.click()); grid.appendChild(action);
        }
        for (const original of backdrop.querySelectorAll('input')) {
          const label = document.createElement('label'); label.textContent = original.type === 'color' ? 'Background color' : original.title || 'Background value';
          const field = original.cloneNode(true); field.removeAttribute('id'); field.setAttribute('aria-label',label.textContent);
          for (const event of ['input','change']) field.addEventListener(event, () => {original.value = field.value; original.dispatchEvent(new Event(event,{bubbles:true}));});
          label.appendChild(field); grid.appendChild(label);
        }
        picker.appendChild(grid); wrap.appendChild(picker);
      }
      if (sourceImage?.getAttribute('src')) {
        const thumb = document.createElement('img'); thumb.className = 'rg-media-asset-thumb';
        thumb.src = sourceImage.src; thumb.alt = '';
        wrap.querySelector('.rg-media-asset-icon').replaceWith(thumb);
      }
      const btn = wrap.querySelector('.rg-asset-replace-btn');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        el.click();
      });
      return wrap;
    }

    return null;
  }

  function buildCarnivalInspector(id, panes, advanced, source) {
    const archive = window.CarnivalArchive;
    const read = () => window.tplGetContextualData(id)?.motionEffect || {};
    if (!source || !archive?.matches(id, read())) return false;
    window.MotionTemplateEffects.inspector(id, source);

    const get = key => source.querySelector(`[data-field-key="${key}"] input, [data-field-key="${key}"] select`);
    const section = (parent, title) => {
      const card = document.createElement('section');
      card.className = 'rg-inspector-section';
      const heading = document.createElement('div');
      heading.className = 'rg-section-title';
      heading.textContent = title;
      card.append(heading);
      parent.append(card);
      return card;
    };
    const control = (parent, key, unit) => {
      const el = get(key);
      if (!el) return;
      const label = el.getAttribute('aria-label');
      const row = buildStandardizedControlDom({el, label, unit, type: el.tagName === 'SELECT' ? 'select' : el.type});
      const input = row?.querySelector('input,select');
      if (input) input.setAttribute('aria-label',label);
      if (row) parent.append(row);
      return row;
    };

    const story = section(panes.content,'Scene');
    control(story,'freakScene');
    control(story,'archiveTitle');
    const artwork = section(panes.content,'Artwork');
    const assets = Object.entries(archive.media);
    const picker = (parent, label, choices, onSelect) => {
      const el = document.createElement('select');
      for (const [key,name] of choices) el.add(new Option(name,key));
      const row = buildStandardizedControlDom({el,label,type:'select'});
      el.addEventListener('change',()=>onSelect(el.value));
      parent.append(row);
    };
    const assetDetails = document.createElement('div');
    const showAsset = key => {
      assetDetails.replaceChildren();
      const el = get('archive-'+key);
      if (!el) return;
      const row = buildStandardizedControlDom({el,label:archive.media[key],type:'file'});
      const src = archive.mediaSource(key,read());
      if (src) {
        const thumb = document.createElement('img');
        thumb.className = 'rg-media-asset-thumb';
        thumb.src = src;
        thumb.alt = '';
        row.querySelector('.rg-media-asset-icon,.rg-media-asset-thumb')?.replaceWith(thumb);
      }
      assetDetails.append(row);
    };
    picker(artwork,'Artwork layer',assets,showAsset);
    artwork.append(assetDetails);
    showAsset(assets[0][0]);
    source.querySelector('.motion-effect-controls')?.addEventListener('archive-media-change',()=>{
      showAsset(assetDetails.dataset.asset);
    });

    const camera = section(panes.motion,'Camera');
    control(camera,'archiveOpenZoom','×');
    control(camera,'archivePeakZoom','×');
    control(camera,'archivePushEnd',' s');
    control(camera,'archivePullStart',' s');
    control(camera,'archiveFocusX','%');
    control(camera,'archiveFocusY','%');
    control(camera,'archiveLift','%');

    const heroSec = section(panes.motion,'Ringmaster & Headline');
    control(heroSec,'archiveHeroEndScale','%');
    control(heroSec,'archiveHeroEndY','%');
    control(heroSec,'archiveTitleStartY','%');
    control(heroSec,'archiveTitleEndY','%');
    control(heroSec,'archiveTitleCondense','×');
    control(heroSec,'archiveTitleZ','');

    const crowd = section(panes.motion,'Spectators (Depth, Z & Timing)');
    const layerDetails = document.createElement('div');
    const showLayer = id => {
      layerDetails.replaceChildren();
      for (const [property,unit] of [
        ['z',''],['depth','×'],
        ['start',' s'],['delay',' s'],['duration',' s'],
        ['exit',' s'],['exitDuration',' s'],
        ['dx','%'],['dy','%'],['entry','×'],
        ['x','%'],['y','%'],['size','%']
      ]) {
        control(layerDetails,`archive-layer-${id}-${property}`,unit);
      }
    };
    picker(crowd,'Spectator layer',archive.spectators.map(([key,name])=>[key,name]),showLayer);
    crowd.append(layerDetails);
    showLayer(archive.spectators[0][0]);
    const cards = section(panes.motion,'Prints and wipe');
    control(cards,'archiveFrameStyle');
    control(cards,'archiveFrameWidth','×');
    control(cards,'archiveFrameCurve','');
    control(cards,'archiveTilt','°');
    control(cards,'archiveSpacing','');
    control(cards,'archiveWipe',' s');

    const look = section(panes.look,'Color and paper');
    for (const key of ['archiveSceneryPale','archiveBottomShadow','archiveStageContrast','archiveGrade','archiveAudienceCool','archiveVignette','archiveTitleColor','archiveFrameStyle','archivePaperColor','archivePaperShadow']) control(look,key,'');
    const effects = section(panes.effects,'Atmosphere');
    for (const key of ['archiveHalation','archiveLensBlur','archiveFog','archiveFogSpeed','archiveRain','archiveRainSpeed','archiveRainAngle','archiveDust']) control(effects,key,'');
    const streaks = section(panes.effects,'Light streaks');
    for (const key of ['archiveTitleFlare','archiveStreaks','archiveStreakColor','archiveStreakSpeed','archiveStreakWidth','archiveStreakBloom','archiveStreakHeight']) {
      control(streaks,key);
    }
    const eyes = section(panes.effects,'Iris color');
    control(eyes,'archiveEyeTime',' s');
    control(eyes,'archiveEyeTint');
    control(eyes,'archiveEyeColor');

    const calibration = section(advanced,'Scene calibration');
    control(calibration,'archivePush','×');
    control(calibration,'archiveDepth','×');
    control(calibration,'archiveStagger',' s');
    control(calibration,'zIndex','');
    return true;
  }

  function buildCinematicParallaxInspector(id, panes, advanced, source) {
    const cpr = window.CinematicParallaxReveal;
    if (!source || !cpr?.matches(id)) return false;
    window.MotionTemplateEffects.inspector(id, source);

    const get = key => source.querySelector(`[data-field-key="${key}"] input, [data-field-key="${key}"] select`);
    const section = (parent, title) => {
      const card = document.createElement('section');
      card.className = 'rg-inspector-section';
      const heading = document.createElement('div');
      heading.className = 'rg-section-title';
      heading.textContent = title;
      card.append(heading);
      parent.append(card);
      return card;
    };
    const control = (parent, key, unit) => {
      const el = get(key);
      if (!el) return;
      const label = el.getAttribute('aria-label');
      const row = buildStandardizedControlDom({ el, label, unit, type: el.tagName === 'SELECT' ? 'select' : el.type });
      const input = row?.querySelector('input,select');
      if (input) input.setAttribute('aria-label', label);
      if (row) parent.append(row);
      return row;
    };
    const disclosure = (parent, title) => {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = title;
      details.append(summary);
      parent.append(details);
      return details;
    };

    const artwork = section(panes.content, 'Scene Artwork');
    const storyControl = get('cprStory');
    const rigControl = get('cprStoryRig');
    const modeControl = get('cprForegroundMode');
    control(artwork, 'cprStory');
    const rigRow = control(artwork, 'cprStoryRig');
    const current = window.tplGetContextualData(id)?.motionEffect || {};
    if (modeControl) {
      const selected = cpr.foregroundMode(current);
      if (selected !== 'Separate layers') {
        Array.from(modeControl.options).find(option => option.value === 'Separate layers')?.remove();
      }
      modeControl.value = selected;
    }
    const modeRow = control(artwork, 'cprForegroundMode');
    const foregroundPreview = document.createElement('img');
    foregroundPreview.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;margin:6px 0 12px;';
    artwork.append(foregroundPreview);
    const picker = document.createElement('select');
    const pickerRow = buildStandardizedControlDom({ el: picker, label: 'Layer asset', type: 'select' });
    const assetDetails = document.createElement('div');
    assetDetails.className = 'rg-slider-stack';
    assetDetails.style.cssText = 'display:flex;flex-direction:column;gap:14px;margin-top:10px;';
    let activePropGroup = 'position';
    const propGroupMap = {
      position: ['X', 'Y', 'Height', 'Width'],
      depth: ['Depth', 'Order'],
      appearance: ['Opacity', 'Blur', 'Brightness']
    };
    const showAsset = key => {
      assetDetails.replaceChildren();
      const el = get('cpr-' + key);
      if (!el) return;
      const layerFields = cpr.fields.filter(([fid]) => fid.startsWith('cprLayer-' + key));
      if (layerFields.length) {
        const grpSel = document.createElement('select');
        grpSel.setAttribute('aria-label', 'Editing property');
        [['position', 'Position & Size'], ['depth', 'Depth & Stacking'], ['appearance', 'Appearance'], ['all', 'All properties']].forEach(([v, t]) => grpSel.add(new Option(t, v)));
        grpSel.value = activePropGroup;
        const grpRow = buildStandardizedControlDom({ el: grpSel, label: 'Editing property', type: 'select' });
        if (grpRow) assetDetails.append(grpRow);
        const slidersWrap = document.createElement('div');
        slidersWrap.className = 'rg-slider-stack';
        slidersWrap.style.cssText = 'display:flex;flex-direction:column;gap:14px;';
        const renderGroup = () => {
          slidersWrap.replaceChildren();
          const allow = propGroupMap[activePropGroup];
          for (const [field] of layerFields) {
            if (allow && !allow.some(suffix => field.endsWith(suffix))) continue;
            const row = control(slidersWrap, field);
            const lbl = row?.querySelector('.rg-ctrl-label');
            if (lbl) lbl.textContent = lbl.textContent.replace(new RegExp('^' + (cpr.media[key] || 'Original cutout').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i'), '').replace(/^Original cutout\s+/i, '');
          }
        };
        grpRow?.querySelector('select')?.addEventListener('change', (e) => {
          activePropGroup = e.target.value;
          renderGroup();
        });
        renderGroup();
        assetDetails.append(slidersWrap);
      }
      const reset = el.closest('[data-field-key]')?.querySelector('button');
      if (reset && !reset.hidden) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rg-quick-btn';
        button.textContent = 'Restore preset artwork';
        button.onclick = () => reset?.click();
        assetDetails.append(button);
      }
      assetDetails.dataset.asset = key;
    };
    picker.addEventListener('change', () => showAsset(picker.value));
    artwork.append(pickerRow, assetDetails);
    const applyForeground = () => {
      const config = {
        ...current, cprStory: storyControl?.value, cprStoryRig: rigControl?.value,
        cprForegroundMode: modeControl?.value
      };
      const story = cpr.storyFor(config);
      const mode = cpr.foregroundMode(config);
      const layers = cpr.storyLayers(config) || cpr.foregroundLayers(mode);
      const selectedAsset = layers.at(-1).key;
      const layered = story?.layered && config.cprStoryRig === 'Separate person and settee';
      if (rigRow) rigRow.style.display = story?.layered ? '' : 'none';
      if (modeRow) modeRow.style.display = story ? 'none' : '';
      foregroundPreview.src = story
        ? '/assets/cinematic-parallax-reveal/' + (layered ? 'parlor-layered-preview' : story.preview) + '.webp'
        : cpr.foregroundPreview(mode);
      foregroundPreview.alt = (story ? config.cprStory : mode) + ' preview';
      picker.replaceChildren();
      const visible = cpr.activeMedia(config).map(key => [key, cpr.media[key]]);
      const displayedPicker = pickerRow.querySelector('select');
      displayedPicker.replaceChildren();
      for (const [key, label] of visible) {
        picker.add(new Option(label, key));
        displayedPicker.add(new Option(label, key));
      }
      picker.value = displayedPicker.value = selectedAsset;
      showAsset(selectedAsset);
    };
    for (const input of [modeControl, storyControl, rigControl]) input?.addEventListener('change', applyForeground);
    applyForeground();

    const attachVisualPreview = (parent, selectKey, renderSvg) => {
      const box = document.createElement('div');
      box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;margin:6px 0 10px;';
      const sel = get(selectKey);
      const update = () => {
        let val = sel?.value || '';
        if (val === 'Story default') {
          const story = cpr.storyFor({cprStory: storyControl?.value});
          val = {
            cprCameraMotion: story?.camera || 'Pullback + Subject Rise',
            cprTransStyle: story?.transition || 'Soft Volumetric Fog',
            cprClockOn: story ? 'Off' : 'Chronometer Rings'
          }[selectKey] || val;
        }
        const { svg, caption } = renderSvg(val);
        box.innerHTML = `
          <div style="width:116px;height:70px;border-radius:10px;background:#110f1b;border:1.5px solid rgba(155,107,255,0.45);overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,0.35);">
            <svg viewBox="0 0 116 70" style="width:100%;height:100%;display:block;">${svg}</svg>
          </div>
          <span style="font-size:10.5px;color:#94a3b8;">${caption}</span>
        `;
      };
      sel?.addEventListener('change', update);
      storyControl?.addEventListener('change', update);
      parent.querySelector(`[data-control-for="${sel?.id || ''}"] select, select`)?.addEventListener('change', update);
      parent.addEventListener('change', update);
      update();
      parent.append(box);
    };

    const camSec = section(panes.motion, 'Camera Movement');
    control(camSec, 'cprCameraMotion');
    attachVisualPreview(camSec, 'cprCameraMotion', mode => {
      const map = {
        'Pullback + Subject Rise': {
          caption: '2.5D Pullback + Foreground Rise',
          svg: '<rect x="14" y="10" width="88" height="50" rx="4" fill="none" stroke="rgba(155,107,255,0.45)" stroke-dasharray="3 2"/><rect x="34" y="16" width="48" height="28" rx="3" fill="rgba(130,60,240,0.18)" stroke="#9B6BFF" stroke-width="1.5"/><path d="M34,16 L16,11 M82,16 L100,11 M34,44 L16,58 M82,44 L100,58" stroke="#9B6BFF" stroke-width="1.3" stroke-linecap="round"/><circle cx="58" cy="48" r="8" fill="rgba(232,84,58,0.28)" stroke="#E8543A" stroke-width="1.5"/><path d="M58,58 L58,41 M54,45 L58,40 L62,45" fill="none" stroke="#E8543A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
        },
        'Direct Optical Push-In': {
          caption: 'Straight Optical Push-In',
          svg: '<rect x="14" y="10" width="88" height="50" rx="4" fill="none" stroke="rgba(155,107,255,0.45)" stroke-dasharray="3 2"/><rect x="36" y="21" width="44" height="28" rx="3" fill="rgba(130,60,240,0.24)" stroke="#9B6BFF" stroke-width="1.6"/><path d="M18,14 L35,21 M98,14 L81,21 M18,56 L35,49 M98,56 L81,49" stroke="#9B6BFF" stroke-width="1.3" stroke-linecap="round"/>'
        },
        'Zoom Punch + Settle': {
          caption: 'Fast Snappy Punch + Settle',
          svg: '<rect x="12" y="9" width="92" height="52" rx="4" fill="none" stroke="rgba(232,84,58,0.38)" stroke-dasharray="2 2"/><rect x="32" y="19" width="52" height="32" rx="4" fill="rgba(232,84,58,0.25)" stroke="#E8543A" stroke-width="1.9"/><path d="M18,14 L32,19 M98,14 L84,19 M18,56 L32,51 M98,56 L84,51" stroke="#E8543A" stroke-width="1.7" stroke-linecap="round"/>'
        },
        'Cinematic Lateral Drift': {
          caption: 'Counter-Parallax Lateral Glide',
          svg: '<rect x="14" y="18" width="40" height="32" rx="3" fill="none" stroke="rgba(155,107,255,0.38)" stroke-dasharray="3 2"/><rect x="58" y="18" width="44" height="32" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.7"/><path d="M28,34 L54,34 M49,29 L55,34 L49,39" fill="none" stroke="#9B6BFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        },
        'Vertical Crane Reveal': {
          caption: 'Vertical Crane Tilt + Depth',
          svg: '<rect x="33" y="8" width="50" height="22" rx="3" fill="none" stroke="rgba(155,107,255,0.38)" stroke-dasharray="3 2"/><rect x="33" y="36" width="50" height="26" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.7"/><path d="M58,18 L58,33 M53,28 L58,34 L63,28" fill="none" stroke="#9B6BFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        },
        'Static Framed': {
          caption: 'Locked Composition Frame',
          svg: '<rect x="26" y="15" width="64" height="40" rx="4" fill="rgba(130,60,240,0.16)" stroke="#9B6BFF" stroke-width="1.6"/>'
        }
      };
      return map[mode] || map['Pullback + Subject Rise'];
    });
    control(camSec, 'cprMotionSpeed', '×');
    control(camSec, 'cprDarkOpen', ' s');
    control(camSec, 'cprBgStartZoom', '×');
    control(camSec, 'cprBgEndZoom', '×');

    const s1 = section(panes.motion, 'Foreground Subject Framing');
    control(s1, 'cprSubjectEntryScale', '×');
    control(s1, 'cprSubjectStartY', '%');
    control(s1, 'cprSubjectEndY', '%');
    control(s1, 'cprSubjectScale', '×');
    control(s1, 'cprSubjectDepth', '×');

    const objectSection = section(panes.effects, 'Scene Elements');
    control(objectSection, 'cprObject');
    const objectDetails = disclosure(objectSection, 'Artwork, placement and motion');
    for (const key of ['cpr-overlay-image', 'cprObjectShape', 'cprObjectColor', 'cprObjectMotion',
      'cprObjectPlane', 'cprObjectCount', 'cprObjectSize', 'cprObjectX', 'cprObjectY', 'cprObjectStart', 'cprObjectDuration']) {
      control(objectDetails, key);
    }

    const titleSection = section(panes.content, 'Scene Text');
    const cprTxtEl = get('cprText');
    const cprColEl = get('cprTextColor');
    const cprSizeEl = get('cprTextSize');
    if (window.RgInspectorUI?.textPartEditor && cprTxtEl) {
      const txtHost = document.createElement('div');
      const parts = [{ key: 'sceneText', label: 'Scene title', value: cprTxtEl.value || '', placeholder: 'Enter scene text…', hint: 'Edit the main scene overlay text' }];
      txtHost.innerHTML = window.RgInspectorUI.textPartEditor({
        idPrefix: 'rg-cpr-txt', label: 'Editing part', parts, activePart: 'sceneText',
        showAddPart: false, showFont: false, showColor: !!cprColEl, showSize: !!cprSizeEl,
        textColor: cprColEl?.value || '#fff4dd', fontSize: Number(cprSizeEl?.value) || 7, fontSizeMin: 2, fontSizeMax: 24
      });
      window.RgInspectorUI.wireTextPartEditor(txtHost, {
        idPrefix: 'rg-cpr-txt', parts, activePart: 'sceneText',
        onTextInput: (_k, val) => { cprTxtEl.value = val; cprTxtEl.dispatchEvent(new Event('input', { bubbles: true })); },
        onColorInput: (hex) => { if (cprColEl) { cprColEl.value = hex; cprColEl.dispatchEvent(new Event('input', { bubbles: true })); } },
        onSizeChange: (sz) => { if (cprSizeEl) { cprSizeEl.value = sz; cprSizeEl.dispatchEvent(new Event('input', { bubbles: true })); } }
      });
      titleSection.append(txtHost);
    } else {
      control(titleSection, 'cprText');
    }
    const textDetails = disclosure(titleSection, 'Text placement and timing');
    textDetails.className = 'rg-slider-stack';
    for (const key of ['cprTextX', 'cprTextY', 'cprTextStart', 'cprTextDuration']) {
      control(textDetails, key);
    }

    const clockSection = section(panes.effects, 'Clock Overlay');
    control(clockSection, 'cprClockOn');
    attachVisualPreview(clockSection, 'cprClockOn', mode => {
      const map = {
        'Chronometer Rings': {
          caption: 'Reference Glowing Ring + Orange Hands',
          svg: '<circle cx="58" cy="35" r="20" fill="rgba(18,10,7,0.5)" stroke="#ff3b14" stroke-width="2.2"/><path d="M58,35 L59,19 M58,35 L56,48" stroke="#ff8a24" stroke-width="2.1" stroke-linecap="round"/>'
        },
        'Roman Dials': {
          caption: 'Cardinal Dial Ticks + Sweeping Hands',
          svg: '<circle cx="58" cy="35" r="20" fill="rgba(18,10,7,0.5)" stroke="#ff3b14" stroke-width="2"/><path d="M58,17 L58,21 M58,49 L58,53 M40,35 L44,35 M72,35 L76,35" stroke="#ff8a24" stroke-width="1.8"/><path d="M58,35 L59,21 M58,35 L68,40" stroke="#ff8a24" stroke-width="2" stroke-linecap="round"/>'
        },
        'Astrolabe Compass': {
          caption: '4-Axis Astrolabe Reticle',
          svg: '<circle cx="58" cy="35" r="20" fill="none" stroke="#ff3b14" stroke-width="2"/><path d="M58,12 L58,24 M58,46 L58,58 M35,35 L47,35 M69,35 L81,35" stroke="#ff8a24" stroke-width="1.8" stroke-linecap="round"/>'
        },
        'Gearwork Escapement': {
          caption: 'Rotating Toothed Clockwork Ring',
          svg: '<circle cx="58" cy="35" r="20" fill="none" stroke="#ff3b14" stroke-width="1.8"/><circle cx="58" cy="35" r="13" fill="none" stroke="#ff8a24" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M58,22 L58,48 M45,35 L71,35" stroke="#ff8a24" stroke-width="1.2"/>'
        },
        'Pulse Radials': {
          caption: 'Expanding Concentric Pulses',
          svg: '<circle cx="58" cy="35" r="8" fill="none" stroke="#ff3b14" stroke-width="2"/><circle cx="58" cy="35" r="15" fill="none" stroke="rgba(255,59,20,0.65)" stroke-width="1.5"/><circle cx="58" cy="35" r="22" fill="none" stroke="rgba(255,59,20,0.3)" stroke-width="1.2"/>'
        },
        'Off': {
          caption: 'No Overlay Graphics',
          svg: '<line x1="38" y1="20" x2="78" y2="50" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>'
        }
      };
      return map[mode] || map['Chronometer Rings'];
    });
    control(clockSection, 'cprClockMotion');
    control(clockSection, 'cprClockColor');
    control(clockSection, 'cprClockHandColor');
    control(clockSection, 'cprExtraClocks', '');
    const overlays = disclosure(clockSection, 'Main clock style, placement & timing');
    overlays.className = 'rg-slider-stack';
    control(overlays, 'cprClockX', '%');
    control(overlays, 'cprClockY', '%');
    control(overlays, 'cprClockSize', '%');
    control(overlays, 'cprClockStart', ' s');
    control(overlays, 'cprClockSpeed', '×');
    control(overlays, 'cprMainClockOpacity', '');
    control(overlays, 'cprMainClockDepth', '×');
    control(overlays, 'cprMainClockBlur', 'px');
    control(overlays, 'cprClockRingWidth', '×');
    control(overlays, 'cprClockGlassFill', '');
    control(overlays, 'cprClockInnerRing');
    control(overlays, 'cprClockGlow', '×');
    const clockInd = disclosure(clockSection, 'Individual depth clocks (2–8)');
    clockInd.className = 'rg-slider-stack';
    const clockSel = document.createElement('select');
    clockSel.setAttribute('aria-label', 'Editing clock');
    for (let index = 0; index < 7; index++) clockSel.add(new Option('Clock ' + (index + 2), String(index)));
    const clockRow = buildStandardizedControlDom({ el: clockSel, label: 'Editing clock', type: 'select' });
    const clockFieldsHost = document.createElement('div');
    clockFieldsHost.className = 'rg-slider-stack';
    clockFieldsHost.style.cssText = 'display:flex;flex-direction:column;gap:14px;';
    const renderClockFields = (idx) => {
      clockFieldsHost.replaceChildren();
      for (const [field] of cpr.fields.filter(([id]) => id.startsWith('cprRing-' + idx + '-'))) {
        control(clockFieldsHost, field);
      }
    };
    clockRow?.querySelector('select')?.addEventListener('change', (e) => renderClockFields(e.target.value));
    renderClockFields('0');
    if (clockRow) clockInd.append(clockRow);
    clockInd.append(clockFieldsHost);

    const dustSec = section(panes.effects, 'Ambient Particles');
    control(dustSec, 'cprDustStyle');
    const dustDetails = disclosure(dustSec, 'Density, color and speed');
    dustDetails.className = 'rg-slider-stack';
    control(dustDetails, 'cprDustAmount', '×');
    control(dustDetails, 'cprDustColor');
    control(dustDetails, 'cprDustSpeed', '×');

    const transSec = section(panes.motion, 'Transition & Mountain Scene');
    control(transSec, 'cprTransStyle');
    control(transSec, 'cprWhipTravel', '%');
    control(transSec, 'cprWhipDuration', ' s');
    control(transSec, 'cprFogDelay', ' s');
    attachVisualPreview(transSec, 'cprTransStyle', mode => {
      const map = {
        'Soft Volumetric Fog': {
          caption: 'Organic Multi-Puff Fog Veil',
          svg: '<ellipse cx="36" cy="36" rx="28" ry="18" fill="rgba(155,107,255,0.22)"/><ellipse cx="64" cy="32" rx="32" ry="20" fill="rgba(155,107,255,0.28)"/><ellipse cx="82" cy="40" rx="24" ry="16" fill="rgba(155,107,255,0.2)"/>'
        },
        'Billowing Clouds': {
          caption: 'Textured Cloud Bank Sweep',
          svg: '<path d="M22,46 Q24,30 40,32 Q48,18 66,24 Q84,20 90,36 Q98,46 84,50 L26,50 Z" fill="rgba(130,60,240,0.28)" stroke="#9B6BFF" stroke-width="1.5"/>'
        },
        'Atmospheric Smoke': {
          caption: 'Translucent Drifting Smoke',
          svg: '<ellipse cx="58" cy="35" rx="42" ry="16" fill="rgba(148,163,184,0.22)" stroke="rgba(155,107,255,0.45)" stroke-dasharray="3 2"/>'
        },
        Fire: {caption: 'Fire crosses the scene at the transition start', svg: '<path d="M58 9 Q84 34 66 61 Q39 66 39 46 Q42 35 58 9Z" fill="#ff762a"/>'},
        'Cinema Wipe': {
          caption: 'Soft Gradient Cinema Curtain',
          svg: '<rect x="16" y="14" width="84" height="42" rx="4" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.4"/>'
        },
        'Radial Portal': {
          caption: 'Expanding Radial Iris Vignette',
          svg: '<rect x="12" y="8" width="92" height="54" rx="4" fill="rgba(130,60,240,0.24)"/><circle cx="58" cy="35" r="16" fill="#110f1b" stroke="#9B6BFF" stroke-width="1.6"/>'
        },
        'Vertical Curtain': {
          caption: 'Dual Side Curtains Closing Center',
          svg: '<rect x="12" y="8" width="32" height="54" rx="2" fill="rgba(130,60,240,0.28)"/><rect x="72" y="8" width="32" height="54" rx="2" fill="rgba(130,60,240,0.28)"/>'
        },
        'Flash Dip': {
          caption: 'Warm White Exposure Dip Cut',
          svg: '<rect x="12" y="8" width="92" height="54" rx="4" fill="rgba(255,244,220,0.38)" stroke="#fff4dd" stroke-width="1.2"/>'
        }
      };
      return map[mode] || map['Soft Volumetric Fog'];
    });
    control(transSec, 'cprTransStart', ' s');
    control(transSec, 'cprTransDuration', ' s');
    control(transSec, 'cprMountainRig');
    control(transSec, 'cprMtnParallax', '×');
    control(transSec, 'cprCathedral');
    control(transSec, 'cprCathedralOpacity', '');
    control(transSec, 'cprManScale', '×');
    control(transSec, 'cprManY', '%');

    const expSec = section(panes.effects, 'Fire Explosion');
    control(expSec, 'cprStoryFire');
    control(expSec, 'cprExplosionStyle');
    control(expSec, 'cprLightLeak', '×');
    control(expSec, 'cprLightLeakStart', ' s');
    const fireDetails = disclosure(expSec, 'Fire shape, color and timing');
    fireDetails.className = 'rg-slider-stack';
    control(fireDetails, 'cprExplosionDir');
    attachVisualPreview(fireDetails, 'cprExplosionDir', mode => {
      const map = {
        'Inward Merge': {
          caption: 'Dual Fireballs Converge & Collide',
          svg: '<circle cx="26" cy="36" r="13" fill="rgba(255,123,0,0.35)" stroke="#ff8c00" stroke-width="1.5"/><circle cx="90" cy="36" r="13" fill="rgba(255,123,0,0.35)" stroke="#ff8c00" stroke-width="1.5"/><path d="M38,36 L52,36 M48,32 L53,36 L48,40 M78,36 L64,36 M68,32 L63,36 L68,40" fill="none" stroke="#ffdf1a" stroke-width="1.8" stroke-linecap="round"/>'
        },
        'Outward Burst': {
          caption: 'Center Detonation Shockwave',
          svg: '<circle cx="58" cy="35" r="12" fill="rgba(255,223,26,0.35)" stroke="#ffdf1a" stroke-width="1.6"/><path d="M44,35 L24,35 M29,31 L23,35 L29,39 M72,35 L92,35 M87,31 L93,35 L87,39" fill="none" stroke="#ff8c00" stroke-width="1.8" stroke-linecap="round"/>'
        },
        'Upward Rise': {
          caption: 'Rising Inferno Column',
          svg: '<ellipse cx="58" cy="48" rx="28" ry="12" fill="rgba(255,123,0,0.35)" stroke="#ff8c00" stroke-width="1.5"/><path d="M58,48 L58,18 M52,24 L58,17 L64,24" fill="none" stroke="#ffdf1a" stroke-width="1.9" stroke-linecap="round"/>'
        }
      };
      return map[mode] || map['Inward Merge'];
    });
    control(fireDetails, 'cprExplosionSideBias', '');
    control(fireDetails, 'cprExplosionFlashColor');
    control(fireDetails, 'cprFireDuration', ' s');
    control(fireDetails, 'cprFireScale', '×');
    control(fireDetails, 'cprFireFlash', '×');

    const lookDark = section(panes.look, 'Darkness, Fog & Contrast');
    control(lookDark, 'cprDarkColor');
    control(lookDark, 'cprDarkIntensity', '×');
    control(lookDark, 'cprSceneContrast', '×');
    control(lookDark, 'cprWorkshopGrade', '');
    control(lookDark, 'cprFog', '');
    control(lookDark, 'cprVignette', '');
    const lightingDetails = document.createElement('details');
    const lightingSummary = document.createElement('summary');
    lightingSummary.textContent = 'Fine-tune shadows, haze and vignette';
    lightingDetails.append(lightingSummary);
    for (const key of ['cprBgBrightness', 'cprBgSaturate', 'cprWorkshopGradeColor', 'cprFogColor', 'cprRightShadow', 'cprVignetteColor', 'cprVignetteSize', 'cprFilmGrain']) {
      control(lightingDetails, key);
    }
    lookDark.append(lightingDetails);

    const floor = section(panes.look, 'Ground Haze');
    control(floor, 'cprGroundFog', '×');
    const floorDetails = disclosure(floor, 'Haze tint, height and softness');
    control(floorDetails, 'cprGroundFogColor');
    control(floorDetails, 'cprGroundFogHeight', '%');
    control(floorDetails, 'cprGroundFogFeather', '%');

    const backdrop = section(panes.look, 'Backdrop Layer');
    control(backdrop, 'cprBackdrop');
    control(backdrop, 'cprBackdropOpacity', '×');
    const backdropDetails = disclosure(backdrop, 'Backdrop tint and artwork');
    for (const key of ['cprBackdropColor', 'cpr-backdrop-image', 'cpr-clouds']) control(backdropDetails, key);

    const summit = section(panes.look, 'Summit Light');
    control(summit, 'cprLiftLight', '×');
    control(summit, 'cprLiftLightColor');
    const summitDetails = disclosure(summit, 'Light position and timing');
    control(summitDetails, 'cprLiftLightY', '%');
    control(summitDetails, 'cprLiftLightStart', ' s');

    const lookTrans = section(panes.look, 'Transition & Mountain Tone');
    control(lookTrans, 'cprMatteColor');
    control(lookTrans, 'cprMatteIntensity', '×');
    control(lookTrans, 'cprMatteContrast', '×');
    control(lookTrans, 'cprMatteFeather', '');
    control(lookTrans, 'cprMtnBrightness', '×');
    control(lookTrans, 'cprMtnSepia', '%');
    control(lookTrans, 'cprMtnSaturate', '%');
    control(lookTrans, 'cprClockColor');

    const fxFlare = section(panes.effects, 'Optical Flares & Backlight');
    control(fxFlare, 'cprFlareStyle');
    control(fxFlare, 'cprBgBlur', 'px');
    control(fxFlare, 'cprBacklight', '');
    control(fxFlare, 'cprFlareIntensity', '');
    control(fxFlare, 'cprFlareColor');
    control(fxFlare, 'cprFlareGhostColor');
    const flarePos = disclosure(fxFlare, 'Flare placement & aberration');
    flarePos.className = 'rg-slider-stack';
    control(flarePos, 'cprFlareNeckY', '%');
    control(flarePos, 'cprFlareGhostY', '%');
    control(flarePos, 'cprFlareStreakY', '%');
    control(flarePos, 'cprChromatic', '');

    control(fireDetails, 'cpr-fire');
    control(fireDetails, 'cprLeakColor');
    control(fireDetails, 'cprLeakGlowColor');
    control(fireDetails, 'cprLeakContrast', '×');

    const adv = section(advanced, 'Layer Z-Order');
    control(adv, 'zIndex', '');
    return true;
  }

  function organizeUniversalTemplateControlsCore() {
    if (!universalShellRefs) mountUniversalTemplateCustomizerShell();
    if (!universalShellRefs) return;

    const { panes, advDrawer, stagingPool } = universalShellRefs;

    // 1. Restore any previously moved nodes so all legacy nodes live inside hidden stagingPool
    restoreDistributedNodes();

    // 2. Clear all visible panes and Advanced Controls drawer
    panes.content.innerHTML = '';
    panes.motion.innerHTML = '';
    panes.look.innerHTML = '';
    panes.effects.innerHTML = '';
    advDrawer.innerHTML = '';

    // Sync template title in the streamlined scene toolbar
    const legacyTitleEl = document.getElementById('tpl-modal-title');
    const toolbarTitleEl = universalShellRefs.sceneToolbar.querySelector('.rg-scene-title');
    const activeStateRef = (typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState);
    const activeScTitle = (Array.isArray(window.projectScenes) && window.projectScenes[window.activeStoryboardSceneIndex || 0]?.title) || '';
    const sceneTitleText = activeStateRef?.currentTpl?.title
      || activeStateRef?.currentTpl?.name
      || (legacyTitleEl && legacyTitleEl.textContent.trim())
      || activeScTitle
      || 'Studio Scene Editor';
    if (toolbarTitleEl) {
      toolbarTitleEl.textContent = sceneTitleText;
    }

    // Always place Saved Look Presets at the top of the Look tab
    panes.look.appendChild(createLookPresetsCard(() => document.getElementById('tpl-modal-preview-stage')));

    const activeTplId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
    try {
      if (buildCarnivalInspector(activeTplId,panes,advDrawer,document.getElementById('tpl-modal-dynamic-controls'))) return;
    } catch (e) { console.error('[organizeUniversalTemplateControls] Carnival inspector error:', e); }
    try {
      if (buildCinematicParallaxInspector(activeTplId,panes,advDrawer,document.getElementById('tpl-modal-dynamic-controls'))) return;
    } catch (e) { console.error('[organizeUniversalTemplateControls] CinematicParallax inspector error:', e); }
    if (activeTplId === 'podcast-speaker-split' && typeof window.tplBuildPodcastSpeakerSplitInspector === 'function') {
      panes.look.innerHTML = '';
      if (typeof window.tplBuildUniversalBgHtml === 'function') {
        const ubgHost = document.createElement('div');
        ubgHost.className = 'ubg-backdrop-host';
        const ubgData = typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(activeTplId) : {};
        ubgHost.innerHTML = window.tplBuildUniversalBgHtml(ubgData);
        panes.look.appendChild(ubgHost);
        if (typeof window.tplWireUniversalBgControls === 'function') {
          window.tplWireUniversalBgControls(activeTplId, ubgHost);
        }
      }
      const host = document.createElement('div');
      window.tplBuildPodcastSpeakerSplitInspector(host, window.tplGetContextualData?.(activeTplId));
      host.querySelectorAll('[data-pss-bucket]').forEach((sec) => {
        const b = sec.getAttribute('data-pss-bucket');
        if (b === 'motion') panes.motion.appendChild(sec);
        else if (b === 'look') panes.look.appendChild(sec);
        else if (b === 'effects') panes.effects.appendChild(sec);
        else panes.content.appendChild(sec);
      });
      return;
    }
    if (activeTplId === 'elements' && window.tplBuildElementsInspector) {
      window.tplBuildElementsInspector(panes);
      return;
    }
    if(activeTplId==='google-search-pill' && window.tplBuildGoogleSearchPillInspector){
      window.tplBuildGoogleSearchPillInspector(null,window.tplGetContextualData?.(activeTplId),panes);
      return;
    }
    if (activeTplId === 'jani-flash-quad-sequence' && window.tplBuildJaniFlashQuadInspector) {
      const host = document.createElement('section');
      host.className = 'rm-jfq-content';
      host.dataset.rmInspector = 'flash-quad';
      document.getElementById('tpl-modal-dynamic-controls')?.replaceChildren();
      panes.content.append(host);
      window.tplBuildJaniFlashQuadInspector(host, window.tplGetContextualData?.(activeTplId), activeTplId);
      return;
    }
    if (activeTplId === 'vane-parallax-pushin' && typeof window.buildVaneParallaxInspector === 'function') {
      const p = window.buildVaneParallaxInspector();
      if (p) {
        panes.content.innerHTML = p.content;
        panes.motion.innerHTML = p.motion;
        panes.look.innerHTML = p.look;
        panes.effects.innerHTML = p.effects;
        const modal = document.getElementById('modal-top-template-customizer');
        if (modal && typeof window.wireVaneParallaxInspector === 'function') {
          window.wireVaneParallaxInspector(modal);
        }
        return;
      }
    }
    if (activeTplId === 'ponzi-minute7-documentary' && typeof window.tplBuildPonziMinute7NativePanes === 'function') {
      window.tplBuildPonziMinute7NativePanes(panes, advDrawer);
      return;
    }
    if (activeTplId === 'regaarder-origins-slow-reveal' && typeof window.tplBuildOriginsSlowRevealRegaarderPanes === 'function') {
      window.tplBuildOriginsSlowRevealRegaarderPanes(panes, advDrawer, universalShellRefs);
      return;
    }
    if (activeTplId === 'regaarder-minute16-chapter' && window.ArchivalPedestalEngine?.inspectorPanes) {
      window.ArchivalPedestalEngine.inspectorPanes(panes);
      return;
    }
    if (window.REGAARDER_CHAPTER_TEMPLATE_IDS && window.REGAARDER_CHAPTER_TEMPLATE_IDS.includes(activeTplId) && typeof window.tplBuildRegaarderChapterRegaarderPanes === 'function') {
      const p = window.tplBuildRegaarderChapterRegaarderPanes(activeTplId);
      if (p) {
        panes.content.innerHTML = p.content;
        panes.motion.innerHTML = p.motion;
        panes.look.insertAdjacentHTML('beforeend', p.look);
        panes.effects.innerHTML = p.effects;
        if (advDrawer) advDrawer.innerHTML = p.advanced;
        const modal = document.getElementById('modal-top-template-customizer');
        if (modal && typeof window.wireRegaarderChapterInspectorEvents === 'function') {
          window.wireRegaarderChapterInspectorEvents(modal, activeTplId);
        }
        return;
      }
    }
    if (activeTplId === 'regaarder-native3d-surface-builder' && typeof window.tplBuildRegaarderNative3DRegaarderPanes === 'function') {
      const p = window.tplBuildRegaarderNative3DRegaarderPanes();
      if (p) {
        panes.content.innerHTML = p.content;
        panes.motion.innerHTML = p.motion;
        panes.look.insertAdjacentHTML('beforeend', p.look);
        panes.effects.innerHTML = p.effects;
        if (advDrawer) advDrawer.innerHTML = p.advanced;
        const modal = document.getElementById('modal-top-template-customizer');
        if (modal && typeof window.wireRegaarderNative3DInspectorEvents === 'function') {
          window.wireRegaarderNative3DInspectorEvents(modal);
        }
        return;
      }
    }
    if (activeTplId === 'adidas-puma-cosmic-earth-suite' && typeof window.tplBuildAdidasPumaCosmicRegaarderPanes === 'function') {
      window.tplBuildAdidasPumaCosmicRegaarderPanes(panes, advDrawer, universalShellRefs);
      return;
    }
    if (['slow-motion-action','image-sequence-motion'].includes(activeTplId) && window.tplBuildActionMotionInspector) {
      window.tplBuildActionMotionInspector(panes, activeTplId);
      return;
    }
    if (['device-screen-mockup', 'football-action', 'tv-power-off', 'living-photograph'].includes(activeTplId) && window.DeviceScreenMockup?.inspector) {
      try {
        window.DeviceScreenMockup.inspector(document.createElement('div'),
          window.tplGetContextualData?.(activeTplId) || {}, panes);
        return;
      } catch (e) { console.error('[organizeUniversalTemplateControls] DeviceScreenMockup inspector error:', e); }
    }
    if (activeTplId === 'window-flythrough' && window.WindowFlythrough?.inspector) {
      try {
        window.WindowFlythrough.inspector(document.createElement('div'),
          window.tplGetContextualData?.(activeTplId) || {}, panes);
        return;
      } catch (e) { console.error('[organizeUniversalTemplateControls] WindowFlythrough inspector error:', e); }
    }
    if ((activeTplId === 'cinematic-card-flythrough' || activeTplId === 'spatial-3d-motion-suite') && window.AureateChronicle3D?.inspectorPanes) {
      window.AureateChronicle3D.inspectorPanes(activeTplId, panes);
      return;
    }
    if (activeTplId === 'region-spotlight' && window.RegionSpotlightEngine?.inspectorPanes) {
      window.RegionSpotlightEngine.inspectorPanes(panes);
      return;
    }
    if (activeTplId === 'corporate-logo-wall' && window.CorporateLogoWall?.inspectorPanes) {
      window.CorporateLogoWall.inspectorPanes(panes,advDrawer);return;
    }
    if (activeTplId === 'tweet' && typeof window.tplMountTweetInspectorHost === 'function') {
      const host = document.createElement('div');
      host.className = 'tw-inspector-host';
      panes.content.appendChild(host);
      window.tplMountTweetInspectorHost(host);
      return;
    }
    if (activeTplId === 'stage-backdrop' && typeof window.tplBuildUniversalBgHtml === 'function') {
      const ubgHost = document.createElement('div');
      ubgHost.className = 'ubg-backdrop-host';
      const sbData = typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData('stage-backdrop') : {};
      ubgHost.innerHTML = window.tplBuildUniversalBgHtml(sbData);
      ((activeTplId==='stage-backdrop')?panes.content:panes.look).appendChild(ubgHost);
      if (typeof window.tplWireUniversalBgControls === 'function') {
        window.tplWireUniversalBgControls('stage-backdrop', ubgHost);
      }
      return;
    }
    if (activeTplId === 'magnates-media-paper-blueprint' && typeof window.RegaarderPaperBlueprint?.inspectorPanes === 'function') {
      window.RegaarderPaperBlueprint.inspectorPanes(panes);
      return;
    }
    if (activeTplId === 'magnates-media-globe-wavy-nothing' && typeof window.RegaarderGlobeScene?.inspectorPanes === 'function') {
      window.RegaarderGlobeScene.inspectorPanes(panes);
      return;
    }
    if (activeTplId === 'jani-puzzle-narrative-suite' && typeof window.tplBuildPuzzleInspectorPanes === 'function') {
      window.tplBuildPuzzleInspectorPanes(panes, advDrawer);
      return;
    }
    if (activeTplId === 'checklist' && typeof window.tplBuildChecklistInspector === 'function') {
      const checklistData = typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData('checklist') : {};
      window.tplBuildChecklistInspector(null, checklistData, 'checklist', panes);
      if (typeof window.tplBuildUniversalBgHtml === 'function') {
        const bgDet = document.createElement('details');
        bgDet.className = 'rg-inspector-section';
        bgDet.innerHTML = `<summary style="cursor:pointer;font-size:12px;font-weight:600;color:#cbd5e1;list-style:none;">Stage backdrop and overlays</summary><div class="ubg-backdrop-host" style="margin-top:10px;">${window.tplBuildUniversalBgHtml(checklistData)}</div>`;
        panes.look.appendChild(bgDet);
        window.tplWireUniversalBgControls?.('checklist', bgDet.querySelector('.ubg-backdrop-host'));
      }
      return;
    }

    const isSectionActive = (el) => {
      if (!el) return false;
      let cur = el;
      while (cur && cur !== stagingPool && cur !== document.body) {
        if (cur.hidden || (cur.style && cur.style.display === 'none')) return false;
        cur = cur.parentElement;
      }
      return true;
    };

    const dynEl = document.getElementById('tpl-modal-dynamic-controls');
    const exposedControls = dynEl?.querySelector('[data-rm-preserve="true"].motion-effect-controls.rg-inspector-section:not(.rg-custom-layer-inspector)');
    const hasCustomLayerInspector = !!(dynEl && dynEl.querySelector('.rg-custom-layer-inspector'));
    const candidateRoots = [
      hasCustomLayerInspector ? null : dynEl,
      document.getElementById('tpl-modal-standard-layers-section'),
      document.getElementById('tpl-modal-wrap-text'),
      document.getElementById('tpl-modal-wrap-creator-calibration'),
      document.getElementById('tpl-modal-spooner-controls'),
      document.getElementById('tpl-modal-push-controls'),
      document.getElementById('tpl-modal-wrap-doc-highlighter'),
      document.getElementById('tpl-modal-wrap-matrix'),
      document.getElementById('tpl-modal-wrap-atmosphere'),
      document.getElementById('tpl-modal-3d-controls')
    ].filter(isSectionActive);

    const buckets = {
      content: [],
      motion: [],
      look: [],
      effects: [],
      advanced: []
    };

    const seenElements = new Set();
    // Different objects may have identically named controls. Deduplicate by node only.

    candidateRoots.forEach((root) => {
      const controls = root.querySelectorAll('input, select, textarea');
      controls.forEach((ctrl) => {
        if (seenElements.has(ctrl) || exposedControls?.contains(ctrl)) return;
        seenElements.add(ctrl);

        const tag = ctrl.tagName.toLowerCase();
        const inputType = (ctrl.getAttribute('type') || 'text').toLowerCase();
        if (inputType === 'hidden' || inputType === 'submit' || inputType === 'button') return;

        // Check if control's immediate wrapper is explicitly hidden (except file inputs which are often display:none with a trigger label/button)
        if (!isSectionActive(inputType === 'file' ? ctrl.parentElement : ctrl)) return;

        let normType = 'text';
        if (tag === 'select') normType = 'select';
        else if (inputType === 'range' || inputType === 'number') normType = 'range';
        else if (inputType === 'color') normType = 'color';
        else if (inputType === 'checkbox') normType = 'checkbox';
        else if (inputType === 'file') normType = 'file';

        const label = extractControlLabel(ctrl, root);
        if (!label || label.length < 2) return;

        const category = classifyControlCategory(label, normType);
        const descriptor = { type: normType, label, el: ctrl };

        if (buckets[category] && buckets[category].length < 24) {
          buckets[category].push(descriptor);
        } else {
          buckets.advanced.push(descriptor);
        }
      });
    });

    const appendBucketCard = (targetContainer, title, subtitle, list) => {
      if (!list || list.length === 0) return;
      const card = document.createElement('div');
      card.className = 'rg-inspector-section';
      card.innerHTML = `
        <div class="rg-section-header">
          <span class="rg-section-title">${title}</span>
          ${subtitle ? `<span class="rg-section-subtitle">${subtitle}</span>` : ''}
        </div>
      `;
      list.forEach((desc) => {
        const dom = buildStandardizedControlDom(desc);
        if (dom) {
          if (desc.el.inspectorSample) {
            const sample = document.createElement('div');
            sample.className = 'rm-animation-diagram';
            dom.appendChild(sample);
            window.tplMountInspectorSample?.(sample, desc.el.inspectorSample);
            dom.addEventListener('input', () => sample.refreshSample?.());
            dom.addEventListener('change', () => sample.refreshSample?.());
          }
          dom.dataset.inspectorSource = desc.el.id || '';
          dom.dataset.inspectorKind = desc.type === 'file' ? 'media' : desc.type === 'text' ? 'text' : 'settings';
          card.appendChild(dom);
        }
      });
      targetContainer.appendChild(card);
    };

    const liveDyn = document.getElementById('tpl-modal-dynamic-controls');
    if (liveDyn && (activeTplId === 'parallax' || ['three-layer-cutout', 'through-the-canopy'].includes(activeTplId) || activeTplId === 'podcast-speaker-split' || activeTplId === 'podcast-pip-factcheck' || activeTplId === 'chronicle-timeline' || activeTplId === 'stop-motion-collage' || activeTplId === '3d-object-templates' || activeTplId === 'whip-pan' || activeTplId === 'black-cut' || activeTplId === 'quote-reveal' || activeTplId === 'anim-dark-spotlight' || activeTplId === 'spotlight-lens-sweep' || activeTplId === 'headline-fly' || activeTplId === 'newspaper-3d' || activeTplId === 'deal-term-sheet' || activeTplId === 'map' || activeTplId === 'map-pin-drop' || activeTplId === 'security-camera' || activeTplId === 'power-meeting' || activeTplId === 'jani-cross-section-reveal' || activeTplId === 'jani-forbes-fraud-reveal' || activeTplId === 'jani-spin-flash-glitch-reveal' || activeTplId === 'split') && !liveDyn.querySelector('.rg-custom-layer-inspector') && !liveDyn.querySelector('[data-pss-bucket]') && !panes.content.querySelector('.rg-custom-layer-inspector') && !panes.content.querySelector('.pss-sec') && typeof window.tplRenderContextualInspector === 'function') {
      window.tplRenderContextualInspector(activeTplId);
    }
    if (liveDyn && activeTplId !== 'map' && activeTplId !== 'map-pin-drop' && window.MotionTemplateEffects?.supports(activeTplId)) {
      window.MotionTemplateEffects.inspector(activeTplId, liveDyn);
    }
    const liveTweetRoot = (activeTplId === 'tweet' && liveDyn) ? liveDyn.querySelector('.tw-inspector-root') : null;
    if (exposedControls) {
      distributedNodesLog.push({node: exposedControls, parent: exposedControls.parentNode, nextSibling: exposedControls.nextSibling});
      const controlsPane = window.ImageReveal?.has(activeTplId) ? panes.motion : panes.content;
      controlsPane.prepend(exposedControls);
    }
    const liveCustomLayerRoot = liveDyn ? liveDyn.querySelector('.rg-custom-layer-inspector') : null;
    const livePssRoot = liveDyn ? liveDyn.querySelector('.rg-pss-inspector-root') : null;
    const liveUbgSec = liveDyn ? liveDyn.querySelector('.ubg-backdrop-section') : null;

    if (liveTweetRoot) {
      // Tweet / Social Proof: text is edited directly on tap on the card;
      // show Stage Backdrop Mode & Card/Animation controls open without collapsed text clutter.
      panes.content.appendChild(liveTweetRoot);
    } else if (livePssRoot) {
      livePssRoot.querySelectorAll('[data-pss-bucket]').forEach((sec) => {
        const b = sec.getAttribute('data-pss-bucket');
        if (b === 'motion') panes.motion.appendChild(sec);
        else if (b === 'look') panes.look.appendChild(sec);
        else if (b === 'effects') panes.effects.appendChild(sec);
        else panes.content.appendChild(sec);
      });
      livePssRoot.remove();
      if (typeof window.tplBuildUniversalBgHtml === 'function') {
        const ubgHost = document.createElement('div');
        ubgHost.className = 'ubg-backdrop-host';
        const ubgData = typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(activeTplId) : {};
        ubgHost.innerHTML = window.tplBuildUniversalBgHtml(ubgData);
        panes.look.appendChild(ubgHost);
        if (typeof window.tplWireUniversalBgControls === 'function') {
          window.tplWireUniversalBgControls(activeTplId, ubgHost);
        }
      }
    } else if (liveCustomLayerRoot) {
      distributedNodesLog.push({ node: liveCustomLayerRoot, parent: liveCustomLayerRoot.parentNode, nextSibling: liveCustomLayerRoot.nextSibling });
      panes.content.appendChild(liveCustomLayerRoot);
    } else {
      if (activeTplId && window.MotionTemplateEffects?.supports?.(activeTplId) && typeof window.MotionTemplateEffects.inspector === 'function' && !panes.content.querySelector('.motion-effect-controls')) {
        const mteHost = document.createElement('div');
        mteHost.className = 'rg-mte-content-host';
        try {
          window.MotionTemplateEffects.inspector(activeTplId, mteHost);
          if (mteHost.children.length > 0) panes.content.appendChild(mteHost);
        } catch (e) { console.warn('[organizeUniversalTemplateControls] MotionTemplateEffects inspector failed:', activeTplId, e); }
      }
      if (activeTplId === 'balance' && liveDyn?.querySelector('[data-stage-backdrops]')) {
        const backdrop = liveDyn.querySelector('[data-stage-backdrops]');
        distributedNodesLog.push({ node: backdrop, parent: backdrop.parentNode, nextSibling: backdrop.nextSibling });
        panes.look.prepend(backdrop);
      } else if (liveUbgSec) {
        ((activeTplId==='stage-backdrop')?panes.content:panes.look).appendChild(liveUbgSec);
      } else if (window.NON_FULLSCREEN_BG_TEMPLATES && window.NON_FULLSCREEN_BG_TEMPLATES.has(activeTplId) && typeof window.tplBuildUniversalBgHtml === 'function') {
        const ubgHost = document.createElement('div');
        ubgHost.className = 'ubg-backdrop-host';
        const ubgData = typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(activeTplId) : {};
        ubgHost.innerHTML = window.tplBuildUniversalBgHtml(ubgData);
        panes.look.appendChild(ubgHost);
        if (typeof window.tplWireUniversalBgControls === 'function') {
          window.tplWireUniversalBgControls(activeTplId, ubgHost);
        }
      }
      if (buckets.content.length > 0) {
        appendBucketCard(panes.content, sceneTitleText, 'Edit the scene text, media layers, and callouts.', buckets.content);
        const srcAddBtn = document.querySelector('#tpl-modal-dynamic-controls [data-mc-add-page]');
        const firstContentCard = panes.content.querySelector('.rg-inspector-section:not(.ubg-backdrop-section)');
        if (srcAddBtn && firstContentCard) {
          const cloneBtn = document.createElement('button');
          cloneBtn.type = 'button';
          cloneBtn.className = 'rg-quick-btn';
          cloneBtn.style.cssText = 'width:100%;margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed rgba(168,85,247,0.55);background:rgba(147,83,245,0.14);color:#e9d5ff;font-weight:600;cursor:pointer;';
          cloneBtn.textContent = srcAddBtn.textContent || '+ Add Page';
          cloneBtn.addEventListener('click', () => {
            srcAddBtn.click();
            const srcArea = document.querySelector('#tpl-modal-dynamic-controls [data-mc-field="articleText"]');
            const mirroredArea = firstContentCard.querySelector('textarea');
            if (srcArea && mirroredArea) mirroredArea.value = srcArea.value;
          });
          firstContentCard.appendChild(cloneBtn);
        }
      }
      if (activeTplId !== 'connection-web') panes.look.appendChild(createFallbackQuickStyleCard());
    }

    if (buckets.motion.length > 0) {
      appendBucketCard(panes.motion, 'Camera & Choreography', 'Adjust 3D camera motion, speed, and spatial depth.', buckets.motion);
    } else if (activeTplId !== 'connection-web' && !livePssRoot) {
      panes.motion.appendChild(createFallbackSceneAnimationCard());
    }

    if (buckets.look.length > 0) {
      appendBucketCard(panes.look, 'Color & Lighting Grade', 'Customize palette, backdrop contrast, and framing.', buckets.look);
    }

    appendBucketCard(panes.effects, 'Effects', '', buckets.effects);
    appendBucketCard(advDrawer, 'Scene calibration', '', buckets.advanced);
    for (const backdrop of [...panes.look.children].filter(node=>node.matches('.ubg-backdrop-host,.ubg-backdrop-section'))) {
      panes.look.append(backdrop);
    }
    // Universal fallback: if Content pane has no controls/sections (e.g., custom engine omitted media pickers), surface standard media controls
    const hasContentControls = !!panes.content.querySelector('.rg-inspector-section, .rg-custom-layer-inspector, input, select, textarea');
    if (!hasContentControls) {
      const fallbackMedia = [];
      for (const [id, label] of [['tpl-modal-file-primary', 'Primary image / media'], ['tpl-modal-file-secondary', 'Background / secondary media']]) {
        const el = document.getElementById(id);
        if (el) fallbackMedia.push({ type: 'file', label, el });
      }
      if (fallbackMedia.length) {
        appendBucketCard(panes.content, 'Scene media', 'Upload or replace scene media.', fallbackMedia);
      }
    }
  }
  function organizeUniversalTemplateControls() {
    organizeUniversalTemplateControlsCore();
    const activeTplId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
    if (universalShellRefs?.panes) {
      window.RegaarderStudioPreviewFx?.appendToInspector(activeTplId, universalShellRefs.panes);
    }
    window.RegaarderStudioPreviewFx?.applyToStage(document.getElementById('tpl-modal-preview-stage'), activeTplId);
  }
  window.organizeUniversalTemplateControls = organizeUniversalTemplateControls;

  /* --------------------------------------------------------------------------
     6. PART C: STANDALONE 3D & MAGNATES SUITE MODALS (.vector-export-modal)
     -------------------------------------------------------------------------- */
  const STANDALONE_SUITE_MODAL_IDS = [
    'modal-magnates-glow-suite',
    'modal-magnates-shadows-suite',
    'modal-magnates-shadowize-suite',
    'modal-magnates-blend-suite',
    'modal-magnates-ink-reveal-suite',
    'modal-magnates-article-highlight-suite',
    'modal-magnates-particle-vfx-suite',
    'modal-magnates-vignette-suite',
    'modal-kinetic-typography-suite',
    'modal-tactical-decode-suite',
    'modal-search-bar-suite',
    'modal-forbes-cover-suite',
    'modal-cross-section-suite',
    'modal-puzzle-suite',
    'modal-money-stack-suite',
    'modal-wire-transfer-suite',
    'modal-envelope-suite',
    'modal-deal-term-sheet-suite',
    'modal-pyramid-collapse-suite',
    'modal-fraud-dossier-suite',
    'modal-red-string-suite',
    'modal-checklist-suite',
    'modal-instagram-suite',
    'modal-grunge-paper-suite',
    'modal-hypnotic-vertigo-suite',
    'modal-countdown-suite',
    'modal-ftx-logo-suite',
    'modal-flash-quad-suite',
    'modal-spin-flash-glitch-suite'
  ];

  function upgradeStandaloneSuiteModal(modal) {
    if (!modal || modal.dataset.rgSuiteMounted === '1') return;
    if (modal.id === 'modal-magnates-paper-blueprint-suite' || modal.id === 'modal-top-template-customizer') return;
    const box = modal.querySelector('.vector-modal-box') || modal.firstElementChild;
    if (!box) return;

    modal.dataset.rgSuiteMounted = '1';
    modal.classList.add('rg-shell-mounted');

    const titleEl = box.querySelector('h2, h3');
    const suiteTitle = titleEl ? titleEl.textContent.trim() : '3D Scene Editor';

    const closeBtn = box.querySelector('[id^="btn-close-"], .export-btn-close, button[title="Close"]');
    const applyBtn = box.querySelector('[id^="btn-apply-"], [id^="btn-insert-"], .btn-primary');

    const legacyHeader = box.firstElementChild;
    if (legacyHeader) legacyHeader.classList.add('rg-legacy-header-hidden');

    // Hide any legacy bottom Pause/Replay bar in standalone suite modals so ONLY the hover HUD remains
    box.querySelectorAll('button[id$="-play-pause"], button[id$="-reset"]').forEach((btn) => {
      if (!btn.closest('.tpl-modal-player-hud')) {
        const controlsRow = btn.parentElement && btn.parentElement.parentElement;
        if (controlsRow && !controlsRow.querySelector('.tpl-stage-hover-parent')) {
          controlsRow.classList.add('rg-legacy-playback-hidden');
        }
      }
    });

    const closeSuite = () => {
      if (closeBtn) closeBtn.click();
      else modal.style.display = 'none';
    };

    const applySuite = () => {
      if (applyBtn) applyBtn.click();
    };

    const topbar = createGlobalTopbar({ onClose: closeSuite });
    const leftRail = createLeftNavRail({ onClose: closeSuite });
    const sceneToolbar = createSceneToolbar({
      title: suiteTitle,
      hidePager: true,
      onClose: closeSuite,
      onApply: applySuite
    });

    const contentArea = box.children[1] || box.lastElementChild;
    const studioBody = document.createElement('div');
    studioBody.className = 'rg-studio-body';

    const studioMain = document.createElement('div');
    studioMain.className = 'rg-studio-main';

    box.insertBefore(topbar, box.firstChild);
    box.insertBefore(sceneToolbar, topbar.nextSibling);
    box.insertBefore(studioBody, sceneToolbar.nextSibling);
    studioBody.appendChild(leftRail);
    studioBody.appendChild(studioMain);
    if (contentArea) {
      contentArea.style.flex = '1';
      contentArea.style.minHeight = '0';
      studioMain.appendChild(contentArea);
    }
  }

  /* --------------------------------------------------------------------------
     7. STEALTH RED SCROLLBAR INTERACTION (Proximity Dim Hover + Red Hold State)
     -------------------------------------------------------------------------- */
  function bindStealthRedScrollbars() {
    const selectors = [
      '#magnates-bp-preview-col',
      '#tpl-modal-preview-column',
      '#magnates-bp-storyboard-row',
      '#modal-scenes-storyboard-row',
      '.rg-inspector-scroll',
      '#tpl-modal-layers-panel',
      '#modal-tpl-sidebar-cards-list',
      '#magnates-bp-tpl-cards-list'
    ];

    const elements = [];
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (!el._rgStealthScrollBound) {
          el._rgStealthScrollBound = true;
          elements.push(el);
        }
      });
    });

    elements.forEach((el) => {
      const isHorizontal = el.id === 'magnates-bp-storyboard-row' || el.id === 'modal-scenes-storyboard-row';

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        if (isHorizontal) {
          const distBottom = rect.bottom - e.clientY;
          el.classList.toggle('scrollbar-edge-hover', distBottom >= -6 && distBottom <= 28);
          el.classList.toggle('scrollbar-edge-near', distBottom >= -2 && distBottom <= 14);
        } else {
          const distRight = rect.right - e.clientX;
          el.classList.toggle('scrollbar-edge-hover', distRight >= -6 && distRight <= 32);
          el.classList.toggle('scrollbar-edge-near', distRight >= -2 && distRight <= 16);
        }
      }, { passive: true });

      el.addEventListener('mouseleave', () => {
        el.classList.remove('scrollbar-edge-hover', 'scrollbar-edge-near');
      }, { passive: true });

      const onPressStart = (e) => {
        const rect = el.getBoundingClientRect();
        if (isHorizontal) {
          const distBottom = rect.bottom - e.clientY;
          if (distBottom <= 22 && distBottom >= -4) {
            el.classList.add('scrollbar-thumb-active');
          }
        } else {
          const distRight = rect.right - e.clientX;
          if (distRight <= 24 && distRight >= -4) {
            el.classList.add('scrollbar-thumb-active');
          }
        }
      };

      el.addEventListener('pointerdown', onPressStart, { passive: true });
      el.addEventListener('mousedown', onPressStart, { passive: true });
    });

    if (!window._rgGlobalScrollbarReleaseBound) {
      window._rgGlobalScrollbarReleaseBound = true;
      const clearActiveScrollbars = () => {
        document.querySelectorAll('.scrollbar-thumb-active').forEach((el) => {
          el.classList.remove('scrollbar-thumb-active');
        });
      };
      window.addEventListener('pointerup', clearActiveScrollbars, { passive: true });
      window.addEventListener('mouseup', clearActiveScrollbars, { passive: true });
      window.addEventListener('blur', clearActiveScrollbars, { passive: true });
    }
  }

  /* --------------------------------------------------------------------------
     8. UNIVERSAL CONTEXTUAL TOOLBAR SYSTEM (window.RegaarderContextualToolbar)
     Anatomy: Object Identity -> Primary Tools -> Quick Properties -> More Actions
     -------------------------------------------------------------------------- */
  const HUMAN_OBJECT_CATALOG = {
    card: {
      id: 'card',
      name: 'Product Card',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      fileInputId: 'magnates-bp-input-printer-card-thumb',
      domSelector: '#magnates-bp-spec-card'
    },
    cartridge: {
      id: 'cartridge',
      name: 'Comparison Card 1',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      fileInputId: 'magnates-bp-input-printer-cartridge',
      domSelector: '#magnates-bp-cartridge-card'
    },
    compatible: {
      id: 'compatible',
      name: 'Comparison Card 2',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      fileInputId: 'magnates-bp-input-printer-compatible',
      domSelector: '#magnates-bp-compatible-card'
    },
    printer_hero: {
      id: 'printer_hero',
      name: 'Hero Printer',
      variant: 'object3d',
      icon: LUCIDE_ICONS.cube3d,
      fileInputId: 'magnates-bp-input-printer-hero',
      domSelector: '#magnates-bp-printer-hero'
    },
    printer_acc: {
      id: 'printer_acc',
      name: 'Desk Props',
      variant: 'object3d',
      icon: LUCIDE_ICONS.layers,
      fileInputId: 'magnates-bp-input-printer-acc',
      domSelector: '#magnates-bp-printer-acc'
    },
    logo: {
      id: 'logo',
      name: 'Brand Emblem',
      variant: 'object3d',
      icon: LUCIDE_ICONS.cube3d,
      fileInputId: 'magnates-bp-input-brand-logo',
      domSelector: '#magnates-bp-brand-logo'
    },
    prod1: {
      id: 'prod1',
      name: 'Product Cutout 1',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'magnates-bp-input-prod1-img',
      domSelector: '#magnates-bp-prod-1'
    },
    prod2: {
      id: 'prod2',
      name: 'Product Cutout 2',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'magnates-bp-input-prod2-img',
      domSelector: '#magnates-bp-prod-2'
    },
    sil_left: {
      id: 'sil_left',
      name: 'Left Silhouette',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'magnates-bp-input-sil-left',
      domSelector: '#magnates-bp-sil-left'
    },
    sil_right: {
      id: 'sil_right',
      name: 'Right Silhouette',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'magnates-bp-input-sil-right',
      domSelector: '#magnates-bp-sil-right'
    },
    article: {
      id: 'article',
      name: 'Article Card',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      fileInputId: 'magnates-bp-input-article-img',
      domSelector: '#magnates-bp-article-card'
    },
    capitol: {
      id: 'capitol',
      name: 'Capitol Cutout',
      variant: 'object3d',
      icon: LUCIDE_ICONS.cube3d,
      fileInputId: 'magnates-bp-input-capitol-img',
      domSelector: '#magnates-bp-capitol-cutout'
    },
    backdrop: {
      id: 'backdrop',
      name: 'Studio Backdrop',
      variant: 'media',
      icon: LUCIDE_ICONS.lookTab,
      fileInputId: 'magnates-bp-upload-z0',
      domSelector: '#magnates-bp-stage'
    },
    text: {
      id: 'text',
      name: 'Headline',
      variant: 'text',
      icon: LUCIDE_ICONS.text,
      fileInputId: '',
      domSelector: '#tpl-modal-preview-text'
    },
    fg: {
      id: 'fg',
      name: 'Image',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'tpl-modal-fg-upload',
      domSelector: '#tpl-modal-fg-layer'
    },
    bg: {
      id: 'bg',
      name: 'Backdrop Media',
      variant: 'media',
      icon: LUCIDE_ICONS.lookTab,
      fileInputId: 'tpl-modal-bg-upload',
      domSelector: '#tpl-modal-preview-img'
    },
    shape: {
      id: 'shape',
      name: 'Shape',
      variant: 'shape',
      icon: LUCIDE_ICONS.shapeSquare,
      fileInputId: '',
      domSelector: ''
    },
    animation: {
      id: 'animation',
      name: 'Motion Path',
      variant: 'animation',
      icon: LUCIDE_ICONS.motionTab,
      fileInputId: '',
      domSelector: ''
    },
    multi: {
      id: 'multi',
      name: 'Multiple Objects',
      variant: 'multi',
      icon: LUCIDE_ICONS.layers,
      fileInputId: '',
      domSelector: ''
    },
    origins_eye: {
      id: 'origins_eye',
      name: 'Eye Strip',
      variant: 'shape',
      icon: LUCIDE_ICONS.shapeSquare,
      fileInputId: '',
      domSelector: '[data-origins-obj="origins_eye"]'
    },
    origins_portrait: {
      id: 'origins_portrait',
      name: 'Archival Portrait',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'rg-origins-upload-portrait',
      domSelector: '[data-origins-obj="origins_portrait"]'
    },
    origins_title: {
      id: 'origins_title',
      name: 'Headline',
      variant: 'text',
      icon: LUCIDE_ICONS.text,
      fileInputId: '',
      domSelector: '[data-origins-obj="origins_title"]'
    },
    origins_adidas: {
      id: 'origins_adidas',
      name: 'Left Brand Lockup',
      variant: 'object3d',
      icon: LUCIDE_ICONS.cube3d,
      fileInputId: 'rg-origins-upload-adidas',
      domSelector: '[data-origins-obj="origins_adidas"]'
    },
    origins_puma: {
      id: 'origins_puma',
      name: 'Right Brand Lockup',
      variant: 'object3d',
      icon: LUCIDE_ICONS.cube3d,
      fileInputId: 'rg-origins-upload-puma',
      domSelector: '[data-origins-obj="origins_puma"]'
    },
    origins_tear: {
      id: 'origins_tear',
      name: 'Tear Reveal Image',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      fileInputId: 'rg-origins-upload-reveal',
      domSelector: '[data-origins-obj="origins_tear"]'
    },
    origins_map: {
      id: 'origins_map',
      name: 'Aerial Map',
      variant: 'media',
      icon: LUCIDE_ICONS.lookTab,
      fileInputId: 'rg-origins-upload-map',
      domSelector: '[data-origins-obj="origins_map"]'
    },
    origins_lamp: {
      id: 'origins_lamp',
      name: 'Desk Lamp',
      variant: 'object3d',
      icon: LUCIDE_ICONS.layers,
      fileInputId: 'rg-origins-upload-lamp',
      domSelector: '[data-origins-obj="origins_lamp"]'
    },
    origins_fire: {
      id: 'origins_fire',
      name: 'Living Flame',
      variant: 'animation',
      icon: LUCIDE_ICONS.motionTab,
      fileInputId: 'rg-origins-upload-fire',
      domSelector: '[data-origins-obj="origins_fire"]'
    },
    // Regaarder Chapter Objects
    chapter_pele_handshake: {
      id: 'chapter_pele_handshake',
      name: 'Handshake Clasp',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_pele_handshake"]'
    },
    chapter_pele_guest0: {
      id: 'chapter_pele_guest0',
      name: 'Left Diner (Blue)',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_pele_guest0"]'
    },
    chapter_pele_guest1: {
      id: 'chapter_pele_guest1',
      name: 'Right Diner (Red)',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_pele_guest1"]'
    },
    chapter_pele_poster: {
      id: 'chapter_pele_poster',
      name: 'Mexico 70 Poster',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      domSelector: '[data-chapter-obj="chapter_pele_poster"]'
    },
    chapter_pele_paper1: {
      id: 'chapter_pele_paper1',
      name: 'Lead Newspaper',
      variant: 'text',
      icon: LUCIDE_ICONS.lookTab,
      domSelector: '[data-chapter-obj="chapter_pele_paper1"]'
    },
    chapter_pele_player0: {
      id: 'chapter_pele_player0',
      name: 'Pelé Bicycle Kick',
      variant: 'media',
      icon: LUCIDE_ICONS.motionTab,
      domSelector: '[data-chapter-obj="chapter_pele_player0"]'
    },
    chapter_m16_group: {
      id: 'chapter_m16_group',
      name: 'Celebration Trio',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_m16_group"]'
    },
    chapter_m16_boot: {
      id: 'chapter_m16_boot',
      name: 'Pedestal Boot',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_m16_boot"]'
    },
    chapter_m16_ship_blue: {
      id: 'chapter_m16_ship_blue',
      name: 'Adidas Cargo Ship',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_m16_ship_blue"]'
    },
    chapter_m16_ship_orange: {
      id: 'chapter_m16_ship_orange',
      name: 'PUMA Cargo Ship',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_m16_ship_orange"]'
    },
    chapter_m16_bootpair: {
      id: 'chapter_m16_bootpair',
      name: 'Warehouse Boot Pair',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_m16_bootpair"]'
    },
    chapter_m17_blue: {
      id: 'chapter_m17_blue',
      name: 'Blue Portrait',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_m17_blue"]'
    },
    chapter_m17_red: {
      id: 'chapter_m17_red',
      name: 'Red Portrait',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_m17_red"]'
    },
    chapter_m17_photo: {
      id: 'chapter_m17_photo',
      name: 'Archival Family Photo',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      domSelector: '[data-chapter-obj="chapter_m17_photo"]'
    },
    chapter_m17_shoe_blue: {
      id: 'chapter_m17_shoe_blue',
      name: 'Floating Blue Boot',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_m17_shoe_blue"]'
    },
    chapter_m17_shoe_red: {
      id: 'chapter_m17_shoe_red',
      name: 'Floating Red Boot',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_m17_shoe_red"]'
    },
    chapter_final_shoe: {
      id: 'chapter_final_shoe',
      name: 'Burning Trainer Mesh',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_final_shoe"]'
    },
    chapter_final_titles: {
      id: 'chapter_final_titles',
      name: 'Chapter Headline',
      variant: 'text',
      icon: LUCIDE_ICONS.lookTab,
      domSelector: '[data-chapter-obj="chapter_final_titles"]'
    },
    chapter_final_adidas: {
      id: 'chapter_final_adidas',
      name: 'Adidas Card',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_final_adidas"]'
    },
    chapter_final_puma: {
      id: 'chapter_final_puma',
      name: 'PUMA Card',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_final_puma"]'
    },
    chapter_final_shoe_tl: {
      id: 'chapter_final_shoe_tl',
      name: 'Floating Boot (Top Left)',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_final_shoe_tl"]'
    },
    chapter_final_shoe_tr: {
      id: 'chapter_final_shoe_tr',
      name: 'Floating Boot (Top Right)',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_final_shoe_tr"]'
    },
    chapter_final_shoe_bl: {
      id: 'chapter_final_shoe_bl',
      name: 'Floating Boot (Bottom Left)',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_final_shoe_bl"]'
    },
    chapter_final_shoe_br: {
      id: 'chapter_final_shoe_br',
      name: 'Floating Boot (Bottom Right)',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="chapter_final_shoe_br"]'
    },
    chapter_final_sofa: {
      id: 'chapter_final_sofa',
      name: 'Leather Parlor Sofa',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="chapter_final_sofa"]'
    },
    chapter_final_robert: {
      id: 'chapter_final_robert',
      name: 'Robert Louis-Dreyfus',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      domSelector: '[data-chapter-obj="chapter_final_robert"]'
    },
    chapter_final_kanye: {
      id: 'chapter_final_kanye',
      name: 'Kanye West Cutout',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      domSelector: '[data-chapter-obj="chapter_final_kanye"]'
    },
    chapter_final_beckham: {
      id: 'chapter_final_beckham',
      name: 'David Beckham Cutout',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      domSelector: '[data-chapter-obj="chapter_final_beckham"]'
    },
    doc_origins_portrait: {
      id: 'doc_origins_portrait',
      name: 'Archival Portrait',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon,
      domSelector: '[data-chapter-obj="doc_origins_portrait"]'
    },
    doc_pele_handshake: {
      id: 'doc_pele_handshake',
      name: 'Handshake Clasp',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="doc_pele_handshake"]'
    },
    doc_final_shoe: {
      id: 'doc_final_shoe',
      name: 'Burning Trainer Mesh',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-chapter-obj="doc_final_shoe"]'
    },
    doc_final_adidas: {
      id: 'doc_final_adidas',
      name: 'Adidas Brand Card',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="doc_final_adidas"]'
    },
    doc_final_puma: {
      id: 'doc_final_puma',
      name: 'PUMA Brand Card',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-chapter-obj="doc_final_puma"]'
    },
    // Regaarder Native 3D Objects
    n3d_actor_primary: {
      id: 'n3d_actor_primary',
      name: 'Primary Humanoid Rig',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-n3d-obj="n3d_actor_primary"]'
    },
    n3d_actor_secondary: {
      id: 'n3d_actor_secondary',
      name: 'Secondary Coach Rig',
      variant: 'media',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-n3d-obj="n3d_actor_secondary"]'
    },
    n3d_prop_hat: {
      id: 'n3d_prop_hat',
      name: 'Tailored Brimmed Hat',
      variant: 'shape',
      icon: LUCIDE_ICONS.cube3d,
      domSelector: '[data-n3d-obj="n3d_prop_hat"]'
    },
    n3d_prop_desk: {
      id: 'n3d_prop_desk',
      name: 'Studio Desk & Chair Prop',
      variant: 'shape',
      icon: LUCIDE_ICONS.layers,
      domSelector: '[data-n3d-obj="n3d_prop_desk"]'
    },
    // Regaarder Blank Composition Layer Objects
    blank_layer: {
      id: 'blank_layer',
      name: 'Blank Canvas Layer',
      variant: 'media',
      icon: LUCIDE_ICONS.layers
    },
    blank_image: {
      id: 'blank_image',
      name: 'Media Plane',
      variant: 'media',
      icon: LUCIDE_ICONS.imageIcon
    },
    blank_image3d: {
      id: 'blank_image3d',
      name: '3D Image Plane',
      variant: 'media',
      icon: LUCIDE_ICONS.cube3d
    },
    blank_text: {
      id: 'blank_text',
      name: 'Written Typography',
      variant: 'text',
      icon: LUCIDE_ICONS.type
    },
    blank_fireoverlay: {
      id: 'blank_fireoverlay',
      name: 'Living Flame Layer',
      variant: 'shape',
      icon: LUCIDE_ICONS.wand
    },
    blank_cloudoverlay: {
      id: 'blank_cloudoverlay',
      name: 'Cloud Drift Layer',
      variant: 'shape',
      icon: LUCIDE_ICONS.wand
    },
    blank_surface: {
      id: 'blank_surface',
      name: 'Surface Reveal Layer',
      variant: 'shape',
      icon: LUCIDE_ICONS.wand
    },
    blank_object3d: {
      id: 'blank_object3d',
      name: '3D Primitive Object',
      variant: 'shape',
      icon: LUCIDE_ICONS.cube3d
    },
    blank_region: {
      id: 'blank_region',
      name: 'Color Division Region',
      variant: 'shape',
      icon: LUCIDE_ICONS.wand
    },
    blank_adjustment: {
      id: 'blank_adjustment',
      name: 'Live Adjustment Layer',
      variant: 'media',
      icon: LUCIDE_ICONS.wand
    }
  };

  // Declarative Variant Schema: Defines relevant Primary Tools and Quick Properties per object variant
  const TOOLBAR_VARIANT_SCHEMAS = {
    text: {
      variantName: 'Text Toolbar',
      primaryTools: ['select', 'move', 'rotate', 'duplicate', 'align'],
      quickProps: ['color', 'style']
    },
    media: {
      variantName: 'Image / Media Toolbar',
      primaryTools: ['select', 'move', 'rotate', 'crop', 'duplicate'],
      quickProps: ['replace', 'color', 'style']
    },
    shape: {
      variantName: 'Shape Toolbar',
      primaryTools: ['select', 'move', 'rotate', 'duplicate', 'align'],
      quickProps: ['color', 'style']
    },
    object3d: {
      variantName: '3D Object Toolbar',
      primaryTools: ['select', 'move', 'rotate', 'crop', 'duplicate'],
      quickProps: ['replace', 'color', 'style']
    },
    animation: {
      variantName: 'Animation Toolbar',
      primaryTools: ['select', 'move', 'align'],
      quickProps: ['color', 'style']
    },
    multi: {
      variantName: 'Multi-Selection Toolbar',
      primaryTools: ['select', 'move', 'align', 'arrange', 'duplicate'],
      quickProps: ['color', 'style']
    }
  };

  function humanizeLayerName(rawKeyOrLabel) {
    if (!rawKeyOrLabel) return 'Product Card';
    const key = String(rawKeyOrLabel).trim().toLowerCase();
    if (HUMAN_OBJECT_CATALOG[key]) return HUMAN_OBJECT_CATALOG[key].name;
    const s = String(rawKeyOrLabel);
    if (/floating spec card|top spec card/i.test(s)) return 'Product Card';
    if (/original ink card|cartridge/i.test(s)) return 'Comparison Card 1';
    if (/compatible card|compatible/i.test(s)) return 'Comparison Card 2';
    if (/hero printer/i.test(s)) return 'Hero Printer';
    if (/desk props|accessories/i.test(s)) return 'Desk Props';
    if (/logo|emblem/i.test(s)) return 'Brand Emblem';
    if (/foreground layer/i.test(s)) return 'Image';
    if (/background/i.test(s)) return 'Studio Backdrop';
    if (/text|headline/i.test(s)) return 'Headline';
    return s
      .replace(/^Z\s*=\s*\d+\s*\/\/\s*/i, '')
      .replace(/\([^)]*\)/g, '')
      .trim()
      .replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) || 'Selected Object';
  }

  function createUniversalContextualToolbar() {
    let toolbarEl = document.getElementById('rg-universal-contextual-toolbar');
    if (toolbarEl) return toolbarEl._rgController;

    toolbarEl = document.createElement('div');
    toolbarEl.id = 'rg-universal-contextual-toolbar';
    toolbarEl.className = 'rg-ctx-toolbar';
    toolbarEl.setAttribute('role', 'toolbar');
    toolbarEl.setAttribute('aria-label', 'Contextual Object Toolbar');
    document.body.appendChild(toolbarEl);

    let selectionFrameEl = document.getElementById('rg-ctx-selection-frame');
    if (!selectionFrameEl) {
      selectionFrameEl = document.createElement('div');
      selectionFrameEl.id = 'rg-ctx-selection-frame';
      selectionFrameEl.className = 'rg-ctx-selection-frame';
      selectionFrameEl.innerHTML = `
        <span class="rg-ctx-corner-handle is-tl"></span>
        <span class="rg-ctx-corner-handle is-tr"></span>
        <span class="rg-ctx-corner-handle is-bl"></span>
        <span class="rg-ctx-corner-handle is-br"></span>
        <span class="rg-ctx-edge-handle is-top"></span>
        <span class="rg-ctx-edge-handle is-bottom"></span>
        <span class="rg-ctx-edge-handle is-left"></span>
        <span class="rg-ctx-edge-handle is-right"></span>
      `;
      document.body.appendChild(selectionFrameEl);
    }

    const state = {
      visible: false,
      selectionStyle: 'box', // 'box' | 'lasso'
      contextType: 'blueprint', // 'blueprint' | 'template'
      objectKey: 'card',
      objectName: 'Product Card',
      variant: 'media',
      activeTool: 'select',
      confirmMode: null, // 'crop' when requiring explicit Done/Cancel confirmation
      colorHex: '#9B6BFF',
      opacity: 100,
      dragOffsetX: 0,
      dragOffsetY: 0,
      locked: false,
      hidden: false,
      copiedStyle: null,
      anchorElement: null,
      anchorRect: null,
      openPopoverId: null
    };

    const getTargetDomElement = () => {
      if (state.anchorElement && document.body.contains(state.anchorElement)) {
        const rect = state.anchorElement.getBoundingClientRect();
        if (rect.width > 4 && rect.height > 4) return state.anchorElement;
      }
      if (state.contextType === 'blueprint') {
        const hoverBox = document.getElementById('magnates-bp-hover-box');
        if (hoverBox && hoverBox.style.display !== 'none') {
          const r = hoverBox.getBoundingClientRect();
          if (r.width > 4 && r.height > 4) return hoverBox;
        }
        const meta = HUMAN_OBJECT_CATALOG[state.objectKey];
        if (meta && meta.domSelector) {
          const el = document.querySelector(meta.domSelector);
          if (el) return el;
        }
        return document.getElementById('magnates-bp-stage');
      } else {
        const meta = HUMAN_OBJECT_CATALOG[state.objectKey];
        if (meta && meta.domSelector) {
          const el = document.querySelector(meta.domSelector);
          if (el) return el;
        }
        const tfBox = document.getElementById('stage-universal-transform-box');
        if (tfBox && tfBox.style.display !== 'none') {
          const r = tfBox.getBoundingClientRect();
          if (r.width > 4 && r.height > 4) return tfBox;
        }
        return document.getElementById('tpl-modal-preview-stage');
      }
    };

    const getAvailableSceneObjects = () => {
      if (state.contextType === 'template') {
        const activeTplId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
        if (activeTplId === 'regaarder-origins-slow-reveal') {
          return [
            HUMAN_OBJECT_CATALOG.origins_eye,
            HUMAN_OBJECT_CATALOG.origins_portrait,
            HUMAN_OBJECT_CATALOG.origins_title,
            HUMAN_OBJECT_CATALOG.origins_adidas,
            HUMAN_OBJECT_CATALOG.origins_puma,
            HUMAN_OBJECT_CATALOG.origins_tear,
            HUMAN_OBJECT_CATALOG.origins_map,
            HUMAN_OBJECT_CATALOG.origins_lamp,
            HUMAN_OBJECT_CATALOG.origins_fire
          ];
        }
        if (activeTplId === 'regaarder-pele-pact-chapter') {
          return [
            HUMAN_OBJECT_CATALOG.chapter_pele_handshake,
            HUMAN_OBJECT_CATALOG.chapter_pele_guest0,
            HUMAN_OBJECT_CATALOG.chapter_pele_guest1,
            HUMAN_OBJECT_CATALOG.chapter_pele_poster,
            HUMAN_OBJECT_CATALOG.chapter_pele_paper1,
            HUMAN_OBJECT_CATALOG.chapter_pele_player0
          ];
        }
        if (activeTplId === 'regaarder-minute16-chapter') {
          return [
            HUMAN_OBJECT_CATALOG.chapter_m16_group,
            HUMAN_OBJECT_CATALOG.chapter_m16_boot,
            HUMAN_OBJECT_CATALOG.chapter_m16_ship_blue,
            HUMAN_OBJECT_CATALOG.chapter_m16_ship_orange,
            HUMAN_OBJECT_CATALOG.chapter_m16_bootpair
          ];
        }
        if (activeTplId === 'regaarder-minute17-chapter') {
          return [
            HUMAN_OBJECT_CATALOG.chapter_m17_blue,
            HUMAN_OBJECT_CATALOG.chapter_m17_red,
            HUMAN_OBJECT_CATALOG.chapter_m17_photo,
            HUMAN_OBJECT_CATALOG.chapter_m17_shoe_blue,
            HUMAN_OBJECT_CATALOG.chapter_m17_shoe_red
          ];
        }
        if (activeTplId === 'regaarder-final-chapter') {
          return [
            HUMAN_OBJECT_CATALOG.chapter_final_shoe,
            HUMAN_OBJECT_CATALOG.chapter_final_shoe_tl,
            HUMAN_OBJECT_CATALOG.chapter_final_shoe_tr,
            HUMAN_OBJECT_CATALOG.chapter_final_shoe_bl,
            HUMAN_OBJECT_CATALOG.chapter_final_shoe_br,
            HUMAN_OBJECT_CATALOG.chapter_final_titles,
            HUMAN_OBJECT_CATALOG.chapter_final_adidas,
            HUMAN_OBJECT_CATALOG.chapter_final_puma,
            HUMAN_OBJECT_CATALOG.chapter_final_sofa,
            HUMAN_OBJECT_CATALOG.chapter_final_robert,
            HUMAN_OBJECT_CATALOG.chapter_final_kanye,
            HUMAN_OBJECT_CATALOG.chapter_final_beckham
          ];
        }
        if (activeTplId === 'regaarder-full-documentary') {
          return [
            HUMAN_OBJECT_CATALOG.doc_origins_portrait,
            HUMAN_OBJECT_CATALOG.doc_pele_handshake,
            HUMAN_OBJECT_CATALOG.doc_final_shoe,
            HUMAN_OBJECT_CATALOG.doc_final_adidas,
            HUMAN_OBJECT_CATALOG.doc_final_puma
          ];
        }
        if (activeTplId === 'regaarder-native3d-surface-builder') {
          return [
            HUMAN_OBJECT_CATALOG.n3d_actor_primary,
            HUMAN_OBJECT_CATALOG.n3d_actor_secondary,
            HUMAN_OBJECT_CATALOG.n3d_prop_hat,
            HUMAN_OBJECT_CATALOG.n3d_prop_desk
          ];
        }
        const liveImpactRoot = document.querySelector('#tpl-modal-preview-stage .motion-template-effect');
        if (liveImpactRoot?.impactFrame?.length) {
          return liveImpactRoot.impactFrame.map((layer) => {
            const lid = layer.id || '';
            const isTxt = layer.kind === 'text' || /year|title|headline|caption|quote|label|text|subtitle|heading/i.test(lid);
            const isShape = layer.kind === 'shape' || /border|accent|bar|sweep|veil|flare|streak|frame|iris|eye-bar/i.test(lid);
            const cat = HUMAN_OBJECT_CATALOG[lid.toLowerCase()];
            return cat || {
              id: lid,
              name: humanizeLayerName(layer.name || layer.label || lid),
              variant: isTxt ? 'text' : (isShape ? 'shape' : 'media'),
              icon: isTxt ? LUCIDE_ICONS.type : (isShape ? LUCIDE_ICONS.layers : LUCIDE_ICONS.image)
            };
          });
        }
        return [
          HUMAN_OBJECT_CATALOG.text,
          HUMAN_OBJECT_CATALOG.fg,
          HUMAN_OBJECT_CATALOG.bg
        ];
      }
      return [
        HUMAN_OBJECT_CATALOG.card,
        HUMAN_OBJECT_CATALOG.printer_hero,
        HUMAN_OBJECT_CATALOG.cartridge,
        HUMAN_OBJECT_CATALOG.compatible,
        HUMAN_OBJECT_CATALOG.printer_acc,
        HUMAN_OBJECT_CATALOG.backdrop
      ];
    };

    const getStyleScopeRows = () => {
      const tplId = window.topCustomizerState?.currentTpl?.id;
      let data={};
      if(state.contextType==='blueprint') data=getBpParams()||{};
      else {
        if (!tplId || typeof window.tplGetContextualData !== 'function') return [];
        data=window.tplGetContextualData(tplId)||{};
      }
      const paths=Object.keys(data).filter(key=>key!=='motionEffect').map(key=>state.contextType==='blueprint'?`bp.${key}`:`root.${key}`);
      Object.keys(data.motionEffect||{}).forEach(key=>paths.push(`motionEffect.${key}`));
      const definitions = [
        {id:'text',label:'Text & typography',test:/title|subtitle|text|font|caption|stamp|ink|size|weight|line|heading|body/i},
        {id:'particles',label:'Particles & atmosphere',test:/particle|dust|ember|rain|fog|cloud|snow|spark|star|fire|light|ray|grain/i},
        {id:'background',label:'Background & environment',test:/backdrop|background|scene|environment|canvas|room|setting|outside/i},
        {id:'look',label:'Surface look & finish',test:/quickstyle|glow|opacity|blend|texture|blur|brightness|contrast|saturation|matte|shade|color|tint|border|radius|shadow/i},
        {id:'motion',label:'Motion & camera',test:/motion|speed|duration|direction|rotation|camera|zoom|pan|tilt|angle|scale|position|^x$|^y$|view|curl|fold|float|feed/i},
        {id:'foreground',label:'Foreground & document',test:/foreground|paper|document|subject|cutout|receipt|signature|sheet|stock|image/i},
        {id:'other',label:'Other editable properties',test:/.*/}
      ];
      const assigned = new Set();
      return definitions.map(def => {
        const keys = paths.filter(path => {
          const key = path.split('.').pop();
          if (assigned.has(path) || !def.test.test(key)) return false;
          assigned.add(path); return true;
        });
        return {...def,keys};
      }).filter(scope => scope.keys.length);
    };

    const copySelectedStyle = () => {
      const tplId = window.topCustomizerState?.currentTpl?.id;
      if(state.contextType!=='blueprint' && (!tplId || typeof window.tplGetContextualData !== 'function')) return false;
      const source=state.contextType==='blueprint'?(getBpParams()||{}):(window.tplGetContextualData(tplId)||{});
      const enabled = new Set([...toolbarEl.querySelectorAll('[data-ctx-style-scope]:checked')].map(input=>input.dataset.ctxStyleScope));
      const groups = {};
      getStyleScopeRows().filter(scope=>enabled.has(scope.id)).forEach(scope=>{
        groups[scope.id] = {};
        scope.keys.forEach(path=>{
          const [,key] = path.split('.');
          const value=path.startsWith('motionEffect.') ? source.motionEffect?.[key] : source[key];
          if (value !== undefined) groups[scope.id][path]=structuredClone(value);
        });
      });
      state.copiedStyle = {tplId,contextType:state.contextType,groups};
      const panel=toolbarEl.querySelector('[data-ctx-style-scope-panel]');
      if (panel) panel.hidden=true;
      window.showTextTimingAlert?.('Selected layer styles copied.','success');
      return true;
    };

    const pasteSelectedStyle = () => {
      if (!state.copiedStyle?.groups) return false;
      if(state.copiedStyle.contextType==='blueprint' && state.contextType==='blueprint'){
        const target=getBpParams();let applied=0;
        Object.values(state.copiedStyle.groups).forEach(entries=>Object.entries(entries).forEach(([path,value])=>{
          if(!path.startsWith('bp.'))return;
          const key=path.slice(3);target[key]=structuredClone(value);applied++;
        }));
        if(applied){triggerBlueprintRender();return true;}
        return false;
      }
      const tplId=window.topCustomizerState?.currentTpl?.id;
      if (!tplId || typeof window.tplGetContextualData!=='function' || typeof window.tplSetContextualData!=='function') return false;
      const target=window.tplGetContextualData(tplId) || {};
      const rootPatch={}, motionPatch={}; let applied=0;
      Object.values(state.copiedStyle.groups).forEach(entries=>Object.entries(entries).forEach(([path,value])=>{
        const [,key]=path.split('.');
        if(path.startsWith('motionEffect.') && key in (target.motionEffect||{})){motionPatch[key]=structuredClone(value);applied++;}
        else if(path.startsWith('root.') && key in target){rootPatch[key]=structuredClone(value);applied++;}
      }));
      if (!applied) return false;
      const patch={...rootPatch};
      if(Object.keys(motionPatch).length) patch.motionEffect={...(target.motionEffect||{}),...motionPatch};
      window.tplSetContextualData(tplId,patch);
      if (tplId==='deal-term-sheet') window.tplRefreshDealTermSheet?.({...target,...patch});
      const stage=document.getElementById('tpl-modal-preview-stage');
      if(window.MotionTemplateEffects?.supports?.(tplId)) window.MotionTemplateEffects.step(stage,tplId,window.topCustomizerState?.currentTime||0);
      else window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);
      return true;
    };

    const closeAllPopovers = () => {
      state.openPopoverId = null;
      toolbarEl.querySelectorAll('.rg-ctx-popover.is-open').forEach((p) => p.classList.remove('is-open'));
      toolbarEl.querySelectorAll('.is-open').forEach((b) => b.classList.remove('is-open'));
    };

    const updatePosition = () => {
      if (!state.visible) {
        if (selectionFrameEl) selectionFrameEl.classList.remove('is-visible');
        return;
      }

      const stageEl = state.contextType === 'blueprint'
        ? document.getElementById('magnates-bp-stage')
        : document.getElementById('tpl-modal-preview-stage');

      const isElVisible = (el) => {
        if (!el || !el.isConnected) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        const s = window.getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return false;
        const parentModal = el.closest('.modal, [id^="modal-"]');
        if (parentModal) {
          const ms = window.getComputedStyle(parentModal);
          if (ms.display === 'none' || ms.visibility === 'hidden' || ms.opacity === '0') return false;
        }
        return true;
      };

      if (!isElVisible(stageEl)) {
        hide();
        return;
      }

      const targetEl = getTargetDomElement();
      if (!targetEl || !isElVisible(targetEl)) {
        hide();
        return;
      }

      const blockingDialog = document.querySelector('#rg-sb-transition-dialog[open], #cbar-filter-modal[style*="display: block"]');
      if (blockingDialog) {
        if (selectionFrameEl) selectionFrameEl.classList.remove('is-visible');
        toolbarEl.classList.remove('is-visible');
        return;
      }
      let targetRect = targetEl.getBoundingClientRect();
      if (targetRect.width <= 0 || targetRect.height <= 0) {
        hide();
        return;
      }
      if (targetEl.tagName === 'IMG') {
        const srcUrl = targetEl.currentSrc || targetEl.getAttribute('src') || '';
        if (srcUrl.includes('parallax_hiker_cutout') || srcUrl.includes('clean_traveler_cutout')) {
          const insetX = targetRect.width * 0.24;
          targetRect = {
            left: targetRect.left + insetX,
            right: targetRect.right - insetX,
            top: targetRect.top + targetRect.height * 0.03,
            bottom: targetRect.bottom,
            width: Math.max(24, targetRect.width - insetX * 2),
            height: Math.max(24, targetRect.height * 0.97)
          };
        } else {
          targetRect = window.RgSelectionGeometry?.boundsFor(targetEl, targetRect) || targetRect;
        }
      }

      let stageRect = stageEl ? stageEl.getBoundingClientRect() : {
        left: 72,
        top: 108,
        right: window.innerWidth - 360,
        bottom: window.innerHeight - 80
      };
      const openDrawer = ['#modal-tpl-sidebar-drawer', '#magnates-bp-tpl-drawer', '#rm-tpl-drawer']
        .map(s => document.querySelector(s))
        .find(d => d && getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().width > 20);
      if (openDrawer) {
        const dr = openDrawer.getBoundingClientRect();
        if (dr.right > stageRect.left && dr.left < stageRect.right) {
          stageRect = {
            left: Math.max(stageRect.left, dr.right + 4),
            top: stageRect.top,
            right: stageRect.right,
            bottom: stageRect.bottom,
            width: Math.max(0, stageRect.right - Math.max(stageRect.left, dr.right + 4)),
            height: stageRect.height
          };
        }
      }
      if (openDrawer) {
        if (selectionFrameEl) selectionFrameEl.classList.remove('is-visible');
        toolbarEl.classList.remove('is-visible');
        return;
      }
      toolbarEl.classList.add('is-visible');

      // Position the glowing selection frame around the selected object (unless it is the full stage backdrop)
      const isStageBackdrop = targetEl === stageEl || state.objectKey === 'backdrop' || state.objectKey === 'bg';
      if (selectionFrameEl) {
        const clampedLeft = Math.max(stageRect.left, targetRect.left);
        const clampedTop = Math.max(stageRect.top, targetRect.top);
        const clampedRight = Math.min(stageRect.right, targetRect.right);
        const clampedBottom = Math.min(stageRect.bottom, targetRect.bottom);
        const clampedW = Math.max(0, clampedRight - clampedLeft);
        const clampedH = Math.max(0, clampedBottom - clampedTop);
        const isOversized = clampedW >= stageRect.width * 0.96 && clampedH >= stageRect.height * 0.96;
        const stageTfBox = document.getElementById('stage-universal-transform-box');
        const hasStageTfBox = !!(state.contextType === 'template' && stageTfBox && stageTfBox.style.display !== 'none');
        if (!hasStageTfBox && !isStageBackdrop && !isOversized && clampedW > 12 && clampedH > 12) {
          selectionFrameEl.style.left = `${Math.round(clampedLeft)}px`;
          selectionFrameEl.style.top = `${Math.round(clampedTop)}px`;
          selectionFrameEl.style.width = `${Math.round(clampedW)}px`;
          selectionFrameEl.style.height = `${Math.round(clampedH)}px`;
          selectionFrameEl.classList.toggle('is-lasso', state.selectionStyle === 'lasso');
          const stageBgCol = stageEl ? window.getComputedStyle(stageEl).backgroundColor : '';
          const rgbMatch = stageBgCol.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          const lum = rgbMatch ? (0.2126 * Number(rgbMatch[1]) + 0.7152 * Number(rgbMatch[2]) + 0.0722 * Number(rgbMatch[3])) / 255 : 0;
          selectionFrameEl.classList.toggle('is-light-bg', document.body.classList.contains('rm-theme-light') || lum > 0.56);
          selectionFrameEl.classList.add('is-visible');
        } else {
          selectionFrameEl.classList.remove('is-visible');
        }
      }

      const tbRect = toolbarEl.getBoundingClientRect();
      const tbWidth = tbRect.width || 520;
      const tbHeight = tbRect.height || 44;
      const margin = 14;
      const positionRect=state.anchorRect || targetRect;

      // Anchor the floating pill toolbar stably centered relative to the stage (never jumps with selection box drags!)
      const stageCenterX = stageRect.left + (stageRect.width / 2);
      let left = stageCenterX - (tbWidth / 2);
      const isFullBleedTarget = state.objectKey === 'sp-dim' || (targetRect.height >= stageRect.height * 0.65 && targetRect.width >= stageRect.width * 0.65);
      let top = (stageRect.top - tbHeight - 10) >= 64
        ? (stageRect.top - tbHeight - 10)
        : Math.max(106, stageRect.top + 8);
      let isFlippedBelow = false;

      // Apply user drag offset, then clamp horizontally within stage/viewport bounds
      left += state.dragOffsetX || 0;
      top += state.dragOffsetY || 0;

      // Collision awareness against left rail and right inspector sidebar (full-viewport when in fullscreen!)
      const isFullscreen = !!document.fullscreenElement;
      const previewCol = isFullscreen ? null : document.getElementById('tpl-modal-preview-column');
      const colRect = previewCol?.getBoundingClientRect();
      const minLeft = isFullscreen ? 12 : Math.max(76, colRect ? colRect.left + 12 : stageRect.left + 8);
      const maxRight = isFullscreen ? (window.innerWidth - 12) : Math.min(window.innerWidth - 356, colRect ? colRect.right - 12 : stageRect.right - 8);
      const maxAvailW = Math.max(240, maxRight - minLeft);
      toolbarEl.style.maxWidth = `${Math.floor(maxAvailW)}px`;
      const effectiveW = Math.min(tbWidth, maxAvailW);
      if (left + effectiveW > maxRight) {
        left = Math.max(minLeft, maxRight - effectiveW);
      }
      if (left < minLeft) {
        left = minLeft;
      }
      if (isFullscreen) {
        top = Math.max(12, Math.min(window.innerHeight - tbHeight - 12, top));
      }

      toolbarEl.style.left = `${Math.round(left)}px`;
      toolbarEl.style.top = `${Math.round(top)}px`;

      // Update pointer beak position so it points directly at the selected object's horizontal center
      const beakEl = toolbarEl.querySelector('.rg-ctx-pointer-beak');
      if (tbRect && state.visible) {
        const toggleBtn = document.getElementById('btn-toggle-3d-interactive-mode');
        const toggleLbl = document.getElementById('label-3d-mode');
        if (toggleBtn && toggleLbl && toggleBtn.getAttribute('aria-pressed') !== 'true') {
          toggleBtn.setAttribute('aria-pressed', 'true');
          toggleBtn.classList.add('active');
          toggleLbl.textContent = 'Disable editing';
        }
      }
      if (beakEl) {
        const isDetached = Math.abs(state.dragOffsetX || 0) > 6 || Math.abs(state.dragOffsetY || 0) > 6;
        beakEl.style.display = isDetached ? 'none' : '';
        const beakLeft = Math.max(24, Math.min(tbWidth - 24, stageCenterX - left));
        beakEl.style.left = `${Math.round(beakLeft)}px`;
        beakEl.classList.toggle('is-top', isFlippedBelow);
      }

      // Flip popovers upward if toolbar is near bottom of viewport
      const flipUp = (top + tbHeight + 230) > window.innerHeight;
      toolbarEl.querySelectorAll('.rg-ctx-popover').forEach((pop) => {
        pop.classList.toggle('is-flipped-up', flipUp);
      });
    };

    const applyColorToSelectedObject = (hex) => {
      state.colorHex = hex;
      const dot = toolbarEl.querySelector('[data-role="ctx-color-dot"]');
      if (dot) dot.style.background = hex;

      if (String(state.objectKey || '').startsWith('origins_') && typeof window.applyOriginsSlowRevealToolbarAction === 'function') {
        window.applyOriginsSlowRevealToolbarAction('color', state.objectKey, hex);
        return;
      }
      if (String(state.objectKey || '').startsWith('chapter_') && typeof window.applyRegaarderChapterToolbarAction === 'function') {
        window.applyRegaarderChapterToolbarAction('color', state.objectKey, hex);
        return;
      }
      if (String(state.objectKey || '').startsWith('n3d_') && typeof window.applyRegaarderNative3DToolbarAction === 'function') {
        window.applyRegaarderNative3DToolbarAction('color', state.objectKey, hex);
        return;
      }
      if ((state.contextType === 'blank' || String(state.objectKey || '').startsWith('blank_')) && typeof window.applyRegaarderBlankToolbarAction === 'function') {
        window.applyRegaarderBlankToolbarAction('color', state.objectKey, hex);
        return;
      }
      if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
        window.applyCorporateWallToolbarAction('color', state.objectKey, hex);
        return;
      }
      if (String(state.objectKey || '').startsWith('ac3d_') && typeof window.applyAureateChronicleToolbarAction === 'function') {
        window.applyAureateChronicleToolbarAction('color', state.objectKey, hex);
        return;
      }
      if (String(state.objectKey || '').startsWith('rs_') && typeof window.applyRegionSpotlightToolbarAction === 'function') {
        window.applyRegionSpotlightToolbarAction('color', state.objectKey, hex);
        return;
      }

      if (state.contextType === 'blueprint') {
        if (typeof window.applyMagnatesBPLayerGlow === 'function') {
          window.applyMagnatesBPLayerGlow(hex);
        }
        writeDomVal('magnates-bp-printer-glow-color', hex);
        triggerBlueprintRender();
      } else {
        const target = getTargetDomElement();
        if (target) {
          const activeTplId = window.topCustomizerState?.currentTpl?.id;
          if (state.objectKey === 'sp-subtitle') {
            if (activeTplId === 'anim-dark-spotlight' || activeTplId === 'spotlight-lens-sweep') {
              window.tplSetContextualData?.(activeTplId, { subColor: hex });
            }
            const subEl = document.getElementById('sp-subtitle-span');
            if (subEl) subEl.style.color = hex;
          } else if (state.objectKey === 'gf-frame') {
            if (activeTplId === 'gold-frame-spin') {
              window.tplSetContextualData?.(activeTplId, { frameColor: hex });
            }
            const frameEl = document.getElementById('customizer-live-frame');
            if (frameEl) frameEl.style.borderColor = hex;
          } else if (state.objectKey === 'sp-dim') {
            if (activeTplId === 'anim-dark-spotlight' || activeTplId === 'spotlight-lens-sweep') {
              window.tplSetContextualData?.(activeTplId, { dimColor: hex });
            }
          } else if (state.objectKey === 'sp-spotlight') {
            if (activeTplId === 'anim-dark-spotlight' || activeTplId === 'spotlight-lens-sweep') {
              window.tplSetContextualData?.(activeTplId, { spotRingColor: hex });
            }
            const ringEl = document.getElementById('customizer-live-spotlight');
            if (ringEl) ringEl.style.borderColor = hex;
          } else if (state.objectKey === 'text') {
            if (activeTplId === 'anim-dark-spotlight' || activeTplId === 'spotlight-lens-sweep') {
              window.tplSetContextualData?.(activeTplId, { titleColor: hex });
            }
            const txtEl = document.getElementById('tpl-modal-preview-text');
            if (txtEl) {
              const h2 = txtEl.querySelector('#sp-title-h2, h2');
              if (h2) h2.style.color = hex;
              else txtEl.style.color = hex;
            }
          } else {
            target.style.filter = `drop-shadow(0 0 18px ${hex})`;
          }
        }
      }
    };

    const applyOpacityToSelectedObject = (val) => {
      state.opacity = val;
      if (String(state.objectKey || '').startsWith('origins_') && typeof window.applyOriginsSlowRevealToolbarAction === 'function') {
        window.applyOriginsSlowRevealToolbarAction('opacity', state.objectKey, val);
        return;
      }
      if (String(state.objectKey || '').startsWith('chapter_') && typeof window.applyRegaarderChapterToolbarAction === 'function') {
        window.applyRegaarderChapterToolbarAction('opacity', state.objectKey, val);
        return;
      }
      if (String(state.objectKey || '').startsWith('n3d_') && typeof window.applyRegaarderNative3DToolbarAction === 'function') {
        window.applyRegaarderNative3DToolbarAction('opacity', state.objectKey, val);
        return;
      }
      if ((state.contextType === 'blank' || String(state.objectKey || '').startsWith('blank_')) && typeof window.applyRegaarderBlankToolbarAction === 'function') {
        window.applyRegaarderBlankToolbarAction('opacity', state.objectKey, val);
        return;
      }
      if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
        window.applyCorporateWallToolbarAction('opacity', state.objectKey, val);
        return;
      }
      if (state.objectKey === 'gf-frame') {
        const activeTplId = window.topCustomizerState?.currentTpl?.id;
        const op = Math.max(0.1, Math.min(1, val / 100));
        if (activeTplId === 'gold-frame-spin') {
          window.tplSetContextualData?.(activeTplId, { frameOpacity: op });
        }
        const frameEl = document.getElementById('customizer-live-frame');
        if (frameEl) frameEl.style.opacity = String(op);
        return;
      }
      if (state.objectKey === 'sp-dim') {
        const activeTplId = window.topCustomizerState?.currentTpl?.id;
        if (activeTplId === 'anim-dark-spotlight' || activeTplId === 'spotlight-lens-sweep') {
          window.tplSetContextualData?.(activeTplId, { dimOpacity: Math.max(0.05, Math.min(0.98, val / 100)) });
        }
        return;
      }
      const domEl = (() => {
        const meta = HUMAN_OBJECT_CATALOG[state.objectKey];
        if (meta && meta.domSelector) return document.querySelector(meta.domSelector);
        return getTargetDomElement();
      })();
      if (domEl) {
        domEl.style.opacity = String(val / 100);
      }
    };

    const executeCommand = (cmd) => {
      const meta = HUMAN_OBJECT_CATALOG[state.objectKey] || HUMAN_OBJECT_CATALOG.card;
      const domEl = (state.anchorElement && state.anchorElement.isConnected)
        ? state.anchorElement
        : (meta.domSelector ? document.querySelector(meta.domSelector) : null);

      if (cmd === 'create-cutout') {
        closeAllPopovers();
        const cutoutTool = window.RegaarderCutoutStudio;
        if (cutoutTool && typeof cutoutTool.openForSelection === 'function') {
          cutoutTool.openForSelection({
            contextType: state.contextType,
            objectKey: state.objectKey,
            objectName: state.objectName,
            variant: state.variant,
            anchorElement: state.anchorElement || domEl
          });
        } else if (typeof window.openCutoutTraceEditor === 'function') {
          window.openCutoutTraceEditor();
        }
        return;
      }

      if (cmd === 'select' || cmd === 'move') {
        if(String(state.objectKey||'').startsWith('n3d_')) window.applyRegaarderNative3DToolbarAction?.(cmd,state.objectKey);
        state.activeTool = cmd;
        state.confirmMode = null;
        renderToolbar();
        return;
      }

      if (cmd === 'rotate') {
        state.activeTool = 'rotate';
        if (String(state.objectKey || '').startsWith('origins_') && typeof window.applyOriginsSlowRevealToolbarAction === 'function') {
          window.applyOriginsSlowRevealToolbarAction('rotate', state.objectKey);
          renderToolbar();
          return;
        }
        if (String(state.objectKey || '').startsWith('chapter_') && typeof window.applyRegaarderChapterToolbarAction === 'function') {
          window.applyRegaarderChapterToolbarAction('rotate', state.objectKey);
          renderToolbar();
          return;
        }
        if (String(state.objectKey || '').startsWith('n3d_') && typeof window.applyRegaarderNative3DToolbarAction === 'function') {
          window.applyRegaarderNative3DToolbarAction('rotate', state.objectKey);
          renderToolbar();
          return;
        }
        if ((state.contextType === 'blank' || String(state.objectKey || '').startsWith('blank_')) && typeof window.applyRegaarderBlankToolbarAction === 'function') {
          window.applyRegaarderBlankToolbarAction('rotate', state.objectKey);
          renderToolbar();
          return;
        }
        if (domEl) {
          const curRot = parseFloat(domEl.dataset.rgRotation || '0');
          const nextRot = (curRot + 15) % 360;
          domEl.dataset.rgRotation = String(nextRot);
          domEl.style.transform = `${(domEl.style.transform || '').replace(/rotate\([^)]*\)/g, '').trim()} rotate(${nextRot}deg)`.trim();
        }
        renderToolbar();
        return;
      }

      if (cmd === 'crop') {
        state.activeTool = 'crop';
        state.confirmMode = 'crop';
        if (domEl) {
          domEl.dataset.rgPreCropClip = domEl.style.clipPath || '';
          domEl.style.clipPath = 'inset(6% 6% 6% 6% round 10px)';
        }
        renderToolbar();
        return;
      }

      if (cmd === 'confirm-done') {
        state.confirmMode = null;
        state.activeTool = 'select';
        renderToolbar();
        return;
      }

      if (cmd === 'confirm-cancel') {
        if (state.confirmMode === 'crop' && domEl) {
          domEl.style.clipPath = domEl.dataset.rgPreCropClip || '';
        }
        state.confirmMode = null;
        state.activeTool = 'select';
        renderToolbar();
        return;
      }

      if (cmd === 'replace') {
        if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
          window.applyCorporateWallToolbarAction('replace', state.objectKey);
          return;
        }
        if (state.contextType === 'blueprint') {
          const fileInput = (meta.fileInputId && document.getElementById(meta.fileInputId)) ||
            document.getElementById('magnates-bp-float-replace-input');
          if (fileInput) fileInput.click();
        } else {
          const tplFile = (meta.fileInputId && document.getElementById(meta.fileInputId)) ||
            document.getElementById('tpl-modal-fg-upload') ||
            document.getElementById('tpl-modal-bg-upload');
          if (tplFile) tplFile.click();
        }
        return;
      }

      if (cmd === 'duplicate') {
        if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
          window.applyCorporateWallToolbarAction('duplicate', state.objectKey);
          return;
        }
        if ((state.contextType === 'blank' || String(state.objectKey || '').startsWith('blank_')) && typeof window.applyRegaarderBlankToolbarAction === 'function') {
          window.applyRegaarderBlankToolbarAction('duplicate', state.objectKey);
          return;
        }
        if (state.contextType === 'blueprint' && typeof window.addMagnatesBPCustomShape === 'function') {
          window.addMagnatesBPCustomShape('rounded');
        } else if (domEl && domEl.parentElement) {
          const canvas=domEl.matches?.('canvas')?domEl:domEl.querySelector?.('canvas');
          if(canvas){
            let url=''; try{url=canvas.toDataURL('image/png');}catch(_){}
            if(url.length>1000){
              const clone=document.createElement('img'); clone.src=url; clone.alt=state.objectName+' copy';
              clone.dataset.rgStageDuplicate='true';
              const host=canvas.parentElement || domEl.parentElement;
              if(getComputedStyle(host).position==='static') host.style.position='relative';
              clone.style.cssText=`position:absolute;z-index:2147483000;left:${host.clientWidth*.52}px;top:${host.clientHeight*.18}px;width:46%;height:64%;object-fit:contain;cursor:grab;filter:drop-shadow(0 10px 18px rgba(0,0,0,.38));touch-action:none`;
              host.appendChild(clone);
              let drag=null;
              clone.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,left:parseFloat(clone.style.left)||0,top:parseFloat(clone.style.top)||0};clone.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation();});
              clone.addEventListener('pointermove',e=>{if(!drag||!e.buttons)return;clone.style.transform='none';clone.style.left=`${drag.left+e.clientX-drag.x}px`;clone.style.top=`${drag.top+e.clientY-drag.y}px`;});
              clone.addEventListener('pointerup',()=>{drag=null;});
              clone.addEventListener('click',e=>{e.stopPropagation();showForObject({contextType:'template',objectKey:'image',label:state.objectName+' Copy',variant:'media',anchorElement:clone});});
            }
          } else {
            const clone = domEl.cloneNode(true);
            clone.removeAttribute('id');
            clone.style.transform = `${domEl.style.transform || ''} translate(18px, 18px)`;
            clone.dataset.rgStageDuplicate='true';
            domEl.parentElement.appendChild(clone);
            clone.addEventListener('click',e=>{e.stopPropagation();showForObject({contextType:'template',objectKey:state.objectKey,label:state.objectName+' Copy',variant:state.variant,anchorElement:clone});});
          }
        }
        return;
      }

      if (cmd === 'align') {
        if (state.contextType === 'blueprint') {
          const resetBtn = document.getElementById('btn-magnates-bp-printer-reset-pos');
          if (resetBtn) resetBtn.click();
          triggerBlueprintRender();
        } else if (domEl) {
          domEl.style.left = '50%';
          domEl.style.top = '50%';
        }
        return;
      }

      if (cmd === 'bring-forward' || cmd === 'arrange') {
        if (domEl) {
          const zEl = domEl.closest('.layer-front, .layer-mid, .layer-back, .px-extra-layer, .tlc-layer-node') || domEl;
          const curZ = parseInt(window.getComputedStyle(zEl).zIndex || '5', 10) || 5;
          zEl.style.zIndex = String(curZ + 3);
        }
        closeAllPopovers();
        return;
      }

      if (cmd === 'send-backward') {
        if (domEl) {
          const zEl = domEl.closest('.layer-front, .layer-mid, .layer-back, .px-extra-layer, .tlc-layer-node') || domEl;
          const curZ = parseInt(window.getComputedStyle(zEl).zIndex || '5', 10) || 5;
          zEl.style.zIndex = String(Math.max(0, curZ - 3));
        }
        closeAllPopovers();
        return;
      }

      if (cmd === 'lock-toggle') {
        state.locked = !state.locked;
        if (domEl) {
          domEl.style.pointerEvents = state.locked ? 'none' : 'auto';
        }
        closeAllPopovers();
        renderToolbar();
        return;
      }

      if (cmd === 'hide-toggle') {
        if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
          window.applyCorporateWallToolbarAction('hide-toggle', state.objectKey);
          closeAllPopovers();
          hide();
          return;
        }
        const currentlyHidden = domEl ? (domEl.style.visibility === 'hidden' || domEl.dataset.rgHidden === '1') : state.hidden;
        state.hidden = !currentlyHidden;
        if (domEl) {
          if (state.hidden) domEl.dataset.rgOrigOpacity = domEl.style.opacity || '';
          domEl.style.visibility = state.hidden ? 'hidden' : 'visible';
          domEl.style.opacity = state.hidden ? '0' : (domEl.dataset.rgOrigOpacity || '');
          domEl.dataset.rgHidden = state.hidden ? '1' : '0';
          if (domEl.id === 'pz-birds-flock' || domEl.classList?.contains('px-birds-flock')) {
            const activeId = window.topCustomizerState?.currentTpl?.id;
            if (activeId && typeof window.tplSetContextualData === 'function') {
              window.tplSetContextualData(activeId, { sceneShowBirds: !state.hidden, birdsEnabled: !state.hidden });
            }
          }
        }
        closeAllPopovers();
        renderToolbar();
        return;
      }

      if (cmd === 'group-toggle') {
        state.variant = state.variant === 'multi' ? (meta.variant || 'media') : 'multi';
        state.objectName = state.variant === 'multi' ? 'Grouped Objects' : meta.name;
        closeAllPopovers();
        renderToolbar();
        return;
      }

      if (cmd === 'copy-style') {
        if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
          window.applyCorporateWallToolbarAction('copy-style', state.objectKey);
          closeAllPopovers();
          return;
        }
        const panel=toolbarEl.querySelector('[data-ctx-style-scope-panel]');
        if (panel) panel.hidden=false;
        return;
      }

      if (cmd === 'paste-style') {
        if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
          window.applyCorporateWallToolbarAction('paste-style', state.objectKey);
          closeAllPopovers();
          return;
        }
        if (pasteSelectedStyle()) {
          closeAllPopovers();
          return;
        }
        if (state.copiedStyle && !state.copiedStyle.groups) {
          applyColorToSelectedObject(state.copiedStyle.colorHex);
          applyOpacityToSelectedObject(state.copiedStyle.opacity);
        }
        closeAllPopovers();
        return;
      }

      if (cmd === 'delete') {
        if (String(state.objectKey || '').startsWith('cw_') && typeof window.applyCorporateWallToolbarAction === 'function') {
          window.applyCorporateWallToolbarAction('delete', state.objectKey);
          closeAllPopovers();
          hide();
          return;
        }
        if ((state.contextType === 'blank' || String(state.objectKey || '').startsWith('blank_')) && typeof window.applyRegaarderBlankToolbarAction === 'function') {
          window.applyRegaarderBlankToolbarAction('delete', state.objectKey);
          hide();
          return;
        }
        if (state.objectKey === 'card') {
          const remBtn = document.querySelector('[data-action="remove-card-image"]');
          if (remBtn) remBtn.click();
        } else if (domEl) {
          domEl.style.visibility = 'hidden';
        }
        closeAllPopovers();
        hide();
      }
    };

    const renderToolbar = () => {
      const isNative3D=String(state.objectKey||'').startsWith('n3d_');
      const schema = isNative3D ? {...TOOLBAR_VARIANT_SCHEMAS.object3d,primaryTools:['select','move','rotate'],quickProps:['color','style']} : (TOOLBAR_VARIANT_SCHEMAS[state.variant] || TOOLBAR_VARIANT_SCHEMAS.media);
      const meta = HUMAN_OBJECT_CATALOG[state.objectKey] || HUMAN_OBJECT_CATALOG.card;
      const availableObjects = getAvailableSceneObjects();
      const activeQuickStyle = (getBpParams && getBpParams().printerCardQuickStyle) || 'clean';
      const activeTplId=window.topCustomizerState?.currentTpl?.id || '';
      const isTextObject=state.variant==='text' || /text|title|caption|document|paper/i.test(state.objectName) || ['deal-term-sheet','receipt','typewriter','imessage'].includes(activeTplId);
      const fontOptions=activeTplId==='deal-term-sheet' ? ['Original','Serif','Sans','Mono']
        : activeTplId==='receipt' ? ['Courier New','Arial','Georgia']
          : activeTplId==='typewriter' ? ['Courier New','Georgia','IBM Plex Mono','Arial']
            : activeTplId==='imessage' ? ['Arial','Helvetica','Courier New','Georgia']
            : ['Inter','Arial','Georgia','IBM Plex Mono'];
      const currentFont=activeTplId==='deal-term-sheet' ? (window.tplGetContextualData?.(activeTplId)?.documentFont || 'Original')
        : ['receipt','typewriter','imessage'].includes(activeTplId) ? (window.tplGetContextualData?.(activeTplId)?.motionEffect?.font || fontOptions[0])
          : (getTargetDomElement()?.style?.fontFamily || fontOptions[0]);

      const toolButtonMap = {
        select: { id: 'select', label: 'Select (V)', icon: LUCIDE_ICONS.cursorSelect },
        move: { id: 'move', label: state.previewCommands ? 'Drag' : 'Move', icon: LUCIDE_ICONS.move },
        rotate: { id: 'rotate', label: 'Rotate 15°', icon: LUCIDE_ICONS.rotate },
        crop: { id: 'crop', label: 'Crop', icon: LUCIDE_ICONS.crop },
        duplicate: { id: 'duplicate', label: 'Duplicate (⌘D)', icon: LUCIDE_ICONS.duplicate },
        align: { id: 'align', label: 'Align Center', icon: LUCIDE_ICONS.alignCenter },
        arrange: { id: 'arrange', label: 'Arrange Depth', icon: LUCIDE_ICONS.arrangeLayers },
        'zoom-tool': {id:'zoom-tool',label:'Zoom',icon:'<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5M10.8 7.5v6.6M7.5 10.8h6.6"/></svg>'},
        'reset-view': {id:'reset-view',label:'Reset framing',icon:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 2.7-6.4L3 8"/><path d="M3 3v5h5"/></svg>'},
        undo: {id:'undo',label:'Undo (Ctrl+Z)',icon:'<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 7 7v3"/></svg>'},
        redo: {id:'redo',label:'Redo (Ctrl+Y)',icon:'<svg viewBox="0 0 24 24"><path d="m15 14 5-5-5-5"/><path d="M20 9h-9a7 7 0 0 0-7 7v3"/></svg>'},
        hand: {id:state.previewOrbit?'orbit':'move',label:state.previewOrbit?'Hand · Orbit camera':'Hand · Drag to move',icon:'<svg viewBox="0 0 24 24"><path d="M8 12V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v4-2a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.7-2.9L3 15a2 2 0 0 1 3-2.6L8 14"/></svg>'}
      };

      const alignGridHtml = `
        <div class="rg-ctx-popover" data-ctx-popover="align" style="min-width:168px;">
          <div class="rg-ctx-popover-header">Align in Frame</div>
          <div class="rg-ctx-align-grid">
            ${[
              ['top-left', 'Top Left', '↖'],
              ['top-center', 'Top Center', '↑'],
              ['top-right', 'Top Right', '↗'],
              ['middle-left', 'Middle Left', '←'],
              ['center', 'Center', '•'],
              ['middle-right', 'Middle Right', '→'],
              ['bottom-left', 'Bottom Left', '↙'],
              ['bottom-center', 'Bottom Center', '↓'],
              ['bottom-right', 'Bottom Right', '↘']
            ].map(([pos, label, glyph]) => `<button type="button" class="rg-ctx-align-btn" data-ctx-align-preset="${pos}" title="${label}" aria-label="Align ${label}">${glyph}</button>`).join('')}
          </div>
        </div>
      `;

      const primaryButtonsHtml = (state.previewCommands ? [...(state.previewOrbit ? ['hand','move'] : ['hand']), 'zoom-tool','reset-view','undo','redo','duplicate'] : schema.primaryTools).map((toolKey) => {
        const def = toolButtonMap[toolKey];
        if (!def) return '';
        if (toolKey === 'align' && !state.previewCommands) {
          return `
            <div class="rg-ctx-identity-wrap">
              <button type="button" class="rg-ctx-tool-btn" data-ctx-popover-trigger="align" title="Align in Frame" aria-label="Align in Frame">
                ${def.icon}
              </button>
              ${alignGridHtml}
            </div>
          `;
        }
        const isActive = state.previewCommands ? state.previewTool?.() === def.id : state.activeTool === def.id;
        return `
          <button type="button" class="rg-ctx-tool-btn ${isActive ? 'is-active' : ''}" data-ctx-cmd="${def.id}" title="${def.label}" aria-label="${def.label}">
            ${def.icon}
          </button>
        `;
      }).join('');

      const quickPropsHtml = `
        ${schema.quickProps.includes('replace') ? `
          <button type="button" class="rg-ctx-prop-btn" data-ctx-cmd="replace" title="Replace Media">
            ${LUCIDE_ICONS.imageIcon}
            <span>Replace</span>
          </button>
        ` : ''}
        <button type="button" class="rg-ctx-prop-btn" data-ctx-toggle-box-style title="Switch Selection Style: ${state.selectionStyle === 'lasso' ? 'Contoured Lasso' : 'Classic Box'}">
          <span style="font-size: 11px; font-weight: 700; color: #E9D5FF;">${state.selectionStyle === 'lasso' ? '⚬ Lasso' : '⬚ Box'}</span>
        </button>
        <div class="rg-ctx-identity-wrap">
          <button type="button" class="rg-ctx-prop-btn" data-ctx-popover-trigger="color" title="${isNative3D ? 'Surface Color' : 'Object Accent & Glow Color'}">
            <span class="rg-ctx-color-dot" data-role="ctx-color-dot" style="background:${state.colorHex};"></span>
            <span>Color</span>
          </button>
          <div class="rg-ctx-popover rg-ctx-color-popover" data-ctx-popover="color">
            <div class="rg-ctx-popover-header">${isNative3D ? 'Surface Color' : 'Object Accent & Glow'}</div>
            <div class="rg-ctx-swatch-grid">
              ${['#9B6BFF', '#823CF0', '#38bdf8', '#f97316', '#22c55e', '#ffffff'].map((hex) => `
                <button type="button" class="rg-ctx-swatch-btn ${state.colorHex.toLowerCase() === hex.toLowerCase() ? 'is-active' : ''}" style="background:${hex};" data-ctx-swatch="${hex}" title="${hex}"></button>
              `).join('')}
            </div>
            <div class="rg-ctx-hsv-wrap" data-ctx-hsv-picker>
              <div class="rg-ctx-sv-box">
                <canvas class="rs-sv-canvas rg-ctx-sv-canvas" width="204" height="120"></canvas>
                <div class="rs-sv-cursor rg-ctx-sv-cursor"></div>
              </div>
              <input class="rs-hue-slider rg-ctx-hue-slider" type="range" min="0" max="360" value="260" aria-label="Hue" />
              <div class="rg-ctx-hex-row">
                <span class="rs-pop-dot rg-ctx-hsv-dot" style="background:${state.colorHex};"></span>
                <input class="rs-pop-hex rg-ctx-hsv-hex" type="text" value="${String(state.colorHex || '#9B6BFF').toUpperCase()}" maxlength="7" aria-label="Hex color" />
                ${typeof window.EyeDropper === 'function' ? '<button type="button" class="rs-pop-eye rg-ctx-hsv-eye" title="Pick color from screen" aria-label="Pick color from screen">&#128395;</button>' : ''}
              </div>
            </div>
          </div>
        </div>
        <div class="rg-ctx-identity-wrap">
          <button type="button" class="rg-ctx-prop-btn" data-ctx-popover-trigger="style" title="Quick Style & Opacity">
            ${isTextObject ? '<span class="rg-ctx-aa-prefix">Aa</span>' : (LUCIDE_ICONS.lookTab || LUCIDE_ICONS.sliders)}
            <span>Style</span>
          </button>
          <div class="rg-ctx-popover is-right" data-ctx-popover="style">
            <div class="rg-ctx-popover-header">Quick Style Preset</div>
            ${(isNative3D ? [{id:'clean',label:'Smooth Surface'},{id:'matte',label:'Matte Surface'},{id:'metal',label:'Metallic Surface'}] : [
              { id: 'clean', label: 'Clean Surface' },
              { id: 'glass', label: 'Frosted Glass' },
              { id: 'glow', label: 'Purple Rim Glow' },
              { id: 'outline', label: 'Crisp Outline' }
            ]).map((st) => `
              <button type="button" class="rg-ctx-menu-item ${activeQuickStyle === st.id ? 'is-selected' : ''}" data-ctx-quick-style="${st.id}">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.effectsTab}
                  <span>${st.label}</span>
                </span>
                ${activeQuickStyle === st.id ? `<span class="rg-ctx-menu-kbd">✓</span>` : ''}
              </button>
            `).join('')}
            ${isTextObject ? `<div class="rg-ctx-menu-sep"></div><label class="rg-ctx-font-control"><span>Text font</span><select data-ctx-font-family aria-label="Text font">${fontOptions.map(font=>`<option value="${font}" ${font===currentFont?'selected':''}>${font}</option>`).join('')}</select></label>` : ''}
            <div class="rg-ctx-menu-sep"></div>
            <div class="rg-ctx-mini-slider-wrap">
              <div class="rg-ctx-mini-slider-head">
                <span>Layer Opacity</span>
                <span data-role="ctx-opacity-val">${state.opacity}%</span>
              </div>
              <input type="range" class="rg-range" min="10" max="100" step="5" value="${state.opacity}" data-role="ctx-opacity-slider">
            </div>
            <div class="rg-ctx-menu-sep"></div>
            <button type="button" class="rg-ctx-menu-item" data-ctx-focus-inspector="look">
              <span class="rg-ctx-menu-item-left">
                ${LUCIDE_ICONS.lookTab}
                <span>Open Look Inspector</span>
              </span>
              <span class="rg-ctx-menu-kbd">→</span>
            </button>
          </div>
        </div>
        ${window.RegaarderStudioPreviewFx ? (() => {
          const tplId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
          const fxSt = window.RegaarderStudioPreviewFx.getState(tplId);
          const hasFx = Boolean(fxSt.transition || fxSt.effect);
          return `<div class="rg-ctx-identity-wrap">
            <button type="button" class="rg-ctx-prop-btn ${hasFx ? 'is-active' : ''}" data-ctx-popover-trigger="fx" title="Studio Effects &amp; Transitions">
              ${LUCIDE_ICONS.effectsTab}
              <span>Effects</span>
            </button>
            <div class="rg-ctx-popover is-right rg-ctx-fx-popover" data-ctx-popover="fx">
              ${window.RegaarderStudioPreviewFx.buildToolbarPopoverHtml(tplId)}
            </div>
          </div>`;
        })() : ''}
      `;

      const confirmGroupHtml = state.confirmMode ? `
        <div class="rg-ctx-divider"></div>
        <div class="rg-ctx-confirm-group">
          <button type="button" class="rg-ctx-confirm-btn is-done" data-ctx-cmd="confirm-done">
            ${LUCIDE_ICONS.check}
            <span>Done</span>
          </button>
          <button type="button" class="rg-ctx-confirm-btn is-cancel" data-ctx-cmd="confirm-cancel">
            <span>Cancel</span>
          </button>
        </div>
      ` : '';

      toolbarEl.innerHTML = `
        <span class="rg-ctx-pointer-beak" aria-hidden="true"></span>

        <!-- 1. OBJECT IDENTITY -->
        <div class="rg-ctx-section rg-ctx-identity-wrap">
          <button type="button" class="rg-ctx-identity-btn" data-ctx-popover-trigger="identity" title="Switch Selected Object">
            <span class="rg-ctx-identity-icon">${meta.icon || LUCIDE_ICONS.layers}</span>
            <span class="rg-ctx-identity-label">${state.objectName}</span>
            <span class="rg-ctx-identity-caret">${LUCIDE_ICONS.chevronDown}</span>
          </button>
          <div class="rg-ctx-popover" data-ctx-popover="identity">
            <div class="rg-ctx-popover-header">Scene Objects (${availableObjects.length})</div>
            ${availableObjects.map((obj) => `
              <button type="button" class="rg-ctx-menu-item ${obj.id === state.objectKey ? 'is-selected' : ''}" data-ctx-switch-object="${obj.id}">
                <span class="rg-ctx-menu-item-left">
                  ${obj.icon}
                  <span>${obj.name}</span>
                </span>
                ${obj.id === state.objectKey ? `<span class="rg-ctx-menu-kbd">Active</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="rg-ctx-divider"></div>

        <!-- 2. PRIMARY TOOLS (Select, Move, Rotate, Crop, Duplicate) -->
        <div class="rg-ctx-section">
          ${primaryButtonsHtml}
        </div>

        ${state.contextType === 'template' ? `
          <div class="rg-ctx-section rg-caption-tools" aria-label="Animation tools">
            <button type="button" class="rg-ctx-prop-btn" data-caption-animation-open aria-label="Open Animations Library" title="Open Animations Library">
              ${LUCIDE_ICONS.effectsTab}
              <span>Animation</span>
              <span class="rg-ctx-identity-caret">${LUCIDE_ICONS.chevronDown}</span>
            </button>
          </div>
        ` : ''}

        <div class="rg-ctx-divider"></div>

        <!-- 3. QUICK PROPERTIES & OVERFLOW (Replace, Color, Style, Effects, More) -->
        <div class="rg-ctx-section">
          ${quickPropsHtml}
          <div class="rg-ctx-identity-wrap">
            <button type="button" class="rg-ctx-tool-btn" data-ctx-popover-trigger="more" title="More Actions" aria-label="More Actions">
              ${LUCIDE_ICONS.moreHorizontal}
            </button>
            <div class="rg-ctx-popover is-right" data-ctx-popover="more">
              <div class="rg-ctx-popover-header">Object</div>
              <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="lock-toggle">
                <span class="rg-ctx-menu-item-left">
                  ${state.locked ? LUCIDE_ICONS.unlock : LUCIDE_ICONS.lock}
                  <span>${state.locked ? 'Unlock object' : 'Lock object'}</span>
                </span>
                <span class="rg-ctx-menu-kbd">${/Mac|iPhone|iPad/i.test(navigator.platform || '') ? '⌘L' : 'Ctrl+L'}</span>
              </button>
              <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="hide-toggle">
                <span class="rg-ctx-menu-item-left">
                  ${state.hidden ? LUCIDE_ICONS.eye : LUCIDE_ICONS.eyeOff}
                  <span>${state.hidden ? 'Show object' : 'Hide object'}</span>
                </span>
                <span class="rg-ctx-menu-kbd">${/Mac|iPhone|iPad/i.test(navigator.platform || '') ? '⌘H' : 'Ctrl+H'}</span>
              </button>
              <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="group-toggle">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.layers}
                  <span>${state.variant === 'multi' ? 'Ungroup objects' : 'Group selection'}</span>
                </span>
                <span class="rg-ctx-menu-kbd">${/Mac|iPhone|iPad/i.test(navigator.platform || '') ? '⌘G' : 'Ctrl+G'}</span>
              </button>
              ${state.variant === 'media' ? `
                <div class="rg-ctx-menu-sep"></div>
                <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="create-cutout" title="Trace this image into a transparent subject layer">
                  <span class="rg-ctx-menu-item-left">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="m8 8 12 12M8 16 20 4M14.5 9.5 18 13"/></svg>
                    <span>Create cutout</span>
                  </span>
                  <span class="rg-ctx-menu-kbd">Trace</span>
                </button>
              ` : ''}
              <div class="rg-ctx-menu-sep"></div>
              <div class="rg-ctx-popover-header">Arrange</div>
              <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="bring-forward">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.arrangeLayers}
                  <span>Bring forward</span>
                </span>
                <span class="rg-ctx-menu-kbd">]</span>
              </button>
              <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="send-backward">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.arrangeLayers}
                  <span>Send backward</span>
                </span>
                <span class="rg-ctx-menu-kbd">[</span>
              </button>
              <div class="rg-ctx-menu-item" style="justify-content:space-between;cursor:default;">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.layers}
                  <span>Layer order</span>
                </span>
                <span style="display:inline-flex;align-items:center;gap:2px;background:#1C1B23;border:1px solid #2E2B3A;border-radius:8px;padding:2px;">
                  <button type="button" data-ctx-z-step="-1" style="width:22px;height:22px;border-radius:6px;border:none;background:transparent;color:#AEABB8;cursor:pointer;font-weight:600;line-height:1;">−</button>
                  <input type="number" data-ctx-z-input min="0" max="99" value="${(() => { const d = getTargetDomElement(); const zEl = d ? (d.closest('.layer-front, .layer-mid, .layer-back, .px-extra-layer, .tlc-layer-node') || d) : null; const z = zEl ? parseInt(window.getComputedStyle(zEl).zIndex, 10) : 5; return Number.isFinite(z) ? z : 5; })()}" style="width:30px;height:22px;border:none;background:transparent;color:#EDEBF2;text-align:center;font-size:11.5px;font-weight:600;" aria-label="Layer order" />
                  <button type="button" data-ctx-z-step="1" style="width:22px;height:22px;border-radius:6px;border:none;background:transparent;color:#AEABB8;cursor:pointer;font-weight:600;line-height:1;">+</button>
                </span>
              </div>
              <div class="rg-ctx-menu-sep"></div>
              <div class="rg-ctx-popover-header">Style</div>
              <button type="button" class="rg-ctx-menu-item" data-ctx-style-open>
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.duplicate}
                  <span>Copy style</span>
                </span>
                <span class="rg-ctx-menu-kbd">${/Mac|iPhone|iPad/i.test(navigator.platform || '') ? '⌥⌘C' : 'Ctrl+Shift+C'}</span>
              </button>
              <div class="rg-ctx-style-scope-panel" data-ctx-style-scope-panel hidden>
                <div class="rg-ctx-style-scope-title">Choose what to copy</div>
                ${getStyleScopeRows().map(scope => `<label class="rg-ctx-style-scope-row" title="${scope.keys.join(', ')}"><input type="checkbox" data-ctx-style-scope="${scope.id}" checked><span><b>${scope.label}</b><small>${scope.keys.slice(0,4).map(path=>path.split('.').pop().replace(/([a-z0-9])([A-Z])/g,'$1 $2')).join(' · ')}${scope.keys.length>4?' …':''}</small></span></label>`).join('') || '<div class="rg-ctx-style-scope-empty">No editable style layers found for this object.</div>'}
                <button type="button" class="rg-ctx-style-copy-confirm" data-ctx-copy-style-confirm ${getStyleScopeRows().length?'':'disabled'}>Copy selected styles</button>
              </div>
              <button type="button" class="rg-ctx-menu-item" data-ctx-cmd="paste-style">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.wand}
                  <span>Paste style</span>
                </span>
                <span class="rg-ctx-menu-kbd">${/Mac|iPhone|iPad/i.test(navigator.platform || '') ? '⌥⌘V' : 'Ctrl+Shift+V'}</span>
              </button>
              <div class="rg-ctx-menu-sep"></div>
              <button type="button" class="rg-ctx-menu-item" data-ctx-fx-trigger="true">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.sparkles || LUCIDE_ICONS.sliders || ''}
                  <span>Effects &amp; animations</span>
                </span>
                <span class="rg-ctx-menu-kbd">&#x25B8;</span>
              </button>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;">
                <span style="font-size:11px;color:#94a3b8;font-weight:600;">Transform</span>
                <div class="rm-ctx-dim-pill">
                  <button type="button" class="rm-ctx-dim-btn is-active" data-ctx-dim="2d">2D</button>
                  <button type="button" class="rm-ctx-dim-btn" data-ctx-dim="2.5d">2.5D</button>
                  <button type="button" class="rm-ctx-dim-btn" data-ctx-dim="3d">3D</button>
                </div>
              </div>
              <button type="button" class="rg-ctx-menu-item is-destructive" data-ctx-cmd="delete">
                <span class="rg-ctx-menu-item-left">
                  ${LUCIDE_ICONS.trash}
                  <span>Delete</span>
                </span>
                <span class="rg-ctx-menu-kbd">⌫</span>
              </button>
            </div>
          </div>
        </div>

        ${confirmGroupHtml}
      `;

      if(isNative3D){
        toolbarEl.querySelector('[data-ctx-popover-trigger="more"]')?.setAttribute('hidden','');
        toolbarEl.querySelector('[data-ctx-toggle-box-style]')?.setAttribute('hidden','');
      }
      // Bind popover toggles
      toolbarEl.querySelectorAll('[data-ctx-popover-trigger]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const popId = btn.getAttribute('data-ctx-popover-trigger');
          const popEl = toolbarEl.querySelector(`[data-ctx-popover="${popId}"]`);
          const wasOpen = popEl && popEl.classList.contains('is-open');
          closeAllPopovers();
          if (popEl && !wasOpen) {
            state.openPopoverId = popId;
            popEl.classList.add('is-open');
            btn.classList.add('is-open');
            updatePosition();
          }
        });
      });
      if (window.RegaarderStudioPreviewFx) {
        const fxTplId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
        window.RegaarderStudioPreviewFx.wireToolbarPopover(
          toolbarEl.querySelector('[data-ctx-popover="fx"]'),
          fxTplId,
          () => toolbarEl.querySelector('[data-ctx-popover-trigger="fx"]')
        );
      }

      // Bind object switcher items
      toolbarEl.querySelectorAll('[data-ctx-switch-object]').forEach((item) => {
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          const nextKey = item.getAttribute('data-ctx-switch-object');
          closeAllPopovers();
          if (state.contextType === 'blueprint' && typeof window.selectMagnatesBPLayer === 'function') {
            window.selectMagnatesBPLayer(nextKey);
          } else if (state.contextType === 'template' && typeof window.selectImpactLayerById === 'function' && window.selectImpactLayerById(nextKey)) {
            return;
          } else if (state.contextType === 'template' && typeof window.selectTplStageTarget === 'function') {
            window.selectTplStageTarget(nextKey);
          } else {
            showForObject({ contextType: state.contextType, objectKey: nextKey });
          }
        });
      });

      // Bind Selection Style toggle (Classic Box vs Contoured Lasso)
      toolbarEl.querySelectorAll('[data-ctx-toggle-box-style]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          state.selectionStyle = state.selectionStyle === 'lasso' ? 'box' : 'lasso';
          if (selectionFrameEl) {
            selectionFrameEl.classList.toggle('is-lasso', state.selectionStyle === 'lasso');
          }
          renderToolbar();
          updatePosition();
        });
      });

      // Bind command buttons
      toolbarEl.querySelectorAll('[data-ctx-cmd]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const cmd = btn.getAttribute('data-ctx-cmd');
          if (cmd && !state.previewCommands?.(cmd)) executeCommand(cmd);
        });
      });
      toolbarEl.querySelector('[data-ctx-style-open]')?.addEventListener('click',e=>{
        e.stopPropagation();
        const panel=toolbarEl.querySelector('[data-ctx-style-scope-panel]');
        if(panel) panel.hidden=!panel.hidden;
      });
      toolbarEl.querySelectorAll('[data-ctx-style-scope]').forEach(input=>input.addEventListener('click',e=>e.stopPropagation()));
      toolbarEl.querySelector('[data-ctx-copy-style-confirm]')?.addEventListener('click',e=>{
        e.stopPropagation();
        if(copySelectedStyle()) closeAllPopovers();
      });
      toolbarEl.querySelector('[data-ctx-font-family]')?.addEventListener('change',e=>{
        e.stopPropagation();
        const tplId=window.topCustomizerState?.currentTpl?.id || '';
        const font=e.target.value;
        if(tplId==='deal-term-sheet'){
          const data=window.tplGetContextualData?.(tplId)||{};
          window.tplSetContextualData?.(tplId,{documentFont:font});
          window.tplRefreshDealTermSheet?.({...data,documentFont:font});
        }else if(['receipt','typewriter','imessage'].includes(tplId)){
          const data=window.tplGetContextualData?.(tplId)||{};
          const motionEffect={...(data.motionEffect||{}),font};
          window.tplSetContextualData?.(tplId,{motionEffect});
          window.MotionTemplateEffects?.step(document.getElementById('tpl-modal-preview-stage'),tplId,window.topCustomizerState?.currentTime||0);
        }else{
          const target=getTargetDomElement();
          if(target) target.style.fontFamily=font;
        }
        closeAllPopovers();
      });

      const zInput = toolbarEl.querySelector('[data-ctx-z-input]');
      const applyZOrder = (nextVal) => {
        const val = Math.max(0, Math.min(99, parseInt(nextVal, 10) || 0));
        const d = getTargetDomElement();
        if (d) {
          const zEl = d.closest('.layer-front, .layer-mid, .layer-back, .px-extra-layer, .tlc-layer-node') || d;
          zEl.style.zIndex = String(val);
        }
        if (zInput) zInput.value = String(val);
      };
      if (zInput) {
        zInput.addEventListener('click', (e) => e.stopPropagation());
        zInput.addEventListener('change', (e) => applyZOrder(e.target.value));
      }
      toolbarEl.querySelectorAll('[data-ctx-z-step]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const delta = parseInt(btn.getAttribute('data-ctx-z-step'), 10) || 0;
          const cur = zInput ? (parseInt(zInput.value, 10) || 0) : 5;
          applyZOrder(cur + delta);
        });
      });

      toolbarEl.querySelector('[data-caption-animation-open]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllPopovers();
        const activeIdx = typeof window.activeStoryboardSceneIndex === 'number' ? window.activeStoryboardSceneIndex : 0;
        const isText = state.variant === 'text' || state.objectKey === 'text' || state.objectKey === 'sp-subtitle';
        const isMedia = state.variant === 'media';
        if (typeof window.modalOpenSceneTransitionPicker === 'function') {
          window.modalOpenSceneTransitionPicker(activeIdx, e.currentTarget);
          setTimeout(() => {
            const dlg = document.getElementById('rg-sb-transition-dialog');
            if (!dlg) return;
            dlg.querySelector('[data-library="templates"]')?.click();
            const searchInp = dlg.querySelector('input[type="search"], input[type="text"]');
            if (searchInp && (isText || isMedia)) {
              searchInp.value = isText ? 'text' : 'cutout';
              searchInp.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }, 40);
        } else {
          document.querySelector('.rg-inspector-tab[data-tab="motion"]')?.click();
        }
      });

      // Bind 3x3 Align preset buttons
      toolbarEl.querySelectorAll('[data-ctx-align-preset]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const preset = btn.getAttribute('data-ctx-align-preset') || 'center';
          const domEl = getTargetDomElement();
          if (domEl) {
            const isSpotlightText = domEl.id === 'sp-title-h2' || domEl.id === 'sp-subtitle-span';
            const moveEl = isSpotlightText ? (domEl.closest('#tpl-modal-preview-text') || domEl) : domEl;
            const [vPos, hPos] = preset.split('-');
            const v = vPos === 'top' || vPos === 'middle' || vPos === 'bottom' ? vPos : 'middle';
            const h = hPos || (vPos === 'center' ? 'center' : 'center');
            moveEl.style.position = 'absolute';
            moveEl.style.margin = '0';
            moveEl.style.right = 'auto';
            moveEl.style.bottom = 'auto';
            let tx = '0', ty = '0';
            if (h === 'left') { moveEl.style.left = '24px'; }
            else if (h === 'right') { moveEl.style.left = 'auto'; moveEl.style.right = '24px'; }
            else { moveEl.style.left = '50%'; tx = '-50%'; }
            if (v === 'top') { moveEl.style.top = '22px'; }
            else if (v === 'bottom') { moveEl.style.top = 'auto'; moveEl.style.bottom = '22px'; }
            else { moveEl.style.top = '50%'; ty = '-50%'; }
            moveEl.style.transform = (tx === '0' && ty === '0') ? 'none' : `translate(${tx}, ${ty})`;
            if (moveEl.id === 'tpl-modal-preview-text') {
              moveEl.style.textAlign = h === 'left' ? 'left' : (h === 'right' ? 'right' : 'center');
              moveEl.style.alignItems = h === 'left' ? 'flex-start' : (h === 'right' ? 'flex-end' : 'center');
            }
          }
          toolbarEl.querySelectorAll('[data-ctx-align-preset]').forEach((b) => b.classList.toggle('is-active', b === btn));
          closeAllPopovers();
          requestAnimationFrame(updatePosition);
        });
      });

      // Bind color swatches & custom HSV color picker (reusing rs-color-popover pattern)
      const hexToHsv = (hex) => {
        const clean = String(hex || '#9B6BFF').replace('#', '');
        const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
        const r = parseInt(full.slice(0, 2), 16) / 255;
        const g = parseInt(full.slice(2, 4), 16) / 255;
        const b = parseInt(full.slice(4, 6), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        let h = 0;
        if (d > 0) {
          if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
          else if (max === g) h = ((b - r) / d + 2) * 60;
          else h = ((r - g) / d + 4) * 60;
        }
        return { h, s: max === 0 ? 0 : d / max, v: max };
      };
      const hsvToHex = (h, s, v) => {
        const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
        let r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else { r = c; b = x; }
        const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0').toUpperCase();
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
      };
      const hsvWrap = toolbarEl.querySelector('[data-ctx-hsv-picker]');
      const svCanvas = hsvWrap?.querySelector('.rg-ctx-sv-canvas');
      const svCursor = hsvWrap?.querySelector('.rg-ctx-sv-cursor');
      const hueSlider = hsvWrap?.querySelector('.rg-ctx-hue-slider');
      const hsvDot = hsvWrap?.querySelector('.rg-ctx-hsv-dot');
      const hsvHexInp = hsvWrap?.querySelector('.rg-ctx-hsv-hex');
      const hsvEyeBtn = hsvWrap?.querySelector('.rg-ctx-hsv-eye');
      let ctxHsv = hexToHsv(state.colorHex || '#9B6BFF');
      const redrawCtxHsv = (emit) => {
        if (!svCanvas) return;
        const ctx = svCanvas.getContext('2d');
        const w = svCanvas.width, h = svCanvas.height;
        ctx.fillStyle = `hsl(${ctxHsv.h}, 100%, 50%)`;
        ctx.fillRect(0, 0, w, h);
        const wg = ctx.createLinearGradient(0, 0, w, 0);
        wg.addColorStop(0, '#fff');
        wg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, w, h);
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, 'rgba(0,0,0,0)');
        bg.addColorStop(1, '#000');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        if (svCursor) {
          svCursor.style.left = `${ctxHsv.s * 100}%`;
          svCursor.style.top = `${(1 - ctxHsv.v) * 100}%`;
        }
        const hex = hsvToHex(ctxHsv.h, ctxHsv.s, ctxHsv.v);
        if (hsvDot) hsvDot.style.background = hex;
        if (hsvHexInp) hsvHexInp.value = hex;
        if (hueSlider) hueSlider.value = String(Math.round(ctxHsv.h));
        if (emit) {
          applyColorToSelectedObject(hex);
          toolbarEl.querySelectorAll('[data-ctx-swatch]').forEach((b) => {
            b.classList.toggle('is-active', (b.getAttribute('data-ctx-swatch') || '').toLowerCase() === hex.toLowerCase());
          });
        }
      };
      if (svCanvas) {
        redrawCtxHsv(false);
        const pickSV = (ev) => {
          const rect = svCanvas.getBoundingClientRect();
          ctxHsv.s = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
          ctxHsv.v = Math.max(0, Math.min(1, 1 - (ev.clientY - rect.top) / Math.max(1, rect.height)));
          redrawCtxHsv(true);
        };
        let svDragging = false;
        svCanvas.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); svDragging = true; svCanvas.setPointerCapture?.(ev.pointerId); pickSV(ev); });
        svCanvas.addEventListener('pointermove', (ev) => { if (svDragging) pickSV(ev); });
        svCanvas.addEventListener('pointerup', () => { svDragging = false; });
        svCanvas.addEventListener('pointercancel', () => { svDragging = false; });
      }
      hueSlider?.addEventListener('input', (ev) => {
        ev.stopPropagation();
        ctxHsv.h = Number(hueSlider.value) || 0;
        redrawCtxHsv(true);
      });
      hsvHexInp?.addEventListener('input', (ev) => {
        ev.stopPropagation();
        const v = String(hsvHexInp.value || '').trim();
        if (/^#[0-9a-f]{6}$/i.test(v)) {
          ctxHsv = hexToHsv(v);
          redrawCtxHsv(true);
        }
      });
      hsvHexInp?.addEventListener('click', (ev) => ev.stopPropagation());
      hsvEyeBtn?.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        try {
          const res = await new window.EyeDropper().open();
          if (res?.sRGBHex) {
            ctxHsv = hexToHsv(res.sRGBHex);
            redrawCtxHsv(true);
          }
        } catch {}
      });
      toolbarEl.querySelectorAll('[data-ctx-swatch]').forEach((sw) => {
        sw.addEventListener('click', (e) => {
          e.stopPropagation();
          const hex = sw.getAttribute('data-ctx-swatch');
          if (hex) {
            ctxHsv = hexToHsv(hex);
            redrawCtxHsv(false);
            applyColorToSelectedObject(hex);
            toolbarEl.querySelectorAll('[data-ctx-swatch]').forEach((b) => {
              b.classList.toggle('is-active', (b.getAttribute('data-ctx-swatch') || '').toLowerCase() === hex.toLowerCase());
            });
            closeAllPopovers();
          }
        });
      });

      // Bind Quick Style preset items inside Aa Style popover
      toolbarEl.querySelectorAll('[data-ctx-quick-style]').forEach((item) => {
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          const presetId = item.getAttribute('data-ctx-quick-style');
          if (presetId) {
            if(String(state.objectKey||'').startsWith('cw_')){window.applyCorporateWallToolbarAction?.('style',state.objectKey,presetId);closeAllPopovers();return;}
            if(String(state.objectKey||'').startsWith('n3d_')){window.applyRegaarderNative3DToolbarAction?.('style',state.objectKey,presetId);closeAllPopovers();return;}
            const inspStyleBtn = document.querySelector(`.rg-style-card[data-style-preset="${presetId}"]`);
            if (inspStyleBtn) {
              inspStyleBtn.click();
            } else {
              getBpParams().printerCardQuickStyle = presetId;
              triggerBlueprintRender();
            }
            closeAllPopovers();
            renderToolbar();
          }
        });
      });

      // Bind opacity mini-slider inside Aa Style popover
      const opSlider = toolbarEl.querySelector('[data-role="ctx-opacity-slider"]');
      const opValSpan = toolbarEl.querySelector('[data-role="ctx-opacity-val"]');
      if (opSlider) {
        opSlider.addEventListener('input', (e) => {
          e.stopPropagation();
          const v = parseInt(opSlider.value || '100', 10);
          if (opValSpan) opValSpan.textContent = `${v}%`;
          applyOpacityToSelectedObject(v);
        });
      }

      // Bind Inspector tab focus shortcuts
      toolbarEl.querySelectorAll('[data-ctx-focus-inspector]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const tabId = btn.getAttribute('data-ctx-focus-inspector');
          closeAllPopovers();
          const tabBtn = document.querySelector(`.rg-inspector-tab[data-tab="${tabId}"]`);
          if (tabBtn) tabBtn.click();
        });
      });

      requestAnimationFrame(updatePosition);
    };

    const cssColorToHex = (val) => {
      if (!val) return null;
      const s = String(val).trim();
      if (/^#[0-9a-f]{6}$/i.test(s)) return s;
      const shortHex = s.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
      if (shortHex) return `#${shortHex[1]}${shortHex[1]}${shortHex[2]}${shortHex[2]}${shortHex[3]}${shortHex[3]}`;
      const rgb = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
      if (!rgb) return null;
      const h = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
      return `#${h(rgb[1])}${h(rgb[2])}${h(rgb[3])}`;
    };

    const readObjectColorHex = (el, key) => {
      const tplId = window.topCustomizerState?.currentTpl?.id;
      const data = (tplId && typeof window.tplGetContextualData === 'function')
        ? (window.tplGetContextualData(tplId) || {})
        : {};
      if (key === 'gf-frame') return cssColorToHex(data.frameColor || '#f59e0b');
      if (key === 'sp-subtitle' && data.subColor) return cssColorToHex(data.subColor);
      if (key === 'sp-dim') return cssColorToHex(data.dimColor || '#000000');
      if (key === 'sp-spotlight' && data.spotRingColor) return cssColorToHex(data.spotRingColor);
      if (key === 'text' && (tplId === 'anim-dark-spotlight' || tplId === 'spotlight-lens-sweep') && data.titleColor) {
        return cssColorToHex(data.titleColor);
      }
      if (el && el.isConnected) {
        const cs = window.getComputedStyle(el);
        if (key === 'sp-spotlight') return cssColorToHex(cs.borderTopColor || cs.borderColor);
        if (state.variant === 'text' || key === 'text' || key === 'sp-subtitle') {
          return cssColorToHex(el.style.color || cs.color);
        }
      }
      return null;
    };

    const showForObject = (opts) => {
      if (document.body.classList.contains('rg-cutout-editor-active') || document.getElementById('rg-inline-layer-editor')) {
        hide();
        return;
      }
      const key = (opts && opts.objectKey) ? String(opts.objectKey).toLowerCase() : 'card';
      const meta = HUMAN_OBJECT_CATALOG[key] || {
        id: key,
        name: humanizeLayerName((opts && opts.label) || key),
        variant: 'media',
        icon: LUCIDE_ICONS.layers
      };

      if (state.objectKey !== key) {
        state.dragOffsetX = 0;
        state.dragOffsetY = 0;
      }
      state.visible = true;
      state.contextType = (opts && opts.contextType) || 'blueprint';
      state.objectKey = key;
      state.objectName = meta.name || humanizeLayerName((opts && opts.label) || key);
      state.variant = (opts && opts.variant) || meta.variant || 'media';
      state.anchorElement = (opts && opts.anchorElement) || null;
      state.anchorRect = (opts && opts.anchorRect) || null;
      state.previewCommands = opts?.previewCommands || null;
      state.previewTool = opts?.previewTool || null;
      state.previewOrbit = !!opts?.previewOrbit;
      state.confirmMode = null;

      const syncedHex = readObjectColorHex(state.anchorElement, key);
      if (syncedHex) state.colorHex = syncedHex;

      // Rewrite any selection box hover badge so engineering Z=3 // ... strings never appear
      const bpHoverTag = document.getElementById('magnates-bp-hover-tag');
      if (bpHoverTag) bpHoverTag.textContent = state.objectName;
      const tplHoverTag = document.getElementById('stage-tf-label');
      if (tplHoverTag) tplHoverTag.textContent = state.objectName;

      document.body.classList.add('rg-ctx-toolbar-active');
      toolbarEl.classList.add('is-visible');
      renderToolbar();
    };

    const hide = () => {
      state.visible = false;
      state.confirmMode = null;
      state.dragOffsetX = 0;
      state.dragOffsetY = 0;
      state.anchorRect = null;
      closeAllPopovers();
      document.body.classList.remove('rg-ctx-toolbar-active');
      toolbarEl.classList.remove('is-visible');
      if (selectionFrameEl) selectionFrameEl.classList.remove('is-visible');
    };

    // Keep active contenteditable text focused when clicking toolbar buttons so blur doesn't swallow actions
    toolbarEl.addEventListener('mousedown', (e) => {
      if (e.target && e.target.closest('button, [data-ctx-swatch], [data-ctx-cmd], [data-ctx-popover-trigger], [data-ctx-quick-style], [data-ctx-focus-inspector]')) {
        e.preventDefault();
      }
    });

    // Dismiss the contextual object toolbar when tapping outside the preview stage so the main stage toolbar takes over.
    document.addEventListener('pointerdown', (e) => {
      if (!state.visible) return;
      const t = e.target;
      if (!t || typeof t.closest !== 'function') return;
      if (
        t.closest('#tpl-modal-preview-canvas-box') ||
        t.closest('.rg-ctx-toolbar') ||
        t.closest('.rg-ctx-popover') ||
        t.closest('.rs-color-popover') ||
        t.closest('#rg-sb-transition-dialog') ||
        t.closest('#rg-ctx-keyframe-bar') ||
        t.closest('#rg-bo-quick-editor') ||
        t.closest('.rg-selection-frame')
      ) return;
      hide();
    }, true);

    // Allow dragging the contextual toolbar anywhere on the stage by grabbing its surface
    let tbDragging = false;
    let tbStartX = 0, tbStartY = 0, tbBaseDx = 0, tbBaseDy = 0;
    toolbarEl.style.cursor = 'grab';
    toolbarEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (e.target && e.target.closest('button, input, select, .rg-ctx-popover')) return;
      tbDragging = true;
      tbStartX = e.clientX;
      tbStartY = e.clientY;
      tbBaseDx = state.dragOffsetX || 0;
      tbBaseDy = state.dragOffsetY || 0;
      toolbarEl.style.cursor = 'grabbing';
      e.preventDefault();
    });
    window.addEventListener('pointermove', (e) => {
      if (!tbDragging) return;
      state.dragOffsetX = tbBaseDx + (e.clientX - tbStartX);
      state.dragOffsetY = tbBaseDy + (e.clientY - tbStartY);
      updatePosition();
    });
    window.addEventListener('pointerup', () => {
      if (!tbDragging) return;
      tbDragging = false;
      toolbarEl.style.cursor = 'grab';
    });

    // Global dismissal via Escape or clicking outside the selected object & toolbar
    document.addEventListener('keydown', (e) => {
      if (!state.visible) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;

      if (e.key === 'Escape') {
        if (state.openPopoverId) {
          closeAllPopovers();
          return;
        }
        if (state.confirmMode) {
          executeCommand('confirm-cancel');
          return;
        }
        if (state.contextType === 'blueprint' && typeof window.deselectMagnatesBPLayer === 'function') {
          window.deselectMagnatesBPLayer();
        }
        hide();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        executeCommand('duplicate');
      } else if (e.key === ']') {
        executeCommand('bring-forward');
      } else if (e.key === '[') {
        executeCommand('send-backward');
      }
    });

    document.addEventListener('mousedown', (e) => {
      if (!state.visible) return;
      if (toolbarEl.contains(e.target)) return;
      if (state.openPopoverId) {
        closeAllPopovers();
      }
      // If clicking on empty canvas background outside any interactive object or inspector, exit selection cleanly
      const inInspector = e.target.closest('.rg-inspector-shell, .rg-global-topbar, .rg-left-rail, .rg-scene-toolbar');
      if (inInspector) return;
      const bpStage = document.getElementById('magnates-bp-stage');
      if (bpStage && e.target === bpStage) {
        if (typeof window.deselectMagnatesBPLayer === 'function') {
          window.deselectMagnatesBPLayer();
        }
        hide();
      }
    });

    // Keep contextual toolbar, selection frame & quick editor visible when entering fullscreen preview mode
    document.addEventListener('fullscreenchange', () => {
      const fsEl = document.fullscreenElement;
      const host = fsEl || document.body;
      if (selectionFrameEl && selectionFrameEl.parentElement !== host) host.appendChild(selectionFrameEl);
      if (toolbarEl && toolbarEl.parentElement !== host) host.appendChild(toolbarEl);
      const quickEd = document.getElementById('rg-bo-quick-editor');
      if (quickEd && quickEd.parentElement !== host) host.appendChild(quickEd);
      if (state.visible) requestAnimationFrame(updatePosition);
    });

    window.addEventListener('resize', () => {
      if (state.visible) requestAnimationFrame(updatePosition);
    }, { passive: true });

    document.addEventListener('scroll', () => {
      if (state.visible) requestAnimationFrame(updatePosition);
    }, { passive: true, capture: true });

    const controller = {
      showForObject,
      hide,
      updatePosition,
      executeCommand,
      setSelectionStyle: (style) => {
        state.selectionStyle = style === 'lasso' ? 'lasso' : 'box';
        if (selectionFrameEl) {
          selectionFrameEl.classList.toggle('is-lasso', state.selectionStyle === 'lasso');
        }
        renderToolbar();
        updatePosition();
      },
      getSelectionStyle: () => state.selectionStyle,
      getState: () => ({ ...state })
    };

    toolbarEl._rgController = controller;
    window.RegaarderContextualToolbar = controller;
    return controller;
  }

  // Provide immediate proxy to window.RegaarderContextualToolbar so callers can invoke anytime
  if (!window.RegaarderContextualToolbar) {
    window.RegaarderContextualToolbar = {
      showForObject: (opts) => createUniversalContextualToolbar().showForObject(opts),
      hide: () => createUniversalContextualToolbar().hide(),
      updatePosition: () => createUniversalContextualToolbar().updatePosition(),
      executeCommand: (cmd) => createUniversalContextualToolbar().executeCommand(cmd),
      setSelectionStyle: (style) => createUniversalContextualToolbar().setSelectionStyle(style),
      getSelectionStyle: () => createUniversalContextualToolbar().getSelectionStyle(),
      getState: () => createUniversalContextualToolbar().getState()
    };
  }

  function bindUniversalContextualToolbarHooks() {
    const toolbar = createUniversalContextualToolbar();

    // 1. Wrap window.highlightMagnatesBPLayerOnStage so hover tags always use human-readable object names
    if (typeof window.highlightMagnatesBPLayerOnStage === 'function' && !window.highlightMagnatesBPLayerOnStage._rgCtxWrapped) {
      const origHighlight = window.highlightMagnatesBPLayerOnStage;
      const wrappedHighlight = function (layerKey, active) {
        const res = origHighlight.apply(this, arguments);
        const hoverTag = document.getElementById('magnates-bp-hover-tag');
        if (hoverTag && layerKey) {
          hoverTag.textContent = humanizeLayerName(layerKey);
        }
        if (active && window.magnatesBPSelectedLayer) {
          toolbar.updatePosition();
        }
        return res;
      };
      wrappedHighlight._rgCtxWrapped = true;
      window.highlightMagnatesBPLayerOnStage = wrappedHighlight;
    }

    // 2. Wrap window.selectMagnatesBPLayer to summon the Universal Contextual Toolbar
    if (typeof window.selectMagnatesBPLayer === 'function' && !window.selectMagnatesBPLayer._rgCtxWrapped) {
      const origSelect = window.selectMagnatesBPLayer;
      const wrappedSelect = function (layerKey) {
        const res = origSelect.apply(this, arguments);
        if (layerKey) {
          toolbar.showForObject({
            contextType: 'blueprint',
            objectKey: layerKey
          });
        } else {
          toolbar.hide();
        }
        return res;
      };
      wrappedSelect._rgCtxWrapped = true;
      window.selectMagnatesBPLayer = wrappedSelect;
    }

    // 3. Wrap window.deselectMagnatesBPLayer to hide the Universal Contextual Toolbar
    if (typeof window.deselectMagnatesBPLayer === 'function' && !window.deselectMagnatesBPLayer._rgCtxWrapped) {
      const origDeselect = window.deselectMagnatesBPLayer;
      const wrappedDeselect = function () {
        const res = origDeselect.apply(this, arguments);
        toolbar.hide();
        return res;
      };
      wrappedDeselect._rgCtxWrapped = true;
      window.deselectMagnatesBPLayer = wrappedDeselect;
    }

    // 4. Wrap window.selectTplStageTarget (Universal Template Customizer stage) to summon the Universal Contextual Toolbar
    if (typeof window.selectTplStageTarget === 'function' && !window.selectTplStageTarget._rgCtxWrapped) {
      const origTplSelect = window.selectTplStageTarget;
      const wrappedTplSelect = function (targetType) {
        const res = origTplSelect.apply(this, arguments);
        const tfLabel = document.getElementById('stage-tf-label');
        if (tfLabel) tfLabel.textContent = humanizeLayerName(targetType);
        if (targetType) {
          toolbar.showForObject({
            contextType: 'template',
            objectKey: targetType
          });
        } else {
          toolbar.hide();
        }
        return res;
      };
      wrappedTplSelect._rgCtxWrapped = true;
      window.selectTplStageTarget = wrappedTplSelect;
    }

    // 5. Reposition toolbar during pointer drag on stage
    if (!window._rgCtxStageDragObserverBound) {
      window._rgCtxStageDragObserverBound = true;
      window.addEventListener('mousemove', () => {
        if (window.RegaarderContextualToolbar && window.RegaarderContextualToolbar.getState().visible) {
          window.RegaarderContextualToolbar.updatePosition();
        }
      }, { passive: true });
    }

    // 6. Universal stage click-to-select & bird drag across all templates
    if (!window._rgCtxUniversalStageSelectBound) {
      window._rgCtxUniversalStageSelectBound = true;
      const pickStageLayerAtPoint = (stage, target, clientX, clientY) => {
        const direct = target.closest('[data-forbes-text-key], [data-text-key], [data-editable-text], [contenteditable="true"], [data-object-key], [data-object-type], [data-parallax-layer], [data-layer-id], .figure-img, .b-sheet-asset, .tpl-text-overlay, .rg-text-layer, img, video, svg, h1, h2, h3, p');
        const stRect = stage.getBoundingClientRect();
        if (direct && stage.contains(direct) && direct !== stage) {
          const r = direct.getBoundingClientRect();
          const coversStage = r.width >= stRect.width * 0.94 && r.height >= stRect.height * 0.94;
          if (!coversStage && direct.dataset.objectType !== 'background') return direct;
        }
        const candidates = [...stage.querySelectorAll('[data-forbes-text-key], [data-text-key], [data-editable-text], [contenteditable="true"], [data-object-key], [data-object-type], [data-parallax-layer], [data-layer-id], .figure-img, .px-birds-flock, #pz-birds-flock, .b-sheet-asset, .tpl-text-overlay, .rg-text-layer, img, video, svg, h1, h2, h3, p')];
        let best = null;
        let bestScore = Infinity;
        for (const el of candidates) {
          if (el === stage || el.closest('.rg-stage-hud, .rg-ed-root, .rg-ctx-toolbar, .rg-cta-dropdown, .rg-comment-pin-badge')) continue;
          const cs = window.getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
          const r = el.getBoundingClientRect();
          if (r.width < 8 || r.height < 8) continue;
          if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
            const area = r.width * r.height;
            const z = parseInt(cs.zIndex || '0', 10) || 0;
            const score = area - z * 400;
            if (score < bestScore) { bestScore = score; best = el; }
          }
        }
        return best || direct;
      };
      window._rgPickStageLayerAtPoint = pickStageLayerAtPoint;

      document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const birdEl = e.target.closest('#pz-birds-flock, .px-birds-flock');
        if (!birdEl) return;
        const stage = birdEl.closest('#tpl-modal-preview-stage');
        if (!stage) return;
        e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        toolbar.showForObject({
          contextType: 'template',
          objectKey: 'birds',
          label: 'Birds Flock Layer',
          variant: 'media',
          anchorElement: birdEl
        });
        const startX = e.clientX, startY = e.clientY;
        const stRect = stage.getBoundingClientRect();
        const curLeftPct = parseFloat(birdEl.style.left || '20') || 20;
        const curTopPct = parseFloat(birdEl.style.top || '20') || 20;
        const activeTpl = window.topCustomizerState?.currentTpl?.id || '';
        const onMove = (ev) => {
          ev.stopPropagation();
          const dxPct = ((ev.clientX - startX) / Math.max(1, stRect.width)) * 100;
          const dyPct = ((ev.clientY - startY) / Math.max(1, stRect.height)) * 100;
          birdEl.style.left = `${(curLeftPct + dxPct).toFixed(2)}%`;
          birdEl.style.top = `${(curTopPct + dyPct).toFixed(2)}%`;
          if (activeTpl && typeof window.tplSetContextualData === 'function') {
            const baseL = activeTpl === 'parallax' ? 18 : 22;
            const baseT = activeTpl === 'parallax' ? 22 : 20;
            window.tplSetContextualData(activeTpl, {
              birdsX: Math.round(curLeftPct + dxPct - baseL),
              birdsY: Math.round(curTopPct + dyPct - baseT)
            });
          }
          window.RegaarderContextualToolbar?.updatePosition?.();
        };
        const onUp = (ev) => {
          ev?.stopPropagation?.();
          window.removeEventListener('pointermove', onMove, true);
          window.removeEventListener('pointerup', onUp, true);
        };
        window.addEventListener('pointermove', onMove, true);
        window.addEventListener('pointerup', onUp, true);
      }, true);

      document.addEventListener('click', (e) => {
        const stage = e.target.closest('#tpl-modal-preview-stage');
        if (!stage || e.target.closest('.rg-ed-root, .rg-ctx-toolbar, .rg-cta-dropdown, .rg-comment-pin-badge, .rg-stage-hud, button, input, select, a')) return;
        // CRITICAL: Never let DOM-only click handler wipe out a live canvas impact-layer selection made on pointerdown!
        const impRoot = e.target.closest('.motion-template-effect');
        if (impRoot?.impactFrame?.length && impRoot.impactSelected) return;
        const picked = pickStageLayerAtPoint(stage, e.target, e.clientX, e.clientY);
        if (!picked || picked === stage || picked.dataset?.objectType === 'background') {
          toolbar.hide();
          return;
        }
        const rawType = picked.getAttribute('data-object-type') || picked.getAttribute('data-parallax-layer') || picked.getAttribute('data-object-key') || '';
        const isBirds = picked.id === 'pz-birds-flock' || picked.classList.contains('px-birds-flock') || rawType === 'birds';
        const isImage = /^img$/i.test(picked.tagName) || picked.classList.contains('figure-img');
        const isText = !isImage && (/^h[1-6]$|^p$/i.test(picked.tagName) || rawType === 'text' || picked.isContentEditable || picked.hasAttribute('data-forbes-text-key') || picked.hasAttribute('data-text-key') || picked.hasAttribute('data-editable-text') || picked.classList.contains('tpl-text-overlay') || picked.classList.contains('rg-text-layer'));
        if (isText && !picked.isContentEditable && picked.tagName !== 'SVG') {
          picked.contentEditable = 'true';
          picked.spellcheck = false;
          picked.style.cursor = 'text';
        }
        const objKey = isBirds ? 'birds' : (rawType === 'foreground' || picked.classList.contains('figure-img') ? 'fg' : (isText ? 'text' : (rawType || 'image')));
        const objLabel = picked.getAttribute('aria-label') || picked.getAttribute('alt') || (isBirds ? 'Birds flock' : (isText ? 'Text layer' : humanizeLayerName(objKey)));
        toolbar.showForObject({
          contextType: 'template',
          objectKey: objKey,
          label: objLabel,
          variant: isText ? 'text' : 'media',
          anchorElement: picked
        });
      });
    }

    // 6. Global Navigation & Modal Visibility Watchers — Hide Toolbar when leaving player or navigating to Home
    if (!window._rgCtxGlobalDismissBound) {
      window._rgCtxGlobalDismissBound = true;

      const dismissAllContextualUI = () => {
        if (window.RegaarderContextualToolbar) {
          window.RegaarderContextualToolbar.hide();
        }
        if (typeof window.deselectMagnatesBPLayer === 'function') {
          window.deselectMagnatesBPLayer();
        }
        const calloutSvg = document.getElementById('rg-layer-callout-svg');
        if (calloutSvg) calloutSvg.classList.remove('is-visible');
        const minicardPortal = document.getElementById('rg-layer-hover-minicard-portal');
        if (minicardPortal) minicardPortal.classList.remove('is-visible');
      };

      // Watch for clicks on any back, home, brand, close, or navigation button
      document.addEventListener('click', (e) => {
        const navTarget = e.target.closest(
          '[data-action="back"], [data-action="close-to-home"], [data-action="corner-home"], ' +
          '[data-rail="home"], #btn-close-magnates-bp-suite, #btn-close-tpl-customizer, ' +
          '.brand, .brand-logo-svg, .top-nav .brand, #nav-home, #btn-home, #btn-back-to-home, ' +
          '.rg-back-btn, .modal-close, [data-modal-close], .btn-close'
        );
        if (navTarget) {
          dismissAllContextualUI();
        }
      }, true);

      // Watch for browser history / route changes
      window.addEventListener('popstate', dismissAllContextualUI);
      window.addEventListener('hashchange', dismissAllContextualUI);

      // MutationObserver on modals to detect when any editor modal is hidden or dismissed
      const modalObserver = new MutationObserver(() => {
        if (window.RegaarderContextualToolbar && window.RegaarderContextualToolbar.getState().visible) {
          window.RegaarderContextualToolbar.updatePosition();
        }
      });

      ['modal-magnates-paper-blueprint-suite', 'modal-top-template-customizer'].forEach((id) => {
        const m = document.getElementById(id);
        if (m) {
          modalObserver.observe(m, { attributes: true, attributeFilter: ['style', 'class'] });
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     9. BOOTSTRAP & LIFECYCLE HOOKS
     -------------------------------------------------------------------------- */
  function initRegaarderRedesign() {
    if (typeof EFFECT_TEMPLATES_DATA !== 'undefined' && Array.isArray(EFFECT_TEMPLATES_DATA)) {
      if (!EFFECT_TEMPLATES_DATA.some((t) => t.id === 'jani-cinematic-letterbox')) {
        EFFECT_TEMPLATES_DATA.unshift({
          id: 'jani-cinematic-letterbox',
          title: 'Documentary Letterbox & Animated Captions',
          category: 'Documentary',
          badge: 'EDITABLE CAPTIONS',
          description: 'Original layered documentary scene with a selectable, draggable caption and editable text styling, timing, and animation.',
          defaultImage: '/assets/letterbox/documentary-research-room.webp',
          timeToApply: '6s',
          tags: ['documentary', 'letterbox', 'caption', 'kinetic typography', 'parallax']
        });
      }
      const removedTemplateIds = new Set(['barry-minkow-contract-deception', 'barry-sacramento-interior-flythrough', 'barry-sacramento-searchlight']);
      EFFECT_TEMPLATES_DATA.splice(0, EFFECT_TEMPLATES_DATA.length, ...EFFECT_TEMPLATES_DATA.filter((t) => !removedTemplateIds.has(t.id)));
      if (Array.isArray(window.NEW_TESTER_TEMPLATES)) {
        window.NEW_TESTER_TEMPLATES = window.NEW_TESTER_TEMPLATES.filter((t) => !removedTemplateIds.has(t.id));
      }
    }

    mountMagnatesBlueprintRedesign();
    mountUniversalTemplateCustomizerShell();
    bindStealthRedScrollbars();
    bindUniversalContextualToolbarHooks();
    initLayerHoverMiniCardPortal();

    // Hook window.openMagnatesPaperBlueprintSuite so opening any of the 6 scenes syncs the title, counter, and inspector
    if (typeof window.openMagnatesPaperBlueprintSuite === 'function' && !window.openMagnatesPaperBlueprintSuite._rgWrapped) {
      const origOpenBp = window.openMagnatesPaperBlueprintSuite;
      const wrappedOpenBp = function (initialPresetKey) {
        const res = origOpenBp.apply(this, arguments);
        setTimeout(() => {
          bindStealthRedScrollbars();
          bindUniversalContextualToolbarHooks();
          if (typeof syncBlueprintSceneUIRef === 'function') {
            syncBlueprintSceneUIRef(initialPresetKey || 'printer_glitch_card');
          }
        }, 25);
        return res;
      };
      wrappedOpenBp._rgWrapped = true;
      window.openMagnatesPaperBlueprintSuite = wrappedOpenBp;
    }

    const finalizeOpenedTemplate = (openedId) => {
      if (window.REGAARDER_CHAPTER_TEMPLATE_IDS?.includes(openedId)) {
        window.syncUniversal3DStageMode?.(false);
      }
      organizeUniversalTemplateControls();
      bindStealthRedScrollbars();
      bindUniversalContextualToolbarHooks();
    };
    window.onAfterOpenTopTemplateCustomizer = function (tpl) {
      finalizeOpenedTemplate(tpl?.id);
    };

    // Hook window.openTopTemplateCustomizer so we organize controls AFTER app.js toggles all template-specific sections
    if (typeof window.openTopTemplateCustomizer === 'function' && !window.openTopTemplateCustomizer._rgWrapped) {
      const origOpen = window.openTopTemplateCustomizer;
      const wrappedOpen = function () {
        restoreDistributedNodes();
        const res = origOpen.apply(this, arguments);
        // openTopTemplateCustomizer already invokes window.onAfterOpenTopTemplateCustomizer at the end
        return res;
      };
      wrappedOpen._rgWrapped = true;
      window.openTopTemplateCustomizer = wrappedOpen;
    }

    // Hook window.tplRenderContextualInspector for sub-mode re-renders
    if (typeof window.tplRenderContextualInspector === 'function' && !window.tplRenderContextualInspector._rgWrapped) {
      const origRender = window.tplRenderContextualInspector;
      const wrappedRender = function () {
        restoreDistributedNodes();
        const res = origRender.apply(this, arguments);
        organizeUniversalTemplateControls();
        bindStealthRedScrollbars();
        bindUniversalContextualToolbarHooks();
        return res;
      };
      wrappedRender._rgWrapped = true;
      window.tplRenderContextualInspector = wrappedRender;
    }

    // Override populateModalTemplatesSidebar so #modal-tpl-sidebar-drawer always uses the 2-column Templates Library UI
    window.populateModalTemplatesSidebar = function () {
      const drawer = document.getElementById('modal-tpl-sidebar-drawer');
      if (drawer && typeof window.rgRenderUnifiedTemplatesLibrary === 'function') {
        window.rgRenderUnifiedTemplatesLibrary(drawer, {
          getActiveTemplateId: () => window.topCustomizerState?.currentTpl?.id,
          onSelectTemplate: (tplId, tpl) => {
            if (typeof window.modalSelectTemplateCard === 'function') {
              window.modalSelectTemplateCard(tplId);
            } else if (tpl && typeof window.openTopTemplateCustomizer === 'function') {
              window.openTopTemplateCustomizer(tpl);
            }
          }
        });
      }
    };

    // Upgrade all standalone suite modals
    STANDALONE_SUITE_MODAL_IDS.forEach((id) => {
      const m = document.getElementById(id);
      if (m) upgradeStandaloneSuiteModal(m);
    });
  }

  /* --------------------------------------------------------------------------
     SCENE STAGE LAYERS — PURE IMAGE-ONLY HOVER PREVIEW + BALANCE SHEET CALLOUT LINE
     When hovering any .rg-media-asset-row in Scene Stage Layers, pops up a
     pure image-only preview card (zero text/titles) connected directly to the
     hovered thumbnail via a Balance Sheet-style angled leader line & glowing dot.
     -------------------------------------------------------------------------- */
  function initLayerHoverMiniCardPortal() {
    if (document.getElementById('rg-layer-hover-minicard-portal')) return;

    const calloutSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    calloutSvg.id = 'rg-layer-callout-svg';
    calloutSvg.setAttribute('class', 'rg-layer-callout-svg');
    calloutSvg.innerHTML = `
      <defs>
        <filter id="rgCalloutGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path data-role="callout-path-glow" d="" fill="none" stroke="rgba(168, 85, 247, 0.35)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"></path>
      <path data-role="callout-path" d="" fill="none" stroke="#A855F7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#rgCalloutGlow)"></path>
      <circle data-role="callout-origin-halo" cx="0" cy="0" r="7.5" fill="rgba(168, 85, 247, 0.28)"></circle>
      <circle data-role="callout-origin-dot" cx="0" cy="0" r="4" fill="#C084FC" stroke="#FFFFFF" stroke-width="1.2" filter="url(#rgCalloutGlow)"></circle>
      <circle data-role="callout-target-dot" cx="0" cy="0" r="2.8" fill="#A855F7"></circle>
    `;
    document.body.appendChild(calloutSvg);

    const portal = document.createElement('div');
    portal.id = 'rg-layer-hover-minicard-portal';
    portal.className = 'rg-layer-hover-minicard';
    portal.innerHTML = `
      <button type="button" class="rg-layer-minicard-dismiss" data-role="minicard-dismiss" title="Dismiss preview">&#x2715;</button>
      <div class="rg-layer-minicard-stage" data-role="minicard-stage">
        <img data-role="minicard-img" src="" alt="" />
        <div data-role="minicard-svg" style="display:none;color:#C4B5FD;transform:scale(2.2);"></div>
      </div>
    `;
    document.body.appendChild(portal);

    let activeRow = null;
    let dismissedRow = null;
    let hideTimer = null;

    const imgEl = portal.querySelector('[data-role="minicard-img"]');
    const svgEl = portal.querySelector('[data-role="minicard-svg"]');
    const dismissBtn = portal.querySelector('[data-role="minicard-dismiss"]');

    const pathGlowEl = calloutSvg.querySelector('[data-role="callout-path-glow"]');
    const pathEl = calloutSvg.querySelector('[data-role="callout-path"]');
    const originHaloEl = calloutSvg.querySelector('[data-role="callout-origin-halo"]');
    const originDotEl = calloutSvg.querySelector('[data-role="callout-origin-dot"]');
    const targetDotEl = calloutSvg.querySelector('[data-role="callout-target-dot"]');

    function hideMiniCardImmediate() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      portal.classList.remove('is-visible');
      calloutSvg.classList.remove('is-visible');
      activeRow = null;
    }

    function positionPortalAndCallout(row) {
      const thumbEl = row.querySelector('.rg-media-asset-thumb, .rg-media-asset-icon') || row;
      const thumbRect = thumbEl.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();

      const cardW = 152;
      const cardH = 152;
      const gapX = 56; // Horizontal breathing room for the Balance Sheet angled leader line

      // Place floating image card to the left of the inspector row, slightly elevated so the 45-degree elbow line angles cleanly like the Balance Sheet callout
      let cardLeft = Math.round(rowRect.left - cardW - gapX);
      let cardTop = Math.round(thumbRect.top + (thumbRect.height / 2) - (cardH / 2) - 18);

      if (cardLeft < 16) {
        // Fallback if near left edge of viewport: place directly over the thumbnail
        cardLeft = Math.round(thumbRect.left);
        cardTop = Math.round(thumbRect.top - cardH - 12);
      }
      if (cardTop < 16) cardTop = 16;
      if (cardTop + cardH > window.innerHeight - 16) {
        cardTop = window.innerHeight - cardH - 16;
      }

      portal.style.left = `${cardLeft}px`;
      portal.style.top = `${cardTop}px`;

      // Anchor point on the hovered thumbnail (left-center edge of the thumbnail)
      const ax = Math.round(thumbRect.left + 2);
      const ay = Math.round(thumbRect.top + thumbRect.height / 2);

      // Connection point on the right edge of the floating image preview card
      const cx = cardLeft + cardW;
      const cy = Math.round(cardTop + cardH * 0.5);

      if (cardLeft + cardW <= rowRect.left) {
        // Balance Sheet 2-segment angled leader line:
        // From thumbnail glowing dot (ax, ay) -> diagonal segment to elbow (ex, cy) -> horizontal segment to card right edge (cx, cy)
        const ex = Math.round(cx + Math.min(26, Math.max(14, (ax - cx) * 0.42)));
        const d = `M ${ax} ${ay} L ${ex} ${cy} L ${cx} ${cy}`;

        pathGlowEl.setAttribute('d', d);
        pathEl.setAttribute('d', d);
        originHaloEl.setAttribute('cx', String(ax));
        originHaloEl.setAttribute('cy', String(ay));
        originDotEl.setAttribute('cx', String(ax));
        originDotEl.setAttribute('cy', String(ay));
        targetDotEl.setAttribute('cx', String(cx));
        targetDotEl.setAttribute('cy', String(cy));

        calloutSvg.classList.add('is-visible');
      } else {
        calloutSvg.classList.remove('is-visible');
      }
    }

    function showMiniCardForRow(row) {
      if (row === dismissedRow) return;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      activeRow = row;

      const thumbImg = row.querySelector('.rg-media-asset-thumb');
      const iconBox = row.querySelector('.rg-media-asset-icon');

      if (thumbImg && thumbImg.getAttribute('src')) {
        imgEl.src = thumbImg.getAttribute('src');
        imgEl.style.display = 'block';
        svgEl.style.display = 'none';
      } else if (iconBox) {
        imgEl.style.display = 'none';
        svgEl.innerHTML = iconBox.innerHTML;
        svgEl.style.display = 'flex';
      } else {
        imgEl.src = '/printer_card_thumb.png';
        imgEl.style.display = 'block';
        svgEl.style.display = 'none';
      }

      positionPortalAndCallout(row);
      portal.classList.add('is-visible');
    }

    function scheduleHideMiniCard() {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        portal.classList.remove('is-visible');
        calloutSvg.classList.remove('is-visible');
        activeRow = null;
      }, 90);
    }

    document.addEventListener('mouseover', (e) => {
      const row = e.target.closest('.rg-media-asset-row');
      if (row) {
        showMiniCardForRow(row);
      } else if (e.target.closest('#rg-layer-hover-minicard-portal')) {
        if (hideTimer) {
          clearTimeout(hideTimer);
          hideTimer = null;
        }
      }
    });

    document.addEventListener('mouseout', (e) => {
      const leavingRow = e.target.closest('.rg-media-asset-row');
      const leavingPortal = e.target.closest('#rg-layer-hover-minicard-portal');
      if (leavingRow || leavingPortal) {
        const toEl = e.relatedTarget;
        if (toEl && (toEl.closest('.rg-media-asset-row') === activeRow || toEl.closest('#rg-layer-hover-minicard-portal'))) {
          return;
        }
        if (leavingRow && (!toEl || toEl.closest('.rg-media-asset-row') !== leavingRow)) {
          dismissedRow = null;
        }
        scheduleHideMiniCard();
      }
    });

    // Dismiss button click or clicking the preview card itself
    if (dismissBtn) {
      dismissBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissedRow = activeRow;
        hideMiniCardImmediate();
      });
    }

    portal.addEventListener('click', (e) => {
      if (e.target.closest('[data-role="minicard-dismiss"]')) return;
      dismissedRow = activeRow;
      hideMiniCardImmediate();
    });

    // Hide on scroll, Escape key, or modal close
    document.addEventListener('scroll', () => {
      if (portal.classList.contains('is-visible')) {
        hideMiniCardImmediate();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && portal.classList.contains('is-visible')) {
        dismissedRow = activeRow;
        hideMiniCardImmediate();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initRegaarderRedesign, 60));
  } else {
    setTimeout(initRegaarderRedesign, 60);
  }
})();

document.addEventListener('click', (e) => {
  const fxBtn = e.target.closest('[data-ctx-fx-trigger]');
  if (fxBtn) {
    e.stopPropagation();
    const activeId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
    if (activeId === 'ponzi-minute7-documentary') {
      const existing = document.getElementById('rm-cutout-fx-popover');
      if (existing) { existing.remove(); document.body.classList.remove('rm-fx-popover-open'); return; }
      const pop = document.createElement('div');
      pop.id = 'rm-cutout-fx-popover';
      const header=document.createElement('div');header.className='rm-fx-pop-head';
      const title=document.createElement('span');title.textContent='Cutout Effects & Animations';
      const close=document.createElement('button');close.type='button';close.className='rm-fx-pop-close';close.textContent='×';
      const dismiss=()=>{pop.remove();document.body.classList.remove('rm-fx-popover-open');};
      close.onclick=dismiss;header.append(title,close);pop.appendChild(header);
      const cfg=window.PonziMinute7Opening?.config(window.tplGetContextualData?.(activeId));
      const layer=cfg?.layers.find(l=>l.id===window.PonziMinute7SelectedLayer)||cfg?.layers[0];
      const label=document.createElement('div');label.style.cssText='padding:10px;font-size:12px;color:inherit;';label.textContent=layer?.name||'Selected layer';pop.appendChild(label);
      for(const [tab,name,summary] of [
        ['effects','Effects & transitions',[layer?.mask&&layer.mask+' reveal',layer?.glow&&'Glow',layer?.blur&&'Depth blur',layer?.type==='dust'&&'Atmospheric dust',layer?.type==='cash'&&'Banknote particles',layer?.type==='flare'&&'Lens flare'].filter(Boolean).join(' · ')],
        ['motion','Animation',[(layer?.keys?.length||0)+' keyframes',layer?.motionPreset&&layer.motionPreset!=='none'&&layer.motionPreset,layer?.reveal&&layer.reveal+' reveal'].filter(Boolean).join(' · ')]
      ]){
        const button=document.createElement('button');button.type='button';button.className='rg-btn-secondary';button.style.cssText='display:block;width:calc(100% - 20px);margin:6px 10px;padding:10px;text-align:left;';
        button.textContent=name+(summary?' — '+summary:'');
        button.onclick=()=>{dismiss();document.querySelector('#modal-top-template-customizer .rg-inspector-tab[data-tab="'+tab+'"]')?.click();};
        pop.appendChild(button);
      }
      document.body.appendChild(pop);document.body.classList.add('rm-fx-popover-open');
      const rect=fxBtn.getBoundingClientRect();pop.style.left=Math.max(12,Math.min(window.innerWidth-472,rect.left-380))+'px';pop.style.top=Math.max(12,Math.min(window.innerHeight-220,rect.top))+'px';
      return;
    }
    let pop = document.getElementById('rm-cutout-fx-popover');
    if (pop) { pop.remove(); return; }
    pop = document.createElement('div');
    pop.id = 'rm-cutout-fx-popover';
    const tplId = window.topCustomizerState?.currentTpl?.id || '';
    const rt = window.REGAARDER_CHAPTER_RUNTIME?.[tplId];
    const lid = rt?.selectedLayer;
    const layerObj = rt && lid ? rt.config?.layers?.[lid] : null;
    const getThumbSrc = () => {
      if (layerObj?.customImageSrc) return layerObj.customImageSrc;
      const m = rt?.media?.[lid];
      if (m) {
        if (typeof m.src === 'string' && m.src) return m.src;
        if (m.img?.src) return m.img.src;
        if (typeof m.toDataURL === 'function' && m.width > 0) {
          try { return m.toDataURL('image/png'); } catch (_) {}
        }
      }
      return '';
    };
    const thumbSrc = getThumbSrc();
    const snapshot = layerObj ? { ...layerObj } : null;
    let committed = false;
    const restoreSnapshot = () => {
      if (committed || !layerObj || !snapshot) return;
      Object.keys(layerObj).forEach(k => { if (!(k in snapshot)) delete layerObj[k]; });
      Object.assign(layerObj, snapshot);
      window.renderCustomizerFrame?.();
    };
    const fxList = [
      { id: 'push', label: 'Push In', kind: 'Motion', ctrls: ['scale'], apply: (l) => { l.animStyle = 'push'; l.scale = 1.12; } },
      { id: 'pull', label: 'Pull Out', kind: 'Motion', ctrls: ['scale'], apply: (l) => { l.animStyle = 'pull'; l.scale = 0.92; } },
      { id: 'float', label: 'Float Drift', kind: 'Motion', ctrls: ['parallax', 'scale'], apply: (l) => { l.animStyle = 'float'; l.parallax = 1.25; } },
      { id: 'parallax', label: 'Parallax Drift', kind: 'Motion', ctrls: ['parallax', 'scale'], apply: (l) => { l.animStyle = 'parallax'; l.parallax = 1.5; l.depth = 1.2; } },
      { id: 'pop', label: 'Pop Entrance', kind: 'Motion', ctrls: ['scale'], apply: (l) => { l.animStyle = 'pop'; l.scale = 1.05; } },
      { id: 'pulse', label: 'Pulse Scale', kind: 'Motion', ctrls: ['scale'], apply: (l) => { l.animStyle = 'pulse'; l.scale = 1.06; } },
      { id: 'slideup', label: 'Slide Up', kind: 'Motion', ctrls: ['offset'], apply: (l) => { l.animStyle = 'slideup'; l.y = (l.y || 0) - 8; } },
      { id: 'slideleft', label: 'Slide Left', kind: 'Motion', ctrls: ['offset'], apply: (l) => { l.animStyle = 'slideleft'; l.x = (l.x || 0) - 8; } },
      { id: 'tilt', label: 'Subtle Tilt', kind: 'Motion', ctrls: ['rot'], apply: (l) => { l.rotation = 3.5; } },
      { id: 'glow', label: 'Soft Glow', kind: 'Effect', ctrls: ['glow'], apply: (l) => { l.opacity = 1; l.blur = 0; l.glow = 1.5; } },
      { id: 'bloom', label: 'Cinema Bloom', kind: 'Effect', ctrls: ['glow'], apply: (l) => { l.opacity = 1; l.glow = 2.2; } },
      { id: 'softblur', label: 'Depth Blur', kind: 'Effect', ctrls: ['blur', 'ramp'], apply: (l) => { l.blur = 2.5; } },
      { id: 'silhouette', label: 'Dark Silhouette', kind: 'Look', ctrls: ['opacity'], apply: (l) => { l.opacity = 0.85; l.blackSilhouette = true; } },
      { id: 'dim', label: 'Dim 70%', kind: 'Look', ctrls: ['opacity'], apply: (l) => { l.opacity = 0.7; } },
      { id: 'reset', label: 'Reset All', kind: 'Reset', ctrls: [], apply: (l) => { l.blur = 0; l.opacity = 1; l.rotation = 0; l.scale = 1; l.x = 0; l.y = 0; delete l.animStyle; delete l.blackSilhouette; } }
    ];
    document.body.classList.add('rm-fx-popover-open');
    const closePop = () => { document.body.classList.remove('rm-fx-popover-open'); pop.remove(); };
    pop.innerHTML = `
      <div class="rm-fx-pop-head"><span>Cutout Effects &amp; Animations</span><button type="button" class="rm-fx-pop-close">&#x2715;</button></div>
      <input type="text" class="rm-fx-pop-search" placeholder="Search effects or animations...">
      <div class="rm-fx-pop-grid"></div>
      <div class="rm-fx-custom-panel" style="display:none;">
        <div class="rm-fx-custom-row" data-fx-row="rot">
          <label>Tilt <span data-fx-val="rot">0°</span></label>
          <input type="range" data-fx-ctrl="rot" min="-25" max="25" step="0.5" value="0">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="scale">
          <label>Zoom <span data-fx-val="scale">1.00×</span></label>
          <input type="range" data-fx-ctrl="scale" min="0.6" max="1.8" step="0.02" value="1">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="parallax">
          <label>Parallax <span data-fx-val="parallax">1.25×</span></label>
          <input type="range" data-fx-ctrl="parallax" min="0.5" max="2.5" step="0.05" value="1.25">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="offset">
          <label>Offset <span data-fx-val="offset">0px</span></label>
          <input type="range" data-fx-ctrl="offset" min="-40" max="40" step="1" value="0">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="glow">
          <label>Glow <span data-fx-val="glow">1.5</span></label>
          <input type="range" data-fx-ctrl="glow" min="0.2" max="3" step="0.1" value="1.5">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="opacity">
          <label>Opacity <span data-fx-val="opacity">100%</span></label>
          <input type="range" data-fx-ctrl="opacity" min="0.1" max="1" step="0.05" value="1">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="blur">
          <label>Blur <span data-fx-val="blur">0px</span></label>
          <input type="range" data-fx-ctrl="blur" min="0" max="12" step="0.5" value="0">
        </div>
        <div class="rm-fx-custom-row" data-fx-row="ramp">
          <label>Blur Ramp</label>
          <div class="rm-fx-ramp-pills">
            <button type="button" class="rm-fx-ramp-btn is-active" data-fx-ramp="constant">Constant</button>
            <button type="button" class="rm-fx-ramp-btn" data-fx-ramp="blur-to-clear">Blur → Clear</button>
            <button type="button" class="rm-fx-ramp-btn" data-fx-ramp="clear-to-blur">Clear → Blur</button>
          </div>
        </div>
        <div class="rm-fx-custom-actions">
          <button type="button" class="rm-fx-btn-reset">Reset</button>
          <button type="button" class="rm-fx-btn-apply">Apply</button>
        </div>
      </div>
    `;
    document.body.appendChild(pop);
    const r = fxBtn.getBoundingClientRect();
    pop.style.left = Math.max(12, Math.min(window.innerWidth - 472, r.left - 460)) + 'px';
    pop.style.top = Math.max(12, Math.min(window.innerHeight - 520, r.top - 100)) + 'px';

    let selectedItem = null;
    let draft = snapshot ? { ...snapshot } : { rotation: 0, scale: 1, parallax: 1, x: 0, y: 0, glow: 1, opacity: 1, blur: 0 };
    const customPanel = pop.querySelector('.rm-fx-custom-panel');
    const ctrlRot = pop.querySelector('[data-fx-ctrl="rot"]');
    const ctrlScale = pop.querySelector('[data-fx-ctrl="scale"]');
    const ctrlParallax = pop.querySelector('[data-fx-ctrl="parallax"]');
    const ctrlOffset = pop.querySelector('[data-fx-ctrl="offset"]');
    const ctrlGlow = pop.querySelector('[data-fx-ctrl="glow"]');
    const ctrlOpacity = pop.querySelector('[data-fx-ctrl="opacity"]');
    const ctrlBlur = pop.querySelector('[data-fx-ctrl="blur"]');
    const valRot = pop.querySelector('[data-fx-val="rot"]');
    const valScale = pop.querySelector('[data-fx-val="scale"]');
    const valParallax = pop.querySelector('[data-fx-val="parallax"]');
    const valOffset = pop.querySelector('[data-fx-val="offset"]');
    const valGlow = pop.querySelector('[data-fx-val="glow"]');
    const valOpacity = pop.querySelector('[data-fx-val="opacity"]');
    const valBlur = pop.querySelector('[data-fx-val="blur"]');
    let blurRamp = draft.blurRamp || 'constant';

    const showRelevantControls = (item) => {
      if (!customPanel) return;
      if (!item || !item.ctrls?.length) { customPanel.style.display = 'none'; return; }
      customPanel.style.display = 'flex';
      const allowed = new Set(item.ctrls);
      customPanel.querySelectorAll('[data-fx-row]').forEach(row => {
        row.style.display = allowed.has(row.dataset.fxRow) ? 'flex' : 'none';
      });
    };
    const updateCardPreview = () => {
      const selImg = pop.querySelector('.rm-fx-card.is-selected .rm-fx-thumb-img');
      if (!selImg) return;
      selImg.style.animation = 'none';
      const tx = Number(draft.x || 0);
      const ty = Number(draft.y || 0);
      const rot = Number(draft.rotation || 0);
      const sc = Number(draft.scale ?? 1);
      const bl = Number(draft.blur || 0);
      const gl = Number(draft.glow ?? 1);
      const op = Number(draft.opacity ?? 1);
      selImg.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${sc})`;
      const filters = [];
      if (bl > 0) filters.push(`blur(${bl}px)`);
      if (gl > 1.05) filters.push(`drop-shadow(0 0 ${Math.round(gl * 8)}px rgba(168,85,247,0.85)) brightness(${(1 + (gl - 1) * 0.12).toFixed(2)})`);
      if (draft.blackSilhouette) filters.push('brightness(0.08) contrast(1.4)');
      selImg.style.filter = filters.join(' ') || 'none';
      selImg.style.opacity = String(op);
    };
    const syncControlsFromDraft = () => {
      const rot = Number(draft.rotation || 0);
      const sc = Number(draft.scale ?? 1);
      const px = Number(draft.parallax ?? 1);
      const off = Number(selectedItem?.id === 'slideleft' ? (draft.x || 0) : (draft.y || 0));
      const gl = Number(draft.glow ?? 1);
      const op = Number(draft.opacity ?? 1);
      const bl = Number(draft.blur || 0);
      if (ctrlRot) ctrlRot.value = String(rot);
      if (ctrlScale) ctrlScale.value = String(sc);
      if (ctrlParallax) ctrlParallax.value = String(px);
      if (ctrlOffset) ctrlOffset.value = String(off);
      if (ctrlGlow) ctrlGlow.value = String(gl);
      if (ctrlOpacity) ctrlOpacity.value = String(op);
      if (ctrlBlur) ctrlBlur.value = String(bl);
      if (valRot) valRot.textContent = rot + '°';
      if (valScale) valScale.textContent = sc.toFixed(2) + '×';
      if (valParallax) valParallax.textContent = px.toFixed(2) + '×';
      if (valOffset) valOffset.textContent = off + 'px';
      if (valGlow) valGlow.textContent = gl.toFixed(1);
      if (valOpacity) valOpacity.textContent = Math.round(op * 100) + '%';
      if (valBlur) valBlur.textContent = bl + 'px';
      pop.querySelectorAll('.rm-fx-ramp-btn').forEach(btn => btn.classList.toggle('is-active', btn.dataset.fxRamp === blurRamp));
    };
    const applyCustomSlidersToCard = () => {
      const allowed = new Set(selectedItem?.ctrls || []);
      if (allowed.has('rot')) draft.rotation = Number(ctrlRot?.value || 0);
      if (allowed.has('scale')) draft.scale = Number(ctrlScale?.value || 1);
      if (allowed.has('parallax')) draft.parallax = Number(ctrlParallax?.value || 1);
      if (allowed.has('offset')) {
        if (selectedItem?.id === 'slideleft') draft.x = Number(ctrlOffset?.value || 0);
        else draft.y = Number(ctrlOffset?.value || 0);
      }
      if (allowed.has('glow')) draft.glow = Number(ctrlGlow?.value || 1);
      if (allowed.has('opacity')) draft.opacity = Number(ctrlOpacity?.value ?? 1);
      if (allowed.has('blur')) draft.blur = Number(ctrlBlur?.value || 0);
      if (allowed.has('ramp')) draft.blurRamp = blurRamp;
      syncControlsFromDraft();
      updateCardPreview();
    };
    syncControlsFromDraft();
    [ctrlRot, ctrlScale, ctrlParallax, ctrlOffset, ctrlGlow, ctrlOpacity, ctrlBlur].forEach(inp => inp?.addEventListener('input', applyCustomSlidersToCard));
    pop.querySelectorAll('.rm-fx-ramp-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        blurRamp = btn.dataset.fxRamp;
        pop.querySelectorAll('.rm-fx-ramp-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        applyCustomSlidersToCard();
      });
    });

    const gridEl = pop.querySelector('.rm-fx-pop-grid');
    const renderItems = (q = '') => {
      const needle = q.trim().toLowerCase();
      gridEl.innerHTML = '';
      fxList.filter(it => !needle || it.label.toLowerCase().includes(needle) || it.kind.toLowerCase().includes(needle)).forEach(it => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rm-fx-card' + (selectedItem?.id === it.id ? ' is-selected' : '');
        b.innerHTML = `
          <div class="rm-fx-card-thumb">
            ${thumbSrc ? `<img src="${thumbSrc}" class="rm-fx-thumb-img is-${it.id}" alt="">` : `<span class="rm-fx-thumb-fallback is-${it.id}">&#10022;</span>`}
          </div>
          <div class="rm-fx-card-meta">
            <span class="rm-fx-card-label">${it.label}</span>
            <small class="rm-fx-card-kind">${it.kind}</small>
          </div>
        `;
        b.addEventListener('click', () => {
          selectedItem = it;
          gridEl.querySelectorAll('.rm-fx-card').forEach(c => c.classList.toggle('is-selected', c === b));
          showRelevantControls(it);
          draft = snapshot ? { ...snapshot } : { rotation: 0, scale: 1, parallax: 1, x: 0, y: 0, glow: 1, opacity: 1, blur: 0 };
          it.apply(draft);
          syncControlsFromDraft();
          updateCardPreview();
          if (!it.ctrls?.length) {
            committed = true;
            if (layerObj) {
              Object.keys(layerObj).forEach(k => { if (!(k in draft)) delete layerObj[k]; });
              Object.assign(layerObj, draft);
              window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime || 0);
            }
            closePop();
          }
        });
        gridEl.appendChild(b);
      });
    };
    renderItems();
    pop.querySelector('.rm-fx-pop-search')?.addEventListener('input', (ev) => renderItems(ev.target.value));
    pop.querySelector('.rm-fx-btn-reset')?.addEventListener('click', () => {
      selectedItem = null;
      blurRamp = 'constant';
      showRelevantControls(null);
      draft = snapshot ? { ...snapshot } : { rotation: 0, scale: 1, parallax: 1, x: 0, y: 0, glow: 1, opacity: 1, blur: 0 };
      syncControlsFromDraft();
      gridEl.querySelectorAll('.rm-fx-card').forEach(c => c.classList.remove('is-selected'));
    });
    pop.querySelector('.rm-fx-btn-apply')?.addEventListener('click', () => {
      committed = true;
      if (layerObj) {
        Object.keys(layerObj).forEach(k => { if (!(k in draft)) delete layerObj[k]; });
        Object.assign(layerObj, draft);
        window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime || 0);
      }
      closePop();
    });
    pop.querySelector('.rm-fx-pop-close')?.addEventListener('click', () => { restoreSnapshot(); closePop(); });
    return;
  }
  if (!e.target.closest('#rm-cutout-fx-popover')) {
    document.body.classList.remove('rm-fx-popover-open');
    document.getElementById('rm-cutout-fx-popover')?.remove();
  }
  const db = e.target.closest('[data-ctx-dim]');
  if (!db) return;
  e.stopPropagation();
  const group = db.closest('.rm-ctx-dim-pill');
  if (group) group.querySelectorAll('.rm-ctx-dim-btn').forEach(b => b.classList.toggle('is-active', b === db));
  window.RegaarderDimensionTransform?.open(db.getAttribute('data-ctx-dim'));
});


function upgradeGenericMediaSlotsToVisualGrid(panel) {
  if (!panel || panel.querySelector('.rg-layer-visual-grid')) return;
  const slots = Array.from(panel.querySelectorAll('.rg-media-card, .rg-media-slot'));
  if (!slots.length) return;

  const section = document.createElement('div');
  section.className = 'rg-inspector-section';
  section.innerHTML = `
    <div class="rg-section-header"><span class="rg-section-title">Scene Layers (${slots.length})</span></div>
    <div class="rg-section-body">
      <div class="rg-layer-actions-row">
        <button type="button" class="rg-layer-hdr-btn is-primary" data-rg-uni-add-layer style="width:100%;">+ Add Layer</button>
      </div>
      <div class="rg-layer-visual-grid"></div>
    </div>
  `;
  const grid = section.querySelector('.rg-layer-visual-grid');

  slots.forEach((slot, idx) => {
    const labelEl = slot.querySelector('.rg-media-title, .rg-ctrl-label, strong, span');
    const label = (labelEl?.textContent || `Layer ${idx + 1}`).replace(/Scene media asset/i, '').trim() || `Layer ${idx + 1}`;
    const imgEl = slot.querySelector('img');
    const src = imgEl?.src || window.topCustomizerState?.primaryUrl || '';
    const fileInp = slot.querySelector('input[type="file"]');

    const card = document.createElement('div');
    card.className = 'rg-layer-card' + (idx === 0 ? ' is-active' : '');
    card.innerHTML = `
      <div class="rg-layer-card-thumb">
        ${src ? `<img src="${src}" alt="${label}">` : `<span class="rg-layer-card-empty">${label}</span>`}
        <button type="button" class="rg-layer-cutout-btn" title="Cutout ${label}">Cutout</button>
        <button type="button" class="rg-layer-replace-btn" title="Replace ${label}">Replace</button>
      </div>
      <div class="rg-layer-card-name">${label}</div>
    `;
    card.querySelector('.rg-layer-replace-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (fileInp) fileInp.click();
      else {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'image/*';
        inp.onchange = () => {
          const f = inp.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          if (window.topCustomizerState) window.topCustomizerState.primaryUrl = url;
          if (typeof window.renderCustomizerFrameAtTime === 'function') window.renderCustomizerFrameAtTime(0);
        };
        inp.click();
      }
    });
    card.querySelector('.rg-layer-cutout-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.openInlineRadialLayerEditor === 'function' && src) {
        window.openInlineRadialLayerEditor(src, label, null, (cutUrl) => {
          if (window.topCustomizerState) window.topCustomizerState.primaryUrl = cutUrl;
          if (typeof window.renderCustomizerFrameAtTime === 'function') window.renderCustomizerFrameAtTime(0);
        });
      }
    });
    grid.appendChild(card);
    slot.style.display = 'none';
  });

  section.querySelector('[data-rg-uni-add-layer]')?.addEventListener('click', () => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      if (window.topCustomizerState) window.topCustomizerState.primaryUrl = url;
      if (typeof window.renderCustomizerFrameAtTime === 'function') window.renderCustomizerFrameAtTime(0);
    };
    inp.click();
  });

  const host = panel.querySelector('#rg-inspector-pane-content') || panel;
  host.prepend(section);
}

setInterval(() => {
  const p = document.getElementById('tpl-modal-layers-panel');
  if (p) upgradeGenericMediaSlotsToVisualGrid(p);
}, 600);

/* ============================================================================
   CLICK-TO-ACT CONTEXTUAL DROPDOWN (#4 — Stage & Storyboard)
   ============================================================================ */
(function initRegaarderClickToAct() {
  const CLICK_TO_ACT_MENUS = {
    media: {
      badge: 'Image',
      items: [
        { id: 'set-background', label: 'Set as Background' },
        { id: 'set-foreground', label: 'Set as Foreground' },
        { id: 'cutout-bg', label: 'Cutout / Remove Background', ai: true },
        { id: 'apply-effects', label: 'Apply Effects' },
        { id: 'animate-item', label: 'Animate (Pan / Dolly / Float)', ai: true },
        { id: 'crop', label: 'Crop' },
        { id: 'replace', label: 'Replace' },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    },
    birds: {
      badge: 'Birds',
      items: [
        { id: 'animate-item', label: 'Animate Flight', ai: true },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    },
    doc: {
      badge: 'Doc',
      items: [
        { id: 'edit-content', label: 'Edit Copy / Headline' },
        { id: 'highlight-line', label: 'Highlight Key Line', ai: true },
        { id: 'set-foreground', label: 'Float Above Background' },
        { id: 'animate-item', label: 'Animate (Slide-In / Paper Tilt)', ai: true },
        { id: 'ai-rewrite', label: 'Summarize or Rewrite via AI', ai: true },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    },
    object3d: {
      badge: '3D',
      items: [
        { id: 'orbit-3d', label: 'Orbit / Tilt 3D Angle' },
        { id: 'change-texture', label: 'Change Texture / Material' },
        { id: 'toggle-rim-light', label: 'Toggle Rim Light / Shadow' },
        { id: 'animate-item', label: 'Animate (3D Spin / Dolly)', ai: true },
        { id: 'ai-sculpt', label: 'Regenerate / Sculpt via AI', ai: true },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'replace', label: 'Replace' },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    },
    text: {
      badge: 'Text',
      items: [
        { id: 'edit-content', label: 'Edit Text' },
        { id: 'style-presets', label: 'Font, Size & Aa Style' },
        { id: 'animate-item', label: 'Animate (Kinetic / Typewriter)', ai: true },
        { id: 'ai-rewrite', label: 'Rewrite / Punch Up Copy', ai: true },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    },
    video: {
      badge: 'Video',
      items: [
        { id: 'trim-clip', label: 'Trim / Slip Clip' },
        { id: 'speed-clip', label: 'Speed (0.5x – 2x)' },
        { id: 'set-background', label: 'Set as Background' },
        { id: 'set-foreground', label: 'Set as PiP / Foreground' },
        { id: 'apply-effects', label: 'Apply Effects' },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'replace', label: 'Replace' },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    },
    sketch: {
      badge: 'Sketch',
      items: [
        { id: 'toggle-reference', label: 'Toggle Reference Trace' },
        { id: 'ai-render-sketch', label: 'AI Render from Sketch', ai: true },
        { id: 'animate-item', label: 'Animate Path (Draw-On)', ai: true },
        { id: 'apply-effects', label: 'Apply Effects' },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'save-template', label: 'Save as Template' },
        { id: 'duplicate', label: 'Copy Layer' },
        { id: 'hide-toggle', label: 'Hide Layer' },
        { id: 'delete', label: 'Remove Layer', danger: true }
      ]
    },
    shape: {
      badge: 'Shape',
      items: [
        { id: 'style-presets', label: 'Fill & Stroke Color' },
        { id: 'apply-effects', label: 'Apply Effects' },
        { id: 'animate-item', label: 'Animate Shape', ai: true },
        { id: 'leave-comment', label: 'Leave AI Comment', ai: true },
        { sep: true },
        { id: 'duplicate', label: 'Copy' },
        { id: 'hide-toggle', label: 'Hide' },
        { id: 'delete', label: 'Remove', danger: true }
      ]
    }
  };

  let activeMenuEl = null;

  function closeMenu() {
    if (activeMenuEl) {
      activeMenuEl.stopMotionPreview?.();
      activeMenuEl.stopStudioFxPreview?.();
      activeMenuEl.remove();
      activeMenuEl = null;
    }
  }

  function switchInspectorTab(tabKey) {
    const shell = document.querySelector('#modal-top-template-customizer .rg-inspector-shell');
    if (!shell) return;
    if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.close === 'function') {
      window.RegaarderAIDirector.close(shell);
    }
    const tabBtn = shell.querySelector(`.rg-inspector-tab[data-tab="${tabKey}"]`);
    if (tabBtn) tabBtn.click();
  }

  function promptAIDirector(promptText) {
    const shell = document.querySelector('#modal-top-template-customizer .rg-inspector-shell');
    if (shell && window.RegaarderAIDirector && typeof window.RegaarderAIDirector.open === 'function') {
      window.RegaarderAIDirector.open(shell);
    }
    const input = document.querySelector('#rg-ai-director-input');
    if (input) {
      input.value = promptText;
      input.focus();
    }
  }

  function defaultExecute(actionId, ctx) {
    const label = ctx.label || 'selected item';
    const toolbar = window.RegaarderContextualToolbar;
    if (actionId === 'add-to-ai-chat') {
      if (window.RegaarderAIDirector && typeof window.RegaarderAIDirector.attachPreviewElement === 'function') {
        window.RegaarderAIDirector.attachPreviewElement(extractPreviewElementContext(ctx.targetEl, ctx));
      }
      return;
    }
    if (actionId === 'apply-effects') return switchInspectorTab('effects');
    if (actionId === 'edit-content' || actionId === 'change-texture') return switchInspectorTab('content');
    if (actionId === 'style-presets' || actionId === 'toggle-rim-light') return switchInspectorTab('look');
    if (actionId === 'orbit-3d' || actionId === 'trim-clip' || actionId === 'speed-clip') return switchInspectorTab('motion');
    if (actionId === 'leave-comment') {
      const stageEl = document.getElementById('tpl-modal-preview-stage-container');
      if (window.RegaarderCommentPins && typeof window.RegaarderCommentPins.togglePinMode === 'function' && stageEl) {
        window.RegaarderCommentPins.togglePinMode(stageEl);
        return;
      }
      return promptAIDirector(`Comment on ${label}: `);
    }
    if (actionId === 'cutout-bg') return promptAIDirector(`Cut out and isolate ${label} (remove background)`);
    if(actionId==='animate-item' && ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id)==='ponzi-minute7-documentary') return switchInspectorTab('motion');
    if (actionId === 'animate-item') return promptAIDirector(`Animate ${label} smoothly`);
    if (actionId === 'ai-rewrite') return promptAIDirector(`Rewrite and tighten ${label}`);
    if (actionId === 'highlight-line') return promptAIDirector(`Highlight the key line in ${label}`);
    if (actionId === 'ai-sculpt') return promptAIDirector(`Sculpt and refine 3D geometry for ${label}`);
    if (actionId === 'ai-render-sketch') return promptAIDirector(`Render ${label} into a polished visual asset`);
    if (actionId === 'set-background' && ctx.targetEl) { ctx.targetEl.style.zIndex = '1'; return; }
    if (actionId === 'set-foreground' && ctx.targetEl) { ctx.targetEl.style.zIndex = '40'; return; }
    if (toolbar && typeof toolbar.executeCommand === 'function') {
      if (ctx.targetEl && typeof toolbar.showForObject === 'function') {
        const rawKey = ctx.targetEl.getAttribute?.('data-object-key') || ctx.targetEl.getAttribute?.('data-object-type') || (ctx.type === 'birds' ? 'birds' : (ctx.type || 'image'));
        toolbar.showForObject({ contextType: 'template', objectKey: rawKey, variant: ctx.type === 'text' ? 'text' : 'media', anchorElement: ctx.targetEl });
      }
      if (actionId === 'duplicate') return toolbar.executeCommand('duplicate');
      if (actionId === 'delete') return toolbar.executeCommand('delete');
      if (actionId === 'crop') return toolbar.executeCommand('crop');
      if (actionId === 'replace') return toolbar.executeCommand('replace');
      if (actionId === 'hide-toggle') return toolbar.executeCommand('hide-toggle');
    }
    if (actionId === 'hide-toggle' && ctx.targetEl) {
      const hid = ctx.targetEl.style.visibility === 'hidden';
      ctx.targetEl.style.visibility = hid ? 'visible' : 'hidden';
    }
  }

  function detectType(el, fallback) {
    if (!el) return fallback || 'media';
    const explicit = (el.getAttribute && (el.getAttribute('data-object-type') || el.getAttribute('data-rg-type'))) || '';
    if (explicit && CLICK_TO_ACT_MENUS[explicit]) return explicit;
    const tag = (el.tagName || '').toLowerCase();
    const cls = String(el.className || '').toLowerCase();
    if (tag === 'video' || cls.includes('video')) return 'video';
    if (cls.includes('3d') || cls.includes('three') || el.getAttribute('data-3d')) return 'object3d';
    if (cls.includes('doc') || cls.includes('article') || cls.includes('editorial') || cls.includes('paper')) return 'doc';
    if (/^h[1-6]$|^p$|^span$/.test(tag) || cls.includes('text') || cls.includes('title') || cls.includes('caption')) return 'text';
    if (tag === 'svg' || cls.includes('shape') || cls.includes('badge')) return 'shape';
    return fallback || 'media';
  }

  function extractPreviewElementContext(el, opts = {}) {
    const stage = document.getElementById('tpl-modal-preview-stage-container');
    const st = window.topCustomizerState || {};
    const titleEl = document.getElementById('tpl-modal-title');
    const tplTitle = titleEl?.textContent?.trim() || st.tplTitle || st.tplId || 'Studio Preview';
    const layerId = el?.getAttribute?.('data-layer-id') || el?.getAttribute?.('data-object-id') || '';
    const rawType = el?.getAttribute?.('data-object-type') || el?.getAttribute?.('data-rg-type') || detectType(el, 'media');
    const cls = String(el?.className || '').toLowerCase();
    const cs = el && el.nodeType === 1 ? window.getComputedStyle(el) : null;
    const zVal = cs ? parseInt(cs.zIndex, 10) || 0 : 0;
    let role = 'Stage Element';
    if (/foreground|cutout/.test(cls) || /foreground|cutout/.test(layerId) || (rawType === 'media' && zVal >= 10)) role = 'Foreground Cutout';
    else if (/background|backdrop|bg/.test(cls) || /background|bg/.test(layerId)) role = 'Background Layer';
    else if (/effect|overlay|ray|glow|grain|smoke/.test(cls) || rawType === 'effect') role = 'Effect / Overlay';
    else if (rawType === 'text') role = 'Text Layer';
    else if (rawType === 'object3d') role = '3D Object';

    const name = opts.label || el?.getAttribute?.('aria-label') || el?.getAttribute?.('alt') || layerId || (el?.tagName === 'IMG' ? 'Cutout Image' : role);
    let dataUrl = '';
    if (el?.tagName === 'IMG' && el.src && el.src.startsWith('data:')) {
      dataUrl = el.src;
    } else if (el?.tagName === 'IMG' && (el.currentSrc || el.src)) {
      dataUrl = el.currentSrc || el.src;
    } else if (stage) {
      const cvs = stage.querySelector('canvas');
      if (cvs) {
        try { dataUrl = cvs.toDataURL('image/jpeg', 0.65); } catch (_) {}
      }
    }
    return {
      name: String(name).slice(0, 64),
      role,
      layerId,
      objectType: rawType,
      templateId: st.tplId || '',
      templateTitle: tplTitle,
      timeSec: Number(st.currentTime || 0).toFixed(1),
      opacity: cs ? cs.opacity : '1',
      zIndex: zVal,
      textContent: rawType === 'text' ? String(el?.textContent || '').trim().slice(0, 120) : '',
      dataUrl
    };
  }

  function open(opts = {}) {
    closeMenu();
    const type = CLICK_TO_ACT_MENUS[opts.type] ? opts.type : detectType(opts.targetEl, 'media');
    const schema = CLICK_TO_ACT_MENUS[type] || CLICK_TO_ACT_MENUS.media;
    const isHidden = opts.targetEl && (opts.targetEl.style?.visibility === 'hidden' || opts.targetEl.dataset?.rgHidden === '1');
    const label = opts.label || (opts.targetEl && (opts.targetEl.getAttribute('aria-label') || opts.targetEl.getAttribute('alt'))) || schema.badge;
    const menuItems = [
      { id: 'add-to-ai-chat', label: '✨ Add to AI Chat', ai: true },
      { sep: true },
      ...schema.items.map(it => it.id === 'hide-toggle' ? { ...it, label: isHidden ? it.label.replace('Hide', 'Show') : it.label } : it)
    ];

    const menu = document.createElement('div');
    menu.className = 'rg-cta-dropdown';
    menu.innerHTML = `
      <div class="rg-cta-header">
        <span class="rg-cta-title">${String(label).replace(/[<>&"]/g, '')}</span>
        <span class="rg-cta-badge">${schema.badge}</span>
      </div>
      <div class="rg-cta-search-wrap">
        <input type="search" class="rg-cta-search" placeholder="Search actions (e.g. zoom, cut)..." aria-label="Search template actions and effects">
      </div>
      <div class="rg-cta-scroll">
      ${menuItems.map((it) => it.sep
        ? '<div class="rg-cta-sep"></div>'
        : `<button type="button" class="rg-cta-item ${it.ai ? 'is-ai' : ''} ${it.danger ? 'is-danger' : ''}" data-cta-id="${it.id}">${it.label}</button>`
      ).join('')}
      </div>
    `;
    const activeTplId = ((typeof topCustomizerState !== 'undefined' ? topCustomizerState : window.topCustomizerState)?.currentTpl?.id) || '';
    const scrollHost = menu.querySelector('.rg-cta-scroll');
    // Phoenix Rise quick layer-depth actions (Bring crowd to front / Send crowd to back)
    const activeCtxData = activeTplId ? (window.tplGetContextualData?.(activeTplId)?.motionEffect || {}) : {};
    if (window.PhoenixRise?.matches?.(activeTplId, activeCtxData) && scrollHost) {
      const depthWrap = document.createElement('div');
      depthWrap.innerHTML = `
        <div class="rg-cta-group-label">Crowd Depth</div>
        <button type="button" class="rg-cta-item" data-phoenix-depth="In Front Only">Bring crowd to front</button>
        <button type="button" class="rg-cta-item" data-phoenix-depth="Behind Only">Send crowd to back</button>
        <button type="button" class="rg-cta-item" data-phoenix-depth="Front + Behind (Video)">Front + Behind (Video)</button>
        <div class="rg-cta-sep"></div>
      `;
      depthWrap.querySelectorAll('[data-phoenix-depth]').forEach(btn => {
        btn.addEventListener('click', ev => {
          ev.stopPropagation();
          const mode = btn.getAttribute('data-phoenix-depth');
          const draft = window.tplGetContextualData?.(activeTplId)?.motionEffect || {};
          window.tplSetContextualData?.(activeTplId, { motionEffect: { ...draft, phoenixCrowdDepth: mode } });
          const sel = document.getElementById('motion-effect-phoenixCrowdDepth');
          if (sel) sel.value = mode;
          const stage = document.getElementById('tpl-modal-preview-stage');
          const root = stage?.querySelector('.motion-template-effect');
          if (stage && root) window.MotionTemplateEffects?.step?.(stage, activeTplId, Number(root.dataset.time || 0));
          closeMenu();
        });
      });
      scrollHost.prepend(depthWrap);
    }
    if (window.RegaarderStudioPreviewFx && scrollHost) {
      scrollHost.appendChild(window.RegaarderStudioPreviewFx.buildContextMenuSection(menu, activeTplId, closeMenu));
    }
    const searchInput = menu.querySelector('.rg-cta-search');
    searchInput?.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      menu.querySelectorAll('.rg-cta-item').forEach((btn) => {
        const match = !q || btn.textContent.toLowerCase().includes(q);
        btn.hidden = !match;
      });
      menu.querySelectorAll('.rg-cta-group-label, .rg-cta-sep').forEach((sep) => {
        sep.hidden = Boolean(q);
      });
    });
    const balance = opts.targetEl?.closest('.b-sheet-asset')?.closest('.tpl-balance');
    const documentMotions = window.DocumentArticleFxEngine?.actions;
    if (balance && documentMotions) {
      const panel = document.createElement('details');
      panel.className = 'rg-cta-document-motions';
      panel.innerHTML = '<summary class="rg-cta-item">Document motion</summary><div>' +
        [...documentMotions, { id: '', label: 'Clear motion' }].map(action =>
          `<button type="button" class="rg-cta-item" data-document-motion="${action.id}">${action.label.replace(/^Add /, '')}</button>`).join('') + '</div>';
      const reveal = () => {
        panel.open = true;
        const height = menu.getBoundingClientRect().height;
        menu.style.top = Math.max(8, Math.min(opts.y, window.innerHeight - height - 8)) + 'px';
      };
      panel.querySelector('summary').addEventListener('mouseenter', reveal);
      panel.addEventListener('mouseleave', () => window.RegaarderBalanceSheet.previewMotion(balance, ''));
      menu.stopMotionPreview = () => window.RegaarderBalanceSheet.previewMotion(balance, '');
      panel.querySelectorAll('button').forEach(button => {
        const id = button.dataset.documentMotion;
        const preview = () => window.RegaarderBalanceSheet.previewMotion(balance, id);
        button.addEventListener('mouseenter', preview);
        button.addEventListener('focus', preview);
        button.addEventListener('click', () => {
          window.tplSetContextualData('balance', { balanceDocumentMotion: id });
          closeMenu();
          window.replayCustomizerMotion?.();
        });
      });
      scrollHost?.prepend(panel);
    }
    document.body.appendChild(menu);
    activeMenuEl = menu;

    const rect = menu.getBoundingClientRect();
    const x = Math.min(window.innerWidth - rect.width - 12, Math.max(12, opts.x || 120));
    const y = Math.min(window.innerHeight - rect.height - 12, Math.max(12, opts.y || 120));
    menu.style.left = `${Math.round(x)}px`;
    menu.style.top = `${Math.round(y)}px`;

    menu.querySelectorAll('[data-cta-id]').forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const actionId = btn.getAttribute('data-cta-id');
        closeMenu();
        if (typeof opts.onAction === 'function') {
          const handled = opts.onAction(actionId, opts);
          if (handled === true) return;
        }
        defaultExecute(actionId, opts);
      };
    });
  }

  document.addEventListener('mousedown', (e) => {
    if (activeMenuEl && !activeMenuEl.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // Wire Preview Stage click-to-act (right-click or click on tagged stage items)
  document.addEventListener('contextmenu', (e) => {
    const stage = e.target.closest('#tpl-modal-preview-stage-container');
    if (!stage || e.target.closest('.rg-ed-root, .rg-comment-pin-badge, .rg-cta-dropdown, .rg-stage-hud')) return;
    e.preventDefault();
    const stageInner = document.getElementById('tpl-modal-preview-stage') || stage;
    const picked = (typeof window._rgPickStageLayerAtPoint === 'function' ? window._rgPickStageLayerAtPoint(stageInner, e.target, e.clientX, e.clientY) : null)
      || e.target.closest('.b-sheet-asset')
      || e.target.closest('[data-object-type], [data-parallax-layer], [data-layer-id], img, video, h1, h2, h3, p, svg, canvas')
      || stage;
    const type = detectType(picked, 'media');
    const rawKey = picked.getAttribute?.('data-object-key') || picked.getAttribute?.('data-object-type') || picked.getAttribute?.('data-parallax-layer') || (type === 'birds' ? 'birds' : (type === 'text' ? 'text' : 'fg'));
    const lbl = picked.getAttribute?.('aria-label') || picked.getAttribute?.('alt') || (type === 'birds' ? 'Birds flock' : 'Cutout / Layer');
    window.RegaarderContextualToolbar?.showForObject?.({
      contextType: 'template',
      objectKey: rawKey,
      label: lbl,
      variant: type === 'text' ? 'text' : 'media',
      anchorElement: picked
    });
    open({ type, label: lbl, targetEl: picked, x: e.clientX, y: e.clientY });
  });

  // Enable drag-to-chat from cutout/stage elements and Scene Layer cards
  document.addEventListener('pointerdown', (e) => {
    const stage = e.target.closest('#tpl-modal-preview-stage-container');
    if (stage) {
      const draggableEl = e.target.closest('[data-layer-id], [data-object-type], img');
      if (draggableEl && !draggableEl.hasAttribute('draggable')) draggableEl.setAttribute('draggable', 'true');
    }
    const layerCard = e.target.closest('.rg-layer-card');
    if (layerCard && !layerCard.hasAttribute('draggable')) layerCard.setAttribute('draggable', 'true');
  });

  document.addEventListener('dragstart', (e) => {
    const layerCard = e.target.closest('.rg-layer-card');
    const stageEl = e.target.closest('#tpl-modal-preview-stage-container [data-layer-id], #tpl-modal-preview-stage-container [data-object-type], #tpl-modal-preview-stage-container img');
    const target = stageEl || layerCard;
    if (!target || !e.dataTransfer) return;
    const label = layerCard?.querySelector('.rg-layer-name, strong, span')?.textContent?.trim();
    const payload = extractPreviewElementContext(target, { label });
    e.dataTransfer.setData('application/x-regaarder-element', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copy';
  });

  window.RegaarderClickToAct = {
    MENUS: CLICK_TO_ACT_MENUS,
    detectType,
    open,
    close: closeMenu
  };
})();

/* ============================================================================
   GRANULAR TEXT ANIMATION & TYPOGRAPHY CONTROLS (#6 — Motion & Look Tabs)
   ============================================================================ */
(function initRegaarderTextControls() {
  const ANIM_PRESETS = [
    { id: 'kinetic', label: 'Kinetic' },
    { id: 'typewriter', label: 'Typewriter' },
    { id: 'reveal', label: 'Reveal' },
    { id: 'pop', label: 'Pop' },
    { id: 'slide-up', label: 'Slide Up' },
    { id: 'fade', label: 'Fade' }
  ];
  const SWATCHES = ['#F5F5F7', '#A78BFA', '#38BDF8', '#FBBF24', '#F87171'];

  const textState = {
    animationStyle: 'kinetic',
    animationSpeed: 1.0,
    color: '#F5F5F7',
    fontSize: 42,
    fontFamily: 'Inter',
    fontWeight: '700',
    letterSpacing: 0,
    textAlign: 'center'
  };

  function applyTextStyleToStage() {
    if (window.topCustomizerState) {
      window.topCustomizerState.textStyle = { ...textState };
    }
    if (window.topCustomizerState?.currentTpl?.id === 'podcast-speaker-split') window.tplSetContextualData?.('podcast-speaker-split', { captionAnimation:textState.animationStyle, captionAnimationSpeed:textState.animationSpeed });
    const stage = document.getElementById('tpl-modal-preview-stage-container');
    if (stage) {
      stage.querySelectorAll('.tpl-text-layer, [data-object-type="text"], .rg-stage-text').forEach((el) => {
        el.style.color = textState.color;
        el.style.fontSize = `${textState.fontSize}px`;
        el.style.fontFamily = textState.fontFamily;
        el.style.fontWeight = textState.fontWeight;
        el.style.letterSpacing = `${textState.letterSpacing}px`;
        el.style.textAlign = textState.textAlign;
        el.setAttribute('data-text-anim', textState.animationStyle);
        el.style.setProperty('--rg-text-anim-speed', `${textState.animationSpeed}`);
      });
    }
    if (typeof window.renderCustomizerFrameAtTime === 'function') {
      try { window.renderCustomizerFrameAtTime(0); } catch (_) {}
    }
  }

  function mountRegaarderTextControls(panes) {
    if (!panes) return;

    if (panes.motion && !panes.motion.querySelector('.rg-text-motion-card')) {
      const motionCard = document.createElement('div');
      motionCard.className = 'rg-text-ctrl-card rg-text-motion-card rg-inspector-section';
      motionCard.innerHTML = `
        <div class="rg-text-ctrl-head">
          <span>Text Animation</span>
          <span style="font-size:11px;color:var(--rg-text-muted);" id="rg-txt-speed-val">${textState.animationSpeed.toFixed(2)}x</span>
        </div>
        <div class="rg-text-anim-grid">
          ${ANIM_PRESETS.map((p) => `<button type="button" class="rg-text-anim-pill ${textState.animationStyle === p.id ? 'is-active' : ''}" data-txt-anim="${p.id}">${p.label}</button>`).join('')}
        </div>
        <div class="rg-text-row">
          <span style="min-width:52px;">Speed</span>
          <input type="range" id="rg-txt-speed" min="0.25" max="3" step="0.05" value="${textState.animationSpeed}" style="flex:1;" />
        </div>
      `;
      panes.motion.prepend(motionCard);

      motionCard.querySelectorAll('[data-txt-anim]').forEach((btn) => {
        btn.addEventListener('click', () => {
          textState.animationStyle = btn.getAttribute('data-txt-anim');
          motionCard.querySelectorAll('[data-txt-anim]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          applyTextStyleToStage();
        });
      });
      const speedInp = motionCard.querySelector('#rg-txt-speed');
      if (speedInp) {
        speedInp.addEventListener('input', (e) => {
          textState.animationSpeed = parseFloat(e.target.value) || 1;
          const lbl = motionCard.querySelector('#rg-txt-speed-val');
          if (lbl) lbl.textContent = `${textState.animationSpeed.toFixed(2)}x`;
          applyTextStyleToStage();
        });
      }
    }

    if (panes.look && !panes.look.querySelector('.rg-text-look-card')) {
      const lookCard = document.createElement('div');
      lookCard.className = 'rg-text-ctrl-card rg-text-look-card rg-inspector-section';
      lookCard.innerHTML = `
        <div class="rg-text-ctrl-head">
          <span>Text Style &amp; Typography</span>
          <span style="font-size:11px;color:var(--rg-text-muted);" id="rg-txt-size-val">${textState.fontSize}px</span>
        </div>
        <div class="rg-text-row">
          <span>Color</span>
          <div class="rg-text-swatch-row">
            ${SWATCHES.map((c) => `<span class="rg-text-swatch ${textState.color === c ? 'is-active' : ''}" data-txt-swatch="${c}" style="background:${c};"></span>`).join('')}
            <input type="color" id="rg-txt-color" value="${textState.color}" style="width:24px;height:24px;border:none;background:none;cursor:pointer;" />
          </div>
        </div>
        <div class="rg-text-row">
          <span style="min-width:52px;">Size</span>
          <input type="range" id="rg-txt-size" min="14" max="120" step="1" value="${textState.fontSize}" style="flex:1;" />
        </div>
        <div class="rg-text-row">
          <span style="min-width:52px;">Font</span>
          <select id="rg-txt-font" class="rg-text-select">
            ${['Inter', 'Space Grotesk', 'Playfair Display', 'JetBrains Mono', 'Oswald'].map((f) => `<option value="${f}" ${textState.fontFamily === f ? 'selected' : ''}>${f}</option>`).join('')}
          </select>
        </div>
        <div class="rg-text-row">
          <span style="min-width:52px;">Weight</span>
          <select id="rg-txt-weight" class="rg-text-select">
            <option value="400">Regular (400)</option>
            <option value="600">SemiBold (600)</option>
            <option value="700" selected>Bold (700)</option>
            <option value="800">ExtraBold (800)</option>
          </select>
        </div>
        <div class="rg-text-row">
          <span style="min-width:52px;">Tracking</span>
          <input type="range" id="rg-txt-spacing" min="-2" max="12" step="0.5" value="${textState.letterSpacing}" style="flex:1;" />
          <span style="min-width:30px;text-align:right;" id="rg-txt-spacing-val">${textState.letterSpacing}px</span>
        </div>
      `;
      panes.look.prepend(lookCard);

      lookCard.querySelectorAll('[data-txt-swatch]').forEach((sw) => {
        sw.addEventListener('click', () => {
          textState.color = sw.getAttribute('data-txt-swatch');
          const picker = lookCard.querySelector('#rg-txt-color');
          if (picker) picker.value = textState.color;
          lookCard.querySelectorAll('[data-txt-swatch]').forEach((s) => s.classList.remove('is-active'));
          sw.classList.add('is-active');
          applyTextStyleToStage();
        });
      });
      lookCard.querySelector('#rg-txt-color')?.addEventListener('input', (e) => {
        textState.color = e.target.value;
        applyTextStyleToStage();
      });
      lookCard.querySelector('#rg-txt-size')?.addEventListener('input', (e) => {
        textState.fontSize = parseInt(e.target.value, 10) || 42;
        const lbl = lookCard.querySelector('#rg-txt-size-val');
        if (lbl) lbl.textContent = `${textState.fontSize}px`;
        applyTextStyleToStage();
      });
      lookCard.querySelector('#rg-txt-font')?.addEventListener('change', (e) => {
        textState.fontFamily = e.target.value;
        applyTextStyleToStage();
      });
      lookCard.querySelector('#rg-txt-weight')?.addEventListener('change', (e) => {
        textState.fontWeight = e.target.value;
        applyTextStyleToStage();
      });
      lookCard.querySelector('#rg-txt-spacing')?.addEventListener('input', (e) => {
        textState.letterSpacing = parseFloat(e.target.value) || 0;
        const lbl = lookCard.querySelector('#rg-txt-spacing-val');
        if (lbl) lbl.textContent = `${textState.letterSpacing}px`;
        applyTextStyleToStage();
      });
    }
  }

  window.mountRegaarderTextControls = mountRegaarderTextControls;
  window.RegaarderTextControls = {
    getState: () => ({ ...textState }),
    setState: (patch = {}) => { Object.assign(textState, patch); applyTextStyleToStage(); },
    mount: mountRegaarderTextControls
  };

  /* Keep --rg-pct synced on every range slider inside #modal-top-template-customizer */
  function syncSliderFill(el) {
    if (!el || el.type !== 'range') return;
    const min = Number.isFinite(parseFloat(el.min)) ? parseFloat(el.min) : 0;
    const max = Number.isFinite(parseFloat(el.max)) ? parseFloat(el.max) : 100;
    const val = Number.isFinite(parseFloat(el.value)) ? parseFloat(el.value) : min;
    const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    el.style.setProperty('--rg-pct', `${pct.toFixed(2)}%`);
  }

  function syncAllModalSliders() {
    const modal = document.getElementById('modal-top-template-customizer');
    if (!modal) return;
    modal.querySelectorAll('input[type="range"]').forEach(syncSliderFill);
  }

  document.addEventListener('input', (e) => {
    if (e.target?.matches?.('#modal-top-template-customizer input[type="range"]')) {
      syncSliderFill(e.target);
    }
  }, true);
  document.addEventListener('change', (e) => {
    if (e.target?.matches?.('#modal-top-template-customizer input[type="range"]')) {
      syncSliderFill(e.target);
    }
  }, true);

  let sliderRaf = 0;
  const modalRoot = document.getElementById('modal-top-template-customizer');
  if (modalRoot && typeof MutationObserver !== 'undefined') {
    const obs = new MutationObserver(() => {
      if (sliderRaf) return;
      sliderRaf = requestAnimationFrame(() => {
        sliderRaf = 0;
        syncAllModalSliders();
      });
    });
    obs.observe(modalRoot, { childList: true, subtree: true });
    syncAllModalSliders();
  }
})();

/* Shared presentation layer. Existing cards, creation actions and editor handlers retain ownership. */
(()=>{
 'use strict';
 const home=document.getElementById('home-templates-discovery'),topbar=document.getElementById('top-nav-bar');
 if(!home||!topbar)return;
 const applyTheme=(mode)=>{
   const isLight=mode==='light';
   document.documentElement.classList.toggle('rm-theme-light',isLight);
   document.body.classList.toggle('rm-theme-light',isLight);
   const btn=document.getElementById('btn-theme-toggle');
   if(btn){
     btn.setAttribute('aria-pressed',String(isLight));
     const sun=btn.querySelector('.rm-icon-sun'),moon=btn.querySelector('.rm-icon-moon');
     if(sun)sun.style.display=isLight?'none':'block';
     if(moon)moon.style.display=isLight?'block':'none';
   }
 };
 const themeParam=new URLSearchParams(window.location.search).get('theme');
 const savedTheme=localStorage.getItem('rm-theme');
 applyTheme(themeParam==='light'||themeParam==='dark'?themeParam:(savedTheme||'dark'));
 document.getElementById('btn-theme-toggle')?.addEventListener('click',()=>{
   const next=document.documentElement.classList.contains('rm-theme-light')?'dark':'light';
   localStorage.setItem('rm-theme',next);
   applyTheme(next);
 });
 const brand=topbar.querySelector('.brand');
 if(brand&&!brand.dataset.rmHomeLink){
   brand.dataset.rmHomeLink='1';
   brand.setAttribute('role','link');
   brand.tabIndex=0;
   const goHome=()=>{window.location.assign(window.rgUrl?window.rgUrl('/'):'/');};
   brand.addEventListener('click',goHome);
   brand.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goHome();}});
 }
 const hero=home.firstElementChild;if(hero){hero.classList.add('rm-library-hero');const syncHeroScroll=()=>{const scrollers=[home,home.parentElement,document.getElementById('main-content-flow'),document.scrollingElement];const top=scrollers.reduce((mx,el)=>(el?Math.max(mx,el.scrollTop||0):mx),window.scrollY||0);hero.classList.toggle('is-scrolled',top>8);};[home,home.parentElement,document.getElementById('main-content-flow'),window].forEach(t=>t&&t.addEventListener&&t.addEventListener('scroll',syncHeroScroll,{passive:true}));syncHeroScroll();}
 const search=document.getElementById('home-template-search-input');
 if(search){
   search.placeholder='Search templates, scenes, motion or ideas…';search.setAttribute('aria-label','Search templates');
   search.parentElement?.parentElement?.classList.add('rm-library-search');
 }
 // Relocate original Create menu into the top of the left vertical rail (Canva-style + Create).
 const rail=document.getElementById('main-nav-rail');
 let create=document.querySelector('.rm-create-menu');
 if(!create){
   create=document.createElement('details');create.className='rm-create-menu';create.innerHTML='<summary><span class="rm-create-plus" aria-hidden="true">＋</span><span class="rail-label">Create</span></summary><div class="rm-create-items"></div>';
   const items=create.querySelector('div');
   for(const id of ['btn-templates-open-editor','btn-top-blank-comp','btn-top-story-prompts','btn-top-assets-tools']){const node=document.getElementById(id);if(node)items.appendChild(node);}
 }
 if(create){
   const summary=create.querySelector('summary');
   if(summary&&!summary.querySelector('.rm-create-plus')){
     summary.innerHTML='<span class="rm-create-plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span class="rail-label">Create</span>';
   }
   if(rail&&create.parentElement!==rail)rail.prepend(create);
 }
 // Use fixed-position flyout coordinates so menus escape #main-nav-rail's overflow-y:auto clipping.
 const positionRailFlyout=(anchor,panel)=>{
   if(!anchor||!panel)return;
   const r=anchor.getBoundingClientRect();
   panel.style.left=(Math.round(r.right)+10)+'px';
   const maxTop=window.innerHeight-Math.min(panel.offsetHeight||280,window.innerHeight-24)-16;
   panel.style.top=Math.max(12,Math.min(Math.round(r.top),maxTop))+'px';
 };
 if(create){
   create.addEventListener('toggle',()=>{if(create.open)positionRailFlyout(create.querySelector('summary'),create.querySelector('.rm-create-items'));});
 }
 document.addEventListener('pointerdown',e=>{
   if(create&&!create.contains(e.target))create.open=false;
   const fm=home.querySelector('.rm-filter-menu');
   if(fm&&fm.open&&!fm.contains(e.target))fm.open=false;
   const sm=document.getElementById('rm-sort-menu');
   if(sm&&sm.open&&!sm.contains(e.target))sm.open=false;
 });
 document.addEventListener('click',e=>{
   if(create&&!create.contains(e.target))create.open=false;
   else if(create&&e.target.closest('button'))create.open=false;
   const fm=home.querySelector('.rm-filter-menu');
   if(fm&&fm.open&&!fm.contains(e.target))fm.open=false;
   const sm=document.getElementById('rm-sort-menu');
   if(sm&&sm.open&&!sm.contains(e.target))sm.open=false;
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(create)create.open=false;const fm=home.querySelector('.rm-filter-menu');if(fm)fm.open=false;const sm=document.getElementById('rm-sort-menu');if(sm)sm.open=false;}});

 const attachHoverAutoClose=(detailsEl)=>{
   if(!detailsEl||detailsEl.dataset.autoCloseBound)return;
   detailsEl.dataset.autoCloseBound='1';
   let closeTimer=null;
   detailsEl.addEventListener('mouseenter',()=>{if(closeTimer){clearTimeout(closeTimer);closeTimer=null;}});
   detailsEl.addEventListener('mouseleave',()=>{
     if(!detailsEl.open)return;
     closeTimer=setTimeout(()=>{detailsEl.open=false;closeTimer=null;},140);
   });
 };

 const sortMenu=document.getElementById('rm-sort-menu');
 if(sortMenu){
   attachHoverAutoClose(sortMenu);
   const sortLabels={recommended:'Recommended','free-first':'Free First','most-liked':'Most Liked',oldest:'Oldest to Newest',newest:'Newest to Oldest',az:'A – Z'};
   const syncSortUI=(mode)=>{
     const sum=document.getElementById('rm-sort-summary');
     if(sum){const textNode=sum.firstChild;if(textNode&&textNode.nodeType===3)textNode.nodeValue=`Sort: ${sortLabels[mode]||'Recommended'} `;}
     sortMenu.querySelectorAll('[data-sort-mode]').forEach(btn=>btn.classList.toggle('is-active',btn.dataset.sortMode===mode));
   };
   let initSort='recommended';
   try{initSort=localStorage.getItem('rg_tpl_sort_v1')||'recommended';}catch(_){}
   window.currentTemplateSort=initSort;
   syncSortUI(initSort);
   sortMenu.addEventListener('click',e=>{
     const btn=e.target.closest('[data-sort-mode]');
     if(!btn)return;
     const mode=btn.dataset.sortMode||'recommended';
     window.currentTemplateSort=mode;
     try{localStorage.setItem('rg_tpl_sort_v1',mode);}catch(_){}
     syncSortUI(mode);
     sortMenu.open=false;
     window.renderHomepageTemplates?.();
   });
 }
 
 let controls=home.querySelector('.rm-library-controls');
 if(!controls){
   const pills=document.getElementById('home-category-pills');
   const filters=document.createElement('details');filters.className='rm-filter-menu';filters.innerHTML='<summary>Filters <span aria-hidden="true">⌄</span></summary>';if(pills)filters.appendChild(pills);
   controls=document.createElement('div');controls.className='rm-library-controls';controls.innerHTML='<div class="rm-library-types" role="tablist" aria-label="Template types"></div>';controls.appendChild(filters);if(hero)hero.after(controls);
 }
 attachHoverAutoClose(controls.querySelector('.rm-filter-menu'));
 // Remove repeated workflow cards; their original actions remain in Create and the rail.
 const shortcuts=hero?.querySelector('[style*="grid-template-columns: repeat(3"]');if(shortcuts)shortcuts.hidden=true;
 const grid=document.getElementById('home-templates-grid'),count=document.getElementById('home-templates-count');
 if(grid)grid.dataset.hydration='pending';
 let selected='all';const tabs=controls.querySelector('.rm-library-types')||controls.firstElementChild;
 const labels={all:'All Templates',full:'Full Videos',scene:'Scenes',effect:'Effects & Layers',overlay:'Overlays',combo:'Combos',element:'Elements',intro:'Intro'};
 if(tabs&&tabs.children.length===0){
   for(const [key,label] of Object.entries(labels)){const button=document.createElement('button');button.type='button';button.role='tab';button.textContent=label;button.dataset.libraryKind=key;button.id='rm-library-tab-'+key;button.setAttribute('aria-controls','home-templates-grid');tabs.appendChild(button);}
 }
 if(grid)grid.setAttribute('role','tabpanel');
 const meta=()=>[...(typeof EFFECT_TEMPLATES_DATA!=='undefined'?EFFECT_TEMPLATES_DATA:[]),...(window.getElementsLibraryTemplate ? [window.getElementsLibraryTemplate()] : [])];
 const comboIds=new Set(['zoom-blur','jani-spin-flash-glitch-reveal','jani-flash-quad-sequence','jani-forbes-fraud-reveal','jani-cross-section-reveal','vane-parallax-pushin','spatial-3d-motion-suite','document-3d-fx-engine','magnates-media-paper-blueprint','kinetic-decode-typewriter','nonlinear-time-flash','subbass-drops-risers','magnates-media-brightness-glow','magnates-media-cc-vignette-dof','spooner-2-5d-photo-parallax','jani-countdown-panic-suite','scam-redaction','deal-term-sheet','investigate-globe','sanctions-embargo-arrows','doc-highlighter-loupe-suite','regaarder-wallet-check-reveal','interview-cutin','fast-cut-montage','teleport-glitch','whoosh-slide','impact-zoom','static-transition','ponzi-minute7-documentary']);
 const isCombo=tpl=>Boolean(tpl&&(tpl.libraryKind==='combo'||comboIds.has(tpl.id)||/combo|suite|sequence/i.test((tpl.title||'')+' '+(tpl.badge||''))));
 const kind=tpl=>{if(tpl.category==='Intro'||tpl.origCategory==='Intro')return 'intro';if(tpl.libraryKind)return tpl.libraryKind;if(/master|\bfull\b/i.test((tpl.title||'')+' '+(tpl.badge||'')))return 'full';if(/scene|chapter|origins|native3d/.test(tpl.id||'')||['Documentary','Business Storytelling'].includes(tpl.category))return 'scene';return 'effect';};
 const fallbackRender=()=>{
   if(!grid)return false;
   const templates=meta().filter(t=>t&&!t.hidden&&t.id&&!grid.querySelector(`[data-template-id="${CSS.escape(String(t.id))}"]`));
   if(!templates.length)return false;
   const fragment=document.createDocumentFragment();
   for(const tpl of templates){
     window.RegaarderEntitlements?.enrichTemplateMetadata?.(tpl);
     const tier=tpl.tier||'free';
     const tierLabel=tpl.packId?'Pack':(tpl.tierLabel||'Free');
     const card=document.createElement('article');card.className='home-tpl-card';card.dataset.templateId=String(tpl.id);card.dataset.tier=tier;card.tabIndex=0;card.setAttribute('role','button');
     const media=document.createElement('div');media.className='home-tpl-media';
     const tierBadge=document.createElement('span');tierBadge.className=`rm-tier-badge rm-tier-badge--${tpl.packId?'pack':tier}`;tierBadge.textContent=tierLabel;media.appendChild(tierBadge);
     const imageUrl=(typeof window.tplGetSnapshot==='function'&&window.tplGetSnapshot(tpl.id))||tpl.defaultImage||tpl.thumbnail||'';
     if(imageUrl){const img=document.createElement('img');img.className='home-tpl-img';img.src=imageUrl;img.alt=tpl.title||tpl.name||'Template preview';img.onerror=()=>{img.onerror=null;img.src='/boardroom_scene_hd_thumb.jpg';};media.appendChild(img);}
     const badge=document.createElement('span');badge.className='home-tpl-badge';badge.textContent=tpl.category||tpl.origCategory||'Template';media.appendChild(badge);
     const content=document.createElement('div');content.className='home-tpl-content';
     const title=document.createElement('h4');title.className='home-tpl-title';title.textContent=tpl.title||tpl.name||'Untitled template';
     const description=document.createElement('p');description.className='home-tpl-desc';description.textContent=tpl.description||'Open this editable motion template.';
     content.append(title,description);
     const tags = window.buildHomepageTemplateTags?.(tpl);
     if (tags) content.appendChild(tags);
     card.append(media,content);
     const open=()=>window.applySelectedHomepageTemplate?.(tpl.id);
     card.addEventListener('click',open);card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}});
     fragment.appendChild(card);
   }
   grid.querySelectorAll('.rm-gallery-skeleton,.rm-library-load-error').forEach(el=>el.remove());
   grid.appendChild(fragment);grid.dataset.hydration='ready';grid.removeAttribute('aria-label');
   console.warn('[Regaarder] Main template renderer did not hydrate the gallery; rendered its template data through the shell fallback.');
   return true;
 };
 const hydrateGallery=()=>{
   if(!grid)return false;
   if(grid.querySelector('.home-tpl-card')){grid.dataset.hydration='ready';return true;}
   try{if(typeof window.renderHomepageTemplates==='function')window.renderHomepageTemplates();}
   catch(error){console.error('[Regaarder] Template gallery render failed:',error);}
   if(grid.querySelector('.home-tpl-card')){grid.dataset.hydration='ready';grid.removeAttribute('aria-label');return true;}
   if(grid.children.length && !grid.querySelector('.rm-gallery-skeleton,.rm-library-load-error')){grid.dataset.hydration='ready';grid.removeAttribute('aria-label');return true;}
   try{if(fallbackRender())return true;}catch(error){console.error('[Regaarder] Template fallback failed:',error);}
   return false;
 };
 const showGalleryLoadError=()=>{
   if(!grid||grid.querySelector('.home-tpl-card'))return;
   grid.dataset.hydration='failed';grid.removeAttribute('aria-label');
   const state=document.createElement('div');state.className='rm-library-load-error';state.setAttribute('role','status');
   const message=document.createElement('p');message.textContent='Templates could not be loaded. Try again.';
   const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';retry.addEventListener('click',()=>{grid.replaceChildren();grid.dataset.hydration='pending';if(!hydrateGallery())showGalleryLoadError();});
   state.append(message,retry);grid.replaceChildren(state);
 };
 function apply(){let visible=0;const templates=meta();if(grid){for(const card of grid.querySelectorAll('.home-tpl-card')){const tpl=templates.find(t=>t.id===card.dataset.templateId)||{id:card.dataset.templateId,title:card.querySelector('h4')?.textContent};const show=selected==='all'||(selected==='overlay'?(typeof window.isOverlayTemplate==='function'&&window.isOverlayTemplate(tpl)):(selected==='combo'?isCombo(tpl):kind(tpl)===selected));card.hidden=!show;if(show)visible++;}}if(tabs){for(const button of tabs.children){const active=button.dataset.libraryKind===selected;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;}}if(grid)grid.setAttribute('aria-labelledby','rm-library-tab-'+selected);if(count)count.textContent=`${visible} ${visible === 1 ? 'template' : 'templates'}`;let empty=home.querySelector('.rm-library-empty');if(!empty&&grid){empty=document.createElement('p');empty.className='rm-library-empty';empty.textContent='No templates in this view. Try another type or adjust your search and filters.';grid.after(empty);}if(empty&&grid)empty.hidden=visible>0||!grid.querySelector('.home-tpl-card');}
 if(tabs){
   tabs.addEventListener('click',e=>{const button=e.target.closest('[data-library-kind]');if(button){selected=button.dataset.libraryKind;apply();}});
   tabs.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const buttons=[...tabs.children],index=buttons.indexOf(document.activeElement),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();buttons[next].focus();});
 }
 if(grid)new MutationObserver(apply).observe(grid,{childList:true});apply();
 hydrateGallery();
 [250,900,2200].forEach((delay,index)=>setTimeout(()=>{if(!hydrateGallery()&&index===2)showGalleryLoadError();},delay));
 // Normalize duration badge text: raw seconds like "1614.6s" / "84.0 sec" → clean M:SS timecode.
 const normalizeDurationBadges=()=>{
   document.querySelectorAll('.home-tpl-time').forEach(el=>{
     if(el.dataset.rmNormDur==='1')return;
     const raw=el.dataset.rmOrigDur||(el.dataset.rmOrigDur=el.textContent.trim());
     const match=raw.match(/^([\d.]+)\s*s(?:ec)?/i);
     if(!match){el.dataset.rmNormDur='1';return;}
     const totalSec=Math.round(parseFloat(match[1]));
     const m=Math.floor(totalSec/60),s=totalSec%60;
     const next=m>0?`${m}:${String(s).padStart(2,'0')}`:`${s}s`;
     if(el.textContent!==next)el.textContent=next;
     el.dataset.rmNormDur='1';
   });
 };
 normalizeDurationBadges();
 if(grid)new MutationObserver(normalizeDurationBadges).observe(grid,{childList:true});
 // Match homepage rail icons to the editor's thin outline icon language (no circles).
 const syncRail=()=>{
   const inEditor=home.style.display==='none';
   document.body.classList.toggle('rm-in-editor',inEditor);
   if(inEditor)return;
   for(const button of rail.querySelectorAll('.rail-btn')){const active=button.dataset.railTab==='templates';if(button.classList.contains('active')!==active)button.classList.toggle('active',active);}
 };
 if(rail){new MutationObserver(syncRail).observe(rail,{attributes:true,attributeFilter:['class'],subtree:true});new MutationObserver(syncRail).observe(home,{attributes:true,attributeFilter:['style']});syncRail();}
 const tplSvg=rail?.querySelector('.rail-btn[data-rail-tab="templates"] svg');
 if(tplSvg){tplSvg.setAttribute('viewBox','0 0 24 24');tplSvg.innerHTML='<path d="M3 3h8v8H3V3zm10 0h8v5h-8V3zM3 13h8v8H3v-8zm10-3h8v11h-8V10z"/>';}

 // Organize left rail: primary items (Create, Templates, Projects, Uploads) + More (...) + bottom Notifications.
 if(rail){
   let moreWrap=rail.querySelector('.rm-rail-more');
   if(!moreWrap){
     const primaryOrder=['templates','projects','all'];
     const primarySet=new Set(primaryOrder);
     const allBtns=[...rail.querySelectorAll(':scope > .rail-btn[data-rail-tab]')];
     const byTab=Object.fromEntries(allBtns.map(b=>[b.dataset.railTab,b]));
     for(const tab of primaryOrder){if(byTab[tab])rail.appendChild(byTab[tab]);}

     const secondary=allBtns.filter(b=>!primarySet.has(b.dataset.railTab));
     {
       moreWrap=document.createElement('details');
       moreWrap.className='rm-rail-more';
       moreWrap.innerHTML='<summary class="rm-rail-action-btn rm-rail-more-btn" title="More tools &amp; layers"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg><span class="rail-label">More</span></summary><div class="rm-rail-more-menu" role="menu"></div>';
       const menu=moreWrap.querySelector('.rm-rail-more-menu');
       secondary.forEach(btn=>menu.appendChild(btn));
       rail.appendChild(moreWrap);
     }
   }
   if(moreWrap&&!moreWrap.dataset.rmWired){
     moreWrap.dataset.rmWired='1';
     const menu=moreWrap.querySelector('.rm-rail-more-menu');
     const settings=document.createElement('button');
     settings.type='button';
     settings.className='rail-btn';
     settings.innerHTML='<span aria-hidden="true">&#9881;</span><span class="rail-label">Settings</span>';
     settings.addEventListener('click',()=>{
       moreWrap.open=false;
       window.RegaarderSettings?.open(moreWrap.querySelector('summary'));
     });
     menu.append(settings);
     moreWrap.addEventListener('toggle',()=>{if(moreWrap.open)positionRailFlyout(moreWrap.querySelector('summary'),menu);});
     moreWrap.querySelector('summary')?.addEventListener('click',e=>{e.stopPropagation();if(create)create.open=false;});
     document.addEventListener('click',e=>{
       if(!moreWrap.contains(e.target))moreWrap.open=false;
       else if(e.target.closest('.rm-rail-more-menu .rail-btn'))moreWrap.open=false;
     });
     document.addEventListener('keydown',e=>{if(e.key==='Escape')moreWrap.open=false;});
   }
   rail.classList.add('rm-ready');

   // Bottom-pinned Real-Time Notifications bell on the rail
   let notifWrap=rail.querySelector('.rm-rail-notif');
   if(!notifWrap){
     notifWrap=document.createElement('details');
     notifWrap.className='rm-rail-notif';
     notifWrap.innerHTML='<summary class="rm-rail-action-btn rm-rail-notif-btn" title="Notifications" aria-label="Notifications"><span class="rm-notif-icon-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg><span class="rm-notif-badge" hidden>0</span></span><span class="rail-label">Alerts</span></summary><div class="rm-rail-notif-menu"><div class="rm-notif-head"><strong>Alerts</strong><button type="button" class="rm-notif-clear" data-notif-read-all>Mark all read</button></div><div class="rm-notif-list"><p class="rm-notif-empty">You\'re all caught up. Live alerts and support updates will appear here.</p></div></div>';
     rail.appendChild(notifWrap);
   }
   if(!notifWrap.dataset.rmWired){
     notifWrap.dataset.rmWired='1';
     notifWrap.addEventListener('toggle',()=>{if(notifWrap.open)positionRailFlyout(notifWrap.querySelector('summary'),notifWrap.querySelector('.rm-rail-notif-menu'));});
     notifWrap.querySelector('summary')?.addEventListener('click',e=>{e.stopPropagation();if(create)create.open=false;const mw=rail.querySelector('.rm-rail-more');if(mw)mw.open=false;});
     document.addEventListener('click',e=>{if(!notifWrap.contains(e.target))notifWrap.open=false;});
     document.addEventListener('keydown',e=>{if(e.key==='Escape')notifWrap.open=false;});
   }

   const notifBadge=notifWrap.querySelector('.rm-notif-badge');
   const notifListEl=notifWrap.querySelector('.rm-notif-list');
   let notifItems=[];
   const esc=(s)=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const renderNotifs=(items,unreadCount)=>{
     notifItems=Array.isArray(items)?items:[];
     const count=typeof unreadCount==='number'?unreadCount:notifItems.filter(n=>!n.read).length;
     document.documentElement.toggleAttribute('data-rg-unread',count>0);
     if(notifBadge){
       notifWrap.querySelector('summary')?.setAttribute('aria-label',count>0 ? `Notifications, ${count} unread` : 'Notifications');
       notifBadge.hidden=count<=0;
     }
     if(!notifListEl)return;
     if(!notifItems.length){
       notifListEl.innerHTML='<p class="rm-notif-empty">You\'re all caught up. Live alerts and support updates will appear here.</p>';
       return;
     }
     notifListEl.innerHTML=notifItems.slice(0,15).map(n=>{
       const t=n.createdAt?new Date(n.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';
       return `<button type="button" class="rm-notif-item ${n.read?'':'is-unread'}" data-notif-id="${esc(n.id)}"><span class="rm-notif-dot"></span><span class="rm-notif-copy"><strong>${esc(n.title)}</strong><span>${esc(n.message)}</span><em>${esc(t)}</em></span></button>`;
     }).join('');
   };
   const markNotifRead=(id)=>{
     fetch('/api/notifications/read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(id?{id}:{})})
       .then(r=>r.json()).then(d=>{if(d?.ok)renderNotifs(d.notifications,d.unreadCount);}).catch(()=>{});
   };
   notifWrap.querySelector('[data-notif-read-all]')?.addEventListener('click',()=>markNotifRead(null));
   notifListEl?.addEventListener('click',e=>{const btn=e.target.closest('[data-notif-id]');if(btn)markNotifRead(btn.dataset.notifId);});
   let activeNotifEs=null;
   const closeNotifStream=()=>{if(activeNotifEs){try{activeNotifEs.close();}catch(_){}activeNotifEs=null;}};
   const isNotifSignedIn=()=>{try{return Boolean(window.RegaarderEntitlements?.getUser?.());}catch(_){return false;}};
   const startNotifStream=()=>{
     if(typeof EventSource==='undefined'||activeNotifEs||!isNotifSignedIn())return;
     fetch('/api/notifications').then(r=>r.json()).then(d=>{if(d?.ok)renderNotifs(d.notifications,d.unreadCount);}).catch(()=>{});
     let errCount=0;
     const es=new EventSource(window.rgUrl?window.rgUrl('/api/notifications/stream'):'/api/notifications/stream');
     activeNotifEs=es;
     es.addEventListener('init',e=>{errCount=0;try{const d=JSON.parse(e.data);renderNotifs(d.notifications,d.unreadCount);}catch(_){}});
     es.addEventListener('notification',e=>{try{const d=JSON.parse(e.data);if(d.item)renderNotifs([d.item,...notifItems.filter(x=>x.id!==d.item.id)],d.unreadCount);}catch(_){}});
     es.addEventListener('sync',e=>{try{const d=JSON.parse(e.data);renderNotifs(d.notifications,d.unreadCount);}catch(_){}});
     es.onerror=()=>{errCount++;if(errCount>=2)closeNotifStream();};
   };
   window.rgStartNotifStream=startNotifStream;
   window.addEventListener('pagehide',closeNotifStream);
   window.addEventListener('beforeunload',closeNotifStream);
   if(document.readyState==='complete')setTimeout(startNotifStream,150);
   else window.addEventListener('load',()=>setTimeout(startNotifStream,150),{once:true});
 }

 // Floating bottom-right Customer Support Module (?)
 if(!document.getElementById('rm-floating-help')){
   const helpWrap=document.createElement('details');
   helpWrap.id='rm-floating-help';
   helpWrap.className='rm-floating-help';
   helpWrap.innerHTML=`
     <summary class="rm-help-fab" title="Help &amp; feedback" aria-label="Help &amp; feedback"><svg class="rm-help-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 1-8 8 8.4 8.4 0 0 1-3.6-.8L4 20l1.5-4.2A8 8 0 1 1 20 11Z"/><path d="M9.6 8.8a2.5 2.5 0 0 1 4.8.9c0 1.6-2.4 1.8-2.4 3.4M12 16h.01"/></svg><span>Help &amp; feedback</span><svg class="rm-help-trace" viewBox="0 0 140 40" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="138" height="38" rx="19" pathLength="100"/></svg></summary>
     <div class="rm-help-popover rm-support-card">
       <div class="rm-support-head">
         <div><strong>Help &amp; feedback</strong><span>Tell us how we can help.</span></div>
         <button type="button" class="rm-support-close" data-support-close aria-label="Close">&times;</button>
       </div>
       <form class="rm-support-form" data-support-form novalidate>
         <label class="rm-support-field"><span>Reply email (optional)</span><div class="rm-support-email-row"><input type="email" id="rm-support-email" name="email" autocomplete="email" placeholder="Add your email"><button type="button" data-support-email-add aria-label="Use another email" title="Use another email">+</button></div></label>
         <label class="rm-support-field"><span>Title</span><input type="text" id="rm-support-title" name="title" placeholder="Summarize your issue" required></label>
         <div class="rm-support-field"><span>Category</span><details class="rm-font-picker rm-support-category"><summary class="rm-font-trigger"><span data-category-label>Bug Report</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m6 9 6 6 6-6"/></svg></summary><div class="rm-support-category-options">${['Bug Report','Feature Request','Render & Export','Account'].map(x=>'<button type="button" class="rm-font-opt" data-category="'+x+'">'+x+'</button>').join('')}</div></details><input type="hidden" id="rm-support-category" name="category" value="Bug Report"></div>
         <label class="rm-support-field"><span>Details</span><textarea id="rm-support-message" name="message" rows="3" placeholder="What happened, or what would you like us to improve?"></textarea></label>
         <div class="rm-support-dropzone" data-support-drop>
           <input type="file" id="rm-support-files" multiple accept="image/*,.pdf,.txt,.log,.json,.zip,.mp4,.mov" hidden>
           <div class="rm-support-tools">
             <button type="button" class="rm-support-attach-btn" data-support-pick><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13l6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l9-9m-5 12 8-8"/></svg> Attach files</button>
             <button type="button" class="rm-support-attach-btn" data-support-record><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4m-3 0h6"/></svg> <span>Record voice note</span></button>
           </div>
           <div class="rm-support-voice" data-support-voice hidden>
             <audio controls aria-label="Voice note playback"></audio>
             <button type="button" class="rm-support-attach-btn" data-support-remove-voice>Remove recording</button>
           </div>
           <div class="rm-support-files" data-support-file-list></div>
         </div>
         <p class="rm-support-status" data-support-status role="status" hidden></p>
         <button type="submit" class="rm-support-submit">Submit ticket →</button>
       </form>
     </div>`;
   document.body.appendChild(helpWrap);
   const form=helpWrap.querySelector('[data-support-form]');
   const replyEmail=helpWrap.querySelector('#rm-support-email');
   let emailEdited=false;
   replyEmail.addEventListener('input',()=>emailEdited=true);
   helpWrap.querySelector('[data-support-email-add]').onclick=()=>{emailEdited=true;replyEmail.value='';replyEmail.focus();};
   helpWrap.addEventListener('toggle',async()=>{if(!helpWrap.open||emailEdited)return;try{const response=await fetch('/api/auth/me',{credentials:'same-origin'});const data=await response.json();if(!emailEdited&&data.authenticated&&data.user?.email)replyEmail.value=data.user.email;}catch{}});
   const category=helpWrap.querySelector('#rm-support-category');
   const categoryMenu=helpWrap.querySelector('.rm-support-category');
   categoryMenu.addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(!button)return;category.value=button.dataset.category;categoryMenu.querySelector('[data-category-label]').textContent=category.value;categoryMenu.open=false;});
   form.addEventListener('reset',()=>{emailEdited=false;queueMicrotask(()=>{categoryMenu.querySelector('[data-category-label]').textContent=category.value;});});

   const fileInput=helpWrap.querySelector('#rm-support-files');
   const fileListEl=helpWrap.querySelector('[data-support-file-list]');
   const dropzone=helpWrap.querySelector('[data-support-drop]');
   const statusEl=helpWrap.querySelector('[data-support-status]');
   let supportFiles=[];
   const recordButton=helpWrap.querySelector('[data-support-record]');
   const voicePanel=helpWrap.querySelector('[data-support-voice]');
   const playback=voicePanel.querySelector('audio');
   let voiceFile, voiceUrl, recorder, recordTimer;
   let recordingPending=false;
   const setSupportStatus=(message,tone='')=>{
     statusEl.textContent=message;
     statusEl.className='rm-support-status '+tone;
     statusEl.hidden=!message;
   };
   const clearVoice=()=>{
     if(voiceUrl)URL.revokeObjectURL(voiceUrl);
     voiceUrl=voiceFile=null;
     playback.removeAttribute('src');
     voicePanel.hidden=true;
   };
   helpWrap.querySelector('[data-support-remove-voice]').onclick=clearVoice;
   recordButton.onclick=async ()=>{
     if(recorder?.state==='recording'){
       recorder.stop();
       return;
     }
     if(recordingPending || recorder)return;
     if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){
       setSupportStatus('Voice recording is unavailable in this browser.','is-err');
       return;
     }
     recordingPending=true;
     recordButton.disabled=true;
     let stream;
     try{
       stream=await navigator.mediaDevices.getUserMedia({audio:true});
       if(!helpWrap.open){
         stream.getTracks().forEach(track=>track.stop());
         return;
       }
       recorder=new MediaRecorder(stream);
       const chunks=[];
       recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
       recorder.onstop=()=>{
         clearTimeout(recordTimer);
         stream.getTracks().forEach(track=>track.stop());
         const type=recorder.mimeType || chunks[0]?.type || 'audio/webm';
         recorder=null;
         recordButton.querySelector('span').textContent='Record voice note';
         if(!chunks.length){
           setSupportStatus('No audio was recorded. Please try again.','is-err');
           return;
         }
         const extension=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';
         clearVoice();
         voiceFile=new File(chunks,'voice-note.'+extension,{type});
         voiceUrl=URL.createObjectURL(voiceFile);
         playback.src=voiceUrl;
         voicePanel.hidden=false;
         setSupportStatus('Voice note ready to review.');
       };
       recorder.start();
       recordButton.querySelector('span').textContent='Stop recording';
       setSupportStatus('Recording… up to two minutes.');
       recordTimer=setTimeout(()=>{if(recorder?.state==='recording')recorder.stop();},120000);
     }catch(_){
       stream?.getTracks().forEach(track=>track.stop());
       recorder=null;
       setSupportStatus('Could not start recording. Check your microphone permissions.','is-err');
     }finally{
       recordingPending=false;
       recordButton.disabled=false;
     }
   };
   helpWrap.addEventListener('toggle',()=>{
     if(!helpWrap.open && recorder?.state==='recording')recorder.stop();
   });

   const renderFiles=()=>{
     if(!fileListEl)return;
     fileListEl.innerHTML=supportFiles.map((f,idx)=>{
       const isImg=/^image\//i.test(f.type||'');
       const thumb=isImg?`<img src="${URL.createObjectURL(f)}" alt="">`:'';
       return `<span class="rm-support-file-chip">${thumb}<span>${f.name.replace(/[<>&"]/g,'')}</span><button type="button" data-remove-file="${idx}" aria-label="Remove">&times;</button></span>`;
     }).join('');
   };
   const addFiles=(files)=>{for(const f of files)if(supportFiles.length<10)supportFiles.push(f);renderFiles();};
   helpWrap.querySelector('[data-support-close]')?.addEventListener('click',()=>{helpWrap.open=false;});
   helpWrap.querySelector('[data-support-pick]')?.addEventListener('click',()=>fileInput?.click());
   fileInput?.addEventListener('change',()=>{addFiles(Array.from(fileInput.files||[]));fileInput.value='';});
   fileListEl?.addEventListener('click',e=>{const rm=e.target.closest('[data-remove-file]');if(rm){supportFiles.splice(Number(rm.dataset.removeFile),1);renderFiles();}});
   dropzone?.addEventListener('dragover',e=>{e.preventDefault();dropzone.classList.add('is-dragover');});
   dropzone?.addEventListener('dragleave',()=>dropzone.classList.remove('is-dragover'));
   dropzone?.addEventListener('drop',e=>{e.preventDefault();dropzone.classList.remove('is-dragover');addFiles(Array.from(e.dataTransfer?.files||[]));});
   form?.addEventListener('submit',async e=>{
     e.preventDefault();
     const title=helpWrap.querySelector('#rm-support-title')?.value.trim()||'';
     const category=helpWrap.querySelector('#rm-support-category')?.value||'General';
     const email=helpWrap.querySelector('#rm-support-email')?.value.trim()||'';
     const message=helpWrap.querySelector('#rm-support-message')?.value.trim()||'';
     if(!title){statusEl.textContent='Please enter a title first.';statusEl.className='rm-support-status is-err';statusEl.hidden=false;return;}
     if(recordingPending || recorder){
       setSupportStatus('Finish recording before submitting.','is-err');
       return;
     }
     if(voiceFile && supportFiles.length>=10){
       setSupportStatus('Remove one file to include the voice note. Tickets allow up to 10 attachments.','is-err');
       return;
     }
     const submitBtn=form.querySelector('.rm-support-submit');
     submitBtn.disabled=true;submitBtn.textContent='Sending…';
     try{
       const fd=new FormData();
       fd.append('title',title);fd.append('category',category);fd.append('email',email);fd.append('message',message);
       supportFiles.forEach(f=>fd.append('attachments',f));
       if(voiceFile)fd.append('attachments',voiceFile);
       const res=await fetch('/api/support/tickets',{method:'POST',body:fd});
       const data=await res.json();
       if(!res.ok||!data.ok)throw new Error(data.error||'Failed to submit ticket');
       statusEl.textContent=`Ticket ${data.ticket.id} sent! Live alert added.`;
       statusEl.className='rm-support-status is-ok';statusEl.hidden=false;
       form.reset();supportFiles=[];clearVoice();renderFiles();
     }catch(err){
       statusEl.textContent=err.message||'Could not submit ticket.';
       statusEl.className='rm-support-status is-err';statusEl.hidden=false;
     }finally{
       submitBtn.disabled=false;submitBtn.textContent='Submit Ticket';
     }
   });
   document.addEventListener('click',e=>{if(!helpWrap.contains(e.target))helpWrap.open=false;});
   document.addEventListener('keydown',e=>{if(e.key==='Escape')helpWrap.open=false;});
 }

 // Visual Preview Cards for Studio Inspector Backdrop Style & Stage Overlay Effect
 function mountVisualSelectCards(selectId,items){
   const sel=document.getElementById(selectId);
   if(!sel||sel.dataset.rmVisualCards)return;
   sel.dataset.rmVisualCards='true';
   sel.classList.add('rm-visual-select-hidden');
   const grid=document.createElement('div');
   grid.className='rm-visual-card-grid';
   grid.innerHTML=items.map(it=>`<button type="button" class="rm-visual-card ${sel.value===it.value?'is-active':''}" data-val="${it.value}" title="${it.label}"><div class="rm-visual-thumb" style="${it.bg}"></div><span>${it.label}</span></button>`).join('');
   sel.after(grid);
   const sync=()=>{for(const b of grid.querySelectorAll('.rm-visual-card')){const active=b.dataset.val===sel.value;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));}};
   grid.addEventListener('click',e=>{
     const btn=e.target.closest('.rm-visual-card');
     if(!btn)return;
     sel.value=btn.dataset.val;
     sel.dispatchEvent(new Event('change',{bubbles:true}));
     sync();
   });
   sel.addEventListener('change',sync);
   sync();
   window.tplMountVisualPicker?.(grid,[...grid.querySelectorAll('.rm-visual-card')],{placeholder:'Choose a backdrop'});
 }
 mountVisualSelectCards('stage-bg-mode-select',[
   {value:'cyber_grid',label:'Cyber Set',bg:'background:linear-gradient(180deg,#090d1a 0%,#141a33 60%,#1e1b4b 100%),repeating-linear-gradient(90deg,rgba(139,92,246,.22) 0 1px,transparent 1px 10px);'},
   {value:'solid_black',label:'Solid Black',bg:'background:#050508;'},
   {value:'none',label:'Transparent',bg:'background:repeating-conic-gradient(#242636 0% 25%,#141622 0% 50%) 50%/10px 10px;'},
   {value:'color',label:'Studio Tint',bg:'background:linear-gradient(135deg,#1e1b4b,#312e81);'},
   {value:'vox_cream',label:'Cream Doc',bg:'background:linear-gradient(135deg,#f5efe2,#e7decb);'}
 ]);
 (function mountMultiOverlayCards(){
   const sel=document.getElementById('stage-fx-select');
   if(!sel||sel.dataset.rmVisualCards)return;
   sel.dataset.rmVisualCards='true';
   sel.classList.add('rm-visual-select-hidden');
   const items=[
     {value:'none',label:'Clean',bg:'background:#0d0e16;'},
     {value:'grid',label:'3D Grid',bg:'background:linear-gradient(180deg,#090c18 20%,#1e1b4b 100%),repeating-linear-gradient(90deg,rgba(96,165,250,.28) 0 1px,transparent 1px 9px);'},
     {value:'particles',label:'Embers',bg:'background:radial-gradient(circle at 30% 60%,#f97316 0%,transparent 35%),radial-gradient(circle at 70% 35%,#fb923c 0%,transparent 30%),#120c0a;'},
     {value:'silhouette',label:'Silhouette',bg:'background:radial-gradient(circle at 50% 45%,#334155 0%,#05060a 70%);'}
   ];
   const grid=document.createElement('div');
   grid.className='rm-visual-card-grid';
   grid.innerHTML=items.map(it=>`<button type="button" class="rm-visual-card" data-val="${it.value}" title="${it.label}"><div class="rm-visual-thumb" style="${it.bg}"></div><span>${it.label}</span></button>`).join('');
   sel.after(grid);
   const sync=()=>{
     const fs=window.fxState;
     const g=fs?!!fs.grid?.enabled:sel.value==='grid';
     const p=fs?!!fs.particles?.enabled:sel.value==='particles';
     const s=fs?!!fs.silhouette?.enabled:sel.value==='silhouette';
     const none=!g&&!p&&!s;
     for(const b of grid.querySelectorAll('.rm-visual-card')){
       const v=b.dataset.val;
       const active=(v==='none'&&none)||(v==='grid'&&g)||(v==='particles'&&p)||(v==='silhouette'&&s);
       b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));
     }
   };
   window.syncStageFxVisualCards=sync;
   grid.addEventListener('click',e=>{
     const btn=e.target.closest('.rm-visual-card');
     if(!btn)return;
     const v=btn.dataset.val;
     if(typeof window.toggleStageOverlayEffect==='function'){
       window.toggleStageOverlayEffect(v);
     }else{
       sel.value=v;
       sel.dispatchEvent(new Event('change',{bubbles:true}));
     }
     sync();
   });
   sel.addEventListener('change',sync);
   sync();
   window.tplMountVisualPicker?.(grid,[...grid.querySelectorAll('.rm-visual-card')],{multiple:true,animated:choice=>choice.dataset.val==='particles'});
 })();

 // Custom Live-Font Picker for #text-font
 (function initLiveFontPicker(){
   const sel=document.getElementById('text-font');
   if(!sel||sel.dataset.rmFontPicker)return;
   sel.dataset.rmFontPicker='true';
   sel.classList.add('rm-visual-select-hidden');
   const wrap=document.createElement('details');
   wrap.className='rm-font-picker';
   const options=[...sel.options].map(o=>({value:o.value,label:o.textContent}));
   const getLabel=(val)=>options.find(o=>o.value===val)?.label||options[0]?.label||'Inter';
   wrap.innerHTML=`
     <summary class="rm-font-trigger"><span class="rm-font-preview" style="font-family:${sel.value}">${getLabel(sel.value)}</span><span aria-hidden="true">⌄</span></summary>
     <div class="rm-font-menu">${options.map(o=>`<button type="button" class="rm-font-opt ${o.value===sel.value?'is-active':''}" data-val="${o.value.replace(/"/g,'&quot;')}" style="font-family:${o.value}"><span>Aa</span><em>${o.label}</em></button>`).join('')}</div>`;
   sel.after(wrap);
   const triggerSpan=wrap.querySelector('.rm-font-preview');
   const menuEl=wrap.querySelector('.rm-font-menu');
   wrap.addEventListener('toggle',()=>{
     if(wrap.open&&menuEl){
       const r=wrap.getBoundingClientRect();
       menuEl.style.left=Math.max(12,Math.round(r.left-246))+'px';
       menuEl.style.top=Math.max(12,Math.min(Math.round(r.top),window.innerHeight-260))+'px';
     }
   });
   const sync=()=>{
     if(triggerSpan){triggerSpan.textContent=getLabel(sel.value);triggerSpan.style.fontFamily=sel.value;}
     wrap.querySelectorAll('.rm-font-opt').forEach(b=>b.classList.toggle('is-active',b.dataset.val===sel.value));
   };
   wrap.querySelectorAll('.rm-font-opt').forEach(btn=>{
     btn.addEventListener('click',()=>{
       sel.value=btn.dataset.val;
       sel.dispatchEvent(new Event('change',{bubbles:true}));
       wrap.open=false;sync();
     });
   });
   sel.addEventListener('change',sync);
   document.addEventListener('click',e=>{if(!wrap.contains(e.target))wrap.open=false;});
   // Convert Export Modal Resolution, FPS & Bitrate presets into custom Regaarder dropdowns + compact 2x2 grid arrangement
   const exportModal=document.getElementById('export-studio-modal');
   if(exportModal&&!exportModal.dataset.rmDropdowns){
     exportModal.dataset.rmDropdowns='true';
     exportModal.querySelectorAll('.export-card-option').forEach(card=>{
       const sub=card.querySelector('.export-card-sub')?.textContent?.trim();
       if(sub&&!card.title)card.title=sub;
     });
     const buildCustomSelect=(btns,onPick)=>{
       const wrap=document.createElement('div');
       wrap.className='rm-custom-select';
       const trigger=document.createElement('button');
       trigger.type='button';
       trigger.className='rm-custom-select-trigger';
       const activeBtn=btns.find(b=>b.classList.contains('active'))||btns[0];
       const labelSpan=document.createElement('span');
       labelSpan.className='rm-custom-select-label';
       labelSpan.textContent=activeBtn?activeBtn.textContent.trim():'';
       const chev=document.createElementNS('http://www.w3.org/2000/svg','svg');
       chev.setAttribute('viewBox','0 0 16 16');
       chev.setAttribute('class','rm-custom-select-chev');
       chev.innerHTML='<path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z" fill="currentColor"/>';
       trigger.append(labelSpan,chev);
       const menu=document.createElement('div');
       menu.className='rm-custom-select-menu';
       btns.forEach((b,idx)=>{
         const opt=document.createElement('button');
         opt.type='button';
         opt.className='rm-custom-select-opt'+(b.classList.contains('active')?' is-selected':'');
         opt.textContent=b.textContent.trim();
         opt.addEventListener('click',e=>{
           e.stopPropagation();
           b.click();
           labelSpan.textContent=b.textContent.trim();
           menu.querySelectorAll('.rm-custom-select-opt').forEach((o,j)=>o.classList.toggle('is-selected',j===idx));
           wrap.classList.remove('is-open');
           if(onPick)onPick(b);
         });
         menu.appendChild(opt);
       });
       trigger.addEventListener('click',e=>{
         e.stopPropagation();
         const wasOpen=wrap.classList.contains('is-open');
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
         if(!wasOpen)wrap.classList.add('is-open');
       });
       wrap.append(trigger,menu);
       return{wrap,labelSpan,menu};
     };
     exportModal.querySelectorAll('.export-two-col .export-form-group > div').forEach(grid=>{
       const btns=[...grid.querySelectorAll('button')];
       if(!btns.length)return;
       grid.classList.add('rm-visual-select-hidden');
       grid.after(buildCustomSelect(btns).wrap);
     });
     const twoCol=exportModal.querySelector('.export-two-col');
     const presetGrid=exportModal.querySelector('.export-bitrate-presets');
     const codecGroup=exportModal.querySelector('.export-codec-toggle')?.closest('.export-form-group');
     if(twoCol&&presetGrid&&codecGroup){
       const presetBtns=[...presetGrid.querySelectorAll('button')];
       if(presetBtns.length){
         presetGrid.classList.add('rm-visual-select-hidden');
         const qualityGroup=document.createElement('div');
         qualityGroup.className='export-form-group';
         const lbl=document.createElement('label');
         lbl.className='export-section-label';
         lbl.textContent='Quality Preset';
         const qSelect=buildCustomSelect(presetBtns);
         qualityGroup.append(lbl,qSelect.wrap);
         const settingsRow=document.createElement('div');
         settingsRow.className='rm-export-settings-row';
         twoCol.after(settingsRow);
         settingsRow.append(qualityGroup,codecGroup);
         const slider=exportModal.querySelector('#export-bitrate-slider');
         if(slider){
           slider.addEventListener('input',()=>{
             const active=presetBtns.find(b=>b.classList.contains('active'));
             qSelect.labelSpan.textContent=active?active.textContent.trim():`Custom (${slider.value}M)`;
           });
         }
       }
     }
     document.addEventListener('click',e=>{
       if(!e.target.closest?.('.rm-custom-select')){
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
       }
     });
     document.getElementById('btn-export-modal-share')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
     document.getElementById('btn-top-share-project')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
   }

   // Unified Canva-style flat Share Popover (#modal-global-share-project) with Access Levels & Online/Offline Sync
   const shareModal=document.getElementById('modal-global-share-project');
   const shareBox=shareModal?.querySelector('.vector-modal-box');
   if(shareModal&&shareBox&&!shareModal.dataset.rmCanvaShare){
     shareModal.dataset.rmCanvaShare='true';
     const hiddenLink=document.getElementById('input-global-share-link');
     if(hiddenLink)hiddenLink.style.display='none';

     const ACCESS_LEVELS=[
       {id:'private',label:'Only you can access',desc:'Restricted to invited collaborators',locked:true},
       {id:'view',label:'Can view',desc:'Anyone with the link can view renders',locked:false},
       {id:'preview',label:'Can preview',desc:'Anyone with the link can preview playback',locked:false},
       {id:'comment',label:'Can review & comment',desc:'Preview and leave timeline notes',locked:false},
       {id:'edit',label:'Can collaborate & edit',desc:'Full editing access to scenes & layers',locked:false}
     ];
     const ROLE_LABELS={view:'Can view',preview:'Can preview',comment:'Can comment',edit:'Can edit'};
     const STORAGE_PREFIX='rg_project_access_v1:';
     const getProjectId=()=>String(window._currentProjectId||new URLSearchParams(window.location.search).get('project')||'default_project');
     const getStorageKey=(pid)=>STORAGE_PREFIX+pid;

     const readLocalAccess=(pid)=>{
       try{
         const raw=localStorage.getItem(getStorageKey(pid));
         if(raw){
           const p=JSON.parse(raw);
           if(p&&typeof p==='object'){
             return {
               projectId:pid,
               accessLevel:p.accessLevel||'private',
               collaborators:Array.isArray(p.collaborators)?p.collaborators:[],
               updatedAt:Number(p.updatedAt)||0,
               pendingSync:Boolean(p.pendingSync)
             };
           }
         }
       }catch(_){}
       return {projectId:pid,accessLevel:'private',collaborators:[],updatedAt:0,pendingSync:false};
     };

     const writeLocalAccess=(state)=>{
       try{localStorage.setItem(getStorageKey(state.projectId),JSON.stringify(state));}catch(_){}
     };

     let state=readLocalAccess(getProjectId());
     let syncStatus=navigator.onLine?(state.pendingSync?'pending':'synced'):'offline';

     shareBox.innerHTML=`
       <div class="rm-share-header">
         <div style="display:flex;align-items:center;gap:8px;">
           <h4>People with access</h4>
           <button type="button" class="rm-share-sync-pill" id="rm-share-sync-pill" title="Click to sync access settings">
             <span class="rm-share-sync-dot"></span>
             <span id="rm-share-sync-text">Synced</span>
           </button>
         </div>
         <button type="button" class="rm-share-close" aria-label="Close">&#x2715;</button>
       </div>
       <div class="rm-share-search">
         <input type="email" required id="rm-share-invite-input" aria-label="Recipient email" placeholder="Regaarder account email">
         <button type="button" class="rm-share-invite-btn" id="rm-share-invite-submit">Share copy</button>
       </div>
       <div id="rm-share-copy-status" role="status"></div>
       <div class="rm-share-avatars" id="rm-share-avatars-bar">
         <div class="rm-share-avatar" title="You (Owner)">R</div>
         <button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>
       </div>
       <div class="rm-share-collab-list" id="rm-share-collab-list"></div>
       <div style="font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;">Access level</div>
       <div class="rm-share-access-wrap">
         <button type="button" class="rm-share-access-row" id="rm-share-access-toggle" aria-expanded="false">
           <span class="rm-share-access-left">
             <svg id="rm-share-access-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5V4.5a2 2 0 1 0-4 0V6h4Z"/></svg>
             <span id="rm-share-access-label">Only you can access</span>
           </span>
           <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"/></svg>
         </button>
         <div class="rm-share-access-menu" id="rm-share-access-menu">
           ${ACCESS_LEVELS.map(opt=>`
             <button type="button" class="rm-share-access-option" data-access-level="${opt.id}">
               <strong>${opt.label}</strong>
               <span>${opt.desc}</span>
             </button>
           `).join('')}
         </div>
       </div>
       <button type="button" class="rm-share-copy-btn" id="btn-copy-share-link">
         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M6.354 5.5H4a3 3 0 0 0 0 6h3a3 3 0 0 0 2.83-4H9c-.086 0-.17.01-.25.031A2 2 0 0 1 7 10.5H4a2 2 0 1 1 0-4h1.535c.218-.376.495-.714.82-1Z"/><path d="M9 5.5a3 3 0 0 0-2.83 4h1.098A2 2 0 0 1 9 6.5h3a2 2 0 1 1 0 4h-1.535a4.02 4.02 0 0 1-.82 1H12a3 3 0 1 0 0-6H9Z"/></svg>
         <span>Copy link</span>
       </button>
       <div class="rm-share-divider"></div>
       <div class="rm-share-actions-grid">
         <button type="button" class="rm-share-circle-action" data-share-act="download">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M5 20h14v-2H5v2zm7-16v8.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V4h1z"/></svg></div>
           <span>Download</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="public">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></div>
           <span>Public link</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="youtube">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="#f87171"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg></div>
           <span>YouTube</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="tiktok">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f472b6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.29 1.76-.23.77-.14 1.62.24 2.33.43.77 1.22 1.34 2.08 1.51.81.18 1.68.07 2.41-.33.72-.37 1.25-1.05 1.41-1.84.11-.64.1-1.3.1-1.95V.02z"/></svg></div>
           <span>TikTok</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="twitter">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="#e2e8f0"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
           <span>X / Twitter</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="whatsapp">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#4ade80"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2Z"/></svg></div>
           <span>WhatsApp</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="embed">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#c4b5fd" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg></div>
           <span>Embed</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="template">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></div>
           <span>Template</span>
         </button>
       </div>`;
     if(hiddenLink)shareBox.appendChild(hiddenLink);

     const updateSyncBadge=()=>{
       const pill=shareBox.querySelector('#rm-share-sync-pill');
       const txt=shareBox.querySelector('#rm-share-sync-text');
       if(!pill||!txt)return;
       pill.classList.remove('is-offline','is-pending','is-syncing');
       if(!navigator.onLine){
         syncStatus='offline';
         pill.classList.add('is-offline');
         txt.textContent=state.pendingSync?'Offline · Pending sync':'Offline · Saved';
       }else if(syncStatus==='syncing'){
         pill.classList.add('is-syncing');
         txt.textContent='Syncing...';
       }else if(state.pendingSync){
         pill.classList.add('is-pending');
         txt.textContent='Pending sync';
       }else{
         syncStatus='synced';
         txt.textContent='Synced';
       }
     };

     const renderAccessUI=()=>{
       const current=ACCESS_LEVELS.find(a=>a.id===state.accessLevel)||ACCESS_LEVELS[0];
       const lbl=shareBox.querySelector('#rm-share-access-label');
       if(lbl)lbl.textContent=current.label;
       shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
         opt.classList.toggle('is-active',opt.dataset.accessLevel===current.id);
       });

       if(hiddenLink){
         const origin=window.location.origin||'https://magnates.studio';
         hiddenLink.value=`${origin}/?project=${encodeURIComponent(state.projectId)}&access=${encodeURIComponent(current.id)}`;
       }

       const avatarsBar=shareBox.querySelector('#rm-share-avatars-bar');
       if(avatarsBar){
         const collabAvatars=state.collaborators.slice(0,5).map(c=>{
           const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
           const roleText=ROLE_LABELS[c.role]||c.role;
           return `<div class="rm-share-avatar" style="background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);" title="${c.email} (${roleText})">${ch}</div>`;
         }).join('');
         avatarsBar.innerHTML=`<div class="rm-share-avatar" title="You (Owner)">R</div>${collabAvatars}<button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>`;
         avatarsBar.querySelector('.rm-share-avatar-add')?.addEventListener('click',()=>{
           shareBox.querySelector('#rm-share-invite-input')?.focus();
         });
       }

       const listEl=shareBox.querySelector('#rm-share-collab-list');
       if(listEl){
         if(!state.collaborators.length){
           listEl.innerHTML='';
         }else{
           listEl.innerHTML=state.collaborators.map((c,idx)=>{
             const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
             return `<div class="rm-share-collab-row" data-collab-idx="${idx}">
               <div class="rm-share-collab-info">
                 <div class="rm-share-avatar" style="width:24px;height:24px;font-size:10px;background:rgba(59,130,246,0.25);">${ch}</div>
                 <div class="rm-share-collab-meta">
                   <span class="rm-share-collab-name">${c.email}</span>
                   <span class="rm-share-collab-sub">${state.pendingSync&&!navigator.onLine?'Queued offline':'Collaborator'}</span>
                 </div>
               </div>
               <select class="rm-share-role-select" data-collab-role="${idx}" aria-label="Access level for ${c.email}">
                 <option value="view" ${c.role==='view'?'selected':''}>Can view</option>
                 <option value="preview" ${c.role==='preview'?'selected':''}>Can preview</option>
                 <option value="comment" ${c.role==='comment'?'selected':''}>Can comment</option>
                 <option value="edit" ${c.role==='edit'?'selected':''}>Can edit</option>
                 <option value="remove">Remove</option>
               </select>
             </div>`;
           }).join('');
           listEl.querySelectorAll('[data-collab-role]').forEach(sel=>{
             sel.addEventListener('change',()=>{
               const idx=Number(sel.dataset.collabRole);
               if(sel.value==='remove'){
                 state.collaborators.splice(idx,1);
               }else if(state.collaborators[idx]){
                 state.collaborators[idx].role=sel.value;
               }
               commitAccessChange();
             });
           });
         }
       }
       updateSyncBadge();
     };

     const pushAccessToServer=async(forceSync=false)=>{
       if(!navigator.onLine){
         updateSyncBadge();
         return;
       }
       syncStatus='syncing';
       updateSyncBadge();
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(state.projectId)}/access`,{
           method:'PUT',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({
             accessLevel:state.accessLevel,
             collaborators:state.collaborators,
             clientUpdatedAt:state.updatedAt||Date.now(),
             forceSync
           })
         });
         if(!res.ok)throw new Error(`HTTP ${res.status}`);
         const data=await res.json();
         if(data&&data.success){
           state={
             projectId:state.projectId,
             accessLevel:data.accessLevel||state.accessLevel,
             collaborators:Array.isArray(data.collaborators)?data.collaborators:state.collaborators,
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           syncStatus='synced';
           renderAccessUI();
         }
       }catch(_){
         state.pendingSync=true;
         writeLocalAccess(state);
         syncStatus=navigator.onLine?'pending':'offline';
         updateSyncBadge();
       }
     };

     const pullAccessFromServer=async()=>{
       const pid=getProjectId();
       state=readLocalAccess(pid);
       renderAccessUI();
       if(!navigator.onLine)return;
       if(state.pendingSync){
         await pushAccessToServer(false);
         return;
       }
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(pid)}/access`);
         if(!res.ok)return;
         const data=await res.json();
         if(data&&data.success&&Number(data.updatedAt)>state.updatedAt){
           state={
             projectId:pid,
             accessLevel:data.accessLevel||'private',
             collaborators:Array.isArray(data.collaborators)?data.collaborators:[],
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           renderAccessUI();
         }
       }catch(_){
         updateSyncBadge();
       }
     };

     const commitAccessChange=()=>{
       state.updatedAt=Date.now();
       state.pendingSync=true;
       writeLocalAccess(state);
       renderAccessUI();
       void pushAccessToServer(true);
     };

     const addCollaboratorFromInput=async()=>{
       const input=shareBox.querySelector('#rm-share-invite-input');
       const button=shareBox.querySelector('#rm-share-invite-submit');
       const status=shareBox.querySelector('#rm-share-copy-status');
       if(button.disabled || !input.reportValidity())return;
       button.disabled=true;
       status.textContent='Sharing copy…';
       try{
         const snapshot=getSerializableClips();
         snapshot.projectName=getCurrentProjectName();
         const response=await fetch('/api/cloud/projects/share-copy',{
           method:'POST',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({email:input.value,snapshot})
         });
         const result=await response.json();
         if(!response.ok || !result.success)throw new Error(result.error || 'Could not share the project.');
         input.value='';
         status.textContent='Copy saved to the recipient’s cloud projects.';
       }catch(error){
         status.textContent=error.message;
       }finally{
         button.disabled=false;
       }
     };

     shareBox.querySelector('.rm-share-close')?.addEventListener('click',()=>window.closeGlobalShareModal?.());
     shareBox.querySelector('#rm-share-sync-pill')?.addEventListener('click',()=>void pushAccessToServer(true));
     shareBox.querySelector('#rm-share-invite-submit')?.addEventListener('click',addCollaboratorFromInput);
     shareBox.querySelector('#rm-share-invite-input')?.addEventListener('keydown',(e)=>{
       if(e.key==='Enter'){e.preventDefault();addCollaboratorFromInput();}
     });

     const accessToggleBtn=shareBox.querySelector('#rm-share-access-toggle');
     const accessMenu=shareBox.querySelector('#rm-share-access-menu');
     accessToggleBtn?.addEventListener('click',(e)=>{
       e.stopPropagation();
       const open=!accessMenu?.classList.contains('is-open');
       accessMenu?.classList.toggle('is-open',open);
       accessToggleBtn.setAttribute('aria-expanded',String(open));
     });
     shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
       opt.addEventListener('click',()=>{
         state.accessLevel=opt.dataset.accessLevel||'private';
         accessMenu?.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
         commitAccessChange();
       });
     });

     window.addEventListener('online',()=>{
       updateSyncBadge();
       if(state.pendingSync)void pushAccessToServer(true);
       else void pullAccessFromServer();
     });
     window.addEventListener('offline',()=>updateSyncBadge());
     window.addEventListener('storage',(e)=>{
       const pid=getProjectId();
       if(e.key===getStorageKey(pid)&&e.newValue){
         state=readLocalAccess(pid);
         renderAccessUI();
       }
     });

     // Sync when modal opens
     const obs=new MutationObserver(()=>{
       if(shareModal.style.display!=='none')void pullAccessFromServer();
     });
     obs.observe(shareModal,{attributes:true,attributeFilter:['style']});
     renderAccessUI();

     shareBox.querySelector('#btn-copy-share-link')?.addEventListener('click',()=>{
       window.copyShareLinkToClipboard?.();
       const span=shareBox.querySelector('#btn-copy-share-link span');
       if(span){const prev=span.textContent;span.textContent='Copied!';setTimeout(()=>{span.textContent=prev;},1400);}
     });
     shareBox.querySelectorAll('[data-share-act]').forEach(btn=>{
       btn.addEventListener('click',()=>{
         const act=btn.dataset.shareAct;
         if(act==='download'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else if(act==='public'){
           if(state.accessLevel==='private'){
             state.accessLevel='view';
             commitAccessChange();
           }
           shareBox.querySelector('#btn-copy-share-link')?.click();
         }else if(act==='embed'){
           window.quickShareOption?.('copy_embed');
         }else if(act==='template'){
           window.closeGlobalShareModal?.();
           document.getElementById('btn-top-turn-template')?.click();
         }else if(act==='youtube'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else{
           window.shareToSocialPlatform?.(act);
         }
       });
     });
     shareModal.addEventListener('click',e=>{
       if(accessMenu&&!accessMenu.contains(e.target)&&!accessToggleBtn?.contains(e.target)){
         accessMenu.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
       }
       if(e.target===shareModal)window.closeGlobalShareModal?.();
     });
   }
 })();

 // Circular Color Swatch Popovers for #text-color and #text-highlight-color
 (function initCircularColorPickers(){
   const SWATCHES=['#ffffff','#f8fafc','#cbd5e1','#000000','#ff334b','#f43f5e','#ffd000','#f59e0b','#00e676','#10b981','#00f0ff','#38bdf8','#8b5cf6','#c084fc'];
   ['text-color','text-highlight-color'].forEach(id=>{
     const inp=document.getElementById(id);
     if(!inp||inp.dataset.rmColorSwatch)return;
     inp.dataset.rmColorSwatch='true';
     inp.classList.add('rm-visual-select-hidden');
     const wrap=document.createElement('details');
     wrap.className='rm-color-picker-wrap';
     wrap.innerHTML=`
       <summary class="rm-color-swatch-trigger" title="Choose color"><span class="rm-color-circle" style="background:${inp.value}"></span><code class="rm-color-hex">${inp.value}</code></summary>
       <div class="rm-color-popover">
         <div class="rm-color-grid">${SWATCHES.map(c=>`<button type="button" class="rm-color-dot-btn" data-hex="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>
         <button type="button" class="rm-color-custom-btn">Custom picker…</button>
       </div>`;
     inp.after(wrap);
     const circle=wrap.querySelector('.rm-color-circle');
     const hexEl=wrap.querySelector('.rm-color-hex');
     const sync=()=>{if(circle)circle.style.background=inp.value;if(hexEl)hexEl.textContent=inp.value;};
     wrap.querySelectorAll('.rm-color-dot-btn').forEach(b=>{
       b.addEventListener('click',()=>{
         inp.value=b.dataset.hex;
         inp.dispatchEvent(new Event('input',{bubbles:true}));
         inp.dispatchEvent(new Event('change',{bubbles:true}));
         wrap.open=false;sync();
       });
     });
     wrap.querySelector('.rm-color-custom-btn')?.addEventListener('click',()=>{wrap.open=false;inp.click();});
     inp.addEventListener('input',sync);
     inp.addEventListener('change',sync);
     document.addEventListener('click',e=>{if(!wrap.contains(e.target))wrap.open=false;});
   });
   // Convert Export Modal Resolution, FPS & Bitrate presets into custom Regaarder dropdowns + compact 2x2 grid arrangement
   const exportModal=document.getElementById('export-studio-modal');
   if(exportModal&&!exportModal.dataset.rmDropdowns){
     exportModal.dataset.rmDropdowns='true';
     exportModal.querySelectorAll('.export-card-option').forEach(card=>{
       const sub=card.querySelector('.export-card-sub')?.textContent?.trim();
       if(sub&&!card.title)card.title=sub;
     });
     const buildCustomSelect=(btns,onPick)=>{
       const wrap=document.createElement('div');
       wrap.className='rm-custom-select';
       const trigger=document.createElement('button');
       trigger.type='button';
       trigger.className='rm-custom-select-trigger';
       const activeBtn=btns.find(b=>b.classList.contains('active'))||btns[0];
       const labelSpan=document.createElement('span');
       labelSpan.className='rm-custom-select-label';
       labelSpan.textContent=activeBtn?activeBtn.textContent.trim():'';
       const chev=document.createElementNS('http://www.w3.org/2000/svg','svg');
       chev.setAttribute('viewBox','0 0 16 16');
       chev.setAttribute('class','rm-custom-select-chev');
       chev.innerHTML='<path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z" fill="currentColor"/>';
       trigger.append(labelSpan,chev);
       const menu=document.createElement('div');
       menu.className='rm-custom-select-menu';
       btns.forEach((b,idx)=>{
         const opt=document.createElement('button');
         opt.type='button';
         opt.className='rm-custom-select-opt'+(b.classList.contains('active')?' is-selected':'');
         opt.textContent=b.textContent.trim();
         opt.addEventListener('click',e=>{
           e.stopPropagation();
           b.click();
           labelSpan.textContent=b.textContent.trim();
           menu.querySelectorAll('.rm-custom-select-opt').forEach((o,j)=>o.classList.toggle('is-selected',j===idx));
           wrap.classList.remove('is-open');
           if(onPick)onPick(b);
         });
         menu.appendChild(opt);
       });
       trigger.addEventListener('click',e=>{
         e.stopPropagation();
         const wasOpen=wrap.classList.contains('is-open');
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
         if(!wasOpen)wrap.classList.add('is-open');
       });
       wrap.append(trigger,menu);
       return{wrap,labelSpan,menu};
     };
     exportModal.querySelectorAll('.export-two-col .export-form-group > div').forEach(grid=>{
       const btns=[...grid.querySelectorAll('button')];
       if(!btns.length)return;
       grid.classList.add('rm-visual-select-hidden');
       grid.after(buildCustomSelect(btns).wrap);
     });
     const twoCol=exportModal.querySelector('.export-two-col');
     const presetGrid=exportModal.querySelector('.export-bitrate-presets');
     const codecGroup=exportModal.querySelector('.export-codec-toggle')?.closest('.export-form-group');
     if(twoCol&&presetGrid&&codecGroup){
       const presetBtns=[...presetGrid.querySelectorAll('button')];
       if(presetBtns.length){
         presetGrid.classList.add('rm-visual-select-hidden');
         const qualityGroup=document.createElement('div');
         qualityGroup.className='export-form-group';
         const lbl=document.createElement('label');
         lbl.className='export-section-label';
         lbl.textContent='Quality Preset';
         const qSelect=buildCustomSelect(presetBtns);
         qualityGroup.append(lbl,qSelect.wrap);
         const settingsRow=document.createElement('div');
         settingsRow.className='rm-export-settings-row';
         twoCol.after(settingsRow);
         settingsRow.append(qualityGroup,codecGroup);
         const slider=exportModal.querySelector('#export-bitrate-slider');
         if(slider){
           slider.addEventListener('input',()=>{
             const active=presetBtns.find(b=>b.classList.contains('active'));
             qSelect.labelSpan.textContent=active?active.textContent.trim():`Custom (${slider.value}M)`;
           });
         }
       }
     }
     document.addEventListener('click',e=>{
       if(!e.target.closest?.('.rm-custom-select')){
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
       }
     });
     document.getElementById('btn-export-modal-share')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
     document.getElementById('btn-top-share-project')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
   }

   // Unified Canva-style flat Share Popover (#modal-global-share-project) with Access Levels & Online/Offline Sync
   const shareModal=document.getElementById('modal-global-share-project');
   const shareBox=shareModal?.querySelector('.vector-modal-box');
   if(shareModal&&shareBox&&!shareModal.dataset.rmCanvaShare){
     shareModal.dataset.rmCanvaShare='true';
     const hiddenLink=document.getElementById('input-global-share-link');
     if(hiddenLink)hiddenLink.style.display='none';

     const ACCESS_LEVELS=[
       {id:'private',label:'Only you can access',desc:'Restricted to invited collaborators',locked:true},
       {id:'view',label:'Can view',desc:'Anyone with the link can view renders',locked:false},
       {id:'preview',label:'Can preview',desc:'Anyone with the link can preview playback',locked:false},
       {id:'comment',label:'Can review & comment',desc:'Preview and leave timeline notes',locked:false},
       {id:'edit',label:'Can collaborate & edit',desc:'Full editing access to scenes & layers',locked:false}
     ];
     const ROLE_LABELS={view:'Can view',preview:'Can preview',comment:'Can comment',edit:'Can edit'};
     const STORAGE_PREFIX='rg_project_access_v1:';
     const getProjectId=()=>String(window._currentProjectId||new URLSearchParams(window.location.search).get('project')||'default_project');
     const getStorageKey=(pid)=>STORAGE_PREFIX+pid;

     const readLocalAccess=(pid)=>{
       try{
         const raw=localStorage.getItem(getStorageKey(pid));
         if(raw){
           const p=JSON.parse(raw);
           if(p&&typeof p==='object'){
             return {
               projectId:pid,
               accessLevel:p.accessLevel||'private',
               collaborators:Array.isArray(p.collaborators)?p.collaborators:[],
               updatedAt:Number(p.updatedAt)||0,
               pendingSync:Boolean(p.pendingSync)
             };
           }
         }
       }catch(_){}
       return {projectId:pid,accessLevel:'private',collaborators:[],updatedAt:0,pendingSync:false};
     };

     const writeLocalAccess=(state)=>{
       try{localStorage.setItem(getStorageKey(state.projectId),JSON.stringify(state));}catch(_){}
     };

     let state=readLocalAccess(getProjectId());
     let syncStatus=navigator.onLine?(state.pendingSync?'pending':'synced'):'offline';

     shareBox.innerHTML=`
       <div class="rm-share-header">
         <div style="display:flex;align-items:center;gap:8px;">
           <h4>People with access</h4>
           <button type="button" class="rm-share-sync-pill" id="rm-share-sync-pill" title="Click to sync access settings">
             <span class="rm-share-sync-dot"></span>
             <span id="rm-share-sync-text">Synced</span>
           </button>
         </div>
         <button type="button" class="rm-share-close" aria-label="Close">&#x2715;</button>
       </div>
       <div class="rm-share-search">
         <input type="email" required id="rm-share-invite-input" aria-label="Recipient email" placeholder="Regaarder account email">
         <button type="button" class="rm-share-invite-btn" id="rm-share-invite-submit">Share copy</button>
       </div>
       <div id="rm-share-copy-status" role="status"></div>
       <div class="rm-share-avatars" id="rm-share-avatars-bar">
         <div class="rm-share-avatar" title="You (Owner)">R</div>
         <button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>
       </div>
       <div class="rm-share-collab-list" id="rm-share-collab-list"></div>
       <div style="font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;">Access level</div>
       <div class="rm-share-access-wrap">
         <button type="button" class="rm-share-access-row" id="rm-share-access-toggle" aria-expanded="false">
           <span class="rm-share-access-left">
             <svg id="rm-share-access-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5V4.5a2 2 0 1 0-4 0V6h4Z"/></svg>
             <span id="rm-share-access-label">Only you can access</span>
           </span>
           <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"/></svg>
         </button>
         <div class="rm-share-access-menu" id="rm-share-access-menu">
           ${ACCESS_LEVELS.map(opt=>`
             <button type="button" class="rm-share-access-option" data-access-level="${opt.id}">
               <strong>${opt.label}</strong>
               <span>${opt.desc}</span>
             </button>
           `).join('')}
         </div>
       </div>
       <button type="button" class="rm-share-copy-btn" id="btn-copy-share-link">
         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M6.354 5.5H4a3 3 0 0 0 0 6h3a3 3 0 0 0 2.83-4H9c-.086 0-.17.01-.25.031A2 2 0 0 1 7 10.5H4a2 2 0 1 1 0-4h1.535c.218-.376.495-.714.82-1Z"/><path d="M9 5.5a3 3 0 0 0-2.83 4h1.098A2 2 0 0 1 9 6.5h3a2 2 0 1 1 0 4h-1.535a4.02 4.02 0 0 1-.82 1H12a3 3 0 1 0 0-6H9Z"/></svg>
         <span>Copy link</span>
       </button>
       <div class="rm-share-divider"></div>
       <div class="rm-share-actions-grid">
         <button type="button" class="rm-share-circle-action" data-share-act="download">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M5 20h14v-2H5v2zm7-16v8.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V4h1z"/></svg></div>
           <span>Download</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="public">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></div>
           <span>Public link</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="youtube">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="#f87171"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg></div>
           <span>YouTube</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="tiktok">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f472b6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.29 1.76-.23.77-.14 1.62.24 2.33.43.77 1.22 1.34 2.08 1.51.81.18 1.68.07 2.41-.33.72-.37 1.25-1.05 1.41-1.84.11-.64.1-1.3.1-1.95V.02z"/></svg></div>
           <span>TikTok</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="twitter">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="#e2e8f0"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
           <span>X / Twitter</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="whatsapp">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#4ade80"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2Z"/></svg></div>
           <span>WhatsApp</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="embed">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#c4b5fd" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg></div>
           <span>Embed</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="template">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></div>
           <span>Template</span>
         </button>
       </div>`;
     if(hiddenLink)shareBox.appendChild(hiddenLink);

     const updateSyncBadge=()=>{
       const pill=shareBox.querySelector('#rm-share-sync-pill');
       const txt=shareBox.querySelector('#rm-share-sync-text');
       if(!pill||!txt)return;
       pill.classList.remove('is-offline','is-pending','is-syncing');
       if(!navigator.onLine){
         syncStatus='offline';
         pill.classList.add('is-offline');
         txt.textContent=state.pendingSync?'Offline · Pending sync':'Offline · Saved';
       }else if(syncStatus==='syncing'){
         pill.classList.add('is-syncing');
         txt.textContent='Syncing...';
       }else if(state.pendingSync){
         pill.classList.add('is-pending');
         txt.textContent='Pending sync';
       }else{
         syncStatus='synced';
         txt.textContent='Synced';
       }
     };

     const renderAccessUI=()=>{
       const current=ACCESS_LEVELS.find(a=>a.id===state.accessLevel)||ACCESS_LEVELS[0];
       const lbl=shareBox.querySelector('#rm-share-access-label');
       if(lbl)lbl.textContent=current.label;
       shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
         opt.classList.toggle('is-active',opt.dataset.accessLevel===current.id);
       });

       if(hiddenLink){
         const origin=window.location.origin||'https://magnates.studio';
         hiddenLink.value=`${origin}/?project=${encodeURIComponent(state.projectId)}&access=${encodeURIComponent(current.id)}`;
       }

       const avatarsBar=shareBox.querySelector('#rm-share-avatars-bar');
       if(avatarsBar){
         const collabAvatars=state.collaborators.slice(0,5).map(c=>{
           const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
           const roleText=ROLE_LABELS[c.role]||c.role;
           return `<div class="rm-share-avatar" style="background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);" title="${c.email} (${roleText})">${ch}</div>`;
         }).join('');
         avatarsBar.innerHTML=`<div class="rm-share-avatar" title="You (Owner)">R</div>${collabAvatars}<button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>`;
         avatarsBar.querySelector('.rm-share-avatar-add')?.addEventListener('click',()=>{
           shareBox.querySelector('#rm-share-invite-input')?.focus();
         });
       }

       const listEl=shareBox.querySelector('#rm-share-collab-list');
       if(listEl){
         if(!state.collaborators.length){
           listEl.innerHTML='';
         }else{
           listEl.innerHTML=state.collaborators.map((c,idx)=>{
             const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
             return `<div class="rm-share-collab-row" data-collab-idx="${idx}">
               <div class="rm-share-collab-info">
                 <div class="rm-share-avatar" style="width:24px;height:24px;font-size:10px;background:rgba(59,130,246,0.25);">${ch}</div>
                 <div class="rm-share-collab-meta">
                   <span class="rm-share-collab-name">${c.email}</span>
                   <span class="rm-share-collab-sub">${state.pendingSync&&!navigator.onLine?'Queued offline':'Collaborator'}</span>
                 </div>
               </div>
               <select class="rm-share-role-select" data-collab-role="${idx}" aria-label="Access level for ${c.email}">
                 <option value="view" ${c.role==='view'?'selected':''}>Can view</option>
                 <option value="preview" ${c.role==='preview'?'selected':''}>Can preview</option>
                 <option value="comment" ${c.role==='comment'?'selected':''}>Can comment</option>
                 <option value="edit" ${c.role==='edit'?'selected':''}>Can edit</option>
                 <option value="remove">Remove</option>
               </select>
             </div>`;
           }).join('');
           listEl.querySelectorAll('[data-collab-role]').forEach(sel=>{
             sel.addEventListener('change',()=>{
               const idx=Number(sel.dataset.collabRole);
               if(sel.value==='remove'){
                 state.collaborators.splice(idx,1);
               }else if(state.collaborators[idx]){
                 state.collaborators[idx].role=sel.value;
               }
               commitAccessChange();
             });
           });
         }
       }
       updateSyncBadge();
     };

     const pushAccessToServer=async(forceSync=false)=>{
       if(!navigator.onLine){
         updateSyncBadge();
         return;
       }
       syncStatus='syncing';
       updateSyncBadge();
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(state.projectId)}/access`,{
           method:'PUT',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({
             accessLevel:state.accessLevel,
             collaborators:state.collaborators,
             clientUpdatedAt:state.updatedAt||Date.now(),
             forceSync
           })
         });
         if(!res.ok)throw new Error(`HTTP ${res.status}`);
         const data=await res.json();
         if(data&&data.success){
           state={
             projectId:state.projectId,
             accessLevel:data.accessLevel||state.accessLevel,
             collaborators:Array.isArray(data.collaborators)?data.collaborators:state.collaborators,
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           syncStatus='synced';
           renderAccessUI();
         }
       }catch(_){
         state.pendingSync=true;
         writeLocalAccess(state);
         syncStatus=navigator.onLine?'pending':'offline';
         updateSyncBadge();
       }
     };

     const pullAccessFromServer=async()=>{
       const pid=getProjectId();
       state=readLocalAccess(pid);
       renderAccessUI();
       if(!navigator.onLine)return;
       if(state.pendingSync){
         await pushAccessToServer(false);
         return;
       }
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(pid)}/access`);
         if(!res.ok)return;
         const data=await res.json();
         if(data&&data.success&&Number(data.updatedAt)>state.updatedAt){
           state={
             projectId:pid,
             accessLevel:data.accessLevel||'private',
             collaborators:Array.isArray(data.collaborators)?data.collaborators:[],
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           renderAccessUI();
         }
       }catch(_){
         updateSyncBadge();
       }
     };

     const commitAccessChange=()=>{
       state.updatedAt=Date.now();
       state.pendingSync=true;
       writeLocalAccess(state);
       renderAccessUI();
       void pushAccessToServer(true);
     };

     const addCollaboratorFromInput=async()=>{
       const input=shareBox.querySelector('#rm-share-invite-input');
       const button=shareBox.querySelector('#rm-share-invite-submit');
       const status=shareBox.querySelector('#rm-share-copy-status');
       if(button.disabled || !input.reportValidity())return;
       button.disabled=true;
       status.textContent='Sharing copy…';
       try{
         const snapshot=getSerializableClips();
         snapshot.projectName=getCurrentProjectName();
         const response=await fetch('/api/cloud/projects/share-copy',{
           method:'POST',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({email:input.value,snapshot})
         });
         const result=await response.json();
         if(!response.ok || !result.success)throw new Error(result.error || 'Could not share the project.');
         input.value='';
         status.textContent='Copy saved to the recipient’s cloud projects.';
       }catch(error){
         status.textContent=error.message;
       }finally{
         button.disabled=false;
       }
     };

     shareBox.querySelector('.rm-share-close')?.addEventListener('click',()=>window.closeGlobalShareModal?.());
     shareBox.querySelector('#rm-share-sync-pill')?.addEventListener('click',()=>void pushAccessToServer(true));
     shareBox.querySelector('#rm-share-invite-submit')?.addEventListener('click',addCollaboratorFromInput);
     shareBox.querySelector('#rm-share-invite-input')?.addEventListener('keydown',(e)=>{
       if(e.key==='Enter'){e.preventDefault();addCollaboratorFromInput();}
     });

     const accessToggleBtn=shareBox.querySelector('#rm-share-access-toggle');
     const accessMenu=shareBox.querySelector('#rm-share-access-menu');
     accessToggleBtn?.addEventListener('click',(e)=>{
       e.stopPropagation();
       const open=!accessMenu?.classList.contains('is-open');
       accessMenu?.classList.toggle('is-open',open);
       accessToggleBtn.setAttribute('aria-expanded',String(open));
     });
     shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
       opt.addEventListener('click',()=>{
         state.accessLevel=opt.dataset.accessLevel||'private';
         accessMenu?.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
         commitAccessChange();
       });
     });

     window.addEventListener('online',()=>{
       updateSyncBadge();
       if(state.pendingSync)void pushAccessToServer(true);
       else void pullAccessFromServer();
     });
     window.addEventListener('offline',()=>updateSyncBadge());
     window.addEventListener('storage',(e)=>{
       const pid=getProjectId();
       if(e.key===getStorageKey(pid)&&e.newValue){
         state=readLocalAccess(pid);
         renderAccessUI();
       }
     });

     // Sync when modal opens
     const obs=new MutationObserver(()=>{
       if(shareModal.style.display!=='none')void pullAccessFromServer();
     });
     obs.observe(shareModal,{attributes:true,attributeFilter:['style']});
     renderAccessUI();

     shareBox.querySelector('#btn-copy-share-link')?.addEventListener('click',()=>{
       window.copyShareLinkToClipboard?.();
       const span=shareBox.querySelector('#btn-copy-share-link span');
       if(span){const prev=span.textContent;span.textContent='Copied!';setTimeout(()=>{span.textContent=prev;},1400);}
     });
     shareBox.querySelectorAll('[data-share-act]').forEach(btn=>{
       btn.addEventListener('click',()=>{
         const act=btn.dataset.shareAct;
         if(act==='download'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else if(act==='public'){
           if(state.accessLevel==='private'){
             state.accessLevel='view';
             commitAccessChange();
           }
           shareBox.querySelector('#btn-copy-share-link')?.click();
         }else if(act==='embed'){
           window.quickShareOption?.('copy_embed');
         }else if(act==='template'){
           window.closeGlobalShareModal?.();
           document.getElementById('btn-top-turn-template')?.click();
         }else if(act==='youtube'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else{
           window.shareToSocialPlatform?.(act);
         }
       });
     });
     shareModal.addEventListener('click',e=>{
       if(accessMenu&&!accessMenu.contains(e.target)&&!accessToggleBtn?.contains(e.target)){
         accessMenu.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
       }
       if(e.target===shareModal)window.closeGlobalShareModal?.();
     });
   }
 })();

 // Visual Mini-Diagrams for Layer Arrangement & Clean Position Alignment
 (function initVisualInspectorCards(){
   const backBtn=document.getElementById('btn-text-layer-back');
   const frontBtn=document.getElementById('btn-text-layer-front');
   if(backBtn&&!backBtn.dataset.rmVisual){
     backBtn.dataset.rmVisual='true';
     backBtn.innerHTML='<svg viewBox="0 0 38 24" width="34" height="22" aria-hidden="true"><text x="4" y="17" fill="#cbd5e1" opacity="0.75" font-size="14" font-weight="800">T</text><rect x="12" y="4" width="20" height="15" rx="3" fill="#1e2235" stroke="currentColor" stroke-width="1.4"/><path d="M15 16l4-4 3 3 4-5 3 6z" fill="currentColor" opacity="0.65"/></svg><span>Behind Media</span>';
   }
   if(frontBtn&&!frontBtn.dataset.rmVisual){
     frontBtn.dataset.rmVisual='true';
     frontBtn.innerHTML='<svg viewBox="0 0 38 24" width="34" height="22" aria-hidden="true"><rect x="6" y="4" width="20" height="15" rx="3" fill="#1e2235" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/><path d="M9 16l4-4 3 3 4-5 3 6z" fill="currentColor" opacity="0.28"/><text x="17" y="18" fill="#ffffff" font-size="14" font-weight="900">T</text></svg><span>In Front</span>';
   }
   const saveBtn=document.getElementById('btn-save-color-template');
   const presetLabel=saveBtn?.previousElementSibling;
   if(presetLabel&&/Color Presets/i.test(presetLabel.textContent)){
     presetLabel.textContent='Color Presets';
     presetLabel.style.whiteSpace='nowrap';
   }
   // Convert Export Modal Resolution, FPS & Bitrate presets into custom Regaarder dropdowns + compact 2x2 grid arrangement
   const exportModal=document.getElementById('export-studio-modal');
   if(exportModal&&!exportModal.dataset.rmDropdowns){
     exportModal.dataset.rmDropdowns='true';
     exportModal.querySelectorAll('.export-card-option').forEach(card=>{
       const sub=card.querySelector('.export-card-sub')?.textContent?.trim();
       if(sub&&!card.title)card.title=sub;
     });
     const buildCustomSelect=(btns,onPick)=>{
       const wrap=document.createElement('div');
       wrap.className='rm-custom-select';
       const trigger=document.createElement('button');
       trigger.type='button';
       trigger.className='rm-custom-select-trigger';
       const activeBtn=btns.find(b=>b.classList.contains('active'))||btns[0];
       const labelSpan=document.createElement('span');
       labelSpan.className='rm-custom-select-label';
       labelSpan.textContent=activeBtn?activeBtn.textContent.trim():'';
       const chev=document.createElementNS('http://www.w3.org/2000/svg','svg');
       chev.setAttribute('viewBox','0 0 16 16');
       chev.setAttribute('class','rm-custom-select-chev');
       chev.innerHTML='<path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z" fill="currentColor"/>';
       trigger.append(labelSpan,chev);
       const menu=document.createElement('div');
       menu.className='rm-custom-select-menu';
       btns.forEach((b,idx)=>{
         const opt=document.createElement('button');
         opt.type='button';
         opt.className='rm-custom-select-opt'+(b.classList.contains('active')?' is-selected':'');
         opt.textContent=b.textContent.trim();
         opt.addEventListener('click',e=>{
           e.stopPropagation();
           b.click();
           labelSpan.textContent=b.textContent.trim();
           menu.querySelectorAll('.rm-custom-select-opt').forEach((o,j)=>o.classList.toggle('is-selected',j===idx));
           wrap.classList.remove('is-open');
           if(onPick)onPick(b);
         });
         menu.appendChild(opt);
       });
       trigger.addEventListener('click',e=>{
         e.stopPropagation();
         const wasOpen=wrap.classList.contains('is-open');
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
         if(!wasOpen)wrap.classList.add('is-open');
       });
       wrap.append(trigger,menu);
       return{wrap,labelSpan,menu};
     };
     exportModal.querySelectorAll('.export-two-col .export-form-group > div').forEach(grid=>{
       const btns=[...grid.querySelectorAll('button')];
       if(!btns.length)return;
       grid.classList.add('rm-visual-select-hidden');
       grid.after(buildCustomSelect(btns).wrap);
     });
     const twoCol=exportModal.querySelector('.export-two-col');
     const presetGrid=exportModal.querySelector('.export-bitrate-presets');
     const codecGroup=exportModal.querySelector('.export-codec-toggle')?.closest('.export-form-group');
     if(twoCol&&presetGrid&&codecGroup){
       const presetBtns=[...presetGrid.querySelectorAll('button')];
       if(presetBtns.length){
         presetGrid.classList.add('rm-visual-select-hidden');
         const qualityGroup=document.createElement('div');
         qualityGroup.className='export-form-group';
         const lbl=document.createElement('label');
         lbl.className='export-section-label';
         lbl.textContent='Quality Preset';
         const qSelect=buildCustomSelect(presetBtns);
         qualityGroup.append(lbl,qSelect.wrap);
         const settingsRow=document.createElement('div');
         settingsRow.className='rm-export-settings-row';
         twoCol.after(settingsRow);
         settingsRow.append(qualityGroup,codecGroup);
         const slider=exportModal.querySelector('#export-bitrate-slider');
         if(slider){
           slider.addEventListener('input',()=>{
             const active=presetBtns.find(b=>b.classList.contains('active'));
             qSelect.labelSpan.textContent=active?active.textContent.trim():`Custom (${slider.value}M)`;
           });
         }
       }
     }
     document.addEventListener('click',e=>{
       if(!e.target.closest?.('.rm-custom-select')){
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
       }
     });
     document.getElementById('btn-export-modal-share')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
     document.getElementById('btn-top-share-project')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
   }

   // Unified Canva-style flat Share Popover (#modal-global-share-project) with Access Levels & Online/Offline Sync
   const shareModal=document.getElementById('modal-global-share-project');
   const shareBox=shareModal?.querySelector('.vector-modal-box');
   if(shareModal&&shareBox&&!shareModal.dataset.rmCanvaShare){
     shareModal.dataset.rmCanvaShare='true';
     const hiddenLink=document.getElementById('input-global-share-link');
     if(hiddenLink)hiddenLink.style.display='none';

     const ACCESS_LEVELS=[
       {id:'private',label:'Only you can access',desc:'Restricted to invited collaborators',locked:true},
       {id:'view',label:'Can view',desc:'Anyone with the link can view renders',locked:false},
       {id:'preview',label:'Can preview',desc:'Anyone with the link can preview playback',locked:false},
       {id:'comment',label:'Can review & comment',desc:'Preview and leave timeline notes',locked:false},
       {id:'edit',label:'Can collaborate & edit',desc:'Full editing access to scenes & layers',locked:false}
     ];
     const ROLE_LABELS={view:'Can view',preview:'Can preview',comment:'Can comment',edit:'Can edit'};
     const STORAGE_PREFIX='rg_project_access_v1:';
     const getProjectId=()=>String(window._currentProjectId||new URLSearchParams(window.location.search).get('project')||'default_project');
     const getStorageKey=(pid)=>STORAGE_PREFIX+pid;

     const readLocalAccess=(pid)=>{
       try{
         const raw=localStorage.getItem(getStorageKey(pid));
         if(raw){
           const p=JSON.parse(raw);
           if(p&&typeof p==='object'){
             return {
               projectId:pid,
               accessLevel:p.accessLevel||'private',
               collaborators:Array.isArray(p.collaborators)?p.collaborators:[],
               updatedAt:Number(p.updatedAt)||0,
               pendingSync:Boolean(p.pendingSync)
             };
           }
         }
       }catch(_){}
       return {projectId:pid,accessLevel:'private',collaborators:[],updatedAt:0,pendingSync:false};
     };

     const writeLocalAccess=(state)=>{
       try{localStorage.setItem(getStorageKey(state.projectId),JSON.stringify(state));}catch(_){}
     };

     let state=readLocalAccess(getProjectId());
     let syncStatus=navigator.onLine?(state.pendingSync?'pending':'synced'):'offline';

     shareBox.innerHTML=`
       <div class="rm-share-header">
         <div style="display:flex;align-items:center;gap:8px;">
           <h4>People with access</h4>
           <button type="button" class="rm-share-sync-pill" id="rm-share-sync-pill" title="Click to sync access settings">
             <span class="rm-share-sync-dot"></span>
             <span id="rm-share-sync-text">Synced</span>
           </button>
         </div>
         <button type="button" class="rm-share-close" aria-label="Close">&#x2715;</button>
       </div>
       <div class="rm-share-search">
         <input type="email" required id="rm-share-invite-input" aria-label="Recipient email" placeholder="Regaarder account email">
         <button type="button" class="rm-share-invite-btn" id="rm-share-invite-submit">Share copy</button>
       </div>
       <div id="rm-share-copy-status" role="status"></div>
       <div class="rm-share-avatars" id="rm-share-avatars-bar">
         <div class="rm-share-avatar" title="You (Owner)">R</div>
         <button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>
       </div>
       <div class="rm-share-collab-list" id="rm-share-collab-list"></div>
       <div style="font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;">Access level</div>
       <div class="rm-share-access-wrap">
         <button type="button" class="rm-share-access-row" id="rm-share-access-toggle" aria-expanded="false">
           <span class="rm-share-access-left">
             <svg id="rm-share-access-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5V4.5a2 2 0 1 0-4 0V6h4Z"/></svg>
             <span id="rm-share-access-label">Only you can access</span>
           </span>
           <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"/></svg>
         </button>
         <div class="rm-share-access-menu" id="rm-share-access-menu">
           ${ACCESS_LEVELS.map(opt=>`
             <button type="button" class="rm-share-access-option" data-access-level="${opt.id}">
               <strong>${opt.label}</strong>
               <span>${opt.desc}</span>
             </button>
           `).join('')}
         </div>
       </div>
       <button type="button" class="rm-share-copy-btn" id="btn-copy-share-link">
         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M6.354 5.5H4a3 3 0 0 0 0 6h3a3 3 0 0 0 2.83-4H9c-.086 0-.17.01-.25.031A2 2 0 0 1 7 10.5H4a2 2 0 1 1 0-4h1.535c.218-.376.495-.714.82-1Z"/><path d="M9 5.5a3 3 0 0 0-2.83 4h1.098A2 2 0 0 1 9 6.5h3a2 2 0 1 1 0 4h-1.535a4.02 4.02 0 0 1-.82 1H12a3 3 0 1 0 0-6H9Z"/></svg>
         <span>Copy link</span>
       </button>
       <div class="rm-share-divider"></div>
       <div class="rm-share-actions-grid">
         <button type="button" class="rm-share-circle-action" data-share-act="download">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M5 20h14v-2H5v2zm7-16v8.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V4h1z"/></svg></div>
           <span>Download</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="public">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></div>
           <span>Public link</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="youtube">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="#f87171"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg></div>
           <span>YouTube</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="tiktok">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f472b6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.29 1.76-.23.77-.14 1.62.24 2.33.43.77 1.22 1.34 2.08 1.51.81.18 1.68.07 2.41-.33.72-.37 1.25-1.05 1.41-1.84.11-.64.1-1.3.1-1.95V.02z"/></svg></div>
           <span>TikTok</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="twitter">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="#e2e8f0"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
           <span>X / Twitter</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="whatsapp">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#4ade80"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2Z"/></svg></div>
           <span>WhatsApp</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="embed">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#c4b5fd" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg></div>
           <span>Embed</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="template">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></div>
           <span>Template</span>
         </button>
       </div>`;
     if(hiddenLink)shareBox.appendChild(hiddenLink);

     const updateSyncBadge=()=>{
       const pill=shareBox.querySelector('#rm-share-sync-pill');
       const txt=shareBox.querySelector('#rm-share-sync-text');
       if(!pill||!txt)return;
       pill.classList.remove('is-offline','is-pending','is-syncing');
       if(!navigator.onLine){
         syncStatus='offline';
         pill.classList.add('is-offline');
         txt.textContent=state.pendingSync?'Offline · Pending sync':'Offline · Saved';
       }else if(syncStatus==='syncing'){
         pill.classList.add('is-syncing');
         txt.textContent='Syncing...';
       }else if(state.pendingSync){
         pill.classList.add('is-pending');
         txt.textContent='Pending sync';
       }else{
         syncStatus='synced';
         txt.textContent='Synced';
       }
     };

     const renderAccessUI=()=>{
       const current=ACCESS_LEVELS.find(a=>a.id===state.accessLevel)||ACCESS_LEVELS[0];
       const lbl=shareBox.querySelector('#rm-share-access-label');
       if(lbl)lbl.textContent=current.label;
       shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
         opt.classList.toggle('is-active',opt.dataset.accessLevel===current.id);
       });

       if(hiddenLink){
         const origin=window.location.origin||'https://magnates.studio';
         hiddenLink.value=`${origin}/?project=${encodeURIComponent(state.projectId)}&access=${encodeURIComponent(current.id)}`;
       }

       const avatarsBar=shareBox.querySelector('#rm-share-avatars-bar');
       if(avatarsBar){
         const collabAvatars=state.collaborators.slice(0,5).map(c=>{
           const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
           const roleText=ROLE_LABELS[c.role]||c.role;
           return `<div class="rm-share-avatar" style="background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);" title="${c.email} (${roleText})">${ch}</div>`;
         }).join('');
         avatarsBar.innerHTML=`<div class="rm-share-avatar" title="You (Owner)">R</div>${collabAvatars}<button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>`;
         avatarsBar.querySelector('.rm-share-avatar-add')?.addEventListener('click',()=>{
           shareBox.querySelector('#rm-share-invite-input')?.focus();
         });
       }

       const listEl=shareBox.querySelector('#rm-share-collab-list');
       if(listEl){
         if(!state.collaborators.length){
           listEl.innerHTML='';
         }else{
           listEl.innerHTML=state.collaborators.map((c,idx)=>{
             const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
             return `<div class="rm-share-collab-row" data-collab-idx="${idx}">
               <div class="rm-share-collab-info">
                 <div class="rm-share-avatar" style="width:24px;height:24px;font-size:10px;background:rgba(59,130,246,0.25);">${ch}</div>
                 <div class="rm-share-collab-meta">
                   <span class="rm-share-collab-name">${c.email}</span>
                   <span class="rm-share-collab-sub">${state.pendingSync&&!navigator.onLine?'Queued offline':'Collaborator'}</span>
                 </div>
               </div>
               <select class="rm-share-role-select" data-collab-role="${idx}" aria-label="Access level for ${c.email}">
                 <option value="view" ${c.role==='view'?'selected':''}>Can view</option>
                 <option value="preview" ${c.role==='preview'?'selected':''}>Can preview</option>
                 <option value="comment" ${c.role==='comment'?'selected':''}>Can comment</option>
                 <option value="edit" ${c.role==='edit'?'selected':''}>Can edit</option>
                 <option value="remove">Remove</option>
               </select>
             </div>`;
           }).join('');
           listEl.querySelectorAll('[data-collab-role]').forEach(sel=>{
             sel.addEventListener('change',()=>{
               const idx=Number(sel.dataset.collabRole);
               if(sel.value==='remove'){
                 state.collaborators.splice(idx,1);
               }else if(state.collaborators[idx]){
                 state.collaborators[idx].role=sel.value;
               }
               commitAccessChange();
             });
           });
         }
       }
       updateSyncBadge();
     };

     const pushAccessToServer=async(forceSync=false)=>{
       if(!navigator.onLine){
         updateSyncBadge();
         return;
       }
       syncStatus='syncing';
       updateSyncBadge();
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(state.projectId)}/access`,{
           method:'PUT',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({
             accessLevel:state.accessLevel,
             collaborators:state.collaborators,
             clientUpdatedAt:state.updatedAt||Date.now(),
             forceSync
           })
         });
         if(!res.ok)throw new Error(`HTTP ${res.status}`);
         const data=await res.json();
         if(data&&data.success){
           state={
             projectId:state.projectId,
             accessLevel:data.accessLevel||state.accessLevel,
             collaborators:Array.isArray(data.collaborators)?data.collaborators:state.collaborators,
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           syncStatus='synced';
           renderAccessUI();
         }
       }catch(_){
         state.pendingSync=true;
         writeLocalAccess(state);
         syncStatus=navigator.onLine?'pending':'offline';
         updateSyncBadge();
       }
     };

     const pullAccessFromServer=async()=>{
       const pid=getProjectId();
       state=readLocalAccess(pid);
       renderAccessUI();
       if(!navigator.onLine)return;
       if(state.pendingSync){
         await pushAccessToServer(false);
         return;
       }
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(pid)}/access`);
         if(!res.ok)return;
         const data=await res.json();
         if(data&&data.success&&Number(data.updatedAt)>state.updatedAt){
           state={
             projectId:pid,
             accessLevel:data.accessLevel||'private',
             collaborators:Array.isArray(data.collaborators)?data.collaborators:[],
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           renderAccessUI();
         }
       }catch(_){
         updateSyncBadge();
       }
     };

     const commitAccessChange=()=>{
       state.updatedAt=Date.now();
       state.pendingSync=true;
       writeLocalAccess(state);
       renderAccessUI();
       void pushAccessToServer(true);
     };

     const addCollaboratorFromInput=async()=>{
       const input=shareBox.querySelector('#rm-share-invite-input');
       const button=shareBox.querySelector('#rm-share-invite-submit');
       const status=shareBox.querySelector('#rm-share-copy-status');
       if(button.disabled || !input.reportValidity())return;
       button.disabled=true;
       status.textContent='Sharing copy…';
       try{
         const snapshot=getSerializableClips();
         snapshot.projectName=getCurrentProjectName();
         const response=await fetch('/api/cloud/projects/share-copy',{
           method:'POST',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({email:input.value,snapshot})
         });
         const result=await response.json();
         if(!response.ok || !result.success)throw new Error(result.error || 'Could not share the project.');
         input.value='';
         status.textContent='Copy saved to the recipient’s cloud projects.';
       }catch(error){
         status.textContent=error.message;
       }finally{
         button.disabled=false;
       }
     };

     shareBox.querySelector('.rm-share-close')?.addEventListener('click',()=>window.closeGlobalShareModal?.());
     shareBox.querySelector('#rm-share-sync-pill')?.addEventListener('click',()=>void pushAccessToServer(true));
     shareBox.querySelector('#rm-share-invite-submit')?.addEventListener('click',addCollaboratorFromInput);
     shareBox.querySelector('#rm-share-invite-input')?.addEventListener('keydown',(e)=>{
       if(e.key==='Enter'){e.preventDefault();addCollaboratorFromInput();}
     });

     const accessToggleBtn=shareBox.querySelector('#rm-share-access-toggle');
     const accessMenu=shareBox.querySelector('#rm-share-access-menu');
     accessToggleBtn?.addEventListener('click',(e)=>{
       e.stopPropagation();
       const open=!accessMenu?.classList.contains('is-open');
       accessMenu?.classList.toggle('is-open',open);
       accessToggleBtn.setAttribute('aria-expanded',String(open));
     });
     shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
       opt.addEventListener('click',()=>{
         state.accessLevel=opt.dataset.accessLevel||'private';
         accessMenu?.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
         commitAccessChange();
       });
     });

     window.addEventListener('online',()=>{
       updateSyncBadge();
       if(state.pendingSync)void pushAccessToServer(true);
       else void pullAccessFromServer();
     });
     window.addEventListener('offline',()=>updateSyncBadge());
     window.addEventListener('storage',(e)=>{
       const pid=getProjectId();
       if(e.key===getStorageKey(pid)&&e.newValue){
         state=readLocalAccess(pid);
         renderAccessUI();
       }
     });

     // Sync when modal opens
     const obs=new MutationObserver(()=>{
       if(shareModal.style.display!=='none')void pullAccessFromServer();
     });
     obs.observe(shareModal,{attributes:true,attributeFilter:['style']});
     renderAccessUI();

     shareBox.querySelector('#btn-copy-share-link')?.addEventListener('click',()=>{
       window.copyShareLinkToClipboard?.();
       const span=shareBox.querySelector('#btn-copy-share-link span');
       if(span){const prev=span.textContent;span.textContent='Copied!';setTimeout(()=>{span.textContent=prev;},1400);}
     });
     shareBox.querySelectorAll('[data-share-act]').forEach(btn=>{
       btn.addEventListener('click',()=>{
         const act=btn.dataset.shareAct;
         if(act==='download'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else if(act==='public'){
           if(state.accessLevel==='private'){
             state.accessLevel='view';
             commitAccessChange();
           }
           shareBox.querySelector('#btn-copy-share-link')?.click();
         }else if(act==='embed'){
           window.quickShareOption?.('copy_embed');
         }else if(act==='template'){
           window.closeGlobalShareModal?.();
           document.getElementById('btn-top-turn-template')?.click();
         }else if(act==='youtube'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else{
           window.shareToSocialPlatform?.(act);
         }
       });
     });
     shareModal.addEventListener('click',e=>{
       if(accessMenu&&!accessMenu.contains(e.target)&&!accessToggleBtn?.contains(e.target)){
         accessMenu.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
       }
       if(e.target===shareModal)window.closeGlobalShareModal?.();
     });
   }
 })();

 // Clean Animation Trigger + Side-Opening Live Animated Preview Popover
 (function initAnimationVisualGrid(){
   const sel=document.getElementById('text-anim');
   if(!sel||sel.dataset.rmVisualAnim)return;
   sel.dataset.rmVisualAnim='true';
   sel.classList.add('rm-visual-select-hidden');
   const presets=[
     {value:'pop',label:'Word Pop',cls:'rm-anim-demo-pop'},
     {value:'materialize',label:'Materialize',cls:'rm-anim-demo-fade'},
     {value:'slide_up',label:'Slide Up',cls:'rm-anim-demo-slide'},
     {value:'zoom_in',label:'Zoom In',cls:'rm-anim-demo-zoom'},
     {value:'typewriter',label:'Typewriter',cls:'rm-anim-demo-type'},
     {value:'stamp',label:'Impact',cls:'rm-anim-demo-stamp'},
     {value:'fade',label:'Fade In',cls:'rm-anim-demo-fade'},
     {value:'none',label:'Static',cls:''}
   ];
   const getLabel=(v)=>presets.find(p=>p.value===v)?.label||sel.selectedOptions[0]?.textContent||'Animation';
   const wrap=document.createElement('details');
   wrap.className='rm-anim-picker';
   wrap.innerHTML=`
     <summary class="rm-anim-trigger"><span class="rm-anim-current">${getLabel(sel.value)}</span><em>Preview ▾</em></summary>
     <div class="rm-anim-popover">
       <div class="rm-anim-popover-head"><strong>Animation Style</strong><span>Live motion preview</span></div>
       <div class="rm-anim-card-grid">
         ${presets.map(p=>`<button type="button" class="rm-anim-card ${sel.value===p.value?'is-active':''}" data-val="${p.value}"><div class="rm-anim-stage"><span class="rm-anim-sample ${p.cls}">Aa</span></div><span>${p.label}</span></button>`).join('')}
       </div>
     </div>`;
   sel.after(wrap);
   const pop=wrap.querySelector('.rm-anim-popover');
   const cur=wrap.querySelector('.rm-anim-current');
   wrap.addEventListener('toggle',()=>{
     if(wrap.open&&pop){
       const r=wrap.getBoundingClientRect();
       pop.style.left=Math.max(12,Math.round(r.left-290))+'px';
       pop.style.top=Math.max(12,Math.min(Math.round(r.top-40),window.innerHeight-280))+'px';
     }
   });
   const sync=()=>{
     if(cur)cur.textContent=getLabel(sel.value);
     wrap.querySelectorAll('.rm-anim-card').forEach(b=>b.classList.toggle('is-active',b.dataset.val===sel.value));
   };
   wrap.querySelectorAll('.rm-anim-card').forEach(btn=>{
     btn.addEventListener('click',()=>{
       sel.value=btn.dataset.val;
       sel.dispatchEvent(new Event('change',{bubbles:true}));
       wrap.open=false;sync();
     });
   });
   sel.addEventListener('change',sync);
   document.addEventListener('click',e=>{if(!wrap.contains(e.target))wrap.open=false;});
   // Convert Export Modal Resolution, FPS & Bitrate presets into custom Regaarder dropdowns + compact 2x2 grid arrangement
   const exportModal=document.getElementById('export-studio-modal');
   if(exportModal&&!exportModal.dataset.rmDropdowns){
     exportModal.dataset.rmDropdowns='true';
     exportModal.querySelectorAll('.export-card-option').forEach(card=>{
       const sub=card.querySelector('.export-card-sub')?.textContent?.trim();
       if(sub&&!card.title)card.title=sub;
     });
     const buildCustomSelect=(btns,onPick)=>{
       const wrap=document.createElement('div');
       wrap.className='rm-custom-select';
       const trigger=document.createElement('button');
       trigger.type='button';
       trigger.className='rm-custom-select-trigger';
       const activeBtn=btns.find(b=>b.classList.contains('active'))||btns[0];
       const labelSpan=document.createElement('span');
       labelSpan.className='rm-custom-select-label';
       labelSpan.textContent=activeBtn?activeBtn.textContent.trim():'';
       const chev=document.createElementNS('http://www.w3.org/2000/svg','svg');
       chev.setAttribute('viewBox','0 0 16 16');
       chev.setAttribute('class','rm-custom-select-chev');
       chev.innerHTML='<path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z" fill="currentColor"/>';
       trigger.append(labelSpan,chev);
       const menu=document.createElement('div');
       menu.className='rm-custom-select-menu';
       btns.forEach((b,idx)=>{
         const opt=document.createElement('button');
         opt.type='button';
         opt.className='rm-custom-select-opt'+(b.classList.contains('active')?' is-selected':'');
         opt.textContent=b.textContent.trim();
         opt.addEventListener('click',e=>{
           e.stopPropagation();
           b.click();
           labelSpan.textContent=b.textContent.trim();
           menu.querySelectorAll('.rm-custom-select-opt').forEach((o,j)=>o.classList.toggle('is-selected',j===idx));
           wrap.classList.remove('is-open');
           if(onPick)onPick(b);
         });
         menu.appendChild(opt);
       });
       trigger.addEventListener('click',e=>{
         e.stopPropagation();
         const wasOpen=wrap.classList.contains('is-open');
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
         if(!wasOpen)wrap.classList.add('is-open');
       });
       wrap.append(trigger,menu);
       return{wrap,labelSpan,menu};
     };
     exportModal.querySelectorAll('.export-two-col .export-form-group > div').forEach(grid=>{
       const btns=[...grid.querySelectorAll('button')];
       if(!btns.length)return;
       grid.classList.add('rm-visual-select-hidden');
       grid.after(buildCustomSelect(btns).wrap);
     });
     const twoCol=exportModal.querySelector('.export-two-col');
     const presetGrid=exportModal.querySelector('.export-bitrate-presets');
     const codecGroup=exportModal.querySelector('.export-codec-toggle')?.closest('.export-form-group');
     if(twoCol&&presetGrid&&codecGroup){
       const presetBtns=[...presetGrid.querySelectorAll('button')];
       if(presetBtns.length){
         presetGrid.classList.add('rm-visual-select-hidden');
         const qualityGroup=document.createElement('div');
         qualityGroup.className='export-form-group';
         const lbl=document.createElement('label');
         lbl.className='export-section-label';
         lbl.textContent='Quality Preset';
         const qSelect=buildCustomSelect(presetBtns);
         qualityGroup.append(lbl,qSelect.wrap);
         const settingsRow=document.createElement('div');
         settingsRow.className='rm-export-settings-row';
         twoCol.after(settingsRow);
         settingsRow.append(qualityGroup,codecGroup);
         const slider=exportModal.querySelector('#export-bitrate-slider');
         if(slider){
           slider.addEventListener('input',()=>{
             const active=presetBtns.find(b=>b.classList.contains('active'));
             qSelect.labelSpan.textContent=active?active.textContent.trim():`Custom (${slider.value}M)`;
           });
         }
       }
     }
     document.addEventListener('click',e=>{
       if(!e.target.closest?.('.rm-custom-select')){
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
       }
     });
     document.getElementById('btn-export-modal-share')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
     document.getElementById('btn-top-share-project')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
   }

   // Unified Canva-style flat Share Popover (#modal-global-share-project) with Access Levels & Online/Offline Sync
   const shareModal=document.getElementById('modal-global-share-project');
   const shareBox=shareModal?.querySelector('.vector-modal-box');
   if(shareModal&&shareBox&&!shareModal.dataset.rmCanvaShare){
     shareModal.dataset.rmCanvaShare='true';
     const hiddenLink=document.getElementById('input-global-share-link');
     if(hiddenLink)hiddenLink.style.display='none';

     const ACCESS_LEVELS=[
       {id:'private',label:'Only you can access',desc:'Restricted to invited collaborators',locked:true},
       {id:'view',label:'Can view',desc:'Anyone with the link can view renders',locked:false},
       {id:'preview',label:'Can preview',desc:'Anyone with the link can preview playback',locked:false},
       {id:'comment',label:'Can review & comment',desc:'Preview and leave timeline notes',locked:false},
       {id:'edit',label:'Can collaborate & edit',desc:'Full editing access to scenes & layers',locked:false}
     ];
     const ROLE_LABELS={view:'Can view',preview:'Can preview',comment:'Can comment',edit:'Can edit'};
     const STORAGE_PREFIX='rg_project_access_v1:';
     const getProjectId=()=>String(window._currentProjectId||new URLSearchParams(window.location.search).get('project')||'default_project');
     const getStorageKey=(pid)=>STORAGE_PREFIX+pid;

     const readLocalAccess=(pid)=>{
       try{
         const raw=localStorage.getItem(getStorageKey(pid));
         if(raw){
           const p=JSON.parse(raw);
           if(p&&typeof p==='object'){
             return {
               projectId:pid,
               accessLevel:p.accessLevel||'private',
               collaborators:Array.isArray(p.collaborators)?p.collaborators:[],
               updatedAt:Number(p.updatedAt)||0,
               pendingSync:Boolean(p.pendingSync)
             };
           }
         }
       }catch(_){}
       return {projectId:pid,accessLevel:'private',collaborators:[],updatedAt:0,pendingSync:false};
     };

     const writeLocalAccess=(state)=>{
       try{localStorage.setItem(getStorageKey(state.projectId),JSON.stringify(state));}catch(_){}
     };

     let state=readLocalAccess(getProjectId());
     let syncStatus=navigator.onLine?(state.pendingSync?'pending':'synced'):'offline';

     shareBox.innerHTML=`
       <div class="rm-share-header">
         <div style="display:flex;align-items:center;gap:8px;">
           <h4>People with access</h4>
           <button type="button" class="rm-share-sync-pill" id="rm-share-sync-pill" title="Click to sync access settings">
             <span class="rm-share-sync-dot"></span>
             <span id="rm-share-sync-text">Synced</span>
           </button>
         </div>
         <button type="button" class="rm-share-close" aria-label="Close">&#x2715;</button>
       </div>
       <div class="rm-share-search">
         <input type="email" required id="rm-share-invite-input" aria-label="Recipient email" placeholder="Regaarder account email">
         <button type="button" class="rm-share-invite-btn" id="rm-share-invite-submit">Share copy</button>
       </div>
       <div id="rm-share-copy-status" role="status"></div>
       <div class="rm-share-avatars" id="rm-share-avatars-bar">
         <div class="rm-share-avatar" title="You (Owner)">R</div>
         <button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>
       </div>
       <div class="rm-share-collab-list" id="rm-share-collab-list"></div>
       <div style="font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;">Access level</div>
       <div class="rm-share-access-wrap">
         <button type="button" class="rm-share-access-row" id="rm-share-access-toggle" aria-expanded="false">
           <span class="rm-share-access-left">
             <svg id="rm-share-access-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5V4.5a2 2 0 1 0-4 0V6h4Z"/></svg>
             <span id="rm-share-access-label">Only you can access</span>
           </span>
           <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"/></svg>
         </button>
         <div class="rm-share-access-menu" id="rm-share-access-menu">
           ${ACCESS_LEVELS.map(opt=>`
             <button type="button" class="rm-share-access-option" data-access-level="${opt.id}">
               <strong>${opt.label}</strong>
               <span>${opt.desc}</span>
             </button>
           `).join('')}
         </div>
       </div>
       <button type="button" class="rm-share-copy-btn" id="btn-copy-share-link">
         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M6.354 5.5H4a3 3 0 0 0 0 6h3a3 3 0 0 0 2.83-4H9c-.086 0-.17.01-.25.031A2 2 0 0 1 7 10.5H4a2 2 0 1 1 0-4h1.535c.218-.376.495-.714.82-1Z"/><path d="M9 5.5a3 3 0 0 0-2.83 4h1.098A2 2 0 0 1 9 6.5h3a2 2 0 1 1 0 4h-1.535a4.02 4.02 0 0 1-.82 1H12a3 3 0 1 0 0-6H9Z"/></svg>
         <span>Copy link</span>
       </button>
       <div class="rm-share-divider"></div>
       <div class="rm-share-actions-grid">
         <button type="button" class="rm-share-circle-action" data-share-act="download">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M5 20h14v-2H5v2zm7-16v8.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V4h1z"/></svg></div>
           <span>Download</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="public">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></div>
           <span>Public link</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="youtube">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="#f87171"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg></div>
           <span>YouTube</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="tiktok">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f472b6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.29 1.76-.23.77-.14 1.62.24 2.33.43.77 1.22 1.34 2.08 1.51.81.18 1.68.07 2.41-.33.72-.37 1.25-1.05 1.41-1.84.11-.64.1-1.3.1-1.95V.02z"/></svg></div>
           <span>TikTok</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="twitter">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="#e2e8f0"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
           <span>X / Twitter</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="whatsapp">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#4ade80"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2Z"/></svg></div>
           <span>WhatsApp</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="embed">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#c4b5fd" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg></div>
           <span>Embed</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="template">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></div>
           <span>Template</span>
         </button>
       </div>`;
     if(hiddenLink)shareBox.appendChild(hiddenLink);

     const updateSyncBadge=()=>{
       const pill=shareBox.querySelector('#rm-share-sync-pill');
       const txt=shareBox.querySelector('#rm-share-sync-text');
       if(!pill||!txt)return;
       pill.classList.remove('is-offline','is-pending','is-syncing');
       if(!navigator.onLine){
         syncStatus='offline';
         pill.classList.add('is-offline');
         txt.textContent=state.pendingSync?'Offline · Pending sync':'Offline · Saved';
       }else if(syncStatus==='syncing'){
         pill.classList.add('is-syncing');
         txt.textContent='Syncing...';
       }else if(state.pendingSync){
         pill.classList.add('is-pending');
         txt.textContent='Pending sync';
       }else{
         syncStatus='synced';
         txt.textContent='Synced';
       }
     };

     const renderAccessUI=()=>{
       const current=ACCESS_LEVELS.find(a=>a.id===state.accessLevel)||ACCESS_LEVELS[0];
       const lbl=shareBox.querySelector('#rm-share-access-label');
       if(lbl)lbl.textContent=current.label;
       shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
         opt.classList.toggle('is-active',opt.dataset.accessLevel===current.id);
       });

       if(hiddenLink){
         const origin=window.location.origin||'https://magnates.studio';
         hiddenLink.value=`${origin}/?project=${encodeURIComponent(state.projectId)}&access=${encodeURIComponent(current.id)}`;
       }

       const avatarsBar=shareBox.querySelector('#rm-share-avatars-bar');
       if(avatarsBar){
         const collabAvatars=state.collaborators.slice(0,5).map(c=>{
           const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
           const roleText=ROLE_LABELS[c.role]||c.role;
           return `<div class="rm-share-avatar" style="background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);" title="${c.email} (${roleText})">${ch}</div>`;
         }).join('');
         avatarsBar.innerHTML=`<div class="rm-share-avatar" title="You (Owner)">R</div>${collabAvatars}<button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>`;
         avatarsBar.querySelector('.rm-share-avatar-add')?.addEventListener('click',()=>{
           shareBox.querySelector('#rm-share-invite-input')?.focus();
         });
       }

       const listEl=shareBox.querySelector('#rm-share-collab-list');
       if(listEl){
         if(!state.collaborators.length){
           listEl.innerHTML='';
         }else{
           listEl.innerHTML=state.collaborators.map((c,idx)=>{
             const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
             return `<div class="rm-share-collab-row" data-collab-idx="${idx}">
               <div class="rm-share-collab-info">
                 <div class="rm-share-avatar" style="width:24px;height:24px;font-size:10px;background:rgba(59,130,246,0.25);">${ch}</div>
                 <div class="rm-share-collab-meta">
                   <span class="rm-share-collab-name">${c.email}</span>
                   <span class="rm-share-collab-sub">${state.pendingSync&&!navigator.onLine?'Queued offline':'Collaborator'}</span>
                 </div>
               </div>
               <select class="rm-share-role-select" data-collab-role="${idx}" aria-label="Access level for ${c.email}">
                 <option value="view" ${c.role==='view'?'selected':''}>Can view</option>
                 <option value="preview" ${c.role==='preview'?'selected':''}>Can preview</option>
                 <option value="comment" ${c.role==='comment'?'selected':''}>Can comment</option>
                 <option value="edit" ${c.role==='edit'?'selected':''}>Can edit</option>
                 <option value="remove">Remove</option>
               </select>
             </div>`;
           }).join('');
           listEl.querySelectorAll('[data-collab-role]').forEach(sel=>{
             sel.addEventListener('change',()=>{
               const idx=Number(sel.dataset.collabRole);
               if(sel.value==='remove'){
                 state.collaborators.splice(idx,1);
               }else if(state.collaborators[idx]){
                 state.collaborators[idx].role=sel.value;
               }
               commitAccessChange();
             });
           });
         }
       }
       updateSyncBadge();
     };

     const pushAccessToServer=async(forceSync=false)=>{
       if(!navigator.onLine){
         updateSyncBadge();
         return;
       }
       syncStatus='syncing';
       updateSyncBadge();
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(state.projectId)}/access`,{
           method:'PUT',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({
             accessLevel:state.accessLevel,
             collaborators:state.collaborators,
             clientUpdatedAt:state.updatedAt||Date.now(),
             forceSync
           })
         });
         if(!res.ok)throw new Error(`HTTP ${res.status}`);
         const data=await res.json();
         if(data&&data.success){
           state={
             projectId:state.projectId,
             accessLevel:data.accessLevel||state.accessLevel,
             collaborators:Array.isArray(data.collaborators)?data.collaborators:state.collaborators,
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           syncStatus='synced';
           renderAccessUI();
         }
       }catch(_){
         state.pendingSync=true;
         writeLocalAccess(state);
         syncStatus=navigator.onLine?'pending':'offline';
         updateSyncBadge();
       }
     };

     const pullAccessFromServer=async()=>{
       const pid=getProjectId();
       state=readLocalAccess(pid);
       renderAccessUI();
       if(!navigator.onLine)return;
       if(state.pendingSync){
         await pushAccessToServer(false);
         return;
       }
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(pid)}/access`);
         if(!res.ok)return;
         const data=await res.json();
         if(data&&data.success&&Number(data.updatedAt)>state.updatedAt){
           state={
             projectId:pid,
             accessLevel:data.accessLevel||'private',
             collaborators:Array.isArray(data.collaborators)?data.collaborators:[],
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           renderAccessUI();
         }
       }catch(_){
         updateSyncBadge();
       }
     };

     const commitAccessChange=()=>{
       state.updatedAt=Date.now();
       state.pendingSync=true;
       writeLocalAccess(state);
       renderAccessUI();
       void pushAccessToServer(true);
     };

     const addCollaboratorFromInput=async()=>{
       const input=shareBox.querySelector('#rm-share-invite-input');
       const button=shareBox.querySelector('#rm-share-invite-submit');
       const status=shareBox.querySelector('#rm-share-copy-status');
       if(button.disabled || !input.reportValidity())return;
       button.disabled=true;
       status.textContent='Sharing copy…';
       try{
         const snapshot=getSerializableClips();
         snapshot.projectName=getCurrentProjectName();
         const response=await fetch('/api/cloud/projects/share-copy',{
           method:'POST',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({email:input.value,snapshot})
         });
         const result=await response.json();
         if(!response.ok || !result.success)throw new Error(result.error || 'Could not share the project.');
         input.value='';
         status.textContent='Copy saved to the recipient’s cloud projects.';
       }catch(error){
         status.textContent=error.message;
       }finally{
         button.disabled=false;
       }
     };

     shareBox.querySelector('.rm-share-close')?.addEventListener('click',()=>window.closeGlobalShareModal?.());
     shareBox.querySelector('#rm-share-sync-pill')?.addEventListener('click',()=>void pushAccessToServer(true));
     shareBox.querySelector('#rm-share-invite-submit')?.addEventListener('click',addCollaboratorFromInput);
     shareBox.querySelector('#rm-share-invite-input')?.addEventListener('keydown',(e)=>{
       if(e.key==='Enter'){e.preventDefault();addCollaboratorFromInput();}
     });

     const accessToggleBtn=shareBox.querySelector('#rm-share-access-toggle');
     const accessMenu=shareBox.querySelector('#rm-share-access-menu');
     accessToggleBtn?.addEventListener('click',(e)=>{
       e.stopPropagation();
       const open=!accessMenu?.classList.contains('is-open');
       accessMenu?.classList.toggle('is-open',open);
       accessToggleBtn.setAttribute('aria-expanded',String(open));
     });
     shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
       opt.addEventListener('click',()=>{
         state.accessLevel=opt.dataset.accessLevel||'private';
         accessMenu?.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
         commitAccessChange();
       });
     });

     window.addEventListener('online',()=>{
       updateSyncBadge();
       if(state.pendingSync)void pushAccessToServer(true);
       else void pullAccessFromServer();
     });
     window.addEventListener('offline',()=>updateSyncBadge());
     window.addEventListener('storage',(e)=>{
       const pid=getProjectId();
       if(e.key===getStorageKey(pid)&&e.newValue){
         state=readLocalAccess(pid);
         renderAccessUI();
       }
     });

     // Sync when modal opens
     const obs=new MutationObserver(()=>{
       if(shareModal.style.display!=='none')void pullAccessFromServer();
     });
     obs.observe(shareModal,{attributes:true,attributeFilter:['style']});
     renderAccessUI();

     shareBox.querySelector('#btn-copy-share-link')?.addEventListener('click',()=>{
       window.copyShareLinkToClipboard?.();
       const span=shareBox.querySelector('#btn-copy-share-link span');
       if(span){const prev=span.textContent;span.textContent='Copied!';setTimeout(()=>{span.textContent=prev;},1400);}
     });
     shareBox.querySelectorAll('[data-share-act]').forEach(btn=>{
       btn.addEventListener('click',()=>{
         const act=btn.dataset.shareAct;
         if(act==='download'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else if(act==='public'){
           if(state.accessLevel==='private'){
             state.accessLevel='view';
             commitAccessChange();
           }
           shareBox.querySelector('#btn-copy-share-link')?.click();
         }else if(act==='embed'){
           window.quickShareOption?.('copy_embed');
         }else if(act==='template'){
           window.closeGlobalShareModal?.();
           document.getElementById('btn-top-turn-template')?.click();
         }else if(act==='youtube'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else{
           window.shareToSocialPlatform?.(act);
         }
       });
     });
     shareModal.addEventListener('click',e=>{
       if(accessMenu&&!accessMenu.contains(e.target)&&!accessToggleBtn?.contains(e.target)){
         accessMenu.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
       }
       if(e.target===shareModal)window.closeGlobalShareModal?.();
     });
   }
 })();

 // Side-Opening Visual SFX Picker for #text-sfx
 (function initSfxVisualPicker(){
   const sel=document.getElementById('text-sfx');
   if(!sel||sel.dataset.rmSfxPicker)return;
   sel.dataset.rmSfxPicker='true';
   sel.classList.add('rm-visual-select-hidden');
   const shortNames={
     whoosh:'Cinematic Whoosh',gentle_wind:'Gentle Wind',pencil_circle:'Pencil Circle',
     pencil_scribble:'Pencil Scribble',marker_swipe:'Marker Swipe',paper_tear:'Paper Tear',
     pop_cork:'Bubble Pop',bass_thud:'Bass Impact',camera_click:'Camera Click',
     glitch_burst:'Digital Glitch',none:'Silent'
   };
   const items=[...sel.options].map(o=>({value:o.value,label:shortNames[o.value]||o.textContent}));
   const getLabel=(v)=>items.find(i=>i.value===v)?.label||'Sound Effect';
   const wrap=document.createElement('details');
   wrap.className='rm-sfx-picker';
   wrap.innerHTML=`
     <summary class="rm-anim-trigger"><span class="rm-sfx-current">${getLabel(sel.value)}</span><em>Preview ▾</em></summary>
     <div class="rm-sfx-popover">
       <div class="rm-anim-popover-head"><strong>Sound Effect (SFX)</strong><span>Click to select</span></div>
       <div class="rm-sfx-list">
         ${items.map(it=>`<div class="rm-sfx-row ${sel.value===it.value?'is-active':''}" data-val="${it.value}"><button type="button" class="rm-sfx-select"><span class="rm-sfx-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>${it.label}</span></button>${it.value!=='none'?`<button type="button" class="rm-sfx-play" title="Play preview">▶</button>`:''}</div>`).join('')}
       </div>
     </div>`;
   sel.after(wrap);
   const pop=wrap.querySelector('.rm-sfx-popover');
   const cur=wrap.querySelector('.rm-sfx-current');
   wrap.addEventListener('toggle',()=>{
     if(wrap.open&&pop){
       const r=wrap.getBoundingClientRect();
       pop.style.left=Math.max(12,Math.round(r.left-270))+'px';
       pop.style.top=Math.max(12,Math.min(Math.round(r.top-80),window.innerHeight-340))+'px';
     }
   });
   const sync=()=>{
     if(cur)cur.textContent=getLabel(sel.value);
     wrap.querySelectorAll('.rm-sfx-row').forEach(row=>row.classList.toggle('is-active',row.dataset.val===sel.value));
   };
   wrap.querySelectorAll('.rm-sfx-select').forEach(btn=>{
     btn.addEventListener('click',()=>{
       sel.value=btn.closest('.rm-sfx-row').dataset.val;
       sel.dispatchEvent(new Event('change',{bubbles:true}));
       wrap.open=false;sync();
     });
   });
   wrap.querySelectorAll('.rm-sfx-play').forEach(btn=>{
     btn.addEventListener('click',e=>{
       e.stopPropagation();
       sel.value=btn.closest('.rm-sfx-row').dataset.val;
       sel.dispatchEvent(new Event('change',{bubbles:true}));
       sync();
       document.getElementById('btn-preview-text-sfx')?.click();
     });
   });
   sel.addEventListener('change',sync);
   document.addEventListener('click',e=>{if(!wrap.contains(e.target))wrap.open=false;});
   // Convert Export Modal Resolution, FPS & Bitrate presets into custom Regaarder dropdowns + compact 2x2 grid arrangement
   const exportModal=document.getElementById('export-studio-modal');
   if(exportModal&&!exportModal.dataset.rmDropdowns){
     exportModal.dataset.rmDropdowns='true';
     exportModal.querySelectorAll('.export-card-option').forEach(card=>{
       const sub=card.querySelector('.export-card-sub')?.textContent?.trim();
       if(sub&&!card.title)card.title=sub;
     });
     const buildCustomSelect=(btns,onPick)=>{
       const wrap=document.createElement('div');
       wrap.className='rm-custom-select';
       const trigger=document.createElement('button');
       trigger.type='button';
       trigger.className='rm-custom-select-trigger';
       const activeBtn=btns.find(b=>b.classList.contains('active'))||btns[0];
       const labelSpan=document.createElement('span');
       labelSpan.className='rm-custom-select-label';
       labelSpan.textContent=activeBtn?activeBtn.textContent.trim():'';
       const chev=document.createElementNS('http://www.w3.org/2000/svg','svg');
       chev.setAttribute('viewBox','0 0 16 16');
       chev.setAttribute('class','rm-custom-select-chev');
       chev.innerHTML='<path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z" fill="currentColor"/>';
       trigger.append(labelSpan,chev);
       const menu=document.createElement('div');
       menu.className='rm-custom-select-menu';
       btns.forEach((b,idx)=>{
         const opt=document.createElement('button');
         opt.type='button';
         opt.className='rm-custom-select-opt'+(b.classList.contains('active')?' is-selected':'');
         opt.textContent=b.textContent.trim();
         opt.addEventListener('click',e=>{
           e.stopPropagation();
           b.click();
           labelSpan.textContent=b.textContent.trim();
           menu.querySelectorAll('.rm-custom-select-opt').forEach((o,j)=>o.classList.toggle('is-selected',j===idx));
           wrap.classList.remove('is-open');
           if(onPick)onPick(b);
         });
         menu.appendChild(opt);
       });
       trigger.addEventListener('click',e=>{
         e.stopPropagation();
         const wasOpen=wrap.classList.contains('is-open');
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
         if(!wasOpen)wrap.classList.add('is-open');
       });
       wrap.append(trigger,menu);
       return{wrap,labelSpan,menu};
     };
     exportModal.querySelectorAll('.export-two-col .export-form-group > div').forEach(grid=>{
       const btns=[...grid.querySelectorAll('button')];
       if(!btns.length)return;
       grid.classList.add('rm-visual-select-hidden');
       grid.after(buildCustomSelect(btns).wrap);
     });
     const twoCol=exportModal.querySelector('.export-two-col');
     const presetGrid=exportModal.querySelector('.export-bitrate-presets');
     const codecGroup=exportModal.querySelector('.export-codec-toggle')?.closest('.export-form-group');
     if(twoCol&&presetGrid&&codecGroup){
       const presetBtns=[...presetGrid.querySelectorAll('button')];
       if(presetBtns.length){
         presetGrid.classList.add('rm-visual-select-hidden');
         const qualityGroup=document.createElement('div');
         qualityGroup.className='export-form-group';
         const lbl=document.createElement('label');
         lbl.className='export-section-label';
         lbl.textContent='Quality Preset';
         const qSelect=buildCustomSelect(presetBtns);
         qualityGroup.append(lbl,qSelect.wrap);
         const settingsRow=document.createElement('div');
         settingsRow.className='rm-export-settings-row';
         twoCol.after(settingsRow);
         settingsRow.append(qualityGroup,codecGroup);
         const slider=exportModal.querySelector('#export-bitrate-slider');
         if(slider){
           slider.addEventListener('input',()=>{
             const active=presetBtns.find(b=>b.classList.contains('active'));
             qSelect.labelSpan.textContent=active?active.textContent.trim():`Custom (${slider.value}M)`;
           });
         }
       }
     }
     document.addEventListener('click',e=>{
       if(!e.target.closest?.('.rm-custom-select')){
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
       }
     });
     document.getElementById('btn-export-modal-share')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
     document.getElementById('btn-top-share-project')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
   }

   // Unified Canva-style flat Share Popover (#modal-global-share-project) with Access Levels & Online/Offline Sync
   const shareModal=document.getElementById('modal-global-share-project');
   const shareBox=shareModal?.querySelector('.vector-modal-box');
   if(shareModal&&shareBox&&!shareModal.dataset.rmCanvaShare){
     shareModal.dataset.rmCanvaShare='true';
     const hiddenLink=document.getElementById('input-global-share-link');
     if(hiddenLink)hiddenLink.style.display='none';

     const ACCESS_LEVELS=[
       {id:'private',label:'Only you can access',desc:'Restricted to invited collaborators',locked:true},
       {id:'view',label:'Can view',desc:'Anyone with the link can view renders',locked:false},
       {id:'preview',label:'Can preview',desc:'Anyone with the link can preview playback',locked:false},
       {id:'comment',label:'Can review & comment',desc:'Preview and leave timeline notes',locked:false},
       {id:'edit',label:'Can collaborate & edit',desc:'Full editing access to scenes & layers',locked:false}
     ];
     const ROLE_LABELS={view:'Can view',preview:'Can preview',comment:'Can comment',edit:'Can edit'};
     const STORAGE_PREFIX='rg_project_access_v1:';
     const getProjectId=()=>String(window._currentProjectId||new URLSearchParams(window.location.search).get('project')||'default_project');
     const getStorageKey=(pid)=>STORAGE_PREFIX+pid;

     const readLocalAccess=(pid)=>{
       try{
         const raw=localStorage.getItem(getStorageKey(pid));
         if(raw){
           const p=JSON.parse(raw);
           if(p&&typeof p==='object'){
             return {
               projectId:pid,
               accessLevel:p.accessLevel||'private',
               collaborators:Array.isArray(p.collaborators)?p.collaborators:[],
               updatedAt:Number(p.updatedAt)||0,
               pendingSync:Boolean(p.pendingSync)
             };
           }
         }
       }catch(_){}
       return {projectId:pid,accessLevel:'private',collaborators:[],updatedAt:0,pendingSync:false};
     };

     const writeLocalAccess=(state)=>{
       try{localStorage.setItem(getStorageKey(state.projectId),JSON.stringify(state));}catch(_){}
     };

     let state=readLocalAccess(getProjectId());
     let syncStatus=navigator.onLine?(state.pendingSync?'pending':'synced'):'offline';

     shareBox.innerHTML=`
       <div class="rm-share-header">
         <div style="display:flex;align-items:center;gap:8px;">
           <h4>People with access</h4>
           <button type="button" class="rm-share-sync-pill" id="rm-share-sync-pill" title="Click to sync access settings">
             <span class="rm-share-sync-dot"></span>
             <span id="rm-share-sync-text">Synced</span>
           </button>
         </div>
         <button type="button" class="rm-share-close" aria-label="Close">&#x2715;</button>
       </div>
       <div class="rm-share-search">
         <input type="email" required id="rm-share-invite-input" aria-label="Recipient email" placeholder="Regaarder account email">
         <button type="button" class="rm-share-invite-btn" id="rm-share-invite-submit">Share copy</button>
       </div>
       <div id="rm-share-copy-status" role="status"></div>
       <div class="rm-share-avatars" id="rm-share-avatars-bar">
         <div class="rm-share-avatar" title="You (Owner)">R</div>
         <button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>
       </div>
       <div class="rm-share-collab-list" id="rm-share-collab-list"></div>
       <div style="font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;">Access level</div>
       <div class="rm-share-access-wrap">
         <button type="button" class="rm-share-access-row" id="rm-share-access-toggle" aria-expanded="false">
           <span class="rm-share-access-left">
             <svg id="rm-share-access-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5V4.5a2 2 0 1 0-4 0V6h4Z"/></svg>
             <span id="rm-share-access-label">Only you can access</span>
           </span>
           <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"/></svg>
         </button>
         <div class="rm-share-access-menu" id="rm-share-access-menu">
           ${ACCESS_LEVELS.map(opt=>`
             <button type="button" class="rm-share-access-option" data-access-level="${opt.id}">
               <strong>${opt.label}</strong>
               <span>${opt.desc}</span>
             </button>
           `).join('')}
         </div>
       </div>
       <button type="button" class="rm-share-copy-btn" id="btn-copy-share-link">
         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M6.354 5.5H4a3 3 0 0 0 0 6h3a3 3 0 0 0 2.83-4H9c-.086 0-.17.01-.25.031A2 2 0 0 1 7 10.5H4a2 2 0 1 1 0-4h1.535c.218-.376.495-.714.82-1Z"/><path d="M9 5.5a3 3 0 0 0-2.83 4h1.098A2 2 0 0 1 9 6.5h3a2 2 0 1 1 0 4h-1.535a4.02 4.02 0 0 1-.82 1H12a3 3 0 1 0 0-6H9Z"/></svg>
         <span>Copy link</span>
       </button>
       <div class="rm-share-divider"></div>
       <div class="rm-share-actions-grid">
         <button type="button" class="rm-share-circle-action" data-share-act="download">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M5 20h14v-2H5v2zm7-16v8.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V4h1z"/></svg></div>
           <span>Download</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="public">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></div>
           <span>Public link</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="youtube">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="#f87171"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg></div>
           <span>YouTube</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="tiktok">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f472b6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.29 1.76-.23.77-.14 1.62.24 2.33.43.77 1.22 1.34 2.08 1.51.81.18 1.68.07 2.41-.33.72-.37 1.25-1.05 1.41-1.84.11-.64.1-1.3.1-1.95V.02z"/></svg></div>
           <span>TikTok</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="twitter">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="#e2e8f0"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
           <span>X / Twitter</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="whatsapp">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#4ade80"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2Z"/></svg></div>
           <span>WhatsApp</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="embed">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#c4b5fd" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg></div>
           <span>Embed</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="template">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></div>
           <span>Template</span>
         </button>
       </div>`;
     if(hiddenLink)shareBox.appendChild(hiddenLink);

     const updateSyncBadge=()=>{
       const pill=shareBox.querySelector('#rm-share-sync-pill');
       const txt=shareBox.querySelector('#rm-share-sync-text');
       if(!pill||!txt)return;
       pill.classList.remove('is-offline','is-pending','is-syncing');
       if(!navigator.onLine){
         syncStatus='offline';
         pill.classList.add('is-offline');
         txt.textContent=state.pendingSync?'Offline · Pending sync':'Offline · Saved';
       }else if(syncStatus==='syncing'){
         pill.classList.add('is-syncing');
         txt.textContent='Syncing...';
       }else if(state.pendingSync){
         pill.classList.add('is-pending');
         txt.textContent='Pending sync';
       }else{
         syncStatus='synced';
         txt.textContent='Synced';
       }
     };

     const renderAccessUI=()=>{
       const current=ACCESS_LEVELS.find(a=>a.id===state.accessLevel)||ACCESS_LEVELS[0];
       const lbl=shareBox.querySelector('#rm-share-access-label');
       if(lbl)lbl.textContent=current.label;
       shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
         opt.classList.toggle('is-active',opt.dataset.accessLevel===current.id);
       });

       if(hiddenLink){
         const origin=window.location.origin||'https://magnates.studio';
         hiddenLink.value=`${origin}/?project=${encodeURIComponent(state.projectId)}&access=${encodeURIComponent(current.id)}`;
       }

       const avatarsBar=shareBox.querySelector('#rm-share-avatars-bar');
       if(avatarsBar){
         const collabAvatars=state.collaborators.slice(0,5).map(c=>{
           const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
           const roleText=ROLE_LABELS[c.role]||c.role;
           return `<div class="rm-share-avatar" style="background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);" title="${c.email} (${roleText})">${ch}</div>`;
         }).join('');
         avatarsBar.innerHTML=`<div class="rm-share-avatar" title="You (Owner)">R</div>${collabAvatars}<button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>`;
         avatarsBar.querySelector('.rm-share-avatar-add')?.addEventListener('click',()=>{
           shareBox.querySelector('#rm-share-invite-input')?.focus();
         });
       }

       const listEl=shareBox.querySelector('#rm-share-collab-list');
       if(listEl){
         if(!state.collaborators.length){
           listEl.innerHTML='';
         }else{
           listEl.innerHTML=state.collaborators.map((c,idx)=>{
             const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
             return `<div class="rm-share-collab-row" data-collab-idx="${idx}">
               <div class="rm-share-collab-info">
                 <div class="rm-share-avatar" style="width:24px;height:24px;font-size:10px;background:rgba(59,130,246,0.25);">${ch}</div>
                 <div class="rm-share-collab-meta">
                   <span class="rm-share-collab-name">${c.email}</span>
                   <span class="rm-share-collab-sub">${state.pendingSync&&!navigator.onLine?'Queued offline':'Collaborator'}</span>
                 </div>
               </div>
               <select class="rm-share-role-select" data-collab-role="${idx}" aria-label="Access level for ${c.email}">
                 <option value="view" ${c.role==='view'?'selected':''}>Can view</option>
                 <option value="preview" ${c.role==='preview'?'selected':''}>Can preview</option>
                 <option value="comment" ${c.role==='comment'?'selected':''}>Can comment</option>
                 <option value="edit" ${c.role==='edit'?'selected':''}>Can edit</option>
                 <option value="remove">Remove</option>
               </select>
             </div>`;
           }).join('');
           listEl.querySelectorAll('[data-collab-role]').forEach(sel=>{
             sel.addEventListener('change',()=>{
               const idx=Number(sel.dataset.collabRole);
               if(sel.value==='remove'){
                 state.collaborators.splice(idx,1);
               }else if(state.collaborators[idx]){
                 state.collaborators[idx].role=sel.value;
               }
               commitAccessChange();
             });
           });
         }
       }
       updateSyncBadge();
     };

     const pushAccessToServer=async(forceSync=false)=>{
       if(!navigator.onLine){
         updateSyncBadge();
         return;
       }
       syncStatus='syncing';
       updateSyncBadge();
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(state.projectId)}/access`,{
           method:'PUT',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({
             accessLevel:state.accessLevel,
             collaborators:state.collaborators,
             clientUpdatedAt:state.updatedAt||Date.now(),
             forceSync
           })
         });
         if(!res.ok)throw new Error(`HTTP ${res.status}`);
         const data=await res.json();
         if(data&&data.success){
           state={
             projectId:state.projectId,
             accessLevel:data.accessLevel||state.accessLevel,
             collaborators:Array.isArray(data.collaborators)?data.collaborators:state.collaborators,
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           syncStatus='synced';
           renderAccessUI();
         }
       }catch(_){
         state.pendingSync=true;
         writeLocalAccess(state);
         syncStatus=navigator.onLine?'pending':'offline';
         updateSyncBadge();
       }
     };

     const pullAccessFromServer=async()=>{
       const pid=getProjectId();
       state=readLocalAccess(pid);
       renderAccessUI();
       if(!navigator.onLine)return;
       if(state.pendingSync){
         await pushAccessToServer(false);
         return;
       }
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(pid)}/access`);
         if(!res.ok)return;
         const data=await res.json();
         if(data&&data.success&&Number(data.updatedAt)>state.updatedAt){
           state={
             projectId:pid,
             accessLevel:data.accessLevel||'private',
             collaborators:Array.isArray(data.collaborators)?data.collaborators:[],
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           renderAccessUI();
         }
       }catch(_){
         updateSyncBadge();
       }
     };

     const commitAccessChange=()=>{
       state.updatedAt=Date.now();
       state.pendingSync=true;
       writeLocalAccess(state);
       renderAccessUI();
       void pushAccessToServer(true);
     };

     const addCollaboratorFromInput=async()=>{
       const input=shareBox.querySelector('#rm-share-invite-input');
       const button=shareBox.querySelector('#rm-share-invite-submit');
       const status=shareBox.querySelector('#rm-share-copy-status');
       if(button.disabled || !input.reportValidity())return;
       button.disabled=true;
       status.textContent='Sharing copy…';
       try{
         const snapshot=getSerializableClips();
         snapshot.projectName=getCurrentProjectName();
         const response=await fetch('/api/cloud/projects/share-copy',{
           method:'POST',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({email:input.value,snapshot})
         });
         const result=await response.json();
         if(!response.ok || !result.success)throw new Error(result.error || 'Could not share the project.');
         input.value='';
         status.textContent='Copy saved to the recipient’s cloud projects.';
       }catch(error){
         status.textContent=error.message;
       }finally{
         button.disabled=false;
       }
     };

     shareBox.querySelector('.rm-share-close')?.addEventListener('click',()=>window.closeGlobalShareModal?.());
     shareBox.querySelector('#rm-share-sync-pill')?.addEventListener('click',()=>void pushAccessToServer(true));
     shareBox.querySelector('#rm-share-invite-submit')?.addEventListener('click',addCollaboratorFromInput);
     shareBox.querySelector('#rm-share-invite-input')?.addEventListener('keydown',(e)=>{
       if(e.key==='Enter'){e.preventDefault();addCollaboratorFromInput();}
     });

     const accessToggleBtn=shareBox.querySelector('#rm-share-access-toggle');
     const accessMenu=shareBox.querySelector('#rm-share-access-menu');
     accessToggleBtn?.addEventListener('click',(e)=>{
       e.stopPropagation();
       const open=!accessMenu?.classList.contains('is-open');
       accessMenu?.classList.toggle('is-open',open);
       accessToggleBtn.setAttribute('aria-expanded',String(open));
     });
     shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
       opt.addEventListener('click',()=>{
         state.accessLevel=opt.dataset.accessLevel||'private';
         accessMenu?.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
         commitAccessChange();
       });
     });

     window.addEventListener('online',()=>{
       updateSyncBadge();
       if(state.pendingSync)void pushAccessToServer(true);
       else void pullAccessFromServer();
     });
     window.addEventListener('offline',()=>updateSyncBadge());
     window.addEventListener('storage',(e)=>{
       const pid=getProjectId();
       if(e.key===getStorageKey(pid)&&e.newValue){
         state=readLocalAccess(pid);
         renderAccessUI();
       }
     });

     // Sync when modal opens
     const obs=new MutationObserver(()=>{
       if(shareModal.style.display!=='none')void pullAccessFromServer();
     });
     obs.observe(shareModal,{attributes:true,attributeFilter:['style']});
     renderAccessUI();

     shareBox.querySelector('#btn-copy-share-link')?.addEventListener('click',()=>{
       window.copyShareLinkToClipboard?.();
       const span=shareBox.querySelector('#btn-copy-share-link span');
       if(span){const prev=span.textContent;span.textContent='Copied!';setTimeout(()=>{span.textContent=prev;},1400);}
     });
     shareBox.querySelectorAll('[data-share-act]').forEach(btn=>{
       btn.addEventListener('click',()=>{
         const act=btn.dataset.shareAct;
         if(act==='download'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else if(act==='public'){
           if(state.accessLevel==='private'){
             state.accessLevel='view';
             commitAccessChange();
           }
           shareBox.querySelector('#btn-copy-share-link')?.click();
         }else if(act==='embed'){
           window.quickShareOption?.('copy_embed');
         }else if(act==='template'){
           window.closeGlobalShareModal?.();
           document.getElementById('btn-top-turn-template')?.click();
         }else if(act==='youtube'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else{
           window.shareToSocialPlatform?.(act);
         }
       });
     });
     shareModal.addEventListener('click',e=>{
       if(accessMenu&&!accessMenu.contains(e.target)&&!accessToggleBtn?.contains(e.target)){
         accessMenu.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
       }
       if(e.target===shareModal)window.closeGlobalShareModal?.();
     });
   }
 })();

 // Global #right-inspector Polish: concise labels, strip inline emojis, collapse dense drawers
 (function standardizeRightSidebar(){
   const sidebar=document.getElementById('right-inspector');
   if(!sidebar)return;

   const editChartBtn=document.getElementById('btn-chart-open-modal');
   if(editChartBtn){
     const icon=editChartBtn.querySelector('svg');
     editChartBtn.textContent='';
     if(icon)editChartBtn.appendChild(icon);
     editChartBtn.appendChild(document.createTextNode('Edit'));
   }

   const motionBlurSec=document.getElementById('inspector-motionblur-flash-section');
   if(motionBlurSec&&!motionBlurSec.dataset.rmCollapsed){
     motionBlurSec.dataset.rmCollapsed='true';
     const headRow=motionBlurSec.firstElementChild;
     const bodyKids=[...motionBlurSec.children].slice(1);
     const details=document.createElement('details');
     details.className='rm-sub-drawer';
     const summary=document.createElement('summary');
     summary.textContent='Motion Blur & Camera Flash';
     const body=document.createElement('div');
     body.className='rm-sub-drawer-body';
     bodyKids.forEach(k=>body.appendChild(k));
     if(headRow)headRow.remove();
     details.appendChild(summary);
     details.appendChild(body);
     motionBlurSec.appendChild(details);
   }

   const emojiRe=/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2300-\u23FF\u2B50\uFE0F]/gu;
   const cleanText=(root)=>{
     const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
     let node;
     while((node=walker.nextNode())){
       if(!node.parentElement||node.parentElement.closest('script, style, input, textarea, select'))continue;
       if(emojiRe.test(node.nodeValue)){
         node.nodeValue=node.nodeValue.replace(emojiRe,'').replace(/\s{2,}/g,' ').trimStart();
       }
     }
   };
   cleanText(sidebar);
   new MutationObserver(()=>cleanText(sidebar)).observe(sidebar,{childList:true,subtree:true});

   // Embed + upload button inside .media-search-input-wrap (single container)
   const searchWrap=document.querySelector('#left-sidebar .media-search-input-wrap');
   const dropZone=document.getElementById('drop-zone');
   if(searchWrap&&dropZone&&dropZone.parentElement!==searchWrap){
     searchWrap.appendChild(dropZone);
   }

   // Default charts to transparent overlay with an optional "Chart Background" toggle
   const chartBody=document.querySelector('#card-chart-inspector .fx-body');
   if(chartBody&&!document.getElementById('rm-chart-bg-toggle')){
     const row=document.createElement('div');
     row.className='control-row';
     row.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;"><label style="margin:0;">Chart Background</label><label class="switch" style="width:26px;height:15px;"><input type="checkbox" id="rm-chart-bg-toggle"><span class="slider"></span></label></div>';
     chartBody.prepend(row);
     const toggle=row.querySelector('#rm-chart-bg-toggle');
     toggle?.addEventListener('change',()=>{
       const clip=window.selectedTimelineClip||window.activeTimelineClip;
       if(clip&&clip.chartData){
         clip.chartData.transparentBg=!toggle.checked;
         window.renderStudioFrame?.();
       }
     });
   }
   // Convert Export Modal Resolution, FPS & Bitrate presets into custom Regaarder dropdowns + compact 2x2 grid arrangement
   const exportModal=document.getElementById('export-studio-modal');
   if(exportModal&&!exportModal.dataset.rmDropdowns){
     exportModal.dataset.rmDropdowns='true';
     exportModal.querySelectorAll('.export-card-option').forEach(card=>{
       const sub=card.querySelector('.export-card-sub')?.textContent?.trim();
       if(sub&&!card.title)card.title=sub;
     });
     const buildCustomSelect=(btns,onPick)=>{
       const wrap=document.createElement('div');
       wrap.className='rm-custom-select';
       const trigger=document.createElement('button');
       trigger.type='button';
       trigger.className='rm-custom-select-trigger';
       const activeBtn=btns.find(b=>b.classList.contains('active'))||btns[0];
       const labelSpan=document.createElement('span');
       labelSpan.className='rm-custom-select-label';
       labelSpan.textContent=activeBtn?activeBtn.textContent.trim():'';
       const chev=document.createElementNS('http://www.w3.org/2000/svg','svg');
       chev.setAttribute('viewBox','0 0 16 16');
       chev.setAttribute('class','rm-custom-select-chev');
       chev.innerHTML='<path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z" fill="currentColor"/>';
       trigger.append(labelSpan,chev);
       const menu=document.createElement('div');
       menu.className='rm-custom-select-menu';
       btns.forEach((b,idx)=>{
         const opt=document.createElement('button');
         opt.type='button';
         opt.className='rm-custom-select-opt'+(b.classList.contains('active')?' is-selected':'');
         opt.textContent=b.textContent.trim();
         opt.addEventListener('click',e=>{
           e.stopPropagation();
           b.click();
           labelSpan.textContent=b.textContent.trim();
           menu.querySelectorAll('.rm-custom-select-opt').forEach((o,j)=>o.classList.toggle('is-selected',j===idx));
           wrap.classList.remove('is-open');
           if(onPick)onPick(b);
         });
         menu.appendChild(opt);
       });
       trigger.addEventListener('click',e=>{
         e.stopPropagation();
         const wasOpen=wrap.classList.contains('is-open');
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
         if(!wasOpen)wrap.classList.add('is-open');
       });
       wrap.append(trigger,menu);
       return{wrap,labelSpan,menu};
     };
     exportModal.querySelectorAll('.export-two-col .export-form-group > div').forEach(grid=>{
       const btns=[...grid.querySelectorAll('button')];
       if(!btns.length)return;
       grid.classList.add('rm-visual-select-hidden');
       grid.after(buildCustomSelect(btns).wrap);
     });
     const twoCol=exportModal.querySelector('.export-two-col');
     const presetGrid=exportModal.querySelector('.export-bitrate-presets');
     const codecGroup=exportModal.querySelector('.export-codec-toggle')?.closest('.export-form-group');
     if(twoCol&&presetGrid&&codecGroup){
       const presetBtns=[...presetGrid.querySelectorAll('button')];
       if(presetBtns.length){
         presetGrid.classList.add('rm-visual-select-hidden');
         const qualityGroup=document.createElement('div');
         qualityGroup.className='export-form-group';
         const lbl=document.createElement('label');
         lbl.className='export-section-label';
         lbl.textContent='Quality Preset';
         const qSelect=buildCustomSelect(presetBtns);
         qualityGroup.append(lbl,qSelect.wrap);
         const settingsRow=document.createElement('div');
         settingsRow.className='rm-export-settings-row';
         twoCol.after(settingsRow);
         settingsRow.append(qualityGroup,codecGroup);
         const slider=exportModal.querySelector('#export-bitrate-slider');
         if(slider){
           slider.addEventListener('input',()=>{
             const active=presetBtns.find(b=>b.classList.contains('active'));
             qSelect.labelSpan.textContent=active?active.textContent.trim():`Custom (${slider.value}M)`;
           });
         }
       }
     }
     document.addEventListener('click',e=>{
       if(!e.target.closest?.('.rm-custom-select')){
         exportModal.querySelectorAll('.rm-custom-select.is-open').forEach(el=>el.classList.remove('is-open'));
       }
     });
     document.getElementById('btn-export-modal-share')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
     document.getElementById('btn-top-share-project')?.addEventListener('click',()=>{
       exportModal.style.display='none';
     });
   }

   // Unified Canva-style flat Share Popover (#modal-global-share-project) with Access Levels & Online/Offline Sync
   const shareModal=document.getElementById('modal-global-share-project');
   const shareBox=shareModal?.querySelector('.vector-modal-box');
   if(shareModal&&shareBox&&!shareModal.dataset.rmCanvaShare){
     shareModal.dataset.rmCanvaShare='true';
     const hiddenLink=document.getElementById('input-global-share-link');
     if(hiddenLink)hiddenLink.style.display='none';

     const ACCESS_LEVELS=[
       {id:'private',label:'Only you can access',desc:'Restricted to invited collaborators',locked:true},
       {id:'view',label:'Can view',desc:'Anyone with the link can view renders',locked:false},
       {id:'preview',label:'Can preview',desc:'Anyone with the link can preview playback',locked:false},
       {id:'comment',label:'Can review & comment',desc:'Preview and leave timeline notes',locked:false},
       {id:'edit',label:'Can collaborate & edit',desc:'Full editing access to scenes & layers',locked:false}
     ];
     const ROLE_LABELS={view:'Can view',preview:'Can preview',comment:'Can comment',edit:'Can edit'};
     const STORAGE_PREFIX='rg_project_access_v1:';
     const getProjectId=()=>String(window._currentProjectId||new URLSearchParams(window.location.search).get('project')||'default_project');
     const getStorageKey=(pid)=>STORAGE_PREFIX+pid;

     const readLocalAccess=(pid)=>{
       try{
         const raw=localStorage.getItem(getStorageKey(pid));
         if(raw){
           const p=JSON.parse(raw);
           if(p&&typeof p==='object'){
             return {
               projectId:pid,
               accessLevel:p.accessLevel||'private',
               collaborators:Array.isArray(p.collaborators)?p.collaborators:[],
               updatedAt:Number(p.updatedAt)||0,
               pendingSync:Boolean(p.pendingSync)
             };
           }
         }
       }catch(_){}
       return {projectId:pid,accessLevel:'private',collaborators:[],updatedAt:0,pendingSync:false};
     };

     const writeLocalAccess=(state)=>{
       try{localStorage.setItem(getStorageKey(state.projectId),JSON.stringify(state));}catch(_){}
     };

     let state=readLocalAccess(getProjectId());
     let syncStatus=navigator.onLine?(state.pendingSync?'pending':'synced'):'offline';

     shareBox.innerHTML=`
       <div class="rm-share-header">
         <div style="display:flex;align-items:center;gap:8px;">
           <h4>People with access</h4>
           <button type="button" class="rm-share-sync-pill" id="rm-share-sync-pill" title="Click to sync access settings">
             <span class="rm-share-sync-dot"></span>
             <span id="rm-share-sync-text">Synced</span>
           </button>
         </div>
         <button type="button" class="rm-share-close" aria-label="Close">&#x2715;</button>
       </div>
       <div class="rm-share-search">
         <input type="email" required id="rm-share-invite-input" aria-label="Recipient email" placeholder="Regaarder account email">
         <button type="button" class="rm-share-invite-btn" id="rm-share-invite-submit">Share copy</button>
       </div>
       <div id="rm-share-copy-status" role="status"></div>
       <div class="rm-share-avatars" id="rm-share-avatars-bar">
         <div class="rm-share-avatar" title="You (Owner)">R</div>
         <button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>
       </div>
       <div class="rm-share-collab-list" id="rm-share-collab-list"></div>
       <div style="font-size:11px;font-weight:600;color:#94a3b8;margin-top:2px;">Access level</div>
       <div class="rm-share-access-wrap">
         <button type="button" class="rm-share-access-row" id="rm-share-access-toggle" aria-expanded="false">
           <span class="rm-share-access-left">
             <svg id="rm-share-access-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 12 6h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5V4.5a2 2 0 1 0-4 0V6h4Z"/></svg>
             <span id="rm-share-access-label">Only you can access</span>
           </span>
           <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4.2 6.2a.75.75 0 0 1 1.06 0L8 8.94l2.74-2.74a.75.75 0 1 1 1.06 1.06l-3.27 3.27a.75.75 0 0 1-1.06 0L4.2 7.26a.75.75 0 0 1 0-1.06Z"/></svg>
         </button>
         <div class="rm-share-access-menu" id="rm-share-access-menu">
           ${ACCESS_LEVELS.map(opt=>`
             <button type="button" class="rm-share-access-option" data-access-level="${opt.id}">
               <strong>${opt.label}</strong>
               <span>${opt.desc}</span>
             </button>
           `).join('')}
         </div>
       </div>
       <button type="button" class="rm-share-copy-btn" id="btn-copy-share-link">
         <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><path d="M6.354 5.5H4a3 3 0 0 0 0 6h3a3 3 0 0 0 2.83-4H9c-.086 0-.17.01-.25.031A2 2 0 0 1 7 10.5H4a2 2 0 1 1 0-4h1.535c.218-.376.495-.714.82-1Z"/><path d="M9 5.5a3 3 0 0 0-2.83 4h1.098A2 2 0 0 1 9 6.5h3a2 2 0 1 1 0 4h-1.535a4.02 4.02 0 0 1-.82 1H12a3 3 0 1 0 0-6H9Z"/></svg>
         <span>Copy link</span>
       </button>
       <div class="rm-share-divider"></div>
       <div class="rm-share-actions-grid">
         <button type="button" class="rm-share-circle-action" data-share-act="download">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M5 20h14v-2H5v2zm7-16v8.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V4h1z"/></svg></div>
           <span>Download</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="public">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg></div>
           <span>Public link</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="youtube">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="17" height="17" fill="#f87171"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg></div>
           <span>YouTube</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="tiktok">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f472b6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.29 1.76-.23.77-.14 1.62.24 2.33.43.77 1.22 1.34 2.08 1.51.81.18 1.68.07 2.41-.33.72-.37 1.25-1.05 1.41-1.84.11-.64.1-1.3.1-1.95V.02z"/></svg></div>
           <span>TikTok</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="twitter">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="15" height="15" fill="#e2e8f0"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></div>
           <span>X / Twitter</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="whatsapp">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="#4ade80"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2Z"/></svg></div>
           <span>WhatsApp</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="embed">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#c4b5fd" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg></div>
           <span>Embed</span>
         </button>
         <button type="button" class="rm-share-circle-action" data-share-act="template">
           <div class="rm-share-circle-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg></div>
           <span>Template</span>
         </button>
       </div>`;
     if(hiddenLink)shareBox.appendChild(hiddenLink);

     const updateSyncBadge=()=>{
       const pill=shareBox.querySelector('#rm-share-sync-pill');
       const txt=shareBox.querySelector('#rm-share-sync-text');
       if(!pill||!txt)return;
       pill.classList.remove('is-offline','is-pending','is-syncing');
       if(!navigator.onLine){
         syncStatus='offline';
         pill.classList.add('is-offline');
         txt.textContent=state.pendingSync?'Offline · Pending sync':'Offline · Saved';
       }else if(syncStatus==='syncing'){
         pill.classList.add('is-syncing');
         txt.textContent='Syncing...';
       }else if(state.pendingSync){
         pill.classList.add('is-pending');
         txt.textContent='Pending sync';
       }else{
         syncStatus='synced';
         txt.textContent='Synced';
       }
     };

     const renderAccessUI=()=>{
       const current=ACCESS_LEVELS.find(a=>a.id===state.accessLevel)||ACCESS_LEVELS[0];
       const lbl=shareBox.querySelector('#rm-share-access-label');
       if(lbl)lbl.textContent=current.label;
       shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
         opt.classList.toggle('is-active',opt.dataset.accessLevel===current.id);
       });

       if(hiddenLink){
         const origin=window.location.origin||'https://magnates.studio';
         hiddenLink.value=`${origin}/?project=${encodeURIComponent(state.projectId)}&access=${encodeURIComponent(current.id)}`;
       }

       const avatarsBar=shareBox.querySelector('#rm-share-avatars-bar');
       if(avatarsBar){
         const collabAvatars=state.collaborators.slice(0,5).map(c=>{
           const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
           const roleText=ROLE_LABELS[c.role]||c.role;
           return `<div class="rm-share-avatar" style="background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);" title="${c.email} (${roleText})">${ch}</div>`;
         }).join('');
         avatarsBar.innerHTML=`<div class="rm-share-avatar" title="You (Owner)">R</div>${collabAvatars}<button type="button" class="rm-share-avatar-add" title="Invite collaborator">+</button>`;
         avatarsBar.querySelector('.rm-share-avatar-add')?.addEventListener('click',()=>{
           shareBox.querySelector('#rm-share-invite-input')?.focus();
         });
       }

       const listEl=shareBox.querySelector('#rm-share-collab-list');
       if(listEl){
         if(!state.collaborators.length){
           listEl.innerHTML='';
         }else{
           listEl.innerHTML=state.collaborators.map((c,idx)=>{
             const ch=(c.name||c.email||'?').trim().charAt(0).toUpperCase()||'?';
             return `<div class="rm-share-collab-row" data-collab-idx="${idx}">
               <div class="rm-share-collab-info">
                 <div class="rm-share-avatar" style="width:24px;height:24px;font-size:10px;background:rgba(59,130,246,0.25);">${ch}</div>
                 <div class="rm-share-collab-meta">
                   <span class="rm-share-collab-name">${c.email}</span>
                   <span class="rm-share-collab-sub">${state.pendingSync&&!navigator.onLine?'Queued offline':'Collaborator'}</span>
                 </div>
               </div>
               <select class="rm-share-role-select" data-collab-role="${idx}" aria-label="Access level for ${c.email}">
                 <option value="view" ${c.role==='view'?'selected':''}>Can view</option>
                 <option value="preview" ${c.role==='preview'?'selected':''}>Can preview</option>
                 <option value="comment" ${c.role==='comment'?'selected':''}>Can comment</option>
                 <option value="edit" ${c.role==='edit'?'selected':''}>Can edit</option>
                 <option value="remove">Remove</option>
               </select>
             </div>`;
           }).join('');
           listEl.querySelectorAll('[data-collab-role]').forEach(sel=>{
             sel.addEventListener('change',()=>{
               const idx=Number(sel.dataset.collabRole);
               if(sel.value==='remove'){
                 state.collaborators.splice(idx,1);
               }else if(state.collaborators[idx]){
                 state.collaborators[idx].role=sel.value;
               }
               commitAccessChange();
             });
           });
         }
       }
       updateSyncBadge();
     };

     const pushAccessToServer=async(forceSync=false)=>{
       if(!navigator.onLine){
         updateSyncBadge();
         return;
       }
       syncStatus='syncing';
       updateSyncBadge();
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(state.projectId)}/access`,{
           method:'PUT',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({
             accessLevel:state.accessLevel,
             collaborators:state.collaborators,
             clientUpdatedAt:state.updatedAt||Date.now(),
             forceSync
           })
         });
         if(!res.ok)throw new Error(`HTTP ${res.status}`);
         const data=await res.json();
         if(data&&data.success){
           state={
             projectId:state.projectId,
             accessLevel:data.accessLevel||state.accessLevel,
             collaborators:Array.isArray(data.collaborators)?data.collaborators:state.collaborators,
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           syncStatus='synced';
           renderAccessUI();
         }
       }catch(_){
         state.pendingSync=true;
         writeLocalAccess(state);
         syncStatus=navigator.onLine?'pending':'offline';
         updateSyncBadge();
       }
     };

     const pullAccessFromServer=async()=>{
       const pid=getProjectId();
       state=readLocalAccess(pid);
       renderAccessUI();
       if(!navigator.onLine)return;
       if(state.pendingSync){
         await pushAccessToServer(false);
         return;
       }
       try{
         const res=await fetch(`/api/projects/${encodeURIComponent(pid)}/access`);
         if(!res.ok)return;
         const data=await res.json();
         if(data&&data.success&&Number(data.updatedAt)>state.updatedAt){
           state={
             projectId:pid,
             accessLevel:data.accessLevel||'private',
             collaborators:Array.isArray(data.collaborators)?data.collaborators:[],
             updatedAt:Number(data.updatedAt)||Date.now(),
             pendingSync:false
           };
           writeLocalAccess(state);
           renderAccessUI();
         }
       }catch(_){
         updateSyncBadge();
       }
     };

     const commitAccessChange=()=>{
       state.updatedAt=Date.now();
       state.pendingSync=true;
       writeLocalAccess(state);
       renderAccessUI();
       void pushAccessToServer(true);
     };

     const addCollaboratorFromInput=async()=>{
       const input=shareBox.querySelector('#rm-share-invite-input');
       const button=shareBox.querySelector('#rm-share-invite-submit');
       const status=shareBox.querySelector('#rm-share-copy-status');
       if(button.disabled || !input.reportValidity())return;
       button.disabled=true;
       status.textContent='Sharing copy…';
       try{
         const snapshot=getSerializableClips();
         snapshot.projectName=getCurrentProjectName();
         const response=await fetch('/api/cloud/projects/share-copy',{
           method:'POST',
           headers:{'Content-Type':'application/json'},
           body:JSON.stringify({email:input.value,snapshot})
         });
         const result=await response.json();
         if(!response.ok || !result.success)throw new Error(result.error || 'Could not share the project.');
         input.value='';
         status.textContent='Copy saved to the recipient’s cloud projects.';
       }catch(error){
         status.textContent=error.message;
       }finally{
         button.disabled=false;
       }
     };

     shareBox.querySelector('.rm-share-close')?.addEventListener('click',()=>window.closeGlobalShareModal?.());
     shareBox.querySelector('#rm-share-sync-pill')?.addEventListener('click',()=>void pushAccessToServer(true));
     shareBox.querySelector('#rm-share-invite-submit')?.addEventListener('click',addCollaboratorFromInput);
     shareBox.querySelector('#rm-share-invite-input')?.addEventListener('keydown',(e)=>{
       if(e.key==='Enter'){e.preventDefault();addCollaboratorFromInput();}
     });

     const accessToggleBtn=shareBox.querySelector('#rm-share-access-toggle');
     const accessMenu=shareBox.querySelector('#rm-share-access-menu');
     accessToggleBtn?.addEventListener('click',(e)=>{
       e.stopPropagation();
       const open=!accessMenu?.classList.contains('is-open');
       accessMenu?.classList.toggle('is-open',open);
       accessToggleBtn.setAttribute('aria-expanded',String(open));
     });
     shareBox.querySelectorAll('.rm-share-access-option').forEach(opt=>{
       opt.addEventListener('click',()=>{
         state.accessLevel=opt.dataset.accessLevel||'private';
         accessMenu?.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
         commitAccessChange();
       });
     });

     window.addEventListener('online',()=>{
       updateSyncBadge();
       if(state.pendingSync)void pushAccessToServer(true);
       else void pullAccessFromServer();
     });
     window.addEventListener('offline',()=>updateSyncBadge());
     window.addEventListener('storage',(e)=>{
       const pid=getProjectId();
       if(e.key===getStorageKey(pid)&&e.newValue){
         state=readLocalAccess(pid);
         renderAccessUI();
       }
     });

     // Sync when modal opens
     const obs=new MutationObserver(()=>{
       if(shareModal.style.display!=='none')void pullAccessFromServer();
     });
     obs.observe(shareModal,{attributes:true,attributeFilter:['style']});
     renderAccessUI();

     shareBox.querySelector('#btn-copy-share-link')?.addEventListener('click',()=>{
       window.copyShareLinkToClipboard?.();
       const span=shareBox.querySelector('#btn-copy-share-link span');
       if(span){const prev=span.textContent;span.textContent='Copied!';setTimeout(()=>{span.textContent=prev;},1400);}
     });
     shareBox.querySelectorAll('[data-share-act]').forEach(btn=>{
       btn.addEventListener('click',()=>{
         const act=btn.dataset.shareAct;
         if(act==='download'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else if(act==='public'){
           if(state.accessLevel==='private'){
             state.accessLevel='view';
             commitAccessChange();
           }
           shareBox.querySelector('#btn-copy-share-link')?.click();
         }else if(act==='embed'){
           window.quickShareOption?.('copy_embed');
         }else if(act==='template'){
           window.closeGlobalShareModal?.();
           document.getElementById('btn-top-turn-template')?.click();
         }else if(act==='youtube'){
           window.closeGlobalShareModal?.();
           window.openExportStudioModal?.();
         }else{
           window.shareToSocialPlatform?.(act);
         }
       });
     });
     shareModal.addEventListener('click',e=>{
       if(accessMenu&&!accessMenu.contains(e.target)&&!accessToggleBtn?.contains(e.target)){
         accessMenu.classList.remove('is-open');
         accessToggleBtn?.setAttribute('aria-expanded','false');
       }
       if(e.target===shareModal)window.closeGlobalShareModal?.();
     });
   }
 })();
 function refineToggle(button){if(button.dataset.rmRefined)return;button.dataset.rmRefined='true';const label=button.querySelector('#label-3d-mode');if(!label)return;const update=()=>{const active=window.topCustomizerState?.is3DMode??(window.topCustomizerState?.paperPreviewMode==='3d');const text=active?'Edit mode':'Enable editing';if(label.textContent!==text)label.textContent=text;button.setAttribute('aria-pressed',String(active));button.classList.toggle('active',Boolean(active));button.title=active?'Editing enabled — click to return to playback':'Enable direct object editing';};new MutationObserver(update).observe(label,{childList:true,subtree:true});button.addEventListener('click',()=>setTimeout(update,0));update();}
 function refineMeshInspector(section){
  if(section.dataset.rmPrecision||!section.querySelector('[data-n3d-prop="editTool"]'))return;
  section.dataset.rmPrecision='true';const body=section.querySelector('.rg-section-body');if(!body)return;
  const details=document.createElement('details');details.className='rm-precision-drawer';const summary=document.createElement('summary');summary.textContent='Precision & shaping';details.appendChild(summary);
  const axis=body.querySelector('[data-n3d-prop="moveAxis"]');if(axis){const label=axis.previousElementSibling;if(label?.tagName==='LABEL')details.appendChild(label);details.appendChild(axis);}
  for(const label of [...body.children].filter(el=>el.tagName==='LABEL'&&el.querySelector('[data-n3d-target],[data-n3d-num="snapMillimetres"],[data-n3d-distance]')))details.appendChild(label);
  const moves=body.querySelector('[data-n3d-move]')?.parentElement;if(moves)details.appendChild(moves);
  const help=body.querySelector('p:not([data-n3d-feedback])');if(help)details.appendChild(help);
  body.appendChild(details);
 }
 const discover=node=>{if(node.nodeType!==1)return;if(node.id==='btn-toggle-3d-interactive-mode')refineToggle(node);if(node.classList.contains('rg-inspector-section'))refineMeshInspector(node);node.querySelectorAll?.('.rg-inspector-section').forEach(refineMeshInspector);node.querySelectorAll?.('#btn-toggle-3d-interactive-mode').forEach(refineToggle);};
 discover(document.body);new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)discover(node);}).observe(document.body,{childList:true,subtree:true});

 // Top-bar Sign up / Log in buttons, Save-State Indicator & Auth Modal
 const signupBtn = document.getElementById('btn-auth-signup');
 const loginBtn = document.getElementById('btn-auth-login');
 const userBtn = document.getElementById('btn-auth-user');
 const avatarEl = document.getElementById('rm-auth-avatar');
 const userNameEl = document.getElementById('rm-auth-user-name');

 function getStoredUser() {
   return window.RegaarderEntitlements?.getUser?.() || null;
 }

 function ensureSaveStateBadge() {
   const saveBtn = document.getElementById('btn-save-project');
   if (!saveBtn || !saveBtn.parentElement) return null;
   let badge = document.getElementById('rm-save-state-badge');
   if (!badge) {
     badge = document.createElement('button');
     badge.type = 'button';
     badge.id = 'rm-save-state-badge';
     badge.className = 'editor-only-nav';
     badge.style.cssText = 'display:none;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:500;border:1px solid rgba(255,255,255,0.12);background:rgba(18,19,28,0.85);color:#cbd5e1;cursor:pointer;white-space:nowrap;';
     badge.addEventListener('click', () => {
       const user = getStoredUser();
       if (!user) {
         window.RegaarderEntitlements?.requireAuthForAction(
           'Create an account to sync and back up your project across devices.',
           () => syncSaveStateBadge()
         );
       } else {
         window.RegaarderEntitlements?.syncLocalProjectToCloud().then(() => syncSaveStateBadge());
       }
     });
     saveBtn.parentElement.insertBefore(badge, saveBtn);
   }
   return badge;
 }

 function syncSaveStateBadge() {
   const badge = ensureSaveStateBadge();
   const saveBtn = document.getElementById('btn-save-project');
   if (!badge || !saveBtn) return;
   const status = window.RegaarderEntitlements?.getSaveStatus?.() || {
     mode: 'local_only',
     label: 'Saved on this device',
     warning: 'Browser-only project: sign in to sync and back up.'
   };
   const isEditorVisible = saveBtn.style.display !== 'none';
   badge.style.display = isEditorVisible ? 'inline-flex' : 'none';
   const dotColor = status.mode === 'cloud' ? '#22c55e' : '#f59e0b';
   const actionHint = status.mode === 'cloud' ? '' : ' · Sync';
   badge.innerHTML = `<span style="width:7px;height:7px;border-radius:50%;background:${dotColor};display:inline-block;"></span><span>${status.label}${actionHint}</span>`;
   badge.title = status.warning;
 }

 function renderAvatarElement(el, user, initials) {
   if (!el) return;
   el.classList.remove('has-photo');
   el.innerHTML = '';
   const span = document.createElement('span');
   span.className = 'rm-avatar-initials';
   span.textContent = initials;
   el.appendChild(span);
   const rawAvatarUrl = typeof user?.avatarUrl === 'string' ? user.avatarUrl.trim() : '';
   if (/^https?:\/\//i.test(rawAvatarUrl)) {
     const img = document.createElement('img');
     img.className = 'rm-avatar-img';
     img.src = rawAvatarUrl;
     img.alt = '';
     img.referrerPolicy = 'no-referrer';
     img.addEventListener('load', () => el.classList.add('has-photo'));
     img.addEventListener('error', () => {
       el.classList.remove('has-photo');
       img.remove();
     });
     el.appendChild(img);
   }
 }

 function syncAuthUI() {
   const user = getStoredUser();
   const signedIn = Boolean(user && user.email);
   if (signupBtn) signupBtn.hidden = signedIn;
   if (loginBtn) loginBtn.hidden = signedIn;
   if (userBtn) userBtn.hidden = !signedIn;
   if (signedIn) {
     const display = user.name || user.email.split('@')[0];
     const initials = display.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'RM';
     if (avatarEl) renderAvatarElement(avatarEl, user, initials);
     if (userNameEl) userNameEl.textContent = `${display} (${window.RegaarderEntitlements?.getEntitlements?.().planName || 'Free'})`;
   }
   syncSaveStateBadge();
 }

 let authModal = null;
 let authMode = 'login';
 function ensureAuthModal() {
   if (authModal) return authModal;
   authModal = document.createElement('div');
   authModal.id = 'rg-auth-modal';
   authModal.className = 'rm-auth-backdrop';
   authModal.setAttribute('role', 'dialog');
   authModal.setAttribute('aria-modal', 'true');
   authModal.setAttribute('aria-labelledby', 'rm-auth-heading');
   authModal.innerHTML = `
     <div class="rm-auth-layout">
       <div class="rm-auth-welcome">
         <div class="rm-auth-brand"><img src="assets/regaarder-ribbon.svg" alt="" width="32" height="18"><span>Regaarder Motion</span></div>
         <h2>Welcome to<br>Regaarder Motion.</h2>
         <p>Bring your stories to life.</p>
         <button type="button" data-auth-close>← Back to templates</button>
       </div>
       <div class="rm-auth-frame">
         <div class="rm-auth-card">
       <button type="button" class="rm-auth-close" data-auth-close aria-label="Close sign-in">&times;</button>
       <h3 class="rm-auth-title" id="rm-auth-heading">Welcome back</h3>
       <p class="rm-auth-sub" data-auth-sub>Sign in to your account.</p>
       <div class="rm-auth-oauth">
         <button type="button" class="rm-auth-oauth-btn" data-auth-provider="Google">
           <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.41-.19-2.08H12z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.3-2.56c-.9.61-2.05.97-3.32.97-2.55 0-4.71-1.72-5.48-4.04H3.1v2.64A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.52 13.95A6 6 0 0 1 6.2 12c0-.68.12-1.34.32-1.95V7.41H3.1A10 10 0 0 0 2 12c0 1.61.39 3.14 1.1 4.59l3.42-2.64z"/><path fill="#4285F4" d="M12 6.01c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2A10 10 0 0 0 3.1 7.41l3.42 2.64C7.29 7.73 9.45 6.01 12 6.01z"/></svg>
           <span>Continue with Google</span>
         </button>
       </div>
       <div class="rm-auth-divider">or continue with email</div>
       <form data-auth-form novalidate>
         <div class="rm-auth-field" data-auth-name-wrap hidden>
           <label for="rm-auth-name">Full name</label>
           <input id="rm-auth-name" type="text" placeholder="Alex Rivera" autocomplete="name">
         </div>
         <div class="rm-auth-field">
           <label for="rm-auth-email">Email</label>
           <input id="rm-auth-email" type="email" placeholder="you@example.com" autocomplete="email" required>
         </div>
         <div class="rm-auth-field">
           <label for="rm-auth-pass">Password</label>
           <div class="rm-auth-input-wrap">
             <input id="rm-auth-pass" type="password" placeholder="Enter your password" autocomplete="current-password" required>
             <button type="button" class="rm-auth-eye" data-auth-eye>Show</button>
           </div>
         </div>
         <button type="submit" class="rm-auth-submit" data-auth-submit>Log in</button>
         <div class="rm-auth-msg" role="status" data-auth-msg></div>
       </form>
       <div class="rm-auth-footer">
         <span data-auth-switch-text>New to Regaarder Motion?</span>
         <button type="button" data-auth-switch>Create an account</button>
       </div>
     </div>
     </div>
     </div>
   `;
   document.body.appendChild(authModal);

   const setMode = (mode) => {
     authMode = mode === 'signup' ? 'signup' : 'login';
     const isSignup = authMode === 'signup';
     authModal.querySelector('#rm-auth-heading').textContent = isSignup ? 'Create your account' : 'Welcome back';
     authModal.dataset.authMode = authMode;
     authModal.querySelector('[data-auth-sub]').textContent = isSignup
       ? 'Create an account to save templates and sync your scenes.'
       : 'Sign in to your account.';
     authModal.querySelector('[data-auth-name-wrap]').hidden = !isSignup;
     const passwordInput = authModal.querySelector('#rm-auth-pass');
     passwordInput.autocomplete = isSignup ? 'new-password' : 'current-password';
     passwordInput.placeholder = isSignup ? 'Create a password' : 'Enter your password';
     authModal.querySelector('[data-auth-submit]').textContent = isSignup ? 'Create account' : 'Log in';
     authModal.querySelector('[data-auth-switch-text]').textContent = isSignup ? 'Already have an account?' : 'New to Regaarder Motion?';
     authModal.querySelector('[data-auth-switch]').textContent = isSignup ? 'Log in' : 'Create an account';
     const status = authModal.querySelector('[data-auth-msg]');
     status.classList.remove('is-pending', 'is-ok');
     status.textContent = '';
   };

   const closeModal = () => authModal.classList.remove('is-open');
   authModal.addEventListener('click', (e) => {
     if (e.target === authModal || e.target.closest('[data-auth-close]')) closeModal();
   });
   document.addEventListener('keydown', (e) => {
     if (e.key === 'Escape' && authModal.classList.contains('is-open')) closeModal();
   });
   authModal.querySelector('[data-auth-switch]').addEventListener('click', () => {
     setMode(authMode === 'signup' ? 'login' : 'signup');
   });
   authModal.querySelector('[data-auth-eye]').addEventListener('click', (e) => {
     const inp = authModal.querySelector('#rm-auth-pass');
     const show = inp.type === 'password';
     inp.type = show ? 'text' : 'password';
     e.currentTarget.textContent = show ? 'Hide' : 'Show';
   });
   authModal.querySelector('[data-auth-provider]').addEventListener('click', () => {
     const msg = authModal.querySelector('[data-auth-msg]');
     msg.classList.remove('is-ok');
     msg.classList.add('is-pending');
     msg.textContent = 'Redirecting to Google…';
     const next = `${window.location.pathname || '/'}${window.location.search || ''}`;
     const target = `/api/auth/oauth/google?next=${encodeURIComponent(next)}`;
     window.location.assign(window.rgUrl ? window.rgUrl(target) : target);
   });
   authModal.querySelector('[data-auth-form]').addEventListener('submit', async (e) => {
     e.preventDefault();
     const name = authModal.querySelector('#rm-auth-name').value.trim();
     const email = authModal.querySelector('#rm-auth-email').value.trim();
     const pass = authModal.querySelector('#rm-auth-pass').value;
     const msg = authModal.querySelector('[data-auth-msg]');
     msg.classList.remove('is-ok');
     if (!email || !email.includes('@')) { msg.textContent = 'Please enter a valid email address.'; return; }
     if (pass.length < 6) { msg.textContent = 'Password must be at least 6 characters.'; return; }

     const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
     try {
       const res = await fetch(endpoint, {
         method: 'POST',
         credentials: 'same-origin',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ name, email, password: pass })
       });
       const data = await res.json();
       if (!res.ok || !data.success) {
         msg.textContent = data.error || 'Authentication failed.';
         return;
       }
       msg.classList.add('is-ok');
       msg.textContent = authMode === 'signup' ? 'Account created & project synced!' : 'Logged in & project synced!';
       await window.RegaarderEntitlements?.completeAuth(data.user, data.entitlements);
       syncAuthUI();
       setTimeout(closeModal, 350);
     } catch (err) {
       msg.textContent = 'Network error during authentication.';
     }
   });
   authModal._setMode = setMode;
   return authModal;
 }

 window.openRegaarderAuthModal = (mode = 'login', customSub = '') => {
   const m = ensureAuthModal();
   m._setMode(mode);
   if (customSub) {
     const subEl = m.querySelector('[data-auth-sub]');
     if (subEl) subEl.textContent = customSub;
   }
   m.classList.add('is-open');
   setTimeout(() => m.querySelector(mode === 'signup' ? '#rm-auth-name' : '#rm-auth-email')?.focus(), 60);
 };

 signupBtn?.addEventListener('click', () => window.openRegaarderAuthModal('signup'));
 loginBtn?.addEventListener('click', () => window.openRegaarderAuthModal('login'));

 const accountActions = document.createElement('div');
 accountActions.innerHTML = `
   <dialog class="rm-account-dialog" aria-labelledby="rm-account-title">
     <header><h2 id="rm-account-title">Account settings</h2><button type="button" data-account-close aria-label="Close account settings">×</button></header>
     <div class="rm-account-body">
       <div class="rm-account-identity"><span class="rm-account-avatar" data-account-initials aria-hidden="true"></span><div><strong data-account-name></strong><small data-account-email></small></div></div>
       <div class="rm-account-plan"><div><strong data-account-plan></strong><small data-account-exports></small></div><a href="/pricing">View plans ↗</a></div>
       <h3>Data &amp; privacy</h3>
       <button class="rm-account-row" type="button" data-account-download><span aria-hidden="true">↓</span><span>Download my data<small>Export account data as JSON</small></span><span aria-hidden="true">›</span></button>
       <button class="rm-account-row" type="button" data-account-clear><span aria-hidden="true">▤</span><span>Clear local browser data<small>Remove locally stored application data</small></span><span aria-hidden="true">›</span></button>
       <h3>Account management</h3>
       <button class="rm-account-row rm-account-danger" type="button" data-account-delete><span aria-hidden="true">⊘</span><span>Delete account<small>Permanently delete your account and cloud data</small></span><span aria-hidden="true">›</span></button>
       <button class="rm-account-logout" type="button" data-account-logout>Log out</button>
       <p class="rm-account-status" role="status"></p>
     </div>
   </dialog>
   <dialog class="rm-account-dialog rm-account-confirm" aria-labelledby="rm-delete-title">
     <header><h2 id="rm-delete-title">Delete account</h2></header>
     <form class="rm-account-body">
       <p>This permanently deletes your account, cloud projects, sessions, and usage records.</p>
       <label for="rm-delete-confirmation">Type <strong>DELETE</strong> to confirm</label>
       <input id="rm-delete-confirmation" autocomplete="off" required autofocus>
       <p class="rm-account-status" role="status"></p>
       <div class="rm-account-confirm-actions"><button type="button" data-delete-cancel>Cancel</button><button type="submit" disabled>Delete account</button></div>
     </form>
   </dialog>
   <dialog class="rm-account-dialog rm-account-logout-confirm" aria-labelledby="rm-logout-title">
     <header><h2 id="rm-logout-title">Log out?</h2></header>
     <form class="rm-account-body">
       <p>You’ll return to the signed-out view.</p>
       <p class="rm-account-status" role="status"></p>
       <div class="rm-account-confirm-actions">
         <button type="button" data-logout-cancel autofocus>Cancel</button>
         <button type="submit">Log out</button>
       </div>
     </form>
   </dialog>
   <div id="rm-profile-actions" class="rm-profile-popover" aria-label="Profile actions" hidden>
     <div class="rm-account-identity"><span class="rm-account-avatar" data-profile-initials aria-hidden="true"></span><div><strong data-profile-name></strong><small data-profile-plan></small></div></div>
     <button type="button" data-profile-settings>Account settings</button>
     <button type="button" data-profile-logout>Log out</button>
     <p class="rm-account-status" role="status"></p>
   </div>
 `;
 document.body.append(accountActions);
 const [account, deletion, logout, profile] = accountActions.children;
 userBtn?.setAttribute('aria-controls', profile.id);
 userBtn?.setAttribute('aria-expanded', 'false');

 function fillAccountIdentity(user) {
   const display = user.name || user.email;
   const initials = display.trim().split(/\s+/).slice(0,2).map(word => word[0]).join('').toUpperCase();
   const ent = window.RegaarderEntitlements?.getEntitlements?.() || {};
   const planName = ent.planName || 'Free';
   const plan = /plan$/i.test(planName) ? planName : planName + ' plan';
   const exportsLeft = ent.remainingExports ?? 5;
   for (const [key, value] of Object.entries({
     'account-name':display, 'account-email':user.email, 'account-plan':plan,
     'account-exports':typeof exportsLeft === 'number' && Number.isFinite(exportsLeft)
       ? `${exportsLeft} ${exportsLeft === 1 ? 'export' : 'exports'} remaining this month` : 'Unlimited exports',
     'profile-name':display, 'profile-plan':plan
   })) accountActions.querySelector(`[data-${key}]`).textContent = value;
   renderAvatarElement(accountActions.querySelector('[data-account-initials]'), user, initials);
   renderAvatarElement(accountActions.querySelector('[data-profile-initials]'), user, initials);
 }

 let activeProfileAnchor = userBtn;
 function closeProfile(restoreFocus = false) {
   profile.hidden = true;
   userBtn?.setAttribute('aria-expanded','false');
   if (activeProfileAnchor && activeProfileAnchor !== userBtn) {
     activeProfileAnchor.setAttribute('aria-expanded','false');
   }
   if (restoreFocus) (activeProfileAnchor || userBtn)?.focus();
 }
 function openRegaarderAccountModal() {
   const user = getStoredUser();
   closeProfile();
   if (!user) {
     window.openRegaarderAuthModal('login', 'Sign in to manage your account, cloud projects, or data.');
     return;
   }
   fillAccountIdentity(user);
   account.querySelector('.rm-account-status').textContent = '';
   if (!account.open) account.showModal();
 }
 window.openRegaarderAccountModal = openRegaarderAccountModal;

 function toggleRegaarderProfilePopover(anchorEl = userBtn) {
   const target = anchorEl || userBtn;
   if (!profile.hidden && activeProfileAnchor === target) return closeProfile();
   const user = getStoredUser();
   if (!user || !target) return;
   activeProfileAnchor = target;
   fillAccountIdentity(user);
   const rect = target.getBoundingClientRect();
   profile.style.top = `${rect.bottom + 8}px`;
   profile.style.right = `${Math.max(8, innerWidth - rect.right)}px`;
   profile.querySelector('.rm-account-status').textContent = '';
   profile.hidden = false;
   target.setAttribute('aria-expanded','true');
   profile.querySelector('button').focus();
 }
 window.toggleRegaarderProfilePopover = toggleRegaarderProfilePopover;

 userBtn?.addEventListener('click', () => toggleRegaarderProfilePopover(userBtn));
 document.addEventListener('pointerdown', event => {
   if (!profile.hidden && !profile.contains(event.target) && !userBtn?.contains(event.target) && !activeProfileAnchor?.contains(event.target)) closeProfile();
 });
 document.addEventListener('focusin', event => {
   if (!profile.hidden && !profile.contains(event.target) && !userBtn?.contains(event.target) && !activeProfileAnchor?.contains(event.target)) closeProfile();
 });
 document.addEventListener('keydown', event => {
   if (event.key === 'Escape' && !profile.hidden) closeProfile(true);
 });
 window.addEventListener('resize', () => closeProfile());
 profile.querySelector('[data-profile-settings]').addEventListener('click', openRegaarderAccountModal);
 account.querySelector('[data-account-close]').addEventListener('click', () => account.close());
 account.addEventListener('close', () => userBtn?.focus());
 account.querySelector('[data-account-download]').addEventListener('click', () => {
   window.location.assign(window.rgUrl ? window.rgUrl('/api/auth/export-data') : '/api/auth/export-data');
 });
 account.querySelector('[data-account-clear]').addEventListener('click', () => {
   for (const key of ['magnates_project_state','magnates_projects_list','magnates_active_project_name','magnates_active_project_id','regaarder_project_sync_meta','regaarder_export_history_v1','regaarder_positioning_variant_v1']) {
     try { localStorage.removeItem(key); } catch (_) {}
   }
   account.querySelector('.rm-account-status').textContent = 'Local browser data cleared.';
   syncSaveStateBadge();
 });
 const logoutButton = logout.querySelector('[type="submit"]');
 const logoutCancel = logout.querySelector('[data-logout-cancel]');
 const logoutStatus = logout.querySelector('.rm-account-status');
 for (const button of accountActions.querySelectorAll('[data-account-logout], [data-profile-logout]')) {
   button.addEventListener('click', () => {
     closeProfile();
     logoutStatus.textContent = '';
     logout.showModal();
   });
 }
 logoutCancel.addEventListener('click', () => logout.close());
 logout.addEventListener('cancel', event => {
   if (logoutButton.disabled) event.preventDefault();
 });
 logout.addEventListener('close', () => {
   if (!account.open && !userBtn?.hidden) userBtn?.focus();
 });
 logout.querySelector('form').addEventListener('submit', async event => {
   event.preventDefault();
   if (logoutButton.disabled) return;
   logoutButton.disabled = logoutCancel.disabled = true;
   logoutStatus.textContent = 'Logging out…';
   try {
     const response = await fetch('/api/auth/logout', {method:'POST', credentials:'same-origin'});
     if (!response.ok) throw new Error('Logout failed');
     await window.RegaarderEntitlements?.refresh();
     syncAuthUI();
     logout.close();
     if (account.open) account.close();
     loginBtn?.focus();
   } catch (_) {
     logoutStatus.textContent = 'Could not log out. Please try again.';
   } finally {
     logoutButton.disabled = logoutCancel.disabled = false;
   }
 });

 const confirmation = deletion.querySelector('input');
 const deleteButton = deletion.querySelector('[type="submit"]');
 const deleteStatus = deletion.querySelector('.rm-account-status');
 account.querySelector('[data-account-delete]').addEventListener('click', () => {
   confirmation.value = '';
   deleteStatus.textContent = '';
   deleteButton.disabled = true;
   deletion.showModal();
 });
 confirmation.addEventListener('input', () => { deleteButton.disabled = confirmation.value !== 'DELETE'; });
 deletion.querySelector('[data-delete-cancel]').addEventListener('click', () => deletion.close());
 deletion.querySelector('form').addEventListener('submit', async event => {
   event.preventDefault();
   if (confirmation.value !== 'DELETE' || deleteButton.disabled) return;
   deleteButton.disabled = true;
   confirmation.disabled = true;
   deleteStatus.textContent = 'Deleting account…';
   try {
     const response = await fetch('/api/auth/account', {method:'DELETE', credentials:'same-origin'});
     const data = await response.json();
     if (!response.ok || !data.success) throw new Error(data.error || 'Could not delete account.');
     deletion.close();
     account.close();
     await window.RegaarderEntitlements?.refresh();
     syncAuthUI();
     loginBtn?.focus();
   } catch (error) {
     deleteStatus.textContent = error.message || 'Could not delete account.';
   } finally {
     confirmation.disabled = false;
     deleteButton.disabled = confirmation.value !== 'DELETE';
   }
 });

 // Add legal & pricing footer links on Templates Discovery Home
 const homeSection = document.getElementById('home-templates-discovery');
 if (homeSection && !document.getElementById('rm-home-legal-footer')) {
   const footer = document.createElement('footer');
   footer.id = 'rm-home-legal-footer';
   footer.style.cssText = 'margin:36px auto 12px;padding:18px 12px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-wrap:wrap;justify-content:center;gap:18px;font-size:12px;color:#94a3b8;';
   footer.innerHTML = `
     <a href="/pricing" style="color:#c4b5fd;text-decoration:none;">Pricing</a>
     <a href="/licensing" style="color:#94a3b8;text-decoration:none;">Licensing</a>
     <a href="/refunds" style="color:#94a3b8;text-decoration:none;">Refunds</a>
     <a href="/privacy" style="color:#94a3b8;text-decoration:none;">Privacy &amp; Data Deletion</a>
     <a href="/terms" style="color:#94a3b8;text-decoration:none;">Terms</a>
   `;
   homeSection.appendChild(footer);
 }

 // Support deep-links from /pricing, /privacy, or Google OAuth callbacks
 try {
   const qp = new URLSearchParams(window.location.search || '');
   if (qp.get('rg_open_auth') === 'signup') {
     setTimeout(() => window.openRegaarderAuthModal('signup'), 150);
   } else if (qp.get('rg_open_account') === '1') {
     setTimeout(() => openRegaarderAccountModal(), 250);
   } else if (qp.get('rg_oauth') === 'success') {
     qp.delete('rg_oauth');
     const cleanUrl = `${window.location.pathname}${qp.toString() ? '?' + qp.toString() : ''}${window.location.hash || ''}`;
     window.history.replaceState({}, '', cleanUrl);
     Promise.resolve(window.RegaarderEntitlements?.refresh?.()).then(async () => {
       await window.RegaarderEntitlements?.syncLocalProjectToCloud?.();
       syncAuthUI();
     });
   } else if (qp.get('rg_oauth_error')) {
     const oauthErr = qp.get('rg_oauth_error');
     qp.delete('rg_oauth_error');
     const cleanUrl = `${window.location.pathname}${qp.toString() ? '?' + qp.toString() : ''}${window.location.hash || ''}`;
     window.history.replaceState({}, '', cleanUrl);
     setTimeout(() => {
       window.openRegaarderAuthModal('login');
       const msgEl = document.querySelector('#rm-auth-modal [data-auth-msg]');
       if (msgEl) {
         msgEl.classList.remove('is-ok');
         msgEl.textContent = oauthErr;
       }
     }, 150);
   }
 } catch (_) {}

 window.addEventListener('regaarder:entitlements-updated', syncAuthUI);
 new MutationObserver(syncSaveStateBadge).observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true });
 syncAuthUI();
})();

/* Library-wide inspector presentation. Move original nodes; never clone controls or handlers. */
(()=>{
 'use strict';
 const disclosureState=new Map();
 const paneNames={content:'Content',motion:'Animation & timing',look:'Appearance',effects:'Effects'};
 const taskIcons={content:'M3 4h18v16H3z M7 8h10 M7 12h10 M7 16h6',motion:'m8 4 12 8-12 8z',look:'M12 3a9 9 0 1 0 0 18V3z M12 3a9 9 0 0 1 0 18',effects:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z'};
 const getTemplate=shell=>{const modal=shell?.closest('.vector-export-modal');return modal&&modal.id!=='modal-top-template-customizer'?modal.id:window.topCustomizerState?.currentTpl?.id||'scene';};
 const titles={
  'Chapter Beats & Timeline':'Choose a scene','Documentary scenes':'Choose a scene',
  'Titles & Editorial Copy':'Scene text','Independent Layer & Media Slot':'Scene media',
  '3D Scene Preset & Foundation':'Character & scene','Anatomical Proportions':'Body proportions',
  'Mesh & Skeleton':'Shape & pose','Camera & Sequence Pace':'Camera & timing'
 };
 function makeGroup(title,children){
  const section=document.createElement('div');section.className='rg-inspector-section';
  const header=document.createElement('div');header.className='rg-section-header';
  const label=document.createElement('span');label.className='rg-section-title';label.textContent=title;header.appendChild(label);
  section.appendChild(header);for(const child of children)section.appendChild(child);return section;
 }
 function splitGeneric(section){
  if(section.dataset.rmPreserve==='true')return;
  const controls=[...section.children].filter(n=>n.dataset.inspectorKind);
  if(!controls.length)return;
  const pane=section.parentElement,groups=new Map();
  for(const node of controls){const key=node.dataset.inspectorKind;const name=key==='media'?'Scene media':key==='text'?'Text & captions':({motion:'Animation settings',look:'Appearance settings',effects:'Effects settings'}[pane.dataset.pane]||'Scene settings');if(!groups.has(name))groups.set(name,[]);groups.get(name).push(node);}
  const shell=section.closest('.rg-inspector-shell');
  const curTpl=getTemplate(shell);
  const hasCustomEngine=!!shell?.querySelector('.rg-custom-layer-inspector:not([data-rm-split-tpl])');
  for(const [name,nodes]of groups){
   if(name==='Scene media' && !hasCustomEngine && window.RgInspectorUI?.richDropdown){
    const UI=window.RgInspectorUI;
    UI.ensureStyles();
    const assetRows=[];
    for(const n of nodes){
     n.querySelectorAll('.rg-media-asset-row').forEach(r=>assetRows.push(r));
     if(n.classList?.contains('rg-media-asset-row'))assetRows.push(n);
    }
    if(assetRows.length<2){
     pane.insertBefore(makeGroup(name,nodes),section);
     continue;
    }
    const uploadBtn=nodes.map(n=>n.querySelector?.('.rg-asset-replace-btn, button')).find(b=>b&&/upload media/i.test(b.textContent||''));
    const bgToggle=nodes.map(n=>n.querySelector?.('summary, button')).find(b=>b&&/choose background/i.test(b.textContent||''));
    const primRow=assetRows.find(r=>/primary|subject|foreground/i.test(r.textContent||''))||assetRows[1]||assetRows[0];
    const secRow=assetRows.find(r=>r!==primRow&&/secondary|background|scene/i.test(r.textContent||''))||assetRows[2]||assetRows[1];
    const primThumb=primRow?.querySelector('img')?.src||UI.PAPER_STYLE_SVGS?.saas||'';
    const secThumb=secRow?.querySelector('img')?.src||UI.PAPER_STYLE_SVGS?.archive||'';
    const primChange=primRow?.querySelector('.rg-asset-replace-btn, button');
    const primCutout=[...(primRow?.querySelectorAll('button')||[])].find(b=>/cutout/i.test(b.textContent||''));
    const secChange=secRow?.querySelector('.rg-asset-replace-btn, button');

    const tplId=window.topCustomizerState?.currentTpl?.id||'scene';
    const ctxData=(window.tplGetContextualData?.(tplId)||{});
    const motionVal=ctxData.sceneLayerMotion||'float';
    const speedVal=ctxData.sceneMotionSpeed!==undefined?ctxData.sceneMotionSpeed:1.0;
    const strengthVal=ctxData.sceneMotionStrength!==undefined?ctxData.sceneMotionStrength:1.0;
    const applyAll=ctxData.sceneMotionAllLayers!==false;
    const shadowVal=ctxData.sceneShadow!==undefined?ctxData.sceneShadow:45;
    const glimmerVal=ctxData.sceneGlimmer!==undefined?ctxData.sceneGlimmer:85;
    const brightVal=ctxData.sceneBrightness!==undefined?ctxData.sceneBrightness:100;

    const hiddenWrap=document.createElement('div');
    hiddenWrap.style.display='none';
    hiddenWrap.dataset.rmSplitTpl=curTpl;
    nodes.forEach(n=>hiddenWrap.appendChild(n));
    const uid='rm-sm-'+Math.random().toString(36).slice(2,7);
    const host=document.createElement('div');
    host.className='rg-custom-layer-inspector';
    host.dataset.rmPreserve='true';
    host.dataset.rmSplitTpl=curTpl;
    host.style.cssText='display:flex;flex-direction:column;gap:0;padding:0;background:#111116;';
    const fgCol=ctxData.sceneFgColor||(typeof magnatesBPState!=='undefined'?magnatesBPState.l1GlowColor:null)||'#FFFFFF';
    const bgCol=ctxData.sceneBgColor||(typeof magnatesBPState!=='undefined'?magnatesBPState.backdropColor:null)||'#991B1B';
    const txtCol=ctxData.sceneTextColor||document.getElementById('text-color')?.value||'#FF1E1E';
    const glmCol=ctxData.sceneGlimmerColor||'#000000';
    const sceneSecBody=
     UI.richDropdown({
      wrapId:uid+'-fg-wrap',btnId:uid+'-fg-btn',menuId:uid+'-fg-menu',
      label:'Foreground',sublabel:'Subject layer',value:'fg-keep',
      items:[
       {value:'fg-keep',label:primRow?.querySelector('.rg-media-asset-name')?.textContent?.trim()||'Primary Subject',thumb:primThumb},
       ...(primChange?[{value:'fg-change',label:'Change foreground media…'}]:[]),
       ...(primCutout || typeof window.openCutoutTraceEditor==='function'?[{value:'fg-cutout',label:'Edit cutout…'}]:[]),
       ...(uploadBtn?[{value:'fg-upload',label:'Upload new layer…'}]:[])
      ],
      addAction:{value:'fg-upload',label:'Add Layer'}
     })+
     UI.richDropdown({
      wrapId:uid+'-bg-wrap',btnId:uid+'-bg-btn',menuId:uid+'-bg-menu',
      label:'Background',sublabel:'Backdrop layer',value:'bg-keep',
      items:[
       {value:'bg-keep',label:secRow?.querySelector('.rg-media-asset-name')?.textContent?.trim()||'Secondary / Backdrop',thumb:secThumb},
       ...(secChange?[{value:'bg-change',label:'Change background media…'}]:[]),
       ...(bgToggle?[{value:'bg-choose',label:'Choose background…'}]:[])
      ],
      addAction:{value:'bg-change',label:'Add Image'}
     })+
     UI.richDropdown({
      wrapId:uid+'-mot-wrap',btnId:uid+'-mot-btn',menuId:uid+'-mot-menu',
      label:'Layer motion',iconSvg:UI.ICONS.spark,value:motionVal,
      items:[
       ['parallax-bg-blur-fg-push','Parallax: BG Blur + FG Push'],
       ['parallax-rack-focus','Parallax: Rack Focus'],
       ['parallax-dolly-zoom','Parallax: Dolly Zoom'],
       ['parallax-counter-drift','Parallax: Counter-Drift'],
       ['parallax-fg-drift-bg-pan','Parallax: FG Drift + BG Pan'],
       ['float','Floating drift'],['sway','Soft sway'],['push','Slow push-in'],
       ['pull-out','Camera pull out'],['pan-left','Pan left'],['pan-right','Pan right'],
       ['orbit','3D orbit'],['drift','Documentary drift'],['none','Still']
      ].map(([value,label])=>({value,label}))
     })+
     UI.sel(uid+'-tgt','Motion target',[['all','All layers'],['fg','Foreground only'],['bg','Background only']],ctxData.sceneLayerTarget||(applyAll?'all':'fg'),UI.ICONS.layers)+
     UI.motionPreviewCard({previewId:uid+'-mot-prev',playBtnId:uid+'-mot-play',motionKey:motionVal})+
     `<div style="border-top:1px solid #262430;padding-top:12px;display:flex;flex-direction:column;gap:14px;">`+
     `<div style="display:flex;align-items:center;justify-content:space-between;">`+
     `<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#D4CFE0;">${UI.ICONS.timer}<span>Motion timing</span></span>`+
     `<button type="button" id="${uid}-tim-rst" title="Reset timing" style="background:none;border:none;color:#8E899B;cursor:pointer;padding:2px 4px;font-size:12px;">↺</button></div>`+
     UI.range(uid+'-spd','Speed',0.4,2.5,0.1,speedVal,'x')+
     UI.range(uid+'-str','Strength',0,2,0.05,strengthVal,'')+
     `</div>`+
     UI.colorTargetPicker({
      idPrefix:uid+'-col',label:'Scene colors',activeTarget:ctxData.activeSceneColorTarget||'fg',
      targets:[
       {key:'fg',label:'Silhouettes',color:fgCol},
       {key:'bg',label:'Background',color:bgCol},
       {key:'text',label:'Text',color:txtCol},
       {key:'glimmer',label:'Glimmer',color:glmCol}
      ]
     })+
     `<div style="border-top:1px solid #262430;padding-top:12px;display:flex;flex-direction:column;gap:14px;">`+
     `<span style="font-size:12px;font-weight:600;color:#D4CFE0;">Surface &amp; Light</span>`+
     UI.range(uid+'-shd','Shadow',0,100,1,shadowVal,'%')+
     UI.range(uid+'-glm','Glimmer',0,150,1,ctxData.sceneGlimmer??0,'%')+
     UI.range(uid+'-brt','Brightness',50,160,1,brightVal,'%')+
     UI.range(uid+'-bgb','Background blur',0,16,1,ctxData.sceneBgBlur??4,'px')+
     UI.sel(uid+'-ovl','Backdrop overlay',[['none','None'],['money','Floating Money'],['embers','Embers'],['grid','Studio Grid'],['nebula','Nebula Glow']],ctxData.sceneBackdropOverlay||'none',UI.ICONS.layers)+
     UI.sel(uid+'-ovp','Backdrop placement',[['background','Background layer (behind subject)'],['overlay','Foreground overlay (above subject)']],ctxData.sceneBackdropPlacement||'background',UI.ICONS.layers)+
     UI.chk(uid+'-brd','Show birds',ctxData.sceneShowBirds!==false)+
     UI.range(uid+'-brds','Birds scale',40,220,5,Math.round((ctxData.birdsScale??1)*100),'%')+
     `</div>`;
    host.innerHTML=
     UI.modeBar({label:'Scene mode',vidId:uid+'-mode-vid',d3Id:uid+'-mode-3d',is3D:!!window.topCustomizerState?.is3DMode})+
     UI.sec('Scene & Motion',UI.ICONS.doc,sceneSecBody,true);

    const applyLook=()=>{
     const d=window.tplGetContextualData?.(tplId)||{};
     const s=d.sceneShadow??45,g=d.sceneGlimmer??85,b=d.sceneBrightness??100;
     const gCol=d.sceneGlimmerColor||d.sceneFgColor||'#ffffff';
     const stageEl=document.getElementById('tpl-modal-preview-stage');
     if(stageEl){
      stageEl.querySelectorAll('[data-object-type="foreground"], .figure-img, #customizer-live-fg').forEach(el=>{
       el.style.filter=`brightness(${(b/100).toFixed(2)}) drop-shadow(0 ${(s*0.24).toFixed(1)}px ${(s*0.48).toFixed(1)}px rgba(0,0,0,${(s/120).toFixed(2)})) drop-shadow(0 0 ${(g*0.32).toFixed(1)}px ${gCol})`;
      });
     }
     window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);
    };
    host.querySelector('#'+uid+'-mode-vid')?.addEventListener('click',()=>{
     window.syncUniversal3DStageMode?.(false);
     const bv=host.querySelector('#'+uid+'-mode-vid'),b3=host.querySelector('#'+uid+'-mode-3d');
     if(bv){bv.style.background='#35234E';bv.style.borderColor='#9863E5';bv.style.color='#E1CEFF';}
     if(b3){b3.style.background='transparent';b3.style.borderColor='transparent';b3.style.color='#AEABB8';}
    });
    host.querySelector('#'+uid+'-mode-3d')?.addEventListener('click',()=>{
     window.syncUniversal3DStageMode?.(true);
     const bv=host.querySelector('#'+uid+'-mode-vid'),b3=host.querySelector('#'+uid+'-mode-3d');
     if(b3){b3.style.background='#35234E';b3.style.borderColor='#9863E5';b3.style.color='#E1CEFF';}
     if(bv){bv.style.background='transparent';bv.style.borderColor='transparent';bv.style.color='#AEABB8';}
    });
    UI.wireColorTargetPicker(host,uid+'-col',
     t=>window.tplSetContextualData?.(tplId,{activeSceneColorTarget:t}),
     (t,val)=>{
      if(t==='fg'){
       window.tplSetContextualData?.(tplId,{sceneFgColor:val});
       if(typeof magnatesBPState!=='undefined'){magnatesBPState.l1GlowColor=val;magnatesBPState.l2GlowColor=val;}
       applyLook();
      }else if(t==='bg'){
       window.tplSetContextualData?.(tplId,{sceneBgColor:val});
       if(typeof magnatesBPState!=='undefined')magnatesBPState.backdropColor=val;
       const stageEl=document.getElementById('tpl-modal-preview-stage');
       if(stageEl)stageEl.style.backgroundColor=val;
      }else if(t==='text'){
       window.tplSetContextualData?.(tplId,{sceneTextColor:val});
       const tc=document.getElementById('text-color');
       if(tc){tc.value=val;tc.dispatchEvent(new Event('input',{bubbles:true}));}
       const stageEl=document.getElementById('tpl-modal-preview-stage');
       if(stageEl)stageEl.querySelectorAll('[data-object-type="text"], #fx-bp-counter-'+tplId).forEach(el=>{el.style.color=val;});
      }else if(t==='glimmer'){
       window.tplSetContextualData?.(tplId,{sceneGlimmerColor:val});
       applyLook();
      }
     }
    );
    UI.wireDropdown(host,'#'+uid+'-fg-btn','#'+uid+'-fg-menu',val=>{
     if(val==='fg-change')primChange?.click();
     else if(val==='fg-cutout'){if(primCutout)primCutout.click();else window.openCutoutTraceEditor?.(primThumb||window.topCustomizerState?.originalPhotoUrl||window.topCustomizerState?.primaryUrl);}
     else if(val==='fg-upload')uploadBtn?.click();
    });
    UI.wireDropdown(host,'#'+uid+'-bg-btn','#'+uid+'-bg-menu',val=>{
     if(val==='bg-change')secChange?.click();
     else if(val==='bg-choose'){hiddenWrap.style.display='';bgToggle?.click();if(!bgToggle?.closest('details')?.open)hiddenWrap.style.display='none';}
    });
    UI.wireDropdown(host,'#'+uid+'-mot-btn','#'+uid+'-mot-menu',val=>{
     window.tplSetContextualData?.(tplId,{sceneLayerMotion:val});
     const lbl=host.querySelector('#'+uid+'-mot-btn span span');
     const found=[['parallax-bg-blur-fg-push','Parallax: BG Blur + FG Push'],['parallax-rack-focus','Parallax: Rack Focus'],['parallax-dolly-zoom','Parallax: Dolly Zoom'],['parallax-counter-drift','Parallax: Counter-Drift'],['parallax-fg-drift-bg-pan','Parallax: FG Drift + BG Pan'],['float','Floating drift'],['sway','Soft sway'],['push','Slow push-in'],['pull-out','Camera pull out'],['pan-left','Pan left'],['pan-right','Pan right'],['orbit','3D orbit'],['drift','Documentary drift'],['none','Still']].find(x=>x[0]===val);
     if(lbl&&found)lbl.textContent=found[1];
     window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);
    });
    host.querySelector('#'+uid+'-tgt')?.addEventListener('change',e=>{
     window.tplSetContextualData?.(tplId,{sceneLayerTarget:e.target.value,sceneMotionAllLayers:e.target.value==='all'});
     window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);
    });
    UI.wireMotionPreview(host,uid+'-mot-prev',uid+'-mot-play',()=>window.tplSetContextualData?.(tplId,{_previewReplay:Date.now()}));
    UI.bindRange(host,uid+'-spd',v=>{window.tplSetContextualData?.(tplId,{sceneMotionSpeed:v});window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);},v=>v.toFixed(1)+'x');
    UI.bindRange(host,uid+'-str',v=>{window.tplSetContextualData?.(tplId,{sceneMotionStrength:v});window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);},v=>v.toFixed(2));
    host.querySelector('#'+uid+'-tim-rst')?.addEventListener('click',()=>{
     window.tplSetContextualData?.(tplId,{sceneMotionSpeed:1.0,sceneMotionStrength:1.0});
     const spd=host.querySelector('#'+uid+'-spd'),str=host.querySelector('#'+uid+'-str');
     if(spd){spd.value=1.0;spd.dispatchEvent(new Event('input',{bubbles:true}));}
     if(str){str.value=1.0;str.dispatchEvent(new Event('input',{bubbles:true}));}
    });
    UI.bindRange(host,uid+'-shd',v=>{window.tplSetContextualData?.(tplId,{sceneShadow:v});applyLook();},v=>Math.round(v)+'%');
    UI.bindRange(host,uid+'-glm',v=>{window.tplSetContextualData?.(tplId,{sceneGlimmer:v});applyLook();},v=>Math.round(v)+'%');
    UI.bindRange(host,uid+'-brt',v=>{window.tplSetContextualData?.(tplId,{sceneBrightness:v});applyLook();},v=>Math.round(v)+'%');
    UI.bindRange(host,uid+'-bgb',v=>{window.tplSetContextualData?.(tplId,{sceneBgBlur:v});window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);},v=>Math.round(v)+'px');
    host.querySelector('#'+uid+'-ovl')?.addEventListener('change',e=>{window.tplSetContextualData?.(tplId,{sceneBackdropOverlay:e.target.value});window.renderTopTemplatePreviewStage?.();});
    host.querySelector('#'+uid+'-ovp')?.addEventListener('change',e=>{window.tplSetContextualData?.(tplId,{sceneBackdropPlacement:e.target.value});const fxw=document.getElementById('pz-backdrop-fx-wrap');if(fxw)fxw.style.zIndex=e.target.value==='overlay'?'5':'2';window.renderTopTemplatePreviewStage?.();});
    host.querySelector('#'+uid+'-brd')?.addEventListener('change',e=>{window.tplSetContextualData?.(tplId,{sceneShowBirds:e.target.checked});window.renderTopTemplatePreviewStage?.();});
    UI.bindRange(host,uid+'-brds',v=>{window.tplSetContextualData?.(tplId,{birdsScale:v/100});const b=document.getElementById('pz-birds-flock');if(b)b.style.width=(30*(v/100)).toFixed(1)+'%';},v=>Math.round(v)+'%');

    pane.insertBefore(host,section);
    pane.insertBefore(hiddenWrap,section);
    continue;
   }
   if(name==='Text & captions' && window.RgInspectorUI?.textPartEditor){
    const textPairs=[];
    for(const n of nodes){
     const inp=n.matches('input,textarea')?n:n.querySelector('input:not([type="checkbox"]):not([type="color"]):not([type="range"]),textarea');
     const lbl=n.querySelector('label,.rg-ctrl-label,.rg-field-label')?.textContent?.trim()||inp?.getAttribute('aria-label')||'Text';
     if(inp)textPairs.push({node:n,inp,lbl});
    }
    if(textPairs.length>=2){
     const UI=window.RgInspectorUI;
     const parts=textPairs.map((p,i)=>({key:'p'+i,label:p.lbl,value:p.inp.value||'',placeholder:p.inp.placeholder||'',hint:'Edit '+p.lbl}));
     const hiddenWrap=document.createElement('div');
     hiddenWrap.style.display='none';
     hiddenWrap.dataset.rmSplitTpl=curTpl;
     nodes.forEach(n=>hiddenWrap.appendChild(n));
     const editorHost=document.createElement('div');
     editorHost.dataset.rmSplitTpl=curTpl;
     const uid='rm-shell-txt-'+Math.random().toString(36).slice(2,7);
     const colEl=document.getElementById('text-color');
     editorHost.innerHTML=UI.textPartEditor({
      idPrefix:uid,label:'',parts,activePart:'p0',showAddPart:false,
      showColor:!!colEl,textColor:colEl?.value||'#ffffff'
     });
     UI.wireTextPartEditor(editorHost,{
      idPrefix:uid,parts,activePart:'p0',
      onTextInput:(key,val)=>{
       const idx=Number(String(key).replace('p',''));
       const target=textPairs[idx]?.inp;
       if(target){target.value=val;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));}
      },
      onColorInput:(hex)=>{
       if(colEl){colEl.value=hex;colEl.dispatchEvent(new Event('input',{bubbles:true}));colEl.dispatchEvent(new Event('change',{bubbles:true}));}
       const st=document.getElementById('tpl-modal-preview-stage');
       st?.querySelectorAll('[data-object-type="text"], .tpl-text-overlay, .rg-text-layer, #pss-topic-pill, #pss-captions, [data-object-key="captions"]').forEach(el=>{el.style.color=hex;});
      },
      onFontChange:(font)=>{
       const st=document.getElementById('tpl-modal-preview-stage');
       st?.querySelectorAll('[data-object-type="text"], .tpl-text-overlay, .rg-text-layer, #pss-topic-pill, #pss-captions, [data-object-key="captions"]').forEach(el=>{el.style.fontFamily=font;});
      },
      onSizeChange:(sz)=>{
       const st=document.getElementById('tpl-modal-preview-stage');
       st?.querySelectorAll('[data-object-type="text"], .tpl-text-overlay, .rg-text-layer, #pss-captions, [data-object-key="captions"]').forEach(el=>{el.style.fontSize=sz+'px';});
      },
      onMotionChange:(anim,eeMode)=>{
       const cur=window.tplGetContextualData?.(curTpl)?.universalMotion||{};
       const m=anim==='none'?'none':(eeMode||'entry');
       window.tplSetContextualData?.(curTpl,{universalMotion:{...cur,target:'text',mode:m,entryAnim:anim,exitAnim:anim==='slide-up'?'slide-down':anim==='pop'?'scale':'fade'},...(curTpl==='podcast-speaker-split'?{captionAnimation:anim==='none'?'static':anim}: {})});
       const dur=Number(window.topCustomizerState?.duration)||6;
       const previewT=anim==='none'?(window.topCustomizerState?.currentTime||0):(m==='exit'?Math.max(0,dur-0.25):0.18);
       if(anim!=='none'&&typeof window.seekTopCustomizerTo==='function')window.seekTopCustomizerTo(previewT,{seek:true});
       else window.renderCustomizerFrameAtTime?.(previewT);
      }
     });
     pane.insertBefore(makeGroup(name,[editorHost,hiddenWrap]),section);
     continue;
    }
   }
   pane.insertBefore(makeGroup(name,nodes),section);
  }
  section.remove();
 }
 function normalize(section,index){
  if(section.dataset.rmInspector)return;
  const header=section.querySelector(':scope > .rg-section-header');
  if(!header)return;
  const interactiveHeader=!!header.querySelector('button,input,select');
  const title=header.querySelector('.rg-section-title');if(!title)return;
  const originalTitle=title.textContent.trim();title.textContent=titles[originalTitle]||originalTitle;
  const pane=section.closest('[data-pane]')?.dataset.pane||'advanced';
  const key=[getTemplate(section.closest('.rg-inspector-shell')),pane,originalTitle,index].join(':');
  const details=document.createElement('details');details.className='rm-inspector-task';
  const summary=document.createElement('summary');
  if (/^(document|paper|signature|key terms|phrase highlights)\b/i.test(originalTitle)) summary.classList.add('rm-document-accent');
  const titleIcons={
   'card animation':'M15 4V2m0 14v-2M8 9h2m10 0h2m-4.2-4.2L16.4 6.2M13.6 11.8l-1.4 1.4M3 21l9-9',
   'camera & transitions':'M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zm13 3l5-3v10l-5-3v-4z',
   'animation settings':'M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6'
  };
  const iconPath=titleIcons[title.textContent.trim().toLowerCase()]||taskIcons[pane]||taskIcons.effects;
  const icon=document.createElement('span');icon.className='rm-task-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+iconPath+'"/></svg>';
  const help=header.querySelector('.rg-section-subtitle')?.textContent.trim();if(help){summary.title=help;summary.setAttribute('aria-description',help);}
  summary.setAttribute('role','button');summary.appendChild(icon);
  if(interactiveHeader){const heading=document.createElement('span');heading.className='rm-task-heading';heading.textContent=title.textContent;summary.appendChild(heading);title.hidden=true;header.classList.add('rm-task-actions');}else summary.appendChild(header);
  details.appendChild(summary);
  const body=document.createElement('div');body.className='rm-task-body';
  for(const node of [...section.childNodes])body.appendChild(node);
  details.appendChild(body);section.appendChild(details);section.dataset.rmInspector='true';
  const essential=section.dataset.rmAlwaysOpen==='true'||/^scene settings$|choose a scene|stage backdrop mode|shape & pose|^narrative chapter$|^text & captions$/i.test(title.textContent);
  details.open=disclosureState.has(key)?disclosureState.get(key):section.dataset.rmStartClosed!=='true'&&essential;
  summary.setAttribute('aria-expanded',String(details.open));
  details.addEventListener('toggle',()=>{disclosureState.set(key,details.open);summary.setAttribute('aria-expanded',String(details.open));});
  // Labels must remain meaningful without hover; help is supplementary.
  for(const field of section.querySelectorAll('input,select,textarea')){
   if(!field.getAttribute('aria-label')&&!field.labels?.length){
    const row=field.closest('.rg-ctrl-row,.rg-field-group,.rg-slider-row,.rg-toggle-row');
    const label=row?.querySelector('label,.rg-slider-header>span,.rg-toggle-label')?.textContent.trim()||(field.previousElementSibling?.tagName==='LABEL'?field.previousElementSibling.textContent.trim():'');
    if(label)field.setAttribute('aria-label',label);
   }
  }
 }
 function styleInspectorFields(shell){
  const floating=shell.id==='rg-sb-pop';
  if(!floating&&!shell.closest('#modal-top-template-customizer'))return;
  for(const field of shell.querySelectorAll(floating?'input':'.rg-tab-pane input,.rg-advanced-drawer input')){
   if(field.dataset.rmField || field.hidden || field.type==='hidden' || field.matches('.rs-hue-slider'))continue;
   if(field.type==='range'){
    field.classList.add('rs-pill-slider','rm-inspector-range');
    const reflect=()=>{
     const min=Number(field.min||0),max=Number(field.max||100);
     field.style.setProperty('--rm-range-fill', (max>min?100*(field.valueAsNumber-min)/(max-min):0)+'%');
    };
    reflect();
    field.addEventListener('input',reflect);
   }else if(field.type==='checkbox' && (floating||field.closest('label')) && !field.closest('.rs-switch')){
    const holder=document.createElement('span');
    holder.className='rs-switch';
    const track=document.createElement('span');
    track.className='rs-switch-track';
    track.setAttribute('aria-hidden','true');
    field.before(holder);
    holder.append(field,track);
    field.setAttribute('role','switch');
    if(floating&&!field.closest('label')){
     const row=holder.parentElement;
     const caption=row.querySelector('span:not(.rs-switch):not(.rs-switch-track)');
     field.setAttribute('aria-label',caption?.textContent.trim()||'Enable effect');
     const label=document.createElement('label');
     holder.before(label);
     label.append(holder);
    }
    field.closest('label')?.classList.add('rm-inspector-toggle');
   }else if(field.type==='file'){
    field.hidden=true;
    field.style.setProperty('display','none','important');
    const row=field.closest('.rg-media-asset-row,.rg-ctrl-row,.rg-field-group,label,[data-field-key]');
    if(row && !row.querySelector('select,input[type="range"],input[type="text"],textarea')){
     row.hidden=true;
     row.style.setProperty('display','none','important');
    }
   }else if(field.type==='color' && window.tplBuildColorSwatchHtml && window.tplWireColorPickers){
    const label=field.labels?.[0];
    const title=field.getAttribute('aria-label')||label?.textContent.trim()||(floating&&field.previousElementSibling?.textContent.trim())||'Color';
    const host=document.createElement('div');
    host.className='rm-inspector-color';
    host.innerHTML=window.tplBuildColorSwatchHtml('inspector-color','',field.value);
    host.querySelector('.rg-cp-label').textContent=title;
    const trigger=host.querySelector('.rg-cp-trigger');
    trigger.addEventListener('click',()=>{
     for(const panel of shell.querySelectorAll('.rg-cp-panel.is-open')){
      if(!host.contains(panel))panel.classList.remove('is-open');
     }
    });
    if(floating){
     const row=field.parentElement;
     row.hidden=true;
     row.after(host);
    }else (label?.contains(field)?label:field).after(host);
    field.hidden=true;
    if(label?.contains(field) && label.childElementCount===1)label.hidden=true;
    window.tplWireColorPickers(host,(_,hex)=>{
     field.value=hex;
     field.dispatchEvent(new Event('input',{bubbles:true}));
     field.dispatchEvent(new Event('change',{bubbles:true}));
    });
    }else continue;
    field.dataset.rmField='true';
   }
   if(!floating){
    for(const row of shell.querySelectorAll('.rg-tab-pane .rg-media-asset-row')){
     if(row.querySelector('.rg-asset-replace-btn') || /change media|replace/i.test(row.textContent||'')){
      row.hidden=true;
      row.style.setProperty('display','none','important');
     }
    }
    for(const btn of shell.querySelectorAll('.rg-tab-pane button')){
     if(btn.closest('.ts-uni-dd-menu,.rg-import-asset-btn') || btn.dataset.rmImportAsset)continue;
     if(/^(change media|replace( (scene|image|media|asset|video|cutout|background|speaker|logo))?)$/i.test((btn.textContent||'').trim())){
      const wrap=btn.closest('.rg-media-asset-row,.rg-ctrl-row,.rg-field-group');
      if(wrap && !wrap.querySelector('select,input[type="range"],input[type="text"],textarea')){
       wrap.hidden=true;
       wrap.style.setProperty('display','none','important');
      }else{
       btn.hidden=true;
       btn.style.setProperty('display','none','important');
      }
     }
    }
   }
   if(!floating && window.RgInspectorUI?.richDropdown){
    const UI=window.RgInspectorUI;
    UI.ensureStyles();
    for(const selEl of shell.querySelectorAll('.rg-tab-pane select,.rg-advanced-drawer select')){
     if(selEl.dataset.rmSelectUpgraded||selEl.hidden||selEl.classList.contains('raw-keep')||selEl.closest('.ts-uni-dd-wrap,.rg-font-row,.rg-cp-panel'))continue;
     if(selEl.style.display==='none')continue;
     selEl.dataset.rmSelectUpgraded='true';
     const lblText=selEl.getAttribute('aria-label')||selEl.closest('.rg-ctrl-row,.rg-field-group,label')?.querySelector('label,.rg-ctrl-label,.rg-field-label,span')?.textContent?.trim()||'Select';
     const isLayerOrMedia=/layer|image|media|screen|sheet|foreground|background|asset|photo|cutout|story/i.test(lblText+' '+(selEl.id||''));
     const uid='rm-sel-'+Math.random().toString(36).slice(2,7);
     const ddHost=document.createElement('div');
     ddHost.className='rm-upgraded-select';
     const renderMenu=()=>{
      const items=[...selEl.options].map(o=>({value:o.value,label:o.textContent.trim()||o.value}));
      ddHost.innerHTML=UI.richDropdown({
       wrapId:uid+'-w',btnId:uid+'-b',menuId:uid+'-m',
       label:'',value:selEl.value,items,
       addAction:isLayerOrMedia?{value:'__add_asset__',label:/layer|sheet/i.test(lblText)?'Add Layer':'Add Image'}:null
      });
      UI.wireDropdown(ddHost,'#'+uid+'-b','#'+uid+'-m',val=>{
       if(val==='__add_asset__'){
        const scope=selEl.closest('.rg-inspector-shell')||document;
        const fileInp=scope.querySelector('input[type="file"]')||document.getElementById('tpl-modal-file-primary');
        if(fileInp)fileInp.click();
        return;
       }
       selEl.value=val;
       selEl.dispatchEvent(new Event('input',{bubbles:true}));
       selEl.dispatchEvent(new Event('change',{bubbles:true}));
       renderMenu();
      });
     };
     selEl.style.display='none';
     selEl.after(ddHost);
     renderMenu();
     selEl.addEventListener('change',renderMenu);
     new MutationObserver(renderMenu).observe(selEl,{childList:true});
    }
   }
  }
 window.tplStyleInspectorFields=styleInspectorFields;
 function stackInspectorPanes(shell){
  if(!shell.closest('#modal-top-template-customizer'))return;
  const panes=[...shell.querySelectorAll('.rg-tab-pane')];
  if(!panes.length)return;
  if(!shell.classList.contains('rm-inspector-stack')){
   shell.classList.add('rm-inspector-stack');
   shell.addEventListener('click',event=>{
    const tab=event.target.closest('.rg-inspector-tab[data-tab]');
    if(!tab)return;
    const pane=[...shell.querySelectorAll('.rg-tab-pane')].find(node=>node.dataset.pane===tab.dataset.tab);
    if(pane?.parentElement.matches('.rm-inspector-category'))pane.parentElement.open=true;
   });
  }
  for(const pane of panes){
   if(!pane.parentElement.matches('.rm-inspector-category')){
    const category=document.createElement('details');
    category.className='rm-inspector-category';
    category.open=pane.dataset.pane==='content';
    const heading=document.createElement('summary');
    const name=({content:'Content',motion:'Motion',look:'Look',effects:'Effects'})[pane.dataset.pane];
    const icon=shell.querySelector('.rg-inspector-tab[data-tab="'+pane.dataset.pane+'"] svg')?.cloneNode(true);
    if(icon){icon.setAttribute('aria-hidden','true');heading.append(icon);}
    heading.append(document.createTextNode(name||'Settings'));
    pane.before(category);
    category.append(heading,pane);
   }
   pane.parentElement.hidden=!!pane.querySelector('.rm-pane-empty') &&
     ![...pane.children].some(child=>!child.hidden && !child.matches('.rm-pane-empty'));
  }
 }
 let __rgRestoringInspector=false;
 function enhance(shell){
  if(!shell?.isConnected)return;
  const curTpl=getTemplate(shell);
  const splitEls=[...shell.querySelectorAll('[data-rm-split-tpl]')];
  let removedContentNodes=false;
  if(curTpl && curTpl!=='scene'){
   splitEls.forEach(el=>{
    if(el.dataset.rmSplitTpl!==curTpl){
     if(el.closest('.rg-tab-pane[data-pane="content"]'))removedContentNodes=true;
     el.remove();
    }
   });
  }
  // If removing stale split nodes left the Content pane stripped bare while a real template is active,
  // re-populate it immediately instead of leaving only Scene mode + Import asset!
  if(removedContentNodes && !__rgRestoringInspector){
   const cPane=shell.querySelector('.rg-tab-pane[data-pane="content"]');
   const hasAnySec=!!cPane?.querySelector('.rg-inspector-section, .rg-custom-layer-inspector');
   if(!hasAnySec && typeof window.tplRenderContextualInspector==='function' && window.topCustomizerState?.currentTpl?.id){
    __rgRestoringInspector=true;
    try{
     const dynHost=document.getElementById('tpl-modal-dynamic-controls');
     if(dynHost)window.tplRenderContextualInspector(window.topCustomizerState.currentTpl.id,dynHost);
    }catch(_){}
    __rgRestoringInspector=false;
   }
  }
  for(const pane of shell.querySelectorAll('.rg-tab-pane')){
   for(const section of [...pane.children])if(section.classList.contains('rg-inspector-section')&&!section.dataset.rmInspector)splitGeneric(section);
   const backdropSec=pane.querySelector('.ubg-backdrop-section');
   if(backdropSec&&getTemplate(shell)==='stage-backdrop'&&backdropSec.parentElement===pane&&pane.firstElementChild!==backdropSec)pane.prepend(backdropSec);
   [...pane.children].filter(n=>n.classList.contains('rg-inspector-section')).forEach(normalize);
   if(!pane.querySelector('.rg-inspector-section')&&!pane.querySelector('.rm-pane-empty')){
    const empty=document.createElement('p');empty.className='rm-pane-empty';empty.textContent='No '+(paneNames[pane.dataset.pane]||'additional controls').toLowerCase()+' settings for this template.';pane.appendChild(empty);
   }else if(pane.querySelector('.rg-inspector-section'))pane.querySelector('.rm-pane-empty')?.remove();
  }
  shell.querySelectorAll('.rg-advanced-drawer > .rg-inspector-section').forEach(normalize);
  const contentPane=shell.querySelector('.rg-tab-pane[data-pane="content"]');
  if(contentPane && window.RgInspectorUI?.modeBar && !contentPane.querySelector('[data-rm-universal-modebar], [id$="-mode-video"], [id$="-mode-3d"], #btn-ts-mode-video, #btn-ts-mode-3d')){
   const tplSlug=String(curTpl||'').toLowerCase();
   const modeLbl=/dossier|document|term-sheet|contract|memo|report/.test(tplSlug)?'Document mode':/newspaper|headline|broadsheet/.test(tplSlug)?'Newspaper mode':/map|globe|region|flight|transit/.test(tplSlug)?'Map mode':'Scene mode';
   const barWrap=document.createElement('div');
   barWrap.dataset.rmUniversalModebar='true';
   barWrap.dataset.rmSplitTpl=curTpl;
   barWrap.style.cssText='padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.06);background:#111116;';
   barWrap.innerHTML=window.RgInspectorUI.modeBar({label:modeLbl,vidId:'rm-uni-mode-vid',d3Id:'rm-uni-mode-3d',is3D:!!window.topCustomizerState?.is3DMode});
   const vidBtn=barWrap.querySelector('#rm-uni-mode-vid'),d3Btn=barWrap.querySelector('#rm-uni-mode-3d');
   const syncBtnUI=(is3D)=>{
    if(vidBtn){vidBtn.style.background=is3D?'transparent':'#35234E';vidBtn.style.borderColor=is3D?'transparent':'#9863E5';vidBtn.style.color=is3D?'#AEABB8':'#E1CEFF';}
    if(d3Btn){d3Btn.style.background=is3D?'#35234E':'transparent';d3Btn.style.borderColor=is3D?'#9863E5':'transparent';d3Btn.style.color=is3D?'#E1CEFF':'#AEABB8';}
   };
   vidBtn?.addEventListener('click',()=>{window.syncUniversal3DStageMode?.(false);syncBtnUI(false);});
   d3Btn?.addEventListener('click',()=>{window.syncUniversal3DStageMode?.(true);syncBtnUI(true);});
   contentPane.prepend(barWrap);
  }
  const existingMode=contentPane?.querySelector('[data-rm-universal-modebar]');
  if(existingMode && contentPane.firstElementChild!==existingMode)contentPane.prepend(existingMode);
  if(contentPane && window.RgInspectorUI?.importAssetBtn && !contentPane.querySelector('[data-rm-import-asset]')){
   const impWrap=document.createElement('div');
   impWrap.dataset.rmSplitTpl=curTpl;
   impWrap.style.cssText='padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);background:#111116;';
   impWrap.innerHTML=window.RgInspectorUI.importAssetBtn({label:'Import asset'});
   const triggerUpload=()=>{
    const fileInp=contentPane.querySelector('input[type="file"]')||document.querySelector('#tpl-modal-dynamic-controls input[type="file"]')||document.getElementById('tpl-modal-file-primary');
    if(fileInp){
     const onCh=()=>{
      const f=fileInp.files?.[0];
      if(f){
       const r=new FileReader();
       r.onload=()=>window.RgInspectorUI?.recordImportedAsset?.(curTpl,f.name,r.result,f.type||'image');
       r.readAsDataURL(f);
      }
      fileInp.removeEventListener('change',onCh);
     };
     fileInp.addEventListener('change',onCh);
     fileInp.click();
     return;
    }
    const picker=document.createElement('input');
    picker.type='file';picker.accept='image/*,video/*';
    picker.onchange=()=>{
     const f=picker.files?.[0];if(!f)return;
     const r=new FileReader();
     r.onload=()=>{
      window.RgInspectorUI?.recordImportedAsset?.(curTpl,f.name,r.result,f.type||'image');
      if(window.topCustomizerState){window.topCustomizerState.primaryUrl=r.result;}
      window.tplSetContextualData?.(curTpl,{importedAsset:r.result});
      window.renderTopTemplatePreviewStage?.();
     };
     r.readAsDataURL(f);
    };
    picker.click();
   };
   impWrap.querySelector('button')?.addEventListener('click',triggerUpload);
   const modeBtn=contentPane.querySelector('[data-rm-universal-modebar], [id$="-mode-video"], #btn-ts-mode-video');
   const modeRow=modeBtn?(modeBtn.matches('[data-rm-universal-modebar]')?modeBtn:modeBtn.closest('div[style*="border-bottom"]')||modeBtn.parentElement?.parentElement):null;
   if(modeRow && modeRow.parentElement)modeRow.after(impWrap);
   else contentPane.prepend(impWrap);
  }
  if(window.RgInspectorUI?.textPartEditor){
   for(const pane of shell.querySelectorAll('.rg-tab-pane')){
    if(pane.querySelector('.rg-text-part-editor,[data-rm-uni-text]') || [...pane.querySelectorAll('select')].some(s=>/editing part|main title/i.test((s.getAttribute('aria-label')||s.closest('label')?.textContent||''))))continue;
    const rawInputs=[...pane.querySelectorAll('input[type="text"]:not(.ts-uni-num):not(.raw-keep),textarea:not(.raw-keep)')].filter(inp=>{
     if(inp.hidden||inp.style.display==='none'||inp.closest('[data-rm-uni-text],.rg-text-part-editor,.ts-uni-dd-menu,.rg-cp-panel'))return false;
     return !!inp.offsetParent || inp.closest('.rg-inspector-section,[data-pss-bucket]');
    });
    if(rawInputs.length>=3){
     const pairs=rawInputs.map((inp,i)=>{
      const row=inp.closest('label,.rg-ctrl-row,.rg-field-group,div');
      const lbl=inp.getAttribute('aria-label')||row?.querySelector('label,span,.rg-ctrl-label')?.textContent?.trim()||inp.placeholder||('Text '+(i+1));
      return {inp,row,lbl:lbl.replace(/\s*\([^)]*\)\s*/g,' ').trim()||('Text '+(i+1))};
     });
     const parts=pairs.map((p,i)=>({key:'ut'+i,label:p.lbl,value:p.inp.value||'',placeholder:p.inp.placeholder||'',hint:'Edit '+p.lbl}));
     const host=document.createElement('div');
     host.dataset.rmUniText='true';
     host.dataset.rmSplitTpl=curTpl;
     host.className='rg-custom-layer-inspector';
     host.style.cssText='padding:16px;border-top:1px solid rgba(255,255,255,0.06);background:#111116;';
     const uid='rm-utxt-'+curTpl.replace(/[^a-z0-9]/gi,'')+'-'+pane.dataset.pane;
     const colEl=pane.querySelector('input[type="color"]')||document.getElementById('text-color');
     host.innerHTML=window.RgInspectorUI.textPartEditor({
      idPrefix:uid,label:'Text & captions',parts,activePart:'ut0',showAddPart:false,
      showColor:!!colEl,textColor:colEl?.value||'#ffffff'
     });
     window.RgInspectorUI.wireTextPartEditor(host,{
      idPrefix:uid,parts,activePart:'ut0',
      onTextInput:(k,val)=>{
       const idx=Number(String(k).replace('ut',''));
       const target=pairs[idx]?.inp;
       if(target){target.value=val;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));}
      },
      onColorInput:(hex)=>{
       if(colEl){colEl.value=hex;colEl.dispatchEvent(new Event('input',{bubbles:true}));colEl.dispatchEvent(new Event('change',{bubbles:true}));}
      }
     });
     pairs.forEach(({inp,row})=>{
      inp.hidden=true;inp.style.setProperty('display','none','important');
      if(row && !row.querySelector('select,input[type="range"],input[type="checkbox"]:not([id*="show"]),input[type="file"]')){
       row.hidden=true;row.style.setProperty('display','none','important');
      }
     });
     pane.append(host);
    }
   }
  }
  if(window.RgInspectorUI?.colorTargetPicker && window.RgInspectorUI?.wireColorTargetPicker){
   for(const pane of shell.querySelectorAll('.rg-tab-pane')){
    if(pane.querySelector('.rg-color-target-picker,[data-rm-uni-colors],#pss-color-target-host'))continue;
    const rawColors=[...pane.querySelectorAll('.rm-inspector-color, input[type="color"]')].filter(el=>{
     if(el.closest('.rg-color-target-picker,.rg-text-part-editor,[data-rm-uni-colors],.ts-uni-dd-menu'))return false;
     if(el.matches('input[type="color"]') && el.hidden)return false;
     return true;
    });
    if(rawColors.length>=2){
     const targets=rawColors.map((el,i)=>{
      const inp=el.matches('input[type="color"]')?el:(el.previousElementSibling?.matches('input[type="color"]')?el.previousElementSibling:el.closest('label,div')?.querySelector('input[type="color"]'));
      const lbl=(el.querySelector('.rg-cp-label')?.textContent||inp?.getAttribute('aria-label')||el.closest('label,.rg-ctrl-row')?.querySelector('label,span')?.textContent||('Color '+(i+1))).trim();
      const val=inp?.value||el.querySelector('.rg-cp-hex')?.textContent?.trim()||'#FFFFFF';
      return {key:'uc'+i,label:lbl.replace(/\s*color\s*$/i,'').trim()||lbl,color:val,el,inp};
     }).filter(t=>t.inp);
     if(targets.length>=2){
      const host=document.createElement('div');
      host.dataset.rmUniColors='true';
      host.dataset.rmSplitTpl=curTpl;
      host.className='rg-custom-layer-inspector';
      host.style.cssText='padding:16px;border-top:1px solid rgba(255,255,255,0.06);background:#111116;';
      const uid='rm-ucol-'+curTpl.replace(/[^a-z0-9]/gi,'')+'-'+pane.dataset.pane;
      host.innerHTML=window.RgInspectorUI.colorTargetPicker({idPrefix:uid,targets,activeTarget:targets[0].key});
      window.RgInspectorUI.wireColorTargetPicker(host,{
       idPrefix:uid,targets,activeTarget:targets[0].key,
       onColorChange:(k,hex)=>{
        const tgt=targets.find(x=>x.key===k);
        if(tgt?.inp){tgt.inp.value=hex;tgt.inp.dispatchEvent(new Event('input',{bubbles:true}));tgt.inp.dispatchEvent(new Event('change',{bubbles:true}));}
       }
      });
      targets.forEach(({el,inp})=>{
       el.hidden=true;el.style.setProperty('display','none','important');
       const wrap=inp.closest('label,.rg-ctrl-row,.rg-field-group');
       if(wrap && !wrap.querySelector('select,input[type="range"],input[type="text"],textarea')){
        wrap.hidden=true;wrap.style.setProperty('display','none','important');
       }
      });
      pane.append(host);
     }
    }
   }
  }
  if(window.RgInspectorUI?.richDropdown){
   for(const pane of shell.querySelectorAll('.rg-tab-pane')){
    if(pane.querySelector('[data-rm-uni-numbered]'))continue;
    const groups=new Map();
    for(const row of pane.querySelectorAll('label[data-field-key], .rg-ctrl-row')){
     if(row.hidden||row.style.display==='none'||row.closest('[data-rm-uni-numbered]'))continue;
     const txt=(row.querySelector('span,.rg-ctrl-label')?.textContent||'').trim();
     const m=txt.match(/^(Shot|Card|Layer|Slide|Step|Leg|Ring|Clock|Speaker|Item|Frame|Parcel|Page)\s+(\d+)\b/i);
     if(!m)continue;
     const noun=m[1].charAt(0).toUpperCase()+m[1].slice(1).toLowerCase();
     const idx=m[2];
     if(!groups.has(noun))groups.set(noun,new Map());
     if(!groups.get(noun).has(idx))groups.get(noun).set(idx,[]);
     groups.get(noun).get(idx).push(row);
    }
    for(const [noun,byIdx] of groups){
     if(byIdx.size<3)continue;
     const indices=[...byIdx.keys()].sort((a,b)=>Number(a)-Number(b));
     const firstRow=byIdx.get(indices[0])[0];
     const wrap=document.createElement('div');
     wrap.dataset.rmUniNumbered=noun;
     wrap.dataset.rmSplitTpl=curTpl;
     wrap.style.cssText='display:flex;flex-direction:column;gap:14px;';
     const uid='rm-num-'+noun.toLowerCase()+'-'+curTpl.replace(/[^a-z0-9]/gi,'');
     const items=indices.map(i=>({value:i,label:noun+' '+i}));
     let activeIdx=indices[0];
     const applyIdx=(val)=>{
      activeIdx=String(val);
      for(const [idx,rows] of byIdx){
       const show=idx===activeIdx;
       rows.forEach(r=>{
        r.hidden=!show;
        r.style.setProperty('display',show?'':'none','important');
        if(show){
         const lbl=r.querySelector('span,.rg-ctrl-label');
         if(lbl && !lbl.dataset.rmTrimmed){
          const clean=lbl.textContent.trim().replace(new RegExp('^'+noun+'\\s+'+idx+'\\s*[:\\-]?\\s*','i'),'');
          if(clean){lbl.textContent=clean.charAt(0).toUpperCase()+clean.slice(1);}
          lbl.dataset.rmTrimmed='true';
         }
        }
       });
      }
     };
     const ddBox=document.createElement('div');
     const renderDD=()=>{
      ddBox.innerHTML=window.RgInspectorUI.richDropdown({
       wrapId:uid+'-w',btnId:uid+'-b',menuId:uid+'-m',
       label:'Editing '+noun.toLowerCase(),value:activeIdx,items,
       addAction:{value:'__add_asset__',label:'Add Image'}
      });
      window.RgInspectorUI.wireDropdown(ddBox,'#'+uid+'-b','#'+uid+'-m',val=>{
       if(val==='__add_asset__'){
        document.querySelector('#modal-top-template-customizer [data-rm-import-asset]')?.click();
        return;
       }
       applyIdx(val);
       renderDD();
      });
     };
     firstRow.before(wrap);
     wrap.append(ddBox);
     renderDD();
     applyIdx(activeIdx);
    }
   }
  }
  const motionPane=shell.querySelector('.rg-tab-pane[data-pane="motion"]');
  if(motionPane && window.RgInspectorUI?.universalMotionSection && !motionPane.querySelector('[data-rm-universal-motion]')){
   const umHost=document.createElement('div');
   umHost.dataset.rmUniversalMotion='true';
   umHost.dataset.rmSplitTpl=curTpl;
   umHost.className='rg-custom-layer-inspector';
   const umState=window.tplGetContextualData?.(curTpl)?.universalMotion||{};
   const umPrefix='rm-umot-'+curTpl.replace(/[^a-z0-9]/gi,'');
   umHost.innerHTML=window.RgInspectorUI.universalMotionSection({idPrefix:umPrefix,value:umState});
   window.RgInspectorUI.wireUniversalMotionSection(umHost,{
    idPrefix:umPrefix,
    value:umState,
    onChange:next=>{
     window.tplSetContextualData?.(curTpl,{universalMotion:next});
     window.renderCustomizerFrameAtTime?.(window.topCustomizerState?.currentTime||0);
    }
   });
   motionPane.append(umHost);
  }
  stackInspectorPanes(shell);
  if(shell.classList.contains('rm-inspector-stack')){
   const motion=shell.querySelector('[data-pane="motion"]')?.parentElement;
   const advanced=shell.querySelector('.rg-inline-advanced-card');
   if(motion && advanced){
    if(advanced.parentElement!==motion)motion.append(advanced);
    const drawer=advanced.querySelector('.rg-advanced-drawer');
    advanced.hidden=!drawer?.childElementCount;
    if(!advanced.hidden)motion.hidden=false;
    const title=advanced.querySelector('.rg-inline-advanced-title');
    if(title && title.textContent!=='Advanced motion')title.textContent='Advanced motion';
   }
   const content=shell.querySelector('[data-pane="content"]')?.parentElement;
   const template=getTemplate(shell);
   if(content?.matches('.rm-inspector-category') && !content.hidden && content.dataset.rmTemplate!==template){
    content.open=true;
    content.dataset.rmTemplate=template;
   }
  }
  styleInspectorFields(shell);
 }
 function syncContext(shell){
  const state=window.topCustomizerState,tid=getTemplate(shell);
  const rt=window.REGAARDER_CHAPTER_RUNTIME?.[tid];
  const time=Number(state?.currentTime)||0;
  const scenes=rt?.scenes||[];
  const scene=[...scenes].reverse().find(s=>time>=s.start)||scenes[0];
  const select=shell.querySelector('[data-ch-action="jump-scene"]');
  if(scene&&select&&document.activeElement!==select)select.value=String(scene.start);
  shell.querySelector(':scope > .rm-inspector-context')?.remove();
  const mediaSelect=shell.querySelector('[data-ch-action="select-layer"]');
  if(mediaSelect){
   for(const option of mediaSelect.options){const name=rt?.stageObjects?.find(o=>o.layerId===option.value)?.name||option.value.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());if(option.textContent!==name)option.textContent=name;}
   const image=rt?.media?.[mediaSelect.value];
   const src=image?.tagName==='IMG'?(image.currentSrc||image.src):'';
   let preview=mediaSelect.closest('.rg-section-body')?.querySelector('.rm-selected-media');
   if(!preview){preview=document.createElement('div');preview.className='rm-selected-media';preview.innerHTML='<img alt="Selected layer preview"><span></span>';mediaSelect.closest('.rg-ctrl-row')?.before(preview);}
   if(preview){const img=preview.querySelector('img');if(src&&img.getAttribute('src')!==src)img.src=src;img.hidden=!src;const label=mediaSelect.selectedOptions[0]?.textContent||'Selected layer';if(preview.lastElementChild.textContent!==label)preview.lastElementChild.textContent=label;}
  }
  const signature=tid+':'+(scene?.id||'');
  if(shell.dataset.rmSceneContext===signature)return;
  if(shell.contains(document.activeElement)&&document.activeElement.matches('[data-ch-copy],[data-ch-prop]'))return;
  shell.dataset.rmSceneContext=signature;
  // Explicit scene membership only; unclassified controls are never hidden.
  const membership={
   'regaarder-final-chapter':{label:['Final Chapter'],title:['Final Chapter'],distress:['Financial distress'],adidasHQ:['Final rivalry'],pumaHQ:['Final rivalry']},
   'regaarder-pele-pact-chapter':{chapterTitle:['chapter'],chapterLabel:['chapter'],paperTitle:['newspapers'],secondTitle:['newspapers']},
   'regaarder-minute17-chapter':{bridgeTitle:['bridge'],bridgeSubtitle:['bridge']}
  }[tid]||{};
  const rows=[...shell.querySelectorAll('[data-ch-copy],[data-ch-prop]')].map(field=>({field,row:field.closest('.rg-ctrl-row')})).filter(x=>x.row&&membership[x.field.dataset.chCopy||x.field.dataset.chProp]);
  if(!rows.length)return;
  const body=rows[0].row.closest('.rm-task-body')||rows[0].row.parentElement;
  let other=body.querySelector(':scope > .rm-other-scene-text');
  if(!other){other=document.createElement('details');other.className='rm-other-scene-text';const summary=document.createElement('summary');summary.textContent='Text in other scenes';other.appendChild(summary);body.appendChild(other);}
  for(const {field,row}of rows){const belongs=membership[field.dataset.chCopy||field.dataset.chProp].includes(scene?.id);if(belongs)body.insertBefore(row,other);else other.appendChild(row);}
  other.hidden=other.children.length===1;
 }
 let queued=false;
 function refresh(){queued=false;for(const shell of document.querySelectorAll('.rg-inspector-shell')){enhance(shell);syncContext(shell);}}
 function schedule(){if(!queued){queued=true;queueMicrotask(refresh);}}
 // Watch only structural changes. Range dragging and animation frames do not rebuild the inspector.
 const observer=new MutationObserver(records=>{
  if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.rg-inspector-shell,.rg-tab-pane,.rg-inspector-section,input')||n.querySelector('.rg-inspector-shell,.rg-tab-pane,.rg-inspector-section,input')))))schedule();
 });
 observer.observe(document.body,{childList:true,subtree:true});
 window.RegaarderInspector={refresh:schedule};
 document.addEventListener('click',()=>{queueMicrotask(schedule);},true);
 schedule();
})();

(() => {
  if (window.__rmCanvaTimelineInit) return;
  window.__rmCanvaTimelineInit = true;

  function initCanvaTimelineAndDrawer() {
    const tlBody = document.getElementById('timeline-body');
    const tlContainer = tlBody?.closest('.canva-timeline-container');
    const tlScroll = document.getElementById('timeline-scroll-col');
    const addAudioStrip = document.getElementById('canva-add-audio-strip');

    // 1. Default to Multi-Track stacked layers when entering editor
    const multiBtn = document.getElementById('btn-mode-multi');
    if (multiBtn && !multiBtn.dataset.rmAutoSwitched) {
      const observer = new MutationObserver(() => {
        if (document.body.classList.contains('rm-in-editor') && !multiBtn.dataset.rmAutoSwitched) {
          multiBtn.dataset.rmAutoSwitched = 'true';
          if (tlBody?.classList.contains('consolidated-storyline-mode')) {
            multiBtn.click();
          }
        }
      });
      observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    // 2. Left-anchored Play button in Timeline
    if (tlBody && !tlBody.querySelector('.rm-tl-play-col')) {
      const playCol = document.createElement('div');
      playCol.className = 'rm-tl-play-col';
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.id = 'rm-tl-play-btn';
      playBtn.title = 'Play / Pause (Space)';
      const playSvg = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      const pauseSvg = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
      playBtn.innerHTML = playSvg;
      playBtn.addEventListener('click', () => document.getElementById('btn-play')?.click());
      playCol.appendChild(playBtn);
      tlBody.prepend(playCol);

      const mainPlayText = document.getElementById('play-btn-text');
      if (mainPlayText) {
        new MutationObserver(() => {
          const playing = /pause/i.test(mainPlayText.textContent || '');
          playBtn.innerHTML = playing ? pauseSvg : playSvg;
        }).observe(mainPlayText, { childList: true, characterData: true, subtree: true });
      }
    }

    // 3. Resizable Stage <-> Timeline split handle
    if (tlContainer && !document.getElementById('rm-stage-timeline-resizer')) {
      const resizer = document.createElement('div');
      resizer.id = 'rm-stage-timeline-resizer';
      resizer.title = 'Drag to resize preview & timeline';
      tlContainer.parentElement?.insertBefore(resizer, tlContainer);

      const savedH = Number(localStorage.getItem('rm_timeline_height'));
      if (savedH >= 140 && savedH <= 440) {
        tlContainer.style.height = savedH + 'px';
        tlContainer.style.flex = '0 0 auto';
      }

      let startY = 0, startH = 0, dragging = false;
      resizer.addEventListener('pointerdown', (e) => {
        dragging = true;
        startY = e.clientY;
        startH = tlContainer.getBoundingClientRect().height;
        resizer.classList.add('is-dragging');
        document.body.style.userSelect = 'none';
        resizer.setPointerCapture?.(e.pointerId);
      });
      window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const nextH = Math.max(140, Math.min(440, Math.round(startH + (startY - e.clientY))));
        tlContainer.style.height = nextH + 'px';
        tlContainer.style.flex = '0 0 auto';
      });
      window.addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false;
        resizer.classList.remove('is-dragging');
        document.body.style.userSelect = '';
        localStorage.setItem('rm_timeline_height', String(Math.round(tlContainer.getBoundingClientRect().height)));
      });
    }

    // 4. Big + Quick-Add Button & Popover (Uploads, Stock videos, Stock photos, Blank)
    if (tlScroll && !document.getElementById('rm-tl-add-btn')) {
      const addWrap = document.createElement('div');
      addWrap.className = 'rm-tl-add-wrap';
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.id = 'rm-tl-add-btn';
      addBtn.title = 'Add media or blank page';
      addBtn.textContent = '+';
      addWrap.appendChild(addBtn);

      const pop = document.createElement('div');
      pop.id = 'rm-tl-add-popover';
      pop.innerHTML = `
        <button type="button" class="rm-tl-add-opt" data-add-act="uploads"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg><span>Uploads</span></button>
        <button type="button" class="rm-tl-add-opt" data-add-act="videos"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg><span>Stock videos</span></button>
        <button type="button" class="rm-tl-add-opt" data-add-act="images"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg><span>Stock photos</span></button>
        <button type="button" class="rm-tl-add-opt" data-add-act="audio"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg><span>Add audio</span></button>
        <button type="button" class="rm-tl-add-opt" data-add-act="blank"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/></svg><span>Blank</span></button>
      `;
      document.body.appendChild(pop);

      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const r = addBtn.getBoundingClientRect();
        pop.style.left = Math.min(window.innerWidth - 185, Math.max(12, r.left)) + 'px';
        pop.style.top = Math.max(12, r.top - 160) + 'px';
        pop.classList.toggle('is-open');
      });

      pop.querySelectorAll('.rm-tl-add-opt').forEach((opt) => {
        opt.addEventListener('click', () => {
          const act = opt.dataset.addAct;
          pop.classList.remove('is-open');
          if (act === 'uploads' || act === 'videos' || act === 'images' || act === 'audio') {
            document.getElementById('left-sidebar')?.classList.remove('rm-templates-mode');
            document.querySelector('.nav-rail .rail-btn[data-rail-tab="all"]')?.click();
            if (act === 'videos' || act === 'images' || act === 'audio') {
              setTimeout(() => {
                document.querySelector(`#left-sidebar .media-pill-btn[data-type="${act}"]`)?.click();
              }, 40);
            }
          } else if (act === 'blank') {
            if (Array.isArray(window.projectScenes)) {
              const last = window.projectScenes[window.projectScenes.length - 1];
              const start = last ? (last.start + last.duration) : 0;
              window.projectScenes.push({ id: 'scene-' + (window.projectScenes.length + 1), title: 'Scene ' + (window.projectScenes.length + 1), start, duration: 5 });
              window.refreshTimelineScenesUI?.();
              window.renderCanvas?.();
            }
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (!pop.contains(e.target) && e.target !== addBtn) pop.classList.remove('is-open');
      });

      const imgContent = document.getElementById('content-image');
      const syncAddButton = () => {
        if (!imgContent) return;
        if (addWrap.parentElement !== imgContent) imgContent.appendChild(addWrap);
        const clips = [...imgContent.querySelectorAll('.clip-block')];
        const maxRight = clips.reduce((m, c) => Math.max(m, (parseFloat(c.style.left) || c.offsetLeft || 0) + (parseFloat(c.style.width) || c.offsetWidth || 0)), 0);
        addWrap.style.left = (maxRight > 0 ? maxRight + 8 : 8) + 'px';
      };
      if (imgContent) {
        syncAddButton();
        new MutationObserver(syncAddButton).observe(imgContent, { childList: true });
      } else if (addAudioStrip) {
        addAudioStrip.before(addWrap);
      } else {
        tlScroll.appendChild(addWrap);
      }
      const txtContent = document.getElementById('content-text');
      const syncTextWidths = () => {
        if (!txtContent) return;
        const blocks = [...txtContent.querySelectorAll('.clip-block')].sort((a, b) => (parseFloat(a.style.left) || 0) - (parseFloat(b.style.left) || 0));
        blocks.forEach((b, i) => {
          const next = blocks[i + 1];
          if (next) {
            const avail = Math.max(40, (parseFloat(next.style.left) || 0) - (parseFloat(b.style.left) || 0) - 6);
            b.style.setProperty('min-width', '0', 'important');
            b.style.setProperty('max-width', avail + 'px', 'important');
          } else {
            b.style.removeProperty('min-width');
            b.style.removeProperty('max-width');
          }
        });
      };
      if (txtContent) {
        syncTextWidths();
        new MutationObserver(syncTextWidths).observe(txtContent, { childList: true });
      }
    }

    // 4b. Stage Preview Selection Border & Drag-Resize Handles on #previewCanvas
    const previewCanvas = document.getElementById('previewCanvas');
    const canvasWrap = previewCanvas?.closest('.canvas-wrapper');
    if (previewCanvas && canvasWrap && !document.getElementById('rm-preview-sel-box')) {
      const selBox = document.createElement('div');
      selBox.id = 'rm-preview-sel-box';
      selBox.className = 'rm-preview-sel-box';
      ['nw','ne','sw','se','e','w','s'].forEach((dir) => {
        const h = document.createElement('div');
        h.className = 'rm-preview-handle ' + (dir.length === 2 ? 'corner ' : '') + dir;
        h.dataset.dir = dir;
        selBox.appendChild(h);
      });
      canvasWrap.appendChild(selBox);

      const hudEl = document.getElementById('studio-main-player-hud');
      const syncSelBox = () => {
        const wRect = canvasWrap.getBoundingClientRect();
        const cRect = previewCanvas.getBoundingClientRect();
        if (!cRect.width || !cRect.height) return;
        selBox.style.left = Math.round(cRect.left - wRect.left) + 'px';
        selBox.style.top = Math.round(cRect.top - wRect.top) + 'px';
        selBox.style.width = Math.round(cRect.width) + 'px';
        selBox.style.height = Math.round(cRect.height) + 'px';
        if (hudEl) {
          hudEl.style.setProperty('left', Math.round(cRect.left - wRect.left) + 'px', 'important');
          hudEl.style.setProperty('bottom', Math.max(0, Math.round(wRect.bottom - cRect.bottom)) + 'px', 'important');
          hudEl.style.setProperty('width', Math.round(cRect.width) + 'px', 'important');
          hudEl.style.setProperty('max-width', Math.round(cRect.width) + 'px', 'important');
          hudEl.style.setProperty('transform', 'none', 'important');
        }
      };
      if (hudEl && window.ResizeObserver) {
        new ResizeObserver(syncSelBox).observe(previewCanvas);
        new ResizeObserver(syncSelBox).observe(canvasWrap);
      }
      document.addEventListener('fullscreenchange', () => setTimeout(syncSelBox, 50));
      syncSelBox();

      previewCanvas.addEventListener('click', (e) => {
        e.stopPropagation();
        syncSelBox();
        selBox.classList.add('is-visible');
      });
      document.addEventListener('click', (e) => {
        if (!canvasWrap.contains(e.target)) selBox.classList.remove('is-visible');
      });
      window.addEventListener('resize', () => {
        if (selBox.classList.contains('is-visible')) syncSelBox();
      });

      let dragDir = null, sx = 0, sy = 0, sw = 0, sh = 0;
      selBox.querySelectorAll('.rm-preview-handle').forEach((h) => {
        h.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          dragDir = h.dataset.dir;
          sx = e.clientX; sy = e.clientY;
          const r = previewCanvas.getBoundingClientRect();
          sw = r.width; sh = r.height;
          h.setPointerCapture?.(e.pointerId);
        });
      });
      window.addEventListener('pointermove', (e) => {
        if (!dragDir) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        let nextW = sw + (dragDir.includes('w') ? -dx : dx);
        if (dragDir === 's') nextW = sw * ((sh + dy) / Math.max(1, sh));
        nextW = Math.max(240, Math.min(canvasWrap.clientWidth - 24, Math.round(nextW)));
        previewCanvas.style.width = nextW + 'px';
        previewCanvas.style.height = 'auto';
        previewCanvas.style.maxWidth = 'none';
        previewCanvas.style.maxHeight = 'none';
        syncSelBox();
      });
      window.addEventListener('pointerup', () => { dragDir = null; });
    }

    // 5. In-Editor Templates Side Drawer (#left-sidebar.rm-templates-mode)
    const leftSidebar = document.getElementById('left-sidebar');
    if (leftSidebar && !document.getElementById('rm-editor-templates-drawer')) {
      const drawer = document.createElement('div');
      drawer.id = 'rm-editor-templates-drawer';
      drawer.innerHTML = `
        <div class="rm-tpl-drawer-head">
          <h4>Templates</h4>
          <button type="button" class="rm-tpl-drawer-close" aria-label="Close">&#x2715;</button>
        </div>
        <input type="text" id="rm-tpl-drawer-search" placeholder="Search templates...">
        <div class="rm-tpl-drawer-grid" id="rm-tpl-drawer-grid"></div>
      `;
      leftSidebar.prepend(drawer);

      const populateTemplates = (q = '') => {
        const grid = drawer.querySelector('#rm-tpl-drawer-grid');
        if (!grid) return;
        const needle = q.trim().toLowerCase();
        grid.innerHTML = '';
        const dataList = Array.isArray(window.EFFECT_TEMPLATES_DATA) && window.EFFECT_TEMPLATES_DATA.length
          ? window.EFFECT_TEMPLATES_DATA.map((t) => ({ id: t.id, title: t.title || t.name || 'Template', img: t.defaultImage || t.thumbnail || '' }))
          : [...document.querySelectorAll('#home-templates-grid .home-tpl-card')].map((src) => ({
              el: src,
              title: src.querySelector('.home-tpl-title, h4, h3')?.textContent?.trim() || 'Template',
              img: src.querySelector('img')?.getAttribute('src') || ''
            }));
        dataList.forEach((tpl) => {
          if (needle && !tpl.title.toLowerCase().includes(needle)) return;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'rm-tpl-mini-card';
          card.innerHTML = `
            <div class="rm-tpl-mini-thumb">
              ${tpl.img ? `<img src="${tpl.img}" alt="">` : ''}
              <span class="rm-tpl-mini-play">&#9654;</span>
            </div>
            <div class="rm-tpl-mini-title">${tpl.title}</div>
          `;
          card.addEventListener('click', () => {
            if (tpl.id && typeof window.loadTemplateIntoStudio === 'function') {
              window.loadTemplateIntoStudio(tpl.id);
            } else if (tpl.el) {
              const useBtn = tpl.el.querySelector('button, .btn-use-template');
              if (useBtn) useBtn.click();
              else tpl.el.click();
            }
          });
          grid.appendChild(card);
        });
      };

      drawer.querySelector('.rm-tpl-drawer-close')?.addEventListener('click', () => {
        leftSidebar.classList.remove('rm-templates-mode');
      });
      drawer.querySelector('#rm-tpl-drawer-search')?.addEventListener('input', (e) => {
        populateTemplates(e.target.value);
      });

      document.addEventListener('click', (e) => {
        const tplRailBtn = e.target.closest?.('.nav-rail .rail-btn[data-rail-tab="templates"]');
        if (tplRailBtn && document.body.classList.contains('rm-in-editor')) {
          e.preventDefault();
          e.stopImmediatePropagation();
          leftSidebar.classList.add('rm-templates-mode');
          leftSidebar.style.display = 'flex';
          leftSidebar.classList.remove('collapsed');
          populateTemplates(drawer.querySelector('#rm-tpl-drawer-search')?.value || '');
          document.querySelectorAll('.nav-rail .rail-btn').forEach((b) => b.classList.toggle('active', b === tplRailBtn));
          return;
        }
        const otherRailBtn = e.target.closest?.('.nav-rail .rail-btn:not([data-rail-tab="templates"])');
        if (otherRailBtn) {
          leftSidebar.classList.remove('rm-templates-mode');
        }
      }, true);
    }
  }

 if(!window.__rgTemplateImageClipboardV2){
  window.__rgTemplateImageClipboardV2=true;let copiedUrl='',selectedId='';
  const activeModal=()=>{const m=document.getElementById('modal-top-template-customizer');return m&&getComputedStyle(m).display!=='none'?m:null;};
  const typing=()=>{const a=document.activeElement;return !!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)));};
  const scene=()=>window.rgClipboardCurrentScene?.()||window.topCustomizerState;
  const layers=()=>{const target=scene();if(!target)return [];if(!Array.isArray(target.clipboardImages))target.clipboardImages=[];return target.clipboardImages;};
  const render=()=>{
   const stage=document.getElementById('tpl-modal-preview-stage'),container=document.getElementById('tpl-modal-preview-stage-container');if(!stage||!container)return;
   let host=container.querySelector(':scope > [data-rg-clipboard-overlay]');if(!host){host=document.createElement('div');host.dataset.rgClipboardOverlay='true';host.style.cssText='position:absolute;inset:0;overflow:hidden;border-radius:inherit;z-index:12;pointer-events:none;';container.appendChild(host);}
   const currentLayers=layers(),signature=currentLayers.map(layer=>layer.id).join('|');if(host.dataset.rgClipboardSignature===signature)return;host.dataset.rgClipboardSignature=signature;host.replaceChildren();for(const layer of currentLayers){
    const item=document.createElement('div');item.dataset.rgClipboardId=layer.id;item.dataset.objectKey='pasted-image';item.tabIndex=0;item.setAttribute('role','button');item.setAttribute('aria-label',layer.name||'Pasted image');item.style.cssText=`position:absolute;left:${50+(Number(layer.x)||0)*100}%;top:${50+(Number(layer.y)||0)*100}%;width:${(Number(layer.scale)||.5)*100}%;height:${(Number(layer.scale)||.5)*100}%;transform:translate(-50%,-50%);pointer-events:auto;cursor:move;`;
    const img=document.createElement('img');img.alt='';img.draggable=false;img.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;';item.appendChild(img);host.appendChild(item);
    const layout=()=>{const rect=container.getBoundingClientRect();if(!rect.width||!rect.height||!img.naturalWidth||!img.naturalHeight)return;const k=Math.min(rect.width/img.naturalWidth,rect.height/img.naturalHeight)*(Number(layer.scale)||.5);item.style.width=(img.naturalWidth*k/rect.width*100)+'%';item.style.height=(img.naturalHeight*k/rect.height*100)+'%';};img.onload=layout;item._rgClipboardLayout=layout;img.src=layer.url;
    item.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();event.stopPropagation();selectedId=layer.id;item.focus();const rect=container.getBoundingClientRect(),startX=event.clientX,startY=event.clientY,originalX=Number(layer.x)||0,originalY=Number(layer.y)||0;item.setPointerCapture?.(event.pointerId);window.RegaarderContextualToolbar?.showForObject?.({contextType:'template',objectKey:'pasted-image',label:layer.name||'Pasted image',variant:'media',anchorElement:item});
     const move=e=>{layer.x=originalX+(e.clientX-startX)/Math.max(1,rect.width);layer.y=originalY+(e.clientY-startY)/Math.max(1,rect.height);item.style.left=(50+layer.x*100)+'%';item.style.top=(50+layer.y*100)+'%';window.RegaarderContextualToolbar?.updatePosition?.();};const end=()=>{item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',end);item.removeEventListener('pointercancel',end);};item.addEventListener('pointermove',move);item.addEventListener('pointerup',end);item.addEventListener('pointercancel',end);
    });
   }
  };
  window.rgRefreshClipboardOverlay=render;
  const previewContainer=document.getElementById('tpl-modal-preview-stage-container');if(previewContainer&&typeof ResizeObserver!=='undefined')new ResizeObserver(()=>previewContainer.querySelectorAll('[data-rg-clipboard-id]').forEach(item=>item._rgClipboardLayout?.())).observe(previewContainer);
  const stage=document.getElementById('tpl-modal-preview-stage');if(stage)new MutationObserver(()=>{if(activeModal())render();}).observe(stage,{childList:true});
  const readFile=async file=>{if(file.size>1500000&&typeof createImageBitmap==='function'){try{const bitmap=await createImageBitmap(file),plate=document.createElement('canvas'),k=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));plate.width=Math.max(1,Math.round(bitmap.width*k));plate.height=Math.max(1,Math.round(bitmap.height*k));plate.getContext('2d').drawImage(bitmap,0,0,plate.width,plate.height);bitmap.close();return plate.toDataURL('image/webp',.9);}catch(error){console.warn('Image compression unavailable',error);}}return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error||Error('Could not read image'));reader.readAsDataURL(file);});};
  const add=async(files,internal)=>{const target=scene();if(!target)throw Error('No active scene');const urls=files.length?await Promise.all(files.map(readFile)):[internal.startsWith('blob:')?await readFile(await (await fetch(internal)).blob()):internal];if(!Array.isArray(target.clipboardImages))target.clipboardImages=[];for(let i=0;i<urls.length;i++){if(typeof urls[i]!=='string'||!urls[i])continue;target.clipboardImages.push({id:'paste-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),name:files[i]?.name||'Pasted image',url:urls[i],x:0,y:0,scale:.5});}render();};
  document.addEventListener('copy',event=>{if(typing()||!activeModal())return;const state=window.RegaarderContextualToolbar?.getState?.();const anchor=state?.anchorElement;const own=anchor?.dataset?.rgClipboardId===selectedId?layers().find(layer=>layer.id===selectedId):null;const img=anchor?.matches?.('img')?anchor:anchor?.querySelector?.('img');const src=own?.url||img?.currentSrc||img?.src;if(!src||!event.clipboardData)return;copiedUrl=src;event.clipboardData.setData('text/plain','regaarder-image:'+src);event.preventDefault();});
  document.addEventListener('paste',event=>{if(typing()||!activeModal())return;const direct=[...(event.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));const fromItems=[...(event.clipboardData?.items||[])].filter(item=>item.kind==='file'&&item.type.startsWith('image/')).map(item=>item.getAsFile()).filter(Boolean);const files=direct.length?direct:fromItems;const text=event.clipboardData?.getData('text/plain')||'';const internal=text.startsWith('regaarder-image:')?text.slice(16):'';if(!files.length&&!internal)return;event.preventDefault();add(files,internal||copiedUrl).catch(error=>{console.warn('Could not paste image',error);window.showTextTimingAlert?.('Could not paste this image. Try Import asset.','info');});});
  document.addEventListener('keydown',event=>{if(typing()||!activeModal()||!selectedId||!['Delete','Backspace'].includes(event.key))return;const selection=window.RegaarderContextualToolbar?.getState?.();if(selection?.anchorElement?.dataset?.rgClipboardId!==selectedId)return;const target=scene();if(!target||!Array.isArray(target.clipboardImages))return;const index=target.clipboardImages.findIndex(layer=>layer.id===selectedId);if(index<0)return;event.preventDefault();target.clipboardImages.splice(index,1);selectedId='';window.RegaarderContextualToolbar?.hide?.();render();});
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCanvaTimelineAndDrawer);
  else initCanvaTimelineAndDrawer();
})();

(() => {
  const key = 'regaarder_appearance_v1';
  const defaults = {font:'nunito', size:'default', accent:'#2E0A29', secondary:'#7a3e7c', finish:'solid', inspectorCustom:false, inspectorAccent:'', categoryHighlight:'pill', ambientPreset:'auto', ambientMotion:true};
  const fonts = {nunito:'Nunito', dm:'DM Sans', manrope:'Manrope', system:'System'};
  const sizes = {compact:-1, default:0, large:2};
  const route = path => window.rgUrl ? window.rgUrl(path) : path;
  const projectKey = 'magnates_projects_list';
  let appearance = {...defaults};
  try { Object.assign(appearance, JSON.parse(localStorage.getItem(key) || '{}')); } catch (_) {}
  if(!Object.hasOwn(fonts,appearance.font))appearance.font=defaults.font;
  if(!Object.hasOwn(sizes,appearance.size))appearance.size=defaults.size;
  if(!/^#[0-9a-f]{6}$/i.test(appearance.accent))appearance.accent=defaults.accent;

  if(!/^#[0-9a-f]{6}$/i.test(appearance.secondary))appearance.secondary=defaults.secondary;
  if(appearance.finish==='flat')appearance.finish='solid';
  if(!['glow','solid','tint','outline'].includes(appearance.finish))appearance.finish=defaults.finish;
  appearance.inspectorCustom=appearance.inspectorCustom===true;
  if(!/^#[0-9a-f]{6}$/i.test(appearance.inspectorAccent))appearance.inspectorAccent='';
  const categoryStyles=['pill','brush','swipe','underline'];
  // One-time migration from legacy default 'brush' to clean rounded 'pill' (users can still pick 'brush' manually later)
  if(!appearance.categoryPillDefaultV2){
    if(appearance.categoryHighlight==='brush') appearance.categoryHighlight='pill';
    appearance.categoryPillDefaultV2=true;
    try { localStorage.setItem(key, JSON.stringify(appearance)); } catch (_) {}
  }
  if(!categoryStyles.includes(appearance.categoryHighlight))appearance.categoryHighlight=defaults.categoryHighlight;
  const ambientPresets=[
    {id:'auto',label:'Live',title:'Live (adapts as clip plays)',swatch:'linear-gradient(135deg, #564468 0%, #241F2D 55%, #16151E 100%)'},
    {id:'nightsky',label:'Night Sky',title:'Night Sky (deep cerulean gradient)',swatch:'radial-gradient(circle at 22% 22%, #3D6E9E 0%, #162E4E 55%, #0A1626 100%)'},
    {id:'obsidian',label:'Obsidian',title:'Obsidian (neutral dark gradient)',swatch:'radial-gradient(circle at 22% 22%, #3C3E4A 0%, #17181E 58%, #08090D 100%)'},
    {id:'graphite',label:'Graphite',title:'Graphite (soft cool gray gradient)',swatch:'radial-gradient(circle at 22% 22%, #687082 0%, #2E323D 58%, #14161D 100%)'},
    {id:'espresso',label:'Espresso',title:'Espresso (warm taupe gradient)',swatch:'radial-gradient(circle at 22% 22%, #805C44 0%, #3E2D24 58%, #171210 100%)'},
    {id:'slate',label:'Slate',title:'Slate (muted midnight gradient)',swatch:'radial-gradient(circle at 22% 22%, #4A6086 0%, #222B3D 58%, #0E131D 100%)'},
    {id:'midnight',label:'Midnight',title:'Midnight (deep indigo-black studio canvas)',swatch:'radial-gradient(circle at 22% 22%, #342B4F 0%, #141323 56%, #05050D 100%)'},
    {id:'plumglow',label:'Plum Glow',title:'Plum Glow (moody violet-rose ambient glow)',swatch:'radial-gradient(circle at 22% 22%, #8C5873 0%, #3E274E 55%, #1A1124 100%)'},
    {id:'warmolive',label:'Warm Olive',title:'Warm Olive (muted bronze-charcoal glow)',swatch:'radial-gradient(circle at 22% 22%, #746C4E 0%, #333028 56%, #111013 100%)'}
  ];
  const ambientPresetIds=ambientPresets.map(p=>p.id);
  if(!ambientPresetIds.includes(appearance.ambientPreset))appearance.ambientPreset=defaults.ambientPreset;
  appearance.ambientMotion=appearance.ambientMotion!==false;
  let saved={...appearance};
  const undo=[];
  const redo=[];

  function contrastInk(hex){
    const values=hex.match(/[a-f0-9]{2}/ig).map(hex=>parseInt(hex,16)/255);
    const luminance=values.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    return luminance>.179?'#000':'#fff';
  }

  function paint(){
    const root=document.documentElement;
    const inspector=appearance.inspectorCustom && appearance.inspectorAccent || appearance.accent;
    root.dataset.rgAppearance=appearance.finish;
    root.dataset.rgCategoryHighlight=appearance.categoryHighlight;
    root.dataset.rgAmbient=appearance.ambientPreset;
    root.dataset.rgAmbientMotion=appearance.ambientMotion?'on':'off';
    if(typeof window.RegaarderApplyAmbientBackdrop==='function')window.RegaarderApplyAmbientBackdrop();
    else window.dispatchEvent(new CustomEvent('rg:ambient-change',{detail:{preset:appearance.ambientPreset,motion:appearance.ambientMotion}}));
    root.style.setProperty('--rg-inspector-accent',inspector);
    root.style.setProperty('--rg-inspector-ink',contrastInk(inspector));
    root.style.setProperty('--rg-secondary',appearance.secondary);
    root.style.setProperty('--rg-settings-font',appearance.font==='system'?'system-ui':JSON.stringify(fonts[appearance.font])+', system-ui');
    root.style.setProperty('--rg-settings-size',sizes[appearance.size]+'px');
    root.style.setProperty('--accent-primary',appearance.accent);
    root.style.setProperty('--accent-primary-hover','color-mix(in srgb, '+appearance.accent+' 85%, black)');
    root.style.setProperty('--accent-glow','color-mix(in srgb, '+appearance.accent+' 30%, transparent)');
    root.style.setProperty('--rg-accent-ink',contrastInk(appearance.accent));
  }
  paint();

  let modal;
  let focusReturn;
  let dataRevision=0;
  function activeId(){
    return typeof _currentProjectId==='undefined'
      ? localStorage.getItem('magnates_active_project_id') : _currentProjectId;
  }
  function localProjects(){
    const value=JSON.parse(localStorage.getItem(projectKey)||'[]');
    return Array.isArray(value)?value:[];
  }
  function open(trigger){
    if(!modal)build();
    focusReturn=trigger||document.activeElement;
    syncControls();
    modal.querySelector('[data-appearance-status]').textContent='';
    if(!modal.open)modal.showModal();
    show('appearance');
  }
  function show(tab){
    for(const button of modal.querySelectorAll('[data-settings-tab]')){
      const active=button.dataset.settingsTab===tab;
      button.setAttribute('aria-pressed',String(active));
    }
    for(const pane of modal.querySelectorAll('[data-settings-pane]'))pane.hidden=pane.dataset.settingsPane!==tab;
    if(tab==='data')renderData();
  }
  function syncControls(){
    modal.querySelector('[name=font]').value=appearance.font;
    modal.querySelector('[name=size]').value=appearance.size;
    modal.querySelector('[name=finish]').value=appearance.finish;
    for(const input of modal.querySelectorAll('[name=categoryHighlight]')){
      input.checked=input.value===appearance.categoryHighlight;
    }
    for(const input of modal.querySelectorAll('[name=ambientPreset]')){
      input.checked=input.value===appearance.ambientPreset;
    }
    const motionToggle=modal.querySelector('[name=ambientMotion]');
    if(motionToggle)motionToggle.checked=appearance.ambientMotion;
    modal.querySelector('[name=inspectorCustom]').checked=appearance.inspectorCustom;
    const colors=[
      ['accent','Primary accent',appearance.accent],
      ['secondary','Secondary accent',appearance.secondary]
    ];
    const inspectorPicker=modal.querySelector('[data-inspector-color]');
    inspectorPicker.hidden=!appearance.inspectorCustom;
    renderPickers(modal.querySelector('[data-settings-colors]'),colors);
    renderPickers(inspectorPicker,appearance.inspectorCustom
      ? [['inspectorAccent','Inspector accent',appearance.inspectorAccent||appearance.accent]]
      : []);
    syncActions();
  }
  function renderPickers(host,colors){
    if(window.tplBuildColorSwatchHtml && window.tplWireColorPickers){
      host.innerHTML=colors.map(([name,label,hex])=>window.tplBuildColorSwatchHtml(name,label,hex)).join('');
      window.tplWireColorPickers(host,(name,hex)=>update({...appearance,[name]:hex},false));
      return;
    }
    host.innerHTML=colors.map(([name,label,hex])=>`<label>${label} <input type="color" name="${name}" value="${hex}"></label>`).join('');
    for(const input of host.querySelectorAll('input')){
      input.oninput=()=>update({...appearance,[input.name]:input.value},false);
    }
  }

  function syncActions(){
    modal.querySelector('[data-undo]').disabled=!undo.length;
    modal.querySelector('[data-redo]').disabled=!redo.length;
  }
  let colorGesture=false;
  function update(next,refresh=true){
    if(!modal.open || Object.keys(defaults).every(name=>next[name]===appearance[name]))return;
    if(refresh || !colorGesture)undo.push(appearance);
    if(!refresh)colorGesture=true;
    redo.length=0;
    appearance=next;
    paint();
    if(refresh)syncControls();
    else syncActions();
    modal.querySelector('[data-appearance-status]').textContent='Unsaved changes';
  }

  function build(){
    modal=document.createElement('dialog');
    modal.className='rg-settings';
    modal.setAttribute('aria-labelledby','rg-settings-title');
    modal.innerHTML=`
      <header><h2 id="rg-settings-title">Settings</h2></header>
      <nav aria-label="Settings sections"><button type="button" data-settings-tab="appearance">Appearance</button><button type="button" data-settings-tab="data">Manage data</button></nav>
      <section data-settings-pane="appearance">
        <label>App font<select name="font"><option value="nunito">Nunito · Rounded</option><option value="dm">DM Sans</option><option value="manrope">Manrope</option><option value="system">System</option></select></label>
        <label>Interface text size<select name="size"><option value="compact">Compact</option><option value="default">Default</option><option value="large">Large</option></select></label>
        <div data-settings-colors></div>
        <label>Accent style<select name="finish"><option value="solid">Solid</option><option value="tint">Soft tint</option><option value="outline">Outline</option><option value="glow">Glow</option></select></label>
        <label class="rg-settings-toggle"><input name="inspectorCustom" type="checkbox"> Use a separate inspector accent</label>
        <div data-inspector-color hidden></div>
        <fieldset class="rg-category-options">
          <legend>Category highlight</legend>
          ${categoryStyles.map((style,index)=>`<label><input type="radio" name="categoryHighlight" value="${style}"><span class="rg-category-sample" data-highlight="${style}">${['Sharp brush','Soft swipe','Underline','Pill'][index]}</span></label>`).join('')}
        </fieldset>
        <fieldset class="rg-ambient-options">
          <legend>Ambient backdrop</legend>
          <p class="rg-ambient-hint">Live adapts dynamically with playback. Or choose a multi-tone gradient preset.</p>
          <div class="rg-ambient-grid">
            ${ambientPresets.map((p)=>`<label class="rg-ambient-chip" title="${p.title}"><input type="radio" name="ambientPreset" value="${p.id}"><span class="rg-ambient-swatch" style="background:${p.swatch}"></span><span class="rg-ambient-label">${p.label}</span></label>`).join('')}
          </div>
          <label class="rg-settings-toggle rg-ambient-motion-toggle"><input name="ambientMotion" type="checkbox"> Gentle gradient drift</label>
        </fieldset>
        <div class="rg-settings-actions">
          <button type="button" data-reset>Reset</button>
          <button type="button" data-undo>Undo</button>
          <button type="button" data-redo>Redo</button>
          <button type="button" class="rg-settings-primary" data-save>Save</button>
        </div>
        <p role="status" data-appearance-status></p>
      </section>
      <section data-settings-pane="data" hidden>
        <p>Select the items you want to delete. Open projects are protected from deletion while autosave is active.</p>
        <div data-data-list></div>
        <p role="status" data-data-status></p>
        <button type="button" class="rg-settings-danger" data-review disabled>Review deletion</button>
        <div data-confirm hidden>
          <h3>Delete these items?</h3><ul></ul>
          <p>Deletion cannot be undone. Only the listed copies will be removed.</p>
          <button type="button" data-cancel-delete>Cancel</button>
          <button type="button" class="rg-settings-danger" data-delete>Delete selected</button>
        </div>
        <p class="rg-settings-note">Shared uploads are not listed because the media library does not track ownership.</p>
      </section>`;
    document.body.append(modal);
    modal.addEventListener('close',()=>{dataRevision++;appearance={...saved};undo.length=0;redo.length=0;colorGesture=false;paint();focusReturn?.focus();});
    modal.addEventListener('click',event=>{if(event.target===modal)modal.close();});
    for(const button of modal.querySelectorAll('[data-settings-tab]'))button.onclick=()=>show(button.dataset.settingsTab);
    const status=modal.querySelector('[data-appearance-status]');
    const endGesture=()=>{colorGesture=false;};
    window.addEventListener('mouseup',endGesture);
    modal.addEventListener('change',endGesture);
    for(const input of modal.querySelectorAll('select[name]')){
      input.onchange=()=>update({...appearance,[input.name]:input.value});
    }
    modal.querySelector('[name=inspectorCustom]').onchange=event=>{
      update({...appearance,inspectorCustom:event.target.checked});
    };
    for(const input of modal.querySelectorAll('[name=categoryHighlight]')){
      input.onchange=()=>update({...appearance,categoryHighlight:input.value});
    }
    for(const input of modal.querySelectorAll('[name=ambientPreset]')){
      input.onchange=()=>update({...appearance,ambientPreset:input.value});
    }
    modal.querySelector('[name=ambientMotion]').onchange=event=>{
      update({...appearance,ambientMotion:event.target.checked});
    };
    function restore(from,to){
      if(!from.length)return;
      to.push(appearance);
      appearance=from.pop();
      paint();
      syncControls();
      status.textContent='Unsaved changes';
    }
    modal.querySelector('[data-undo]').onclick=()=>restore(undo,redo);
    modal.querySelector('[data-redo]').onclick=()=>restore(redo,undo);
    modal.querySelector('[data-reset]').onclick=()=>update({...defaults});
    modal.querySelector('[data-save]').onclick=()=>{
      try {
        localStorage.setItem(key,JSON.stringify(appearance));
        saved={...appearance};
        modal.close();
      } catch (_) {
        status.textContent='Browser storage is unavailable. Settings could not be saved.';
      }
    };
  }

  async function renderData(message=''){
    const revision=++dataRevision;
    const rows=modal.querySelector('[data-data-list]');
    const status=modal.querySelector('[data-data-status]');
    const review=modal.querySelector('[data-review]');
    const confirm=modal.querySelector('[data-confirm]');
    const deleteButton=confirm.querySelector('[data-delete]');
    const choices=[];
    rows.replaceChildren();
    status.textContent=message;
    review.disabled=true;
    confirm.hidden=true;
    deleteButton.disabled=false;
    function group(title){
      const section=document.createElement('fieldset');
      const legend=document.createElement('legend');
      legend.textContent=title;
      section.append(legend);rows.append(section);
      return section;
    }
    function note(section,value){
      const p=document.createElement('p');p.textContent=value;section.append(p);return p;
    }
    const selected=()=>choices.filter(item=>item.input.checked);
    function item(section,label,scope,remove,protectedItem=false){
      const row=document.createElement('label');
      const input=document.createElement('input');input.type='checkbox';input.disabled=protectedItem;
      const text=document.createElement('span');
      text.textContent=label+(protectedItem?' · Open project':'');
      input.onchange=()=>{review.disabled=!selected().length;confirm.hidden=true;};
      row.append(input,text);section.append(row);
      choices.push({input,label,scope,remove});
    }
    const local=group('On this device');
    try {
      const projects=localProjects();
      for(const project of projects){
        item(local,project.projectName||'Untitled project','On this device',()=>{
          if(activeId()===project.id)throw new Error('Project is open');
          localStorage.setItem(projectKey,JSON.stringify(localProjects().filter(p=>p.id!==project.id)));
          if(typeof renderProjectsPanel==='function')renderProjectsPanel();
        },activeId()===project.id);
      }
      if(localStorage.getItem(key))item(local,'Appearance preferences','On this device',()=>{
        localStorage.removeItem(key);saved={...defaults};appearance={...saved};undo.length=0;redo.length=0;paint();syncControls();
        modal.querySelector('[data-appearance-status]').textContent='';
      });
      if(localStorage.getItem('regaarder_export_history_v1')){
        item(local,'Export history','On this device',()=>localStorage.removeItem('regaarder_export_history_v1'));
      }
      if(!choices.length)note(local,'No saved items.');
    } catch (_) { note(local,'Browser storage is unavailable.'); }
    const cloud=group('In your account');
    const account=window.RegaarderEntitlements?.getUser?.();
    if(!account)note(cloud,'Sign in to see your cloud projects.');
    else {
      const loading=note(cloud,'Loading cloud projects…');
      try {
        const response=await fetch(route('/api/cloud/projects'),{credentials:'same-origin'});
        if(!response.ok)throw new Error('Cloud list unavailable');
        const payload=await response.json();
        if(revision!==dataRevision)return;
        const projects=Array.isArray(payload.projects)?payload.projects:[];
        loading.textContent=projects.length?'Select the cloud copies you want to remove.':'No cloud projects.';
        for(const project of projects){
          if(typeof project.projectId!=='string')continue;
          item(cloud,project.projectName||'Untitled project','Cloud account',async()=>{
            if(window.RegaarderEntitlements?.getUser?.()?.id!==account.id||activeId()===project.projectId){
              throw new Error('Account or open project changed');
            }
            const res=await fetch(route('/api/cloud/projects/'+encodeURIComponent(project.projectId)),{
              method:'DELETE',credentials:'same-origin'
            });
            if(!res.ok&&res.status!==404)throw new Error('Cloud deletion failed');
          },activeId()===project.projectId);
        }
      } catch (_) {
        if(revision===dataRevision)loading.textContent='Cloud projects could not be loaded.';
      }
    }
    if(revision!==dataRevision)return;
    review.onclick=()=>{
      const list=confirm.querySelector('ul');
      list.replaceChildren();
      for(const entry of selected()){
        const li=document.createElement('li');li.textContent=entry.label+' · '+entry.scope;list.append(li);
      }
      confirm.hidden=!list.children.length;
      if(!confirm.hidden)confirm.querySelector('[data-cancel-delete]').focus();
    };
    confirm.querySelector('[data-cancel-delete]').onclick=()=>{confirm.hidden=true;review.focus();};
    deleteButton.onclick=async()=>{
      if(deleteButton.disabled)return;
      const batch=selected();
      if(confirm.hidden||!batch.length)return;
      deleteButton.disabled=true;
      review.disabled=true;
      for(const entry of choices)entry.input.disabled=true;
      const failed=[];
      for(const entry of batch){
        try { await entry.remove(); }
        catch (_) { failed.push(entry.label+' ('+entry.scope+')'); }
      }
      if(revision===dataRevision&&modal.open){
        const count=batch.length-failed.length;
        renderData('Deleted '+count+' of '+batch.length+' selected items.'+
          (failed.length?' Could not delete '+failed.join(', ')+'.':''));
      }
    };
  }
  window.RegaarderSettings={open};
})();

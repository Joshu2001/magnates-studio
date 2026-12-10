(() => {
  const key = 'regaarder_appearance_v1';
  const defaults = {font:'nunito', size:'default', accent:'#8b5cf6'};
  const fonts = {nunito:'Nunito', dm:'DM Sans', manrope:'Manrope', system:'System'};
  const sizes = {compact:-1, default:0, large:2};
  const route = path => window.rgUrl ? window.rgUrl(path) : path;
  const projectKey = 'magnates_projects_list';
  let appearance = {...defaults};
  try { Object.assign(appearance, JSON.parse(localStorage.getItem(key) || '{}')); } catch (_) {}
  if(!Object.hasOwn(fonts,appearance.font))appearance.font=defaults.font;
  if(!Object.hasOwn(sizes,appearance.size))appearance.size=defaults.size;
  if(!/^#[0-9a-f]{6}$/i.test(appearance.accent))appearance.accent=defaults.accent;

  function paint(){
    const root=document.documentElement;
    const values=appearance.accent.match(/[a-f0-9]{2}/ig).map(hex=>parseInt(hex,16)/255);
    const luminance=values.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    root.dataset.rgAppearance='';
    root.style.setProperty('--rg-settings-font',appearance.font==='system'?'system-ui':JSON.stringify(fonts[appearance.font])+', system-ui');
    root.style.setProperty('--rg-settings-size',sizes[appearance.size]+'px');
    root.style.setProperty('--accent-primary',appearance.accent);
    root.style.setProperty('--accent-primary-hover','color-mix(in srgb, '+appearance.accent+' 85%, black)');
    root.style.setProperty('--accent-glow','color-mix(in srgb, '+appearance.accent+' 30%, transparent)');
    root.style.setProperty('--rg-accent-ink',luminance>.179?'#000':'#fff');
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
    modal.querySelector('[name=accent]').value=appearance.accent;
    modal.querySelector('[data-accent-value]').textContent=appearance.accent.toUpperCase();
  }
  function build(){
    modal=document.createElement('dialog');
    modal.className='rg-settings';
    modal.setAttribute('aria-labelledby','rg-settings-title');
    modal.innerHTML=`
      <header><h2 id="rg-settings-title">Settings</h2><button type="button" data-close aria-label="Close settings">×</button></header>
      <nav aria-label="Settings sections"><button type="button" data-settings-tab="appearance">Appearance</button><button type="button" data-settings-tab="data">Manage data</button></nav>
      <section data-settings-pane="appearance">
        <label>App font<select name="font"><option value="nunito">Nunito · Rounded</option><option value="dm">DM Sans</option><option value="manrope">Manrope</option><option value="system">System</option></select></label>
        <label>Interface text size<select name="size"><option value="compact">Compact</option><option value="default">Default</option><option value="large">Large</option></select></label>
        <label>Accent color<span class="rg-settings-swatch"><input name="accent" type="color"><output data-accent-value></output></span></label>
        <aside class="rg-settings-preview"><strong>Explore templates</strong><span class="rg-settings-primary">Selected category</span><p>Preview your font, size, and accent.</p></aside>
        <button type="button" data-reset>Reset to defaults</button>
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
    modal.querySelector('[data-close]').onclick=()=>modal.close();
    modal.addEventListener('close',()=>{dataRevision++;focusReturn?.focus();});
    modal.addEventListener('click',event=>{if(event.target===modal)modal.close();});
    for(const button of modal.querySelectorAll('[data-settings-tab]'))button.onclick=()=>show(button.dataset.settingsTab);
    const persist=()=>{
      paint();syncControls();
      const status=modal.querySelector('[data-appearance-status]');
      try { localStorage.setItem(key,JSON.stringify(appearance));status.textContent='Saved on this device.'; }
      catch (_) { status.textContent='Applied for this session. Browser storage is unavailable.'; }
    };
    for(const input of modal.querySelectorAll('[name]'))input.oninput=()=>{
      appearance[input.name]=input.value;
      persist();
    };
    modal.querySelector('[data-reset]').onclick=()=>{appearance={...defaults};persist();};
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
        localStorage.removeItem(key);appearance={...defaults};paint();syncControls();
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

/* Corporate Logo Wall — deterministic world-space camera and editable plaques.
 * Software 3D projection shares one Canvas renderer between preview and timeline.
 * Default marks are original illustrative wordmarks, not official trademarks.
 */
(function(){
'use strict';
const ID='corporate-logo-wall';
const names=['AETHON','ORBITAL','NORTHLINE','VANTAGE','ALDER','VERDANT','METRO','BCX','NOVA','REDWOOD','STATIQ','FORMA','FEDERAL','BOSON','ASTER','SUMMIT','GRAFF','MOTION','BABEL','AXIS','TERRA','TOGRA','ARENA','WINDWARD','FENNEC','MAINLINE','HD+','CHARA','ZETA','YALLO'];
const colors=['#192d40','#0879a7','#334155','#141414','#213c92','#176b54','#b71c2b','#006348','#c61b30','#e52b46','#161616','#6b548c','#222222','#bd2433','#d41248','#da1727','#171717','#374553','#e66b11','#169cb6','#c51726','#ed6c0a','#222222','#193e64','#b51f29','#cc202c','#181818','#555a65','#e8780d','#00a5a8'];
const defaults={type:ID,wallMode:'grid',rows:5,columns:6,curvature:35,glideSpeed:1,cameraDistance:4.5,glideDirection:'ltr',gap:0.19,thickness:0.07,wallColor:'#202124',panelColor:'#ffffff',floorColor:'#404147',lighting:0.8,stagger:0.045,vignette:0.18,depthOfField:0,panels:names.map((name,i)=>({name,color:colors[i],image:'',hidden:false}))};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,f,a,b)=>Number.isFinite(Number(v))?clamp(Number(v),a,b):f;
const config=d=>{const c=Object.assign({},defaults,d||{});c.rows=Math.round(num(c.rows,5,2,8));c.columns=Math.round(num(c.columns,6,3,16));c.curvature=num(c.curvature,35,0,85);c.glideSpeed=num(c.glideSpeed,1,.25,3);c.cameraDistance=num(c.cameraDistance,4.5,2.8,10);c.gap=num(c.gap,.19,.05,.65);c.thickness=num(c.thickness,.07,.01,.35);c.lighting=num(c.lighting,.8,0,1);c.stagger=num(c.stagger,.045,0,.15);c.vignette=num(c.vignette,.18,0,.8);c.depthOfField=num(c.depthOfField,0,0,1);c.panels=Array.isArray(c.panels)?c.panels:defaults.panels;return c};
const safeColor=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
const panel=(c,i)=>Object.assign({name:'COMPANY '+(i+1),color:'#304050',image:'',hidden:false},c.panels[i]||{});
const V=(x,y,z)=>({x,y,z}),sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,unit=a=>{const n=Math.hypot(a.x,a.y,a.z)||1;return V(a.x/n,a.y/n,a.z/n)};
const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const mix=(a,b,t)=>V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const ease=t=>t*t*(3-2*t);
function scene(d,t,w,h,duration=3){
 const c=config(d),pw=2.05,ph=1.48,dx=pw+c.gap,dy=ph+c.gap,span=(c.columns-1)*dx,ht=(c.rows-1)*dy+ph;
 const p=clamp(t/Math.max(.1,duration)*c.glideSpeed,0,1),glide=c.wallMode!=='grid',arc=c.wallMode==='curved'?c.curvature*Math.PI/180:0,r=arc>0.001?span/arc:1e7;
 function surface(x,y,z=0){const a=x/r;return V(r*Math.sin(a)-Math.sin(a)*z,y,r*(1-Math.cos(a))+Math.cos(a)*z)}
 const focal=h*.94,fit=Math.max(focal*(span+pw)/(w*.87),focal*ht/(h*.88));
 let eye,target;
 if(!glide){eye=V(0,0,fit*(.92+.08*ease(p)));target=V(0,0,0)}
 else {const rev=c.glideDirection==='rtl',u=rev?1-p:p, vertical=c.glideDirection==='up'||c.glideDirection==='down',back=c.glideDirection==='backward',forward=c.glideDirection==='forward';let x=vertical||back||forward?0:(u-.5)*span*.72, y=vertical?(c.glideDirection==='up'?p-.5:.5-p)*ht*.63:0;let dist=c.cameraDistance*(forward?1.45-.6*p:back?.85+.6*p:1);eye=surface(x,y,dist);target=surface(clamp(x+(vertical||back||forward?1.8:(rev?-1:1)*(2.7-1.6*p)),-span/2-1,span/2+1),y*.75,0);}
 const f=unit(sub(target,eye)),right=unit(cross(f,V(0,1,0))),up=cross(right,f);
 const project=v=>{const q=sub(v,eye),z=dot(q,f);return z>.12?{x:w/2+focal*dot(q,right)/z,y:h/2-focal*dot(q,up)/z,z}:null};
 const quads=[];
 function quad(x,y,width,height,z){return [surface(x-width/2,y+height/2,z),surface(x+width/2,y+height/2,z),surface(x+width/2,y-height/2,z),surface(x-width/2,y-height/2,z)]}
 function add(vertices,kind,extra={}) {
  if(kind==='wall'||kind==='floor'||kind==='ceiling'){
    // Clip environment polygons to the near plane instead of dropping an entire strip.
    const z=v=>dot(sub(v,eye),f), clipped=[];for(let i=0;i<vertices.length;i++){const a=vertices[i],b=vertices[(i+1)%vertices.length],az=z(a),bz=z(b),ai=az>=.15,bi=bz>=.15;if(ai)clipped.push(a);if(ai!==bi)clipped.push(mix(a,b,(.15-az)/(bz-az)))}vertices=clipped;
  }
  if(vertices.length<3)return;const pts=vertices.map(project);if(pts.some(v=>!v))return;quads.push(Object.assign({vertices,pts,kind,depth:pts.reduce((s,v)=>s+v.z,0)/pts.length},extra))
 }
 if(glide){for(let j=-1;j<=c.columns;j++){let x=(j-(c.columns-1)/2)*dx;add(quad(x,0,dx+.012,ht+1.4,-.09),'wall',{shade:.82+.13*Math.cos(j*.75)});let x1=x-dx/2,x2=x+dx/2,y=-ht/2-.7;add([surface(x1,y,-.09),surface(x2,y,-.09),surface(x2,y,11),surface(x1,y,11)],'floor',{shade:.8+.12*Math.cos(j*.7)});add([surface(x1,-y,-.09),surface(x2,-y,-.09),surface(x2,-y,11),surface(x1,-y,11)],'ceiling',{shade:.72+.12*Math.cos(j*.7)})}}
 for(let row=0;row<c.rows;row++)for(let col=0;col<c.columns;col++){const i=row*c.columns+col,b=panel(c,i);if(b.hidden)continue;let x=(col-(c.columns-1)/2)*dx,y=((c.rows-1)/2-row)*dy;
 const visibility=glide?1:ease(clamp((t+.20-(row*.12+col*c.stagger))/.45,0,1));if(visibility<=0)continue;
 const scale=glide?1:.85+.15*visibility;const backQ=quad(x,y,pw*scale,ph*scale,.015),frontQ=quad(x,y,pw*scale,ph*scale,.015+c.thickness);const sh=quad(x+.045,y-.045,pw*scale+.03,ph*scale+.03,.005);
 if(glide)add(sh,'shadow',{alpha:.3});
 for(let k=0;k<4;k++)add([backQ[k],backQ[(k+1)%4],frontQ[(k+1)%4],frontQ[k]],'edge',{alpha:visibility,shade:k===0?.84:.58});
 add(frontQ,'panel',{index:i,brand:b,alpha:visibility,shade:glide?.83+.17*c.lighting:1});
 }
 const env=q=>['wall','floor','ceiling'].includes(q.kind)?0:1;quads.sort((a,b)=>env(a)-env(b)||b.depth-a.depth);
 return {c,quads,project,eye,target};
}
const imageCache=new Map(),textures=new Map();
function imageFor(src){if(!src||typeof Image==='undefined')return null;if(!imageCache.has(src)){if(imageCache.size>160)imageCache.clear();const im=new Image();if(/^https?:/i.test(src))im.crossOrigin='anonymous';im.src=src;imageCache.set(src,im)}const im=imageCache.get(src);return im.complete&&im.naturalWidth?im:null}
function texture(b,c){const im=imageFor(b.image),key=JSON.stringify([b.name,b.color,b.image,!!im,c.panelColor]);if(textures.has(key))return textures.get(key);if(textures.size>200)textures.clear();const cv=document.createElement('canvas');cv.width=480;cv.height=346;const x=cv.getContext('2d');x.fillStyle=safeColor(c.panelColor,'#ffffff');x.fillRect(0,0,480,346);
 if(im){const k=Math.min(372/im.naturalWidth,250/im.naturalHeight);const a=im.naturalWidth*k,h=im.naturalHeight*k;x.drawImage(im,(480-a)/2,(346-h)/2,a,h)}
 else {const name=String(b.name||'COMPANY').slice(0,50);const col=safeColor(b.color,'#304050');x.fillStyle=col;const n=[...name].reduce((a,v)=>a+v.charCodeAt(0),0)%4;x.save();x.translate(240,130);x.beginPath();if(n===0){x.arc(0,0,44,0,Math.PI*2);x.fill();x.fillStyle=safeColor(c.panelColor,'#ffffff');x.beginPath();x.arc(12,-9,24,0,Math.PI*2);x.fill();}else if(n===1){x.moveTo(-53,34);x.lineTo(0,-50);x.lineTo(53,34);x.lineTo(21,34);x.lineTo(0,-2);x.lineTo(-21,34);x.closePath();x.fill()}else if(n===2){for(let j=0;j<3;j++)x.fillRect(-46+j*33,-38+j*11,24,75-j*11)}else{x.rotate(-.32);x.fillRect(-40,-40,80,80);x.fillStyle=safeColor(c.panelColor,'#ffffff');x.fillRect(-11,-40,22,80)}x.restore();
 x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';let fs=53;x.font='800 '+fs+'px Arial,sans-serif';while(x.measureText(name).width>405&&fs>16)x.font='800 '+(--fs)+'px Arial,sans-serif';x.fillText(name,240,235)}
 textures.set(key,cv);return cv}
function path(ctx,p){ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(let j=1;j<p.length;j++)ctx.lineTo(p[j].x,p[j].y);ctx.closePath()}
function triangle(ctx,img,s,d){const [a,b,c]=s,[p,q,r]=d,det=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(Math.abs(det)<1e-6)return;const A=((q.x-p.x)*(c.y-a.y)-(r.x-p.x)*(b.y-a.y))/det,B=((q.y-p.y)*(c.y-a.y)-(r.y-p.y)*(b.y-a.y))/det,C=((r.x-p.x)*(b.x-a.x)-(q.x-p.x)*(c.x-a.x))/det,D=((r.y-p.y)*(b.x-a.x)-(q.y-p.y)*(c.x-a.x))/det;ctx.save();path(ctx,d);ctx.clip();ctx.transform(A,B,C,D,p.x-A*a.x-C*a.y,p.y-B*a.x-D*a.y);ctx.drawImage(img,0,0);ctx.restore()}
function draw(ctx,w,h,data,t,duration=3){if(!ctx||!w||!h)return;const s=scene(data,t,w,h,duration),c=s.c;ctx.save();ctx.fillStyle=safeColor(c.wallColor,'#202124');ctx.fillRect(0,0,w,h);
 for(const q of s.quads){ctx.save();ctx.globalAlpha=q.alpha??1;path(ctx,q.pts);
 if(q.kind==='panel'){const tex=texture(q.brand,c),[a,b,d,e]=q.vertices;const steps=c.wallMode==='grid'?1:3;const proj=(u,v)=>s.project(mix(mix(a,b,u),mix(e,d,u),v));for(let row=0;row<steps;row++)for(let col=0;col<steps;col++){const u=col/steps,v=row/steps,U=(col+1)/steps,W=(row+1)/steps;const p=[proj(u,v),proj(U,v),proj(U,W),proj(u,W)];if(p.some(x=>!x))continue;const z=[{x:u*tex.width,y:v*tex.height},{x:U*tex.width,y:v*tex.height},{x:U*tex.width,y:W*tex.height},{x:u*tex.width,y:W*tex.height}];triangle(ctx,tex,[z[0],z[1],z[2]],[p[0],p[1],p[2]]);triangle(ctx,tex,[z[0],z[2],z[3]],[p[0],p[2],p[3]])}path(ctx,q.pts);ctx.fillStyle='rgba(0,0,0,'+(1-q.shade)+')';ctx.fill();if(c.depthOfField>0&&c.wallMode!=='grid'){ctx.fillStyle='rgba(32,34,38,'+clamp((q.depth-6)*.018*c.depthOfField,0,.26)+')';ctx.fill()}}
 else {ctx.fillStyle=q.kind==='shadow'?'#000000':q.kind==='edge'?'#a1a1a1':q.kind==='floor'?safeColor(c.floorColor,'#404147'):q.kind==='ceiling'?'#55575b':safeColor(c.wallColor,'#202124');ctx.fill();if(q.shade){ctx.fillStyle='rgba(0,0,0,'+(1-q.shade)+')';ctx.fill()}}
 ctx.restore()}
 if(c.vignette>0){const g=ctx.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,Math.hypot(w,h)*.51);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+c.vignette+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}ctx.restore();
}
function mount(host,data){if(!host)return;host.innerHTML='';const cv=document.createElement('canvas');cv.dataset.corporateWall='1';cv.setAttribute('aria-label','Editable corporate logo wall');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';host.appendChild(cv);step(host,0,data)}
function step(host,t,data,duration=3){if(!host)return;const cv=host.querySelector('canvas[data-corporate-wall]');if(!cv)return;const w=Math.max(1,Math.round(host.clientWidth||960)),h=Math.max(1,Math.round(host.clientHeight||540));const dpr=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}host._corporateWallTime=t;host._corporateWallDuration=duration;draw(cv.getContext('2d'),cv.width,cv.height,data,t,duration)}
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
function inspector(host,data){if(!host)return;const c=config(data);if(host.querySelector('[data-cw-inspector]'))return;host.innerHTML='<style>[data-cw-inspector]{display:grid;gap:9px;color:#dedce8;font:12px Inter,Arial,sans-serif}[data-cw-inspector] details{border:1px solid #34313e;border-radius:9px;padding:10px;background:#181821}[data-cw-inspector] summary{cursor:pointer;font-weight:650}[data-cw-inspector] label{display:grid;gap:5px;margin-top:9px}[data-cw-inspector] input:not([type=range]),[data-cw-inspector] select,[data-cw-inspector] button{box-sizing:border-box;width:100%;background:#101018;color:#eee;border:1px solid #383442;border-radius:6px;padding:7px}[data-cw-inspector] input[type=range]{width:100%;accent-color:#9759ec}[data-cw-inspector] button{cursor:pointer;margin-top:6px}</style><section data-cw-inspector></section>';const root=host.querySelector('[data-cw-inspector]');
 const range=(key,label,min,max,step)=>'<label>'+label+' <output data-out="'+key+'">'+c[key]+'</output><input type="range" data-cw="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+c[key]+'"></label>';
 const sel=(key,label,opts)=>'<label>'+label+'<select data-cw="'+key+'">'+opts.map(([v,l])=>'<option value="'+v+'" '+(c[key]===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
 const color=(key,label)=>'<label>'+label+'<input type="color" data-cw="'+key+'" value="'+safeColor(c[key],defaults[key])+'"></label>';
 root.innerHTML='<details open><summary>Content · Wall layout</summary>'+sel('wallMode','Preset',[['grid','Corporate grid'],['flat','3D flat glide'],['curved','3D curved glide']])+range('rows','Rows',2,8,1)+range('columns','Columns',3,16,1)+range('curvature','Curvature (degrees)',0,85,1)+'<label>Logo panel<select data-cw-slot></select></label><div data-cw-edit></div></details><details><summary>Motion · Camera</summary>'+sel('glideDirection','Direction',[['ltr','Left to right'],['rtl','Right to left'],['up','Bottom to top'],['down','Top to bottom'],['forward','Forward'],['backward','Backward']])+range('glideSpeed','Speed',.25,3,.25)+range('cameraDistance','Camera distance',2.8,10,.1)+range('stagger','Grid stagger',0,.15,.005)+'</details><details><summary>Look · Materials</summary>'+color('wallColor','Wall color')+color('panelColor','Panel color')+color('floorColor','Floor color')+range('gap','Panel spacing',.05,.65,.01)+range('thickness','Panel thickness',.01,.35,.01)+range('lighting','Lighting',0,1,.05)+'</details><details><summary>Effects · Finishing</summary>'+range('vignette','Vignette',0,.8,.05)+'</details><details><summary>Advanced Controls</summary>'+range('depthOfField','Distance haze',0,1,.05)+'</details>';
 let selected=0;const slot=root.querySelector('[data-cw-slot]'),edit=root.querySelector('[data-cw-edit]');function current(){return config(window.tplGetContextualData?.(ID)||c)}function update(p){window.tplSetContextualData?.(ID,p)}function fillSlots(){const v=current();selected=clamp(selected,0,v.rows*v.columns-1);slot.innerHTML=Array.from({length:v.rows*v.columns},(_,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(panel(v,i).name)+(panel(v,i).hidden?' (hidden)':'')+'</option>').join('');slot.value=selected}
 function editSlot(){const b=panel(current(),selected);edit.innerHTML='<label>Company name<input data-cw-name value="'+esc(b.name)+'"></label><label>Mark color<input type="color" data-cw-color value="'+safeColor(b.color,'#304050')+'"></label><label>Replace artwork (PNG, JPEG, WebP, SVG)<input data-cw-file type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label><button type="button" data-cw-clear>Restore illustrative mark</button><button type="button" data-cw-hide>'+(b.hidden?'Show panel':'Hide panel')+'</button><button type="button" data-cw-prev>Move earlier</button><button type="button" data-cw-next>Move later</button>';
 function patch(p){const v=current(),a=Array.from({length:Math.max(v.panels.length,selected+1)},(_,i)=>panel(v,i));a[selected]=Object.assign({},a[selected],p);update({panels:a});fillSlots()}
 edit.querySelector('[data-cw-name]').onchange=e=>patch({name:e.target.value});edit.querySelector('[data-cw-color]').oninput=e=>patch({color:e.target.value});edit.querySelector('[data-cw-clear]').onclick=()=>{patch({image:''});editSlot()};edit.querySelector('[data-cw-hide]').onclick=()=>{patch({hidden:!panel(current(),selected).hidden});editSlot()};
 function move(delta){const v=current(),j=selected+delta;if(j<0||j>=v.rows*v.columns)return;const a=Array.from({length:Math.max(v.panels.length,v.rows*v.columns)},(_,i)=>panel(v,i));[a[j],a[selected]]=[a[selected],a[j]];selected=j;update({panels:a});fillSlots();editSlot()}edit.querySelector('[data-cw-prev]').onclick=()=>move(-1);edit.querySelector('[data-cw-next]').onclick=()=>move(1);
 edit.querySelector('[data-cw-file]').onchange=e=>{const file=e.target.files[0],idx=selected;if(!file)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas'),s=Math.min(1,512/Math.max(im.naturalWidth,im.naturalHeight));cv.width=Math.max(1,Math.round(im.naturalWidth*s));cv.height=Math.max(1,Math.round(im.naturalHeight*s));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const v=current(),a=Array.from({length:Math.max(v.panels.length,idx+1)},(_,i)=>panel(v,i));a[idx]=Object.assign({},a[idx],{image:cv.toDataURL('image/png')});update({panels:a});fillSlots()};im.src=rd.result};rd.readAsDataURL(file)};
 }
 slot.onchange=()=>{selected=Number(slot.value);editSlot()};fillSlots();editSlot();
 root.querySelectorAll('[data-cw]').forEach(el=>{el.oninput=()=>{const k=el.dataset.cw,val=el.type==='range'?Number(el.value):el.value;const out=el.parentElement.querySelector('[data-out="'+k+'"]');if(out)out.textContent=val;update({[k]:val});if(k==='rows'||k==='columns'){fillSlots();editSlot()}}});
}
function inspectorPanes(panes,advanced){
 const host=document.createElement('div');inspector(host,window.tplGetContextualData?.(ID));
 const root=host.querySelector('[data-cw-inspector]'),style=host.querySelector('style');if(!root)return;
 panes.content.appendChild(style);const sections=Array.from(root.children);const targets=[panes.content,panes.motion,panes.look,panes.effects,advanced||panes.effects];
 sections.forEach((section,i)=>{const wrap=document.createElement('div');wrap.setAttribute('data-cw-inspector','');section.open=i===0;wrap.appendChild(section);targets[i].appendChild(wrap)});
}
window.CORPORATE_WALL_DEFAULTS=defaults;window.CorporateLogoWall={config,scene,draw,mount,step,inspector,inspectorPanes};
})();
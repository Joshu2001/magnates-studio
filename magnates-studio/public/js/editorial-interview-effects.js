/* Editable cinematic interview and tension flash renderers. */
(() => {
  'use strict';
  const base = '/assets/editorial-motion/';
  const ending = [
    ['exit', 'Ending transition', ['Off', 'Slide left', 'Slide right', 'Reveal below', 'Wipe']],
    ['exitLength', 'Ending duration (scene fraction)', .1, .45, .01, .26],
    ['exitImage', 'Replace ending shot', 'image', null, null, '']
  ];
  const fields = {
    'interview-cutin': [
      ['preset', 'Interview preset', ['Depth interview', 'Window panel', 'Classic study']],
      ['framing', 'Opening framing', ['Wide shot', 'Closer opening', 'Foreground cutout']],
      ['openingZoom', 'Opening zoom', 1, 1.5, .01, 1.16],
      ['guestCutout', 'Replace foreground cutout', 'image', null, null, ''],
      ['cutoutScale', 'Foreground scale', .55, 1.8, .01, 1],
      ['cutoutX', 'Foreground horizontal position', -35, 35, 1, 0],
      ['cutoutY', 'Foreground vertical position', -35, 35, 1, 0],
      ['pan', 'Pan toward guest', -35, 35, 1, 0],
      ['approach', 'Push-in duration (scene fraction)', .1, .65, .01, .42],
      ['interviewBg', 'Wide interview image', 'image', null, null, ''],
      ['closeImage', 'Guest close-up / cutout', 'image', null, null, ''],
      ['subjectName', 'Speaker name', 'string', null, null, 'JOHN DOE'],
      ['subjectTitle', 'Role / subtitle', 'string', null, null, 'FORMER CEO, COMPANY INC.'],
      ['metaTag', 'Section label', 'string', null, null, 'INTERVIEW / EXPERT ANALYSIS'],
      ['nameColor', 'Name color', '#ffffff'],
      ['subtitleColor', 'Subtitle color', '#aeb8c8'],
      ['accentColor', 'Accent color', '#ef4444'],
      ['showLowerThird', 'Show lower third', ['On', 'Off']],
      ['cutAt', 'Punch-in timing', 0.1, 0.9, 0.01, 0.56],
      ['blendLength', 'Close-up blend (scene fraction)', .04, .4, .01, .20],
      ['zoom', 'Punch-in scale', 1, 2.4, 0.02, 1.38],
      ['motion', 'Camera drift', 0, 1, 0.01, 0.48],
      ['dust', 'Dust opacity', 0, 1, 0.01, 0],
      ['dustSpeed', 'Dust speed', 0, 3, .05, .65],
      ['dustCount', 'Dust density', 0, 120, 1, 42],
      ['dustSize', 'Dust size', .2, 3, .05, 1],
      [ending[0][0], ending[0][1], ending[0][2], null, null, 'Slide left'],
      ...ending.slice(1)
    ],
    'tension-text': [
      ['preset', 'Tension preset', ['Celebration to testimony', 'Classic study']],
      ['darkness', 'Testimony darkness', 0, 1, .01, .64],
      ['darkRadius', 'Spotlight radius', .15, .8, .01, .42],
      ['dotInterval', 'Final dot interval', .04, .25, .01, .12],
      ['finalPunch', 'Final word punch', 0, .65, .01, .2],
      ['testimonyPunch', 'Testimony camera punch', 0, .8, .01, .24],
      ['testimonyFocusX', 'Testimony focus X', 15, 85, 1, 47],
      ['testimonyFocusY', 'Testimony focus Y', 15, 85, 1, 40],
      ['wordStart', 'Word sequence start', 0, .6, .01, .08],
      ['heHold', 'First word hold', .1, 2, .05, .95],
      ['lostHold', 'Second word hold', .1, 2, .05, .48],
      ['lastHold', 'Final word hold', .1, 2, .05, .75],
      ['wordSpeed', 'Word sequence speed', .4, 2.5, .05, 1],
      ['lastColor', 'Final word highlight', '#ffd541'],
      ['hits', 'Flash words (separate with |)', 'string', null, null, 'HE | LOST | EVERYTHING'],
      ['beforeImage', 'Before scene', 'image', null, null, base + 'celebration.webp'],
      ['interviewImage', 'Interview scene', 'image', null, null, ''],
      ['cue', 'Top cue', 'string', null, null, 'KEY TESTIMONY'],
      ['text', 'Center text', 'string', null, null, 'LOST...'],
      ['textColor', 'Text color', '#f8fafc'],
      ['accentColor', 'Cue color', '#fbbf24'],
      ['fontFamily', 'Typeface', ['Space Grotesk', 'Inter', 'Georgia', 'JetBrains Mono']],
      ['motion', 'Text motion', ['Soft focus', 'Quick punch', 'Tracking reveal', 'Flicker cut']],
      ['intensity', 'Flash intensity', 0, 1, 0.01, 0.68],
      ['pace', 'Scene pace (seconds)', 0.45, 2.5, 0.05, 0.82],
      ['zoom', 'Camera push', 1, 1.2, 0.01, 1.055],
      ['cuePosition', 'Cue height', 4, 24, 1, 8],
      [ending[0][0], ending[0][1], ending[0][2], null, null, 'Reveal below'],
      ...ending.slice(1)
    ]
  };
  const cache = new Map();
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));
  const smooth = n => { n=clamp(n); return n*n*(3-2*n); };
  function img(src) {
    if (!src) return null;
    if (!cache.has(src)) { const i = new Image(); i.src = src; cache.set(src, i); }
    const i=cache.get(src); return i.complete && i.naturalWidth ? i : null;
  }
  function paint(ctx, src, w, h, {scale=1, x=0,y=0,alpha=1,filter='none',contain=false}={}) {
    const i=img(src); if(!i)return false;
    const fit = contain ? Math.min : Math.max;
    const s=fit(w/i.naturalWidth,h/i.naturalHeight)*scale;
    ctx.save();ctx.globalAlpha=alpha;ctx.filter=filter;ctx.drawImage(i,(w-i.naturalWidth*s)/2+x,(h-i.naturalHeight*s)/2+y,i.naturalWidth*s,i.naturalHeight*s);ctx.restore();return true;
  }
  function shade(ctx,w,h,amount=.6){const g=ctx.createLinearGradient(0,h*.42,0,h);g.addColorStop(0,'rgba(3,6,12,0)');g.addColorStop(1,`rgba(3,6,12,${amount})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
  function lowerThird(ctx,w,h,c){
    if(c.showLowerThird==='Off')return;
    const x=w*.065,y=h*.748,bw=w*.87,bh=h*.14,accent=c.accentColor||'#ef4444';ctx.save();
    ctx.fillStyle='rgba(8,12,20,.8)';ctx.strokeStyle='rgba(255,255,255,.24)';ctx.lineWidth=Math.max(1,w/960);ctx.beginPath();ctx.roundRect(x,y,bw,bh,8);ctx.fill();ctx.stroke();
    const g=ctx.createLinearGradient(x,y,x,y+bh);g.addColorStop(0,accent);g.addColorStop(1,'#f59e0b');ctx.fillStyle=g;ctx.fillRect(x+bw*.025,y+bh*.16,Math.max(3,w*.006),bh*.68);
    ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle=c.nameColor||'#fff';ctx.font=`800 ${h*.041}px Arial,sans-serif`;ctx.fillText(String(c.subjectName||'JOHN DOE').slice(0,36),x+bw*.055,y+bh*.48);
    ctx.fillStyle=c.subtitleColor||'#aeb8c8';ctx.font=`600 ${h*.023}px Arial,sans-serif`;ctx.fillText(String(c.subjectTitle||'FORMER CEO, COMPANY INC.').slice(0,56),x+bw*.055,y+bh*.78);
    ctx.fillStyle='#e5eaf2';ctx.font=`700 ${h*.018}px Arial,sans-serif`;ctx.fillText(String(c.metaTag||'INTERVIEW / EXPERT ANALYSIS').toUpperCase().slice(0,64),x,y-h*.018);ctx.restore();
  }
  function flashWord(config, time, duration) {
    const raw = config.hits === 'HE HAD | EVERYTHING' ? 'HE | LOST | EVERYTHING' : config.hits;
    const words = String(raw || 'HE | LOST | EVERYTHING').split('|').map(word => word.trim()).filter(Boolean);
    const elapsed = (time - duration * config.wordStart) * config.wordSpeed;
    if (elapsed < 0) return {text: '', opacity: 0};
    let remaining = elapsed;
    for (let i = 0; i < words.length; i++) {
      const last = i === words.length - 1;
      const hold = last ? config.lastHold : i === 0 ? config.heHold : config.lostHold;
      if (remaining <= hold) {
        const dots = last ? '.'.repeat(Math.min(3, Math.floor(remaining / Math.min(config.dotInterval ?? .12, hold / 3.5)))) : '';
        return {text: words[i].toUpperCase().replace(last ? /\.{1,3}$/ : /$^/, '') + dots, last, age: remaining, opacity: smooth(remaining / (last ? .025 : i === 0 ? .42 : .09))};
      }
      remaining -= hold;
    }
    return {text: '', opacity: 0};
  }
  function draw(ctx,w,h,tpl,c={},time=0,duration=2){
    const id=tpl?.id;if(!fields[id])return false;const t=clamp(time/Math.max(.01,duration));
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.fillStyle='#080b10';ctx.fillRect(0,0,w,h);
    const length = c.exitLength ?? .26;
    const exit = c.exit && c.exit !== 'Off' ? smooth((t - 1 + length) / length) : 0;
    if (exit > 0) paint(ctx, c.exitImage || (id === 'interview-cutin' ? '/paper_tear_revealed_city.jpg' : base + 'rain-street.webp'), w, h);
    ctx.save();
    if (c.exit === 'Slide left') ctx.translate(-w * exit, 0);
    if (c.exit === 'Slide right') ctx.translate(w * exit, 0);
    if (c.exit === 'Reveal below') ctx.translate(0, -h * exit);
    if (c.exit === 'Wipe' && exit > 0) {
      ctx.beginPath(); ctx.rect(0, 0, w * (1 - exit), h); ctx.clip();
    }
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    if(id==='interview-cutin'){
      const cut = c.cutAt ?? .56;
      const approach = c.approach ?? .42;
      const push = c.zoom ?? 1.38;
      const progress = smooth((t - cut + approach) / approach);
      const blendLength = c.blendLength ?? .2;
      const hit = smooth((t - cut + blendLength * .25) / blendLength);
      const drift = c.motion ?? .48;
      const classic = c.preset === 'Classic study';
      const wide = c.interviewBg || (classic ? '/interview_cutin_cinematic.jpg'
        : base + (c.preset === 'Window panel' ? 'interview-wide.webp' : 'interview-depth.webp'));
      const close = c.closeImage || (classic ? wide : base +
        (c.preset === 'Window panel' ? 'interview-close.webp' : 'interview-depth-close.webp'));
      const cutout = c.framing === 'Foreground cutout';
      const openingZoom = c.framing === 'Closer opening' ? c.openingZoom ?? 1.16 : 1;
      const scale = 1.035 + openingZoom - 1 + progress * (push - 1) * (cutout ? .4 : 1);
      const x = w * progress * (c.pan ?? 0) / 100 + Math.sin(time * .5) * w * .008 * drift;
      paint(ctx, wide, w, h, {scale, x: Math.max(-w * (scale - 1) / 2, Math.min(w * (scale - 1) / 2, x)), filter:'brightness(.88)'});
      if (cutout) {
        ctx.fillStyle = 'rgba(4,8,15,.65)'; ctx.fillRect(0, 0, w, h);
        paint(ctx, c.guestCutout || base + 'interview-depth-cutout.webp', w, h, {
          contain: true,
          scale: (c.cutoutScale ?? 1) * (.92 + progress * (push - 1) * .5),
          x: w * (c.cutoutX ?? 0) / 100 + x, y: h * (c.cutoutY ?? 0) / 100
        });
      }
      if (!cutout && hit > 0 && close !== wide) paint(ctx, close, w, h, {scale: 1.03 + .12 * hit * (push - 1), alpha: hit, filter:'brightness(.88)'});
      shade(ctx, w, h, .68);
      const dust = Number(c.dust ?? 0);
      if (dust > 0) {
        ctx.save();
        ctx.fillStyle = '#f8dfb0';
        for (let j = 0; j < (c.dustCount ?? 42); j++) {
          const x = (j * 137.51 + Math.sin(time * .32 + j) * 13 + w) % w;
          const y = ((j * 79.3 - time * (7 + j % 9) * (c.dustSpeed ?? .65)) % h + h) % h;
          ctx.globalAlpha = dust * (.08 + (j % 5) * .018);
          ctx.beginPath();
          ctx.arc(x, y, Math.max(.4, w * .001 * (j % 3 + 1) * (c.dustSize ?? 1)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      lowerThird(ctx, w, h, c);
    }else{
      const pace = Math.max(.25, Number(c.pace ?? .82));
      const classic = c.preset === 'Classic study';
      const phase = classic ? 1 + time / pace : time / pace;
      const blend = smooth((phase - .78) / .2);
      const first = c.beforeImage || base + 'celebration.webp';
      const second = c.interviewImage || (classic ? '/interview_cutin_cinematic.jpg' : base + 'interview-close.webp');
      paint(ctx, first, w, h, {scale: 1.025 + blend * ((c.zoom ?? 1.055) - 1), filter: 'brightness(.72)'});
      const punchAt = c.wordStart + (c.heHold + c.lostHold) / (duration * c.wordSpeed);
      const approach = smooth((t - .1) / Math.max(.15, punchAt - .1));
      const punch = smooth((t - punchAt) / .13);
      const zoom = 1.015 + approach * ((c.zoom ?? 1.055) - 1) * 2 + punch * (c.testimonyPunch ?? .24);
      paint(ctx, second, w, h, {
        scale: zoom, alpha: blend,
        x: w * (.5 - (c.testimonyFocusX ?? 47) / 100) * (zoom - 1),
        y: h * (.5 - (c.testimonyFocusY ?? 40) / 100) * (zoom - 1)
      });
      const spotlight = ctx.createRadialGradient(w * .5, h * .4, h * .08, w * .5, h * .4, Math.max(h * .15, w * (c.darkRadius ?? .42)));
      spotlight.addColorStop(0, 'transparent');
      spotlight.addColorStop(1, `rgba(0,0,0,${blend * (c.darkness ?? .64)})`);
      ctx.fillStyle = spotlight; ctx.fillRect(0, 0, w, h);
      const impact=phase>.8&&phase<1.18?Math.sin((phase-.8)/.38*Math.PI)*Number(c.intensity??.68):0;if(impact){ctx.fillStyle=`rgba(255,240,218,${impact*.15})`;ctx.fillRect(0,0,w,h)}
      const reveal=smooth((phase-.14)/.22),motion=c.motion||'Soft focus',word=flashWord(c, time, duration),text=word.text,font=String(c.fontFamily||'Space Grotesk');
      ctx.save();ctx.globalAlpha=motion==='Flicker cut'&&impact>.4?.52 * word.opacity:word.opacity;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`900 ${h*.084*(1+impact*.1+(word.last ? (c.finalPunch ?? .2)*Math.exp(-word.age*9) : 0))}px "${font}",Arial,sans-serif`;ctx.fillStyle=word.last ? c.lastColor : c.textColor||'#f8fafc';ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=h*.025;ctx.shadowOffsetY=h*.008;
      if(motion==='Tracking reveal')ctx.letterSpacing=`${(1-reveal)*w*.045}px`;ctx.fillText(text,w*.5,h*.51+(motion==='Quick punch'?(1-reveal)*h*.03:0),w*.84);ctx.restore();
      ctx.save();ctx.globalAlpha=.75;ctx.textAlign='center';ctx.textBaseline='top';ctx.font=`700 ${h*.018}px "JetBrains Mono",monospace`;ctx.fillStyle=c.accentColor||'#fbbf24';ctx.letterSpacing=`${w*.002}px`;ctx.fillText(String(c.cue||'KEY TESTIMONY').toUpperCase(),w*.5,h*Number(c.cuePosition??8)/100,w*.7);ctx.restore();
    }
    ctx.restore(); ctx.restore();return true;
  }
  window.EditorialInterview={fields,draw,supports:id=>Object.hasOwn(fields,id)};
})();

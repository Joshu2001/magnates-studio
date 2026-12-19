/* Shared timeline/preview sound-cue calculations. Browser-independent. */
(function(root, factory) {
  const api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  if(root) root.RgSoundCues=api;
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const num=(value,fallback)=>value!=null&&Number.isFinite(Number(value))?Number(value):fallback;
  function resolveCues({templateId='',config={},duration=6}={}) {
    const sceneDuration=Math.max(.001,num(duration,6));
    const descriptors=[];
    if(templateId==='tv-power-off' && config.shutdownSoundEnabled!==false){
      const percent=clamp(num(config.shutdownAt,48),10,85);
      descriptors.push({id:'tv-power-off',name:'TV power off',url:config.shutdownSoundUrl||'/assets/device-flythrough/tv-power-off.wav',localTime:sceneDuration*percent/100,duration:Math.max(.001,num(config.shutdownSoundDuration,.65)),volume:clamp(num(config.shutdownSoundVolume,.6),0,1)});
    }
    if(Array.isArray(config.soundCues)) for(let i=0;i<config.soundCues.length;i++){
      const item=config.soundCues[i];if(!item || item.enabled===false || !item.url)continue;
      const offset=item.timeSeconds!=null?num(item.timeSeconds,0):sceneDuration*clamp(num(item.timePercent,0),0,100)/100;
      descriptors.push({id:String(item.id||`cue-${i+1}`),name:String(item.name||'Sound cue'),url:String(item.url),localTime:clamp(offset,0,sceneDuration),duration:Math.max(.001,num(item.duration,.65)),volume:clamp(num(item.volume,1),0,1)});
    }
    // Never let the sound cue extend past its owning scene. Keep IDs unique so
    // overlapping cues remain separate in preview and exported audio tracks.
    const used=new Set();
    return descriptors.filter(c=>c.localTime<sceneDuration).map(c=>{
      let id=c.id,ordinal=1;while(used.has(id))id=`${c.id}-${++ordinal}`;used.add(id);
      return {...c,id,duration:Math.min(c.duration,sceneDuration-c.localTime)};
    });
  }
  function timelineCues({templateId='',config={},duration=6,start=0,id='scene'}={}){
    const sceneStart=Math.max(0,num(start,0));
    return resolveCues({templateId,config,duration}).map(c=>({
      id:`${id}-audio-${c.id}`,name:c.name,url:c.url,file:{name:c.name,url:c.url,isAudio:true},
      start:sceneStart+c.localTime,duration:c.duration,volume:c.volume,sourceCueId:c.id,sourceSceneId:id
    }));
  }
  // Suggested cues are opt-in and use scene-relative timing so they scale with duration.
  function suggestions(templateId, duration=6) {
    const seconds=Math.max(.1,num(duration,6));
    const catalog={
      'newspaper': [{name:'Paper entrance',file:'paper-rustle',at:.08,duration:1.4,volume:.65}],
      'newspaper-3d': [{name:'Flying paper',file:'paper-rustle',at:.12,duration:1.4,volume:.65},{name:'Camera sweep',file:'soft-sweep',at:.27,duration:1.5,volume:.4}],
      'headline-fly': [{name:'Headline sweep',file:'air-whoosh',at:.12,duration:.8,volume:.55}],
      'window-flythrough': [{name:'Camera sweep',file:'soft-sweep',at:.12,duration:1.5,volume:.45}],
      'impact-zoom': [{name:'Impact',file:'cinematic-impact',at:.18,duration:1.2,volume:.6}],
      'slow-motion-action': [{name:'Action sweep',file:'soft-sweep',at:.18,duration:1.5,volume:.4}]
    };
    return (catalog[templateId]||[]).map((c,i)=>({id:`suggested-${templateId}-${i}`,name:c.name,url:`/assets/cinematic-audio/${c.file}.wav`,timeSeconds:seconds*c.at,duration:c.duration,volume:c.volume}));
  }
  // Caller owns audio elements/nodes. start(cue, offset) returns a handle;
  // stop(handle, cue) must stop and release it. Paused scrubbing is silent;
  // resuming within a cue starts at the corresponding source offset.
  function createPreviewScheduler({start,stop}={}){
    if(typeof start!=='function'||typeof stop!=='function')throw new TypeError('start and stop callbacks are required');
    const active=new Map();let scene=null,lastTime=null,wasPlaying=false,needsResync=false;
    const stopAll=()=>{for(const {handle,cue} of active.values())stop(handle,cue);active.clear();};
    function update({sceneId='',templateId='',config={},duration=6,time=0,playing=false,seek=false}={}){
      const localTime=Math.max(0,num(time,0)),sceneKey=String(sceneId||templateId),cues=resolveCues({templateId,config,duration});
      const sceneChanged=scene!==sceneKey,backward=lastTime!==null && localTime<lastTime-.001;
      if(sceneChanged||seek||!playing||backward)stopAll();
      const startsFresh=sceneChanged||lastTime===null||!wasPlaying||seek||backward||needsResync;
      const prev=startsFresh?null:lastTime;
      if(playing&&!seek){
        const currentIds=new Set(cues.map(c=>c.id)),resyncIds=new Set();
        for(const [id,entry] of active){const cue=cues.find(c=>c.id===id);if(!currentIds.has(id)||localTime>=cue.localTime+cue.duration || cue.url!==entry.cue.url || cue.localTime!==entry.cue.localTime || cue.volume!==entry.cue.volume){stop(entry.handle,entry.cue);active.delete(id);if(cue && localTime<cue.localTime+cue.duration)resyncIds.add(id);}}
        for(const cue of cues){
          const within=localTime>=cue.localTime&&localTime<cue.localTime+cue.duration;
          // A first sample after scene entry/resume or a dropped frame can land
          // inside the cue; start at its elapsed offset instead of replaying it.
          const crossed=prev!==null&&prev<cue.localTime&&localTime>=cue.localTime;
          if(within && !active.has(cue.id) && (startsFresh||crossed||resyncIds.has(cue.id))){
            const handle=start(cue,Math.max(0,localTime-cue.localTime));active.set(cue.id,{handle,cue});
          }
        }
      }
      scene=sceneKey;lastTime=localTime;wasPlaying=!!playing;needsResync=!!seek;
    }
    return {update,dispose(){stopAll();scene=null;lastTime=null;wasPlaying=false;needsResync=false;}};
  }
  return {resolveCues,timelineCues,suggestions,createPreviewScheduler};
});

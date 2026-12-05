'use strict';
const BGM_GAIN=0.55;
const BGM_TRACKS={title:'title',search:'search',deduce:'deduce',resolved:null};
window.SaikachiBgm=(()=>{
 let context,master,manifest,playing,retiring,loading,request,applied,visible;
 let deductionCue=null,introUntil=0,menuTrack=null;

 function ramp(node,to,seconds){
  const now=context.currentTime,param=node.gain,previous=node.fade;
  const ratio=previous?Math.min(1,(now-previous.start)/previous.seconds):1;
  const from=previous?previous.from+(previous.to-previous.from)*ratio:param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(from,now);
  param.linearRampToValueAtTime(to,now+seconds);
  node.fade={start:now,seconds,from,to};
 }
 function release(voice){
  voice.source.disconnect();
  voice.gain.disconnect();
  if(retiring===voice)retiring=null;
 }
 function dropRetiring(){
  if(!retiring)return;
  retiring.source.stop(context.currentTime);
  release(retiring);
 }
 function fadeOut(seconds){
  if(!playing)return;
  dropRetiring();
  retiring=playing;
  playing=null;
  ramp(retiring.gain,0,seconds);
  retiring.source.stop(context.currentTime+seconds);
 }
 function offsetOf(buffer){
  const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
  for(let i=0;i<buffer.length;i++){
   if(channels.some(channel=>Math.abs(channel[i])>=0.003)){
    const seconds=i/buffer.sampleRate;
    return seconds>0.02?seconds:0;
   }
  }
  return 0;
 }
 async function fetchOK(url){
  const response=await fetch(url);
  if(!response.ok)throw new Error(url+' ('+response.status+')');
  return response;
 }
 async function decodeTrack(audio,bytes){
  const header=new DataView(bytes);
  // WebKit 320198: some versions reject AAC in an M4A container without an MP4 brand.
  const needsFallback=bytes.byteLength>=16&&header.getUint32(4)===0x66747970&&header.getUint32(8)===0x4d344120;
  if(!needsFallback)return audio.decodeAudioData(bytes);
  try{
   // decodeAudioData takes ownership of the supplied buffer.
   return await audio.decodeAudioData(bytes.slice(0));
  }catch(error){
   if(error.name!=='EncodingError')throw error;
   // Change only the decoder's in-memory container hint. AAC data and files are untouched.
   header.setUint32(8,0x6d703432); // mp42
   return audio.decodeAudioData(bytes);
  }
 }
 async function load(cue,audio){
  try{
   const tracks=manifest||=await (await fetchOK('assets/audio/bgm.json')).json();
   if(request!==cue||context!==audio)return;
   const track=tracks[cue.id];
   const bytes=await (await fetchOK(track.file)).arrayBuffer();
   if(request!==cue||context!==audio)return;
   const buffer=await decodeTrack(audio,bytes);
   const delay=cue.startAfter-performance.now();
   if(delay>0&&request===cue)await new Promise(resolve=>{
    const timer=setTimeout(resolve,delay);
    cue.cancelWait=()=>{clearTimeout(timer);resolve()};
   });
   cue.cancelWait=null;
   if(request!==cue||context!==audio)return;
   const offset=track.offset??offsetOf(buffer);
   const source=audio.createBufferSource(),gain=audio.createGain();
   source.buffer=buffer;
   source.loop=true;
   source.loopStart=track.loopStart+offset;
   source.loopEnd=track.loopEnd+offset;
   gain.gain.value=0;
   source.connect(gain);
   gain.connect(master);
   const voice={source,gain};
   source.onended=()=>release(voice);
   source.start(audio.currentTime,offset);
   fadeOut(cue.seconds);
   playing=voice;
   ramp(gain,track.gain??1,cue.seconds);
  }catch(error){
   if(request===cue&&context===audio){
    fadeOut(cue.seconds);
    console.warn('BGM を読み込めませんでした',error);
   }
  }
 }
 function apply(){
  if(!context||context.state==='closed'||!request)return;
  const cue=request;
  if(!cue.id){
   if(applied!==cue){applied=cue;fadeOut(cue.seconds)}
   return;
  }
  if(context.state!=='running'||!visible||loading||applied===cue)return;
  applied=cue;
  // Serialize decoding and free an older fade before allocating another buffer.
  if(playing)dropRetiring();
  loading=load(cue,context).finally(()=>{loading=null;apply()});
 }
 function choose(id,seconds,force=false,startAfter=0){
  if(force||request?.id!==id){
   request?.cancelWait?.();
   request={id,seconds,startAfter};
  }
  sync(typingAudio);
 }
 function scene(seconds=0.8,force=false){
  const game=$('game');
  let id=null;
  if(game.classList.contains('ending-screen')||$('mangaStage').classList.contains('deduce-resolved')){
   id=BGM_TRACKS.resolved;
  }else if(typeof deductionActive!=='undefined'&&deductionActive){
   if(deductionCue==='correct')id=null;
   else if(deductionCue==='active'||state.mode==='deduction')id=BGM_TRACKS.deduce;
   else return; // The intro hook follows the first transition render.
  }else if(state.mode==='menu'){
   id=menuTrack;
  }else if(['exploration','dialogue','dialogue-out'].includes(state.mode)){
   id=BGM_TRACKS.search;
  }else{
   id=BGM_TRACKS.title;
  }
  menuTrack=id;
  const inIntro=id===BGM_TRACKS.deduce&&performance.now()<introUntil;
  choose(textSettings.bgm?id:null,inIntro&&textSettings.bgm?1:seconds,force,inIntro?introUntil:0);
 }
 function reset(){
  introUntil=0;
  deductionCue=null;
 }
 function sync(audio){
   if(!audioGestureSeen||!audio||audio.state==='closed')return;
   if(audio!==context&&(!request?.id||audio.state!=='running'))return;
   try{syncOutput(audio)}catch(error){console.warn('BGM の出力を初期化できませんでした',error)}
 }
 function syncOutput(audio){
   if(audio!==context){
    master=audio.createGain();
    master.gain.value=0;
    master.connect(audio.destination);
    context=audio;
    playing=null;
    retiring=null;
    applied=null;
    visible=false;
   }
   const show=document.visibilityState!=='hidden';
   if(show!==visible&&(!show||audio.state==='running')){
    ramp(master,show?BGM_GAIN:0,show?0.5:0.2);
    visible=show;
   }
   apply();
 }
 return {
  scene,reset,sync,
  toggle(on){textSettings.bgm=on;scene(on?0.8:0.3)},
  intro(){
   reset();
   choose(null,0.6);
   deductionCue='active';
   introUntil=performance.now()+2400;
   scene(1);
  },
  correct(){
   reset();
   deductionCue='correct';
   scene(1.2);
  }
 };
})();

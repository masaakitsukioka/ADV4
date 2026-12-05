'use strict';
async function fetchAudioFile(url){
 const response=await fetch(url);
 if(!response.ok)throw new Error(url+' ('+response.status+')');
 return response;
}
async function decodeM4a(audio,bytes){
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

window.SaikachiDeductionSE=(()=>{
 const names=['deduceHit','deduceRiser','deduceNext','deduceWrong','deduceCorrect','deduceSolved'];
 const samples=new Map();
 let context;

 async function load(audio){
  try{
   const manifest=await (await fetchAudioFile('assets/audio/se/se.json')).json();
   await Promise.all(names.map(async name=>{
    try{
     const {file,gain}=manifest[name];
     const bytes=await (await fetchAudioFile(file)).arrayBuffer();
     if(context!==audio)return;
     const buffer=await decodeM4a(audio,bytes);
     if(context===audio)samples.set(name,{buffer,gain});
    }catch(error){console.warn('効果音を読み込めませんでした: '+name,error)}
   }));
  }catch(error){console.warn('推理の効果音一覧を読み込めませんでした',error)}
 }
 function playSample(name,start,multiplier=1){
  const sample=samples.get(name);
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=sample.buffer;
  gain.gain.value=sample.gain*multiplier;
  source.connect(gain);
  gain.connect(context.destination);
  source.onended=()=>{source.disconnect();gain.disconnect()};
  source.start(start);
 }
 return {
  preload(audio){
   if(context===audio)return;
   context=audio;
   samples.clear();
   void load(audio);
  },
  play(audio,kind,start,reduced){
   if(context!==audio)return false;
   if(kind==='deduceIntro'){
    // Use one complete cue, even when only one of the two files is ready.
    if(!samples.has('deduceHit')||(!reduced&&!samples.has('deduceRiser')))return false;
    playSample('deduceHit',start+(reduced?0:0.5));
    if(!reduced){
     playSample('deduceHit',start+1.5,0.7);
     playSample('deduceRiser',start+1.5);
    }
    return true;
   }
   if(!samples.has(kind))return false;
   playSample(kind,start);
   return true;
  }
 };
})();

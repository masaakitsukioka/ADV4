const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');

const url=process.env.ADV_URL||'http://127.0.0.1:8798/';
async function verify(page,withSession){
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(withSession=>{
  let hidden=false,now=1;
  const counters={attempts:0,oscillators:0,primes:0,sizes:[]};
  window.audioTest={counters,policy:'first-fails',set hidden(value){hidden=value}};
  Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>hidden?'hidden':'visible'});
  Object.defineProperty(navigator,'audioSession',{configurable:true,value:withSession?{type:'auto'}:undefined});
  class FakeAudio extends EventTarget{
   state='suspended';
   sampleRate=44100;
   destination={};
   get currentTime(){return now+=.1}
   changeState(state){this.state=state;this.dispatchEvent(new Event('statechange'))}
   resume(){
    counters.attempts++;
    if(audioTest.policy==='pending')return new Promise(()=>{});
    if(audioTest.policy==='reject'||(audioTest.policy==='first-fails'&&counters.attempts===1))return Promise.reject(Error('gesture needed'));
    this.changeState('running');
    return Promise.resolve();
   }
   createOscillator(){
    counters.oscillators++;
    return {frequency:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}};
   }
   createGain(){return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
   createBuffer(channels,length,rate){counters.sizes.push([channels,length,rate]);return {}}
   createBufferSource(){return {connect(){},start(){counters.primes++},disconnect(){}}}
  }
  window.AudioContext=withSession?FakeAudio:undefined;
  window.webkitAudioContext=FakeAudio;
 },withSession);
 await page.goto(url);
 await page.waitForFunction(()=>document.getElementById('loadingNotice').hidden);
 const state=()=>page.evaluate(()=>({state:typingAudio?.state,...audioTest.counters,session:navigator.audioSession?.type}));
 const fire=type=>page.evaluate(type=>{
  const event=type==='keydown'?new KeyboardEvent(type,{key:'a',bubbles:true}):new Event(type,{bubbles:true});
  document.body.dispatchEvent(event);
 },type);
 const type=()=>page.evaluate(()=>playTypingSound('ハルキ','あ'));
 await fire('pointerup');
 assert.deepEqual(await state(),{state:'suspended',attempts:1,oscillators:0,primes:0,sizes:[],
  session:withSession?'playback':undefined});
 await fire('touchend');
 await type();
 assert.deepEqual(await state(),{state:'running',attempts:2,oscillators:1,primes:1,sizes:[[1,1,44100]],
  session:withSession?'playback':undefined});
 await fire('click');
 assert.equal((await state()).attempts,2);
 await page.evaluate(()=>{
  audioTest.hidden=true;typingAudio.changeState('interrupted');
  document.dispatchEvent(new Event('visibilitychange'));
 });
 assert.equal((await state()).attempts,2);
 await page.evaluate(()=>{
  audioTest.hidden=false;document.dispatchEvent(new Event('visibilitychange'));
 });
 await type();
 assert.equal((await state()).state,'running');
 assert.equal((await state()).oscillators,2);
 assert.equal((await state()).primes,1);

 await page.evaluate(()=>{audioTest.policy='pending';typingAudio.changeState('suspended')});
 assert.equal((await state()).state,'suspended');
 await page.evaluate(()=>{audioTest.policy='ready'});
 await fire('keydown');
 assert.equal((await state()).state,'running');

 await page.evaluate(()=>{
  audioTest.policy='reject';typingAudio.changeState('interrupted');
 });
 await page.evaluate(()=>{audioTest.policy='ready';window.dispatchEvent(new Event('pageshow'))});
 assert.equal((await state()).state,'running');

 await page.evaluate(()=>{textSettings.sound=false;playTypingSound('ハルキ','あ');textSettings.se=true;playSE('item')});
 assert.equal((await state()).oscillators,5,'item effect adds three oscillators while typing sound is off');
 await page.evaluate(()=>{textSettings.se=false;playSE('item');playTypingSound('ハルキ','あ')});
 assert.equal((await state()).oscillators,5,'both game sound switches are off');
 assert.equal((await state()).primes,1);
 assert.deepEqual(errors,[]);
}
(async()=>{
 for(const [engine,withSession] of [[chromium,true],[webkit,false]]){
  const browser=await engine.launch(engine===chromium?{
   executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  }:{});
  try{
   const page=await browser.newPage({viewport:{width:912,height:420},hasTouch:true,reducedMotion:'reduce'});
   await verify(page,withSession);
   console.log(`PASS ${engine.name()}: failed resume, gesture retry, interrupted/suspended recovery, audio session, and independent settings`);
  }finally{await browser.close()}
 }
})().catch(error=>{console.error(error);process.exitCode=1});

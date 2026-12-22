// Preserve the previous four-choice deduction regression under its explicit compatibility URL.
process.env.ADV_URL=(process.env.ADV_URL||'http://127.0.0.1:8783/')+((process.env.ADV_URL||'').includes('?')?'&':'?')+'legacyDeduce=1';
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const manifest=require('../assets/audio/se/se.json');
const lengths=Object.fromEntries(Object.entries(manifest).filter(([name])=>name!=='_note').map(([name,info])=>[name,info.length]));
const url=process.env.ADV_URL||'http://127.0.0.1:8777/';

async function prepare(browser,fail){
 const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
 await page.addInitScript(lengths=>{
  const events=window.seEvents=[],decoded=window.seDecoded=new Set();
  const identify=buffer=>buffer&&Object.keys(lengths).find(name=>Math.abs(lengths[name]-buffer.duration)<0.06);
  const decode=AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData=async function(...args){
   const buffer=await decode.apply(this,args);
   const name=identify(buffer);
   if(name)decoded.add(name);
   return buffer;
  };
  const connect=AudioNode.prototype.connect,outputs=new WeakMap();
  AudioNode.prototype.connect=function(node,...args){
   outputs.set(this,node);
   return connect.call(this,node,...args);
  };
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(when,...args){
   const name=identify(this.buffer);
   if(name)events.push({name,delay:when-this.context.currentTime,gain:outputs.get(this).gain.value});
   return start.call(this,when,...args);
  };
  const frequencies=new WeakMap(),setValue=AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime=function(value,when){
   frequencies.set(this,value);
   return setValue.call(this,value,when);
  };
  const oscillator=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args){
   events.push({tone:frequencies.get(this.frequency)});
   return oscillator.apply(this,args);
  };
 },lengths);
 const warnings=fail?['deduceHit','deduceRiser','deduceCorrect'].map(name=>page.waitForEvent('console',{
  predicate:message=>message.type()==='warning'&&message.text().includes('効果音を読み込めませんでした: '+name)
 })):[];
 if(fail)await page.route('**/assets/audio/se/*.m4a',route=>route.fulfill({status:404,body:''}));
 await page.goto(url);
 await page.getByRole('button',{name:'最初から',exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>seDecoded.size),0);
 await page.getByRole('button',{name:'最初から',exact:true}).click();
 await page.evaluate(()=>{
  textSettings.index=3;textSettings.bgm=false;
  for(let i=0;i<3;i++)advanceOpening();
  while(state.mode==='dialogue')advance();
 });
 await page.waitForFunction(()=>state.mode==='exploration');
 await Promise.all(warnings);
 return page;
}
async function run(){
 const engine=process.env.SE_ENGINE==='webkit'?webkit:chromium;
 const browser=await engine.launch({headless:true,...(engine===chromium?{
  executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
 }:{})});
 try{
  const page=await prepare(browser,false);
  await page.waitForFunction(()=>seDecoded.size===6);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const intro=await page.evaluate(()=>{
   SCENARIO.deduction.requires.forEach(f=>state.flags[f]=true);syncNotebook();seEvents.length=0;startDeduction();
   return seEvents.slice();
  });
  assert.deepEqual(intro.map(event=>event.name),['deduceHit','deduceHit','deduceRiser']);
  for(const [index,delay] of [0.5,1.5,1.5].entries())assert(Math.abs(intro[index].delay-delay)<0.03);
  for(const [index,gain] of [1,0.7,1].entries())assert(Math.abs(intro[index].gain-gain)<0.001);
  await page.waitForFunction(()=>state.mode==='deduction');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await page.evaluate(()=>{
   seEvents.length=0;
   const choices=$('panelBody').querySelectorAll('.deduction-choice');
   choices[(questions[0].correct+1)%choices.length].click();
   choices[questions[0].correct].click();
   return seEvents.map(event=>event.name);
  }),['deduceWrong','deduceCorrect']);
  await page.waitForFunction(()=>state.mode==='dialogue');
  assert.deepEqual(await page.evaluate(()=>{
   seEvents.length=0;
   while(state.mode==='dialogue')advance();
   correctPresentation(true,()=>{});
   return seEvents.map(event=>event.name);
  }),['deduceNext','deduceSolved']);
  const reducedAndMuted=await page.evaluate(()=>{
   resetPresentation();deductionActive=false;state.mode='exploration';
   seEvents.length=0;
   startDeduction();
   const reduced=seEvents.map(event=>event.name);
   seEvents.length=0;textSettings.se=false;
   for(const kind of ['deduceIntro','deduceNext','deduceWrong','deduceCorrect','deduceSolved'])playSE(kind);
   return [reduced,seEvents.slice()];
  });
  assert.deepEqual(reducedAndMuted,[['deduceHit'],[]]);

  const fallback=await prepare(browser,true);
  const sounds=await fallback.evaluate(()=>{
   SCENARIO.deduction.requires.forEach(f=>state.flags[f]=true);syncNotebook();seEvents.length=0;startDeduction();
   const intro=seEvents.slice();
   seEvents.length=0;
   $('panelBody').querySelectorAll('.deduction-choice')[questions[0].correct].click();
   return {intro,correct:seEvents.slice()};
  });
  assert.deepEqual(sounds.intro,[{tone:110}]);
  assert.deepEqual(sounds.correct.map(event=>event.tone),[523,659,784,1047,1047,1319]);
  await fallback.waitForFunction(()=>state.mode==='dialogue');
  console.log('PASS '+engine.name()+': six deduction samples, cue timing and gain, reduced motion, mute and synthesized fallback');
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});

// Preserve the previous four-choice deduction regression under its explicit compatibility URL.
process.env.ADV_URL=(process.env.ADV_URL||'http://127.0.0.1:8783/')+((process.env.ADV_URL||'').includes('?')?'&':'?')+'legacyDeduce=1';
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.ADV_URL||'http://127.0.0.1:8777/';

function assertLoop([start,end,offset],loopStart,loopEnd,allowPadding){
 assert(allowPadding?(offset===0||(offset>0.02&&offset<0.1)):offset===0);
 assert(Math.abs(start-loopStart-offset)<1e-9);
 assert(Math.abs(end-loopEnd-offset)<1e-9);
}

async function start(page){
 await page.goto(url);
 await page.getByRole('button',{name:'最初から',exact:true}).click();
 await page.evaluate(()=>{
  textSettings.index=3;
  for(let i=0;i<3;i++)advanceOpening();
  for(let i=0;i<300&&state.mode==='dialogue';i++)advance();
 });
 await page.waitForFunction(()=>state.mode==='exploration');
}
async function run(){
 const engine=process.env.BGM_ENGINE==='webkit'?webkit:chromium;
 const browser=await engine.launch({headless:true,...(engine===chromium?{
  executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
 }:{})});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const errors=[],requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(/\/assets\/audio\/bgm[^/]*$/.test(request.url()))requests.push(request.url())});
  await page.addInitScript(()=>{
   const records=window.bgmRecords=[];
   const start=AudioBufferSourceNode.prototype.start;
   const stop=AudioBufferSourceNode.prototype.stop;
   const connect=AudioNode.prototype.connect;
   const ramp=AudioParam.prototype.linearRampToValueAtTime;
   const outputs=new WeakMap(),ramps=new WeakMap();
   window.bgmRamps=ramps;
   AudioNode.prototype.connect=function(target,...args){
    outputs.set(this,target);
    return connect.call(this,target,...args);
   };
   AudioParam.prototype.linearRampToValueAtTime=function(value,at){
    if(!ramps.has(this))ramps.set(this,[]);
    ramps.get(this).push({value,at});
    return ramp.call(this,value,at);
   };
   const sources=new WeakMap();
   AudioBufferSourceNode.prototype.start=function(when,offset,...args){
    if(this.loop){
     const record={start:this.loopStart,end:this.loopEnd,offset,when,wall:performance.now(),stops:[],
      output:outputs.get(this).gain,master:outputs.get(outputs.get(this)).gain};
     sources.set(this,record);
     records.push(record);
    }
    return start.call(this,when,offset,...args);
   };
   AudioBufferSourceNode.prototype.stop=function(when){
    const record=sources.get(this);
    if(record)record.stops.push(when-this.context.currentTime);
    return stop.call(this,when);
   };
  });
  await page.goto(url);
  await page.getByRole('button',{name:'最初から',exact:true}).waitFor();
  assert.deepEqual(requests,[]);
  await page.locator('#openingTitle').click();
  await page.waitForFunction(()=>bgmRecords.length===1);
  const titleLoop=await page.evaluate(()=>{const {start,end,offset}=bgmRecords[0];return [start,end,offset]});
  assertLoop(titleLoop,0,180.5,false);
  await page.getByRole('button',{name:'途中から',exact:true}).click();
  await page.getByRole('button',{name:'タイトルにもどる',exact:true}).click();
  await page.getByRole('button',{name:'最初から',exact:true}).click();
  assert.equal(await page.evaluate(()=>bgmRecords.length),1);
  await page.evaluate(()=>{
   textSettings.index=3;
   for(let i=0;i<3;i++)advanceOpening();
   for(let i=0;i<300&&state.mode==='dialogue';i++)advance();
  });
  await page.waitForFunction(()=>bgmRecords.length===2);
  const crossfade=await page.evaluate(()=>{
   const title=bgmRecords.shift();
   const search=bgmRecords[0];
   return [title.stops[0],bgmRamps.get(search.output).at(-1).at-search.when];
  });
  for(const seconds of crossfade)assert(Math.abs(seconds-0.8)<0.02);
  assertLoop(await page.evaluate(()=>{const {start,end,offset}=bgmRecords[0];return [start,end,offset]}),0.005,135.657,engine===webkit);
  await page.evaluate(()=>{
   say([['ハルキ','会話テスト']]);
   while(state.mode==='dialogue')advance();
   openPHS();
   closeNotebook();
  });
  assert.equal(await page.evaluate(()=>bgmRecords.length),1);

  await page.evaluate(()=>{window.introAt=performance.now();SCENARIO.deduction.requires.forEach(f=>state.flags[f]=true);startDeduction()});
  assert.equal(await page.evaluate(()=>bgmRecords.length),1);
  await page.waitForFunction(()=>bgmRecords.length===2);
  const timing=await page.evaluate(()=>{
   const [search,deduce]=bgmRecords;
   const fade=bgmRamps.get(deduce.output).at(-1);
   return {searchStop:search.stops[0],delay:deduce.wall-introAt,
    loop:[deduce.start,deduce.end,deduce.offset],fade:fade.at-deduce.when};
  });
  assert(timing.searchStop>=0.59&&timing.searchStop<=0.61);
  assert(timing.delay>=2380&&timing.delay<3200);
  assertLoop(timing.loop,0,115.2,engine===webkit);
  assert(Math.abs(timing.fade-1)<0.02);

  const assertDeducePlaying=async count=>{
   const playback=await page.evaluate(()=>{
    const deduce=bgmRecords.at(-1);
    return [bgmRecords.length,deduce.stops,bgmRamps.get(deduce.output).length];
   });
   assert.deepEqual(playback,[count,[],1]);
  };
  const answer=()=>page.evaluate(()=>{
   const q=questions[state.deductionStep];
   if(q.type==='compose'){
    q.groups.forEach((group,i)=>{
     $('panelBody').querySelectorAll('.answer-slot')[i].click();
     Array.from($('panelBody').querySelectorAll('.answer-option'))
      .find(button=>button.textContent===group.opts[group.correct]).click();
    });
    $('panelBody').querySelector('.answer-confirm').click();
   }else{
    $('panelBody').querySelectorAll('.deduction-choice')[q.correct].click();
   }
  });
  const nextQuestion=async step=>{
   await page.waitForFunction(()=>state.mode==='dialogue');
   await page.evaluate(()=>{while(state.mode==='dialogue')advance()});
   await page.waitForFunction(step=>state.mode==='deduction'&&state.deductionStep===step,step);
  };
  await page.evaluate(()=>{window.deductionSave=Saves.snapshot(state,textSettings)});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await answer();
  await assertDeducePlaying(2);
  await nextQuestion(1);
  await assertDeducePlaying(2);
  await answer();
  await assertDeducePlaying(2);
  await nextQuestion(2);
  await page.emulateMedia({reducedMotion:'reduce'});
  const lastQuestion=await page.evaluate(()=>questions.length-1);
  for(let step=2;step<lastQuestion;step++){
   await answer();
   await nextQuestion(step+1);
   await assertDeducePlaying(2);
  }
  await answer();
  await assertDeducePlaying(2);
  await page.waitForFunction(()=>$('mangaStage').classList.contains('deduce-resolved'));
  const stops=await page.evaluate(()=>bgmRecords[1].stops);
  assert.equal(stops.length,1);
  assert(Math.abs(stops[0]-1.5)<0.02);
  await page.evaluate(()=>restoreSave(deductionSave));
  await page.waitForFunction(()=>bgmRecords.length===3);
  assert.equal(await page.evaluate(()=>state.mode),'deduction');
  assertLoop(await page.evaluate(()=>{const {start,end,offset}=bgmRecords[2];return [start,end,offset]}),0,115.2,engine===webkit);

  await answer();
  await nextQuestion(1);
  await assertDeducePlaying(3);

  await page.evaluate(()=>{
   window.explorationSave=Saves.snapshot({...state,mode:'exploration'},textSettings);
   restoreSave(explorationSave);
  });
  await page.waitForFunction(()=>bgmRecords.length===4);
  await page.evaluate(()=>{openNotebook();selectNotebook('save')});
  await page.getByRole('group',{name:'BGM',exact:true}).getByRole('button',{name:'OFF',exact:true}).click();
  const off=await page.evaluate(()=>{
   const snapshot=Saves.snapshot(state,textSettings);
   Saves.write(2,snapshot);
   const saved=Saves.read(2);
   const muted=saved.settings.bgm;
   delete saved.settings.bgm;
   return {muted,legacy:Saves.validate(saved).settings.bgm,stop:bgmRecords[3].stops[0]};
  });
  assert.equal(off.muted,false);
  assert.equal(off.legacy,true);
  assert(off.stop>=0.29&&off.stop<=0.31);
  await page.getByRole('group',{name:'BGM',exact:true}).getByRole('button',{name:'ON',exact:true}).click();
  await page.waitForFunction(()=>bgmRecords.length===5);
  assertLoop(await page.evaluate(()=>{const {start,end,offset}=bgmRecords[4];return [start,end,offset]}),0.005,135.657,engine===webkit);
  const visibility=await page.evaluate(()=>{
   const record=bgmRecords[4];
   Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});
   const hiddenAt=typingAudio.currentTime;
   document.dispatchEvent(new Event('visibilitychange'));
   const hidden=bgmRamps.get(record.master).at(-1);
   delete document.visibilityState;
   const shownAt=typingAudio.currentTime;
   document.dispatchEvent(new Event('visibilitychange'));
   const shown=bgmRamps.get(record.master).at(-1);
   return {hidden:hidden.value,shown:shown.value,out:hidden.at-hiddenAt,in:shown.at-shownAt};
  });
  assert.deepEqual([visibility.hidden,visibility.shown],[0,0.55]);
  assert(Math.abs(visibility.out-0.2)<0.02&&Math.abs(visibility.in-0.5)<0.02);
  await page.evaluate(()=>{restoreSave(Saves.read(2));showTitle()});
  const requestsBefore=requests.length;
  await page.locator('#openingTitle').click();
  assert.deepEqual(await page.evaluate(()=>[textSettings.bgm,bgmRecords.length]),[false,5]);
  assert.equal(requests.length,requestsBefore);
  assert.deepEqual(errors,[]);

  const failed=await browser.newPage({reducedMotion:'reduce'});
  const warning=failed.waitForEvent('console',{predicate:m=>m.type()==='warning'&&m.text().includes('BGM を読み込めませんでした')});
  await failed.route('**/assets/audio/bgm-search.m4a',route=>route.abort());
  await start(failed);
  await warning;
  assert.equal(await failed.evaluate(()=>{say([['ハルキ','続行テスト']]);return state.mode}),'dialogue');
  console.log('PASS '+engine.name()+': title and real AAC loops, crossfade, persistent exploration music, deduction timing, continuous deduction and resolution fade, saved BGM settings, visibility and failed fetch');
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});

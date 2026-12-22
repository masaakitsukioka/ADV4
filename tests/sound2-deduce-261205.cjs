// Preserve the previous four-choice deduction regression under its explicit compatibility URL.
process.env.ADV_URL=(process.env.ADV_URL||'http://127.0.0.1:8783/')+((process.env.ADV_URL||'').includes('?')?'&':'?')+'legacyDeduce=1';
const assert=require('node:assert/strict');
const run=require('./browser-harness.cjs');
const {openCommandList,waitCommandMotion}=require('./command-test-helpers.cjs');

async function audioRecorder(page){
 await page.evaluate(()=>{
  const events=window.audioEvents=[];
  window.testAudioTime=20;
  const parameter=(node,key)=>({value:0,setValueAtTime(value,time){node[key]=value;(node.points??=[]).push(['set',value,time])},
   linearRampToValueAtTime(value,time){node.peak=value;(node.points??=[]).push(['linear',value,time])},
   exponentialRampToValueAtTime(value,time){(node.points??=[]).push(['exp',value,time])}});
  const node=kind=>({kind,connect(target){this.target=target},start(time){this.startAt=time;events.push(this)},stop(time){this.stopAt=time}});
  typingAudio={state:'running',get currentTime(){return testAudioTime},sampleRate:44100,destination:{},
   createOscillator(){const n=node('tone');n.frequency=parameter(n,'hz');return n},
   createGain(){const n=node('gain');n.gain=parameter(n,'level');return n},
   createBiquadFilter(){const n=node('filter');n.frequency={};n.Q={};return n},
   createBufferSource(){return node('noise')},
   createBuffer(channels,length){return {getChannelData(){return new Float32Array(length)}}}
  };
  lastTypingSound=0;typingMutedUntil=0;
 });
}
const events=page=>page.evaluate(()=>audioEvents.map(n=>{
 const gain=n.target?.kind==='filter'?n.target.target:n.target;
 return {kind:n.kind,hz:n.hz??n.frequency?.value,type:n.type,gain:gain?.peak??gain?.level,
  start:n.startAt,stop:n.stopAt,filter:n.target?.kind==='filter'?[n.target.type,n.target.frequency.value,n.target.Q.value]:null};
}));
const notes=async page=>(await events(page)).filter(n=>n.kind==='tone').map(n=>n.hz);
const clear=page=>page.evaluate(()=>{audioEvents.length=0;testAudioTime+=1});
const drain=page=>page.evaluate(()=>{while(state.mode==='dialogue'&&!choicesPending)advance()});

async function checkTyping(page){
 await page.evaluate(()=>{
  for(const speaker of ['','ハルキ','サイジ']){
   testAudioTime+=.1;playTypingSound(speaker,'あ');
   testAudioTime+=.1;playTypingSound(speaker,'。');
  }
 });
 assert.deepEqual(await notes(page),[659,880,784]);
 assert((await events(page)).every(n=>n.gain===.056));
 await clear(page);
 await page.evaluate(()=>{textSettings.index=0;say([['ハルキ','あいう'],['サイジ','かきく'],['','さしす']])});
 const click=()=>page.mouse.click(18,180);
 await click();
 assert.equal(await page.evaluate(()=>state.lineIndex),0);
 assert(!(await notes(page)).includes(1760),'completing typing is silent');
 await clear(page);
 await click();
 assert.equal(await page.evaluate(()=>state.lineIndex),1);
 assert.deepEqual(await notes(page),[1760],'one tap sends once and suppresses the first typing sound');
 const [pip]=await events(page);
 assert.equal(pip.type,'sine');assert.equal(pip.gain,.05);assert(Math.abs(pip.stop-pip.start-.045)<.0001);
 await page.evaluate(()=>playTypingSound('サイジ','あ'));
 assert.deepEqual(await notes(page),[1760]);
 await page.evaluate(()=>{testAudioTime+=.055;playTypingSound('サイジ','あ')});
 assert.deepEqual(await notes(page),[1760,784]);
 // Controls and selections do not double as dialogue sends.
 await page.evaluate(()=>{if(!typingDone)advance()});
 await page.evaluate(()=>{
  const control=document.createElement('button');control.id='test-dialogue-control';$('game').appendChild(control);control.click();control.remove();
  $('mailToast').click();
  const range=document.createRange();range.selectNodeContents($('line'));getSelection().removeAllRanges();getSelection().addRange(range);
  $('game').dispatchEvent(new MouseEvent('click',{bubbles:true}));getSelection().removeAllRanges();
 });
 assert.equal(await page.evaluate(()=>state.lineIndex),1);
 await clear(page);
 await page.evaluate(()=>{textSettings.sound=false});
 await click();
 assert.equal(await page.evaluate(()=>state.lineIndex),2);
 assert.deepEqual(await notes(page),[]);
 await drain(page);
 await page.evaluate(()=>{textSettings.sound=true;textSettings.index=3;textSettings.auto=true;say([['','一行目'],['','二行目']])});
 await page.waitForFunction(()=>state.lineIndex===1);
 assert.deepEqual(await notes(page),[]);
 await page.evaluate(()=>{textSettings.auto=false});await drain(page);
 await page.evaluate(()=>showTopicChoices([{label:'確認する'},{label:'戻る'}]));
 await click();
 assert(await page.evaluate(()=>choicesPending));
 assert.deepEqual(await notes(page),[]);
 await page.evaluate(()=>{choicesPending=false;closeDialogueLayer();state.mode='exploration';render()});
}

async function checkCommands(page){
 await clear(page);
 await page.evaluate(()=>{
  state.flags.layoutSeen=true;
  state.inventory=['ナカコのスケッチブック','オカボーのスケッチブック'];render();
 });
 await openCommandList(page,'investigate');
 assert.deepEqual(await notes(page),[2400,1175,1568],'one click and one discovery sound for a batch');
 await page.keyboard.press('ArrowDown');
 assert.deepEqual(await notes(page),[2400,1175,1568]);
 await page.locator('#commandChildren .command-back').click();
 await waitCommandMotion(page);
 assert.deepEqual(await notes(page),[2400,1175,1568,2400]);
 await clear(page);
 await page.evaluate(()=>restoreSave(Saves.snapshot(state,textSettings)));
 assert.deepEqual(await notes(page),[],'save restore is quiet');
 await openCommandList(page,'investigate');
 assert.deepEqual(await notes(page),[2400],'seen items are quiet');
 await page.keyboard.press('Escape');await waitCommandMotion(page);
 await clear(page);
 await page.evaluate(()=>{textSettings.se=false});
 await openCommandList(page,'show');
 assert.deepEqual(await notes(page),[],'effects setting mutes command selection and new items');
 await page.keyboard.press('Escape');await waitCommandMotion(page);
 await page.evaluate(()=>{textSettings.se=true;state.flags.personOkabo=true;state.flags.personCulprit=true;render()});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await clear(page);
 await openCommandList(page,'search');
 assert.deepEqual(await notes(page),[2400],'discovery waits for the paper entrance');
 await page.waitForFunction(()=>audioEvents.some(node=>node.hz===1175));
 assert.deepEqual(await notes(page),[2400,1175,1568]);
 await page.keyboard.press('Escape');await waitCommandMotion(page);
 await page.emulateMedia({reducedMotion:'reduce'});
}

async function checkMail(page){
 await clear(page);
 await page.evaluate(()=>{state.flags.sketchFound=true;say([['','メール待ち']])});
 assert.deepEqual(await notes(page),[]);
 await drain(page);
 const phs=[1319,1568,2093,1319,1568,2093];
 assert.deepEqual(await notes(page),phs);
 await page.evaluate(()=>{render();openNotebook();closeNotebook();restoreSave(Saves.snapshot(state,textSettings))});
 assert.deepEqual(await notes(page),phs,'existing mail stays quiet on reopening and restore');
 await page.evaluate(()=>{state.flags.dutyChecked=true;render()});
 assert.deepEqual(await notes(page),[...phs,...phs]);
}

async function checkColors(page){
 // Decode the browser capture in memory. No image files are created.
 const png=(await page.screenshot()).toString('base64');
 const chroma=await page.evaluate(async png=>{
  const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
  const scale=image.width/innerWidth,stage=mangaStage.getBoundingClientRect();
  const factor=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));
  const box=(x,y,w,h)=>[(stage.x+x*factor)*scale,(stage.y+y*factor)*scale,w*factor*scale,h*factor*scale].map(Math.floor);
  const saturation=region=>{
   const data=ctx.getImageData(...region).data;
   let colorful=0;
   for(let i=0;i<data.length;i+=4)if(Math.max(...data.slice(i,i+3))-Math.min(...data.slice(i,i+3))>10)colorful++;
   return colorful;
  };
  return {portrait:saturation(box(100,730,135,220)),scene:saturation(box(200,240,150,100))};
 },png);
 assert(chroma.portrait>80&&chroma.scene<15,JSON.stringify(chroma));
}

async function checkDeductionFallback(page){
 await clear(page);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>{SCENARIO.deduction.requires.forEach(f=>state.flags[f]=true);startDeduction()});
 const intro=await events(page);
 assert.deepEqual(intro.filter(n=>n.kind==='tone').map(n=>n.hz),[110,110,220]);
 assert.equal(intro[2].start-intro[0].start,1);
 await page.waitForFunction(()=>$('mangaStage').classList.contains('deduce-active'));
 await page.evaluate(()=>{for(const a of document.getAnimations()){a.pause();a.currentTime=895}});
 await checkColors(page);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>{resetPresentation();deductionActive=false;state.mode='exploration';render()});
 await clear(page);
 await page.evaluate(()=>startDeduction());
 assert.deepEqual(await notes(page),[110],'reduced motion starts one impact immediately');
 await checkColors(page);
 await clear(page);
 await page.clock.install();
 await page.evaluate(()=>document.querySelectorAll('.deduction-choice')[questions[0].correct].click());
 assert.deepEqual(await notes(page),[523,659,784,1047,1047,1319]);
 assert(await page.evaluate(()=>$('mangaStage').classList.contains('deduce-correct')));
 await checkColors(page);
 await clear(page);
 await page.evaluate(()=>{textSettings.se=false;correctPresentation(false,()=>{})});
 assert.deepEqual(await notes(page),[]);
}

run(async page=>{
 await audioRecorder(page);
 await checkTyping(page);
 await checkCommands(page);
 await checkMail(page);
 await checkDeductionFallback(page);
 console.log('PASS: narration, gain, manual advance, control exclusion, discovery, command and mail sounds, deduction fallback timing and color');
},{viewport:{width:1280,height:720},motion:'reduce'}).catch(error=>{console.error(error);process.exitCode=1});

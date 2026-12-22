const {waitCommandMotion,openCommandList,readCommandResult}=require('./command-test-helpers.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {chromium}=require('playwright');
const scenario=require('../data/scenario.json');

const url=process.env.ADV_URL||'http://127.0.0.1:8788/';
const out=process.env.OUT;
const viewport={width:1920,height:1080};
const command = openCommandList;
const entry=(page,name)=>page.locator('#commandChildren button').filter({hasText:new RegExp('^'+name+'$')});
const text=page=>page.locator('#line').innerText().then(s=>s.replace(/\s/g,''));
const drain = readCommandResult;
const next=page=>page.evaluate(()=>advance());
const snapshot=page=>page.evaluate(()=>Saves.snapshot(state,textSettings));
async function select(page,kind,name){
 await command(page,kind);
 await entry(page,name).click();await waitCommandMotion(page);
}
async function start(page){
 await page.goto(url);
 await page.evaluate(()=>document.fonts.ready);
 await page.getByRole('button',{name:'最初から',exact:true}).click();
 await page.evaluate(()=>{textSettings.index=3;});
 for(let i=0;i<3;i++)await page.locator('#openingNext').click();
 await page.waitForFunction(()=>state.mode==='dialogue');
 await drain(page);
}
async function shot(page,name){
 if(out)await page.screenshot({path:path.join(out,name+'.png')});
}
const clickInspect=async(page,name)=>{await select(page,'investigate',name);await drain(page)};
const move=async(page,name)=>{
 await select(page,'move',name);await drain(page);
 assert.equal(await page.evaluate(()=>commandSelection),null);
 assert(await page.locator('#commandDetail').isHidden());
};
const normalCast=page=>page.evaluate(()=>visibleCharacterIds().every(id=>$(id+'Emotion').textContent==='通常'));
async function checkWrapping(page){
 const result=await page.evaluate(()=>{
  const lines=[];
  const findLines=node=>{
   if(Array.isArray(node)&&typeof node[0]==='string'&&typeof node[1]==='string'){
    if(['ハルキ','サイジ','ナカコ',''].includes(node[0]))lines.push(node);
    return;
   }
   if(node&&typeof node==='object')Object.values(node).forEach(findLines);
  };
  findLines(SCENARIO);
  const fail=[],measure=t=>t.length;
  for(const v of lines){
   const wrapped=paginateDialogue([v]).flatMap(line=>line[1].split('\n'));
   if(wrapped.join('')!==v[1].replace(/\n/g,''))fail.push({source:v[1],wrapped});
   wrapped.forEach((line,i)=>{
    if(!line)return;
    if((i&&forbiddenLineStart.includes(line[0]))||forbiddenLineEnd.includes(line.at(-1)))fail.push({source:v[1],line});
    if(i&&(/[—…]$/.test(wrapped[i-1])&&line[0]===wrapped[i-1].at(-1))) {
     const sequence=wrapped[i-1].match(/[—…]+$/)?.[0];
     if(sequence.length%2)fail.push({source:v[1],pair:line});
    }
   });
  }
  const sample='あ'.repeat(80),layout=getComputedStyle($('line')),size=parseFloat(layout.fontSize);
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.font=layout.fontWeight+' '+size+'px '+layout.fontFamily;
  const glyph=char=>ctx.measureText(char).width+(parseFloat(layout.letterSpacing)||0);
  const previous=splitMessageText(sample,610-47,size,glyph)[0].split('\n')[0].length;
  const current=paginateDialogue([['サイジ',sample]])[0][1].split('\n')[0].length;
  return {fail,count:lines.length,previous,current,width:$('messageBody').clientWidth,font:getComputedStyle($('line')).fontSize,
   hanging:splitMessageText('あいう、えお',3,1,measure),
   excluded:splitMessageText('あいう！えお',3,1,measure),
   brackets:splitMessageText('あい「うえ」お',3,1,measure),
   twins:splitMessageText('あい……う――え',3,1,measure)};
 });
 assert.deepEqual(result.fail,[]);
 assert(result.count>150);
 assert([3,4].includes(result.current-result.previous));
 assert.equal(result.width,742);
 assert.equal(result.font,'31px');
 assert.deepEqual(result.hanging,['あいう、\nえお']);
 assert.deepEqual(result.excluded,['あい\nう！え\nお']);
 assert.deepEqual(result.brackets,['あい\n「うえ」\nお']);
 assert.deepEqual(result.twins,['あ\nい……\nう――','え']);
 console.log(`Checked ${result.count} scripted lines for kinsoku; full-width row ${result.previous} → ${result.current} characters`);
}
async function checkScene(page){
 await start(page);
 const saves={};
 await page.evaluate(()=>say([['サイジ','通常どおり、行の幅と禁則処理を確かめる。','思案']]));
 await checkWrapping(page);
 await drain(page);
 assert(await normalCast(page));

 await clickInspect(page,'机');
 assert.equal(await entry(page,'机').getAttribute('data-examined'),'true');
 assert.equal(await entry(page,'配置図').getAttribute('data-examined'),'true');
 await clickInspect(page,'作品棚');
 assert.equal(await entry(page,'机').getAttribute('data-examined'),null);
 await clickInspect(page,'配置図');
 assert.equal(await entry(page,'机').getAttribute('data-examined'),'true');
 assert.equal(await entry(page,'配置図').getAttribute('data-examined'),'true');
 await clickInspect(page,'ナカコのスケッチブック');
 assert.equal(await entry(page,'ナカコのスケッチブック').getAttribute('data-examined'),'true');

 saves.mail=await snapshot(page);
 await page.locator('#mailToast').click();
 assert(await page.locator('#notebook.nb-direct-mail .nb-mail-body').isVisible());
 assert(await page.locator('#nbTabs').isHidden());
 assert(await page.locator('#dialogue').isHidden());
 assert.equal(await page.evaluate(()=>mailCurrent),'mail-nakako-01');
 assert.equal(await page.evaluate(()=>Notebook.unread(state).length),0);
 await page.keyboard.press('Escape');
 assert(await page.locator('#notebook').isHidden());

 await move(page,'旧校舎廊下');
 saves.board=await snapshot(page);
 await command(page,'investigate');
 assert.equal(await entry(page,'当番表').count(),0);
 await entry(page,'掲示板').click();await waitCommandMotion(page);
 assert.equal(await text(page),'掲示板に、クロ研の当番表が貼ってある。');
 await drain(page);
 assert.deepEqual(await page.locator('#commandChildren button').allTextContents(),['掲示板','扉','肖像画','当番表','戻る']);
 await select(page,'investigate','当番表');
 assert((await text(page)).startsWith('クロ研の当番表だ。'));await drain(page);
 assert.equal(await page.evaluate(()=>state.flags.dutyChecked),false);
 await openCommandList(page,'investigate');assert.equal(await entry(page,'当番表').getAttribute('data-examined'),'true');

 await select(page,'listen','ナカコ');
 while(await page.evaluate(()=>state.dialogue[state.lineIndex]?.[0])!=='ナカコ')await next(page);
 assert.equal(await page.locator('#speaker img').getAttribute('src'),'assets/ui/name-nakako.png');
 await page.locator('#speaker img').evaluate(el=>el.decode());
 assert(await page.locator('#speaker img').evaluate(el=>el.naturalWidth===1774));
 await shot(page,'03-nakako-name');
 await drain(page);
 assert(await normalCast(page));
 await command(page,'investigate');
 await openCommandList(page,'investigate');assert.equal(await entry(page,'当番表').getAttribute('data-examined'),null);
 await entry(page,'当番表').click();await waitCommandMotion(page);
 assert.equal(await page.evaluate(()=>state.flags.dutyChecked),true);
 while(await page.evaluate(()=>state.lineIndex<state.dialogue.length-1))await next(page);
 assert.equal(await text(page),'ナカコは先に準備室へ走っていった。');
 await next(page);
 assert(!await page.evaluate(()=>visibleCharacterIds().includes('nakako')));
 await openCommandList(page,'investigate');assert.equal(await entry(page,'当番表').getAttribute('data-examined'),null);
 await entry(page,'当番表').click();await waitCommandMotion(page);
 assert.equal(await text(page),'先週のあの日の当番は、オカボーだ。');await drain(page);

 const converted=await page.evaluate(()=>{
  const old=Saves.snapshot(state,textSettings);
  delete old.progress.recordRevision;
  old.progress.examined={'classroom:desk:机':[1],'classroom:desk:配置図':[0],'corridor:notice:当番表':[0,1]};
  old.progress.listened={'classroom:nakako':[0,1,2,3]};
  old.progress.commandOrder={'corridor:investigate':['["extra","notice","当番表"]']};
  old.progress.commandSeen=structuredClone(old.progress.commandOrder);
  return Saves.validate(old).progress;
 });
 assert.deepEqual(converted.examined,{'classroom:desk':[1,0],'corridor:dutyRoster':[0,2]});
 assert.deepEqual(converted.listened,{'classroom:nakako':[0,1,2]});
 assert.deepEqual(converted.commandSeen,{'corridor:investigate':['["extra","dutyRoster","当番表"]']});

 await move(page,'美術準備室');
 for(const name of ['窓','ドア','床','作品棚'])await clickInspect(page,name);
 await select(page,'investigate','オカボーのスケッチブック');await drain(page);await page.keyboard.press('Escape');await waitCommandMotion(page);await page.locator('[data-command=deduce]').click();await page.waitForFunction(()=>state.mode==='dialogue');await drain(page);
 for(let i=0;i<4;i++){
  await page.waitForFunction(()=>state.mode==='deduction');
  const title=await page.locator('#panelTitle .deduce-question-strip').allTextContents();
  assert.equal(title.join(''),scenario.questions[i].q);
  if(i){
   assert(await page.locator('#dialogue').isHidden());
   assert.equal(await text(page),'');
   assert(await normalCast(page));
  }
  assert.equal(await page.locator('#nakakoCard').evaluate(el=>getComputedStyle(el).opacity),'1');
  if(out)await page.waitForTimeout(260);
  await shot(page,'04-question-'+(i+1));
  const correct=scenario.questions[i].correct;
  await page.locator('.deduction-choice').nth(correct).click();
  await page.waitForFunction(()=>state.mode==='dialogue');
  if(i===0){
   while(await page.evaluate(()=>state.dialogue[state.lineIndex]?.[0])!=='ナカコ')await next(page);
   assert.equal(await page.locator('#nakakoCard .character-body').evaluate(el=>getComputedStyle(el).filter),'brightness(1)');
   assert.equal(await page.locator('#saijiCard .character-body').evaluate(el=>getComputedStyle(el).filter),'brightness(0.62)');
  }
  if(i===0)await page.emulateMedia({reducedMotion:'no-preference'});
  await drain(page);
  if(i===0){
   await page.waitForFunction(()=>state.mode==='deduction');
   await page.emulateMedia({reducedMotion:'reduce'});
  }
 }
 await page.waitForFunction(()=>state.mode==='deduction');
 const headings=page.locator('.answer-headings .deduce-question-strip');
 assert.deepEqual(await headings.allTextContents(),['A：誰が','B：どうして','C：何をした']);
 assert((await headings.evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).backgroundColor))).every(color=>color==='rgb(251, 250, 246)'));
 if(out)await page.waitForTimeout(260);
 await shot(page,'04-question-5');
 if(out)await headings.last().locator('..').screenshot({path:path.join(out,'05-question-5-headings.png')});
 for(let i=0;i<3;i++){
  await page.locator('.answer-slot').nth(i).click();
  const group=scenario.questions[4].groups[i];
  await page.locator('.answer-option').getByText(group.opts[group.correct],{exact:true}).click();
 }
 await page.locator('.answer-confirm').click();
 await page.waitForFunction(()=>state.mode==='dialogue');
 while(await page.evaluate(()=>state.dialogue[state.lineIndex]?.[0])!=='ナカコ')await next(page);
 if(out)await page.waitForTimeout(260);
 await shot(page,'06-nakako-hears-the-truth');
 while(!(await text(page)).startsWith('ナカコが言ってただろ。')){
  assert.equal(await page.evaluate(()=>state.mode),'dialogue');
  await next(page);
 }
 const geometry=await page.evaluate(()=>{
  const range=document.createRange();range.selectNodeContents($('line'));
  const line=range.getBoundingClientRect(),body=$('messageBody').getBoundingClientRect();
  return {right:line.right<=body.right,bottom:line.bottom<=body.bottom,
   lines:$('line').textContent.split('\n'),font:getComputedStyle($('line')).fontSize};
 });
 assert(geometry.right&&geometry.bottom);
 assert.equal(geometry.font,'31px');
 console.log('Ending line lengths:',geometry.lines.map(line=>Array.from(line).length));
 await shot(page,'07-ending-wrap');
 await drain(page);
 const ending=page.locator('#panel.ending-card');
 await ending.getByRole('button',{name:'調査にもどる'}).click();
 assert(await normalCast(page));
 assert(await page.evaluate(()=>state.notebook.received.includes('mail-nakako-02')));
 await command(page,'investigate');
 assert.equal(await entry(page,'オカボーのスケッチブック').getAttribute('data-examined'),null);
 await clickInspect(page,'オカボーのスケッチブック');
 await clickInspect(page,'作品棚');
 const marks=await page.locator('#commandChildren button:not(.command-back)').evaluateAll(nodes=>nodes.map(el=>[el.textContent,el.dataset.examined]));
 assert(marks.every(([,mark])=>mark==='true'),JSON.stringify(marks));
 await shot(page,'08-investigation-checkmarks');
 return saves;
}
async function record(browser,name,saved,play){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nakako-scene4-'));
 const context=await browser.newContext({viewport,reducedMotion:'reduce',recordVideo:{dir:tmp,size:viewport}});
 try{
  const page=await context.newPage();
  await start(page);
  await page.evaluate(saved=>restoreSave(saved),saved);
  await page.waitForFunction(()=>$('scene').dataset.lighting===state.room+':yu'&&$('scene').dataset.lightingStatus==='ready');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(400);
  await play(page);
  const video=page.video();
  await context.close();
  await video.saveAs(path.join(out,name+'.webm'));
 }finally{
  await context.close();
  fs.rmSync(tmp,{recursive:true,force:true});
 }
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  if(out)fs.mkdirSync(out,{recursive:true});
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const saves=await checkScene(page);
  assert.deepEqual(errors,[]);await page.close();
  if(out){
   await record(browser,'01-duty-roster-paper',saves.board,async page=>{
    await command(page,'investigate');await page.waitForTimeout(650);
    await entry(page,'掲示板').click();await waitCommandMotion(page);await page.waitForTimeout(900);
    await drain(page);
    const paper=entry(page,'当番表');
    assert.equal(await paper.evaluate(el=>getComputedStyle(el.querySelector('.command-discovery')).animationDuration),'0.5s');
    await page.waitForFunction(()=>document.querySelector('.new-command-settled')?.textContent==='当番表');
    await page.waitForTimeout(550);
   });
   await record(browser,'02-open-phs',saves.mail,async page=>{
    await page.locator('#mailToast').click();
    assert(await page.locator('.nb-mail-body').isVisible());
    await page.waitForTimeout(1500);
   });
  }
  console.log('PASS: roster, direct PHS, wrapping, closed move lists, Nakako name, shared and item checkmarks, neutral expressions, and all five deduction questions');
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});

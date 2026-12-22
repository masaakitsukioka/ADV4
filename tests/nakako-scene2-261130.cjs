const {waitCommandMotion,openCommandList,readCommandResult}=require('./command-test-helpers.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const scenario = require('../data/scenario.json');

const url = process.env.ADV_URL || 'http://127.0.0.1:8786/';
const out = process.env.OUT;
const viewport = {width:1920, height:1080};
const root = openCommandList;
const entry = (page, label) => page.locator('#commandChildren button').filter({hasText:new RegExp('^' + label + '$')});
async function select(page, kind, label) {
 await root(page, kind);
 await entry(page, label).click();await waitCommandMotion(page);
}
const next = page => page.evaluate(() => advance());
const drain = readCommandResult;
async function start(page) {
 await page.goto(url);
 await page.evaluate(() => document.fonts.ready);
 await page.getByRole('button',{name:'最初から',exact:true}).click();
 await page.evaluate(() => {textSettings.index=3;});
 for(let i=0;i<3;i++)await page.locator('#openingNext').click();
 await page.waitForFunction(() => state.mode==='dialogue');
 await drain(page);
 await page.waitForFunction(()=>state.mode==='exploration'&&$('saijiCard').getBoundingClientRect().width>0);
}
async function shot(page, file) {
 if(!out)return;
 await page.waitForTimeout(350);
 assert.equal(await page.evaluate(()=>$('game').scrollTop),0);
 await page.screenshot({path:path.join(out,file+'.png')});
}
async function checkCast(page, ids, speaker) {
 const cast = await page.evaluate(() => visibleCharacterIds().map(id => {
  const card=$(id+'Card');
  return {
   id, opacity:getComputedStyle(card).opacity,
   shade:getComputedStyle(card.querySelector('.character-body')).filter,
   outline:getComputedStyle(card).filter,
   left:card.offsetLeft,
  };
 }));
 assert.deepEqual(cast.map(actor=>actor.id),ids);
 for(const actor of cast){
  assert.equal(actor.opacity,'1');
  assert.equal(actor.shade,`brightness(${!speaker||speaker===actor.id?1:.62})`);
  assert.match(actor.outline,/drop-shadow\(rgb\(255, 255, 255\)/);
 }
 assert.equal(cast.find(actor=>actor.id==='saiji').left,1200);
 if(ids.includes('nakako'))assert.equal(cast.find(actor=>actor.id==='nakako').left,1555);
}
async function listShot(page, file, expected) {
 const data=await page.evaluate(() => {
  const edge=$('commandDetail').getBoundingClientRect().right;
  return [...$('commandChildren').querySelectorAll('button')].map(button=>{
   const style=getComputedStyle(button), ink=button.querySelector('.command-ink');
   return {text:button.getAttribute('aria-label'),lines:ink?(ink.querySelectorAll('.command-row').length||1):1,nowrap:style.whiteSpace,
    height:button.offsetHeight,right:button.getBoundingClientRect().right,edge};
  });
 });
 assert.deepEqual(data.map(row=>row.text),[...expected,'戻る']);
 assert(data.every(row=>row.lines===(row.text.endsWith('スケッチブック')?2:1)&&row.nowrap==='nowrap'&&(row.lines===2?row.height>=70&&row.height<=80:row.height<=62)&&row.right<=row.edge+1),JSON.stringify(data));
 await shot(page,file);
}

async function checkScene(page) {
 const regular=['haruki','saiji'], all=[...regular,'nakako'];
 await start(page);
 await checkCast(page,regular);
 await shot(page,'01-prep-exploration');
 await select(page,'investigate','机');
 await checkCast(page,regular,'haruki');
 await shot(page,'02-prep-haruki');
 await drain(page);
 await select(page,'investigate','作品棚');await drain(page);
 await select(page,'investigate','配置図');
 while(await page.evaluate(()=>state.dialogue[state.lineIndex]?.[0])!=='サイジ'){
  assert.equal(await page.evaluate(()=>state.mode),'dialogue');
  await next(page);
 }
 await checkCast(page,regular,'saiji');
 await shot(page,'03-prep-saiji');
 await drain(page);
 await root(page,'move');
 await listShot(page,'06-list-move',['旧校舎廊下']);
 await entry(page,'旧校舎廊下').click();await waitCommandMotion(page);
 await checkCast(page,all);
 await drain(page);
 await checkCast(page,all);
 await shot(page,'04-corridor-exploration');

 await select(page,'investigate','掲示板');
 assert.equal((await page.locator('#line').innerText()).replace(/\n/g,''),'掲示板に、クロ研の当番表が貼ってある。');
 await drain(page);
 assert.equal(await page.evaluate(()=>state.flags.dutyChecked),false);
 await root(page,'listen');
 await listShot(page,'07-list-listen',['ナカコ']);
 await entry(page,'ナカコ').click();await waitCommandMotion(page);
 while(await page.evaluate(()=>state.dialogue[state.lineIndex][0])!=='ナカコ')await next(page);
 await checkCast(page,all,'nakako');
 await shot(page,'05-corridor-nakako');
 await drain(page);
 assert.equal(await page.evaluate(()=>state.flags.okaboWordHeard),true);

 await select(page,'investigate','当番表');await drain(page);
 assert.equal(await page.evaluate(()=>state.flags.dutyChecked),true);
 await root(page,'investigate');await listShot(page,'09-list-corridor',['掲示板','扉','肖像画','当番表']);
 await root(page,'search');await listShot(page,'10-list-search',['ナカコ','オカボー','犯人']);
 await root(page,'show');await listShot(page,'11-list-show',['ナカコのスケッチブック']);

 const legacy=await page.evaluate(()=>{
  const record=Saves.snapshot(state,textSettings);
  delete record.progress.flags.okaboWordHeard;delete record.progress.recordRevision;
  record.progress.examined['classroom:desk:モチーフの配置図']=record.progress.examined['classroom:desk'];
  record.progress.examined['corridor:notice:クロ研の当番表']=record.progress.examined['corridor:dutyRoster'];
  delete record.progress.examined['classroom:desk'];
  delete record.progress.examined['corridor:dutyRoster'];delete record.progress.examined['corridor:notice'];
  restoreSave(record);
  const migrated=Saves.validate(record).progress;
  record.progress.flags.dutyChecked=false;
  return {heard:migrated.flags.okaboWordHeard, early:Saves.validate(record).progress.flags.okaboWordHeard,
   desk:state.examined['classroom:desk'], notice:state.examined['corridor:dutyRoster']};
 });
 assert.deepEqual(legacy,{heard:true,early:false,desk:[1,0],notice:[0]});
 await root(page,'investigate');
 assert.equal(await entry(page,'当番表').getAttribute('data-examined'),null);
 await entry(page,'当番表').click();await waitCommandMotion(page);await drain(page);
 assert.equal(await entry(page,'当番表').getAttribute('data-examined'),'true');
 await select(page,'move','美術準備室');
 await checkCast(page,all);
 await root(page,'show');
 await entry(page,'ナカコのスケッチブック').click();await waitCommandMotion(page);
 await listShot(page,'12-list-recipient',['ナカコ']);
 await select(page,'investigate','作品棚');await drain(page);
 await root(page,'investigate');
 await listShot(page,'08-list-prep',['机','作品棚','窓','ドア','床','配置図','ナカコのスケッチブック','オカボーのスケッチブック']);
 await root(page,'show');await listShot(page,'11-list-show',['ナカコのスケッチブック','オカボーのスケッチブック']);

 await select(page,'investigate','オカボーのスケッチブック');await drain(page);await page.keyboard.press('Escape');await waitCommandMotion(page);await page.locator('[data-command=deduce]').click();await page.waitForFunction(()=>state.mode==='dialogue');await drain(page);
 for(let i=0;i<4;i++){
  await page.waitForFunction(()=>state.mode==='deduction');
  const answer=await page.evaluate(()=>questions[state.deductionStep].correct);
  await page.locator('.deduction-choice').nth(answer).click();
  await page.waitForFunction(()=>state.mode==='dialogue');
  await drain(page);
 }
 await page.waitForFunction(()=>state.mode==='deduction');
 for(let i=0;i<3;i++){
  await page.locator('.answer-slot').nth(i).click();
  const answer=await page.evaluate(i=>questions[4].groups[i].opts[questions[4].groups[i].correct],i);
  await page.locator('.answer-option').getByText(answer,{exact:true}).click();
 }
 await page.locator('.answer-confirm').click();
 await page.waitForFunction(()=>state.mode==='dialogue');
 const longest=scenario.ending.reduce((max,line)=>line[1].length>max[1].length?line:max);
 const opening=longest[1].slice(0,8);
 while(!(await page.evaluate(()=>state.dialogue[state.lineIndex]?.[1].replace(/\s/g,'')))?.startsWith(opening)){
  assert.equal(await page.evaluate(()=>state.mode),'dialogue');
  await next(page);
 }
 let remaining=longest[1].replace(/\s/g,'');
 let pages=0;
 while(remaining){
  const text=await page.evaluate(()=>state.dialogue[state.lineIndex][1].replace(/\s/g,''));
  assert(remaining.startsWith(text));
  remaining=remaining.slice(text.length);
  pages++;
  const geometry=await page.evaluate(()=>{
   const range=document.createRange();range.selectNodeContents($('line'));
   const text=range.getBoundingClientRect(), body=$('messageBody').getBoundingClientRect();
   return {textRight:text.right,textBottom:text.bottom,bodyRight:body.right,bodyBottom:body.bottom,
    font:getComputedStyle($('line')).fontSize};
  });
  assert(geometry.textRight<=geometry.bodyRight&&geometry.textBottom<=geometry.bodyBottom,JSON.stringify(geometry));
  assert.equal(geometry.font,'31px');
  await shot(page,'13-ending-longest-'+pages);
  await next(page);
 }
 console.log('Longest ending line:',pages,'page(s)');
}
async function recordScene(browser) {
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'nakako-scene2-'));
 const context=await browser.newContext({viewport,reducedMotion:'reduce',recordVideo:{dir:temporary,size:viewport}});
 try{
  const page=await context.newPage();
  await start(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(850);
  await select(page,'move','旧校舎廊下');
  const transition=await page.locator('#nakakoCard').evaluate(card=>getComputedStyle(card).transitionDuration);
  assert.equal(transition,'0.24s');
  while(await page.evaluate(()=>state.mode==='dialogue')){
   await page.waitForTimeout(1000);
   await next(page);
  }
  await page.waitForTimeout(800);
  const video=page.video();
  await context.close();
  await video.saveAs(path.join(out,'14-corridor-arrival.webm'));
 }finally{
  await context.close();
  fs.rmSync(temporary,{recursive:true,force:true});
 }
}
async function main() {
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  if(out)fs.mkdirSync(out,{recursive:true});
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await checkScene(page);
  assert.deepEqual(errors,[]);
  await page.close();
  if(out)await recordScene(browser);
  console.log('PASS: clue prerequisite and old checkmarks, room cast, speaker lighting, eight list items and ending pagination');
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});

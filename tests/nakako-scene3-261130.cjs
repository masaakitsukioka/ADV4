const {waitCommandMotion,openCommandList,readCommandResult}=require('./command-test-helpers.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {chromium} = require('playwright');
const scenario = require('../data/scenario.json');

const url = process.env.ADV_URL || 'http://127.0.0.1:8787/';
const out = process.env.OUT;
const viewport = {width:1920,height:1080};
const baseDesk = ['机','作品棚','窓','ドア','床'];
const regular = ['haruki','saiji'];
const fullCast = [...regular,'nakako'];
const root = openCommandList;
const entry = (page,label)=>page.locator('#commandChildren button').filter({hasText:new RegExp('^'+label+'$')});
const labels = page=>page.locator('#commandChildren button').allTextContents();
const cast = page=>page.evaluate(()=>visibleCharacterIds());
const drain = readCommandResult;
const next = page=>page.evaluate(()=>advance());
async function select(page,kind,label){
 await root(page,kind);
 await entry(page,label).click();await waitCommandMotion(page);
}
async function start(page){
 await page.goto(url);
 await page.evaluate(()=>document.fonts.ready);
 await page.getByRole('button',{name:'最初から',exact:true}).click();
 await page.evaluate(()=>{textSettings.index=3;});
 for(let i=0;i<3;i++)await page.locator('#openingNext').click();
 await page.waitForFunction(()=>state.mode==='dialogue');
 await drain(page);
 await page.waitForFunction(()=>state.mode==='exploration'&&$('saijiCard').getBoundingClientRect().width>0);
}
const sceneReady = page=>page.waitForFunction(()=>{
 const scene=$('scene');
 return scene.style.backgroundImage!=='none'&&scene.dataset.lighting===state.room+':yu'&&scene.dataset.lightingStatus==='ready';
});
const snapshot = page=>page.evaluate(()=>Saves.snapshot(state,textSettings));
async function waitForNewPaper(page,label){
 const button=entry(page,label);
 assert(await button.evaluate(el=>el.classList.contains('new-command-paper')));
 await button.evaluate(async el=>{
  const animation=el.getAnimations({subtree:true}).find(animation=>animation.animationName==='newCommandPaper');
  if(!animation)throw Error('missing new paper animation');
  await animation.finished;
 });
 await page.waitForFunction(label=>[...$('commandChildren').children].some(el=>
  el.textContent===label&&el.classList.contains('new-command-settled')),label);
}
async function checkSearch(page,expected){
 await select(page,'search','ナカコ');
 const lines=await page.evaluate(()=>state.dialogue.map(([speaker,line])=>[speaker,line.replace(/\s/g,'')]));
 assert.deepEqual(lines,expected.map(([speaker,line])=>[speaker,line.replace(/\s/g,'')]));
 await drain(page);
}
async function checkScene(page){
 const saves={};
 const nakako=scenario.commands.people.find(person=>person.name==='ナカコ');
 await start(page);
 saves.desk=await snapshot(page);
 assert.deepEqual(await cast(page),regular);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await root(page,'investigate');
 assert.deepEqual(await labels(page),[...baseDesk,'戻る']);
 await entry(page,'机').click();await waitCommandMotion(page);await drain(page);
 assert.deepEqual(await labels(page),[...baseDesk,'配置図','戻る']);
 await waitForNewPaper(page,'配置図');
 await root(page,'investigate');
 assert.equal(await entry(page,'配置図').evaluate(el=>el.classList.contains('new-command-paper')),false);
 await page.evaluate(()=>{
  Saves.write(1,Saves.snapshot(state,textSettings));
  restoreSave(Saves.read(1));
 });
 await root(page,'investigate');
 assert.equal(await entry(page,'配置図').evaluate(el=>el.classList.contains('new-command-paper')),false);

 await page.emulateMedia({reducedMotion:'reduce'});
 await select(page,'investigate','作品棚');await drain(page);
 assert.deepEqual(await labels(page),[...baseDesk,'配置図','ナカコのスケッチブック','戻る']);
 const reduced=await entry(page,'ナカコのスケッチブック').evaluate(el=>({
  animations:el.getAnimations().filter(a=>a.playState==='running').length,pending:el.classList.contains('new-command-paper'),
  seen:state.commandSeen['classroom:investigate'].includes(el.dataset.entryKey),
 }));
 assert.deepEqual(reduced,{animations:0,pending:false,seen:true});
 await checkSearch(page,nakako.searchLines.elsewhere.corridor);
 await select(page,'investigate','配置図');await drain(page);
 await select(page,'move','旧校舎廊下');await drain(page);
 await checkSearch(page,nakako.searchLines.here);
 await select(page,'listen','ナカコ');await drain(page);
 assert.equal(await entry(page,'ナカコ').getAttribute('data-examined'),'true');
 saves.corridor=await snapshot(page);

 await select(page,'investigate','掲示板');await drain(page);
 await select(page,'investigate','当番表');
 assert.deepEqual(await cast(page),fullCast);
 assert.equal(await page.evaluate(()=>state.flags.dutyChecked),true);
 while(await page.evaluate(()=>state.lineIndex<state.dialogue.length-1))await next(page);
 assert.equal((await page.locator('#line').innerText()).replace(/\s/g,''),'ナカコは先に準備室へ走っていった。');
 assert.deepEqual(await cast(page),fullCast);
 await next(page);
 assert.deepEqual(await cast(page),regular);
 assert.equal(await page.locator('#nakakoCard').evaluate(el=>getComputedStyle(el).visibility),'hidden');
 await root(page,'listen');
 assert.equal((await page.locator('#line').innerText()).replace(/\s/g,''),'ここには誰もいない。');await drain(page);
 await select(page,'show','ナカコのスケッチブック');
 assert.equal((await page.locator('#line').innerText()).replace(/\s/g,''),'ここには見せる相手がいない。');await drain(page);
 await checkSearch(page,nakako.searchLines.elsewhere.classroom);
 saves.departure=await snapshot(page);

 const migrated=await page.evaluate(()=>{
  const old=Saves.snapshot(state,textSettings);
  delete old.progress.recordRevision;delete old.progress.commandOrder;delete old.progress.commandSeen;
  old.progress.listened={'corridor:nakako':[6,5,4,3]};
  old.progress.room='classroom';
  restoreSave(old);
  return state.listened;
 });
 assert.deepEqual(migrated,{'corridor:nakako':[2,1,0]});
 assert.deepEqual(await cast(page),fullCast);
 await checkSearch(page,nakako.searchLines.here);
 await select(page,'move','旧校舎廊下');
 assert.deepEqual(await cast(page),regular);
 await select(page,'move','美術準備室');
 assert.deepEqual(await cast(page),fullCast);
 if(out){
  await sceneReady(page);
  await page.screenshot({path:path.join(out,'04-preparation-room.png')});
 }
 await root(page,'listen');
 assert.deepEqual(await labels(page),['ナカコ','戻る']);
 assert.equal(await entry(page,'ナカコ').getAttribute('data-examined'),null);
 await entry(page,'ナカコ').click();await waitCommandMotion(page);await drain(page);
 assert.equal(await entry(page,'ナカコ').getAttribute('data-examined'),'true');
 await select(page,'show','ナカコのスケッチブック');
 assert.deepEqual(await labels(page),['ナカコ','戻る']);
 await entry(page,'ナカコ').click();await waitCommandMotion(page);await drain(page);
 await select(page,'investigate','作品棚');await drain(page);
 assert.deepEqual(await labels(page),[...baseDesk,'配置図','ナカコのスケッチブック','オカボーのスケッチブック','戻る']);
 return saves;
}
async function record(browser,file,saved,play){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nakako-scene3-'));
 const context=await browser.newContext({viewport,reducedMotion:'reduce',recordVideo:{dir:tmp,size:viewport}});
 try{
  const page=await context.newPage();
  await start(page);
  await page.evaluate(saved=>restoreSave(saved),saved);
  await sceneReady(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(500);
  await play(page);
  await page.waitForTimeout(700);
  const video=page.video();
  await context.close();
  await video.saveAs(path.join(out,file+'.webm'));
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
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const saves=await checkScene(page);
  assert.deepEqual(errors,[]);
  await page.close();
  if(out){
   await record(browser,'01-layout-paper',saves.desk,async page=>{
    await root(page,'investigate');await page.waitForTimeout(950);
    await entry(page,'机').click();await waitCommandMotion(page);await page.waitForTimeout(950);
    await drain(page);
    await waitForNewPaper(page,'配置図');
   });
   await record(browser,'02-nakako-listen-paper',saves.departure,async page=>{
    await select(page,'move','美術準備室');
    await sceneReady(page);
    await page.waitForTimeout(500);
    await root(page,'listen');
    await waitForNewPaper(page,'ナカコ');
   });
   await record(browser,'03-nakako-leaves-corridor',saves.corridor,async page=>{
    await select(page,'investigate','掲示板');await drain(page);
 await select(page,'investigate','当番表');
    while(await page.evaluate(()=>state.mode==='dialogue')){
     await page.waitForTimeout(850);await next(page);
    }
    await page.locator('#nakakoCard').waitFor({state:'hidden'});
   });
  }
  console.log('PASS: discovery order, one-time and reduced-motion animation, save persistence, room transfer, search, listening and showing');
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});

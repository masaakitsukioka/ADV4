const {waitCommandMotion,openCommandList,readCommandResult}=require('./command-test-helpers.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const output = process.env.OUT;
const url = process.env.ADV_URL || 'http://127.0.0.1:8777/';
const nakako = 'ナカコ';
const nakakoBook = 'ナカコのスケッチブック';
const okaboBook = 'オカボーのスケッチブック';
const expressions = {
 '怒り':'angry', '落ち込み':'down', '呆れ':'annoyed', '自信':'confident',
 '思案':'thinking', '通常':'normal', '笑顔':'smile', '驚き':'surprised',
 '激怒':'rage', '泣きそう':'teary',
};
const seen = new Set();

async function start(page) {
 await page.goto(url);
 await page.evaluate(() => document.fonts.ready);
 await page.getByRole('button', {name:'最初から', exact:true}).click();
 await page.evaluate(() => { textSettings.index = 3; });
 for (let i = 0; i < 3; i++) await page.locator('#openingNext').click();
 await page.waitForFunction(() => state.mode === 'dialogue');
 await drain(page);
}
const command = openCommandList;
const entry = (page, name) => page.locator('#commandChildren button').filter({hasText:new RegExp('^' + name + '$')});
async function select(page, kind, name) {
 await command(page, kind);
 await entry(page, name).click();await waitCommandMotion(page);
}
const drain = readCommandResult;
async function screenshot(page, name) {
 if (output && name) {
  await page.waitForTimeout(350);
  await page.screenshot({path:path.join(output, name + '.png')});
 }
}
async function dialogue(page, lines, capture = () => null, record = false) {
 const actual = await page.evaluate(() => state.dialogue);
 // The renderer may split a single line across multiple message pages.
 const joined = dialogue => dialogue.reduce((result, [speaker, text, tag = '通常']) => {
  const line = text.replace(/\s/g, '');
  const previous = result.at(-1);
  if (previous?.[0] === speaker && previous[2] === tag) previous[1] += line;
  else result.push([speaker, line, tag]);
  return result;
 }, []);
 assert.deepEqual(joined(actual), joined(lines));
 const captured = new Set();
 for (const [speaker, , tag] of actual) {
  const cast = await page.evaluate(() => visibleCharacterIds());
  assert(cast.includes('saiji'));
  if (speaker === nakako) {
   assert(cast.includes('nakako'));
   const mood = expressions[tag];
   assert(mood, tag);
   await page.waitForFunction(mood => $('nakakoArt').dataset.shown?.endsWith('nakako_' + mood + '.png'), mood);
   seen.add(tag);
   const file = capture(tag);
   if (!captured.has(file)) {
    await screenshot(page, file);
    captured.add(file);
   }
  }
  const animation = (record && tag === '怒り') ? 'brow' : tag === '泣きそう' ? 'wet' : null;
  if (speaker === nakako && animation) {
   await page.waitForFunction(animation => {
    const canvas = $('nakakoTalk');
    return canvas.dataset.animation === animation && !canvas.classList.contains('hidden');
   }, animation);
  }
  if (record) await page.waitForTimeout(950);
  await page.evaluate(() => advance());
 }
 await page.waitForFunction(() => state.mode === 'exploration');
 assert(await page.evaluate(() => visibleCharacterIds().includes('saiji')));
}

const scenario = require('../data/scenario.json');
const corridor = scenario.rooms.corridor;
const person = corridor.occupants[0];
const listenEvent = id => [person,...scenario.rooms.classroom.occupants].flatMap(occupant=>occupant.events).find(event => event.id === 'nakako-' + id);
const mark = async page => {await openCommandList(page,'listen');return entry(page,nakako).getAttribute('data-examined')};
const set = (page, flags) => page.evaluate(flags => { Object.assign(state.flags, flags); render(); }, flags);

async function firstEntry(page, record) {
 if (record) await page.waitForTimeout(600);
 await select(page, 'move', '旧校舎廊下');
 await dialogue(page, corridor.onEnter[0].lines,
  tag => record ? '01-first-' + expressions[tag] : null, record);
 assert.deepEqual(await page.evaluate(()=>visibleCharacterIds()), ['haruki','saiji','nakako']);
 assert(await page.evaluate(() => state.completedEvents['corridor-first']));
}
async function checkCommands(page) {
 await command(page, 'listen');
 assert.equal(await page.locator('#line').innerText().then(text => text.replace(/\s/g, '')), 'ここには誰もいない。');
 await drain(page);
 const search = scenario.commands.people.find(person => person.name === nakako);
 await select(page, 'search', nakako);
 await dialogue(page, search.searchLines.elsewhere.corridor);
 await firstEntry(page, false);
 await select(page, 'search', nakako);
 await dialogue(page, search.searchLines.here);
 await select(page, 'move', '美術準備室');
 await select(page, 'move', '旧校舎廊下');
 assert.equal(await page.evaluate(() => state.mode), 'exploration');

 for (const [number, id, flags] of [
  [1, 'first', {}], [2, 'found', {sketchFound:true}], [3, 'layout', {layoutChecked:true}],
  [4, 'duty', {dutyChecked:true}], [5, 'solved', {okaboChecked:true}],
 ]) {
  await set(page, flags);
  if(id==='duty')await select(page,'move','美術準備室');
  await command(page, 'listen');
  assert.equal(await mark(page), null, id);
  await entry(page, nakako).click();await waitCommandMotion(page);
  await dialogue(page, listenEvent(id).lines, () => '02-listen-' + number + '-' + id);
  assert.equal(await mark(page), 'true', id);
 }
 assert.equal(await page.evaluate(() => {
  const old = Saves.snapshot(state, textSettings);
  delete old.progress.flags.nakakoPromised;
  restoreSave(old);
  return state.flags.nakakoPromised;
 }), false);

 await page.evaluate(([first, second]) => {
  state.inventory = [first, second];
  state.flags.okaboChecked = false;
  render();
 }, [nakakoBook, okaboBook]);
 const show = async (item, variant, file, expression) => {
  await select(page, 'show', scenario.commandLabels.items[item].replace('\n',''));
  await entry(page, nakako).click();await waitCommandMotion(page);
  await dialogue(page, person.showItems[item][variant].lines, tag => tag === expression ? file : null);
 };
 await page.emulateMedia({reducedMotion:'no-preference'});
 await show(nakakoBook, 0, '03-show-nakako', '泣きそう');
 await page.emulateMedia({reducedMotion:'reduce'});
 await show(okaboBook, 2, '03-show-okabo-before', '通常');
 await set(page, {okaboChecked:true});
 await show(okaboBook, 1, '03-show-okabo-open', '激怒');

 await page.evaluate(() => {SCENARIO.deduction.requires.forEach(f=>state.flags[f]=true);startDeduction()});
 for (let i = 0; i < 4; i++) {
  await page.waitForFunction(() => state.mode === 'deduction');
  const correct = await page.evaluate(() => questions[state.deductionStep].correct);
  await page.locator('.deduction-choice').nth(correct).click();
  await page.waitForFunction(() => state.mode === 'dialogue');
  await drain(page);
 }
 await page.waitForFunction(() => state.mode === 'deduction');
 for (let i = 0; i < 3; i++) {
  await page.locator('.answer-slot').nth(i).click();
  const option = await page.evaluate(i => questions[4].groups[i].opts[questions[4].groups[i].correct], i);
  await page.locator('.answer-option').getByText(option, {exact:true}).click();
 }
 await page.locator('.answer-confirm').click();
 await page.waitForFunction(() => state.mode === 'dialogue');
 for(const [speaker,,tag] of await page.evaluate(()=>state.dialogue)){
  if(speaker===nakako)seen.add(tag);
 }
 await drain(page);
 await page.locator('#panel.ending-card').getByRole('button', {name:'調査にもどる'}).click();
 assert.equal(await page.evaluate(() => state.mode), 'exploration');
 const received = () => page.evaluate(() => state.notebook.received.filter(id => id === 'mail-nakako-02').length);
 assert.equal(await received(), 1);
 await command(page, 'listen');
 assert.equal(await mark(page), null);
 await entry(page, nakako).click();await waitCommandMotion(page);
 await dialogue(page, listenEvent('after-2').lines, ()=>'02-listen-6-after');
 assert.equal(await page.evaluate(() => state.flags.nakakoPromised), false);
 assert.equal(await mark(page), 'true');
 assert.equal(await received(), 1);
 await show(okaboBook, 0, '03-show-okabo-after', '思案');
 assert.deepEqual([...seen].sort(), Object.keys(expressions).sort());
}

async function run() {
 const browser = await chromium.launch({
  executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 });
 const viewport = {width:1920, height:1080};
 const errors = [];
 try {
  if (output) {
   fs.mkdirSync(output, {recursive:true});
   const videoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nakako-scene-'));
   const recording = await browser.newContext({viewport, reducedMotion:'reduce', recordVideo:{dir:videoDir, size:viewport}});
   try {
    const page = await recording.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await start(page);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await firstEntry(page, true);
    await page.waitForTimeout(700);
    const video = page.video();
    await recording.close();
    await video.saveAs(path.join(output, '05-first-meeting.webm'));
   } finally {
    await recording.close();
    fs.rmSync(videoDir, {recursive:true, force:true});
   }
  }
  const page = await browser.newPage({viewport, reducedMotion:'reduce'});
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  await checkCommands(page);
  assert.deepEqual(errors, []);
  console.log('PASS: first meeting, persistent room cast, search, six listening stages, checkmarks, all show variants, deduction return, promise mail, ten emotions and legacy save.');
 } finally {
  await browser.close();
 }
}

run().catch(error => { console.error(error); process.exitCode = 1; });

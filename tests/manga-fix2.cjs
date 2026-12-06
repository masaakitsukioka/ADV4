const {waitCommandMotion,openCommandList,readCommandResult}=require('./command-test-helpers.cjs');
const fs=require('fs'),path=require('path');
const output=process.env.OUT||path.resolve(__dirname,'../design/manga-fix2-20261110');fs.mkdirSync(output,{recursive:true});
require('./browser-harness.cjs')(async(page,assert)=>{
 const metrics={};
 const resting=()=>page.evaluate(()=>({paper:[...document.querySelectorAll('.manga-sheet')].map(e=>({display:getComputedStyle(e).display,rect:e.getBoundingClientRect().toJSON()})),actors:['haruki','saiji'].map(id=>({rect:$(id+'Card').getBoundingClientRect().toJSON(),animation:getComputedStyle($(id+'Card')).animationName,emotion:$(id+'Emotion').textContent})),text:$('line').textContent,speaker:$('speaker').textContent}));
 const initial=await resting();assert(initial.paper.every(p=>p.display!=='none'));assert(initial.actors.every(a=>a.animation==='none'));assert.equal(initial.text,'');
 await page.evaluate(()=>{textSettings.index=3;say([['サイジ','表情を保つ確認。','思案'],['ハルキ','次の話者。','納得']])});
 assert.equal(await page.evaluate(()=>$('saijiEmotion').textContent),'思案');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>$('saijiEmotion').textContent),'思案');assert.equal(await page.evaluate(()=>$('harukiEmotion').textContent),'納得');
 await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>state.mode),'exploration');const after=await resting();assert.equal(after.text,'');assert.equal(after.speaker,'');assert.deepEqual(after.paper,initial.paper);assert.deepEqual(after.actors.map(x=>x.rect),initial.actors.map(x=>x.rect));assert.deepEqual(after.actors.map(x=>x.emotion),['通常','通常']);
 metrics.permanentPaperAndActors=true;
 // A command button that retains focus must never consume dialogue Enter/Space.
 await page.locator('[data-command="chat"]').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'dialogue');
 await page.evaluate(()=>{textSettings.index=1;$('commandRoots').querySelector('button').focus();displayLine()});await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>typingDone),true);
 await page.evaluate(()=>$('commandRoots').querySelector('button').focus());const before=await page.evaluate(()=>state.lineIndex);await page.keyboard.press('Space');await page.waitForFunction(n=>state.lineIndex>n||state.mode==='exploration',before);assert(await page.evaluate(n=>state.lineIndex>n||state.mode==='exploration',before));
 await page.evaluate(()=>{textSettings.index=3;for(let i=0;i<200&&state.mode==='dialogue';i++)advance()});
 // Measure the normal typewriter with real time and no reduced-motion shortcut.
 assert.deepEqual(await page.evaluate(()=>textSettings.speeds),[60,26,13,0]);
 const start=Date.now();await page.evaluate(()=>{textSettings.index=1;say([['サイジ','よう。最終日だけは遅刻しないんだな。','思案']])});await page.waitForFunction(()=>typingDone);metrics.typingMs=Date.now()-start;assert(metrics.typingMs>=300&&metrics.typingMs<1200,`normal typing ${metrics.typingMs} ms`);await page.keyboard.press('Enter');
 await page.mouse.move(1300,100);await page.evaluate(()=>{resetCommandMotion();renderCommands()});await openCommandList(page,'investigate');
 assert.equal(await page.locator('#commandChildren .paper-selected').count(),1,'first item selected after opening');
 await page.locator('#commandChildren [data-target="window"]').click();await readCommandResult(page);
 assert.equal(await page.locator('#commandChildren [data-target="window"]').getAttribute('data-examined'),'true');
 assert.equal(await page.locator('#commandChildren [data-target="window"]').evaluate(e=>getComputedStyle(e,'::after').backgroundImage),'none');
 await page.locator('#commandChildren [data-target="shelf"]').click();await readCommandResult(page);
 assert(await page.evaluate(()=>state.examined['classroom:shelf']?.length>0),'shelf visit is recorded even when acquisition unlocks a new unread branch');
 // Use a fixed response to test when the listen checkmark is recorded.
 await page.evaluate(async()=>{room().occupants=[{id:'fix2-test',name:'部員',lines:[['サイジ','聞き取り確認。','思案'],['ハルキ','聞き終えた。','納得']]}];await chooseCommand('listen')});await waitCommandMotion(page);await page.locator('[data-listen-key]').click();assert.deepEqual(await page.evaluate(()=>state.listened),{});await readCommandResult(page);assert.equal(await page.locator('[data-listen-key]').getAttribute('data-examined'),'true');
 const saved=await page.evaluate(async()=>{const saved=Saves.snapshot(state,textSettings);Saves.write(1,saved);state.listened={};restoreSave(Saves.read(1));await chooseCommand('listen');return saved});assert.deepEqual(saved.progress.listened['classroom:fix2-test'],[0]);assert.equal(await page.locator('[data-listen-key]').getAttribute('data-examined'),'true');
 const legacy=await page.evaluate(()=>{const old=Saves.snapshot(state,textSettings);delete old.progress.listened;return Saves.validate(old).progress.listened});assert.deepEqual(legacy,{});
 const bad=await page.evaluate(()=>{let rejected=0;const original=Saves.snapshot(state,textSettings);for(const listened of [[],{'classroom:unknown':true},{'missing:fix2-test':true},{'classroom:fix2-test':false}]){const data=structuredClone(original);data.progress.listened=listened;try{Saves.validate(data)}catch(e){rejected++}}return rejected});assert.equal(bad,4);
 await page.evaluate(()=>{state.completedEvents['corridor-first']=true;moveTo('corridor')});assert.deepEqual(await page.evaluate(()=>[$('harukiEmotion').textContent,$('saijiEmotion').textContent]),['通常','通常']);
 await page.evaluate(()=>{startNewGame()});assert.deepEqual(await page.evaluate(()=>state.listened),{});
 fs.writeFileSync(path.join(output,'motion-checks.json'),JSON.stringify(metrics,null,2));
 console.log('PASS: permanent paper/actors; retained expressions; normal 26ms typing; stale command focus Enter/Space; per-item cutout transition; returns to base after dialogue; listener completion/save/legacy/validation; room/new-game reset');
},{motion:'no-preference',viewport:{width:1920,height:1080}}).catch(e=>{console.error(e);process.exitCode=1});

const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const context={window:{},console};vm.createContext(context);
for(const name of ['scenario','portraits','portrait-model','events','notebook-model','saves'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../data/'+name+'.js'),'utf8'),context);
const {PORTRAITS:P,SaikachiPortraits:M}=context.window,plain=v=>JSON.parse(JSON.stringify(v));
for(const [id,p] of Object.entries(P)){
 const r={hotspots:[...p.required.hotspots],techniques:[...p.required.techniques],done:true};
 assert(M.complete(id,r));assert(p.hotspots.filter(s=>s.optional).every(s=>!r.hotspots.includes(s.id)));
 assert.deepEqual(plain(M.validate({[id]:r},[p.card.id])),{portraits:{[id]:plain(r)},nameCards:[p.card.id]});
 const bad=[()=>M.validate({unknown:r},[]),()=>M.validate({[id]:{...r,hotspots:[]}},[p.card.id]),()=>M.validate({[id]:r},[]),()=>M.validate({[id]:{...r,techniques:['bad']}},[p.card.id]),()=>M.validate({[id]:{...r,hotspots:[r.hotspots[0],r.hotspots[0]]}},[p.card.id]),()=>M.validate({},[p.card.id]),()=>M.validate([],[])];
 bad.forEach(f=>assert.throws(f));
}
assert.equal(M.distance({box:[.4,.2,.6,.4]},.5,.3,600,600).gap,0);assert(M.distance({box:[.4,.2,.6,.4]},.61,.3,600,600).gap>0);
const cord=P['portrait-1father'].hotspots.find(s=>s.line);assert.equal(M.distance(cord,...M.center(cord),600,600*2048/1530).gap,0);assert(M.distance(cord,.4,.8,600,600*2048/1530).gap>0);
const p4=P['portrait-4school'],flower=p4.hotspots.find(s=>s.optional);assert.equal(M.hit(p4.hotspots,...M.center(flower),1).id,'4-1');assert.equal(M.hit(p4.hotspots,...M.center(flower),1,['4-1']).id,'4-2');
const scenario=context.window.SAIKACHI_SCENARIO,saves=context.window.SaikachiSaves.create(scenario,()=>({})),state={mode:'exploration',room:scenario.initial.room,flags:{...scenario.initial.flags},inventory:[],visits:{[scenario.initial.room]:1},completedEvents:{}};
let save=plain(saves.snapshot(state,{index:3,auto:false}));delete save.progress.portraits;delete save.progress.nameCards;assert.deepEqual(plain(saves.validate(save).progress.portraits),{});assert.deepEqual(plain(saves.validate(save).progress.nameCards),[]);
state.portraits={'portrait-4school':{hotspots:[...p4.required.hotspots],techniques:[...p4.required.techniques],done:true}};state.nameCards=[p4.card.id];state.flags[p4.doneFlag]=true;save=plain(saves.snapshot(state,{index:3,auto:false}));assert.equal(saves.validate(save).progress.portraits['portrait-4school'].done,true);
for(const mutate of [s=>s.progress.nameCards.push('forged'),s=>s.progress.portraits['portrait-4school'].hotspots=[],s=>s.progress.flags[p4.doneFlag]=false]){const bad=structuredClone(save);mutate(bad);assert.throws(()=>saves.validate(bad))}
assert(!scenario.deduction.requires.includes(p4.doneFlag));assert.equal(scenario.investigations['portrait-corridor'][0].portrait,'portrait-4school');console.log('PASS: normalized boxes/line distance, overlapping optional reward, required completion, save/card validation, old-save defaults, optional corridor detour');

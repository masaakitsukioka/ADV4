// 工程18: 手動セーブ3枠。描画やゲーム状態に副作用を持たない保存処理。
(function(global){
 'use strict';
 const FORMAT=1, PREFIX='saikachi.adv.save.';
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const safe=k=>!['__proto__','prototype','constructor'].includes(k);
 const fail=()=>{throw new Error('保存データの形式が正しくないか、このシナリオに対応していません。')};
 const commandLists=new Set(['move','listen','investigate','search','show','showRecipient']);
 function create(scenario,storageProvider){
  const flagTypes=new Map(Object.entries(scenario.initial.flags).map(([k,v])=>[k,typeof v]));
  const items=new Set(), events=new Set();
  function collect(value){
   if(!object(value)&&!Array.isArray(value))return;
   if(object(value.set))for(const [k,v] of Object.entries(value.set))flagTypes.set(k,typeof v);
   if(Array.isArray(value.give))value.give.forEach(i=>items.add(i));
   if(value.once&&value.id)events.add(value.id);
   Object.values(value).forEach(collect);
  }
  collect(scenario);
  for(const p of Object.values(global.PORTRAITS||{})){flagTypes.set(p.doneFlag,'boolean');for(const s of [...p.hotspots,...p.techniques])if(s.flag)flagTypes.set(s.flag,'boolean')}
  for(const t of Object.values(global.PORTRAIT_TECHNIQUES||{}))if(t.known)flagTypes.set(t.known,'boolean');
  if(global.PORTRAIT_TECHNIQUE_UNLOCK)flagTypes.set(global.PORTRAIT_TECHNIQUE_UNLOCK.seen,'boolean');
  for(const d of Object.values(global.NAME_DECKS||{}))flagTypes.set(d.doneFlag,'boolean');
  function validateCommandHistory(value){
   const history={};
   if(value===undefined)return history;
   if(!object(value))fail();
   for(const [scope,keys] of Object.entries(value)){
    const [room,kind,...rest]=scope.split(':');
    if(rest.length||!own(scenario.rooms,room)||!commandLists.has(kind)||!Array.isArray(keys)||
       keys.some(key=>typeof key!=='string'||!key)||new Set(keys).size!==keys.length)fail();
    history[scope]=[...keys];
   }
   return history;
  }
  function validate(data){
   if(!object(data)||data.format!==FORMAT||data.scenarioId!==scenario.meta.id||
      data.saveRevision!==scenario.meta.saveRevision||typeof data.savedAt!=='string'||
      !Number.isFinite(Date.parse(data.savedAt)))fail();
   const p=data.progress,settings=data.settings;
   if(!object(p)||typeof p.room!=='string'||!own(scenario.rooms,p.room)||!object(p.flags)||!object(p.visits)||
      !object(p.completedEvents)||!Array.isArray(p.inventory)||!object(settings))fail();
   const recordRevision=2,legacyRecords=p.recordRevision===undefined;
   if(!legacyRecords&&p.recordRevision!==recordRevision)fail();
   const flags={...scenario.initial.flags},visits={},completedEvents={},examined={},listened={};
   const commandOrder=validateCommandHistory(p.commandOrder),commandSeen=validateCommandHistory(p.commandSeen);
   if(legacyRecords){
    const from=JSON.stringify(['extra','notice','当番表']),to=JSON.stringify(['extra','dutyRoster','当番表']);
    for(const history of [commandOrder,commandSeen]){
     const keys=history['corridor:investigate'];
     if(keys)history['corridor:investigate']=[...new Set(keys.map(key=>key===from?to:key))];
    }
   }
   for(const [scope,keys] of Object.entries(commandSeen))if(keys.some(key=>!commandOrder[scope]?.includes(key)))fail();
   if(p.examined!==undefined&&!object(p.examined))fail();
   if(p.listened!==undefined&&!object(p.listened))fail();
   const discoveryFlags=new Set(scenario.commands?.discoveryFlags||[]);
   for(const key of Object.keys(scenario.initial.flags))if(!own(p.flags,key)&&!discoveryFlags.has(key)&&key!=='nakakoPromised'&&key!=='okaboWordHeard')fail();
   if(!own(p.flags,'okaboWordHeard')&&flagTypes.has('okaboWordHeard'))flags.okaboWordHeard=p.flags.layoutChecked===true&&p.flags.dutyChecked===true;
   const legacyDiscoveries={layoutSeen:!!p.flags.layoutChecked,noticeSeen:!!p.flags.dutyChecked,personNakako:!!p.flags.introSeen,personOkabo:!!(p.flags.layoutChecked||p.flags.dutyChecked||p.flags.okaboChecked),personCulprit:!!p.flags.introSeen};
   for(const key of discoveryFlags)if(!own(p.flags,key))flags[key]=legacyDiscoveries[key]||false;
   for(const [k,v] of Object.entries(p.flags)){
    if(!safe(k)||!flagTypes.has(k)||typeof v!==flagTypes.get(k)||
       !['boolean','string','number'].includes(typeof v)||
       (typeof v==='number'&&!Number.isFinite(v)))fail();
    flags[k]=v;
   }
   for(const [k,v] of Object.entries(p.visits)){
    if(!safe(k)||!own(scenario.rooms,k)||!Number.isSafeInteger(v)||v<0)fail();visits[k]=v;
   }
   if(!(visits[p.room]>=1))fail();
   for(const [k,v] of Object.entries(p.completedEvents)){
    if(!safe(k)||!events.has(k)||v!==true)fail();completedEvents[k]=true;
   }
   const selectionState={room:p.room,flags,visits,completedEvents,inventory:p.inventory};
   const addExamined=(key,indices)=>{examined[key]=[...new Set([...(examined[key]||[]),...indices])]};
   for(const [key,value] of Object.entries(p.examined||{})){
    const [roomId,storedId,label,...rest]=key.split(':');
    if(!safe(key)||!own(scenario.rooms,roomId)||!storedId||rest.length)fail();
    const room=scenario.rooms[roomId],legacyNotice=legacyRecords&&roomId==='corridor'&&storedId==='notice'&&own(scenario.investigations,'dutyRoster');
    const rosterLabel=legacyNotice&&(label==='当番表'||label==='クロ研の当番表');
    const id=rosterLabel?'dutyRoster':storedId;
    const item=id==='item'&&label&&own(scenario.items||{},label)?scenario.items[label]:null;
    const events=item?.events||(own(scenario.investigations,id)?scenario.investigations[id]:null);
    const base=(room.targets||[]).find(target=>target.id===id);
    const extra=(scenario.commands?.investigations||[]).find(target=>target.room===roomId&&target.target===id&&
     (!label||target.label===label||(id==='desk'&&label==='モチーフの配置図')||rosterLabel));
    if(!events||(!item&&!extra&&(!base||(label&&label!==base.name))))fail();
    const destination=roomId+':'+(item?'item:'+label:id);
    if(value===true){
     const event=global.SaikachiEvents.select(events,{...selectionState,room:roomId});
     if(event)addExamined(destination,[events.indexOf(event)]);
    }else{
     const limit=legacyNotice?2:events.length;
     if(!Array.isArray(value)||value.some(i=>!Number.isInteger(i)||i<0||i>=limit)||new Set(value).size!==value.length)fail();
     if(legacyNotice){
      if(!rosterLabel)addExamined('corridor:notice',value.length?[1]:[]);
      addExamined('corridor:dutyRoster',value.map(index=>index===0?0:2));
     }else addExamined(destination,value);
    }
   }
   for(const [key,value] of Object.entries(p.listened||{})){
    const parts=key.split(':');if(!safe(key)||parts.length!==2||!own(scenario.rooms,parts[0]))fail();
    const person=(scenario.rooms[parts[0]].occupants||[]).find(x=>(x.id||x.name)===parts[1]);if(!person)fail();
    const events=person.events||[{lines:person.lines}];
    if(value===true){const event=global.SaikachiEvents.select(events,{...selectionState,room:parts[0]});if(event)listened[key]=[events.indexOf(event)];}
    else {
     const oldCorridor=p.commandOrder===undefined&&key==='corridor:nakako'&&events[0]?.id==='nakako-layout';
     const oldClassroom=legacyRecords&&key==='classroom:nakako'&&events[0]?.id==='nakako-after-2';
     const limit=oldCorridor?7:oldClassroom?4:events.length;
     if(!Array.isArray(value)||value.some(i=>!Number.isInteger(i)||i<0||i>=limit)||new Set(value).size!==value.length)fail();
     // Earlier corridor saves recorded all seven replies in one list.
     const indices=oldCorridor?value.filter(i=>i>=4).map(i=>i-4):
      oldClassroom?value.filter(i=>i!==1).map(i=>i>1?i-1:i):value;
     if(!oldCorridor||indices.length)listened[key]=[...indices];
    }
   }
   if(p.inventory.some(i=>typeof i!=='string'||!items.has(i))||new Set(p.inventory).size!==p.inventory.length)fail();
   const owned=global.SaikachiNames?global.SaikachiNames.validateCards(p.nameCards===undefined?[]:p.nameCards,flags,p.inventory):p.nameCards;
   const nameProgress=global.SaikachiNames?global.SaikachiNames.validate(p.nameDeduction,p.completedNames,owned,flags):{nameDeduction:null,completedNames:[]};
   for(const [id,d] of Object.entries(global.NAME_DECKS||{})){if(nameProgress.completedNames.includes(id)){if(flags[d.doneFlag]===false)fail();flags[d.doneFlag]=true}else if(flags[d.doneFlag])fail()}
   const portraitProgress=global.SaikachiPortraits?global.SaikachiPortraits.validate(p.portraits,owned):{portraits:{},nameCards:[]};
   for(const [id,portrait] of Object.entries(global.PORTRAITS||{})){const done=portraitProgress.portraits[id]?.done===true;if(flags[portrait.doneFlag]===true&&!done)fail();if(done){if(own(flags,portrait.doneFlag)&&flags[portrait.doneFlag]!==true)fail();flags[portrait.doneFlag]=true}}
   global.SaikachiPortraits?.syncFlags({flags,portraits:portraitProgress.portraits});
   const deductionStep=p.deductionStep;
   if(deductionStep!==undefined&&(!flags.okaboChecked||flags.deductionDone||!Number.isInteger(deductionStep)||deductionStep<0||deductionStep>=scenario.questions.length))fail();
   if(!Number.isInteger(settings.textSpeed)||settings.textSpeed<0||settings.textSpeed>3||typeof settings.auto!=='boolean'||(settings.sound!==undefined&&typeof settings.sound!=='boolean')||(settings.se!==undefined&&typeof settings.se!=='boolean')||(settings.bgm!==undefined&&typeof settings.bgm!=='boolean'))fail();
   return {format:FORMAT,scenarioId:data.scenarioId,saveRevision:data.saveRevision,savedAt:data.savedAt,
    progress:{recordRevision,...portraitProgress,...nameProgress,room:p.room,...(deductionStep===undefined?{}:{deductionStep}),flags,inventory:[...p.inventory],visits,completedEvents,examined,listened,commandOrder,commandSeen,notebook:global.SaikachiNotebook.validate(p.notebook,scenario)},
    settings:{textSpeed:settings.textSpeed,auto:settings.auto,sound:settings.sound!==false,se:settings.se!==false,bgm:settings.bgm!==false}};
  }
  function snapshot(state,settings){
   const inName=state.mode==='name'&&!!state.nameDeduction;
   const inDeduction=!state.nameDeduction&&state.mode==='deduction'&&state.flags.okaboChecked&&!state.flags.deductionDone;
   if(!inName&&!inDeduction&&!['exploration','menu'].includes(state.mode))throw new Error('会話や推理を終えてから保存してください。');
   return validate({format:FORMAT,scenarioId:scenario.meta.id,saveRevision:scenario.meta.saveRevision,
    savedAt:new Date().toISOString(),progress:{recordRevision:2,nameDeduction:state.nameDeduction||null,completedNames:state.completedNames||[],portraits:state.portraits||{},nameCards:state.nameCards||[],room:state.room,...(inDeduction?{deductionStep:state.deductionStep}:{}),flags:state.flags,inventory:state.inventory,
     visits:state.visits,completedEvents:state.completedEvents,examined:state.examined||{},listened:state.listened||{},commandOrder:state.commandOrder||{},commandSeen:state.commandSeen||{},notebook:state.notebook},settings:{textSpeed:settings.index,auto:settings.auto,sound:settings.sound!==false,se:settings.se!==false,bgm:settings.bgm!==false}});
  }
  function key(slot){if(!Number.isInteger(slot)||slot<1||slot>3)throw new Error('保存枠が正しくありません。');return PREFIX+scenario.meta.id+'.'+slot;}
  function raw(slot){
   const k=key(slot);
   try{return storageProvider().getItem(k)}catch(e){throw new Error('このブラウザでは保存領域を利用できません。ブラウザの設定を確認してください。')}
  }
  function decode(value){try{return validate(JSON.parse(value))}catch(e){fail()}}
  function read(slot){const value=raw(slot);return value===null?null:decode(value)}
  function write(slot,data){
   const k=key(slot),value=JSON.stringify(validate(data));
   try{storageProvider().setItem(k,value)}catch(e){throw new Error('保存できませんでした。保存領域の制限や空き容量を確認してください。以前のセーブは削除していません。')}
  }
  // Recovery has its own key and never overwrites any of the three manual slots.
  const autoKey=PREFIX+scenario.meta.id+'.auto';
  function writeAuto(data,id){
   if(typeof id!=='string'||!id)fail();const value=JSON.stringify({id,save:validate(data)});
   try{storageProvider().setItem(autoKey,value)}catch(e){throw new Error('自動記録を保存できませんでした。')}
  }
  function readAuto(){
   let value;try{value=storageProvider().getItem(autoKey)}catch(e){throw new Error('自動記録を読み込めませんでした。')}
   if(value===null)return null;try{const data=JSON.parse(value);if(typeof data.id!=='string'||!data.id)fail();return{id:data.id,save:validate(data.save)}}catch(e){fail()}
  }
  return {snapshot,validate,raw,read,write,decode,writeAuto,readAuto};
 }
 global.SaikachiSaves={create};
})(window);

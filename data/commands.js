'use strict';
let commandSelection=null,commandListKey=null,commandListContext=null;
let deductionActive=false,lastConversationId=null;
const dailyConversationHistory=new Map();
// Discovery is per play session; it adds no fields to save data.
let deductionCommandSeen=[];
function deductionReady(){return !state.flags.deductionDone&&SCENARIO.deduction.requires.every(flag=>state.flags[flag]===true)}
function resetDeductionCommandDiscovery(loaded=false){
 deductionCommandSeen=loaded&&deductionReady()?['deduce']:[];
 if(loaded){
  const button=[...$('commandRoots').children].find(b=>b.dataset.command==='deduce');
  if(button){button.classList.remove('new-command-paper');button.classList.remove('new-command-settled');for(const effect of button.querySelectorAll?.('.new-command-effects')||[])effect.remove();button.onanimationstart=null;button.onanimationend=null}
 }
}
function syncDeductionCommand(){
 const box=$('commandRoots');let button=[...box.children].find(b=>b.dataset.command==='deduce');
 if(!deductionReady()){if(button)button.remove();box.classList.remove('has-deduce');return}
 if(!button&&state.mode==='exploration'&&!commandSelection){
  button=createBaseCommand('deduce','推理する');button.classList.add('command-deduce');button.dataset.entryKey='deduce';box.appendChild(button);
 }
 box.classList.toggle('has-deduce',!!button);
 if(button&&!commandSelection)markNewCommandPapers(box,'base',[{key:'deduce'}],false,deductionCommandSeen);
}
function learnCommandNames(text){
 for(const person of SCENARIO.commands.people)if(text.includes(person.name))state.flags[person.flag]=true;
}
const commandListKinds=['move','listen','investigate','search','show','showRecipient'];
const investigationOrder=['desk','shelf','window','prepDoor','floor','notice','door'];
const commandEntryKey=(kind,...parts)=>JSON.stringify([kind,...parts]);
const occupantId=person=>person.id||person.name;
function roomOccupants(roomId=state.room,progress=state){
 return (DATA.rooms[roomId].occupants||[]).filter(person=>Events.matches(person.when,{...progress,room:roomId}));
}
function initialOccupant(person,roomId){
 return Events.matches(person.when,{room:roomId,flags:SCENARIO.initial.flags,inventory:[],completedEvents:{},visits:{[SCENARIO.initial.room]:1}});
}
function personRoom(person){
 return Object.keys(DATA.rooms).find(id=>roomOccupants(id).some(occupant=>occupant.name===person.name));
}
function showRecipients(roomId){
 return roomOccupants(roomId).filter(person=>person.name!=='サイジ'&&person.id!=='saiji');
}
function commandPeople(){
 return SCENARIO.commands.people.filter(person=>state.flags[person.flag]&&(!person.searchLines||personRoom(person)));
}
function commandInvestigations(roomId){
 const current=DATA.rooms[roomId], progress={...state,room:roomId};
 const entries=current.targets.slice().sort((a,b)=>
  (investigationOrder.indexOf(a.id)<0?99:investigationOrder.indexOf(a.id))-(investigationOrder.indexOf(b.id)<0?99:investigationOrder.indexOf(b.id))
 ).map(target=>({key:commandEntryKey('target',target.id),base:true,id:target.id,label:target.name,run:()=>examine(target.id)}));
 for(const extra of SCENARIO.commands.investigations){
  if(extra.room===roomId&&Events.matches(extra.when,progress))entries.push({
   key:commandEntryKey('extra',extra.target,extra.label),base:!!extra.base,id:extra.target,label:extra.label,run:()=>examine(extra.target)
  });
 }
 for(const item of state.inventory.filter(item=>SCENARIO.items[item]?.room===roomId))entries.push({
  key:commandEntryKey('item',item),id:'item:'+item,label:SCENARIO.commandLabels?.items?.[item]||item,run:()=>inspectItem(item)
 });
 return entries;
}
function listenEntry(person,roomId){
 const id=occupantId(person),listenKey=roomId+':'+id,events=person.events||[{lines:person.lines}];
 const event=Events.select(events,{...state,room:roomId}),listenIndex=events.indexOf(event);
 return {key:commandEntryKey('occupant',id),base:initialOccupant(person,roomId),
  label:person.name,listenKey,listenIndex,run:()=>{
   if(!event)return;
   const record=()=>{
    state.listened[listenKey]??=[];
    if(!state.listened[listenKey].includes(listenIndex))state.listened[listenKey].push(listenIndex);
    render();
   };
   if(person.events){record();runEvent(event)}else commandSpeak(event.lines,record);
  }};
}
function commandEntries(kind,roomId){
 if(kind==='investigate')return commandInvestigations(roomId);
 if(kind==='listen')return roomOccupants(roomId).map(person=>listenEntry(person,roomId));
 if(kind==='showRecipient')return showRecipients(roomId).map(person=>({
  key:commandEntryKey('occupant',occupantId(person)),label:person.name,
  base:initialOccupant(person,roomId),
  run:()=>showItemToPerson(state.showingItem,person)
 }));
 if(kind==='search')return commandPeople().map(person=>({key:commandEntryKey('person',person.flag),label:person.name,run:()=>searchPerson(person)}));
 if(kind==='show'){if(window.SaikachiNames)window.SaikachiNames.acquire(state);return (state.nameCards||[]).filter(id=>window.NAME_CARDS?.[id]).map(id=>{const c=window.NAME_CARDS[id];return{key:commandEntryKey(c.item?'item':'card',c.item||id),label:c.showLabel||c.title,run:()=>chooseItemToShow(id)}})}
 return Object.entries(DATA.rooms).filter(([id])=>id!==roomId).map(([id,room])=>({
  key:commandEntryKey('room',id),base:true,label:SCENARIO.commandLabels?.rooms?.[id]||room.name,
  run:()=>{commandSelection=null;moveTo(id)}
 }));
}
function updateCommandOrder(){
 for(const roomId of Object.keys(DATA.rooms)){
  for(const kind of commandListKinds){
   const scope=roomId+':'+kind,entries=commandEntries(kind,roomId);
   for(const entry of entries){
    if(entry.base)continue;
    const order=state.commandOrder[scope]??=[];
    if(!order.includes(entry.key))order.push(entry.key);
   }
  }
 }
}
function markNewCommandPapers(box,scope,entries,enter,seenOverride=null){
 if(state.mode!=='exploration')return;
 const pending=entries.filter(entry=>!entry.base);
 if(!pending.length)return;
 const seen=seenOverride||(state.commandSeen[scope]??=[]);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const keys=new Set(pending.map(entry=>entry.key));
 let sounded=false;
 const markSeen=key=>{
  if(seen.includes(key))return;
  seen.push(key);
  if(!sounded){sounded=true;playSE('newCommand')}
 };
 for(const button of box.children){
  const key=button.dataset.entryKey;
  if(!keys.has(key)||seen.includes(key)||button.classList.contains('new-command-paper'))continue;
  if(reduced||typeof decorateMangaCommands!=='function'){markSeen(key);continue}
  button.style.setProperty('--regular-papers-duration',(enter?160+entries.length*55+540:0)+'ms');
  button.classList.add('new-command-paper');
  const effects=document.createElement('span');
  effects.className='new-command-effects';effects.setAttribute('aria-hidden','true');
  button.appendChild(effects);
  button.onanimationstart=event=>{
   if(event.animationName==='newCommandPaper'&&state.mode==='exploration')markSeen(key);
  };
  button.onanimationend=event=>{
   if(event.animationName!=='newCommandMarker')return;
   effects.remove();
   button.classList.add('new-command-settled');
   button.classList.remove('new-command-paper');
   if(typeof updateCommandArrow==='function')updateCommandArrow();
  };
 }
}
function commandConversations(){return SCENARIO.commands.conversations.filter(t=>(!t.room||t.room===state.room)&&(!t.when||Events.matches(t.when,state)))}
function randomConversation(){
 const available=commandConversations(),related=available.filter(t=>t.eventRelated&&!state.flags[t.seenFlag]);
 let pool=related;
 if(!pool.length){
  const daily=available.filter(t=>!t.eventRelated);let seen=dailyConversationHistory.get(state.room)||new Set();
  pool=daily.filter(t=>!seen.has(t.id));if(!pool.length){seen=new Set();pool=daily.filter(t=>t.id!==lastConversationId);if(!pool.length)pool=daily}
  dailyConversationHistory.set(state.room,seen);
 }
 if(!pool.length)return;
 const chosen=pool[Math.floor(Math.random()*pool.length)];lastConversationId=chosen.id;
 if(chosen.eventRelated)state.flags[chosen.seenFlag]=true;else dailyConversationHistory.get(state.room).add(chosen.id);
 commandSpeak(chosen.lines);
}
function shownClue(value){if(window.SaikachiNames)window.SaikachiNames.acquire(state);const id=(state.nameCards||[]).find(id=>id===value||window.NAME_CARDS?.[id]?.item===value);return id?{id,...window.NAME_CARDS[id]}:null}
function showItemToPerson(value,person){
 const clue=shownClue(value);if(!clue||!person||person.name==='サイジ'||person.id==='saiji')return;
 const item=clue.item,key=item?itemGraphicFor(item):null;const candidates=item?person.showItems?.[item]||[]:[];const event=Events.select(candidates,state);
 if(event){const lines=(event.lines||[]).map((line,i)=>i===0?[line[0],line[1],line[2]||'通常',{item:key,label:item}]:line);runEvent({...event,lines});return}
 commandSpeak([[person.name,'その手がかりは、ここで確かめておこう。','通常',key?{item:key,label:item}:undefined]]);
}
function chooseItemToShow(value){
 const clue=shownClue(value);if(!clue)return;const item=clue.item;
 const people=showRecipients();
 if(!people.length){commandSpeak([['','ここには見せる相手がいない。','通常',{item:itemGraphicFor(item),label:item}]]);return}
 commandSelection='showRecipient';state.showingItem=clue.id;renderCommands();
}
function commandSpeak(lines,after=null){choicesPending=false;say(lines,after)}
function searchPerson(person){
 if(person.searchLines){
  const location=personRoom(person);
  if(location){
   commandSpeak(location===state.room?person.searchLines.here:person.searchLines.elsewhere[location]);
   return;
  }
 }
 const lines=person.name==='犯人'?
  (state.flags.deductionDone?[['ハルキ','オカボーに話を聞きたいけど、ここにはいないな。','通常'],['サイジ','ナカコに謝れるように、先に本人に声をかけてやろう。','通常']]:[['ハルキ','スケッチを破った人を探したいけど、誰なのかまだ確かめられていない。','困惑'],['サイジ','まずは残された手がかりを調べよう。','通常']]):
  [['ハルキ',person.name+'を探してみたけど、ここにはいないみたいだ。','通常'],['サイジ','今はこの場所の手がかりを確かめよう。','通常']];
 commandSpeak(lines);
}
function chooseCommand(kind,focusFirst=true){
 if(!commandCanClick())return;
 commandSelection=null;
 if(kind==='deduce'){if(deductionReady()){if(typeof beginDeductionCommand==='function')return beginDeductionCommand();commandSpeak([['サイジ','さあ、答え合わせをしよう。','確信']],startDeduction)}return}
 if(kind==='chat'){if(deductionReady())commandSpeak([['サイジ','さあ、答え合わせの時間だ。','確信']]);else randomConversation();return}
 if(kind==='search'&&!commandPeople().length){renderCommands();commandSpeak([['','まだ探す相手がいない。']]);return}
 if(kind==='show'&&!commandEntries('show',state.room).length){renderCommands();commandSpeak([['','見せられる手がかりをまだ持っていない。']]);return}
 if(kind==='listen'&&!roomOccupants().length){renderCommands();commandSpeak([['','ここには誰もいない。']]);return}
 if(typeof openCommandMotion==='function')return openCommandMotion(kind,focusFirst);
 commandSelection=kind;renderCommands();
 if(focusFirst)$('commandChildren').querySelector('button')?.focus({preventScroll:true});
}
function renderCommands(){
 if(typeof commandMotion!=='undefined'&&commandMotion.busy){commandMotion.pendingRender=true;return}
 renderCommandsContent();
}
function renderCommandsContent(){
 syncDeductionCommand();
 if(state.flags.introSeen)updateCommandOrder();
 const visible=((['exploration','dialogue'].includes(state.mode)&&!deductionActive)||state.mode==='deduction-transition')&&state.flags.introSeen;
 showWindow('commandWindows',visible);
 if(!visible){commandSelection=null;commandListKey=null;commandListContext=null;if(typeof updateCommandArrow==='function')updateCommandArrow();return}
 const headings={listen:'聞く',investigate:'調べる',search:'探す',move:'移動',show:'見せる',showRecipient:'誰に見せる？'};
 for(const b of $('commandRoots').children){
  const active=b.dataset.command===commandSelection;b.classList.toggle('active',active);b.setAttribute('aria-expanded',String(active));
 }
 showWindow('commandDetail',!!commandSelection&&commandSelection!=='chat');
 if(!commandSelection||commandSelection==='chat'){commandListKey=null;commandListContext=null;$('commandChildren').replaceChildren();if(typeof decorateMangaCommands==='function')decorateMangaCommands();return;}
 $('commandHeading').textContent=headings[commandSelection];
 const box=$('commandChildren');
 const scope=state.room+':'+commandSelection,available=commandEntries(commandSelection,state.room);
 const additions=new Map(available.filter(entry=>!entry.base).map(entry=>[entry.key,entry]));
 const entries=[...available.filter(entry=>entry.base),...(state.commandOrder[scope]||[])
  .filter(id=>state.mode!=='dialogue'||state.commandSeen[scope]?.includes(id))
  .map(id=>additions.get(id)).filter(Boolean)];
 const key=JSON.stringify([scope,entries.map(entry=>[entry.key,entry.label,entry.listenIndex])]);
 const unchanged=key===commandListKey;
 if(unchanged&&typeof decorateMangaCommands==='function'){
  if(state.mode==='dialogue')$('commandDetail').classList.remove('list-enter');
  markNewCommandPapers(box,scope,entries,false);decorateMangaCommands(false);return;
 }
 const selectedKey=box.querySelector?.('.paper-selected')?.dataset.entryKey,context=JSON.stringify([state.room,commandSelection]),enter=context!==commandListContext;
 commandListKey=key;commandListContext=context;box.replaceChildren();box.classList.toggle('many-targets',entries.length>5);
 if(!entries.length){commandSelection=null;commandListKey=null;commandListContext=null;showWindow('commandDetail',false);if(typeof decorateMangaCommands==='function')decorateMangaCommands();return}
 for(const entry of entries){const b=document.createElement('button');b.type='button';b.textContent=entry.label;b.dataset.entryKey=entry.key;if(b.dataset.entryKey===selectedKey)b.classList.add('paper-selected');if(entry.id){b.dataset.target=entry.id;b.dataset.itemLabel=entry.label;}if(entry.listenKey){b.dataset.listenKey=entry.listenKey;b.dataset.listenIndex=entry.listenIndex;}b.onclick=()=>{if(!commandCanClick())return;playSE('commandClick');if(typeof closeCommandMotion==='function')return closeCommandMotion(entry,b);entry.run()};box.appendChild(b)}
 const back=document.createElement('button');back.type='button';back.className='command-back';back.textContent='もどる';back.onclick=()=>{if(!commandCanClick())return;playSE('commandClick');if(typeof closeCommandMotion==='function')return closeCommandMotion();commandSelection=null;renderCommands();$('commandRoots').querySelector('button')?.focus()};box.appendChild(back);$('commandDetail').style.setProperty?.('--command-count',entries.length+1);markNewCommandPapers(box,scope,entries,enter);if(typeof decorateMangaCommands==='function'){decorateMangaCommands(enter);return}if(window.innerHeight){const available=window.innerHeight-$('commandDetail').getBoundingClientRect().top-90;const row=Math.max(20,Math.min(42,available/(entries.length+1)));$('commandDetail').style.setProperty('--command-row',row+'px');$('commandDetail').style.setProperty('--command-font',Math.min(17,row*.53,$('commandDetail').getBoundingClientRect().width/15)+'px')}
}
function commandCanClick(){
 return state.mode==='exploration'&&(typeof commandMotion==='undefined'||!commandMotion.busy);
}
function createBaseCommand(kind,label){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.command=kind;b.setAttribute('aria-controls','commandDetail');b.onclick=event=>{if(!commandCanClick())return;playSE('commandClick');return chooseCommand(kind,!event||event.detail===0)};return b;
}
for(const [kind,label] of [['move','移動'],['listen','聞く'],['investigate','調べる'],['search','探す'],['show','見せる'],['chat','会話']])$('commandRoots').appendChild(createBaseCommand(kind,label));

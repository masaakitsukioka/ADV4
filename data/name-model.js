(function(g){
 'use strict';
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v),own=(o,k)=>Object.hasOwn(o,k),decks=()=>g.NAME_DECKS||{},cards=()=>g.NAME_CARDS||{};
 function acquire(s){s.nameCards||=[];for(const [id,c] of Object.entries(cards()))if(c.flag&&s.flags[c.flag]&&!s.nameCards.includes(id))s.nameCards.push(id)}
 function validateCards(ids,flags){if(!Array.isArray(ids)||new Set(ids).size!==ids.length)throw Error('カードの記録が正しくありません。');for(const id of ids){const c=own(cards(),id)&&cards()[id];if(!c||c.flag&&!flags[c.flag])throw Error('カードの入手条件が正しくありません。')}const s={flags,nameCards:[...ids]};acquire(s);return s.nameCards}
 function empty(deck){return {deck,placements:{},answers:{}}}
 function validate(draft,completed=[],owned=[],flags={}){
  const fail=()=>{throw Error('ネームの記録が正しくありません。')};
  if(!Array.isArray(completed)||new Set(completed).size!==completed.length||completed.some(id=>!own(decks(),id)))fail();
  if(draft==null)return {nameDeduction:null,completedNames:[...completed]};
  if(!object(draft)||!own(decks(),draft.deck)||!object(draft.placements)||!object(draft.answers))fail();
  const d=decks()[draft.deck],out=empty(draft.deck),used=[];
  for(const [id,cid] of Object.entries(draft.placements)){const p=d.panels.find(p=>p.id===id);if(!p||p.kind!=='slot'||!d.cards.includes(cid)||!owned.includes(cid)||used.includes(cid))fail();used.push(cid);out.placements[id]=cid}
  for(const [id,a] of Object.entries(draft.answers)){const p=d.panels.find(p=>p.id===id);if(!p||p.kind!=='balloon'||!p.choices.includes(a))fail();out.answers[id]=a}
  if(completed.includes(draft.deck)||flags[decks()[draft.deck].doneFlag])fail();
  return {nameDeduction:out,completedNames:[...completed]};
 }
 function filled(draft){const d=decks()[draft.deck];return d.panels.every(p=>p.kind==='slot'?!!draft.placements[p.id]:p.kind==='balloon'?!!draft.answers[p.id]:true)}
 function correct(draft,p){return p.kind==='slot'?draft.placements[p.id]===p.answer:p.kind==='balloon'?draft.answers[p.id]===p.answer:true}
 g.SaikachiNames={acquire,validateCards,validate,empty,filled,correct};
})(window);

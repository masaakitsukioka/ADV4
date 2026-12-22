(function(global){
 'use strict';
 const catalog=()=>global.PORTRAITS||{},object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function validate(records={},cards=[]){
  const fail=()=>{throw Error('肖像の調査記録が正しくありません。')},out={};
  if(!object(records)||!Array.isArray(cards)||cards.some(c=>typeof c!=='string')||new Set(cards).size!==cards.length)fail();
  for(const [id,r] of Object.entries(records)){
   const p=catalog()[id];if(!Object.hasOwn(catalog(),id)||!p||!object(r)||typeof r.done!=='boolean')fail();
   for(const [key,allowed] of [['hotspots',p.hotspots.map(s=>s.id)],['diffs',p.compare.diffs.map(d=>d.id)]]){
    if(!Array.isArray(r[key])||r[key].some(x=>!allowed.includes(x))||new Set(r[key]).size!==r[key].length)fail();
   }
   out[id]={hotspots:[...r.hotspots],diffs:[...r.diffs],done:r.done};
   if(r.done&&(!complete(id,r)||!cards.includes(p.card.id)))fail();
  }
  if(cards.some(c=>!Object.entries(catalog()).some(([id,p])=>p.card.id===c&&out[id]?.done)&&!(global.NAME_CARDS&&Object.hasOwn(global.NAME_CARDS,c)&&!Object.values(catalog()).some(p=>p.card.id===c))))fail();
  return {portraits:out,nameCards:[...cards]};
 }
 function complete(id,r){const p=catalog()[id];return !!p&&p.required.hotspots.every(x=>r.hotspots.includes(x))&&p.required.diffs.every(x=>r.diffs.includes(x))}
 function center(s){return s.box?[(s.box[0]+s.box[2])/2,(s.box[1]+s.box[3])/2]:[(s.line[0]+s.line[2])/2,(s.line[1]+s.line[3])/2]}
 function contains(s,x,y,aspect=1){
  if(s.box)return x>=s.box[0]&&x<=s.box[2]&&y>=s.box[1]&&y<=s.box[3];
  if(!s.line)return false;
  const [x0,y0,x1,y1]=s.line,dx=x1-x0,dy=(y1-y0)*aspect,px=x-x0,py=(y-y0)*aspect,t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(px-t*dx,py-t*dy)<=(s.width||.04)/2;
 }
 function hit(spots,x,y,aspect,seen=[]){return spots.filter(s=>contains(s,x,y,aspect)).sort((a,b)=>Number(seen.includes(a.id))-Number(seen.includes(b.id))||area(a)-area(b))[0]||null}
 function area(s){return s.box?(s.box[2]-s.box[0])*(s.box[3]-s.box[1]):s.width||.04}
 global.SaikachiPortraits={validate,complete,center,contains,hit};
})(window);

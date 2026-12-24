(function(global){
 'use strict';
 const catalog=()=>global.PORTRAITS||{},object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function validate(records={},cards=[]){
  const fail=()=>{throw Error('肖像の調査記録が正しくありません。')},out={};
  if(!object(records)||!Array.isArray(cards)||cards.some(c=>typeof c!=='string')||new Set(cards).size!==cards.length)fail();
  for(const [id,r] of Object.entries(records)){
   const p=catalog()[id];if(!Object.hasOwn(catalog(),id)||!p||!object(r)||typeof r.done!=='boolean')fail();
   const legacy=r.techniques===undefined;
   if(legacy&&(!Array.isArray(r.diffs)||r.diffs.some(x=>typeof x!=='string')||new Set(r.diffs).size!==r.diffs.length))fail();
   const techniques=legacy?(r.done?[...p.required.techniques]:[]):r.techniques;
   for(const [list,allowed] of [[r.hotspots,p.hotspots.map(s=>s.id)],[techniques,p.techniques.map(t=>t.id)]]){
    if(!Array.isArray(list)||list.some(x=>!allowed.includes(x))||new Set(list).size!==list.length)fail();
   }
   out[id]={hotspots:[...r.hotspots],techniques:[...techniques],done:r.done};
   if(r.done&&(!complete(id,out[id])||!cards.includes(p.card.id)))fail();
  }
  if(cards.some(c=>!Object.entries(catalog()).some(([id,p])=>p.card.id===c&&out[id]?.done)&&!(global.NAME_CARDS&&Object.hasOwn(global.NAME_CARDS,c)&&!Object.values(catalog()).some(p=>p.card.id===c))))fail();
  return {portraits:out,nameCards:[...cards]};
 }
 function hotspotsComplete(id,r){const p=catalog()[id];return !!p&&p.required.hotspots.every(x=>r?.hotspots?.includes(x))}
 function complete(id,r){const p=catalog()[id];return hotspotsComplete(id,r)&&p.required.techniques.every(x=>r.techniques?.includes(x))}
 function syncFlags(state){
  const unlock=global.PORTRAIT_TECHNIQUE_UNLOCK;if(unlock&&hotspotsComplete(unlock.portrait,state.portraits?.[unlock.portrait]))state.flags[unlock.known]=true;
  for(const [id,p] of Object.entries(catalog())){const r=state.portraits?.[id];if(!r)continue;for(const [key,list] of [['hotspots',p.hotspots],['techniques',p.techniques]])for(const s of list)if(s.flag&&r[key]?.includes(s.id))state.flags[s.flag]=true}
 }
 function known(state){return Object.values(global.PORTRAIT_TECHNIQUES||{}).filter(t=>!t.known||state.flags[t.known])}
 function shapes(s){return s.boxes?s.boxes.map(box=>({...s,boxes:undefined,box})):[s]}
 function center(s){if(s.boxes)return center({...s,boxes:undefined,box:s.boxes[0]});return s.box?[(s.box[0]+s.box[2])/2,(s.box[1]+s.box[3])/2]:[(s.line[0]+s.line[2])/2,(s.line[1]+s.line[3])/2]}
 // All distances use the logical screen coordinates of dimensions(), before stage scaling.
 const LOUPE_HIT={reach:36,minSize:56,hysteresis:12};
 function available(s,seen=[]){return seen.includes(s.id)||!s.after||seen.includes(s.after)}
 function bounds(s,w,h){
  if(s.box){const [cx,cy]=center(s),bw=Math.max(LOUPE_HIT.minSize,(s.box[2]-s.box[0])*w),bh=Math.max(LOUPE_HIT.minSize,(s.box[3]-s.box[1])*h);return {x:cx*w-bw/2,y:cy*h-bh/2,w:bw,h:bh,turn:0}}
  const [x0,y0,x1,y1]=s.line,dx=(x1-x0)*w,dy=(y1-y0)*h,length=Math.hypot(dx,dy),band=(s.width||.04)*w;
  return {x:(x0+x1)*w/2-length/2,y:(y0+y1)*h/2-band/2,w:length,h:band,turn:Math.atan2(dy,dx)*180/Math.PI};
 }
 function distance(s,x,y,w,h){
  const g=bounds(s,w,h),cx=g.x+g.w/2,cy=g.y+g.h/2,a=g.turn*Math.PI/180,dx=x*w-cx,dy=y*h-cy,px=dx*Math.cos(a)+dy*Math.sin(a),py=-dx*Math.sin(a)+dy*Math.cos(a);
  const gap=s.line?Math.max(0,Math.hypot(Math.max(0,Math.abs(px)-g.w/2),py)-g.h/2):Math.hypot(Math.max(0,Math.abs(px)-g.w/2),Math.max(0,Math.abs(py)-g.h/2));
  return {gap,rank:Math.hypot(px/(g.w/2||1),py/(g.h/2||1)),center:Math.hypot(dx,dy)};
 }
 function hit(spots,x,y,aspect=1,seen=[],current=null,width=600){
  const eligible=spots.flatMap(shapes).filter(s=>!seen.includes(s.id)&&available(s,seen)),height=width*aspect;
  const ranked=eligible.map(s=>({s,...distance(s,x,y,width,height)}));
  const held=ranked.filter(v=>v.s.id===(current?.id||current)).sort((a,b)=>a.gap-b.gap||a.rank-b.rank)[0];
  if(held&&held.gap<=LOUPE_HIT.reach+LOUPE_HIT.hysteresis+1e-7)return held.s;
  return ranked.filter(v=>v.gap<=LOUPE_HIT.reach+1e-7).sort((a,b)=>a.gap-b.gap||(a.gap===0?a.rank-b.rank:a.center-b.center)||a.s.id.localeCompare(b.s.id))[0]?.s||null;
 }
 global.SaikachiPortraits={validate,complete,hotspotsComplete,syncFlags,known,shapes,center,hit,available,bounds,distance,LOUPE_HIT};
})(window);

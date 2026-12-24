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
  const eligible=spots.filter(s=>!seen.includes(s.id)&&available(s,seen)),height=width*aspect;
  const ranked=eligible.map(s=>({s,...distance(s,x,y,width,height)}));
  const held=ranked.find(v=>v.s.id===(current?.id||current));
  if(held&&held.gap<=LOUPE_HIT.reach+LOUPE_HIT.hysteresis+1e-7)return held.s;
  return ranked.filter(v=>v.gap<=LOUPE_HIT.reach+1e-7).sort((a,b)=>a.gap-b.gap||(a.gap===0?a.rank-b.rank:a.center-b.center)||a.s.id.localeCompare(b.s.id))[0]?.s||null;
 }
 // Compare remains the original point-in-box / line-band test, including its ordering.
 function compareHit(spots,x,y,aspect,seen=[]){return spots.filter(s=>contains(s,x,y,aspect)).sort((a,b)=>Number(seen.includes(a.id))-Number(seen.includes(b.id))||area(a)-area(b))[0]||null}
 function area(s){return s.box?(s.box[2]-s.box[0])*(s.box[3]-s.box[1]):s.width||.04}
 global.SaikachiPortraits={validate,complete,center,contains,hit,compareHit,available,bounds,distance,LOUPE_HIT};
})(window);

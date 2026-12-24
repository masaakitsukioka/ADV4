'use strict';
(function(){
 const model=window.SaikachiPortraits,root=document.createElement('section');root.id='portraitInspect';root.hidden=true;root.setAttribute('aria-label','肖像の調査');
 root.innerHTML='<div class="pi-koma"><div class="pi-wall"></div><div class="pi-view"><div class="pi-techniques" aria-label="技法のしおり" hidden></div><div class="pi-frame"><div class="pi-painting"></div><div class="pi-targets"></div><div class="pi-marks"></div><div class="pi-loupe off"><span class="pi-hint">！</span></div><span class="pi-technique-tag" hidden></span><div class="pi-plate"></div></div></div><img class="pi-oblique" hidden alt="左の壁際から見た足元の白い筋"></div><aside class="pi-tools" aria-label="肖像を調べる道具"><span class="pi-stamp pi-heading">肖像</span><button id="portraitLoupeTool" class="pi-tool" type="button">拡大鏡</button><button id="portraitTechniqueTool" class="pi-tool" type="button">技法</button><button id="portraitBack" class="pi-stamp" type="button">↪ 戻る</button><div class="pi-prog" style="top:440px"><h4>細部</h4><div class="pi-slots" id="portraitSpotSlots"></div></div><div class="pi-prog" style="top:540px"><h4>技法 <span id="portraitTechniqueNew" class="pi-tech-new" hidden>NEW</span></h4><div class="pi-slots" id="portraitTechniqueSlots"></div></div><p class="pi-status" role="status" aria-live="polite"></p></aside><div class="pi-card" hidden><div class="pi-card-pic"></div><div class="pi-card-text"></div><div class="pi-card-tag">読み解き</div></div>';
 $('monoLayer').appendChild(root);
 const el=s=>root.querySelector(s),painting=el('.pi-painting'),frame=el('.pi-frame'),marks=el('.pi-marks'),loupe=el('.pi-loupe'),bookmarks=el('.pi-techniques'),tag=el('.pi-technique-tag'),targets=el('.pi-targets'),card=el('.pi-card');
 const ui={active:false,id:null,p:null,mode:'loupe',busy:false,generation:0,fullImage:null,fullPromise:null,hot:null,x:.5,y:.5,selected:null,preview:null,unlocking:false,lastFocus:null,returnFocus:null};
 const LOUPE={radius:100,zoom:2.4,touchLift:110};
 root.style.setProperty('--pi-loupe-size',LOUPE.radius*2+'px');
 root.style.setProperty('--pi-loupe-radius',LOUPE.radius+'px');
 const timers=new Map();
 function available(s){return model.available(s,record().hotspots.filter(id=>id!==ui.pendingSpot))}
 function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
 function wait(ms,token=ui.generation){return new Promise(resolve=>{const id=setTimeout(()=>{timers.delete(id);resolve(ui.active&&token===ui.generation)},reduced()?0:ms);timers.set(id,resolve)})}
 function record(){state.portraits??={};state.nameCards??=[];let r=state.portraits[ui.id]??={hotspots:[],techniques:[],done:false};if(!r.techniques)r=state.portraits[ui.id]=model.validate({[ui.id]:r},state.nameCards).portraits[ui.id];return r}
 function status(text){const selected=ui.mode==='technique'&&window.PORTRAIT_TECHNIQUES[ui.selected];el('.pi-status').textContent=selected?selected.name+'：'+selected.text:text}
 function dimensions(){return [600,Math.round(600*ui.p.size[1]/ui.p.size[0])]}
 function releaseFull(){
  if(ui.fullImage)ui.fullImage.removeAttribute('src');ui.fullImage=null;ui.fullPromise=null;
  loupe.style.backgroundImage='none';painting.style.backgroundImage=ui.p?`url("${ui.p.image}")`:'none';root.dataset.full='released';
 }
 async function loadFull(){
  if(ui.fullPromise)return ui.fullPromise;if(ui.fullImage)return ui.fullImage;
  const token=ui.generation,image=new Image();root.dataset.full='loading';image.src=ui.p.full;
  ui.fullImage=image;
  ui.fullPromise=image.decode().then(()=>{if(!ui.active||token!==ui.generation||ui.fullImage!==image)return null;root.dataset.full='ready';return image}).catch(()=>{if(ui.fullImage===image){ui.fullImage=null;root.dataset.full='fallback';status('拡大用の絵を読み込めなかったため、通常の絵で表示しています。')}return null});
  return ui.fullPromise;
 }
 function controls(){
  const ready=model.known(state).length>0;
  for(const b of root.querySelectorAll('button'))b.disabled=ui.busy||b.dataset.locked==='true'||(b.dataset.replayMode&&b.dataset.replayMode!==ui.mode)||(b.id==='portraitTechniqueTool'&&!ready);
  $('portraitLoupeTool').setAttribute('aria-pressed',String(ui.mode==='loupe'));$('portraitTechniqueTool').setAttribute('aria-pressed',String(ui.mode==='technique'));
  $('portraitTechniqueTool').setAttribute('aria-disabled',String(!ready));$('portraitTechniqueTool').title=ready?'画集で知った技法を使う':'まず、拡大鏡で全部見てからだ。';
 }
 function progress(){
  const r=record();
  for(const [id,list,key] of [['portraitSpotSlots',ui.p.hotspots,'hotspots'],['portraitTechniqueSlots',ui.p.techniques.filter(t=>ui.p.required.techniques.includes(t.id)),'techniques']]){
   $(id).replaceChildren();for(const s of list){
    const n=document.createElement('span'),got=r[key].includes(s.id),label=key==='hotspots'&&!got&&!available(s)?'？':s.label||s.note;n.className='pi-slot'+(key==='techniques'?' rc':'')+(got?' got':'');n.textContent=got?(key==='techniques'?'○':s.id.split('-').at(-1)):label==='？'?'？':'';n.title=label;n.setAttribute('aria-label',label+(s.optional?'（ご褒美・任意）':'')+(got?'：発見済み':'：未発見'));$(id).appendChild(n);
   }
  }
  const unlock=window.PORTRAIT_TECHNIQUE_UNLOCK;$('portraitTechniqueNew').hidden=!unlock||!state.flags[unlock.known]||!!state.flags[unlock.seen];
 }
 function chooseTechnique(id){
  if(ui.busy||!model.known(state).some(t=>t.id===id))return;ui.selected=ui.selected===id?null:id;
  for(const b of bookmarks.querySelectorAll('button')){const on=b.dataset.techniqueChoice===ui.selected;b.setAttribute('aria-pressed',String(on));b.classList.toggle('selected',on)}tag.hidden=true;fitBookmarkNames();status(record().done?'読み解き済み。付せんと赤丸を見返せます。':ui.p.description);
 }
 function renderBookmarks(){
  const known=model.known(state);if(!known.some(t=>t.id===ui.selected))ui.selected=null;
  bookmarks.replaceChildren();bookmarks.classList.toggle('dense',known.length>3);bookmarks.hidden=ui.mode!=='technique'&&!ui.unlocking;
  known.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.className='pi-technique-card'+(t.id===ui.selected?' selected':'');b.dataset.techniqueChoice=t.id;b.setAttribute('aria-pressed',String(t.id===ui.selected));b.setAttribute('aria-label',t.name+'：'+t.text);b.style.setProperty('--pi-tilt',[-1.5,1,-.5][i%3]+'deg');b.style.setProperty('--pi-gain-delay',i*140+'ms');
   const figure=document.createElement('span');figure.className='pi-technique-figure';if(t.figure){const img=document.createElement('img');img.src=t.figure;img.alt=t.name+'の模式図';figure.appendChild(img)}else{figure.textContent='図';figure.setAttribute('aria-label','模式図は準備中')}
   const head=document.createElement('span');head.className='pi-technique-name';head.textContent=t.name;head.dataset.name=t.name;const desc=document.createElement('span');desc.className='pi-technique-summary';desc.textContent=t.text;const header=document.createElement('span');header.className='pi-technique-head';header.append(figure,head);b.append(header,desc);b.onclick=()=>chooseTechnique(t.id);bookmarks.appendChild(b);
  });controls();fitBookmarkNames();if(ui.selected)status(record().done?'読み解き済み。付せんと赤丸を見返せます。':ui.p.description);
 }
 function fitBookmarkNames(){
  const small=matchMedia('(max-width:1279px),(max-height:650px)').matches,compact=small||bookmarks.classList.contains('dense');bookmarks.classList.toggle('compact',compact);
  const phrases={'物に意味を込める':['物に','意味を込める'],'上が丸い画面':['上が丸い','画面'],'まなざしの約束事':['まなざしの','約束事'],'覗き見の構図':['覗き見の','構図'],'寓意の人の姿':['寓意の','人の姿']},scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'))||1;
  for(const n of bookmarks.querySelectorAll('.pi-technique-name')){
   n.classList.remove('wrap');n.textContent=n.dataset.name;if(!n.getClientRects().length)continue;
   const minimum=compact?12.5/scale:20;let fits=false;
   for(const size of [28,24,20]){n.style.fontSize=Math.max(size,minimum)+'px';if(n.scrollWidth<=n.clientWidth+1){fits=true;break}}
   if(!fits&&compact){n.classList.add('wrap');n.replaceChildren();const parts=phrases[n.dataset.name]||[n.dataset.name];parts.forEach((text,i)=>{if(i)n.appendChild(document.createElement('wbr'));const part=document.createElement('span');part.className='pi-technique-word';part.textContent=text;n.appendChild(part)})}
  }
 }
 window.addEventListener('resize',()=>{if(ui.active)fitBookmarkNames()});
 async function unlockTechniques(token){
  const unlock=window.PORTRAIT_TECHNIQUE_UNLOCK,had=!!state.flags[unlock.known];model.syncFlags(state);
  if(had||!state.flags[unlock.known])return;
  if(!await wait(700,token))return;
  ui.unlocking=true;root.classList.add('pi-unlocking');renderBookmarks();progress();playSE('newCommand');status('『肖像画大全』の技法のしおりを3枚、手に入れた。');
  if(!await wait(1100,token))return;ui.unlocking=false;root.classList.remove('pi-unlocking');renderBookmarks();
 }
 function geometry(s,w,h){
  if(s.boxes)return geometry({...s,boxes:undefined,box:s.boxes[0]},w,h);
  if(s.box)return {x:s.box[0]*w,y:s.box[1]*h,w:(s.box[2]-s.box[0])*w,h:(s.box[3]-s.box[1])*h,turn:0};
  const [x0,y0,x1,y1]=s.line,dx=(x1-x0)*w,dy=(y1-y0)*h,length=Math.hypot(dx,dy),cx=(x0+x1)/2*w,cy=(y0+y1)/2*h;
  return {x:cx-length/2-8,y:cy-(s.width||.04)*w/2-8,w:length+16,h:(s.width||.04)*w+16,turn:Math.atan2(dy,dx)*180/Math.PI};
 }
 function circle(parent,s,w,h,animate=false){
  const g=geometry(s,w,h),c=document.createElement('div');c.className='pi-circle';if(!animate)c.style.animation='none';c.dataset.mark=s.id;Object.assign(c.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px',transform:`rotate(${g.turn}deg)`});parent.appendChild(c);return g;
 }
 function sticky(s,key,occupied,w,h){
  const [x,y]=model.center(s),g=geometry(s,w,h),b=document.createElement('button');b.className='pi-sticky'+(key==='techniques'?' pi-tech-sticky':'');b.type='button';b.dataset.replayMode=key==='techniques'?'technique':'loupe';b.disabled=ui.busy||b.dataset.replayMode!==ui.mode;b.dataset[key==='techniques'?'technique':'spot']=s.id;b.textContent=(key==='techniques'?'技':'')+s.id.split('-').at(-1);b.setAttribute('aria-label',(s.label||s.note)+'の会話を読み返す');b.onclick=()=>{if(key==='techniques')inspectTechnique(s,true);else inspectSpot(s,true)};b.style.animation='none';
  const base=[Math.min(w-70,x*w+g.w/2-14),Math.max(0,y*h-Math.min(g.h/2,60)-40)],candidates=[[0,0],[-80,0],[80,0],[0,72],[0,-72],[-80,72],[80,72],[-160,0],[0,144],[-160,72]].map(([dx,dy])=>[Math.max(0,Math.min(w-70,base[0]+dx)),Math.max(0,Math.min(h-62,base[1]+dy))]),pos=candidates.find(([sx,sy])=>occupied.every(([ox,oy])=>sx+78<ox||sx>ox+78||sy+70<oy||sy>oy+70))||candidates[0];occupied.push(pos);b.style.left=pos[0]+'px';b.style.top=pos[1]+'px';b.style.transform=`rotate(${(occupied.length%3-1)*6}deg)`;marks.appendChild(b);
 }
 function arch(s,w,h,fresh){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('pi-arch');svg.dataset.reveal=s.id;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('aria-label','四隅を沈め、上を丸くした画面');
  const corners=document.createElementNS(ns,'path');corners.classList.add('pi-arch-corners');corners.setAttribute('fill-rule','evenodd');corners.setAttribute('d',`M0 0H${w}V${h}H0Z M0 120Q${w/2} -120 ${w} 120V${h-24}Q${w} ${h} ${w-24} ${h}H24Q0 ${h} 0 ${h-24}Z`);
  const stroke=document.createElementNS(ns,'path');stroke.classList.add('pi-arch-stroke');stroke.setAttribute('d',`M0 120Q${w/2} -120 ${w} 120`);svg.append(corners,stroke);marks.appendChild(svg);stroke.style.setProperty('--pi-arch-length',stroke.getTotalLength());if(!fresh)for(const n of [corners,stroke])n.style.animation='none';
 }
 function markBounds(e,pad=0){
  const w=e.offsetWidth,h=e.offsetHeight,style=getComputedStyle(e),m=new DOMMatrix(style.transform==='none'?undefined:style.transform),[ox,oy]=style.transformOrigin.split(' ').map(parseFloat),points=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>({x:e.offsetLeft+ox+m.a*(x-ox)+m.c*(y-oy)+m.e,y:e.offsetTop+oy+m.b*(x-ox)+m.d*(y-oy)+m.f})),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  return{x:Math.min(...xs)-pad,y:Math.min(...ys)-pad,w:Math.max(...xs)-Math.min(...xs)+pad*2,h:Math.max(...ys)-Math.min(...ys)+pad*2};
 }
 function meaningPaper(s,w,h,fresh,occupied){
  const paper=document.createElement('div');paper.className='pi-meaning-paper';paper.dataset.paper=s.id;const ink=document.createElement('div');ink.className='pi-meaning-note';ink.dataset.note=s.id;ink.textContent='→ '+s.note;if(!fresh){paper.style.animation='none';ink.style.animation='none'}paper.appendChild(ink);marks.appendChild(paper);
  const g=geometry(s,w,h),pw=paper.offsetWidth,ph=paper.offsetHeight,base=[Math.max(20,Math.min(w-pw-20,g.x+g.w+14)),Math.max(24,Math.min(h-ph-24,g.y+g.h*.45))],candidates=[[0,0],[-80,0],[80,0],[0,72],[0,-72],[-80,72],[80,72],[-160,0],[0,144],[-160,72],[0,-144],[-160,-72]].map(([dx,dy])=>[Math.max(20,Math.min(w-pw-20,base[0]+dx)),Math.max(24,Math.min(h-ph-24,base[1]+dy))]);
  for(let y=24;y<=h-ph-24;y+=36)for(let x=20;x<=w-pw-20;x+=36)candidates.push([x,y]);
  const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  for(const [x,y] of candidates){paper.style.left=x+'px';paper.style.top=y+'px';const bounds=markBounds(paper,12);if(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.w<=w&&bounds.y+bounds.h<=h&&!occupied.some(b=>overlaps(bounds,b))){occupied.push(bounds);return}}
 }
 function renderMarks(freshId=null){
  marks.replaceChildren();const r=record(),[w,h]=dimensions(),occupied=[];
  for(const s of ui.p.hotspots.filter(s=>r.hotspots.includes(s.id))){circle(marks,s,w,h,s.id===freshId);marks.lastElementChild.classList.add('pi-loupe-mark');sticky(s,'hotspots',occupied,w,h)}
  const shown=ui.p.techniques.filter(s=>r.techniques.includes(s.id)||s.id===ui.preview);
  for(const s of shown){
   if(s.reveal==='arch'){arch(s,w,h,s.id===freshId);marks.lastElementChild.classList.add('pi-technique-mark')}else{circle(marks,s,w,h,s.id===freshId);const box=marks.lastElementChild;box.classList.add('pi-technique-mark');if(s.reveal==='meaning'){box.classList.add('pi-meaning-box');box.style.transform='rotate(-1deg)'}}
   if(r.techniques.includes(s.id))sticky(s,'techniques',occupied,w,h);
  }
  const obstacles=[...marks.querySelectorAll('.pi-sticky')].map(e=>markBounds(e,12));
  for(const s of shown.filter(s=>s.reveal==='meaning'))meaningPaper(s,w,h,s.id===freshId,obstacles);
 }
 function rebuildTargets(){
  targets.replaceChildren();const [w,h]=dimensions(),isLoupe=ui.mode==='loupe',list=isLoupe?ui.p.hotspots:ui.p.techniques,seen=record()[isLoupe?'hotspots':'techniques'];
  for(const s of list){const b=document.createElement('button'),g=geometry(s,w,h),[x,y]=model.center(s),locked=seen.includes(s.id)||(isLoupe&&!available(s));b.className='pi-target';b.type='button';b.dataset[isLoupe?'hotspot':'technique']=s.id;b.dataset.locked=String(locked);b.setAttribute('aria-label',(isLoupe?'細部：':'技法の所：')+(isLoupe&&!available(s)?'？':s.label||s.note)+(s.optional?'（任意）':''));
   Object.assign(b.style,{left:g.x+'px',top:g.y+'px',width:Math.max(12,g.w)+'px',height:Math.max(12,g.h)+'px',transform:`rotate(${g.turn}deg)`});if(isLoupe&&!available(s)){b.textContent='？';b.classList.add('pi-locked')}
   if(ui.debug)for(const shape of model.shapes(s)){const zone=model.bounds(shape,w,h),reach=model.LOUPE_HIT.reach,halo=document.createElement('div');halo.className='pi-hit-range'+(shape.line?' line':'');halo.dataset.range=s.id;halo.dataset.locked=String(isLoupe&&!available(s));if(isLoupe&&!available(s))halo.textContent='？';Object.assign(halo.style,{left:zone.x-reach-(shape.line?zone.h/2:0)+'px',top:zone.y-reach+'px',width:zone.w+reach*2+(shape.line?zone.h:0)+'px',height:zone.h+reach*2+'px',transform:`rotate(${zone.turn}deg)`});targets.appendChild(halo)}
   b.onfocus=()=>{ui.lastFocus=s.id;if(isLoupe)setLoupe(x,y)};b.onclick=()=>{if(isLoupe&&!locked)inspectSpot(s);else if(!isLoupe&&!locked)applyTechniqueAt(x,y)};targets.appendChild(b);
  }controls();
 }
 function moveTechniqueTag(e,x,y){
  const t=window.PORTRAIT_TECHNIQUES[ui.selected];tag.hidden=!t||e.pointerType==='touch'||ui.busy;if(tag.hidden)return;const [w,h]=dimensions();tag.textContent=t.name;tag.style.left=(34+Math.min(w-180,x*w+18))+'px';tag.style.top=(34+Math.max(0,Math.min(h-36,y*h-30)))+'px';
 }
 function setLoupe(x,y){
  const [w,h]=dimensions();ui.x=Math.max(0,Math.min(1,x));ui.y=Math.max(0,Math.min(1,y));
  loupe.style.left=(34+ui.x*w)+'px';loupe.style.top=(34+ui.y*h)+'px';loupe.style.backgroundImage=`url("${ui.fullImage?.naturalWidth?ui.p.full:ui.p.image}")`;loupe.style.backgroundSize=`${w*LOUPE.zoom}px ${h*LOUPE.zoom}px`;loupe.style.backgroundPosition=`${LOUPE.radius-ui.x*w*LOUPE.zoom}px ${LOUPE.radius-ui.y*h*LOUPE.zoom}px`;
  ui.hot=model.hit(ui.p.hotspots,ui.x,ui.y,h/w,record().hotspots,ui.hot,w);loupe.classList.toggle('hot',!!ui.hot);loupe.dataset.hotspot=ui.hot?.id||'';
 }
 function pointer(e){
  const r=painting.getBoundingClientRect(),[w,h]=dimensions(),a=.5*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),scale=r.width/(w*c+h*sn),dx=e.clientX-(r.left+r.right)/2,dy=e.clientY-(r.top+r.bottom)/2;
  return [((dx*c+dy*sn)/scale+w/2)/w,((-dx*sn+dy*c)/scale+h/2)/h-(e.pointerType==='touch'&&ui.mode==='loupe'?LOUPE.touchLift/h:0)];
 }
 painting.addEventListener('click',e=>{if(ui.consumeClick){ui.consumeClick=false;e.stopPropagation();e.preventDefault()}});
 frame.addEventListener('pointermove',e=>{if(!ui.active||ui.busy)return;const [x,y]=pointer(e);if(ui.mode==='loupe')setLoupe(x,y);else moveTechniqueTag(e,x,y)});
 frame.addEventListener('pointerleave',()=>{tag.hidden=true});
 painting.addEventListener('pointerdown',e=>{ui.consumeClick=false;if(ui.busy)return;ui.consumeClick=true;e.preventDefault();painting.setPointerCapture(e.pointerId);if(e.pointerType==='touch')ui.hot=null;const [x,y]=pointer(e);if(ui.mode==='loupe'){setLoupe(x,y);if(e.pointerType!=='touch'&&ui.hot)inspectSpot(ui.hot)}else{tag.hidden=true;applyTechniqueAt(x,y)}});
 painting.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!ui.busy&&ui.mode==='loupe'){const [x,y]=pointer(e);setLoupe(x,y);if(ui.hot)inspectSpot(ui.hot)}});
 function burst(s){
  if(reduced())return;const [w,h]=dimensions(),[nx,ny]=model.center(s),x=nx*w,y=ny*h,svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','-260 -260 520 520');svg.classList.add('pi-burst');svg.style.left=x+'px';svg.style.top=y+'px';let d='';
  for(let i=0;i<46;i++){const a=i/46*Math.PI*2,r1=70+i%5*8;d+=`M${Math.cos(a)*r1} ${Math.sin(a)*r1}L${Math.cos(a+.012)*250} ${Math.sin(a+.012)*250}L${Math.cos(a-.012)*250} ${Math.sin(a-.012)*250}Z`}
  const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('fill','#fff');p.setAttribute('stroke','#111');p.setAttribute('stroke-width','1.2');svg.appendChild(p);marks.appendChild(svg);
  if(s.sfx){const t=document.createElement('div');t.className='pi-fx';t.textContent=s.sfx;t.style.left=x+40+'px';t.style.top=y-110+'px';marks.appendChild(t)}
 }
 function zoom(s){
  if(!s||reduced()){el('.pi-view').style.transform='';return}const [x,y]=model.center(s),[w,h]=dimensions(),fx=frame.offsetLeft+34+x*w,fy=frame.offsetTop+34+y*h;el('.pi-view').style.transformOrigin=`${fx}px ${fy}px`;el('.pi-view').style.transform=`translate(${740-fx}px,${430-fy}px) scale(1.55)`;
  painting.style.backgroundImage=`url("${ui.fullImage?.naturalWidth?ui.p.full:ui.p.image}")`;
 }
 function talk(lines,token=ui.generation){
  return new Promise(resolve=>{
   if(!ui.active||token!==ui.generation){resolve(false);return}
   mangaStage.classList.add('portrait-talk');
   say(lines.map(l=>[l.speaker||'',l.text,l.emotion||'通常']),()=>{
    if(!ui.active||token!==ui.generation){resolve(false);return}
    state.mode='portrait';mangaStage.classList.remove('portrait-talk');render();resolve(true);
   });
  });
 }
 async function oblique(token){
  const image=el('.pi-oblique');root.dataset.special='oblique';image.hidden=false;image.src=ui.p.oblique[0];image.dataset.step='wide';await image.decode().catch(()=>{});
  if(!await wait(1000,token))return;image.src=ui.p.oblique[1];image.dataset.step='zoom';await image.decode().catch(()=>{});
  if(!await wait(1200,token))return;image.hidden=true;image.removeAttribute('src');delete root.dataset.special;
 }
 async function inspectSpot(s,replay=false){
  if(!s||ui.busy||!ui.active||ui.mode!=='loupe'||(!replay&&(!available(s)||record().hotspots.includes(s.id))))return;const token=ui.generation;ui.busy=true;controls();ui.lastFocus=s.id;
  const r=record(),fresh=!r.hotspots.includes(s.id);ui.pendingSpot=fresh?s.id:null;if(fresh){r.hotspots.push(s.id);playSE('newCommand')}
  renderMarks(fresh?s.id:null);progress();if(fresh){burst(s);playSE('commandClick')}
  loupe.classList.add('off');if(!await wait(650,token))return;await loadFull();if(!ui.active||token!==ui.generation)return;zoom(s);
  if(!await talk(s.lines,token))return;
  if(!ui.active||token!==ui.generation)return;
  ui.pendingSpot=null;zoom();painting.style.backgroundImage=`url("${ui.p.image}")`;renderMarks();if(!replay){await unlockTechniques(token);if(!ui.active||token!==ui.generation)return}renderMarks();ui.busy=false;progress();rebuildTargets();controls();loupe.classList.toggle('off',ui.mode!=='loupe');setLoupe(ui.x,ui.y);if(!replay)await checkDone(token);focusTarget();
 }
 async function techniqueMessage(line){
  const token=ui.generation;ui.busy=true;controls();tag.hidden=true;await talk(Array.isArray(line)?line:[line],token);if(ui.active&&token===ui.generation){ui.busy=false;controls();focusTarget()}
 }
 function applyTechniqueAt(x,y){
  if(!ui.active||ui.busy||ui.mode!=='technique')return;
  if(!ui.selected)return techniqueMessage(ui.p.selectTechniqueLine);
  if(ui.p.noTechniqueLine)return techniqueMessage(ui.p.noTechniqueLine);
  const [w,h]=dimensions(),hit=model.hit(ui.p.techniques,x,y,h/w,record().techniques,null,w),s=hit&&ui.p.techniques.find(t=>t.id===hit.id);
  if(!s||s.technique!==ui.selected)return techniqueMessage(ui.p.wrongLine);
  return inspectTechnique(s);
 }
 async function inspectTechnique(s,replay=false){
  if(!s||ui.busy||!ui.active||ui.mode!=='technique')return;const r=record();if(replay?!r.techniques.includes(s.id):r.techniques.includes(s.id))return;
  const token=ui.generation;ui.busy=true;controls();tag.hidden=true;ui.lastFocus=s.id;
  if(!replay){ui.preview=s.id;renderMarks(s.id);if(s.reveal==='oblique'){await oblique(token)}else if(!await wait(s.reveal==='arch'?1700:600,token))return;if(!ui.active||token!==ui.generation)return}
  if(!await talk(s.lines,token))return;
  if(!replay){r.techniques.push(s.id);if(s.flag)state.flags[s.flag]=true;playSE('commandClick')}
  ui.preview=null;renderMarks();progress();ui.busy=false;rebuildTargets();if(!replay)await checkDone(token);focusTarget();
 }
 function focusTarget(){if(!ui.active||ui.busy)return;const b=[...targets.children].find(b=>(b.dataset.hotspot||b.dataset.technique)===ui.lastFocus);(b&&!b.disabled?b:marks.querySelector(`button[data-spot="${ui.lastFocus}"],button[data-technique="${ui.lastFocus}"]`)||$('portraitBack')).focus({preventScroll:true})}
 async function checkDone(token){
  const r=record();if(r.done||!model.complete(ui.id,r))return;
  ui.busy=true;controls();if(!await wait(400,token))return;
  r.done=true;state.flags[ui.p.doneFlag]=true;if(!state.nameCards.includes(ui.p.card.id))state.nameCards.push(ui.p.card.id);
  card.hidden=false;card.className='pi-card show';playSE('item');status('手がかりのコマを読み解いた。');
  if(!await wait(700,token))return;
  if(!await talk([{speaker:'サイジ',emotion:'確信',text:'（仮）手帳に描いとけ。ネームで使う。'}],token))return;
  card.className='pi-card fly';playSE('newCommand');const menu=$('menu').getBoundingClientRect(),rect=card.getBoundingClientRect(),scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));card.style.setProperty('--pi-fly-x',((menu.left+menu.width/2-rect.left-rect.width/2)/scale)+'px');card.style.setProperty('--pi-fly-y',((menu.top+menu.height/2-rect.top-rect.height/2)/scale)+'px');
  if(!await wait(900,token))return;card.hidden=true;card.className='pi-card';$('menu').classList.add('pi-bump');status('サイジのノートに「手がかりのコマ」を記録した。');ui.busy=false;controls();
 }
 async function setMode(mode){
  if(!ui.active||ui.busy||!['loupe','technique'].includes(mode)||mode==='technique'&&!model.known(state).length)return;
  ui.mode=mode;ui.hot=null;root.dataset.mode=mode;frame.style.left='400px';frame.style.transform='';loupe.classList.toggle('off',mode!=='loupe');painting.style.cursor=mode==='loupe'?'none':'pointer';tag.hidden=true;
  if(mode==='technique'){state.flags[window.PORTRAIT_TECHNIQUE_UNLOCK.seen]=true;releaseFull()}else{await loadFull();if(!ui.active||ui.mode!=='loupe')return;setLoupe(ui.x,ui.y)}
  $('portraitLoupeTool').classList.toggle('on',mode==='loupe');$('portraitTechniqueTool').classList.toggle('on',mode==='technique');renderMarks();progress();renderBookmarks();rebuildTargets();controls();
 }
 $('portraitLoupeTool').onclick=()=>setMode('loupe');$('portraitTechniqueTool').onclick=()=>setMode('technique');$('portraitBack').onclick=()=>close();
 cutoutCommand($('portraitLoupeTool'),'拡大鏡',['s1','s2','pi-white-goth'],0);cutoutCommand($('portraitTechniqueTool'),'技法',['s4','pi-white-goth'],1);
 root.addEventListener('keydown',e=>{
  if(!ui.active||state.mode==='dialogue')return;
  if(e.key==='Escape'&&!ui.busy){e.preventDefault();e.stopPropagation();close();return}
  if(e.key==='Tab'){
   const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),i=buttons.indexOf(document.activeElement);if(!buttons.length)return;
   if(e.shiftKey&&i<=0){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&i===buttons.length-1){e.preventDefault();buttons[0].focus()}
  }
 });
 function open(id,options={}){
  const p=window.PORTRAITS[id];if(!Object.hasOwn(window.PORTRAITS,id)||!p||deductionActive)return false;
  if(notebookOpen)closeNotebook();
  resetPortraitInspect();resetCommandMotion();closeDialogueLayer();ui.active=true;ui.id=id;ui.p=p;ui.debug=!!options.debug;mangaStage.classList.toggle('portrait-debug',ui.debug);ui.generation++;ui.busy=false;ui.mode='loupe';ui.returnFocus=document.activeElement;ui.lastFocus=null;ui.hot=null;ui.pendingSpot=null;ui.selected=null;ui.preview=null;record();model.syncFlags(state);
  root.style.setProperty('--pi-image-h',dimensions()[1]+'px');root.dataset.portrait=id;root.dataset.mode='loupe';root.hidden=false;card.hidden=true;el('.pi-oblique').hidden=true;el('.pi-plate').textContent=p.title;painting.style.backgroundImage=`url("${p.image}")`;
  const pic=el('.pi-card-pic');pic.style.backgroundImage=`url("${p.card.image||p.image}")`;pic.style.backgroundSize='cover';pic.style.backgroundPosition='center';
  if(!p.card.image&&p.card.crop){const [x0,y0,x1,y1]=p.card.crop,[iw,ih]=p.size,k=Math.min(294/(iw*(x1-x0)),374/(ih*(y1-y0)));pic.style.backgroundSize=`${iw*k}px ${ih*k}px`;pic.style.backgroundPosition=`${147-(x0+x1)/2*iw*k}px ${187-(y0+y1)/2*ih*k}px`;}el('.pi-card-text').replaceChildren(document.createTextNode(p.card.title));const detail=document.createElement('small');detail.textContent=p.card.text;el('.pi-card-text').appendChild(detail);
  state.mode='portrait';render();progress();renderMarks();renderBookmarks();setMode('loupe');root.getBoundingClientRect();mangaStage.classList.add('portrait-color-transition','portrait-active');requestAnimationFrame(()=>{if(ui.active)mangaStage.classList.add('portrait-mono')});status(record().done?'読み解き済み。付せんと赤丸を見返せます。':p.description||'');root.tabIndex=-1;root.focus({preventScroll:true});return true;
 }
 function cleanup(animate=false){
  ui.generation++;ui.busy=false;ui.active=false;ui.hot=null;ui.pendingSpot=null;ui.preview=null;ui.unlocking=false;root.classList.remove('pi-unlocking');tag.hidden=true;bookmarks.hidden=true;for(const [id,resolve] of timers){clearTimeout(id);resolve(false)}timers.clear();releaseFull();el('.pi-oblique').hidden=true;el('.pi-oblique').removeAttribute('src');delete root.dataset.special;
  zoom();frame.style.transform='';card.hidden=true;card.className='pi-card';mangaStage.classList.remove('portrait-active','portrait-mono','portrait-talk','portrait-debug');if(!animate)mangaStage.classList.remove('portrait-color-transition');$('menu').classList.remove('pi-bump');
 }
 function close(){
  if(!ui.active||ui.busy)return;const focus=ui.returnFocus;cleanup(true);closeDialogueLayer();state.mode='exploration';render();const generation=ui.generation;setTimeout(()=>{if(!ui.active&&generation===ui.generation){root.hidden=true;mangaStage.classList.remove('portrait-color-transition')}},reduced()?0:800);(focus?.isConnected?focus:$('menu')).focus({preventScroll:true});
 }
 window.portraitInspectCast=()=>ui.active?[{id:'haruki'},{id:'saiji'},{id:'nakako'}]:null;
 window.resetPortraitInspect=function(){cleanup();root.hidden=true};
 window.openPortraitInspect=open;
 window.PortraitInspect={open,close,setMode,hit:model.hit,state:()=>({active:ui.active,id:ui.id,mode:ui.mode,selected:ui.selected,busy:ui.busy,full:root.dataset.full,generation:ui.generation})};
 window.syncPortraitDisplay=function(){
  const display=(SCENARIO.portraitDisplays||[]).find(p=>p.room===state.room),scene=$('scene');let image=$('corridorPortrait');
  if(!display){image?.remove();return}
  if(!image){image=document.createElement('div');image.id='corridorPortrait';image.setAttribute('aria-hidden','true');scene.appendChild(image)}
  const g=coverGeometry(),[x,y,w,h]=display.box;Object.assign(image.style,{left:g.ox+x*g.scale+'px',top:g.oy+y*g.scale+'px',width:w*g.scale+'px',height:h*g.scale+'px',borderWidth:7*g.scale+'px',backgroundImage:`url("${PORTRAITS[display.portrait].image}")`});
  const time=lightingTime(calendar().label);image.dataset.lighting=time;image.style.filter=time==='yoru'?'brightness(.32) saturate(.7)':time==='yu'?'sepia(.28) saturate(.8) brightness(.85)':time==='asa'?'sepia(.15) brightness(1)':'none';
 };
 const debugPlace=document.createElement('span');debugPlace.id='portraitDebugPlace';debugPlace.textContent='図案室（仮）';debugPlace.setAttribute('aria-label','検証用の図案室');$('monoLayer').appendChild(debugPlace);
 syncPortraitDisplay();
 const debug=new URLSearchParams(location.search).get('debug');if(Object.hasOwn(PORTRAITS,debug||''))document.fonts.ready.then(async()=>{if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));while(!$('loadingNotice').hidden)await new Promise(resolve=>setTimeout(resolve,16));startNewGame();state.flags.introSeen=true;state.mode='exploration';$('opening').classList.add('hidden');render();open(debug,{debug:true})});
})();

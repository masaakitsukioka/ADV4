'use strict';
(function(){
 const model=window.SaikachiPortraits,root=document.createElement('section');root.id='portraitInspect';root.hidden=true;root.setAttribute('aria-label','肖像の調査');
 root.innerHTML='<div class="pi-koma"><div class="pi-wall"></div><div class="pi-view"><div class="pi-book"><div class="pi-no"></div><div class="pi-ref-wrap"><div class="pi-reference"></div><div class="pi-ref-marks"></div></div><div class="pi-cap"></div><div class="pi-credit"></div><div class="pi-slip"><b>貸出票</b>葛城　図書室<br>返却 7月24日</div></div><div class="pi-frame"><div class="pi-painting"></div><div class="pi-targets"></div><div class="pi-marks"></div><div class="pi-loupe off"><span class="pi-hint">！</span></div><div class="pi-plate"></div></div></div><img class="pi-oblique" hidden alt="左の壁際から見た足元の白い筋"></div><aside class="pi-tools" aria-label="肖像を調べる道具"><span class="pi-stamp pi-heading">肖像</span><button id="portraitLoupeTool" class="pi-tool" type="button">拡大鏡</button><button id="portraitCompareTool" class="pi-tool" type="button">見比べる</button><button id="portraitBack" class="pi-stamp" type="button">↪ 戻る</button><div class="pi-prog" style="top:440px"><h4>細部</h4><div class="pi-slots" id="portraitSpotSlots"></div></div><div class="pi-prog" style="top:540px"><h4>見比べ</h4><div class="pi-slots" id="portraitDiffSlots"></div></div><p class="pi-status" role="status" aria-live="polite"></p></aside><div class="pi-card" hidden><div class="pi-card-pic"></div><div class="pi-card-text"></div><div class="pi-card-tag">読み解き</div></div>';
 $('monoLayer').appendChild(root);
 const el=s=>root.querySelector(s),painting=el('.pi-painting'),frame=el('.pi-frame'),marks=el('.pi-marks'),loupe=el('.pi-loupe'),book=el('.pi-book'),ref=el('.pi-reference'),refMarks=el('.pi-ref-marks'),targets=el('.pi-targets'),card=el('.pi-card');
 const ui={active:false,id:null,p:null,mode:'loupe',busy:false,generation:0,fullImage:null,fullPromise:null,hot:null,x:.5,y:.5,refW:484,refH:648,lastFocus:null,returnFocus:null};
 const LOUPE={radius:100,zoom:2.4,touchLift:110};
 root.style.setProperty('--pi-loupe-size',LOUPE.radius*2+'px');
 root.style.setProperty('--pi-loupe-radius',LOUPE.radius+'px');
 const timers=new Map();
 function available(s){return model.available(s,record().hotspots.filter(id=>id!==ui.pendingSpot))}
 function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
 function wait(ms,token=ui.generation){return new Promise(resolve=>{const id=setTimeout(()=>{timers.delete(id);resolve(ui.active&&token===ui.generation)},reduced()?0:ms);timers.set(id,resolve)})}
 function record(){state.portraits??={};state.nameCards??=[];return state.portraits[ui.id]??={hotspots:[],diffs:[],done:false}}
 function status(text){el('.pi-status').textContent=text}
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
  for(const b of root.querySelectorAll('button'))b.disabled=ui.busy||b.dataset.locked==='true'||(b.classList.contains('pi-sticky')&&ui.mode!=='loupe');
  $('portraitLoupeTool').setAttribute('aria-pressed',String(ui.mode==='loupe'));$('portraitCompareTool').setAttribute('aria-pressed',String(ui.mode==='compare'));
 }
 function progress(){
  const r=record();
  for(const [id,list,key] of [['portraitSpotSlots',ui.p.hotspots,'hotspots'],['portraitDiffSlots',ui.p.compare.diffs,'diffs']]){
   $(id).replaceChildren();for(const [i,s] of list.entries()){
    const n=document.createElement('span'),got=r[key].includes(s.id);n.className='pi-slot'+(key==='diffs'?' rc':'')+(got?' got':'');n.textContent=got?(key==='diffs'?'○':s.id.split('-').at(-1)):'';const label=key==='hotspots'&&!got&&!available(s)?'？':s.label||s.note;if(label==='？')n.textContent='？';n.title=label;n.setAttribute('aria-label',label+(s.optional?'（ご褒美・任意）':'')+(got?'：発見済み':'：未発見'));$(id).appendChild(n);
   }
  }
 }
 function geometry(s,w,h){
  if(s.box)return {x:s.box[0]*w,y:s.box[1]*h,w:(s.box[2]-s.box[0])*w,h:(s.box[3]-s.box[1])*h,turn:0};
  const [x0,y0,x1,y1]=s.line,dx=(x1-x0)*w,dy=(y1-y0)*h,length=Math.hypot(dx,dy),cx=(x0+x1)/2*w,cy=(y0+y1)/2*h;
  return {x:cx-length/2-8,y:cy-(s.width||.04)*w/2-8,w:length+16,h:(s.width||.04)*w+16,turn:Math.atan2(dy,dx)*180/Math.PI};
 }
 function circle(parent,s,w,h,animate=false){
  const g=geometry(s,w,h),c=document.createElement('div');c.className='pi-circle';if(!animate)c.style.animation='none';c.dataset.mark=s.id;Object.assign(c.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px',transform:`rotate(${g.turn}deg)`});parent.appendChild(c);return g;
 }
 function renderMarks(freshId=null){
  marks.replaceChildren();refMarks.replaceChildren();const r=record(),[w,h]=dimensions(),occupied=[];
  for(const s of ui.p.hotspots.filter(s=>r.hotspots.includes(s.id))){
   circle(marks,s,w,h,s.id===freshId);const [x,y]=model.center(s),g=geometry(s,w,h),sticky=document.createElement('button');sticky.className='pi-sticky';sticky.type='button';sticky.setAttribute('aria-label',s.label+'の会話を読み返す');sticky.disabled=ui.busy||ui.mode!=='loupe';sticky.onclick=()=>{if(ui.mode==='loupe')inspectSpot(s,true)};if(s.id!==freshId)sticky.style.animation='none';sticky.textContent=s.id.split('-').at(-1);sticky.dataset.spot=s.id;const base=[Math.min(w-70,x*w+g.w/2-14),Math.max(0,y*h-Math.min(g.h/2,60)-40)],candidates=[[0,0],[-80,0],[80,0],[0,72],[0,-72],[-80,72],[80,72]].map(([dx,dy])=>[Math.max(0,Math.min(w-70,base[0]+dx)),Math.max(0,Math.min(h-62,base[1]+dy))]),pos=candidates.find(([sx,sy])=>occupied.every(([ox,oy])=>sx+78<ox||sx>ox+78||sy+70<oy||sy>oy+70))||candidates[0];occupied.push(pos);sticky.style.left=pos[0]+'px';sticky.style.top=pos[1]+'px';sticky.style.transform=`rotate(${(ui.p.hotspots.indexOf(s)%3-1)*6}deg)`;marks.appendChild(sticky);
  }
  ui.p.compare.diffs.forEach((d,i)=>{if(!r.diffs.includes(d.id))return;circle(marks,d,w,h,d.id===freshId);
   const refShape=d.refBox?{id:d.id,box:d.refBox}:(ui.p.compare.ref.image?null:d);
   if(refShape)circle(refMarks,refShape,ui.refW,ui.refH,d.id===freshId);
   const n=document.createElement('div');n.className='pi-note';if(d.id!==freshId)n.style.animation='none';n.textContent=d.note;n.dataset.diff=d.id;
   const point=refShape?model.center(refShape):[.1,.25+i*.22];n.style.left=Math.max(-10,Math.min(210,point[0]*ui.refW-80))+'px';n.style.top=Math.max(0,Math.min(ui.refH-48,point[1]*ui.refH-40+i*12))+'px';refMarks.appendChild(n);
  });
 }
 function rebuildTargets(){
  targets.replaceChildren();const [w,h]=dimensions(),list=ui.mode==='loupe'?ui.p.hotspots:ui.p.compare.diffs;
  list.forEach(s=>{const b=document.createElement('button'),g=geometry(s,w,h),[x,y]=model.center(s);b.className='pi-target';b.type='button';b.dataset[ui.mode==='loupe'?'hotspot':'diff']=s.id;const locked=ui.mode==='loupe'&&(!available(s)||record().hotspots.includes(s.id));b.dataset.locked=String(locked);b.setAttribute('aria-label',(ui.mode==='loupe'?'細部：':'違い：')+(ui.mode==='loupe'&&!available(s)?'？':s.label||s.note)+(s.optional?'（任意）':''));
   Object.assign(b.style,{left:g.x+'px',top:g.y+'px',width:Math.max(12,g.w)+'px',height:Math.max(12,g.h)+'px',transform:`rotate(${g.turn}deg)`});
   if(ui.mode==='loupe'&&!available(s)){b.textContent='？';b.classList.add('pi-locked')}
   if(ui.debug&&ui.mode==='loupe'){const zone=model.bounds(s,w,h),reach=model.LOUPE_HIT.reach,halo=document.createElement('div');halo.className='pi-hit-range'+(s.line?' line':'');halo.dataset.range=s.id;halo.dataset.locked=String(!available(s));if(!available(s))halo.textContent='？';Object.assign(halo.style,{left:zone.x-reach-(s.line?zone.h/2:0)+'px',top:zone.y-reach+'px',width:zone.w+reach*2+(s.line?zone.h:0)+'px',height:zone.h+reach*2+'px',transform:`rotate(${zone.turn}deg)`});targets.appendChild(halo)}
   b.onfocus=()=>{ui.lastFocus=s.id;if(ui.mode==='loupe')setLoupe(x,y)};b.onclick=()=>{if(ui.mode==='loupe'&&!locked)inspectSpot(s);else if(ui.mode==='compare') inspectDiff(s)};targets.appendChild(b);
  });controls();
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
 frame.addEventListener('pointermove',e=>{if(!ui.active||ui.busy||ui.mode!=='loupe')return;const [x,y]=pointer(e);setLoupe(x,y)});
 painting.addEventListener('pointerdown',e=>{ui.consumeClick=false;if(ui.busy)return;ui.consumeClick=true;e.preventDefault();painting.setPointerCapture(e.pointerId);if(e.pointerType==='touch')ui.hot=null;const [x,y]=pointer(e);if(ui.mode==='loupe'){setLoupe(x,y);if(e.pointerType!=='touch'&&ui.hot)inspectSpot(ui.hot)}else inspectDiff(model.compareHit(ui.p.compare.diffs,x,y,dimensions()[1]/600,record().diffs))});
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
  if(s.special==='oblique'&&ui.p.oblique)await oblique(token);
  if(!ui.active||token!==ui.generation)return;
  ui.pendingSpot=null;zoom();painting.style.backgroundImage=`url("${ui.p.image}")`;renderMarks();ui.busy=false;progress();rebuildTargets();controls();loupe.classList.toggle('off',ui.mode!=='loupe');setLoupe(ui.x,ui.y);if(!replay)await checkDone(token);focusTarget();
 }
 async function inspectDiff(d){
  if(ui.busy||!ui.active)return;const token=ui.generation;ui.busy=true;controls();
  if(!d){await talk([ui.p.compare.sameLine],token);if(ui.active&&token===ui.generation){ui.busy=false;controls()}return}
  ui.lastFocus=d.id;const r=record(),fresh=!r.diffs.includes(d.id);if(fresh){r.diffs.push(d.id);playSE('commandClick')}
  renderMarks(fresh?d.id:null);progress();if(fresh)burst(d);if(!await wait(500,token))return;
  if(!await talk(d.lines,token))return;renderMarks();ui.busy=false;controls();await checkDone(token);focusTarget();
 }
 function focusTarget(){if(!ui.active||ui.busy)return;const b=[...targets.children].find(b=>(b.dataset.hotspot||b.dataset.diff)===ui.lastFocus);(b&&!b.disabled?b:marks.querySelector(`[data-spot="${ui.lastFocus}"]`)||$('portraitBack')).focus({preventScroll:true})}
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
 async function setMode(mode,introduce=true){
  if(!ui.active||ui.busy)return;ui.mode=mode;root.dataset.mode=mode;book.classList.toggle('open',mode==='compare');frame.style.left=mode==='compare'?'690px':'400px';frame.style.transform=mode==='compare'?'scale(.9)':'';loupe.classList.toggle('off',mode!=='loupe');painting.style.cursor=mode==='loupe'?'none':'pointer';
  $('portraitLoupeTool').classList.toggle('on',mode==='loupe');$('portraitCompareTool').classList.toggle('on',mode==='compare');rebuildTargets();controls();
  if(mode==='loupe'){await loadFull();if(ui.active&&ui.mode==='loupe')setLoupe(ui.x,ui.y)}else{
   releaseFull();playSE('commandClick');
   if(introduce&&!record().diffs.length){const token=ui.generation;ui.busy=true;controls();if(!await wait(650,token))return;await talk([{speaker:'ハルキ',emotion:'通常',text:'（仮）元の絵と並べて、違う所を探そう。'}],token);if(ui.active&&token===ui.generation){ui.busy=false;controls()}}
  }
 }
 $('portraitLoupeTool').onclick=()=>setMode('loupe');$('portraitCompareTool').onclick=()=>setMode('compare');$('portraitBack').onclick=()=>close();
 cutoutCommand($('portraitLoupeTool'),'拡大鏡',['s1','s2','pi-white-goth'],0);cutoutCommand($('portraitCompareTool'),'見比べる',['s4','pi-white-goth','s2','s3'],1);
 root.addEventListener('keydown',e=>{
  if(!ui.active||state.mode==='dialogue')return;
  if(e.key==='Escape'&&!ui.busy){e.preventDefault();e.stopPropagation();close();return}
  if(e.key==='Tab'){
   const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),i=buttons.indexOf(document.activeElement);if(!buttons.length)return;
   if(e.shiftKey&&i<=0){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&i===buttons.length-1){e.preventDefault();buttons[0].focus()}
  }
 });
 function configureReference(){
  const source=ui.p.compare.ref,image=new Image(),token=ui.generation;image.src=source.image||ui.p.image;
  ref.style.backgroundImage=`url("${source.image||ui.p.image}")`;ref.classList.toggle('pi-print',!source.image);el('.pi-no').textContent=source.image?'図版 12':'図版（仮）';el('.pi-cap').textContent=source.caption;el('.pi-credit').textContent=source.credit;
  const fit=()=>{if(token!==ui.generation)return;const [nw,nh]=source.image?[image.naturalWidth||484,image.naturalHeight||648]:ui.p.size,k=Math.min(484/nw,648/nh);ui.refW=nw*k;ui.refH=nh*k;for(const e of [ref,refMarks])Object.assign(e.style,{width:ui.refW+'px',height:ui.refH+'px',left:(484-ui.refW)/2+'px',top:(648-ui.refH)/2+'px'});renderMarks()};fit();image.decode().then(fit).catch(()=>status('図版を読み込めませんでした。'));
 }
 function open(id,options={}){
  const p=window.PORTRAITS[id];if(!Object.hasOwn(window.PORTRAITS,id)||!p||deductionActive)return false;
  if(notebookOpen)closeNotebook();
  resetPortraitInspect();resetCommandMotion();closeDialogueLayer();ui.active=true;ui.id=id;ui.p=p;ui.debug=!!options.debug;mangaStage.classList.toggle('portrait-debug',ui.debug);ui.generation++;ui.busy=false;ui.mode='loupe';ui.returnFocus=document.activeElement;ui.lastFocus=null;ui.hot=null;ui.pendingSpot=null;record();
  root.style.setProperty('--pi-image-h',dimensions()[1]+'px');root.dataset.portrait=id;root.dataset.mode='loupe';root.hidden=false;card.hidden=true;el('.pi-oblique').hidden=true;el('.pi-plate').textContent=p.title;painting.style.backgroundImage=`url("${p.image}")`;
  const pic=el('.pi-card-pic');pic.style.backgroundImage=`url("${p.card.image||p.image}")`;pic.style.backgroundSize='cover';pic.style.backgroundPosition='center';
  if(!p.card.image&&p.card.crop){const [x0,y0,x1,y1]=p.card.crop,[iw,ih]=p.size,k=Math.min(294/(iw*(x1-x0)),374/(ih*(y1-y0)));pic.style.backgroundSize=`${iw*k}px ${ih*k}px`;pic.style.backgroundPosition=`${147-(x0+x1)/2*iw*k}px ${187-(y0+y1)/2*ih*k}px`;}el('.pi-card-text').replaceChildren(document.createTextNode(p.card.title));const detail=document.createElement('small');detail.textContent=p.card.text;el('.pi-card-text').appendChild(detail);
  state.mode='portrait';render();progress();configureReference();setMode('loupe',false);root.getBoundingClientRect();mangaStage.classList.add('portrait-color-transition','portrait-active');requestAnimationFrame(()=>{if(ui.active)mangaStage.classList.add('portrait-mono')});status(record().done?'読み解き済み。付せんと赤丸を見返せます。':p.description||'');root.tabIndex=-1;root.focus({preventScroll:true});return true;
 }
 function cleanup(animate=false){
  ui.generation++;ui.busy=false;ui.active=false;ui.hot=null;ui.pendingSpot=null;for(const [id,resolve] of timers){clearTimeout(id);resolve(false)}timers.clear();releaseFull();el('.pi-oblique').hidden=true;el('.pi-oblique').removeAttribute('src');delete root.dataset.special;
  zoom();frame.style.transform='';card.hidden=true;card.className='pi-card';mangaStage.classList.remove('portrait-active','portrait-mono','portrait-talk','portrait-debug');if(!animate)mangaStage.classList.remove('portrait-color-transition');$('menu').classList.remove('pi-bump');
 }
 function close(){
  if(!ui.active||ui.busy)return;const focus=ui.returnFocus;cleanup(true);closeDialogueLayer();state.mode='exploration';render();const generation=ui.generation;setTimeout(()=>{if(!ui.active&&generation===ui.generation){root.hidden=true;mangaStage.classList.remove('portrait-color-transition')}},reduced()?0:800);(focus?.isConnected?focus:$('menu')).focus({preventScroll:true});
 }
 window.portraitInspectCast=()=>ui.active?[{id:'haruki'},{id:'saiji'},{id:'nakako'}]:null;
 window.resetPortraitInspect=function(){cleanup();root.hidden=true};
 window.openPortraitInspect=open;
 window.PortraitInspect={open,close,setMode,hit:model.hit,state:()=>({active:ui.active,id:ui.id,mode:ui.mode,busy:ui.busy,full:root.dataset.full,generation:ui.generation})};
 window.syncPortraitDisplay=function(){
  const display=(SCENARIO.portraitDisplays||[]).find(p=>p.room===state.room),scene=$('scene');let image=$('corridorPortrait');
  if(!display){image?.remove();return}
  if(!image){image=document.createElement('div');image.id='corridorPortrait';image.setAttribute('aria-hidden','true');scene.appendChild(image)}
  const g=coverGeometry(),[x,y,w,h]=display.box;Object.assign(image.style,{left:g.ox+x*g.scale+'px',top:g.oy+y*g.scale+'px',width:w*g.scale+'px',height:h*g.scale+'px',borderWidth:7*g.scale+'px',backgroundImage:`url("${PORTRAITS[display.portrait].image}")`});
  const time=lightingTime(calendar().label);image.dataset.lighting=time;image.style.filter=time==='yoru'?'brightness(.32) saturate(.7)':time==='yu'?'sepia(.28) saturate(.8) brightness(.85)':time==='asa'?'sepia(.15) brightness(1)':'none';
 };
 const debugPlace=document.createElement('span');debugPlace.id='portraitDebugPlace';debugPlace.textContent='図案室（仮）';debugPlace.setAttribute('aria-label','検証用の図案室');$('monoLayer').appendChild(debugPlace);
 syncPortraitDisplay();
 const debug=new URLSearchParams(location.search).get('debug');if(Object.hasOwn(PORTRAITS,debug||''))document.fonts.ready.then(()=>{startNewGame();state.flags.introSeen=true;state.mode='exploration';$('opening').classList.add('hidden');render();open(debug,{debug:true})});
})();

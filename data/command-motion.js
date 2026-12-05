'use strict';
// Per-item motion values are copied from design/cmd-motion-261205/index.html.
const commandMotion={busy:false,phase:'base',focus:0,generation:0,pendingRender:false,enterAfterMove:false};
const commandMotionLabels={move:'移動',listen:'聞く',investigate:'調べる',search:'探す',show:'見せる',showRecipient:'見せる'};
const commandMotionFrames={
 baseOut:[{transform:'translateX(0) rotate(0deg)',offset:0,easing:'cubic-bezier(.3,0,.5,1)'},{transform:'translateX(14px) rotate(1.5deg)',offset:.22,easing:'cubic-bezier(.6,0,.85,.45)'},{transform:'translateX(-620px) rotate(-5deg)',offset:1}],
 baseIn:[{transform:'translateX(-620px) rotate(-5deg)',offset:0,easing:'cubic-bezier(.15,.75,.35,1)'},{transform:'translateX(12px) rotate(1deg)',offset:.72,easing:'cubic-bezier(.4,0,.4,1)'},{transform:'translateX(0) rotate(0deg)',offset:1}],
 subsIn:[{transform:'translateX(560px) rotate(6deg)',offset:0,easing:'cubic-bezier(.12,.8,.32,1)'},{transform:'translateX(-12px) rotate(-1deg)',offset:.7,easing:'cubic-bezier(.4,0,.4,1)'},{transform:'translateX(0) rotate(0deg)',offset:1}],
 subsOut:[{transform:'translateX(0) rotate(0deg)',offset:0,easing:'cubic-bezier(.3,0,.5,1)'},{transform:'translateX(-12px) rotate(-1deg)',offset:.2,easing:'cubic-bezier(.6,0,.85,.45)'},{transform:'translateX(600px) rotate(7deg)',offset:1}]
};
const commandReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function commandAnimate(el,frames,duration,delay=0,name=''){
 for(const a of el.getAnimations())if(a.id.startsWith('command-motion-'))a.cancel();
 const reduced=commandReduced();
 if(reduced){const outgoing=name==='baseOut'||name==='subsOut'||name==='headOut';frames=[{opacity:outgoing?1:0},{opacity:outgoing?0:1}];duration=120;delay=0}
 const a=el.animate(frames,{duration,delay,fill:'both'});a.id='command-motion-'+name;return a.finished.catch(()=>{});
}
function animateCommandRows(box,name,duration,start,stagger){
 const extra=box==='commandRoots'?Math.max(0,parseFloat(mangaStage.style.getPropertyValue('--extra-x'))-($('scene').offsetWidth-1398)):0;
 return Promise.all([...$(box).children].map((el,i)=>{
  if(commandReduced()&&name==='baseIn')el.style.transform='';
  if(name==='baseIn')el.classList.remove('on');
  const frames=commandMotionFrames[name].map((f,j)=>({...f,...(extra?{translate:(name==='baseOut'?(j===2?-extra:0):(j===0?-extra:0))+'px 0'}:{})}));
  return commandAnimate(el,frames,duration,start+i*stagger,name);
 }));
}
async function swapCommandHeading(text,delay=0){
 const generation=commandMotion.generation,head=$('commandTitle');
 await commandAnimate(head,[{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(-24px)'}],160,delay,'headOut');
 if(generation!==commandMotion.generation)return;head.firstChild.textContent=text;
 await commandAnimate(head,[{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'translateX(0)'}],220,0,'headIn');
}
function initCommandMotion(){
 $('commandWindows').prepend($('commandTitle'));$('commandTitle').innerHTML='<span class="command-heading-stamp">捜査</span>';
 const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');defs.setAttribute('width','0');defs.setAttribute('height','0');defs.style.position='absolute';defs.setAttribute('aria-hidden','true');
 defs.innerHTML='<filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 1.95" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="t"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="8" result="w"/><feDisplacementMap in="t" in2="w" scale="2.2"/></filter>';
 mangaStage.appendChild(defs);
 document.addEventListener('click',e=>{if(commandMotion.busy&&e.target.closest?.('#commandWindows')){e.preventDefault();e.stopImmediatePropagation()}},true);
}
function cutoutCommand(button,text,styles,index){
 const effects=[...button.querySelectorAll('.new-command-effects')];button.replaceChildren();
 const discovery=document.createElement('span');discovery.className='command-discovery';
 const ink=document.createElement('span');ink.className='command-ink';
 [...text].forEach((ch,j)=>{const b=document.createElement('b');b.textContent=ch;b.className=styles[j]||'s3';b.style.transform=transforms[(index+j)%transforms.length];ink.appendChild(b)});
 discovery.appendChild(ink);for(const effect of effects)discovery.appendChild(effect);button.appendChild(discovery);
 button.setAttribute('aria-label',text);button.dataset.collage='true';button.dataset.rawLabel=text;
}
function layoutCommandCutouts(){
 const rows=[...$('commandChildren').querySelectorAll('button:not(.command-back)')],n=rows.length,step=n>6?Math.min(74,470/(n-1)):74,jit=[10,24,4,18,12,28,8,20];
 rows.forEach((b,i)=>{b.style.left=(20+jit[i%8])+'px';b.style.top=(i*step)+'px';const ink=b.querySelector('.command-ink');if(!ink)return;const width=ink.offsetWidth,fit=Math.min(1,(418-20-jit[i%8]-12)/(Math.max(1,width)*1.28));b.style.setProperty('--cutout-fit',fit);b.style.width=(width*fit)+'px';b.querySelector('.command-discovery').style.width=(width*fit)+'px'});
 const back=$('commandChildren').querySelector('.command-back');if(back){back.style.left='34px';back.style.top=(n*step+16)+'px'}
 $('commandChildren').style.height=(n*step+70)+'px';
}
function decorateCommandCutouts(enter=false){
 const roots=[...$('commandRoots').children];
 roots.forEach((b,i)=>{if(!b.dataset.collage)cutoutCommand(b,b.textContent,commandStyles[i],i);b.onmouseenter=()=>selectCommandVisual(b);b.onfocus=()=>selectCommandVisual(b);b.classList.toggle('on',i===commandMotion.focus&&(!commandSelection||commandMotion.phase==='opening'))});
 for(const [i,b] of [...$('commandChildren').children].entries()){
  if(b.tagName!=='BUTTON')continue;
  if(b.classList.contains('command-back')){
   if(!b.querySelector('svg'))b.innerHTML='<svg class="arr" viewBox="0 0 26 20" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3 C3 3 2 6 2 8.5 C2 11 3.5 13 7 13 H23"/><path d="M18 8 L23.5 13 L18 18"/></svg><span>戻る</span>';
   b.setAttribute('aria-label','戻る');
  }else if(!b.dataset.collage){const text=b.textContent;cutoutCommand(b,text,[...text].map((_,j)=>j===0?(i%2?'s4':'s1'):(j===1&&text.length>=3?'s2':'s3')),i+1)}
  for(const effect of b.querySelectorAll(':scope > .new-command-effects'))b.querySelector('.command-discovery')?.appendChild(effect);
  const done=!!((b.dataset.target&&hasSeenInvestigation(b.dataset.target))||(b.dataset.listenKey&&state.listened?.[b.dataset.listenKey]?.includes(Number(b.dataset.listenIndex))));
  const existing=b.querySelector('.examined-check');if(!done&&existing){existing.remove();delete b.dataset.examined}
  if(done&&!existing){const mark=document.createElement('img');mark.src='assets/ui/manga/check-'+(i%2?'a':'b')+'.png';mark.alt='調べた';mark.className='examined-check';b.appendChild(mark);b.dataset.examined='true'}
  b.onmouseenter=()=>selectPaper(b);b.onfocus=()=>selectPaper(b);
 }
 layoutCommandCutouts();
 if(!commandMotion.busy){
  $('commandTitle').firstChild.textContent=commandMotionLabels[commandSelection]||'捜査';
  $('commandRoots').inert=!!commandSelection;
  $('commandRoots').setAttribute('aria-hidden',String(!!commandSelection));
  if(commandSelection){mangaStage.style.setProperty('--command-base-z','1');commandMotion.phase='sub';for(const b of roots)b.style.transform='translateX(-620px) rotate(-5deg)'}
  else{mangaStage.style.removeProperty('--command-base-z');commandMotion.phase='base';for(const b of roots){for(const a of b.getAnimations())if(a.id.startsWith('command-motion-'))a.cancel();b.style.transform=''}}
  if(commandMotion.enterAfterMove&&state.mode==='exploration'){commandMotion.enterAfterMove=false;enterBaseCommands()}
 }
}
async function enterBaseCommands(){
 const generation=++commandMotion.generation;mangaStage.style.setProperty('--command-base-z','1');commandMotion.busy=true;commandMotion.phase='entering';commandMotion.focus=0;
 await animateCommandRows('commandRoots','baseIn',560,0,48);
 if(generation!==commandMotion.generation)return;commandMotion.busy=false;commandMotion.phase='base';mangaStage.style.removeProperty('--command-base-z');renderCommands();
}
async function openCommandMotion(kind,focusFirst=true){
 if(commandMotion.busy)return;const generation=++commandMotion.generation;
 commandMotion.focus=Math.max(0,[...$('commandRoots').children].findIndex(b=>b.dataset.command===kind));
 commandSelection=kind;mangaStage.style.setProperty('--command-base-z','1');commandMotion.busy=true;commandMotion.phase='opening';renderCommandsContent();
 if(!commandSelection){commandMotion.busy=false;commandMotion.phase='base';renderCommands();return}
 const heading=swapCommandHeading(commandMotionLabels[kind]||'捜査',60);
 await Promise.all([animateCommandRows('commandRoots','baseOut',460,0,42),animateCommandRows('commandChildren','subsIn',540,160,55),heading]);
 if(generation!==commandMotion.generation)return;
 $('commandRoots').inert=true;$('commandRoots').setAttribute('aria-hidden','true');commandMotion.phase='sub';commandMotion.busy=false;
 selectPaper($('commandChildren').querySelector('button'));
 if(focusFirst)$('commandChildren').querySelector('button')?.focus({preventScroll:true});
 if(commandMotion.pendingRender){commandMotion.pendingRender=false;renderCommands()}
}
async function closeCommandMotion(entry=null,button=null){
 if(commandMotion.busy||!commandSelection)return;
 const generation=++commandMotion.generation,kind=commandSelection,moving=!!entry&&kind==='move';
 if(button)selectPaper(button);commandMotion.busy=true;commandMotion.phase='closing';
 if(entry)await new Promise(resolve=>setTimeout(resolve,180));
 if(generation!==commandMotion.generation)return;
 const outgoing=animateCommandRows('commandChildren','subsOut',420,0,38),heading=swapCommandHeading('捜査',80);
 if(moving)await outgoing;
 if(generation!==commandMotion.generation)return;
 if(entry)entry.run();
 const next=commandSelection!==kind?commandSelection:null;commandSelection=null;
 await Promise.all([outgoing,heading,animateCommandRows('commandRoots','baseIn',560,moving?0:200,48)]);
 if(generation!==commandMotion.generation)return;
 if(moving){commandMotion.focus=0;commandMotion.enterAfterMove=false}
 commandMotion.busy=false;commandMotion.phase='base';commandMotion.pendingRender=false;mangaStage.style.removeProperty('--command-base-z');
 renderCommands();
 if(next&&state.mode==='exploration')return openCommandMotion(next);
 if(state.mode==='exploration')$('commandRoots').children[commandMotion.focus]?.focus({preventScroll:true});
}
function resetCommandMotion(enter=false){
 commandSelection=null;commandListKey=null;commandListContext=null;commandMotion.focus=0;commandMotion.enterAfterMove=enter;
 if(commandMotion.busy&&commandMotion.phase==='closing')return;
 commandMotion.generation++;commandMotion.busy=false;commandMotion.phase='base';commandMotion.pendingRender=false;mangaStage.style.removeProperty('--command-base-z');
 for(const el of [$('commandTitle'),...$('commandRoots').children,...$('commandChildren').children])for(const a of el.getAnimations())if(a.id.startsWith('command-motion-'))a.cancel();
 $('commandChildren').replaceChildren();$('commandRoots').inert=false;
}

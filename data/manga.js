'use strict';
// Logical 1920×1080 stage; notebook and the existing deduction panels keep their viewport layout.
const mangaStage=$('mangaStage');
mangaStage.appendChild($('commandWindows'));
$('scene').appendChild($('targets')); // Hotspots inherit both cover mapping and the panel rotation.
$('messageBody').appendChild($('nextMark'));
$('menuGraphic').src='assets/ui/manga/menu-note.png';
for(const layer of ['back','front']){
 const paper=document.createElement('div');paper.className='manga-sheet '+layer;
 paper.setAttribute('aria-hidden','true');
 paper.innerHTML='<div class="manga-sheet-print"><span class="manga-sheet-ruler"></span>'+(layer==='front'?
  '<span class="manga-sheet-register"></span>'+
  '<svg class="manga-sheet-work" width="382" height="36"><text y="34">作品名</text><path d="M42 34H382"/></svg>'+
  '<svg class="manga-sheet-number" width="126" height="36"><text y="34">No.</text><path d="M22 34H126"/></svg>':'')+'</div>';
 mangaStage.insertBefore(paper,$('dialogue'));
}
// Grey placeholders only. Never generate or alter artwork when an asset is missing.
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.classList.add('manga-missing')},true);
// Measure safe-area insets without drawing a visible element. Keep the landscape stage
// centred in the visual viewport and use symmetric margins for an asymmetric notch.
const mangaSafeArea=document.createElement('div');mangaSafeArea.id='mangaSafeArea';mangaSafeArea.setAttribute('aria-hidden','true');mangaSafeArea.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)';document.body.appendChild(mangaSafeArea);
// One responsive manuscript, including the physical safe-area margins.
const paperGrid=document.createElementNS('http://www.w3.org/2000/svg','svg');paperGrid.id='paperGrid';paperGrid.setAttribute('aria-hidden','true');mangaStage.prepend(paperGrid);
function drawPaperGrid(width,height,left,top,scale){
 const W=width/scale,H=height/scale,L=-left/scale,T=-top/scale,R=L+W,B=T+H,cx=(L+R)/2,cy=(T+B)/2;
 paperGrid.style.cssText=`position:absolute;left:${L}px;top:${T}px;width:${W}px;height:${H}px;pointer-events:none;z-index:0`;paperGrid.setAttribute('viewBox',`${L} ${T} ${W} ${H}`);
 const a=[`<rect x="${L}" y="${T}" width="${W}" height="${H}" fill="#f7f5ee"/>`,`<rect x="${L+52}" y="${T+88}" width="${W-104}" height="${H-128}" fill="none" stroke="#96b9de" stroke-width="1"/>`,`<rect x="${L+52}" y="${T+8}" width="${W-104}" height="36" fill="none" stroke="#82aad6" stroke-width="1"/>`,`<path d="M${L+40} ${T+80}H${R-40} M${L+40} ${T+80}V${B-40} M${R-40} ${T+80}V${B-40} M${L+40} ${B-40}H${R-40}" stroke="#5087c4" fill="none"/>`];
 for(let n=Math.ceil((L+44-cx)/6);cx+n*6<R-44;n++){const px=cx+n*6,len=n%10===0?12:n%5===0?8:5;a.push(`<path d="M${px} ${T+80}v-${len}" stroke="#5087c4"/>`);if(n%10===0)a.push(`<text x="${px}" y="${T+63}" text-anchor="middle" font-size="15" fill="#5087c4">${Math.abs(n/10)}</text>`)}
 for(let n=Math.ceil((T+82-cy)/6);cy+n*6<B-40;n++){const py=cy+n*6,len=n%10===0?14:n%5===0?9:5;a.push(`<path d="M${L+40} ${py}h-${len} M${R-40} ${py}h${len}" stroke="#5087c4"/>`);if(n%10===0)a.push(`<text x="${L+13}" y="${py+5}" font-size="15" fill="#5087c4">${Math.abs(n/10)}</text><text x="${R-20}" y="${py+5}" font-size="15" fill="#5087c4">${Math.abs(n/10)}</text>`)}
 const usable=width/scale-2*left/scale;
 for(const xx of [usable/2-240,usable/2+50,usable-620,usable-260])a.push(`<path d="M${xx} ${T+8}v36" stroke="#82aad6" fill="none"/>`);
 for(const [label,px] of [['タイトル',62],['日付',width/(2*scale)-left/scale-230],['場所',width/(2*scale)-left/scale+60],['時間',width/scale-2*left/scale-610]])a.push(`<text x="${px}" y="${T+26}" font-size="13" fill="#5087c4">${label}</text>`);
 for(const [label,dx] of [['朝',-522],['昼',-450],['放課後',-378],['夜',-306]])a.push(`<text x="${width/scale-2*left/scale+dx}" y="${T+34}" font-size="19" fill="#8caacd">${label}</text>`);
 paperGrid.innerHTML=a.join('');
}
function fitManga(){
 const vv=window.visualViewport,w=vv?.width||innerWidth,h=vv?.height||innerHeight,x=vv?.offsetLeft||0,y=vv?.offsetTop||0,style=getComputedStyle(mangaSafeArea);
 const inset=side=>parseFloat(style.getPropertyValue('padding-'+side))||0;
 const horizontal=Math.max(0,inset('left')-x,inset('right')-(innerWidth-x-w));
 const top=Math.max(0,inset('top')-y),bottom=Math.max(0,inset('bottom')-(innerHeight-y-h));
 const safeWidth=Math.max(1,w-2*horizontal),safeHeight=Math.max(1,h-top-bottom),scale=Math.min(safeWidth/1920,safeHeight/1080),W=safeWidth/scale,H=safeHeight/scale,ex=Math.max(0,W-1920),ey=Math.max(0,H-1080);
 const width=1478+Math.min(ex,2.15*760-1478),height=760+Math.min(ey,Math.max(0,width/1.7-760)),sceneTop=73+(ey-(height-760))/2;
 for(const [name,value] of Object.entries({'--manga-scale':scale,'--bottom-bleed':(bottom/scale)+'px','--layout-width':W+'px','--layout-height':H+'px','--extra-x':ex+'px','--extra-y':ey+'px','--half-extra-x':(ex/2)+'px','--half-grow':(Math.min(ex,180)/2)+'px','--scene-width':width+'px','--scene-height':height+'px','--scene-top':sceneTop+'px','--message-grow':Math.min(ex,180)+'px'}))mangaStage.style.setProperty(name,value);
 $('game').style.setProperty('--toast-x',(x+w/2)+'px');$('game').style.setProperty('--toast-bottom',(Math.max(0,innerHeight-y-h)+bottom+8)+'px');mangaStage.style.width=W+'px';mangaStage.style.height=H+'px';mangaStage.style.left=(x+horizontal+safeWidth/2)+'px';mangaStage.style.top=(y+top+safeHeight/2)+'px';drawPaperGrid(w,h,horizontal,top,scale);
 renderManga();layoutMangaChoices();fitCrowdedCommands();if(typeof positionDeductionPanel==='function')positionDeductionPanel();if(typeof scheduleDeduceMarks==='function')scheduleDeduceMarks();
}

function renderManga(){
 const deducing=typeof deductionActive!=='undefined'&&deductionActive;
 const mailDialogue=typeof notebookOpen!=='undefined'&&notebookOpen&&state.mode==='dialogue';
 mangaStage.classList.toggle('mail-dialogue',mailDialogue);
 const content=$('monoLayer')||mangaStage;for(const id of ['dialogue','characterStage'])if($(id).parentElement!==content)content.appendChild($(id))
 mangaStage.classList.toggle('deducing',deducing);
 if(deducing&&$('panel').parentElement!==content)content.appendChild($('panel'));
 else if(!deducing&&mangaStage.contains($('panel')))$('game').appendChild($('panel'));
 const c=typeof calendar==='function'?calendar():{label:'放課後'},label=c.label;
 const key=({'朝':'asa','昼':'hiru','放課後':'houkago','夕':'houkago','夜':'yoru'})[label]||'hiru';
 $('timeCircle').src='assets/ui/manga/time-circle-'+key+'.png';$('timeCircle').alt=label;
 $('timeCircle').style.left=`calc(${({asa:1348,hiru:1420,houkago:1492,yoru:1564})[key]}px + var(--extra-x))`;
 $('placeStamp').src='assets/ui/manga/stamp-place-'+state.room+'.png';$('placeStamp').alt=room().name;
 mangaStage.classList.toggle('commands-disabled',state.mode!=='exploration');
 if(state.mode==='exploration'){$('characterStage').classList.remove('hidden');if(!document.querySelector('#characterStage .active'))$('harukiCard').classList.add('active');for(const id of visibleCharacterIds())if(!blinkTimers.has(id)&&!(id==='nakako'&&wetTimer))scheduleBlink(id)}
 mangaStage.classList.toggle('has-dialogue',!$('dialogue').classList.contains('hidden'));
 const unread=(state.notebook?.received||[]).filter(id=>!state.notebook.read.includes(id)).length;
 $('menu').classList.toggle('has-mail',unread>0);
}
const commandStyles=[['s1','s2'],['s4','s3'],['s4','s3','s1'],['s1','s2'],['s1','s2','s3'],['s3','s1']];
const transforms=['rotate(-5deg) scale(.78,1)','rotate(4deg) translateY(-6px)','rotate(3deg) scale(1.12,.74)','rotate(-6deg) translateY(4px)'];
function selectCommandVisual(button){
 if(state.mode!=='exploration'||commandMotion.busy||commandSelection)return;
 for(const b of $('commandRoots').children)b.classList.toggle('on',b===button);
 commandMotion.focus=[...$('commandRoots').children].indexOf(button);
}
function updateCommandArrow(){} // The command-to-paper arrow was retired in the author reference.
function selectPaper(button){
 if(commandMotion.busy||state.mode!=='exploration')return;
 for(const b of $('commandChildren').children){b.classList.toggle('paper-selected',b===button);b.classList.toggle('on',b===button);b.setAttribute('aria-current',b===button?'true':'false')}
}
function decorateMangaChoices(){
 const buttons=[...$('dialogueChoices').querySelectorAll('button')];
 function select(button){for(const b of buttons){b.classList.toggle('choice-selected',b===button);b.setAttribute('aria-current',b===button?'true':'false')}}
 for(const [i,b] of buttons.entries()){b.style.setProperty('--choice-turn',[-1.8,1.3,-.7][i%3]+'deg');b.onmouseenter=()=>select(b);b.onfocus=()=>select(b)}
 if(buttons.length){select(buttons[0]);layoutMangaChoices()}
}
function layoutMangaChoices(){
 const choices=$('dialogueChoices');
 if(!choices.children.length)return;
 const body=$('messageBody'),lineHeight=parseFloat(getComputedStyle(body).lineHeight);
 const scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'))||1,range=document.createRange();
 range.selectNodeContents($('line'));
 choices.style.top=(body.offsetTop+Math.max(lineHeight,range.getBoundingClientRect().height/scale)+16)+'px';
}
function fitCrowdedCommands(){if(typeof layoutCommandCutouts==='function')layoutCommandCutouts()}
function decorateMangaCommands(enter=false){decorateCommandCutouts(enter)}
function commandKeyNavigation(e){
 if(state.mode!=='exploration'||!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Enter',' ','Escape'].includes(e.key))return;
 if(commandMotion.busy){e.preventDefault();e.stopImmediatePropagation();return}
 if(e.key==='Escape'&&commandSelection){e.preventDefault();e.stopImmediatePropagation();closeCommandMotion();return}
 const box=commandSelection?$('commandChildren'):$('commandRoots'),buttons=[...box.querySelectorAll('button')];
 if(!buttons.length)return;
 if(['Enter',' '].includes(e.key)){if(!e.target.closest?.('#commandWindows'))return;e.preventDefault();e.stopImmediatePropagation();(buttons.includes(document.activeElement)?document.activeElement:buttons[0]).click();return}
 if(e.key==='Escape')return;
 e.preventDefault();e.stopImmediatePropagation();let i=buttons.indexOf(document.activeElement);i=(i+(e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;buttons[i].focus();
}
let commandPointer=null;

document.addEventListener('keydown',commandKeyNavigation,true);window.addEventListener('resize',fitManga);window.addEventListener('orientationchange',fitManga);window.visualViewport?.addEventListener('resize',fitManga);window.visualViewport?.addEventListener('scroll',fitManga);
initCommandMotion();fitManga();render();

'use strict';
const NOTEBOOK_SHELL="<div id=\"notebookStage\" data-v=\"memo\"><svg width=\"0\" height=\"0\" style=\"position:absolute\"><defs>\n  <filter id=\"hand\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.045\" numOctaves=\"2\" seed=\"4\"></feTurbulence><feDisplacementMap in=\"SourceGraphic\" scale=\"2.6\"></feDisplacementMap></filter>\n  <filter id=\"rough\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.02\" numOctaves=\"3\" seed=\"9\"></feTurbulence><feDisplacementMap in=\"SourceGraphic\" scale=\"14\"></feDisplacementMap></filter>\n  <filter id=\"fpf\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.08\" numOctaves=\"2\" seed=\"7\"></feTurbulence><feDisplacementMap in=\"SourceGraphic\" scale=\"4\"></feDisplacementMap><feGaussianBlur stdDeviation=\".6\"></feGaussianBlur></filter>\n  <filter id=\"blur3\"><feGaussianBlur stdDeviation=\"3\"></feGaussianBlur></filter>\n  <filter id=\"blur6\"><feGaussianBlur stdDeviation=\"6\"></feGaussianBlur></filter>\n  <filter id=\"blur14\"><feGaussianBlur stdDeviation=\"14\"></feGaussianBlur></filter>\n  <filter id=\"grain\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"1\" seed=\"2\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .33  0 0 0 .07 0\"></feColorMatrix></filter>\n</defs></svg><div class=\"book nb-book\" id=\"nbBook\"><div class=\"stack s2\"></div><div class=\"stack s1\"></div><div class=\"stack\"></div><div class=\"page l\"><div class=\"head\"><span>No. <b style=\"color:#24407a;font-size:20px\">1</b></span><span id=\"nbHeaderDate\"></span><span>サイジ</span></div></div><div class=\"page r\"><div class=\"head\"><span>No. <b style=\"color:#24407a;font-size:20px\">2</b></span><span>Date　　.　　.</span></div></div><svg class=\"dirt\" viewBox=\"0 0 1640 944\">\n      <defs><radialGradient id=\"age\" cx=\"50%\" cy=\"50%\" r=\"75%\"><stop offset=\".62\" stop-color=\"#fff\" stop-opacity=\"0\"></stop><stop offset=\"1\" stop-color=\"#c9b48a\" stop-opacity=\".38\"></stop></radialGradient></defs>\n      <rect width=\"1640\" height=\"944\" filter=\"url(#grain)\"></rect>\n      <rect x=\"0\" y=\"0\" width=\"820\" height=\"944\" fill=\"url(#age)\"></rect><rect x=\"820\" y=\"0\" width=\"820\" height=\"944\" fill=\"url(#age)\"></rect>\n      <!-- コーヒーの輪じみ（左ページ下）と飛び散り -->\n      <g filter=\"url(#rough)\">\n        <circle cx=\"660\" cy=\"836\" r=\"74\" fill=\"#9a6a33\" fill-opacity=\".07\" stroke=\"#8a5a26\" stroke-opacity=\".32\" stroke-width=\"5\"></circle>\n        <path d=\"M600 790 A78 78 0 0 1 742 806\" fill=\"none\" stroke=\"#8a5a26\" stroke-opacity=\".22\" stroke-width=\"3\"></path>\n      </g>\n      <g fill=\"#8a5a26\" fill-opacity=\".22\"><circle cx=\"745\" cy=\"742\" r=\"7\"></circle><circle cx=\"760\" cy=\"728\" r=\"3.5\"></circle><circle cx=\"578\" cy=\"900\" r=\"5\"></circle></g>\n      <!-- 鉛筆のこすれ（手の側面でこすった跡） -->\n      <ellipse cx=\"1180\" cy=\"905\" rx=\"260\" ry=\"26\" fill=\"#55555a\" fill-opacity=\".16\" filter=\"url(#blur14)\" transform=\"rotate(-4 1180 905)\"></ellipse>\n      <ellipse cx=\"300\" cy=\"905\" rx=\"200\" ry=\"20\" fill=\"#55555a\" fill-opacity=\".13\" filter=\"url(#blur14)\" transform=\"rotate(3 300 905)\"></ellipse>\n      <ellipse cx=\"560\" cy=\"470\" rx=\"90\" ry=\"12\" fill=\"#55555a\" fill-opacity=\".1\" filter=\"url(#blur6)\" transform=\"rotate(-8 560 470)\"></ellipse>\n      <ellipse cx=\"1300\" cy=\"640\" rx=\"110\" ry=\"14\" fill=\"#55555a\" fill-opacity=\".08\" filter=\"url(#blur6)\" transform=\"rotate(5 1300 640)\"></ellipse>\n      <!-- 消しゴムの跡（右ページ上の余白。消した字がうっすら残る） -->\n      <g transform=\"rotate(-6 1380 860)\">\n        <ellipse cx=\"1380\" cy=\"860\" rx=\"120\" ry=\"24\" fill=\"#ffffff\" fill-opacity=\".55\" filter=\"url(#blur6)\"></ellipse>\n        <text x=\"1298\" y=\"870\" class=\"hwt\" font-weight=\"300\" font-size=\"26\" fill=\"#55555a\" fill-opacity=\".18\" >犯人＝外部の人間？</text>\n      </g>\n      <!-- 折り目（右ページ） -->\n      <path d=\"M1030 0 L1180 944\" stroke=\"#ffffff\" stroke-opacity=\".7\" stroke-width=\"2\"></path><path d=\"M1032 0 L1182 944\" stroke=\"#8b8370\" stroke-opacity=\".14\" stroke-width=\"2\"></path>\n      <!-- 角の折れ（右下） -->\n      <path d=\"M1640 870 L1566 944 L1640 944 Z\" fill=\"#3a3324\" fill-opacity=\".12\"></path>\n      <path d=\"M1640 870 L1566 944 L1576 884 Z\" fill=\"#e9e3d2\"></path><path d=\"M1640 870 L1576 884 L1566 944\" fill=\"none\" stroke=\"#b8ae96\" stroke-width=\"1.5\"></path>\n      <!-- ボールペンのインクだまり -->\n      <g fill=\"#2b3f86\" fill-opacity=\".7\"><circle cx=\"452\" cy=\"262\" r=\"3\"></circle><circle cx=\"1206\" cy=\"596\" r=\"2.5\"></circle><circle cx=\"1210\" cy=\"600\" r=\"1.5\"></circle></g>\n\n      <!-- 手垢（2026-11-20 追加）：めくる側の端と下の角の黒ずみ、指の跡、紙のよれ -->\n      <defs><symbol id=\"fp\" viewBox=\"-40 -48 80 96\" overflow=\"visible\"><g fill=\"none\" stroke=\"#3a2e1c\" stroke-width=\"2.1\"><ellipse cx=\"0.2\" cy=\"0.0\" rx=\"5.0\" ry=\"6.6\" stroke-dasharray=\"13 4 6 3\" stroke-dashoffset=\"4\"></ellipse><ellipse cx=\"0.8\" cy=\"0.8\" rx=\"8.4\" ry=\"11.1\" stroke-dasharray=\"7 2 11 4\" stroke-dashoffset=\"15\"></ellipse><ellipse cx=\"0.2\" cy=\"1.6\" rx=\"11.8\" ry=\"15.6\" stroke-dasharray=\"9 3\" stroke-dashoffset=\"15\"></ellipse><ellipse cx=\"0.1\" cy=\"2.4\" rx=\"15.2\" ry=\"20.1\" stroke-dasharray=\"7 2 11 4\" stroke-dashoffset=\"6\"></ellipse><ellipse cx=\"0.1\" cy=\"3.2\" rx=\"18.6\" ry=\"24.6\" stroke-dasharray=\"16 3\" stroke-dashoffset=\"17\"></ellipse><ellipse cx=\"-0.2\" cy=\"4.0\" rx=\"22.0\" ry=\"29.0\" stroke-dasharray=\"16 3\" stroke-dashoffset=\"4\"></ellipse><ellipse cx=\"0.3\" cy=\"4.8\" rx=\"25.4\" ry=\"33.5\" stroke-dasharray=\"13 4 6 3\" stroke-dashoffset=\"16\"></ellipse><ellipse cx=\"0.5\" cy=\"5.6\" rx=\"28.8\" ry=\"38.0\" stroke-dasharray=\"16 3\" stroke-dashoffset=\"2\"></ellipse><ellipse cx=\"0.5\" cy=\"6.4\" rx=\"32.2\" ry=\"42.5\" stroke-dasharray=\"13 4 6 3\" stroke-dashoffset=\"18\"></ellipse></g></symbol>\n        <radialGradient id=\"thumb\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#4b3b22\" stop-opacity=\".42\"></stop><stop offset=\".55\" stop-color=\"#5a4a2e\" stop-opacity=\".12\"></stop><stop offset=\"1\" stop-color=\"#5a4a2e\" stop-opacity=\"0\"></stop></radialGradient>\n        <linearGradient id=\"edgeR\" x1=\"1\" x2=\"0\"><stop offset=\"0\" stop-color=\"#4b3b22\" stop-opacity=\".34\"></stop><stop offset=\"1\" stop-color=\"#4b3b22\" stop-opacity=\"0\"></stop></linearGradient>\n        <linearGradient id=\"edgeB\" x1=\"0\" x2=\"0\" y1=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#4b3b22\" stop-opacity=\".2\"></stop><stop offset=\"1\" stop-color=\"#4b3b22\" stop-opacity=\"0\"></stop></linearGradient>\n      </defs>\n      <g filter=\"url(#rough)\">\n        <rect x=\"1560\" y=\"40\" width=\"80\" height=\"904\" fill=\"url(#edgeR)\"></rect>\n        <rect x=\"0\" y=\"860\" width=\"1640\" height=\"84\" fill=\"url(#edgeB)\"></rect>\n        <rect x=\"0\" y=\"40\" width=\"70\" height=\"904\" fill=\"url(#edgeR)\" transform=\"matrix(-1 0 0 1 70 0)\"></rect>\n      </g>\n      <ellipse cx=\"1600\" cy=\"700\" rx=\"120\" ry=\"220\" fill=\"url(#thumb)\" filter=\"url(#blur14)\"></ellipse>\n      <ellipse cx=\"40\" cy=\"880\" rx=\"150\" ry=\"110\" fill=\"url(#thumb)\" filter=\"url(#blur14)\"></ellipse>\n      <ellipse cx=\"1610\" cy=\"920\" rx=\"160\" ry=\"90\" fill=\"url(#thumb)\" filter=\"url(#blur14)\"></ellipse>\n      <ellipse cx=\"840\" cy=\"930\" rx=\"220\" ry=\"40\" fill=\"url(#thumb)\" filter=\"url(#blur14)\" opacity=\".7\"></ellipse>\n      <g filter=\"url(#fpf)\"><use href=\"#fp\" x=\"1550\" y=\"512\" width=\"80\" height=\"96\" transform=\"rotate(-20 1590 560)\" opacity=\"0.13\"></use><use href=\"#fp\" x=\"1564.0\" y=\"646.8\" width=\"72.0\" height=\"86.4\" transform=\"rotate(-8 1600 690)\" opacity=\"0.1\"></use><use href=\"#fp\" x=\"1533.0\" y=\"749.6\" width=\"84.0\" height=\"100.80000000000001\" transform=\"rotate(-30 1575 800)\" opacity=\"0.12\"></use><use href=\"#fp\" x=\"30\" y=\"782\" width=\"80\" height=\"96\" transform=\"rotate(15 70 830)\" opacity=\"0.11\"></use><use href=\"#fp\" x=\"71.0\" y=\"559.2\" width=\"68.0\" height=\"81.6\" transform=\"rotate(25 105 600)\" opacity=\"0.08\"></use><use href=\"#fp\" x=\"1388.0\" y=\"81.6\" width=\"64.0\" height=\"76.80000000000001\" transform=\"rotate(-50 1420 120)\" opacity=\"0.07\"></use><use href=\"#fp\" x=\"720\" y=\"852\" width=\"80\" height=\"96\" transform=\"rotate(5 760 900)\" opacity=\"0.1\"></use><use href=\"#fp\" x=\"867.0\" y=\"834.4\" width=\"76.0\" height=\"91.19999999999999\" transform=\"rotate(-10 905 880)\" opacity=\"0.09\"></use><use href=\"#fp\" x=\"1206.0\" y=\"852.2\" width=\"88.0\" height=\"105.60000000000001\" transform=\"rotate(70 1250 905)\" opacity=\"0.08\"></use><use href=\"#fp\" x=\"380\" y=\"867\" width=\"80\" height=\"96\" transform=\"rotate(80 420 915)\" opacity=\"0.08\"></use></g>\n      <!-- 鉛筆の粉がついた指でこすった跡（行に沿って） -->\n      <g fill=\"#4d4d55\" filter=\"url(#blur3)\">\n        <ellipse cx=\"300\" cy=\"372\" rx=\"130\" ry=\"6\" fill-opacity=\".07\" transform=\"rotate(-1 300 372)\"></ellipse>\n        <ellipse cx=\"420\" cy=\"516\" rx=\"170\" ry=\"7\" fill-opacity=\".08\"></ellipse>\n        <ellipse cx=\"1140\" cy=\"360\" rx=\"150\" ry=\"6\" fill-opacity=\".06\" transform=\"rotate(1 1140 360)\"></ellipse>\n        <ellipse cx=\"760\" cy=\"640\" rx=\"40\" ry=\"18\" fill-opacity=\".09\"></ellipse>\n      </g>\n      <!-- 汗でよれた所（少し色が濃い） -->\n      <path d=\"M1460 300 q60 -20 110 20 q20 60 -10 120 q-70 20 -110 -20 q-20 -60 10 -120z\" fill=\"#b39a6a\" fill-opacity=\".08\" filter=\"url(#rough)\"></path>\n    </svg><div class=\"gutter\"></div><div class=\"stitch\"></div><div id=\"nbContent\"></div><div id=\"nbDoodles\" aria-hidden=\"true\"></div><nav id=\"nbTabs\" class=\"tabs nb-tabs\" aria-label=\"インデックス\"></nav></div><button id=\"nbClose\" class=\"close\" type=\"button\" aria-label=\"メニューを閉じる\"><img src=\"assets/ui/manga/menu-note.png\" alt=\"メニューを閉じる\"></button><div class=\"keys\"><b>←→</b>シールを選ぶ<b>↑↓</b>項目を選ぶ<b>P</b>PHS<b>Esc</b>閉じる</div></div>";
const Notebook=window.SaikachiNotebook;
// Replace these two paths together when the author's PHS artwork arrives.
const NOTEBOOK_PHS=Object.freeze({body:'assets/ui/phs-silver.svg',strap:'assets/ui/phs-strap.svg'});
let notebookOpen=false,notebookSection='memo',notebookSpecial=null,notebookSelection=1,notebookReturnFocus=null,notebookSlot=1,notebookRecordAction='save';
let mailQueue=[],mailSelected=0,mailCurrent=null;
let memoPage=0,memoSelectedCard=null;
const notebookSections=[['items','もちもの'],['memo','メモ'],['relations','相関図'],['mail','ＰＨＳ'],['save','記録']];
const memoEntries=[['sketchFound','ナカコのスケッチブック','先週のクロ研で描いた1ページが破かれている。','作品棚を調べよう。'],['layoutChecked','モチーフの配置図','ナカコとオカボーは同じ果物を描いた。','机の配置図を確認しよう。'],['dutyChecked','クロ研の当番表','その日の当番はオカボー。スケッチブックとモチーフを管理する係だ。','旧校舎廊下で、掲示板の当番表を確認しよう。'],['okaboChecked','オカボーのスケッチブック','完成作には落書きがある。今週の描き途中の絵には落書きがない。','準備室の作品棚と手に入れた持ち物を調べよう。'],['deductionDone','解決','オカボーが自分の絵と間違ってナカコの絵に落書きし、そのページを破いて隠した。','']];
function nbElement(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function nbButton(text,fn,cls){const wrap=/(^| )btn( |$)|soft-control/.test(cls||''),b=nbElement('button',wrap?undefined:text,wrap?'nb-control':cls);if(wrap)b.appendChild(nbElement('span',text,cls.includes('soft-control')?'soft-label':cls));b.type='button';b.onclick=fn;return b}
function nbAt(e,left,top,parent=$('nbView')){e.style.position='absolute';if(left!==null)e.style.left=left+'px';if(top!==null)e.style.top=top+'px';parent.appendChild(e);return e}
function calendar(){return {...{day:1,date:'1996-07-19',weekday:'金',label:'放課後',time:'夕'},...SCENARIO.meta.calendar}}
function dayLabel(){const d=calendar().day;return '第'+(['','一','二','三','四','五','六','七','八','九','十'][d]||d)+'日'}
function notebookPortrait(){return innerWidth<=700&&innerHeight>innerWidth}
function fitNotebook(){if($('notebookStage')){const v=window.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,x=v?.offsetLeft||0,y=v?.offsetTop||0,s=typeof mangaSafeArea!=='undefined'?getComputedStyle(mangaSafeArea):null,ins=k=>parseFloat(s?.getPropertyValue('padding-'+k))||0,left=Math.max(0,ins('left')-x,ins('right')-(innerWidth-x-w)),top=Math.max(0,ins('top')-y),bottom=Math.max(0,ins('bottom')-(innerHeight-y-h)),sw=Math.max(1,w-2*left),sh=Math.max(1,h-top-bottom),stage=$('notebookStage');stage.style.left=(x+w/2)+'px';stage.style.top=(y+top+sh/2)+'px';stage.style.setProperty('--nb-scale',Math.min(sw/1920,sh/1080));if(notebookOpen&&notebookSection==='relations'&&!$('panel').classList.contains('nb-modal'))showNotebookRelations()}}
function initNotebook(){
 const overlay=nbElement('section',undefined,'hidden');overlay.id='notebook';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','サイジのノート');
 overlay.innerHTML=NOTEBOOK_SHELL;
 $('game').appendChild(overlay);$('nbClose').onclick=closeNotebook;
 overlay.querySelectorAll('#nbBook .page .head,#nbBook svg.dirt').forEach(e=>e.setAttribute('aria-hidden','true'));
 notebookSections.forEach(([key,label],i)=>{const b=nbButton(label,()=>{selectNotebook(key);if(key==='mail'&&mailCurrent)chooseNotebookMail(mailCurrent)},'tab t'+(i+1));b.dataset.section=key;$('nbTabs').appendChild(b)});
 const toast=nbButton('',()=>openPHS(true),'hidden');toast.id='mailToast';toast.setAttribute('aria-label','PHS 着信。未読メールを読む');toast.innerHTML='<strong id="mailToastText">PHS 着信</strong><small>P で読む</small>';$('game').appendChild(toast);
 fitNotebook();window.addEventListener('resize',fitNotebook);window.visualViewport?.addEventListener('resize',fitNotebook);window.visualViewport?.addEventListener('scroll',fitNotebook);window.addEventListener('orientationchange',fitNotebook);
}
function syncNotebook(){
 if(window.SaikachiNames)window.SaikachiNames.acquire(state);
 const added=Notebook.sync(SCENARIO,state,Events);for(const id of added)if(!mailQueue.includes(id))mailQueue.push(id);
 flushMailNotification();
}
function flushMailNotification(){
 const unread=Notebook.unread(state),count=unread.length,visible=count>0&&state.mode==='exploration'&&!notebookOpen&&!deductionActive;
 mailQueue=mailQueue.filter(id=>unread.includes(id));
 $('mailToast').classList.toggle('hidden',!visible);
 if(visible){
  $('mailToastText').textContent='PHS 着信 '+count;
  if(mailQueue.length){mailQueue=[];playSE('phsMail')}
 }
}
function resetNotebookUI(){memoPage=0;memoSelectedCard=null;if(notebookOpen)detachNotebook();mailQueue=[];$('mailToast')?.classList.add('hidden');mailCurrent=null;mailSelected=0;notebookSection='memo'}
function openNotebook(section='memo',directMail=false){
 if(deductionActive||!['exploration','menu'].includes(state.mode))return;
 if(notebookOpen)return;
 notebookReturnFocus=document.activeElement;syncNotebook();notebookOpen=true;notebookSpecial=null;$('game').classList.add('notebook-visible');state.mode='menu';closeDialogueLayer();showWindow('panel',false);
 $('nbContent').appendChild($('panel'));$('notebook').classList.remove('hidden');render();fitNotebook();updateNotebookHeader();$('notebook').classList.toggle('nb-direct-mail',directMail);selectNotebook(section);
 if(!directMail)$('nbTabs').querySelector('[aria-current="page"]')?.focus();
}
function detachNotebook(){notebookOpen=false;notebookSpecial=null;$('game').classList.remove('notebook-visible');$('game').appendChild($('panel'));$('panel').classList.add('hidden');$('notebook').classList.add('hidden');$('notebook').classList.remove('nb-mail-dialogue','nb-direct-mail')}
function closeNotebook(){if(!notebookOpen)return;detachNotebook();state.mode='exploration';render();notebookReturnFocus?.focus()}
function updateNotebookHeader(){const c=calendar(),date=c.date.split('-').map(Number);$('nbHeaderDate').textContent='Date　'+date.join(' . ')}
function notebookStatus(key){if(key==='items')return String(state.inventory.length);if(key==='memo')return notebookClues().some(c=>!(state.notebook.seenCards||[]).includes(c.id))?'new':'';if(key==='relations')return Notebook.tokens(state.notebook).some(t=>!state.notebook.seenRelations.includes(t))?'new':'';if(key==='mail')return String(Notebook.unread(state).length);return ''}
function updateNotebookNav(){for(const b of $('nbTabs').children){const key=b.dataset.section,on=key===notebookSection||key==='save'&&['help','load'].includes(notebookSection);b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false');b.querySelector('.badge,.dot')?.remove();const status=notebookStatus(key);if(key==='mail'&&Number(status)>0)b.appendChild(nbElement('span',status,'badge'));else if(status==='new')b.appendChild(nbElement('span','','dot'))}}
function prepareNotebookPanel(){$('panelTitle').hidden=false;if(notebookOpen){$('panel').classList.add('nb-modal');$('nbDoodles').replaceChildren()}}
function startNotebookView(kind,title,subtitle){
 panel(title,[]);$('panel').classList.remove('nb-modal');$('panelTitle').hidden=true;
 const view=nbElement('div',undefined,'view v-'+kind);view.id='nbView';$('panelBody').appendChild(view);$('notebookStage').dataset.v=kind;
 const head=nbAt(nbElement('div',title,'ttl'),60,118);if(subtitle)head.appendChild(nbElement('small',subtitle));const line=nbAt(nbElement('div','','uline'),56,166);line.style.width=(kind==='items'?220:kind==='save'?120:kind.startsWith('chart')?260:300)+'px';
 return view;
}
function renderNotebookDoodles(key){
 const box=$('nbDoodles');box.replaceChildren();const data=window.NotebookDoodles||{};
 for(const entry of [...(data.common||[]),...(data[key]||[])]){if(entry.when&&!state.flags[entry.when]&&!state.notebook.received.includes(entry.when))continue;if(entry.whenAll?.some(flag=>!state.flags[flag]))continue;const layer=nbElement('div',undefined,'nb-doodle-layer');layer.innerHTML=entry.html||'';box.appendChild(layer)}
 // Distort drawn lines, never the handwriting font itself.
 for(const svg of box.querySelectorAll('svg.trace')){svg.removeAttribute('filter');for(const child of svg.children)if(child.tagName.toLowerCase()!=='text'&&!child.querySelector('text'))child.setAttribute('filter','url(#hand)')}
 let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647;
 for(const e of box.querySelectorAll('.hw')){if(e.querySelector('span[style*="translateY"]'))continue;const walk=n=>{for(const child of [...n.childNodes]){if(child.nodeType===3){const frag=document.createDocumentFragment();for(const char of child.textContent){const span=nbElement('span',char);span.style.transform=`translateY(${(random()-.5)*2}px) rotate(${(random()-.5)*4}deg)`;frag.appendChild(span)}child.replaceWith(frag)}else if(child.nodeType===1&&!child.classList.contains('strike'))walk(child)}};walk(e)}
}
function selectNotebook(key){
 if(key==='relations'&&notebookSection!=='relations'){relationGroup='all';relationFresh=null;relationPage=0}
 notebookSection=key;notebookSelection=Math.max(0,notebookSections.findIndex(s=>s[0]===key));notebookSpecial=null;$('notebook').classList.remove('nb-mail-dialogue');
 if(key==='items')notebookInventory();else if(key==='memo')notebookMemo();else if(key==='relations')showNotebookRelations();else if(key==='mail')showNotebookMail();else if(key==='cards')notebookPortraitCards();else if(key==='help')notebookHelp();else notebookRecords(key==='load'?'load':'save');
 updateNotebookNav();
}
function enterNotebookSection(){($('panelBody').querySelector('button')||$('nbTabs').querySelector('[aria-current="page"]'))?.focus()}
function notebookInventory(){
 startNotebookView('items','もちもの',state.inventory.length+'点');
 state.inventory.forEach((item,i)=>{const b=nbAt(nbButton('',()=>{closeNotebook();inspectItem(item)},'item'),70+(i%2)*360,240+Math.floor(i/2)*330);b.style.setProperty('--r',i%2?'2deg':'-2deg');b.setAttribute('aria-label',item+'をしらべる');b.appendChild(nbElement('div','','tape'));const photo=nbElement('div','','ph'),graphic=itemGraphicFor(item);if(graphic)photo.style.backgroundImage=`url("assets/items/${graphic}.png")`;b.appendChild(photo);b.appendChild(nbElement('div',item,'cap'));b.appendChild(nbElement('div',i?'作品棚にあった':'1ページが破かれている','sub'))});
 const note=nbAt(nbElement('div',state.inventory.length?'えらぶと、ノートを閉じてその物を調べる。\n見せる時は、捜査コマンドの「見せる」から。':'まだ何も持っていない。調査で見つけたものがここに並びます。','note'),880,250);note.style.width='640px';renderNotebookDoodles('items');
}
function relationPositions(nodes,groups,mini){
 const w=mini?112:150,h=mini?170:225,counts=new Map();return nodes.map(n=>{if(notebookPortrait()){const g=groups.find(g=>g.id===(n.group||'nb-ungrouped'))||groups[0],key=g?.id||'all',i=counts.get(key)||0;counts.set(key,i+1);return{...n,px:50+(i%3)*220,py:(g?.rect[1]||220)+50+Math.floor(i/3)*(mini?170:330),w:200,h:mini?170:330,fw:mini?84:150,fh:mini?92:162}}if(n.pos)return {...n,px:n.pos[0],py:n.pos[1],w,h,fw:mini?104:150,fh:mini?112:162};const group=groups.find(g=>g.id===n.group),rect=group?.rect||[40,210,1550,660],key=group?.id||'all',i=counts.get(key)||0;counts.set(key,i+1);const pad=mini?28:60,cols=Math.max(1,Math.floor((rect[2]-pad*2)/(w+14))),rows=Math.max(1,Math.ceil(nodes.filter(v=>(v.group||'all')===(n.group||'all')&&!v.pos).length/cols)),stepY=Math.min(h+24,(rect[3]-50)/rows);return {...n,px:rect[0]+pad+(i%cols)*(w+14),py:rect[1]+30+Math.floor(i/cols)*stepY,w,h,fw:mini?104:150,fh:mini?112:162}});
}
function showNotebookRelations(){
 notebookSpecial='relations';const info=Notebook.relations(SCENARIO,state),mini=info.nodes.filter(n=>n.known).length>=9;if(mini){showGroupedNotebookRelations(info);return}startNotebookView('chart','人物相関図',dayLabel()+'　判明 '+state.notebook.nodes.length+'人');
 const chart=nbElement('div',undefined,'chart nb-chart'+(mini?' mini':''));chart.setAttribute('aria-label','判明した人物と関係。スクロールなし');$('nbView').appendChild(chart);
 let groups=SCENARIO.relations.groups||[];if(notebookPortrait()){let y=220;const ungrouped=info.nodes.filter(n=>!n.group);groups=[...(ungrouped.length?[{id:'nb-ungrouped',label:'',hidden:true}]:[]),...groups].map(g=>{const count=g.hidden?ungrouped.length:info.nodes.filter(n=>n.group===g.id).length,rect=[20,y,680,Math.max(1,Math.ceil(count/3))*(mini?170:330)+70];y+=rect[3];return{...g,rect}})}for(const g of groups){if(g.hidden)continue;const frame=nbAt(nbElement('div',undefined,'grp'),g.rect[0],g.rect[1],chart);frame.style.width=g.rect[2]+'px';frame.style.height=g.rect[3]+'px';frame.appendChild(nbElement('i',g.label))}
 const nodes=relationPositions(info.nodes,groups,mini),fresh=new Set(state.notebook.seenRelations);
 for(const n of nodes){const person=nbAt(nbButton('',()=>{panel(n.displayName,[['相関図にもどる',showNotebookRelations]]);note('本名：'+n.displayRealName+(n.deceased?'　故人':''));for(const e of info.edges.filter(e=>e.from===n.id||e.to===n.id)){const other=info.nodes.find(v=>v.id===(e.from===n.id?e.to:e.from));if(other?.known)note(other.displayName+'：'+e.label)}},'person nb-node'+(n.deceased?' dead':'')),n.px,n.py,chart);person.dataset.id=n.id;const face=nbElement('div',undefined,'face nb-face');if(n.known&&n.chibi){const img=nbElement('img');img.src=n.chibi;img.alt=n.displayName+'のラフ';face.appendChild(img)}else face.appendChild(nbElement('span',n.known?n.name[0]:'？','ph'));person.appendChild(face);person.appendChild(nbElement('div',n.displayName,'nm'));person.appendChild(nbElement('div',n.known?(n.displayRealName==='？？？'?'本名 ？？？':n.displayRealName):n.hint,'rn'+(n.displayRealName==='？？？'?' unk':'')));if(!fresh.has('node:'+n.id))person.appendChild(nbElement('span','NEW','new'))}
 drawNotebookEdges(chart,nodes,info.edges);addRelationLegend();
 renderNotebookDoodles('relations');state.notebook.seenRelations=Notebook.tokens(state.notebook);updateNotebookNav();
}
function drawNotebookEdges(chart,nodes,edges){
 // Preserve every existing large-chart placement, including the narrow-screen layout.
 if(!chart.classList.contains('mini'))return drawNotebookLargeEdges(chart,nodes,edges);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('nb-edge-svg');svg.setAttribute('viewBox',notebookPortrait()?'0 0 720 1740':'0 0 1640 944');svg.setAttribute('aria-hidden','true');chart.prepend(svg);
 // Protect the rendered artwork and text, rather than the unused space in a person button.
 const inverse=svg.getScreenCTM().inverse();
 const box=el=>{const r=el.getBoundingClientRect(),center=new DOMPoint((r.left+r.right)/2,(r.top+r.bottom)/2).matrixTransform(inverse);return{x:center.x-el.offsetWidth/2,y:center.y-el.offsetHeight/2,w:el.offsetWidth,h:el.offsetHeight}};
 const occupied=[...chart.querySelectorAll('.person .face,.person .nm,.person .rn,.person .new')].filter(el=>el.getClientRects().length).map(box),labels=[];
 const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const path=(d,cls,width)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);p.setAttribute('class',cls);p.setAttribute('stroke','#1d1d22');p.setAttribute('stroke-width',width);p.setAttribute('stroke-linecap','round');p.setAttribute('fill','none');svg.appendChild(p);return p};
 for(const [index,edge] of edges.entries()){
  const a=nodes.find(n=>n.id===edge.from),b=nodes.find(n=>n.id===edge.to);if(!a?.known||!b?.known)continue;
  const anchor=.55,p={x:a.px+a.w/2,y:a.py+a.fh*anchor},q={x:b.px+b.w/2,y:b.py+b.fh*anchor},dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,x1=p.x+ux*Math.min(a.fw/2+14,L*.45),y1=p.y+uy*Math.min(a.fw/2+14,L*.45),x2=q.x-ux*Math.min(b.fw/2+14,L*.45),y2=q.y-uy*Math.min(b.fw/2+14,L*.45),mx=(x1+x2)/2,my=(y1+y2)/2;
  const line=path(`M${x1} ${y1} L${x2} ${y2}`,'nb-edge-line',4);line.dataset.edge=index;if(edge.style!=='solid')line.setAttribute('stroke-dasharray',edge.style==='dashed'?'14 10':'2 10');
  const label=nbElement('div',edge.label,'rel nb-edge-label');label.dataset.edge=index;chart.appendChild(label);
  let ang=Math.atan2(dy,dx)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;ang=notebookPortrait()||Math.abs(ang)>60?0:ang;label.style.setProperty('--r',ang+'deg');
  const radians=ang*Math.PI/180,c=Math.abs(Math.cos(radians)),s=Math.abs(Math.sin(radians)),w=label.offsetWidth,h=label.offsetHeight,bw=w*c+h*s,bh=w*s+h*c;
  // Only the midpoint and its perpendicular are candidates. Never search remote blank areas.
  const offsets=[0];for(let d=4;d<80;d+=4)offsets.push(d,-d);offsets.push(79.95,-79.95);
  const regionW=notebookPortrait()?720:1640,regionH=notebookPortrait()?1740:944;
  let chosen=null;
  for(const offset of offsets){const x=mx-uy*offset,y=my+ux*offset,r={x:x-bw/2-2,y:y-bh/2-2,w:bw+4,h:bh+4};if(r.x>=0&&r.x+r.w<=regionW&&r.y>=190&&r.y+r.h<=regionH-100&&!occupied.concat(labels).some(b=>hit(r,b))){chosen={x,y,r,offset};break}}
  // Keep the midpoint bound even if future data supplies an impossibly crowded arrangement.
  const placement=chosen||{x:mx,y:my,offset:0,r:{x:mx-bw/2,y:my-bh/2,w:bw,h:bh}};
  label.style.left=placement.x+'px';label.style.top=placement.y+'px';labels.push(placement.r);
  const short=Math.hypot(x2-x1,y2-y1)<Math.abs(ux)*w+Math.abs(uy)*h;
  if(placement.offset&&(short||chart.classList.contains('mini'))){
   // Stop at the label edge; the paper backing leaves the text unobstructed.
   const distance=Math.abs(placement.offset),nx=(placement.x-mx)/distance,ny=(placement.y-my)/distance;
   const reach=Math.min(Math.abs(nx)>1e-6?bw/2/Math.abs(nx):Infinity,Math.abs(ny)>1e-6?bh/2/Math.abs(ny):Infinity);
   const leader=path(`M${mx} ${my} L${placement.x-nx*(reach+2)} ${placement.y-ny*(reach+2)}`,'nb-edge-leader',1.5);leader.dataset.edge=index;
  }
 }
 // A short relation may occupy the strip just above the portraits. Keep a group
 // caption readable too, without moving either the portraits or their relation.
 if(chart.classList.contains('mini'))for(const caption of chart.querySelectorAll('.grp > i')){
  const initial=parseFloat(getComputedStyle(caption).top);
  for(let shift=0;shift<=40;shift+=4){caption.style.top=(initial-shift)+'px';const r=box(caption);if(!labels.some(b=>hit({x:r.x-2,y:r.y-2,w:r.w+4,h:r.h+4},b)))break}
 }
}
// The large (five-person) chart keeps the f1b9ef9 layout unchanged.
function drawNotebookLargeEdges(chart,nodes,edges){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('nb-edge-svg');svg.setAttribute('viewBox',notebookPortrait()?'0 0 720 1740':'0 0 1640 944');svg.setAttribute('aria-hidden','true');chart.prepend(svg);const occupied=nodes.map(n=>({x:n.px,y:n.py,w:n.w,h:n.h})),labels=[];
 const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 for(const [index,edge] of edges.entries()){const a=nodes.find(n=>n.id===edge.from),b=nodes.find(n=>n.id===edge.to);if(!a?.known||!b?.known)continue;const p={x:a.px+a.w/2,y:a.py+a.fh*.55},q={x:b.px+b.w/2,y:b.py+b.fh*.55},dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,x1=p.x+ux*Math.min(a.fw/2+14,L*.45),y1=p.y+uy*Math.min(a.fw/2+14,L*.45),x2=q.x-ux*Math.min(b.fw/2+14,L*.45),y2=q.y-uy*Math.min(b.fw/2+14,L*.45);
 const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.classList.add('nb-edge-line');line.dataset.edge=index;line.setAttribute('d',`M${x1} ${y1} L${x2} ${y2}`);line.setAttribute('stroke','#1d1d22');line.setAttribute('stroke-width','4');line.setAttribute('stroke-linecap','round');line.setAttribute('fill','none');if(edge.style!=='solid')line.setAttribute('stroke-dasharray',edge.style==='dashed'?'14 10':'2 10');svg.appendChild(line);
 const label=nbElement('div',edge.label,'rel nb-edge-label');label.dataset.edge=index;chart.appendChild(label);let ang=Math.atan2(dy,dx)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;label.style.setProperty('--r',(notebookPortrait()||Math.abs(ang)>60?0:ang)+'deg');
 const candidates=[0,36,-36,72,-72,108,-108,144,-144,180,-180].map(offset=>({x:(x1+x2)/2-uy*offset,y:(y1+y2)/2+ux*offset}));
 for(let y=240;y<(notebookPortrait()?1580:840);y+=48)for(let x=70;x<(notebookPortrait()?650:1570);x+=50)candidates.push({x,y});
 const regionW=notebookPortrait()?720:1640,regionH=notebookPortrait()?1740:944;
 for(const {x,y} of candidates){label.style.left=x+'px';label.style.top=y+'px';const c={x:x-label.offsetWidth/2-8,y:y-label.offsetHeight/2-8,w:label.offsetWidth+16,h:label.offsetHeight+16};if(c.x>=0&&c.x+c.w<=regionW&&c.y>=190&&c.y+c.h<=regionH-100&&!occupied.concat(labels).some(r=>hit(c,r))){labels.push(c);break}}

 }
}
function receivedMails(){return (SCENARIO.mails||[]).filter(m=>state.notebook.received.includes(m.id))}
function chooseNotebookMail(id){
 if(!receivedMails().some(mail=>mail.id===id))return;
 Notebook.read(state,id);mailCurrent=id;showNotebookMail(id);
 $('nbView').querySelector('[data-mail-id="'+id+'"]')?.focus({preventScroll:true});
 flushMailNotification();
}
function openNotebookMail(id){chooseNotebookMail(id)}
function openPHS(direct=false){
 if(deductionActive||!['exploration','menu'].includes(state.mode))return;
 const id=Notebook.unread(state)[0]||mailCurrent||receivedMails()[0]?.id;
 if(!notebookOpen)openNotebook('mail',direct);
 else selectNotebook('mail');
 if(id)chooseNotebookMail(id);
 else $('nbClose').focus({preventScroll:true});
}
function stepNotebookMail(step){const mails=receivedMails();if(!mails.length)return;const index=Math.max(0,mails.findIndex(m=>m.id===mailCurrent));chooseNotebookMail(mails[(index+step+mails.length)%mails.length].id)}
function showNotebookMail(id=null){
 $('notebook').classList.remove('nb-mail-dialogue');notebookSection='mail';notebookSpecial='mail';const mails=receivedMails();mailCurrent=id||mailCurrent||Notebook.unread(state)[0]||mails[0]?.id||null;const mail=mails.find(m=>m.id===mailCurrent)||mails[0];if(mail)mailCurrent=mail.id;mailSelected=Math.max(0,mails.findIndex(m=>m.id===mailCurrent));startNotebookView('phs','メール（PHS）','');$('nbView').querySelector('.ttl').remove();$('nbView').querySelector('.uline').remove();
 const lcd=nbAt(nbElement('section',undefined,'lcd nb-lcd enlarged'),58,132);lcd.setAttribute('aria-label','受信一覧と本文');const bar=nbElement('div',undefined,'bar');bar.appendChild(nbElement('span','▂▄▆ 受信BOX'));const status=nbElement('span',(mailSelected+1)+'/'+mails.length+' '),bars=nbElement('span',undefined,'nb-signal-bars');bars.setAttribute('aria-hidden','true');status.appendChild(bars);bar.appendChild(status);lcd.appendChild(bar);
 const list=nbElement('div',undefined,'list nb-mail-list');if(!mails.length)list.appendChild(nbElement('p','ﾒｰﾙ ﾊ ｱﾘﾏｾﾝ'));mails.forEach((m,i)=>{const b=nbButton('',()=>chooseNotebookMail(m.id),'row nb-mail-row'+(m.id===mailCurrent?' sel selected':''));b.dataset.mailId=m.id;b.onfocus=()=>{mailSelected=i};b.appendChild(nbElement('span',state.notebook.read.includes(m.id)?'':'●'));b.appendChild(nbElement('span',m.from));b.appendChild(nbElement('span',m.date+' '+m.time,'u'));list.appendChild(b)});lcd.appendChild(list);
 const body=nbElement('div',undefined,'body');body.appendChild(nbElement('div',mail?'ﾌﾛﾑ: '+mail.from+'　'+mail.date+' '+mail.time:'','from nb-mail-from'));body.appendChild(nbElement('div',mail?.body||'受信したメールがここに表示される。','msg nb-mail-body'));body.appendChild(nbElement('div',mail?Array.from(mail.body).length+'/20ﾓｼﾞ':'','cnt nb-mail-count'));lcd.appendChild(body);
 const soft=nbElement('div',undefined,'soft nb-soft');const prev=nbButton('ﾏｴ',()=>stepNotebookMail(-1),'soft-control'),next=nbButton('ﾂｷﾞ',()=>stepNotebookMail(1),'soft-control');prev.classList.add('nb-prev');next.classList.add('nb-next');soft.appendChild(prev);soft.appendChild(nbButton('ﾄｼﾞﾙ',()=>$('notebook').classList.contains('nb-direct-mail')?closeNotebook():selectNotebook('memo'),'soft-control'));soft.appendChild(next);lcd.appendChild(soft);
 const phone=nbAt(nbElement('div',undefined,'phone nb-phone'),1190,118);phone.setAttribute('aria-hidden','true');phone.inert=true;for(const [key,cls] of [['body','body'],['strap','strap']]){const img=nbElement('img',undefined,cls);img.src=NOTEBOOK_PHS[key];img.alt='';phone.appendChild(img)}phone.appendChild(nbElement('div','ﾒｰﾙ\nﾐﾄﾞｸ '+Notebook.unread(state).length+'\n▼','scr'));
 nbAt(nbElement('div',mail?'差出人：'+mail.from+'\n'+mail.date+'　'+mail.time:'まだ受信していない。','reply'),890,300);
 const hint=nbAt(nbElement('div','↑↓ 選ぶと本文が切り替わる\n◀ ▶・[ ] 前後　Esc ノートへ\nP または「PHS 着信」で未読へ','keyhint'),880,720);renderNotebookDoodles('mail');updateNotebookNav();
}
function notebookRecords(action='save'){
 notebookRecordAction=action;startNotebookView('save','記録','3つまで');let failed=false;
 for(let slot=1;slot<=3;slot++){let saved=null,error=false;try{saved=Saves.read(slot)}catch(e){error=true;failed=true}const b=nbAt(nbButton('',()=>{notebookSlot=slot;for(const el of $('nbView').querySelectorAll('.slot'))el.setAttribute('aria-pressed',String(+el.dataset.slot===slot))},'slot'+(!saved?' empty':'')),60,220+(slot-1)*144);b.dataset.slot=slot;b.setAttribute('aria-pressed',String(slot===notebookSlot));b.setAttribute('aria-label','記録'+slot+'：'+(error?'読み込めないデータ':saved?'記録あり':'空き'));b.appendChild(nbElement('b','記録 '+slot+'　'+(error?'読み込めないデータ':saved?dayLabel()+'　'+calendar().label:'空き')));if(saved)b.appendChild(nbElement('span',DATA.rooms[saved.progress.room].name+'　｜　メモ '+saved.progress.notebook?.seenMemo?.length+'件・判明 '+(saved.progress.notebook?.nodes?.length||0)+'人'))}
 nbAt(nbButton('ここに記録する',()=>selectSaveSlot('save',notebookSlot),'btn'),60,660);nbAt(nbButton('途中から読む',()=>selectSaveSlot('load',notebookSlot),'btn secondary'),300,660);nbAt(nbButton('操作方法',()=>selectNotebook('help'),'nb-help-link'),60,740);
 nbAt(nbElement('div','設定','ttl settings-title'),880,118);const ul=nbAt(nbElement('div','','uline settings-underline'),876,166);ul.style.width='120px';
 const row=(title,options,current,choose,top)=>{const e=nbAt(nbElement('div',title,'set'),880,top),seg=nbElement('span',undefined,'seg');e.setAttribute('role','group');e.setAttribute('aria-label',title);e.dataset.setting=String(top);options.forEach((label,i)=>{const visual=nbElement('i',label,i===current?'on':'');const b=nbButton('',()=>{choose(i);notebookRecords(action)},'seg-hit');b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(i===current));visual.appendChild(b);seg.appendChild(visual)});e.appendChild(seg)};
 row('文字の速さ',textSettings.labels,textSettings.index,i=>{textSettings.index=i;updateTextControls()},216);row('文字の音',['OFF','ON'],textSettings.sound?1:0,i=>{textSettings.sound=!!i},288);row('効果音',['OFF','ON'],textSettings.se?1:0,i=>{textSettings.se=!!i},360);row('BGM',['OFF','ON'],textSettings.bgm?1:0,i=>window.SaikachiBgm?.toggle(!!i),432);row('自動送り',['OFF','ON'],textSettings.auto?1:0,i=>{textSettings.auto=!!i;updateTextControls()},504);
 nbAt(nbElement('div','操作：コマンドを選ぶ → 一覧から選ぶ。会話はクリックで次へ。\nEsc でノートを開く・閉じる。P で PHS。','note settings-note'),880,600);if(failed)nbAt(nbElement('div','読み込めない記録は、確認の上で上書きできます。','note'),60,810);renderNotebookDoodles('save');updateNotebookNav();
}
function notebookHelp(){startNotebookView('save','操作方法','');const text=nbAt(nbElement('div','←→：シール　↑↓：項目　Enter：決定\nP：未読メールへ　Esc：閉じる\n\n会話はクリック・Enter・Spaceで全文表示、次の台詞へ。\n調査が進むと、聞く人・調べる先が増える。\n推理中はメニューを開けない。記録は3枠。','text'),60,224);text.style.width='700px';nbAt(nbButton('記録・設定へ',()=>selectNotebook('save'),'btn'),880,224);renderNotebookDoodles('save')}
function updateNotebookScrollCue(){} // The notebook is a fitted spread, never a scrolling menu.
function positionRelationLabels(){} // Edges and labels are laid out in notebook coordinates above.
initNotebook();
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key.toLowerCase()==='p'&&!deductionActive&&['exploration','menu'].includes(state.mode)){e.preventDefault();e.stopImmediatePropagation();openPHS();return}
 if(!notebookOpen||state.mode==='dialogue')return;
 if(e.key==='Escape'&&closeRelationLegend()){e.preventDefault();e.stopImmediatePropagation();return}
 if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&$('notebook').classList.contains('nb-direct-mail')){e.preventDefault();e.stopImmediatePropagation();stepNotebookMail(e.key==='ArrowLeft'?-1:1);return}
 if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&document.activeElement?.matches('.nb-group-tab')){e.preventDefault();e.stopImmediatePropagation();stepRelationGroup(e.key==='ArrowRight'?1:-1);return}
 const buttons=()=>[...$('notebook').querySelectorAll('button')].filter(b=>!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
 if(e.key==='Tab'){const list=buttons(),i=list.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();list.at(-1)?.focus()}else if(!e.shiftKey&&i===list.length-1){e.preventDefault();list[0]?.focus()}return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape','Enter','[',']'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();
 if(e.key==='Escape'){if(notebookSection==='mail'&&!$('notebook').classList.contains('nb-direct-mail')){selectNotebook('memo');$('nbTabs').querySelector('[aria-current="page"]')?.focus()}else closeNotebook();return}
 if(notebookSection==='memo'&&['ArrowLeft','ArrowRight'].includes(e.key)&&document.activeElement?.closest('.memo-clues,.memo-pager')){stepMemoPage(e.key==='ArrowRight'?1:-1);return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const index=Math.max(0,notebookSections.findIndex(s=>s[0]===notebookSection)),next=(index+(e.key==='ArrowRight'?1:-1)+5)%5;selectNotebook(notebookSections[next][0]);if(notebookSection==='mail'&&mailCurrent)chooseNotebookMail(mailCurrent);$('nbTabs').querySelector('[aria-current="page"]')?.focus();return}
 if(notebookSection==='mail'&&['ArrowUp','ArrowDown','[',']'].includes(e.key)){stepNotebookMail(e.key==='ArrowUp'||e.key==='['?-1:1);return}
 if(e.key==='Enter'){document.activeElement?.click();return}
 const list=[...$('panelBody').querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled);if(list.length){const i=list.indexOf(document.activeElement);list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()}
},true);


function notebookClues(){if(window.SaikachiNames)window.SaikachiNames.acquire(state);return (state.nameCards||[]).map(id=>{const c=window.NAME_CARDS?.[id]||Object.values(window.PORTRAITS||{}).find(p=>p.card.id===id)?.card;return c?{...c,id}:null}).filter(Boolean)}
function memoImage(card,cls){const n=nbElement('div',undefined,'memo-thumb '+(cls||''));if(card.image){n.style.backgroundImage=`url("${card.image}")`;n.classList.add('has-image')}else{n.setAttribute('aria-label','コマの絵は準備中');n.appendChild(nbElement('span',card.placeholder||'コマの絵'))}return n}
function stepMemoPage(delta){const count=Math.max(1,Math.ceil(notebookClues().length/8));memoPage=Math.max(0,Math.min(count-1,memoPage+delta));notebookMemo();$('nbMemoPager')?.querySelector('button:not(:disabled)')?.focus()}
function notebookMemo(){
 const cards=notebookClues();Notebook.sync(SCENARIO,state,Events);memoPage=Math.max(0,Math.min(Math.max(0,Math.ceil(cards.length/8)-1),memoPage));
 const view=startNotebookView('memo','',undefined);view.replaceChildren();
 const head=nbAt(nbElement('h2','手がかり','memo-heading'),60,118);head.appendChild(nbElement('small',cards.length+'件','memo-count'));
 const right=nbAt(nbElement('h2','謎','memo-heading mystery-heading'),880,118),all=Notebook.mysteries(SCENARIO,state),open=all.filter(m=>!m.isSolved),solved=all.filter(m=>m.isSolved);right.appendChild(nbElement('small','開いている謎　'+open.length,'memo-count'));
 const list=nbAt(nbElement('div',undefined,'memo-clues'),52,210);list.id='nbMemoList';
 if(!cards.length)list.appendChild(nbElement('p','まだ手がかりはない。調べて見つけたものが、ネームのカードとしてここに並ぶ。','memo-empty'));
 for(const c of cards.slice(memoPage*8,memoPage*8+8)){
  const b=nbButton('',()=>{state.notebook.seenCards||=[];if(!state.notebook.seenCards.includes(c.id))state.notebook.seenCards.push(c.id);memoSelectedCard=c.id;selectNotebook('cards')},'memo-clue nb-memo');b.dataset.card=c.id;b.setAttribute('aria-label',c.title+'の全文を読む');b.title=c.title;b.appendChild(memoImage(c));const copy=nbElement('div',undefined,'memo-clue-copy'),title=nbElement('div',undefined,'memo-clue-heading');title.appendChild(nbElement('b',c.title,'memo-clue-title'));if(!(state.notebook.seenCards||[]).includes(c.id))title.appendChild(nbElement('span','NEW','newmark'));copy.append(title,nbElement('p',c.shortText||c.text,'memo-clue-summary'));b.appendChild(copy);list.appendChild(b);
 }
 if(cards.length>8){const pager=nbAt(nbElement('nav',undefined,'memo-pager'),60,null);pager.id='nbMemoPager';pager.setAttribute('aria-label','手がかりのページ');const prev=nbButton('←',()=>stepMemoPage(-1),'memo-page-button'),next=nbButton('→',()=>stepMemoPage(1),'memo-page-button');prev.disabled=memoPage===0;next.disabled=(memoPage+1)*8>=cards.length;prev.setAttribute('aria-label','前の手がかりのページ');next.setAttribute('aria-label','次の手がかりのページ');pager.append(prev,nbElement('span','No. '+(memoPage+1)+' / '+Math.ceil(cards.length/8)),next)}
 const mysteries=nbAt(nbElement('div',undefined,'memo-mysteries'),880,186);mysteries.setAttribute('aria-label','謎の一覧');
 for(const m of [...open,...solved]){const q=nbElement('article',undefined,'memo-mystery'+(m.isSolved?' solved':''));q.dataset.mystery=m.id;q.appendChild(nbElement('div',m.q,'memo-question'));if(m.isSolved){q.appendChild(nbElement('p','→ '+m.answer,'memo-answer hw'));const seal=nbElement('span','解','memo-solved-seal');seal.setAttribute('aria-label','解決済み');q.appendChild(seal)}mysteries.appendChild(q)}
 if(!all.length)mysteries.appendChild(nbElement('p','今は、まだ謎の記録はない。','memo-empty'));
 const footer=nbAt(nbElement('div',undefined,'memo-footer'),880,null),next=memoEntries.find(([flag])=>!state.flags[flag]&&flag!=='deductionDone');
 footer.appendChild(nbElement('div',next?'→ 次：'+(next[0]==='dutyChecked'&&!state.flags.okaboWordHeard?'旧校舎廊下でナカコに話を聞こう。':next[3]):'→ 手がかりをノートで読み返そう','memo-hint next'));
 if(deductionReady())footer.appendChild(nbElement('p','ヒントが揃った。『推理する』で答え合わせができる。','memo-hint'));
 for(const id of state.completedNames||[])footer.appendChild(nbButton('完成したネーム：'+NAME_DECKS[id].title,()=>reviewNameDeck(id),'btn'));
 if(state.flags.deductionDone)footer.appendChild(nbButton('エンディングを読み返す',()=>{closeNotebook();say(SCENARIO.ending,showEnding)},'btn'));
 renderNotebookDoodles('memo-split');updateNotebookNav();
}
function notebookPortraitCards(){
 const cards=notebookClues(),c=cards.find(c=>c.id===memoSelectedCard)||cards[0];startNotebookView('cards','手がかりのコマ');
 nbAt(nbButton('メモにもどる',()=>selectNotebook('memo'),'btn'),1240,110);
 if(!c){nbAt(nbElement('p','まだ手がかりはない。','memo-empty'),60,240);return}
 memoSelectedCard=c.id;const article=nbAt(nbElement('article',undefined,'nb-portrait-card memo-card-detail'),60,210);article.dataset.card=c.id;article.append(memoImage(c),nbElement('strong',c.title),nbElement('p',c.text));
 const full=nbAt(nbElement('div',undefined,'memo-card-text'),880,220);full.appendChild(nbElement('h3',c.title));full.appendChild(nbElement('p',c.detail||c.text));for(const n of c.notes||[])if(state.flags[n.when])full.appendChild(nbElement('p',n.text));
 renderNotebookDoodles('memo-split');
}

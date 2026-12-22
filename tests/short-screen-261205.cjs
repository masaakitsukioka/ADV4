const assert=require('node:assert/strict');
const run=require('./browser-harness.cjs');

const sizes=[[912,356,59,21],[844,340,59,21],[740,360,59,21],[1920,1080,0,0]];
const line=['ハルキ','準備室の作品棚を調べよう。\n机の上も見てみよう。\n手がかりがあるかもしれない。','通常'];

async function fit(page,[width,height,side,bottom]){
 await page.setViewportSize({width,height});
 await page.evaluate(({side,bottom})=>{
  mangaSafeArea.style.padding=`0px ${side}px ${bottom}px ${side}px`;
  fitManga();
 },{side,bottom});
}
async function dialogueGeometry(page){
 return page.evaluate(()=>{
  const speaker=$('speaker'),body=$('messageBody'),front=document.querySelector('.manga-sheet.front'),back=document.querySelector('.manga-sheet.back');
  const range=document.createRange();range.selectNodeContents($('line'));
  const rows=[...range.getClientRects()].filter(rect=>rect.width>1);
  const scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));
  const paperBottom=sheet=>{
   const matrix=new DOMMatrix(getComputedStyle(sheet).transform);
   return sheet.getBoundingClientRect().bottom-Math.abs(matrix.b)*sheet.offsetWidth*scale;
  };
  return {scale,rows:rows.length,firstTop:rows[0]?.top,nameBottom:speaker.getBoundingClientRect().bottom,
   bodyTop:body.getBoundingClientRect().top,frontTop:front.getBoundingClientRect().top,
   positions:[speaker,front,back,body].map(el=>el.offsetTop),paperBottom:[paperBottom(front),paperBottom(back)],height:innerHeight};
 });
}
async function paintedNameBottom(page){
 return page.evaluate(async()=>{
  const image=$('speaker').querySelector('img');await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=image.offsetWidth;canvas.height=image.offsetHeight;
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const matrix=new DOMMatrix(getComputedStyle($('speaker')).transform);
  const rect=image.getBoundingClientRect();
  const centerY=(rect.top+rect.bottom)/2;
  let bottom=-Infinity;
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
   if(pixels[(y*canvas.width+x)*4+3]>32){
    bottom=Math.max(bottom,new DOMPoint(x+.5-canvas.width/2,y+.5-canvas.height/2).matrixTransform(matrix).y);
   }
  }
  return centerY+bottom;
 });
}
function checkClearance(geometry,nameBottom=geometry.nameBottom){
 assert(nameBottom<=geometry.firstTop+.2,JSON.stringify({geometry,nameBottom}));
 assert(geometry.bodyTop>=geometry.frontTop+20*geometry.scale-.2,JSON.stringify(geometry));
 assert(geometry.paperBottom.every(bottom=>bottom>geometry.height),JSON.stringify(geometry));
}
async function choiceGap(page){
 return page.evaluate(()=>{
  const range=document.createRange();range.selectNodeContents($('line'));
  const scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));
  return {gap:($('dialogueChoices').getBoundingClientRect().top-range.getBoundingClientRect().bottom)/scale,
   top:$('dialogueChoices').offsetTop};
 });
}
run(async page=>{
 for(const [width,height,side,bottom] of sizes){
  await fit(page,[width,height,side,bottom]);
  await page.evaluate(line=>say([line]),line);
  const geometry=await dialogueGeometry(page);
  assert.equal(geometry.rows,3);
  if(width===1920){
   assert.deepEqual(geometry.positions,[785,847,812,869]);
   // Preserve the desktop rectangle. The artwork ends above its transparent bottom margin.
   checkClearance(geometry,await paintedNameBottom(page));
  }else checkClearance(geometry);
  await page.evaluate(()=>{while(state.mode==='dialogue')advance()});
  console.log(`PASS ${width}×${height}: speaker, three lines, print clearance, and paper bleed`);
 }

 await page.evaluate(()=>showTopicChoices([{label:'確認する'},{label:'戻る'}]));
 const before=await choiceGap(page);
 await fit(page,sizes[0]);
 const after=await choiceGap(page);
 assert(before.gap>0&&after.gap>0&&after.top<before.top,JSON.stringify({before,after}));
 await page.evaluate(()=>{
  choicesPending=false;closeDialogueLayer();SCENARIO.deduction.requires.forEach(f=>state.flags[f]=true);startDeduction();
 });
 await page.waitForFunction(()=>state.mode==='dialogue'&&!!NameDeduction.state());
 const deduction=await dialogueGeometry(page);
 checkClearance(deduction);
 assert.deepEqual(deduction.positions,(await page.evaluate(line=>{say([line]);return [
  $('speaker'),document.querySelector('.manga-sheet.front'),document.querySelector('.manga-sheet.back'),$('messageBody'),
 ].map(el=>el.offsetTop)},line)));
 console.log('PASS choice positioning on resize and deduction dialogue');
},{viewport:{width:1920,height:1080},motion:'reduce'}).catch(error=>{console.error(error);process.exitCode=1});

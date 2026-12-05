const assert=require('node:assert/strict');
const run=require('./browser-harness.cjs');

run(async page=>{
 for(const [width,height] of [[912,420],[844,390],[1366,1024],[1920,1080]]){
  await page.setViewportSize({width,height});
  const result=await page.evaluate(()=>{
   state.room='corridor';render();
   const check=()=>{
    const scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));
    const extraY=parseFloat(mangaStage.style.getPropertyValue('--extra-y'));
    const cards=visibleCharacterIds().map(id=>{
     const card=$(id+'Card');
     return {id,top:parseFloat(getComputedStyle(card).top)-extraY,bottom:card.getBoundingClientRect().bottom};
    });
    const sheets=[...document.querySelectorAll('.manga-sheet')].map(sheet=>{
     const style=getComputedStyle(sheet),matrix=new DOMMatrix(style.transform);
     const right=sheet.offsetWidth/2, height=parseFloat(style.height);
     const lowerLeft=new DOMPoint(-right,height).matrixTransform(matrix).y;
     const lowerRight=new DOMPoint(right,height).matrixTransform(matrix).y;
     const bottom=sheet.getBoundingClientRect().bottom-Math.abs(lowerRight-lowerLeft)*scale;
     return {height,bottom};
    });
    return {cards,sheets,scale,viewportBottom:innerHeight};
   };
   mangaSafeArea.style.padding='0px';fitManga();
   say([['ハルキ','立ち絵と紙の下端を確認する。','通常']]);
   const withoutInsets=check();
   mangaSafeArea.style.padding='0px 59px 21px 59px';fitManga();
   const withInsets=check();
   return {withoutInsets,withInsets};
  });
  assert.deepEqual(result.withoutInsets.cards.map(card=>card.id),['haruki','saiji','nakako']);
  assert.deepEqual(result.withoutInsets.cards.map(card=>Math.round(card.top)),[599,592,592]);
  if(height>460)assert.deepEqual(result.withoutInsets.sheets.map(sheet=>sheet.height),[340,340]);
  else assert(result.withoutInsets.sheets.every(sheet=>sheet.height>=340));
  for(const {cards,sheets,scale,viewportBottom} of Object.values(result)){
   assert([...cards,...sheets].every(element=>element.bottom>=viewportBottom+16*scale-.15),JSON.stringify(result));
  }
  await page.evaluate(()=>{while(state.mode==='dialogue')advance()});
  console.log(`PASS ${width}×${height}: three portraits and both bottom corners of each sheet`);
 }
},{viewport:{width:1920,height:1080},motion:'reduce'}).catch(error=>{console.error(error);process.exitCode=1});

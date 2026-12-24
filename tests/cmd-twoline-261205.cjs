const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const run=require('./browser-harness.cjs');
const {openCommandList,waitCommandMotion}=require('./command-test-helpers.cjs');
const out=process.env.OUT;
const owners=['ナカコの','オカボーの'];
const books=owners.map(owner=>owner+'スケッチブック');
async function shot(page,file){
 if(out){fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,file+'.png')})}
}
run(async page=>{
 for(const [width,height,side,bottom] of [[1920,1080,0,0],[1280,720,0,0],[852,340,59,21],[1180,820,0,20]]){
  await page.setViewportSize({width,height});
  await page.evaluate(({side,bottom,books})=>{
   mangaSafeArea.style.padding=`0 ${side}px ${bottom}px`;fitManga();
   state.inventory=books;state.flags.layoutSeen=true;state.flags.sketchFound=true;
   state.examined['classroom:item:'+books[0]]=[0];render();
  },{side,bottom,books});
  for(const kind of ['show','investigate']){
   await openCommandList(page,kind);
   const rows=page.locator('#commandChildren button:not(.command-back)');
   const two=rows.filter({has:page.locator('.command-row-second')});
   assert.equal(await two.count(),2);
   assert.deepEqual(await two.locator('.command-row:not(.command-row-second)').evaluateAll(nodes=>
    nodes.map(row=>[...row.querySelectorAll('b')].map(letter=>letter.textContent).join(''))),owners);
   assert.deepEqual(await two.locator('.command-row-second').allTextContents(),['スケッチブック','スケッチブック']);
   assert(await rows.evaluateAll(nodes=>nodes.every(row=>Number(row.style.getPropertyValue('--cutout-fit'))===1&&
    (row.classList.contains('command-two-line')||row.offsetHeight===62))));
   const rowSizes=await two.evaluateAll(buttons=>buttons.map(button=>{
    const [first,second]=button.querySelectorAll('.command-row');
    const firstRect=first.getBoundingClientRect(),secondRect=second.getBoundingClientRect();
    const letter=first.querySelector('b'),letterHeight=letter.getBoundingClientRect().height;
    const secondZoom=Number(getComputedStyle(second).zoom);
    const scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));
    first.style.zoom='1';
    const originalHeight=first.getBoundingClientRect().height;
    const letterRatio=letterHeight/letter.getBoundingClientRect().height;
    first.style.removeProperty('zoom');
    return {ratio:firstRect.height/originalHeight,letterRatio,leftDifference:Math.abs(firstRect.left-secondRect.left)/scale,secondZoom};
   }));
   for(const size of rowSizes){
    assert(Math.abs(size.ratio-.7225)<=.03,JSON.stringify(size));
    assert(Math.abs(size.letterRatio-.7225)<=.03,JSON.stringify(size));
    assert(size.leftDifference<=6,JSON.stringify(size));
    assert.equal(size.secondZoom,1);
   }
   if(kind==='investigate')assert.equal(await two.first().locator('.command-row:not(.command-row-second) .examined-check').count(),1);
   if(width===1920&&kind==='show'){
    await page.locator('#commandChildren .command-back').focus();
    await shot(page,'01-show');
   }
   for(const [i,row] of (await two.all()).entries()){
    await row.focus();
    const geometry=await row.evaluate(button=>{
     const rect=node=>node.getBoundingClientRect();
     const bounds=node=>{
      const letters=[...node.querySelectorAll('b')].map(rect);
      return letters.length?{left:Math.min(...letters.map(r=>r.left)),right:Math.max(...letters.map(r=>r.right)),
       top:Math.min(...letters.map(r=>r.top)),bottom:Math.max(...letters.map(r=>r.bottom))}:rect(node);
     };
     const ink=button.querySelector('.command-ink'),box=bounds(ink),stage=rect(mangaStage);
     const scale=parseFloat(mangaStage.style.getPropertyValue('--manga-scale'));
     const extra=parseFloat(mangaStage.style.getPropertyValue('--extra-x'));
     const others=[...$('commandChildren').children].filter(node=>node!==button).map(node=>({...bounds(node),label:node.textContent}));
     others.push(rect($('commandTitle').firstChild));
     return {left:button.offsetLeft,scale:new DOMMatrix(getComputedStyle(ink).transform).a,
      right:(box.right-stage.left)/scale-extra,
      overlaps:others.filter(r=>box.left<r.right&&box.right>r.left&&box.top<r.bottom-.5&&box.bottom>r.top+.5).map(r=>r.label||'heading'),
      zoneBottom:rect($('commandDetail')).bottom,
      bottom:rect($('commandChildren').querySelector('.command-back')).bottom};
    });
    assert(geometry.left===12&&Math.abs(geometry.scale-1.28)<.001,JSON.stringify(geometry));
    assert(geometry.right<=1866&&geometry.bottom<=Math.min(height-bottom,geometry.zoneBottom)+1&&!geometry.overlaps.length,JSON.stringify(geometry));
    if(width===1920&&kind==='show'){
     await shot(page,`0${i+2}-selected`);
    }
   }
   await page.keyboard.press('Escape');await waitCommandMotion(page);
  }
  console.log(`PASS ${width}×${height}: show and crowded investigation`);
 }
},{viewport:{width:1920,height:1080},motion:'reduce'}).catch(error=>{console.error(error);process.exitCode=1});

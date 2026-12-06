const assert=require('node:assert/strict'),lastKinds=new WeakMap();
const waitCommandMotion=page=>page.waitForFunction(()=>typeof commandMotion==='undefined'||!commandMotion.busy);
async function openCommandList(page,kind){
 await waitCommandMotion(page);lastKinds.set(page,kind);
 if(await page.evaluate(kind=>commandSelection===kind,kind))return;
 if(await page.evaluate(()=>!!commandSelection)){await page.keyboard.press('Escape');await waitCommandMotion(page)}
 await page.locator(`[data-command="${kind}"]`).click();await waitCommandMotion(page);if(!await page.evaluate(()=>commandSelection))lastKinds.delete(page);
}
// Read-state/plot tests explicitly reopen the previous list after verifying the new close contract.
async function readCommandResult(page,{reopen=true}={}){
 const before=await page.evaluate(()=>({kind:commandSelection,closing:typeof commandMotion!=='undefined'&&commandMotion.phase==='closing'}));
 // Deduce roots stay locked until the confirmation line is sent.
 await page.waitForFunction(()=>typeof commandMotion==='undefined'||!commandMotion.busy||(commandMotion.phase==='deducing'&&state.mode==='dialogue'));
 await page.evaluate(()=>{textSettings.index=3;for(let i=0;i<400&&state.mode==='dialogue';i++)advance()});
 if(await page.evaluate(()=>state.mode==='dialogue-out'))await page.waitForFunction(()=>state.mode!=='dialogue-out');
 await waitCommandMotion(page);
 if(before.closing||(!before.kind&&lastKinds.has(page))){assert.equal(await page.evaluate(()=>commandSelection),null,'completed command returns to base before explicit reopen');const kind=before.kind||lastKinds.get(page);if(reopen&&kind!=='move'&&kind!=='chat'&&await page.evaluate(()=>state.mode==='exploration'))await openCommandList(page,kind)}
}
module.exports={waitCommandMotion,openCommandList,readCommandResult};
// Portrait files contain transparent margins; test the drawn pixels rather than the PNG rectangle.
async function installPortraitInkCheck(page){
 await page.addInitScript(()=>{
  window.dialogueInkEdges=async()=>{
   const range=document.createRange();range.selectNodeContents(document.getElementById('line'));
   const text=[...range.getClientRects()].filter(r=>r.width>1),top=Math.min(...text.map(r=>r.top)),bottom=Math.max(...text.map(r=>r.bottom));
   const edges={left:0,right:innerWidth};
   for(const [id,side] of [['haruki','left'],['saiji','right']]){
    const image=document.getElementById(id+'Art');if(!image.complete)await image.decode();const r=image.getBoundingClientRect(),w=image.naturalWidth,h=image.naturalHeight;
    if(!w||!h||!r.height)continue;
    const y0=Math.max(0,Math.floor((top-r.top)/r.height*h)),y1=Math.min(h,Math.ceil((bottom-r.top)/r.height*h));if(y1<=y0)continue;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=y1-y0;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,y0,w,y1-y0,0,0,w,y1-y0);const pixels=ctx.getImageData(0,0,w,y1-y0).data;
    let edge=side==='left'?0:w,found=false;
    for(let y=0;y<y1-y0;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>20){edge=side==='left'?Math.max(edge,x+1):Math.min(edge,x);found=true}
    if(found)edges[side]=r.left+edge/w*r.width+(side==='left'?4:-4)*r.width/472;
   }
   return edges;
  };
 });
}
module.exports.installPortraitInkCheck=installPortraitInkCheck;

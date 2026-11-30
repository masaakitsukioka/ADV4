const {chromium}=require('playwright'),path=require('path'),os=require('os');
const out=path.resolve(__dirname,'../design/nakako-20261121');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 for(const kind of ['expressions','switch','wet','brow']){
  const context=await browser.newContext({viewport:{width:1920,height:1080},reducedMotion:kind==='expressions'?'reduce':'no-preference',...(kind==='expressions'?{}:{recordVideo:{dir:os.tmpdir(),size:{width:1920,height:1080}}})});
  const deadline=setTimeout(()=>context.close().catch(()=>{}),25000);
  try{
  const page=await context.newPage();page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(10000);await page.goto(process.env.ADV_URL||'http://127.0.0.1:8799/');
  await page.waitForFunction(()=>$('openingActions').children.length>0);
  await page.evaluate(()=>{textSettings.index=3;startNewGame();for(let i=0;i<3;i++)advanceOpening()});
  await page.waitForFunction(()=>state.mode==='dialogue');
  await page.evaluate(()=>{for(let i=0;i<300&&state.mode==='dialogue';i++)advance()});
  await page.waitForFunction(()=>state.mode==='exploration');
  async function say(name,tag){await page.evaluate(([name,tag])=>say([[name,'表示確認用の仮の台詞です。',tag]]),[name,tag]);await page.waitForTimeout(600)}
  if(kind==='expressions')for(const [tag,key] of Object.entries({'通常':'normal','驚き':'surprised','思案':'thinking','自信':'confident','笑顔':'smile','怒り':'angry','落ち込み':'down','呆れ':'annoyed','激怒':'rage','泣きそう':'teary'})){await say('ナカコ',tag);await page.screenshot({path:path.join(out,key+'.png')})}
  if(kind==='switch')for(const name of ['サイジ','ナカコ','ハルキ','サイジ']){await say(name,'通常');await page.waitForTimeout(1200)}
  if(kind==='wet'||kind==='brow'){await say('ナカコ',kind==='wet'?'泣きそう':'怒り');await page.waitForTimeout(7000)}
  const video=page.video();await context.close();if(video){await video.saveAs(path.join(out,({switch:'right-actor-switch',wet:'teary-wet',brow:'angry-brow'})[kind]+'.webm'));await video.delete()}
  }finally{clearTimeout(deadline);await context.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

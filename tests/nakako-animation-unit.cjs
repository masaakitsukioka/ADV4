const fs=require('fs'),vm=require('vm'),assert=require('assert');
let now=0,next=0,reduced=false;const timers=new Map(),seen=[],nodes={};
function node(id){return nodes[id]||(nodes[id]={dataset:{},textContent:'怒り',classList:{hidden:true,add(k){if(k==='hidden')this.hidden=true},remove(k){if(k==='hidden')this.hidden=false},contains(k){return k==='hidden'&&this.hidden}}})}
const ctx={setCharacterImage(){},setTimeout(fn,delay){const id=++next;timers.set(id,{fn,time:now+delay});return id},clearTimeout(id){timers.delete(id)},matchMedia:()=>({matches:reduced}),$:node,ASSETS:{browFrames:{nakako:{angry:[null,'brow1','brow2']}},wetFrames:{nakako:{teary:[null,'wet1','wet2']}}},visibleCharacterIds:()=>['haruki','saiji','nakako'],Math:Object.create(Math)};ctx.Math.random=()=>0;
vm.createContext(ctx);vm.runInContext(fs.readFileSync('data/presentation.js','utf8'),ctx);
ctx.displayPortraitFrame=(id,paths,frame,valid)=>{if(valid()){seen.push([node(id+'Talk').dataset.animation,frame]);node(id+'Talk').classList.remove('hidden')}};
function run(s){return vm.runInContext(s,ctx)}
function advance(ms){const end=now+ms;while(true){const item=[...timers].sort((a,b)=>a[1].time-b[1].time)[0];if(!item||item[1].time>end)break;timers.delete(item[0]);now=item[1].time;item[1].fn()}now=end}
run("startBrow('nakako')");advance(1920);assert.deepEqual(seen.map(x=>x[1]),[1,2,1,0,1,0]);assert(seen.every(x=>x[0]==='brow'));
run("clearBlink('nakako')");seen.length=0;advance(4000);assert.equal(seen.length,0);
node('nakakoTalk').dataset.animation='blink';node('nakakoTalk').classList.remove('hidden');run("startBrow('nakako')");advance(2000);assert.equal(seen.length,0,'blink has priority');
node('nakakoTalk').dataset.animation='talk';advance(2000);assert.equal(seen.length,0,'mouth has priority');run("clearBlink('nakako');hidePortraitFrame('nakako');startWet('nakako')");advance(1000);assert.deepEqual(seen.map(x=>x[1]),[1,2,1,2]);
run("clearBlink('nakako')");seen.length=0;reduced=true;run("startBrow('nakako');startWet('nakako')");advance(5000);assert.equal(seen.length,0);assert.equal(run('browTimer'),null);assert.equal(run('wetTimer'),null);
console.log('PASS: brow sequence/timing, blink and talk priority, cancellation, wet cycle, reduced motion');

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {PALM_TRACK_MS,advancePalmClock,palmCycleMs,crossedPalmImpact} from '../public/js/palm-clock.js';
const [js,css,paper]=await Promise.all(['js/home.js','css/site.css','assets/wallpaper.svg'].map(path=>readFile(new URL('../public/'+path,import.meta.url),'utf8')));
const step=(state,target,duration,dt=16)=>{
 for(let elapsed=0;elapsed<duration;elapsed+=dt)state=advancePalmClock(state,target,Math.min(dt,duration-elapsed));
 return state;
};
test('palm clock accelerates gradually as depth increases, never jumps phase on scroll',()=>{
 let state={depth:.53,phase:19.4,active:true};
 let next=advancePalmClock(state,.98,16);
 assert.ok(next.depth>state.depth&&next.depth<.56);
 assert.ok(next.phase-state.phase<.02);
 assert.ok(next.cycleMs<palmCycleMs(state.depth)&&next.cycleMs>800);
 let old=next;
 for(let i=0;i<120;i++){
  next=advancePalmClock(old,.98,16);
  assert.ok(next.phase>=old.phase&&next.phase-old.phase<=16/800+.00001);
  assert.ok(next.cycleMs<=palmCycleMs(old.depth)+.00001);
  old=next;
 }
 assert.ok(next.cycleMs<850);
});
test('once at rest at a given depth, beating is regular and independent of scroll input',()=>{
 const p=.78,initial={depth:p,phase:2.1,active:true};
 const repeat=step(initial,p,3200,16);
 const browser60=step(initial,p,3200,1000/60);
 assert.ok(Math.abs(repeat.phase-initial.phase-3200/palmCycleMs(p))<1e-9);
 assert.ok(Math.abs(repeat.phase-browser60.phase)<1e-8);
 const sameDepthAfterScroll=step({depth:.43,phase:0,active:true},p,7000);
 assert.equal(sameDepthAfterScroll.depth,p);
 assert.ok(Math.abs(sameDepthAfterScroll.cycleMs-palmCycleMs(p))<1e-9);
});
test('both paused animation tracks sample one phase and sound uses the same contact markers',()=>{
 assert.match(js,/const t=\(palmClock\.phase%1\)\*PALM_TRACK_MS;/);
 assert.match(js,/for\(const animation of trackAnimations\)animation\.currentTime=t/);
 assert.match(js,/crossedPalmImpact\(previous\.phase,palmClock\.phase\)\)bang/);
 assert.equal(PALM_TRACK_MS,1700);assert.equal(palmCycleMs(1),800);
 assert.equal(crossedPalmImpact(.21,.23),true);assert.equal(crossedPalmImpact(.71,.73),true);
});
test('wallpaper retains antique gold and the navbar is transparent',()=>{
 assert.match(css,/--wall-yellow:#e8c24e/);
 assert.match(css,/\.home \.site-header\{position:sticky;background:transparent;[^}]*border:0;backdrop-filter:none/);
 assert.match(css,/\.wall\{background:var\(--wall-yellow\)/);
 assert.match(paper,/offset="0" stop-color="#e8c24e"/);
 assert.match(paper,/id="repeat" opacity="\.34"/);
});
test('sound defaults on, retries blocked autoplay on interaction and toggles off or on in one click',async()=>{
 const code=js.slice(js.indexOf('function syncAudioState(){'),js.indexOf('function bang(level)'));
 let handler,attempts=0;const listeners=[];
 const context={state:'suspended',resume(){attempts++;if(attempts===1)return Promise.reject(new Error('autoplay'));this.state='running';return Promise.resolve();}};
 const soundToggle={textContent:'',setAttribute(){},addEventListener(name,fn){if(name==='click')handler=fn;}};
 const ctx=vm.createContext({audioContext:context,audioReady:true,hasAudioConsent:false,audioActive:false,soundMuted:false,palmClock:{depth:.7},soundToggle,updateBangLevel(){},requestPalmFrame(){},stopBangLoop(){},localStorage:{setItem(){}},addEventListener(type,fn,opts){listeners.push({type,fn,opts});}});
 vm.runInContext(code,ctx);
 assert.equal(soundToggle.textContent,'Sound on');
 vm.runInContext('armAudio()',ctx);await new Promise(setImmediate);
 assert.equal(ctx.hasAudioConsent,false);assert.equal(soundToggle.textContent,'Sound on');
 const click=listeners.find(x=>x.type==='click');
 assert.ok(click&&!click.opts.once);
 click.fn({isTrusted:true,target:{closest:()=>null}});await new Promise(setImmediate);
 assert.equal(ctx.hasAudioConsent,true);assert.equal(soundToggle.textContent,'Sound on');
 assert.equal(attempts,2);
 handler();assert.equal(soundToggle.textContent,'Sound off');
 handler();await new Promise(setImmediate);assert.equal(soundToggle.textContent,'Sound on');
});

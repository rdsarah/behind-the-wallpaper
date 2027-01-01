import { fractureGeometry } from './fracture.js';
import { PALM_TRACK_MS, advancePalmClock, crossedPalmImpact } from './palm-clock.js';
const body = document.body;
const root = document.documentElement;
const media = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = document.querySelector('#motion-toggle');
let manual = false;
try { manual = localStorage.getItem('btw-motion') === 'off'; } catch {}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const reduced = () => manual || media.matches;

let queued = false;
let lastProgress = 0;
const palmTracks=[...document.querySelectorAll('.hand')];
let palmClock={depth:0,phase:0,active:false,cycleMs:PALM_TRACK_MS};
let palmFrame=0,palmStamp=null,lastStyledDepth=-1;
let trackAnimations=[];

function applyPalmDepth(p){
  if(p===lastStyledDepth)return;
  lastStyledDepth=p;
  const presence=.98*smooth(.12,.42,p);
  const ghost=smooth(.08,.30,p);
  const impact=smooth(.26,.62,p);
  const blur=25-18*smooth(.14,.74,p);
  const press=smooth(.24,.74,p);
  const slam=smooth(.42,.98,p);
  const lift=92-108*smooth(.12,.88,p);
  body.style.setProperty('--presence',presence.toFixed(3));
  body.style.setProperty('--ghost',ghost.toFixed(3));
  body.style.setProperty('--impact',impact.toFixed(3));
  body.style.setProperty('--blur',`${blur.toFixed(1)}px`);
  body.style.setProperty('--press',press.toFixed(3));
  body.style.setProperty('--slam',slam.toFixed(3));
  body.style.setProperty('--lift',`${lift.toFixed(1)}px`);
}
function update() {
  queued=false;
  const p=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  lastProgress=p;
  // Preserve the approved darkness and creeping edge-shadow curves.
  const dark=smooth(.08,.98,p),edgeCreep=smooth(.035,.90,p);
  root.style.setProperty('--progress',p);
  body.style.setProperty('--dark',dark.toFixed(3));
  body.style.setProperty('--edge-creep',edgeCreep.toFixed(3));
  body.style.setProperty('--edge-width',`${(edgeCreep*48).toFixed(2)}vw`);
  body.classList.toggle('nav-on-dark', edgeCreep>.40);
  requestPalmFrame();
}
function requestPalmFrame(){
  if(!palmFrame&&!document.hidden){
    palmStamp=null;
    palmFrame=requestAnimationFrame(palmTick);
  }
}
function palmTick(now){
  palmFrame=0;
  const dt=palmStamp===null?16.67:now-palmStamp;
  palmStamp=now;
  const previous=palmClock;
  palmClock=advancePalmClock(previous,lastProgress,dt,!reduced());
  applyPalmDepth(palmClock.depth);
  if(palmClock.active!==previous.active){
    body.classList.toggle('pounding',palmClock.active);
    trackAnimations=[];
  }
  if(palmClock.active){
    if(trackAnimations.length!==palmTracks.length){
      trackAnimations=palmTracks.map(el=>el.getAnimations().find(a=>a.animationName?.startsWith('intense-pound'))).filter(Boolean);
    }
    // Each paused CSS track is sampled at the exact same autonomous phase.
    // Scroll never alters the animation duration or advances it directly.
    const t=(palmClock.phase%1)*PALM_TRACK_MS;
    for(const animation of trackAnimations)animation.currentTime=t;
    updateBangLevel(palmClock.depth);
    if(previous.active&&crossedPalmImpact(previous.phase,palmClock.phase))bang(currentBangLevel);
  }else updateBangLevel(palmClock.depth);
  if(!document.hidden&&(palmClock.active||palmClock.depth!==lastProgress)){
    palmFrame=requestAnimationFrame(palmTick);
  }else palmStamp=null;
}

function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(update);
  }
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);

function applyMotion() {
  body.classList.toggle('motion-off', reduced());
  toggle?.setAttribute('aria-pressed', String(reduced()));
  if (toggle) toggle.textContent = reduced() ? 'Motion off' : 'Motion on';
  updateBangLevel(palmClock.depth);
  trackAnimations=[];
  schedule();
}

toggle?.addEventListener('click', () => {
  manual = !manual;
  try { localStorage.setItem('btw-motion', manual ? 'off' : 'on'); } catch {}
  applyMotion();
});
media.addEventListener('change', applyMotion);

/* ---------------------- Journal interactions ---------------------- */
const journal = document.querySelector('#journal');
const title = journal.querySelector('#journal-title');
const text = journal.querySelector('.journal-text');
const quote = journal.querySelector('.journal-quote');
const layer = journal.querySelector('.fall-layer');
let active = null;
let lastTrigger = null;
let animations = [];
let dropStage = 0;

function clearFall() {
  for (const a of animations) a.cancel();
  animations = [];
  layer.replaceChildren();
}

function renderWords(source) {
  text.replaceChildren();
  dropStage = 0;

  for (const p of source.querySelectorAll('p')) {
    const visual = document.createElement('p');
    const original = p.textContent;
    visual.setAttribute('aria-label', original.trim());
    const aria = document.createElement('span');
    aria.setAttribute('aria-hidden', 'true');

    for (const token of original.split(/(\s+)/)) {
      if (!token) continue;
      if (!token.trim()) {
        aria.append(token);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'word';
      for (const ch of token) {
        const letter = document.createElement('span');
        letter.className = 'letter';
        letter.textContent = ch;
        letter.dataset.fallen = 'false';
        word.append(letter);
      }
      aria.append(word);
    }

    visual.append(aria);
    text.append(visual);
  }
}

for (const button of document.querySelectorAll('[data-journal]')) {
  button.addEventListener('click', () => {
    lastTrigger = button;
    active = document.getElementById(button.dataset.journal);
    clearFall();
    title.textContent = active.querySelector('h3').textContent;
    renderWords(active.querySelector('.entry-copy'));
    quote.replaceChildren();
    const source = active.querySelector('blockquote');
    if (source) quote.append(source.cloneNode(true));
    journal.showModal();
    journal.querySelector('.journal-close').focus();
  });
}

function animateLetterDrop(el, index, total) {
  const rect = el.getBoundingClientRect();
  const ghost = document.createElement('span');
  ghost.className = 'fall-letter';
  ghost.textContent = el.textContent;
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  layer.append(ghost);

  const drift = (Math.random() - .5) * 160;
  const spin = (Math.random() - .5) * 240;
  const drop = innerHeight - rect.top + 80 + Math.random() * 160;
  const delay = index * 12 + Math.random() * 220 + (total > 40 ? Math.random() * 60 : 0);
  const anim = ghost.animate([
    { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
    { transform: `translate(${drift * .2}px, ${10 + Math.random() * 18}px) rotate(${spin * .25}deg)`, opacity: 1, offset: .26 },
    { transform: `translate(${drift}px, ${drop}px) rotate(${spin}deg)`, opacity: 0 }
  ], {
    duration: 1200 + Math.random() * 1250,
    delay,
    easing: 'cubic-bezier(.22,.08,.36,1)',
    fill: 'both'
  });

  el.style.visibility = 'hidden';
  el.dataset.fallen = 'true';
  animations.push(anim);
  anim.onfinish = () => ghost.remove();
}

function scatter() {
  if (!journal.open || reduced()) return;
  const remaining = [...text.querySelectorAll('.letter')].filter(el => el.dataset.fallen !== 'true');
  if (!remaining.length) return;

  dropStage += 1;
  const shuffled = remaining
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);

  let count;
  if (dropStage === 1) count = Math.max(1, Math.round(shuffled.length * .34));
  else if (dropStage === 2) count = Math.max(1, Math.round(shuffled.length * .45));
  else count = shuffled.length;

  const chosen = shuffled.slice(0, count);
  chosen.forEach((el, index) => animateLetterDrop(el, index, chosen.length));
}

text.addEventListener('click', scatter);
quote.addEventListener('click', scatter);
journal.querySelector('.journal-close').addEventListener('click', () => journal.close());
journal.addEventListener('click', e => {
  if (e.target === journal) {
    const r = journal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      journal.close();
    }
  }
});
journal.addEventListener('close', () => {
  clearFall();
  lastTrigger?.focus();
});

/* ---------------------- Glass shatter ---------------------- */
const support = document.querySelector('#shatter-link');
let leaving = false;
let transitionTimer;
let releaseTimer;
let previewReadyTimer;
const svgNS='http://www.w3.org/2000/svg';
const svgEl=(name,attributes={})=>{
  const el=document.createElementNS(svgNS,name);
  for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
  return el;
};

function createFracture(overlay) {
  const w=innerWidth,h=innerHeight;
  const {center,facets,crackLines,crossLines}=fractureGeometry(w,h);
  const svg=svgEl('svg',{viewBox:`0 0 ${w} ${h}`,'preserveAspectRatio':'none',class:'fracture-field'});
  const tileW=w<=650?170:220,tileH=w<=650?226:292;
  const defs=svgEl('defs');
  const pattern=svgEl('pattern',{id:'fractured-paper',width:tileW,height:tileH,patternUnits:'userSpaceOnUse'});
  pattern.append(svgEl('rect',{width:tileW,height:tileH,fill:'#e8c24e'}),svgEl('image',{href:'assets/wallpaper.svg',width:tileW,height:tileH,opacity:'.93'}));
  defs.append(pattern);
  const shade=svgEl('radialGradient',{id:'fractured-shade',cx:'51%',cy:'47%',r:'66%'});
  shade.append(svgEl('stop',{offset:'0%', 'stop-color':'#201608','stop-opacity':'.02'}),svgEl('stop',{offset:'52%', 'stop-color':'#201608','stop-opacity':'.22'}),svgEl('stop',{offset:'100%', 'stop-color':'#0d0804','stop-opacity':'.86'}));
  defs.append(shade);
  const sheen=svgEl('linearGradient',{id:'fractured-sheen',x1:'0%',y1:'0%',x2:'100%',y2:'100%'});
  sheen.append(svgEl('stop',{offset:'0%', 'stop-color':'#fff8da','stop-opacity':'.22'}),svgEl('stop',{offset:'36%', 'stop-color':'#fff8da','stop-opacity':'.02'}),svgEl('stop',{offset:'80%', 'stop-color':'#120d08','stop-opacity':'.12'}),svgEl('stop',{offset:'100%', 'stop-color':'#fff8da','stop-opacity':'.3'}));
  defs.append(sheen);svg.append(defs);

  const pieces=svgEl('g',{class:'fracture-pieces'});
  const outline=svgEl('g',{class:'fracture-lines'});
  const diagonal=Math.hypot(w,h);
  facets.forEach((points,i)=>{
    const coords=points.map(p=>p.join(',')).join(' ');
    const x=points.reduce((sum,p)=>sum+p[0],0)/points.length,y=points.reduce((sum,p)=>sum+p[1],0)/points.length;
    const radial=Math.hypot(x-center[0],y-center[1])/diagonal;
    const g=svgEl('g',{class:'glass-facet'});
    g.append(svgEl('polygon',{points:coords,fill:'url(#fractured-paper)'}),svgEl('polygon',{points:coords,fill:'url(#fractured-shade)'}),svgEl('polygon',{points:coords,fill:'url(#fractured-sheen)',stroke:'#fff6d7','stroke-opacity':'.48','stroke-width':'.8'}));
    g.style.setProperty('--dx',`${(x-center[0])*(.36+radial*.9)+Math.sin(i*2.4)*22}px`);
    g.style.setProperty('--dy',`${h*(.4+radial*.58)+Math.max(0,y-center[1])*.6}px`);
    g.style.setProperty('--spin',`${(x-center[0])/w*95+Math.sin(i*1.9)*24}deg`);
    g.style.setProperty('--tilt',`${Math.sin(i*2.2)*48}deg`);
    g.style.setProperty('--delay',`${Math.round(radial*155+(i%4)*13)}ms`);
    g.style.setProperty('--duration',`${Math.round(980+radial*240+(i%5)*38)}ms`);
    pieces.append(g);
  });
  [...crackLines,...crossLines].forEach((points,i)=>{
    const path=svgEl('path',{d:points.map((p,k)=>`${k?'L':'M'}${p[0]},${p[1]}`).join(' '),class:`glass-crack ${i<crackLines.length?'primary':'secondary'}`,pathLength:'1'});
    path.style.setProperty('--crack-delay',`${i<crackLines.length?i*9:115+(i-crackLines.length)*32}ms`);
    outline.append(path);
  });
  svg.append(pieces,outline);
  overlay.append(svg);
}
function resetTransition(){
  clearTimeout(transitionTimer);clearTimeout(releaseTimer);clearTimeout(previewReadyTimer);
  document.querySelector('.shatter')?.remove();
  body.classList.remove('shatter-active');
  leaving=false;
}
support?.addEventListener('click', e=>{
  if(reduced()||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();if(leaving)return;leaving=true;
  stopBangLoop(true);
  const dest=support.href;
  const overlay=document.createElement('div');overlay.className='shatter cinematic-shatter';
  overlay.setAttribute('aria-hidden','true');overlay.inert=true;
  const preview=document.createElement('div');preview.className='shatter-preview';
  const frame=document.createElement('iframe');frame.title='Helpline transition preview';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
  frame.src=dest;preview.append(frame);overlay.append(preview);
  createFracture(overlay);
  body.append(overlay);body.classList.add('shatter-active');
  let released=false;
  const release=()=>{
    if(released||!leaving)return;released=true;
    overlay.classList.add('releasing');
    transitionTimer=setTimeout(()=>location.assign(dest),1650);
  };
  // First the glass cracks over the current page, then the actual support page
  // fades in behind the moving fragments. A fallback keeps navigation reliable.
  let loaded=false,cracked=false;
  frame.addEventListener('load',()=>{loaded=true;if(cracked)release();},{once:true});
  releaseTimer=setTimeout(()=>{cracked=true;if(loaded)release();},420);
  previewReadyTimer=setTimeout(release,850);
});
addEventListener('pageshow',()=>{resetTransition();schedule();});

/* ---------------------- Synchronized, heavier sound design ---------------------- */
const soundToggle=document.querySelector('#sound-toggle');
let soundMuted=false;
// Every fresh visit starts with the sound preference on.
let audioReady=false,audioContext,masterGain,droneGain,impactBus,noiseBuffer;
let currentBangLevel=0,hasAudioConsent=false,lastAudioLevel=-1;
let audioActive=false;

function setupAudio(){
  if(audioReady)return;
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  audioContext=new Ctx();
  const ac=audioContext;
  masterGain=ac.createGain();masterGain.gain.value=0;
  // Soft limiting keeps the much heavier impacts from clipping.
  const limiter=ac.createDynamicsCompressor();
  limiter.threshold.value=-13;limiter.knee.value=8;limiter.ratio.value=12;
  limiter.attack.value=.002;limiter.release.value=.15;
  const output=ac.createGain();output.gain.value=.85;
  masterGain.connect(limiter).connect(output).connect(ac.destination);
  impactBus=ac.createGain();impactBus.connect(masterGain);

  // A short, dark resonating space, like a wall transmitting a blow.
  const impulse=ac.createBuffer(2,Math.floor(ac.sampleRate*1.35),ac.sampleRate);
  for(let channel=0;channel<2;channel++){
    const data=impulse.getChannelData(channel);
    let low=0;
    for(let i=0;i<data.length;i++){
      low=.78*low+.22*(Math.random()*2-1);
      data[i]=low*Math.pow(1-i/data.length,3.6)*.45;
    }
  }
  const reverb=ac.createConvolver();reverb.buffer=impulse;
  const wet=ac.createGain();wet.gain.value=.25;
  impactBus.connect(reverb).connect(wet).connect(masterGain);

  noiseBuffer=ac.createBuffer(1,Math.floor(ac.sampleRate*.55),ac.sampleRate);
  const noiseData=noiseBuffer.getChannelData(0);
  for(let i=0;i<noiseData.length;i++)noiseData[i]=Math.random()*2-1;

  // Non-musical, slowly modulating low pressure and filtered air.
  droneGain=ac.createGain();droneGain.gain.value=0;droneGain.connect(masterGain);
  for(const [frequency,type,cutoff,volume] of [[38,'sawtooth',145,.54],[41.7,'triangle',180,.48],[76.4,'sine',210,.22]]){
    const osc=ac.createOscillator();osc.type=type;osc.frequency.value=frequency;
    const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff;
    const gain=ac.createGain();gain.gain.value=volume;
    const lfo=ac.createOscillator();lfo.frequency.value=.10+frequency/900;
    const modulation=ac.createGain();modulation.gain.value=frequency<50?1.6:3.1;
    lfo.connect(modulation).connect(osc.frequency);lfo.start();
    osc.connect(filter).connect(gain).connect(droneGain);osc.start();
  }
  const breath=ac.createBufferSource();breath.buffer=noiseBuffer;breath.loop=true;
  const air=ac.createBiquadFilter();air.type='bandpass';air.frequency.value=285;air.Q.value=2.1;
  const airGain=ac.createGain();airGain.gain.value=.11;
  const sweep=ac.createOscillator();sweep.frequency.value=.16;
  const depth=ac.createGain();depth.gain.value=85;sweep.connect(depth).connect(air.frequency);
  breath.connect(air).connect(airGain).connect(droneGain);breath.start();sweep.start();
  audioReady=true;
  // The browser may leave a newly created context suspended. Keep checking
  // the playback state and retry automatically after interaction.
  ac.addEventListener('statechange',syncAudioState);
}

function syncAudioState(){
  hasAudioConsent=audioContext?.state==='running';
  updateSoundToggle();
  if(hasAudioConsent&&!soundMuted){updateBangLevel(palmClock.depth);requestPalmFrame();}
  else if(audioActive)stopBangLoop(true);
}
function armAudio(){
  if(soundMuted)return;
  try{
    if(!audioReady)setupAudio();
    if(!audioReady)return;
    if(audioContext.state==='running'){syncAudioState();return;}
    // Resume synchronously within a trusted user activation, and do not mark
    // sound ready prematurely if autoplay policy leaves the promise pending.
    const attempt=audioContext.resume();
    syncAudioState();
    Promise.resolve(attempt).then(syncAudioState).catch(()=>syncAudioState());
  }catch{updateSoundToggle();}
}
function unlockFromGesture(event){
  if(event.isTrusted===false||event.target?.closest?.('#sound-toggle'))return;
  if(!hasAudioConsent||audioContext?.state!=='running')armAudio();
}
// A mouse click, completed touch, or keyboard activation all qualify. Retry
// rather than consuming a one-shot listener on the first blocked attempt.
for(const type of ['click','pointerdown','pointerup','touchend','keydown'])addEventListener(type,unlockFromGesture,{passive:true,capture:true});
function updateSoundToggle(){
  if(!soundToggle)return;
  // The label reflects the user's preference, not browser autoplay permission.
  soundToggle.textContent=soundMuted?'Sound off':'Sound on';
  soundToggle.setAttribute('aria-pressed',String(!soundMuted));
}
soundToggle?.addEventListener('click',()=>{
  soundMuted=!soundMuted;
  if(soundMuted)stopBangLoop(true);else armAudio();
  updateSoundToggle();
});
updateSoundToggle();

function bang(level){
  if(!audioReady||audioContext?.state!=='running'||!audioActive||level<=0||soundMuted||leaving)return;
  const ac=audioContext,now=ac.currentTime;
  function transient({type,f0,f1,peak,decay,rise=.008,filterHz=null}){
    const osc=ac.createOscillator(),gain=ac.createGain();
    osc.type=type;osc.frequency.setValueAtTime(f0,now);osc.frequency.exponentialRampToValueAtTime(f1,now+decay*.65);
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(peak,now+rise);gain.gain.exponentialRampToValueAtTime(.0001,now+decay);
    if(filterHz){const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=filterHz;osc.connect(filter).connect(gain);}else osc.connect(gain);
    gain.connect(impactBus);osc.start(now);osc.stop(now+decay+.03);
  }
  // One combined double-palm blow, with sub bass, wooden body and sharp surface slap.
  transient({type:'sine',f0:67+level*15,f1:34,peak:.18+.46*level,decay:.46});
  transient({type:'triangle',f0:151+level*55,f1:73,peak:.09+.28*level,decay:.31,filterHz:620});
  transient({type:'sine',f0:106,f1:53,peak:.06+.18*level,decay:.38});
  const noise=ac.createBufferSource();noise.buffer=noiseBuffer;
  const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=630+level*1050;
  const gain=ac.createGain();gain.gain.setValueAtTime(.0001,now);
  gain.gain.linearRampToValueAtTime(.08+.29*level,now+.005);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.27);
  noise.connect(filter).connect(gain).connect(impactBus);
  noise.start(now);noise.stop(now+.30);
}

// The palm clock calls bang at its own impact markers. No separate audio timer.
function stopBangLoop(fade=false){
  audioActive=false;lastAudioLevel=-1;
  if(audioReady){
    const now=audioContext.currentTime;
    masterGain.gain.cancelScheduledValues(now);droneGain.gain.cancelScheduledValues(now);
    if(fade){masterGain.gain.setTargetAtTime(0,now,.13);droneGain.gain.setTargetAtTime(0,now,.18);}
    else{masterGain.gain.value=0;droneGain.gain.value=0;}
  }
}
function updateBangLevel(progress){
  currentBangLevel=smooth(.42,.98,progress);
  if(soundMuted||document.hidden||leaving||!hasAudioConsent||!audioReady||audioContext.state!=='running'){
    if(audioActive)stopBangLoop(true);
    return;
  }
  if(audioActive&&Math.abs(lastAudioLevel-currentBangLevel)<.003)return;
  const now=audioContext.currentTime;
  masterGain.gain.cancelScheduledValues(now);droneGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(.24+.71*Math.pow(currentBangLevel,.8),now,.14);
  droneGain.gain.setTargetAtTime(.12+.035*currentBangLevel,now,.20);
  lastAudioLevel=currentBangLevel;audioActive=true;
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(palmFrame)cancelAnimationFrame(palmFrame);palmFrame=0;palmStamp=null;
    stopBangLoop(true);
  }else{syncAudioState();requestPalmFrame();}
});
addEventListener('pagehide',()=>stopBangLoop(false));

// Initialize after all audio and transition state is ready.
applyMotion();
armAudio();

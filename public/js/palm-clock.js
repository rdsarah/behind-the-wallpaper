// A free-running shared clock: scroll position sets only a gently eased target
// tempo. The phase is integrated over elapsed time, never recalculated from
// scroll movement or by changing the CSS animation duration.
export const PALM_TRACK_MS=1700;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function smoothDepth(a,b,x){
  const t=clamp((x-a)/(b-a));return t*t*(3-2*t);
}
export function palmCycleMs(depth){
  return PALM_TRACK_MS-900*smoothDepth(.42,.98,depth);
}
export function advancePalmClock(state,target,elapsedMs,enabled=true){
  const dt=clamp(elapsedMs,0,100);
  target=clamp(target);
  // Exponential easing is frame-rate independent. Use a slightly slower response
  // than the scroll itself, so the hands do not jump with the wheel.
  let depth=target+(state.depth-target)*Math.exp(-dt/550);
  if(Math.abs(depth-target)<.00015)depth=target;
  const active=enabled&&depth>.42;
  const oldPeriod=palmCycleMs(state.depth),newPeriod=palmCycleMs(depth);
  const phase=state.phase+(active?dt*(1/oldPeriod+1/newPeriod)/2:0);
  return {depth,phase,active,cycleMs:newPeriod};
}
export function crossedPalmImpact(previous,current){
  if(previous===null||current<previous||current-previous>.65)return false;
  const cycle=Math.floor(previous);
  return [.22,.72,1.22,1.72].some(offset=>previous<cycle+offset&&current>=cycle+offset);
}

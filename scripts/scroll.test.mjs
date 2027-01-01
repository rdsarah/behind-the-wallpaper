import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const js=await readFile(new URL('../public/js/home.js',import.meta.url),'utf8');
const css=await readFile(new URL('../public/css/site.css',import.meta.url),'utf8');
test('scroll progression starts with no shadows, then creeps in',()=>{
  const props=new Map();
  const body={style:{setProperty:(k,v)=>props.set(k,v)},classList:{toggle:(k,v)=>props.set(k,v)}};
  const ctx=vm.createContext({document:{documentElement:{scrollHeight:2000}},body,root:body,innerHeight:1000,scrollY:0,queued:false,lastProgress:0,reduced:()=>false,requestPalmFrame:()=>{}});
  vm.runInContext(js.slice(js.indexOf('const clamp'),js.indexOf('const reduced'))+js.slice(js.indexOf('function update()'),js.indexOf('function requestPalmFrame()')),ctx);
  const at=p=>{ctx.scrollY=p*1000;vm.runInContext('update()',ctx);return {dark:+props.get('--dark'),edge:+props.get('--edge-creep'),width:parseFloat(props.get('--edge-width'))}};
  assert.deepEqual(at(0),{dark:0,edge:0,width:0});
  const middle=at(.5), end=at(1);
  assert.ok(middle.edge>0 && end.edge>middle.edge);
  assert.ok(middle.width>0 && end.width>middle.width);
  assert.ok(middle.dark>0 && end.dark>middle.dark);
});
test('the swapped palm orientation is retained in both movement tracks',()=>{
 const current=css.slice(css.indexOf('/* --- Revision 2:'));
 assert.match(current,/\.hand\.left\{[^}]*scaleX\(-1\)/);
 assert.doesNotMatch(current,/\.hand\.right\{right:3%[^}]*scaleX\(-1\)/);
 const left=current.slice(current.indexOf('@keyframes intense-pound{'),current.indexOf('.home.pounding .hand.right{animation-name'));
 const right=current.slice(current.indexOf('@keyframes intense-pound-right{'),current.indexOf('\n\n.fragment'));
 for(const key of left.matchAll(/transform:([^}]+)/g))assert.match(key[1],/scaleX\(-1\)/);
 assert.doesNotMatch(right,/scaleX\(-1\)/);
 assert.match(current,/\.edge-shadow\{[^}]*width:var\(--edge-width\);opacity:var\(--edge-creep\)/);
});

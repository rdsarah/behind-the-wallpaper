import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {crossedPalmImpact} from '../public/js/palm-clock.js';
import {fractureGeometry} from '../public/js/fracture.js';
const read=path=>readFile(new URL('../public/'+path,import.meta.url),'utf8');
const [html,css,js,paper]=await Promise.all([read('index.html'),read('css/site.css'),read('js/home.js'),read('assets/wallpaper.svg')]);
test('hands share the original beat cycle with zero relative delay',()=>{
 const rules=css.slice(css.indexOf('/* --- Revision 2:'));
 assert.match(rules,/\.home\.pounding \.hand\{animation:intense-pound 1\.7s[^}]*paused/);
 assert.match(rules,/\.home\.pounding \.hand\.right\{animation-delay:0s\}/);
 for(const k of ['22%','72%'])assert.equal((rules.match(new RegExp(k.replace('%','%')+'\\{transform:translateY','g'))||[]).length,2);
});
test('the visible accessible reading section is removed but all five journal sources remain',()=>{
 assert.doesNotMatch(html,/Accessible reading edition|id="reading"|href="#reading"/);
 assert.match(html,/<div id="journal-source" hidden>/);
 for(let i=1;i<=5;i++)assert.match(html,new RegExp('id="entry-'+i+'"'));
 assert.match(html,/id="sound-toggle"/);
});
test('subtle yellow repeat is local and has matching boundary gradient colours',()=>{
 assert.match(paper,/#e8c24e/);
 assert.match(paper,/id="repeat" opacity="\.34"/);
 assert.match(paper,/offset="0" stop-color="#e8c24e"/);
 assert.match(paper,/offset="1" stop-color="#e8c24e"/);
});
test('impact sound fires once at each synchronized palm contact',()=>{
 const cross=crossedPalmImpact;
 assert.equal(cross(.20,.23),true);assert.equal(cross(.23,.24),false);
 assert.equal(cross(.70,.74),true);assert.equal(cross(.74,.85),false);
 assert.equal(cross(.99,1.03),false);assert.equal(cross(1.2,1.23),true);
 assert.equal(cross(null,.23),false);assert.equal(cross(.5,1.4),false);
});
test('fracture facets cover the full desktop and mobile viewport without holes',()=>{
 const area=poly=>Math.abs(poly.reduce((s,[x,y],i)=>{const [nx,ny]=poly[(i+1)%poly.length];return s+x*ny-y*nx;},0))/2;
 for(const [w,h] of [[1440,900],[390,844],[768,1024]]){
   const {facets,crackLines,crossLines}=fractureGeometry(w,h);
   assert.ok(facets.length>65);assert.equal(crackLines.length,16);assert.equal(crossLines.length,3);
   assert.ok(facets.every(p=>area(p)>0&&p.every(([x,y])=>x>=0&&x<=w&&y>=0&&y<=h)));
   assert.ok(Math.abs(facets.reduce((sum,p)=>sum+area(p),0)-w*h)<.01);
 }
});

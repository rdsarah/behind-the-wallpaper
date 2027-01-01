import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../public/'+p,import.meta.url),'utf8');
const [home,helpline,credits,css]=await Promise.all(['index.html','helpline.html','resources.html','css/site.css'].map(read));
test('shared navigation preserves identical link labels and reserved control spacing',()=>{
 const getHeader=s=>s.match(/<header class="site-header">.*?<\/header>/s)[0];
 const labels=s=>[...getHeader(s).matchAll(/<a\b[^>]*>(.*?)<\/a>/g)].map(m=>m[1]);
 for(const page of [helpline,credits]){
  assert.deepEqual(labels(page),labels(home));
  assert.equal((getHeader(page).match(/class="motion-toggle nav-reserved" aria-hidden="true"/g)||[]).length,2);
  assert.doesNotMatch(getHeader(page),/<button\b/);
 }
 assert.match(css,/body.support \.site-header,body.credits \.site-header\{\s*font-family:var\(--nav-font\)/);
 assert.match(css,/background:transparent;border:0;box-shadow:none;backdrop-filter:none/);
 assert.match(css,/\.nav-reserved\{visibility:hidden;pointer-events:none/);
});
test('helpline uses a continuous body-level gradient without section fills or rules',()=>{
 assert.match(css,/body\.support\{\s*background:#f7e4a3 linear-gradient\(130deg,#e8c24e 0%,#f7e4a3 48%,#dce8d8 100%\) fixed;/);
 assert.match(css,/body\.support main,body\.support main>section\{background:transparent;border:0;box-shadow:none\}/);
 assert.doesNotMatch(helpline,/<section[^>]*class="[^"]*\bdivider\b/);
 assert.equal((helpline.match(/class="story"/g)||[]).length,6);
 assert.equal((css.match(/\.support-grid article:nth-child\([1-6]\)\{--card:/g)||[]).length,12);
});

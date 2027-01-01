import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../public/'+p,import.meta.url),'utf8');
const [home,helpline,refs]=await Promise.all(['index.html','helpline.html','resources.html'].map(read));
const nav=s=>s.match(/<nav aria-label="Main navigation">(.*?)<\/nav>/s)[1];
const labels=s=>[...nav(s).matchAll(/<(?:a|button|span)\b[^>]*>(.*?)<\/(?:a|button|span)>/g)].map(m=>m[1]);
const expected=['Sound on','Motion on','Home','Helpline','References'];
test('navigation is ordered Sound, Motion, Home, Helpline, References on all pages',()=>{
 for(const html of [home,helpline,refs])assert.deepEqual(labels(html),expected);
 assert.match(nav(home),/^<button id="sound-toggle"/);
 for(const html of [helpline,refs])assert.match(nav(html),/^<span class="motion-toggle nav-reserved" aria-hidden="true"/);
});
const urls=s=>[...s.matchAll(/href="(https?:[^"]+)"/g)].map(m=>m[1]);
test('references contain each actual helpline web source exactly once and no unrelated external links',()=>{
 const actual=urls(helpline);
 const cited=urls(refs);
 assert.equal(new Set(actual).size,17);
 assert.equal(cited.length,17);
 assert.deepEqual([...new Set(actual)].sort(),cited.sort());
 assert.doesNotMatch(refs,/gutenberg\.org|anthology\.lib\.virginia\.edu/);
});
test('the primary literature reference points to the original bundled PDF and actual journal pages',async()=>{
 assert.match(refs,/href="assets\/The-Yellow-Wall-Paper\.pdf"/);
 assert.match(refs,/PDF pages 2, 3, 4, 6 and 8/);
 const pdf=await readFile(new URL('../public/assets/The-Yellow-Wall-Paper.pdf',import.meta.url));
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
 const pages=[...new Set([...home.matchAll(/supplied PDF, page (\d+)/g)].map(m=>Number(m[1])))].sort((a,b)=>a-b);
 assert.deepEqual(pages,[2,3,4,6,8]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('crisis centre card shows the verified guidance number using the shared call-number style',async()=>{
 const html=await readFile(new URL('../public/helpline.html',import.meta.url),'utf8');
 const card=[...html.matchAll(/<article>.*?<\/article>/gs)].map(m=>m[0]).find(s=>s.includes('<h3>One-Stop Crisis Centres</h3>'));
 assert.ok(card);
 assert.match(card,/<a class="phone" href="tel:109"[^>]*>109<\/a>/);
 assert.match(card,/National helpline for guidance and referrals/);
 assert.doesNotMatch(card,/tel:102/);
});

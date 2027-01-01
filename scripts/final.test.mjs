import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../public/helpline.html',import.meta.url),'utf8');
const references=await readFile(new URL('../public/resources.html',import.meta.url),'utf8');
test('each of the eight support cards has the audited clickable number',()=>{
 const expected=['999','109','1098','16699','01724415677','109','09678770102','01320000888'];
 const numbers=[...html.matchAll(/<a class="phone" href="tel:(\d+)"[^>]*>([^<]+)<\/a>/g)];
 assert.deepEqual(numbers.map(m=>m[1]),expected);
 for(const m of numbers) assert.equal(m[2].replace(/[^0-9]/g,''),m[1]);
 assert.doesNotMatch(html,/tel:(102|16430)"/);
});
test('official email links match the published addresses',()=>{
 assert.deepEqual([...html.matchAll(/href="mailto:([^"]+)"/g)].map(m=>m[1]),['helpdesk@blast.org.bd','cybersupport.women@police.gov.bd']);
});
test('obsolete service links removed and only referenced sources included',()=>{
 assert.doesNotMatch(html+references,/bssnews\.net\/news\/333144/);
 for(const url of ['https://la.khulna.gov.bd/','https://bangladesh.gov.bd/pages/static-pages/69a55ba386514399668e4e89','https://mowca.gov.bd/pages/static-pages/694032c435ce18e1c05620bb']){
  assert.ok(html.includes('href="'+url+'"'));
  assert.ok(references.includes('href="'+url+'"'));
 }
});

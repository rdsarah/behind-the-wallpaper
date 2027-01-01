import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../public/'+path,import.meta.url),'utf8');
const [home,support,credits,css,js]=await Promise.all(['index.html','helpline.html','resources.html','css/site.css','js/home.js'].map(read));
test('all three pages have transparent text-only navigation and no redundant footer',()=>{
 for(const html of [home,support,credits]){
  const header=html.match(/<header class="site-header">.*?<\/header>/s)[0];
  assert.doesNotMatch(header,/<img\b/);
  for(const link of ['index.html','helpline.html','resources.html'])assert.ok(header.includes(`href="${link}"`));
  assert.doesNotMatch(html,/<footer\b|Behind the Wallpaper · ENG115 literary project/);
 }
 assert.match(css,/\.site-header\{[^}]*background:transparent;border:0;backdrop-filter:none;box-shadow:none/);
 assert.match(css,/\.motion-toggle\{background:transparent;border:0/);
 assert.match(css,/\.home\.nav-on-dark \.site-header\{color:#fff2cf/);
 assert.match(js,/body\.classList\.toggle\('nav-on-dark', edgeCreep>\.40\)/);
});
test('sound has only on/off labels, defaults to on, attempts startup automatically',()=>{
 assert.match(home,/id="sound-toggle"[^>]*aria-pressed="true">Sound on<\/button>/);
 assert.doesNotMatch(home,/Enable sound/);
 assert.doesNotMatch(js,/'Enable sound'/);
 assert.match(js,/let soundMuted=false/);
 assert.match(js,/soundToggle\.textContent=soundMuted\?'Sound off':'Sound on'/);
 assert.match(js,/soundMuted=!soundMuted/);
 assert.match(js,/applyMotion\(\);\s*armAudio\(\);\s*$/);
});
test('final helpline transition is retained even without the footer links',()=>{
 assert.match(home,/id="shatter-link" href="helpline.html"/);
 assert.match(js,/support\?\.addEventListener\('click'/);
});

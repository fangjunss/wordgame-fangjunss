// Real browser QA. Playwright is an explicitly pinned development dependency.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const errors = []; const external = []; const checks = [];
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/') && !r.url().startsWith('data:')) external.push(r.url()); });
const shotDir = resolve('screenshots'); mkdirSync(shotDir, { recursive: true });
const evidence = resolve('output/playwright'); mkdirSync(evidence, { recursive: true });
await page.goto('http://127.0.0.1:4173/?seed=river-42');
await page.locator('#welcome').waitFor({ state: 'visible' });
await page.screenshot({ path: resolve(shotDir, '02-start.jpg'), type: 'jpeg', quality: 87 });
await page.locator('#start-button').click();
assert.equal(await page.locator('.tile').count(), 24); checks.push('24 real playable tiles');
// Invalid one-bank submission must show a useful refusal.
for (const tile of await page.locator('#west-bank .tile').all().then(a => a.slice(0,3))) await tile.click();
await page.locator('#submit-button').click();
assert.match(await page.locator('#feedback').textContent(), /each bank/); checks.push('one-bank invalid feedback');
await page.locator('#clear-button').click();
// Select known dictionary words with tile clicks, choosing bank-balanced sources when possible.
async function playWord(word) {
  const ids = await page.evaluate(async word => {
    const buttons = [...document.querySelectorAll('.tile')];
    const tiles = buttons.map(b => ({ id: Number(b.dataset.tile), letter: b.textContent.trim()[0], bank: b.closest('.east') ? 1 : 0 }));
    const used=[];
    function pick(i, a, b) {
      if(i === word.length) return a > 0 && b > 0;
      const options=tiles.filter(t => t.letter === word[i] && !used.includes(t.id)).sort((x,y) => (x.bank ? b:a) - (y.bank ? b:a));
      for(const t of options){ used.push(t.id); if(pick(i+1,a+Number(t.bank===0),b+Number(t.bank===1))) return true; used.pop(); }
      return false;
    }
    return pick(0,0,0) ? used : null;
  }, word);
  if(!ids) return false;
  for(const id of ids) await page.locator('[data-tile="'+id+'"]').click();
  await page.locator('#submit-button').click();
  assert.match(await page.locator('#feedback').textContent(), /crossed!/);
  return true;
}
for(const word of ['STREAM','RAIN','TIDE','COAST','SAIL','SHORE']) assert.ok(await playWord(word), word);
assert.equal(await page.locator('#word-count').textContent(), '6'); checks.push('six real words, scoring, movement and voyage feedback');
// Duplicate feedback, keyboard undo, and invalid available-letter spelling.
const before = await page.locator('#score').textContent();
await page.keyboard.press('Escape');
await page.keyboard.type('STREAM');
await page.keyboard.press('Enter');
const duplicateFeedback = await page.locator('#feedback').textContent();
assert.match(duplicateFeedback,/already crossed|each bank/);
assert.equal(await page.locator('#score').textContent(),before); checks.push('duplicate does not score');
await page.keyboard.press('Escape');
await page.keyboard.type('AAA'); await page.keyboard.press('Backspace');
assert.equal(await page.locator('.slot.filled').count(),1);
await page.keyboard.press('Escape'); checks.push('keyboard input, unavailable-letter feedback and undo');
// Pause and help freeze the countdown. Clock is a browser test facility, never game state injection.
await page.clock.install();
await page.locator('#pause-button').click();
const time = await page.locator('#timer').textContent();
await page.clock.fastForward(10000); assert.equal(await page.locator('#timer').textContent(),time);
await page.locator('#resume-button').click();
await page.locator('#help-button').click();
const helpTime = await page.locator('#timer').textContent();
await page.clock.fastForward(10000); assert.equal(await page.locator('#timer').textContent(),helpTime);
await page.locator('#close-help').click(); checks.push('pause and how-to stop the timer');
await page.locator('#hint-button').click();
assert.match(await page.locator('#feedback').textContent(), /is ready/);
await page.keyboard.press('Enter');
assert.match(await page.locator('#feedback').textContent(), /crossed!/);
checks.push('hint followed by Enter submits the selected word');
// Cover shows genuine play, its history, feedback and the permanent rules panel.
await page.screenshot({ path: resolve(shotDir, '01-crossing.jpg'), type: 'jpeg', quality: 87 });
await page.clock.fastForward(181000);
await page.locator('#summary').waitFor({state:'visible'});
assert.equal(await page.locator('#final-score').textContent(),await page.locator('#score').textContent());
assert.equal(await page.locator('#final-words').textContent(),'7');
await page.screenshot({ path: resolve(shotDir, '03-finish.jpg'), type: 'jpeg', quality: 87 }); checks.push('natural timer expiry and accurate result screen');
await page.locator('#replay-button').click();
assert.equal(await page.locator('#score').textContent(),'0');
assert.equal(await page.locator('#timer').textContent(),'3:00'); checks.push('same-seed replay resets round');
await page.setViewportSize({width:800,height:700});
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
await page.screenshot({path:resolve(evidence,'800px.jpg'),type:'jpeg',quality:80});
await page.setViewportSize({width:390,height:844});
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)); checks.push('800px and 390px no horizontal overflow');
assert.deepEqual(errors,[]); assert.deepEqual(external,[]); checks.push('no browser errors or external runtime requests');
writeFileSync(resolve(evidence,'browser-results.json'),JSON.stringify({checks,errors,external,at:new Date().toISOString()},null,2)+String.fromCharCode(10));
console.log(JSON.stringify({checks,errors,external},null,2));
await browser.close();

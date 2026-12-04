import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../game/words.js';
import { createRound, selectedWord, selectionBanks, chooseTile, typeLetter, submitWord, buyHint, reflow, elapse, findCrossing, LETTERS } from '../game/rules.js';
const playing = seed => { const r = createRound(seed || 'river-42'); r.status = 'playing'; return r; };
test('same seed reproduces banks and seeded reflows', () => {
  const a = playing(), b = playing(); assert.deepEqual(a.tiles, b.tiles);
  reflow(a); reflow(b); assert.deepEqual(a.tiles, b.tiles);
  assert.notDeepEqual(a.tiles, playing('another-river').tiles);
});
test('valid crossing scores once, conserves tile identities and swaps exactly selected letters', () => {
  const r = playing(); const hint = findCrossing(r); assert.ok(hint);
  r.selected = hint.ids; const before = r.tiles.map(t => t.bank); const selected = [...r.selected];
  const result = submitWord(r); assert.equal(result.ok, true); assert.equal(r.score, result.total);
  for (const t of r.tiles) assert.equal(t.bank, selected.includes(t.id) ? 1 - before[t.id] : before[t.id]);
  assert.equal(r.tiles.map(t => t.letter).sort().join(''), [...LETTERS].sort().join(''));
  r.selected = selected; assert.match(submitWord(r).message, /already crossed/); assert.equal(r.score, result.total);
});
test('one-bank words are rejected without changing score or banks', () => {
  const r = playing(); const ids = ['A','C','E'].map(l => r.tiles.find(t => t.letter === l).id);
  ids.forEach(id => { r.tiles[id].bank = 0; }); r.selected = ids;
  assert.match(submitWord(r).message, /each bank/); assert.equal(r.score, 0);
});
test('invalid vocabulary and short selections give specific feedback', () => {
  const r = playing(); r.selected = [0,1]; assert.match(submitWord(r).message, /at least 3/);
  const ids = [0,1,2]; ids.forEach((id,i) => { r.tiles[id].letter = 'X'; r.tiles[id].bank = i % 2; });
  r.selected = ids; assert.match(submitWord(r).message, /curated word list/); assert.equal(r.score, 0);
});
test('keyboard alternates identical letter bank sources and cannot reuse a tile or exceed 8', () => {
  const r = playing(); const as = r.tiles.filter(t => t.letter === 'A'); as[0].bank = 0; as[1].bank = 1;
  assert.ok(typeLetter(r,'a')); assert.ok(typeLetter(r,'a')); assert.deepEqual(selectionBanks(r), [1,1]);
  assert.equal(typeLetter(r,'a'), false); assert.equal(chooseTile(r,as[0].id), false);
  for (const t of r.tiles) chooseTile(r,t.id); assert.equal(r.selected.length,8);
});
test('balanced streak and every-third-word voyage reward combine', () => {
  const r = playing();
  for (const word of ['ACE','ACT','AIR']) {
    r.selected = [...word].map(l => r.tiles.find(t => t.letter === l).id);
    r.selected.forEach((id,i) => { r.tiles[id].bank = i % 2; });
    const result = submitWord(r); assert.ok(result.ok); assert.equal(result.balanceBonus,20);
    assert.equal(result.flowBonus,r.history.length * 5);
    assert.equal(result.voyageBonus,r.history.length === 3 ? 30 : 0);
  }
  assert.equal(r.score, 27 + 60 + 30 + 30); assert.equal(r.bestStreak,3);
});
test('hint chooses a valid nonrepeat crossing and costs up to 15', () => {
  const r = playing(); r.score = 20; const hint = buyHint(r); assert.ok(hint); assert.equal(r.score,5);
  assert.equal(selectedWord(r),hint.word); assert.ok(submitWord(r).ok); assert.equal(r.hints,1);
});
test('reflow preserves inventory, splits 12/12 and resets flow without negative points', () => {
  const r = playing(); r.streak = 4; r.selected = [0]; assert.ok(reflow(r));
  assert.equal(r.tiles.filter(t => t.bank === 0).length,12); assert.equal(r.score,0); assert.equal(r.streak,0); assert.equal(r.selected.length,0);
});
test('pause freezes time, expiry ends and rejects later actions', () => {
  const r = playing(); elapse(r,20); assert.equal(r.remaining,160); r.status = 'paused'; elapse(r,90); assert.equal(r.remaining,160);
  r.status = 'playing'; elapse(r,1000); assert.equal(r.status,'ended'); assert.equal(r.remaining,0);
  assert.equal(chooseTile(r,0),false); assert.equal(buyHint(r),null); assert.equal(reflow(r),false); assert.equal(submitWord(r).ok,false);
});
test('vocabulary contains only unique lowercase English spellings', () => { assert.ok(WORDS.size > 1000); for (const w of WORDS) assert.match(w,/^[a-z]{3,8}$/); });
test('many seeds retain playable openings and hint chains without deadlocks', () => {
  for (let seed = 0; seed < 60; seed++) { const r = playing(String(seed)); for (let i=0;i<12;i++) { const hint = findCrossing(r); assert.ok(hint,'seed '+seed+' move '+i); r.selected=hint.ids; assert.ok(submitWord(r).ok); } }
});

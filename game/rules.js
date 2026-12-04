import { WORDS } from './words.js';
export const ROUND_SECONDS = 180;
export const LETTERS = 'AAEEIIOONNRRSSTTCLDMPUGH';
export function seededRandom(seed) {
  let n = 2166136261;
  for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return () => { n += 0x6D2B79F5; let t = Math.imul(n ^ n >>> 15, 1 | n); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function shuffle(values, random) {
  for (let i = values.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [values[i], values[j]] = [values[j], values[i]]; }
  return values;
}
export function createRound(seed) {
  const random = seededRandom(seed);
  const letters = shuffle([...LETTERS], random);
  return { seed: String(seed), random, tiles: letters.map((letter, id) => ({ id, letter, bank: id < 12 ? 0 : 1 })), selected: [], history: [], score: 0, streak: 0, bestStreak: 0, balanced: 0, hints: 0, reflows: 0, remaining: ROUND_SECONDS, status: 'ready' };
}
export function selectedWord(round) { return round.selected.map(id => round.tiles[id].letter).join(''); }
export function selectionBanks(round) {
  return round.selected.reduce((n, id) => { n[round.tiles[id].bank]++; return n; }, [0, 0]);
}
export function previewScore(round) {
  const [a, b] = selectionBanks(round);
  const balanced = a > 0 && b > 0 && Math.abs(a - b) <= 1;
  const streak = balanced ? Math.min(round.streak + 1, 5) : 0;
  const base = round.selected.length ** 2;
  const balanceBonus = balanced ? 20 : 0;
  const flowBonus = streak * 5;
  const voyageBonus = (round.history.length + 1) % 3 === 0 ? 30 : 0;
  return { base, balanceBonus, flowBonus, voyageBonus, balanced, total: base + balanceBonus + flowBonus + voyageBonus };
}
export function chooseTile(round, id) {
  if (round.status !== 'playing' || round.selected.length >= 8 || !round.tiles[id] || round.selected.includes(id)) return false;
  round.selected.push(id); return true;
}
export function typeLetter(round, letter) {
  const banks = selectionBanks(round);
  const options = round.tiles.filter(t => t.letter === letter.toUpperCase() && !round.selected.includes(t.id));
  options.sort((a, b) => banks[a.bank] - banks[b.bank] || a.id - b.id);
  return options.length > 0 && chooseTile(round, options[0].id);
}
export function validateWord(round) {
  const word = selectedWord(round);
  if (round.status !== 'playing') return { ok: false, message: 'Start or resume your crossing first.' };
  if (word.length < 3) return { ok: false, message: 'Choose at least 3 letters.' };
  if (selectionBanks(round).some(n => n === 0)) return { ok: false, message: 'Use at least one letter from each bank.' };
  if (!WORDS.has(word.toLowerCase())) return { ok: false, message: word + ' is outside our curated word list. Try another word.' };
  if (round.history.some(item => item.word === word)) return { ok: false, message: word + ' already crossed. Find a new word.' };
  return { ok: true, word };
}
export function submitWord(round) {
  const result = validateWord(round);
  if (!result.ok) return result;
  const breakdown = previewScore(round);
  const banks = selectionBanks(round);
  round.selected.forEach(id => { round.tiles[id].bank = 1 - round.tiles[id].bank; });
  round.streak = breakdown.balanced ? Math.min(round.streak + 1, 5) : 0;
  round.bestStreak = Math.max(round.bestStreak, round.streak);
  round.balanced += Number(breakdown.balanced);
  round.score += breakdown.total;
  round.history.push({ word: result.word, banks, ...breakdown });
  round.selected = [];
  return { ...result, ...breakdown };
}
export function findCrossing(round) {
  for (const word of WORDS) {
    if (word.length < 3 || word.length > 8 || round.history.some(item => item.word === word.toUpperCase())) continue;
    const used = [];
    function pick(index, mask) {
      if (index === word.length) return mask === 3;
      for (const tile of round.tiles) {
        if (tile.letter !== word[index].toUpperCase() || used.includes(tile.id)) continue;
        used.push(tile.id);
        if (pick(index + 1, mask | (1 << tile.bank))) return true;
        used.pop();
      }
      return false;
    }
    if (pick(0, 0)) return { word: word.toUpperCase(), ids: used };
  }
  return null;
}
export function buyHint(round) {
  if (round.status !== 'playing') return null;
  const hint = findCrossing(round);
  if (hint) { round.score = Math.max(0, round.score - 15); round.hints++; round.selected = hint.ids; }
  return hint;
}
export function reflow(round) {
  if (round.status !== 'playing') return false;
  const ids = shuffle(round.tiles.map(t => t.id), round.random);
  ids.forEach((id, i) => { round.tiles[id].bank = i < 12 ? 0 : 1; });
  round.selected = []; round.score = Math.max(0, round.score - 25); round.streak = 0; round.reflows++;
  return true;
}
export function elapse(round, seconds) {
  if (round.status !== 'playing') return;
  round.remaining = Math.max(0, round.remaining - Math.max(0, seconds));
  if (round.remaining === 0) { round.status = 'ended'; round.selected = []; }
}

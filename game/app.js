import { createRound, selectedWord, selectionBanks, previewScore, chooseTile, typeLetter, submitWord, buyHint, reflow, elapse } from './rules.js';
const $ = id => document.getElementById(id);
const dialogs = ['welcome', 'help', 'paused', 'summary'].map($);
const seedParam = new URLSearchParams(location.search).get('seed');
let round = createRound(seedParam || 'river-42');
let lastTick = performance.now();
let helpWasPlaying = false;
let shownSummary = false;
let feedback = { message: 'Choose letters from both banks to begin.', type: '' };
$('seed').value = round.seed;
function say(message, type = '') { feedback = { message, type }; $('feedback').textContent = message; $('feedback').className = 'feedback ' + type; }
function closeDialogs() { dialogs.forEach(d => { if (d.open) d.close(); }); }
function active() { return round.status === 'playing' && !dialogs.some(d => d.open); }
function start(seed) {
  closeDialogs(); round = createRound(seed.trim().slice(0, 40) || 'river-42');
  round.status = 'playing'; shownSummary = false; lastTick = performance.now();
  say('The river is yours. Build a word using both banks.'); render();
}
function render() {
  $('score').textContent = round.score;
  const seconds = Math.ceil(round.remaining);
  $('timer').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  $('timer').classList.toggle('urgent', seconds <= 30);
  $('seed-label').textContent = 'River seed: ' + round.seed;
  $('pause-button').hidden = round.status === 'ready' || round.status === 'ended';
  $('pause-button').disabled = round.status !== 'playing';
  const voyage = Math.floor(round.history.length / 3) + 1;
  $('voyage-label').textContent = 'Voyage ' + voyage + ' / Flow ' + round.streak;
  $('voyage-progress').textContent = round.history.length % 3 + ' / 3 words for +30';
  $('voyage-fill').style.width = (round.history.length % 3) / 3 * 100 + '%';
  ['west-bank', 'east-bank'].forEach((id, bank) => {
    const container = $(id); container.replaceChildren();
    const tiles = round.tiles.filter(t => t.bank === bank);
    container.classList.toggle('crowded', tiles.length > 12);
    container.style.gridTemplateColumns = tiles.length > 16 ? 'repeat(5,minmax(24px,1fr))' : '';
    tiles.forEach(tile => {
      const button = document.createElement('button');
      const pos = round.selected.indexOf(tile.id);
      button.className = 'tile' + (pos >= 0 ? ' selected' : '');
      button.textContent = tile.letter;
      button.dataset.tile = tile.id;
      button.setAttribute('aria-label', tile.letter + ', ' + (bank ? 'East' : 'West') + ' bank');
      button.setAttribute('aria-pressed', String(pos >= 0));
      button.disabled = round.status !== 'playing';
      if (pos >= 0) { const mark = document.createElement('span'); mark.className = 'ordinal'; mark.textContent = pos + 1; button.append(mark); }
      button.addEventListener('click', () => {
        tick(); if (!active()) return;
        if (pos >= 0) round.selected = round.selected.filter(id => id !== tile.id);
        else if (!chooseTile(round, tile.id)) say('A crossing holds up to 8 letters.', 'error');
        render();
      });
      container.append(button);
    });
  });
  const slots = $('word-slots'); slots.replaceChildren();
  for (let i = 0; i < 8; i++) {
    const id = round.selected[i]; const tile = round.tiles[id];
    const button = document.createElement('button');
    button.className = 'slot ' + (tile ? 'filled ' + (tile.bank ? 'east' : 'west') : 'empty');
    button.textContent = tile ? tile.letter : '·';
    button.disabled = !tile || round.status !== 'playing';
    button.setAttribute('aria-label', tile ? 'Undo from letter ' + (i + 1) + ', ' + tile.letter : 'Empty letter slot');
    button.onclick = () => { tick(); if (active()) { round.selected = round.selected.slice(0, i); render(); } };
    slots.append(button);
  }
  const [west, east] = selectionBanks(round);
  $('bank-count').textContent = 'West ' + west + ' / East ' + east;
  const score = previewScore(round);
  $('preview').textContent = round.selected.length >= 3 && west && east ? '+' + score.total + ' if valid' + (score.balanced ? ' / balanced' : ' / uneven') : '3–8 letters. Use both banks.';
  $('submit-button').disabled = round.status !== 'playing' || round.selected.length < 3;
  for (const id of ['clear-button', 'hint-button', 'reflow-button']) $(id).disabled = round.status !== 'playing';
  $('word-count').textContent = round.history.length;
  const history = $('history'); history.replaceChildren();
  if (!round.history.length) { const li = document.createElement('li'); li.className = 'empty-history'; li.textContent = 'A river of words starts with one.'; history.append(li); }
  [...round.history].reverse().forEach(item => {
    const li = document.createElement('li'); const word = document.createElement('span');
    word.textContent = item.word; const detail = document.createElement('small');
    detail.textContent = item.banks[0] + ' west / ' + item.banks[1] + ' east' + (item.balanced ? ' / balanced' : '');
    word.append(detail); const points = document.createElement('b'); points.textContent = '+' + item.total;
    li.append(word, points); history.append(li);
  });
  if (round.status === 'ended' && !shownSummary) showSummary();
}
function cross() {
  tick(); if (!active()) return;
  const result = submitWord(round);
  if (result.ok) {
    let message = result.word + ' crossed! +' + result.total + ' points. ' + (result.balanced ? 'Balanced crossing. Flow ' + round.streak + '.' : 'Letters changed shores.');
    if (result.voyageBonus) message += ' Voyage complete: +30 included.';
    say(message, 'success');
  } else say(result.message, 'error');
  render();
}
function tick() {
  const now = performance.now(); const delta = (now - lastTick) / 1000; lastTick = now;
  if (round.status === 'playing') {
    elapse(round, delta);
    const seconds = Math.ceil(round.remaining);
    $('timer').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    $('timer').classList.toggle('urgent', seconds <= 30);
    if (round.status === 'ended') render();
  }
}
function pause() { tick(); if (round.status === 'playing') { round.status = 'paused'; $('paused').showModal(); render(); } }
function resume() { closeDialogs(); if (round.status === 'paused') round.status = 'playing'; lastTick = performance.now(); render(); }
function showSummary() {
  shownSummary = true; closeDialogs();
  $('final-score').textContent = round.score;
  $('final-words').textContent = round.history.length;
  $('final-balanced').textContent = round.balanced;
  $('final-flow').textContent = round.bestStreak;
  $('summary-seed').textContent = 'Seed: ' + round.seed;
  const best = [...round.history].sort((a, b) => b.total - a.total)[0];
  $('best-word').textContent = best ? 'Strongest crossing: ' + best.word + ' / +' + best.total + ' points' : 'Your first crossing is waiting on the next river.';
  $('final-note').textContent = round.hints + ' hints / ' + round.reflows + ' reflows. Try this seed again to find a better route.';
  $('summary').showModal();
}
$('start-button').onclick = () => start($('seed').value);
$('seed').onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); start($('seed').value); } };
$('submit-button').onclick = cross;
$('clear-button').onclick = () => { tick(); if (active()) { round.selected = []; render(); } };
$('hint-button').onclick = () => { tick(); if (!active()) return; const hint = buyHint(round); say(hint ? hint.word + ' is ready. Hint costs up to 15 points; press Enter to cross.' : 'No crossings left. Reflow the banks to open a route.', hint ? '' : 'error'); render(); };
$('reflow-button').onclick = () => { tick(); if (!active()) return; reflow(round); say('Same letters, fresh shores. Up to 25 points spent. Flow reset.'); render(); };
$('pause-button').onclick = pause;
$('resume-button').onclick = resume;
$('help-button').onclick = () => {
  tick(); if ($('welcome').open) return;
  helpWasPlaying = round.status === 'playing';
  if (helpWasPlaying) round.status = 'paused';
  $('help').showModal();
};
$('close-help').onclick = () => { $('help').close(); if (helpWasPlaying) { round.status = 'playing'; lastTick = performance.now(); } render(); };
$('replay-button').onclick = () => start(round.seed);
$('new-button').onclick = () => { closeDialogs(); $('seed').value = 'river-' + Date.now().toString(36); round.status = 'ready'; render(); $('welcome').showModal(); };
$('review-button').onclick = () => $('summary').close();
dialogs.forEach(dialog => dialog.addEventListener('cancel', event => { event.preventDefault(); if (dialog.id === 'paused') resume(); else if (dialog.id === 'help') $('close-help').click(); else if (dialog.id === 'summary') dialog.close(); }));
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('blur', pause);
document.addEventListener('keydown', event => {
  if (event.target instanceof HTMLInputElement || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!active()) return;
  if (event.key === 'Enter' && event.target instanceof HTMLButtonElement && ['help-button', 'pause-button'].includes(event.target.id)) return;
  if (/^[a-zA-Z]$/.test(event.key)) {
    event.preventDefault(); tick(); if (!active()) return;
    if (!typeLetter(round, event.key)) say('No unused ' + event.key.toUpperCase() + ' tile, or all 8 slots are full.', 'error');
    render();
  } else if (event.key === 'Backspace' || event.key === 'Escape') { event.preventDefault(); tick(); if (!active()) return; if (event.key === 'Escape') round.selected = []; else round.selected.pop(); render(); }
  else if (event.key === 'Enter') { event.preventDefault(); cross(); }
});
setInterval(tick, 150);
render(); $('welcome').showModal();

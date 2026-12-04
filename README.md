# Crosscurrent

An English word game where every word changes the board. Play a three-minute round using letters from two river banks. Each valid word sends its letters to the opposite bank, changing the combinations available next.

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/fangjunss/wordgame-fangjunss/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/fangjunss/wordgame-fangjunss/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## Play

Use Node 22.18 or later, with no package installation:

~~~sh
node serve.ts --port 4173
~~~

Open http://127.0.0.1:4173/ in desktop Chrome. Any static HTTP server can serve the game/ directory instead. No build step or runtime dependency is required. All scripts and styles are local. The README badges are external documentation images, never loaded by the game.

For a reproducible board, open http://127.0.0.1:4173/?seed=river-42 or enter any river seed on the welcome screen. The seed determines the opening board and subsequent reflows; replaying the same actions reproduces the same game. Screenshots use river-42.

## Rules and controls

1. Make a word of 3–8 letters with at least one tile from each bank. Each physical tile can be used once per word.
2. Click tiles or type letters. The keyboard prefers the bank used less in the current word. Click the desired tile to choose its bank explicitly.
3. Press Enter or Cross word to submit. Backspace undoes a letter; Escape clears. Clicking a selected word letter undoes from that position.
4. A valid word scores once per round. Its used letters all switch banks. An invalid attempt keeps the selection and explains the reason.
5. A word scores length squared. Using equal counts from both banks (or one apart) adds 20. Consecutive balanced words add 5 per flow level, capped at 25. An uneven crossing resets flow. Every third accepted word adds 30.
6. Find a word selects a valid unused crossing for up to 15 points. Reflow banks redistributes the same 24 tiles for up to 25 points and resets flow. Points never fall below zero.
7. The timer runs for 180 active seconds. Pause, help, tab hiding and window focus loss stop it. At zero, review the score and crossings, replay the same seed, or start a new river.

## Word list and license

The vocabulary in game/words.js is an original, manually curated selection of ordinary English spellings authored during this project's recorded development. It was not copied from a dictionary, website, commercial game, or downloaded word list. It is released under the repository MIT license. English words themselves are common language; the selection file is provided here for transparent review.

The list intentionally favors everyday words and is not a complete dictionary. Unlisted words, proper names, abbreviations, and words requiring letters absent from the river cannot be played. The available letters remain the same throughout a round. The game states the curated-list limitation when rejecting a word. Other dictionary sources were investigated but not incorporated.

All game art is original HTML/CSS and inline SVG. Fonts are local system fonts. The vendor/makefun-game.ts dossier helper and serve.ts are unchanged copies from the bounty's official starter; their origin is documented rather than claimed as original game code. Root LICENSE is MIT.

## Verify and hand in

~~~sh
node --test test/rules.test.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
~~~

On PowerShell, set $env:MAKEFUN_OUTPUT_DIR="out" before node main.ts. main.ts writes game/, screenshots/, and dossier.json into the selected output directory. In the official runner it defaults to /output. It uses Node standard library only.

Browser regression: test/browser.mjs uses the pinned Playwright development dependency and desktop Chrome. Install test-only dependencies with npm ci, then run npm run test:browser with the local server running. Playwright is a development-only tool, never shipped to the browser or required by main.ts. The browser test advances Chrome's test clock to verify natural timer expiry; it does not change the game's score or state. It captures the real running game as three 1280×800 JPEGs under screenshots/.

The screenshots show an actual sequence: STREAM, RAIN, TIDE, COAST, SAIL, SHORE, then a purchased hint. 01-crossing.jpg is the cover; 02-start.jpg explains rules; 03-finish.jpg shows the timer-ended result. No screenshot is edited or composited.

Official local check and game QA are separate. Current verification and any unresolved transcript requirements are recorded in VERIFICATION.md. No final make.fun submission is authorized until the owner approves it.

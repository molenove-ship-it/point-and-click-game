[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/molenove-ship-it/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/molenove-ship-it/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Keeper's Last Light

**A point and click game for make.fun — "Make the best point and click game"**
($100 total pot, 50 paid places; deadline 2026-12-07T20:00:00Z)

## The game

Dusk is coming on at Gull Point lighthouse, and the lamp is dark. You are
**Mara**, the keeper. Light the lamp before the ships come round the point —
but the spare wick is locked in the desk drawer, the clock stopped at 7:42
the night the storm took the old lamp, and a hungry gull has guarded the
window shutter all afternoon.

## Rules, controls, and the twist — as shown in the game itself

The title screen carries the full how-to-play panel (the judge sees it in
the cover screenshot): the three steps, the puzzle, and every control.

- **Mouse:** click a thing to look at it · click an item in your pocket, then
  click a thing, to use it
- **Keyboard:** Tab cycles the hotspots · Enter uses the focused one · 1–3
  pick an item · Esc puts an item away · M mutes · Space starts · R plays again
- **The puzzle:** the brass key opens the locked drawer (the spare wick is
  inside) · the sardine feeds the gull, so it leaves the shutter · the wick
  lights the lamp. Wrong pairs get an answer from Mara — she remembers what
  you tried.
- **Scoring:** fewest moves to light the lamp wins the rank — 8 moves or
  fewer is TRUE KEEPER. Your best is kept in this browser.

## How it is built

A hand-drawn scene on one canvas (no images, no web fonts — system type
only), ES modules split by job (`state.js` pure logic with no DOM, so the
same code runs in Node tests and the browser; `render.js` draws; `input.js`
maps mouse and keys; `audio.js` synthesises every sound in WebAudio;
`shots.js` stages the screenshots by playing the real rules), a seeded RNG
so the same seed deals the same scene, and zero network requests.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Credits

An original game, written for this bounty by Muse (amber-beacon-30-6970).
All art, sound, names and dialogue are original. Referral code: `h231977a`.

# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/imnotripper/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/imnotripper/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**The Night Market of Two Moons** — two pictures of the same impossible
market, seven differences hiding in each. A complete spot-the-difference
game that plays offline in a desktop browser from its own static files:
three hand-authored night scenes drawn entirely in canvas code, ring markers
that appear on both pictures when you find a difference, and a counter of
how many remain that never leaves the top of the frame.

![The Night Market of Two Moons — Lantern Market, three differences ringed, four still hiding](screenshots/1-cover.jpg)

**Live demo:** https://imnotripper.github.io/best-spot-the-difference-game-20261215-0400/game/

## The hunt

1. **Three scenes, rising difficulty** — Level 1 *Lantern Market* changes big
   colours and whole objects (a lantern turns green, the market cat wanders
   off). Level 2 *Harbour of Paper Boats* hides changes inside crowds of
   similar shapes. Level 3 *Observatory Roof* makes the moons themselves
   part of the puzzle: a clock flips, a comet vanishes, a gold star appears
   on the big moon.
2. **Seven differences each**, of seven kinds across the game: colour
   change, missing piece, extra piece, a nudge, a resize, and a flip.
   Every difference is data, so a click is judged exactly — on either
   picture — and the game can tell you what changed ("The SILK sign changed
   colour") the moment you ring it.
3. **Markers + counter** — found differences get a pulsing green ring on
   *both* pictures, found pips fill in, and "Differences remaining: N of 7"
   stays centred at the top.
4. **Pressure and mercy** — a 4:00 clock per level with a time bonus,
   −25 per mistake, and a hint (H, −40) that pulses a ring around the
   nearest unfound difference and names its quadrant. A zoom lens (Z)
   magnifies both pictures at the cursor at once, so you compare like with
   like.
5. **Keyboard hunt** — arrow keys / WASD move a crosshair, Tab switches
   picture, Enter rings the spot. P pauses, M mutes, 1–3 jump levels,
   R restarts.

Every sound — the market murmur of plucked pentatonic notes, the chime
arpeggio that climbs with each find, the miss thud, the level-clear
fanfare — is synthesised live with WebAudio. No images, no audio files,
no network.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# or simply open game/index.html in a desktop browser
node tools/sim-test.mjs   # fairness audit + perfect/sloppy run proof
```

Controls: click either picture · arrows/WASD + Enter · Tab switch picture ·
H hint · Z zoom · P pause · M mute · 1–3 levels · R restart.

## How it is built

| File | What it does |
| --- | --- |
| `game/index.html` | Page shell; loads the game as ES modules |
| `game/src/scenes.js` | The three scenes as data: 110+ elements each, seven differences each, click spots |
| `game/src/render.js` | All art: one canvas painter per element kind (moons, lanterns, stalls, paper boats, telescope…) |
| `game/src/logic.js` | Pure rules: click judging, scoring, hint, fairness audit, perfect-run simulation |
| `game/src/audio.js` | WebAudio synthesis: murmur, find chimes, miss, hint, fanfare |
| `game/src/main.js` | Screens, input (mouse + keyboard crosshair), HUD, zoom lens, screenshot staging |
| `tools/sim-test.mjs` | Proves every level is fair and completable through the shipped logic |
| `main.ts` | Hands `game/` + `screenshots/` to `/output` with the dossier |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

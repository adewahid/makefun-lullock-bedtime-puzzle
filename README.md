# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/adewahid/makefun-lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/adewahid/makefun-lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app for desktop Chrome — no install, no network. One slow rotating puzzle that gradually dims and quiets, then ends on a short breathing cue. No score, no timer, no fail state, no fast action: a calm wind-down for an adult who plays to switch off.

Entry for the make.fun competition [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

Referral code: `zsgcm8j7`

## How to play

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome:

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080
```

- **Turn the wheel slowly** — drag it with the mouse, or hold `←` / `→` (or `A` / `D`). The wheel never spins fast.
- **Settle the twelve stars** — when a star meets its faint outline in the sky, it settles and stays, with a soft chime.
- **Watch the night dim** — as stars settle, the scene grows darker and the low pad quiets, smoothly, never in a jump. The moon sinks a little too.
- **Breathe** — once every star is home, three slow breaths (in 4 s, out 6 s) close the session. Then goodnight.
- `M` toggles sound. `R` begins a new night after the breathing cue.

## How it is built

All original code, art and sound, in plain static files under `game/`:

| File | One job |
| --- | --- |
| `game/index.html` | The page shell: canvas, status line, nothing else |
| `game/src/main.js` | The session: state machine, game loop, dimming |
| `game/src/config.js` | Every tuning number: pace, dimming, breaths, palette |
| `game/src/stars.js` | The twelve stars: wheel angles, slots, settling |
| `game/src/dim.js` | The slow dimming and quieting curves |
| `game/src/breath.js` | The closing breathing cue: three slow breaths |
| `game/src/audio.js` | WebAudio pad, chimes and breath swell — generated, no files |
| `game/src/render.js` | Everything drawn: sky, moon, hills, wheel, breath circle |
| `game/src/input.js` | Drag, keys and buttons |
| `game/src/shots.js` | The screenshot scenes: `?shot=start\|play\|dim\|breathe` |

Sound is generated live with WebAudio (a low pad, pentatonic chimes, a breath swell) and starts only after your first gesture. Nothing is fetched over the network.

## Screenshots

`screenshots/` holds four real renders of the app's own code in a browser: the opening (`1-cover.png`), mid-session (`2-play.png`), the dimmed late session (`3-dim.png`), and the closing breathing cue (`4-breathe.png`).

## License

MIT — see [LICENSE](LICENSE).

// The screenshot scenes behind ?shot=start|play|dim|breathe. Each one sets the
// real game state to the named moment — the opening, mid-session, the dimmed
// late session, the closing breathing cue — and the renderer draws it exactly
// as the game itself would, so every screenshot is a true frame of the app.

import { BREATH } from './config.js';
import { createStars } from './stars.js';

/**
 * Stage `game` to the named scene and return it. Any other name is the start.
 * Settled stars are marked settled directly: the frame shows the wheel, the
 * settled stars in their slots and the dimming at that point of the session,
 * drawn by the same render path a player would see.
 */
export function stageShot(name, game) {
  const settledTarget = name === 'play' ? 5 : name === 'dim' ? 10 : 0;
  game.stars = createStars();
  game.settled = 0;
  for (let i = 0; i < settledTarget; i += 1) {
    game.stars[i].settled = true;
    game.stars[i].glow = 0.6;
    game.settled += 1;
  }
  // Turn the wheel a little, as a player mid-session would have done.
  game.wheelAngle = name === 'play' ? 47 : name === 'dim' ? 118 : 0;
  game.wheelVelocity = 0;
  game.keyDirection = 0;

  if (name === 'breathe') {
    // Every star home, the wheel gone, mid-inhale of the second breath.
    for (const star of game.stars) { star.settled = true; star.glow = 0.4; }
    game.settled = game.stars.length;
    game.screen = 'breathe';
    game.breath = { time: BREATH.inSeconds + BREATH.outSeconds + BREATH.inSeconds * 0.55, breath: 2, done: false };
    game.brightness = 0.42;
    game.volume = 0.3;
    game.elapsed = 420;
    return game;
  }

  game.screen = name === 'start' ? 'title' : 'play';
  game.breath = null;
  game.elapsed = name === 'dim' ? 380 : name === 'play' ? 150 : 0;
  // The brightness and volume a session has reached by that point.
  game.brightness = name === 'dim' ? 0.5 : name === 'play' ? 0.78 : 1;
  game.volume = name === 'dim' ? 0.42 : name === 'play' ? 0.7 : 1;
  return game;
}

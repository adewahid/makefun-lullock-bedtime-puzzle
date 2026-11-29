// The slow dimming: as stars settle (and, gently, as minutes pass) the scene
// grows darker and the sound grows quieter, always smoothly, never in a jump.

import { DIM } from './config.js';

/**
 * Brightness 1 at the start of a session, DIM.dimmest once every star rests.
 * A little extra dimming accrues with time alone, capped, so a long unhurried
 * session still ends in the dark.
 */
export function brightnessFor(settled, total, elapsedSeconds) {
  const byStars = DIM.brightest - (DIM.brightest - DIM.dimmest) * (settled / total);
  const byTime = Math.min(DIM.timeDimMax, (elapsedSeconds / 60) * DIM.timeDimPerMinute);
  return Math.max(DIM.dimmest - DIM.timeDimMax, byStars - byTime);
}

/** Volume 1 at the start, DIM.quietest once every star rests. */
export function volumeFor(settled, total) {
  return 1 - (1 - DIM.quietest) * (settled / total);
}

/**
 * Ease the live brightness and volume toward their targets: the dimming is a
 * slow glide, so a star settling never makes the light or the sound jump.
 */
export function easeToward(current, target, dt, ratePerSecond = 0.55) {
  const step = 1 - Math.exp(-ratePerSecond * dt);
  return current + (target - current) * step;
}

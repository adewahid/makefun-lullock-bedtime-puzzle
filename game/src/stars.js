// The twelve stars: where they sit on the wheel, where they belong in the sky,
// and the slow work of settling them one at a time.

import { PIECES, SLOTS, SETTLE_DEGREES, HINT_DEGREES, TOTAL_STARS } from './config.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

/** Smallest signed distance between two angles, in degrees, in (-180, 180]. */
export function angleDistance(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/** A fresh set of stars: every piece on the wheel, none settled yet. */
export function createStars() {
  return PIECES.map((angle, index) => ({
    index,
    wheelAngle: angle,
    slotAngle: SLOTS[index],
    settled: false,
    // A settled star keeps glowing a while; this fades from 1 after it lands.
    glow: 0,
  }));
}

/**
 * Turn the wheel to `wheelAngle` and settle any piece that has drifted onto
 * its slot. Returns the indexes that settled on this step, in order, so the
 * caller can chime once per star and never twice for the same one.
 */
export function settleStars(stars, wheelAngle) {
  const landed = [];
  for (const star of stars) {
    if (star.settled) continue;
    const here = star.wheelAngle + wheelAngle;
    if (Math.abs(angleDistance(here, star.slotAngle)) <= SETTLE_DEGREES) {
      star.settled = true;
      star.glow = 1;
      landed.push(star.index);
    }
  }
  return landed;
}

/** How many stars are resting in their slots. */
export function settledCount(stars) {
  let n = 0;
  for (const star of stars) if (star.settled) n += 1;
  return n;
}

/** True once every star has found its slot and the session can wind down. */
export function allSettled(stars) {
  return settledCount(stars) === TOTAL_STARS;
}

/** The slot of an unsettled star glows when its piece is near, as a hint. */
export function slotHint(star, wheelAngle) {
  if (star.settled) return 0;
  const distance = Math.abs(angleDistance(star.wheelAngle + wheelAngle, star.slotAngle));
  if (distance >= HINT_DEGREES) return 0;
  return 1 - distance / HINT_DEGREES;
}

/** Let settled glows fade gently, about a second and a half each. */
export function fadeGlows(stars, dt) {
  for (const star of stars) {
    if (star.glow > 0) star.glow = Math.max(0, star.glow - dt / 1.5);
  }
}

/** Where a star is drawn: a settled one in its slot, the rest on the wheel. */
export function starPosition(star, wheelAngle, centreX, centreY, radius) {
  const angle = (star.settled ? star.slotAngle : star.wheelAngle + wheelAngle) * DEG;
  return { x: centreX + Math.cos(angle) * radius, y: centreY + Math.sin(angle) * radius };
}

/** Where a star's slot waits in the sky: always its fixed slot angle. */
export function slotPosition(star, centreX, centreY, radius) {
  const angle = star.slotAngle * DEG;
  return { x: centreX + Math.cos(angle) * radius, y: centreY + Math.sin(angle) * radius };
}

export { TAU };

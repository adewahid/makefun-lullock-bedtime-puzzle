// The closing breathing cue: three slow breaths that end the session.
// Inhale 4 s while the circle grows, exhale 6 s while it shrinks, then rest.

import { BREATH } from './config.js';

const BREATH_SECONDS = BREATH.inSeconds + BREATH.outSeconds;

/** A fresh breathing cue: at the start of the first inhale. */
export function createBreath() {
  return { time: 0, breath: 1, done: false };
}

/** Advance the cue by `dt` seconds. */
export function stepBreath(breath, dt) {
  breath.time += dt;
  breath.breath = Math.min(BREATH.breaths, Math.floor(breath.time / BREATH_SECONDS) + 1);
  if (breath.time >= BREATH.breaths * BREATH_SECONDS) breath.done = true;
}

/** True while the circle is growing: the player breathes in. */
export function isInhale(breath) {
  return (breath.time % BREATH_SECONDS) < BREATH.inSeconds;
}

/** 0 at the start of a breath, 1 at its end, eased so the circle never jerks. */
export function breathPhase(breath) {
  const inBreath = breath.time % BREATH_SECONDS;
  if (inBreath < BREATH.inSeconds) {
    const t = inBreath / BREATH.inSeconds;
    return easeInOut(t);
  }
  const t = (inBreath - BREATH.inSeconds) / BREATH.outSeconds;
  return 1 - easeInOut(t);
}

/** The circle's radius now, between BREATH.circleSmall and circleLarge. */
export function breathRadius(breath) {
  return BREATH.circleSmall + (BREATH.circleLarge - BREATH.circleSmall) * breathPhase(breath);
}

function easeInOut(t) {
  return t * t * (3 - 2 * t);
}

export { BREATH_SECONDS };

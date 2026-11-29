// Lullock tuning: every number that sets the pace of the wind-down lives here,
// so the feel of the game can be read (and changed) in one place.

// The design space the canvas is laid out in; the renderer letterboxes to it.
export const DESIGN = { width: 1280, height: 800 };

// The wheel: one slow ring the player turns, carrying twelve star pieces.
export const WHEEL = {
  centreX: 640,
  centreY: 430,
  radius: 235,
  rimWidth: 14,
  // The wheel never spins fast: drag and keys are both capped to a gentle turn.
  maxDegreesPerSecond: 42,
  keyDegreesPerSecond: 15,
  // Drag velocity decays this much per second, so the wheel glides to a stop.
  dragDamping: 2.4,
};

// The twelve star pieces sit at these angles on the wheel (degrees, 0 = east),
// and each one belongs to the slot at the matching index in SLOTS. The two
// lists are deliberately irregular, so the pieces settle one at a time as the
// wheel turns instead of all at once.
export const PIECES = [5, 38, 74, 109, 141, 176, 209, 243, 277, 308, 336, 358];
export const SLOTS = [15, 83, 154, 224, 291, 1, 69, 138, 207, 273, 36, 198];
export const TOTAL_STARS = 12;
// A piece settles when it drifts this close (degrees) to its slot; inside twice
// that distance its slot glows softly, hinting where it belongs.
export const SETTLE_DEGREES = 5;
export const HINT_DEGREES = 12;

// How the scene dims and quiets as stars settle: brightness falls from 1 to
// 0.42 and the sound from full to 0.3, both smoothly, never in a jump.
export const DIM = {
  brightest: 1.0,
  dimmest: 0.42,
  quietest: 0.3,
  // A slow extra dimming with time alone, capped, so a long session still ends dim.
  timeDimPerMinute: 0.03,
  timeDimMax: 0.08,
};

// The closing breathing cue: three slow breaths, in for 4 s, out for 6 s.
export const BREATH = {
  breaths: 3,
  inSeconds: 4,
  outSeconds: 6,
  circleSmall: 62,
  circleLarge: 150,
  pauseAfterLastStarSeconds: 1.4,
};

// The palette: a low-contrast dusk, warm where the moon is, cool everywhere else.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#2e2a4e',
  skyLow: '#6b4a5e',
  hillFar: '#1a2036',
  hillNear: '#0e1220',
  moon: '#f2e3c0',
  moonGlow: 'rgba(242, 227, 192, 0.16)',
  star: '#ffe9b8',
  wheelRim: '#8a6f4d',
  wheelRimDark: '#5d4a33',
  wheelFace: '#232c4a',
  slot: 'rgba(255, 233, 184, 0.35)',
  text: '#f4ead2',
  textSoft: '#c9bdd6',
  dimOverlay: '6, 8, 20',
};

// Twelve soft chime notes, one per star settled, climbing a quiet pentatonic
// ladder so the last star sounds like the end of a lullaby phrase.
export const CHIME_NOTES = [
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5,
  1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32,
];

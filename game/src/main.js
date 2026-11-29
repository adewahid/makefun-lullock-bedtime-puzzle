// Lullock: one slow rotating puzzle that dims you to sleep.
//
// A session is a single wheel of twelve stars. The player turns the wheel
// gently — drag, or the arrow keys — and a star settles whenever it meets its
// faint outline in the sky. As stars settle the scene dims and the sound
// quiets, smoothly, until the twelfth star lands and three slow breaths
// close the session. No score, no timer, no fail state, no fast action.
//
// Open with ?shot=start|play|dim|breathe to stage a screenshot scene; without
// a shot the game opens on its title screen, as a player would find it.

import { DESIGN, WHEEL, TOTAL_STARS, BREATH } from './config.js';
import { createStars, settleStars, settledCount, allSettled, fadeGlows } from './stars.js';
import { brightnessFor, volumeFor, easeToward } from './dim.js';
import { createBreath, stepBreath, isInhale } from './breath.js';
import { createAudio, startAudio, setVolume, toggleMute, chime, setBreathSwell } from './audio.js';
import { drawScene } from './render.js';
import { attachInput, layoutView } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const audio = createAudio();

/** A fresh session: the wheel at rest, no star settled, the night still bright. */
function freshGame() {
  return {
    screen: 'title',
    stars: createStars(),
    settled: 0,
    wheelAngle: 0,
    wheelVelocity: 0,
    keyDirection: 0,
    brightness: 1,
    volume: 1,
    elapsed: 0,
    breath: null,
    breathPause: 0,
    muted: false,
    view: { scale: 1, offsetX: 0, offsetY: 0 },
    shot: false,
  };
}

const game = freshGame();
layoutView(canvas, game);

// A staged screenshot scene renders once, exactly as the game draws it.
const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) {
  game.shot = true;
  stageShot(shotName, game);
  drawFrame();
} else {
  attachInput(canvas, game, {
    wakeAudio: () => startAudio(audio),
    begin: () => beginSession(),
    beginAgain: () => beginAgain(),
    toggleMute: () => {
      game.muted = toggleMute(audio);
    },
  });
  requestAnimationFrame(loop);
}

function beginSession() {
  if (game.screen !== 'title') return;
  startAudio(audio);
  game.screen = 'play';
  announce('The wheel is yours. Turn it slowly; a star settles when it meets its outline.');
}

function beginAgain() {
  const keepMuted = game.muted;
  const next = freshGame();
  next.muted = keepMuted;
  Object.assign(game, next);
  game.screen = 'play';
  announce('A new night. Turn the wheel slowly.');
}

function announce(text) {
  statusLine.textContent = text;
}

let lastAt = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastAt) / 1000);
  lastAt = now;
  step(dt);
  drawFrame();
  requestAnimationFrame(loop);
}

/** Advance the session by `dt` seconds: the wheel, the dimming, the breath. */
function step(dt) {
  game.elapsed += dt;
  fadeGlows(game.stars, dt);

  if (game.screen === 'play') {
    // Keys turn the wheel at a gentle fixed pace; a released drag glides on.
    if (game.keyDirection !== 0) {
      game.wheelVelocity = game.keyDirection * WHEEL.keyDegreesPerSecond;
      game.wheelAngle = (game.wheelAngle + game.wheelVelocity * dt + 360) % 360;
    } else if (game.wheelVelocity !== 0) {
      const capped = Math.max(
        -WHEEL.maxDegreesPerSecond,
        Math.min(WHEEL.maxDegreesPerSecond, game.wheelVelocity),
      );
      game.wheelAngle = (game.wheelAngle + capped * dt + 360) % 360;
      game.wheelVelocity *= Math.exp(-WHEEL.dragDamping * dt);
      if (Math.abs(game.wheelVelocity) < 0.5) game.wheelVelocity = 0;
    }
    const landed = settleStars(game.stars, game.wheelAngle);
    for (const index of landed) chime(audio, index);
    game.settled = settledCount(game.stars);
    if (landed.length > 0) {
      announce(
        game.settled === TOTAL_STARS
          ? 'Every star is home. Breathe now.'
          : `${game.settled} of ${TOTAL_STARS} stars resting.`,
      );
    }
    if (allSettled(game.stars)) {
      game.breathPause = BREATH.pauseAfterLastStarSeconds;
      game.screen = 'breathe';
      game.breath = createBreath();
      announce('Every star is home. Breathe in… breathe out…');
    }
  }

  if (game.screen === 'breathe') {
    if (game.breathPause > 0) {
      game.breathPause -= dt;
    } else {
      stepBreath(game.breath, dt);
      if (game.breath.done) {
        game.screen = 'goodnight';
        setBreathSwell(audio, 0);
        announce('The sky is settled. Goodnight.');
      }
    }
  }

  // The light and the sound glide toward where the session has reached.
  const targetBrightness = brightnessFor(game.settled, TOTAL_STARS, game.elapsed);
  const targetVolume = volumeFor(game.settled, TOTAL_STARS);
  game.brightness = easeToward(game.brightness, targetBrightness, dt);
  game.volume = easeToward(game.volume, targetVolume, dt);
  setVolume(audio, game.volume);
  if (game.screen === 'breathe' && game.breath && game.breathPause <= 0) {
    setBreathSwell(audio, isInhale(game.breath) ? 1 : 0.25);
  }
}

function drawFrame() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0c1020';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(game.view.scale, 0, 0, game.view.scale, game.view.offsetX, game.view.offsetY);
  drawScene(ctx, game);
}

export { game };

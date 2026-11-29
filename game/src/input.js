// Hands on the wheel: drag it slowly with the mouse, or turn it with the
// arrow keys. Buttons are the title's Begin, the goodnight's Begin again,
// and the sound toggle; everything else on the page is the wheel itself.

import { WHEEL, DESIGN } from './config.js';
import { BUTTONS } from './render.js';

/**
 * Wire the canvas and the keyboard to the game. `hooks` is what the game does
 * about each gesture: begin, beginAgain, toggleMute, and wakeAudio on the
 * first gesture of all (browsers only let sound start after one).
 */
export function attachInput(canvas, game, hooks) {
  let dragging = false;
  let lastPointerAngle = 0;
  let lastMoveAt = 0;

  const toDesign = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scale = game.view.scale;
    return {
      x: (clientX - rect.left - game.view.offsetX) / scale,
      y: (clientY - rect.top - game.view.offsetY) / scale,
    };
  };

  const inside = (point, box) => (
    point.x >= box.x && point.x <= box.x + box.w &&
    point.y >= box.y && point.y <= box.y + box.h
  );

  const pointerAngle = (point) => (
    Math.atan2(point.y - WHEEL.centreY, point.x - WHEEL.centreX) * 180 / Math.PI
  );

  canvas.addEventListener('pointerdown', (event) => {
    hooks.wakeAudio();
    const point = toDesign(event.clientX, event.clientY);
    if (inside(point, BUTTONS.sound)) { hooks.toggleMute(); return; }
    if (game.screen === 'title' && inside(point, BUTTONS.begin)) { hooks.begin(); return; }
    if (game.screen === 'goodnight' && inside(point, BUTTONS.again)) { hooks.beginAgain(); return; }
    if (game.screen !== 'play') return;
    dragging = true;
    canvas.classList.add('dragging');
    canvas.setPointerCapture(event.pointerId);
    lastPointerAngle = pointerAngle(point);
    lastMoveAt = performance.now();
    game.wheelVelocity = 0;
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const point = toDesign(event.clientX, event.clientY);
    const angle = pointerAngle(point);
    let delta = angle - lastPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const now = performance.now();
    const dt = Math.max(1, now - lastMoveAt) / 1000;
    // Cap the turn so even a wild flick stays gentle, then let it glide.
    const capped = Math.max(-WHEEL.maxDegreesPerSecond * dt, Math.min(WHEEL.maxDegreesPerSecond * dt, delta));
    game.wheelAngle = (game.wheelAngle + capped + 360) % 360;
    game.wheelVelocity = capped / dt;
    lastPointerAngle = angle;
    lastMoveAt = now;
  });

  const endDrag = () => {
    dragging = false;
    canvas.classList.remove('dragging');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    hooks.wakeAudio();
    if (event.key === 'm' || event.key === 'M') { hooks.toggleMute(); return; }
    if (game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      hooks.begin();
      return;
    }
    if (game.screen === 'goodnight' && (event.key === 'r' || event.key === 'R' || event.key === 'Enter')) {
      hooks.beginAgain();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') game.keyDirection = -1;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') game.keyDirection = 1;
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      if (game.keyDirection === -1) game.keyDirection = 0;
    }
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      if (game.keyDirection === 1) game.keyDirection = 0;
    }
  });

  // Keep the design space centred when the window changes size.
  window.addEventListener('resize', () => layoutView(canvas, game));
}

export function layoutView(canvas, game) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
  const scale = Math.min(width / DESIGN.width, height / DESIGN.height);
  game.view = {
    scale,
    offsetX: (width - DESIGN.width * scale) / 2,
    offsetY: (height - DESIGN.height * scale) / 2,
  };
}

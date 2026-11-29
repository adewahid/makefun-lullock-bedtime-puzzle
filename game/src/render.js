// Everything the player sees: the dusk sky, the moon, the hills, the slow
// wheel with its twelve stars, and the closing breathing cue. Drawn fresh on
// a canvas every frame, in the 1280x800 design space; main.js letterboxes it.

import { DESIGN, PALETTE, WHEEL, TOTAL_STARS, BREATH } from './config.js';
import { starPosition, slotPosition, slotHint } from './stars.js';
import { breathRadius, isInhale } from './breath.js';

const TAU = Math.PI * 2;

// Clickable regions, in design coordinates, shared with input.js.
export const BUTTONS = {
  begin: { x: 480, y: 688, w: 320, h: 56 },
  again: { x: 480, y: 600, w: 320, h: 56 },
  sound: { x: 1130, y: 24, w: 126, h: 36 },
};

/** Draw the whole scene for the current game state. */
export function drawScene(ctx, game) {
  drawSky(ctx, game);
  drawMoon(ctx, game);
  drawFireflies(ctx, game);
  drawHills(ctx);
  if (game.screen === 'breathe' || game.screen === 'goodnight') {
    drawBreathCircle(ctx, game);
  } else {
    drawWheel(ctx, game);
  }
  // The dimming settles over the world, never over the words: text is drawn
  // after the overlay, so it stays readable even at the darkest hour.
  dimOverlay(ctx, game.brightness);
  drawHud(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game);
  if (game.screen === 'breathe') drawBreathText(ctx, game);
  if (game.screen === 'goodnight') drawGoodnight(ctx, game);
}

function dimOverlay(ctx, brightness) {
  const amount = (1 - brightness) * 0.62;
  if (amount <= 0) return;
  ctx.fillStyle = `rgba(${PALETTE.dimOverlay}, ${amount.toFixed(3)})`;
  ctx.fillRect(0, 0, DESIGN.width, DESIGN.height);
}

function drawSky(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, DESIGN.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, DESIGN.width, DESIGN.height);
  // Sleepy background stars, twinkling too slowly to startle anyone.
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173.3) % DESIGN.width;
    const y = (i * 97.7) % 420;
    const twinkle = 0.35 + 0.3 * Math.sin(game.elapsed * 0.4 + i * 1.7);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = PALETTE.star;
    const r = 1 + (i % 3) * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, game) {
  // The moon sinks a little as the stars settle, like the night going on.
  const sink = 46 * (game.settled / TOTAL_STARS);
  const x = 180;
  const y = 120 + sink;
  ctx.save();
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath();
  ctx.arc(x, y, 74, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, TAU);
  ctx.fill();
  // The crescent's shadow bite.
  ctx.fillStyle = PALETTE.skyTop;
  ctx.beginPath();
  ctx.arc(x + 20, y - 8, 40, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawFireflies(ctx, game) {
  for (let i = 0; i < 22; i += 1) {
    const seed = i * 2.399;
    const x = 120 + ((i * 211.7) % 1040) + Math.sin(game.elapsed * 0.12 + seed) * 26;
    const y = 520 + ((i * 131.3) % 190) + Math.cos(game.elapsed * 0.09 + seed * 2) * 14;
    const glow = 0.25 + 0.25 * Math.sin(game.elapsed * 0.5 + seed * 3);
    ctx.globalAlpha = Math.max(0.05, glow);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHills(ctx) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 660);
  ctx.bezierCurveTo(220, 590, 420, 690, 700, 650);
  ctx.bezierCurveTo(960, 615, 1120, 680, 1280, 640);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // A few quiet pines on the near hill.
  ctx.fillStyle = PALETTE.hillNear;
  for (const [x, h] of [[120, 66], [168, 48], [1090, 74], [1148, 52], [1196, 62]]) {
    drawPine(ctx, x, 742, h);
  }
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 730);
  ctx.bezierCurveTo(300, 690, 700, 745, 1280, 705);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
}

function drawPine(ctx, x, baseY, height) {
  const w = height * 0.42;
  ctx.beginPath();
  ctx.moveTo(x, baseY - height);
  ctx.lineTo(x - w, baseY);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawWheel(ctx, game) {
  const { centreX, centreY, radius } = WHEEL;
  const fade = game.screen === 'title' ? 0.9 : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  // The wheel's face: a deep roundel the stars travel on.
  ctx.fillStyle = PALETTE.wheelFace;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, TAU);
  ctx.fill();
  // The wooden rim, with a tick for each star's home.
  ctx.lineWidth = WHEEL.rimWidth;
  ctx.strokeStyle = PALETTE.wheelRim;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.wheelRimDark;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius - WHEEL.rimWidth, 0, TAU);
  ctx.stroke();
  // The slots: faint outlined stars waiting in the sky around the wheel.
  for (const star of game.stars) {
    const p = slotPosition(star, centreX, centreY, radius);
    const hint = star.settled ? 0 : slotHint(star, game.wheelAngle);
    if (star.settled) {
      drawStarShape(ctx, p.x, p.y, 20, PALETTE.star, 1);
      ctx.save();
      ctx.globalAlpha = 0.25 + star.glow * 0.45;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 30, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = 0.22 + hint * 0.55;
      ctx.strokeStyle = PALETTE.slot;
      ctx.lineWidth = 1.6;
      drawStarOutline(ctx, p.x, p.y, 17);
      ctx.restore();
    }
  }
  // The pieces still riding the wheel, turning with it.
  for (const star of game.stars) {
    if (star.settled) continue;
    const p = starPosition(star, game.wheelAngle, centreX, centreY, radius);
    drawStarShape(ctx, p.x, p.y, 15, PALETTE.star, 0.95);
  }
  // The hub: a small sleepy moon-face at the wheel's heart.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(centreX, centreY, 26, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.wheelFace;
  ctx.beginPath();
  ctx.arc(centreX - 8, centreY - 4, 3, 0, TAU);
  ctx.arc(centreX + 8, centreY - 4, 3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wheelFace;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centreX, centreY + 4, 9, 0.3, Math.PI - 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawStarShape(ctx, x, y, size, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  starPath(ctx, x, y, size, size * 0.45);
  ctx.fill();
  ctx.restore();
}

function drawStarOutline(ctx, x, y, size) {
  ctx.beginPath();
  starPath(ctx, x, y, size, size * 0.45);
  ctx.stroke();
}

function starPath(ctx, x, y, outer, inner) {
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawBreathCircle(ctx, game) {
  const cx = DESIGN.width / 2;
  const cy = 400;
  const radius = game.screen === 'goodnight' ? BREATH.circleSmall : breathRadius(game.breath);
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 26, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, game) {
  // Twelve quiet dots: the stars that have settled, and those still to come.
  const dotGap = 26;
  const startX = DESIGN.width / 2 - ((TOTAL_STARS - 1) * dotGap) / 2;
  for (let i = 0; i < TOTAL_STARS; i += 1) {
    ctx.save();
    ctx.globalAlpha = i < game.settled ? 1 : 0.35;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(startX + i * dotGap, 40, 5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // The sound toggle, top right.
  const s = BUTTONS.sound;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = PALETTE.textSoft;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(s.x, s.y, s.w, s.h, 18);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.muted ? 'Sound: off  (M)' : 'Sound: on  (M)', s.x + s.w / 2, s.y + s.h / 2 + 1);
  ctx.restore();
  // One quiet line at the foot of the screen, naming where the session is.
  ctx.save();
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footLine(game), DESIGN.width / 2, 772);
  ctx.restore();
}

function footLine(game) {
  if (game.screen === 'title') return 'one slow wheel · twelve stars · no score, no timer, no hurry';
  if (game.screen === 'breathe') return 'three slow breaths, then goodnight';
  if (game.screen === 'goodnight') return 'the sky is settled — sleep well';
  if (game.settled === 0) return 'drag the wheel slowly, or use ← → — a star settles when it meets its outline';
  if (game.settled < TOTAL_STARS) return 'the light is dimming · the sound is quieting · nothing to hurry for';
  return 'every star is home';
}

function drawTitle(ctx, game) {
  ctx.save();
  // A soft scrim behind the words, so the title stays readable where the
  // wheel's stars pass behind it.
  ctx.fillStyle = 'rgba(12, 16, 32, 0.55)';
  ctx.beginPath();
  ctx.roundRect(300, 92, 680, 240, 24);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '64px Georgia, serif';
  ctx.fillText('Lullock', DESIGN.width / 2, 150);
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('a slow puzzle for switching off', DESIGN.width / 2, 192);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Turn the wheel gently. When a star meets its faint outline,', DESIGN.width / 2, 250);
  ctx.fillText('it settles and stays. Settle all twelve, and the night dims', DESIGN.width / 2, 278);
  ctx.fillText('around you until three slow breaths close the day.', DESIGN.width / 2, 306);
  // The Begin button.
  const b = BUTTONS.begin;
  ctx.fillStyle = '#3a3454';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 28);
  ctx.fill();
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 28);
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Begin  —  click or press Enter', DESIGN.width / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

function drawBreathText(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '40px Georgia, serif';
  ctx.fillText(isInhale(game.breath) ? 'Breathe in…' : 'Breathe out…', DESIGN.width / 2, 170);
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(`breath ${game.breath.breath} of ${BREATH.breaths}`, DESIGN.width / 2, 210);
  ctx.restore();
}

function drawGoodnight(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '52px Georgia, serif';
  ctx.fillText('The sky is settled.', DESIGN.width / 2, 170);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = PALETTE.textSoft;
  ctx.fillText('Goodnight.', DESIGN.width / 2, 215);
  const b = BUTTONS.again;
  ctx.fillStyle = '#3a3454';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 28);
  ctx.fill();
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 28);
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Begin again  —  click or press R', DESIGN.width / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

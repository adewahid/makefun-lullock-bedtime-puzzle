// Lullock's sound, made fresh in the browser with WebAudio: a low warm pad
// that hums under the whole session, one soft chime per star that settles,
// and a slow swell that breathes with the closing cue. No audio files, no
// network, nothing loud: the pad starts only after the player's first gesture.

import { CHIME_NOTES } from './config.js';

const PAD_GAIN = 0.14;

/** A fresh sound engine; nothing sounds until start() is called by a gesture. */
export function createAudio() {
  return {
    context: null,
    master: null,
    padGain: null,
    breathGain: null,
    muted: false,
    volume: 1,
    started: false,
  };
}

/** Build the audio graph on the player's first gesture (browsers require one). */
export function startAudio(audio) {
  if (audio.started) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const context = new Ctx();
  const master = context.createGain();
  master.gain.value = audio.muted ? 0 : audio.volume * PAD_GAIN * 4;
  master.connect(context.destination);

  // The pad: two low sines a fifth apart, breathing slowly through a filter.
  const padGain = context.createGain();
  padGain.gain.value = 0.5;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  filter.connect(padGain);
  padGain.connect(master);
  for (const frequency of [110, 164.81, 220]) {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    osc.connect(filter);
    osc.start();
  }
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();

  // The breathing swell: a soft high sine whose gain follows the breath circle.
  const breathGain = context.createGain();
  breathGain.gain.value = 0;
  const breathOsc = context.createOscillator();
  breathOsc.type = 'sine';
  breathOsc.frequency.value = 330;
  breathOsc.connect(breathGain);
  breathGain.connect(master);
  breathOsc.start();

  audio.context = context;
  audio.master = master;
  audio.padGain = padGain;
  audio.breathGain = breathGain;
  audio.started = true;
}

/** Follow the dimming: the pad quiets as the scene darkens, smoothly. */
export function setVolume(audio, volume) {
  audio.volume = volume;
  if (!audio.started || !audio.master) return;
  audio.master.gain.setTargetAtTime(
    audio.muted ? 0 : volume * PAD_GAIN * 4,
    audio.context.currentTime,
    0.8,
  );
}

/** Mute or unmute everything; returns the new muted state. */
export function toggleMute(audio) {
  audio.muted = !audio.muted;
  setVolume(audio, audio.volume);
  return audio.muted;
}

/** One soft chime for a star settling: the note climbs as more stars rest. */
export function chime(audio, settledIndex) {
  if (!audio.started) return;
  const now = audio.context.currentTime;
  const frequency = CHIME_NOTES[Math.min(settledIndex, CHIME_NOTES.length - 1)];
  const gain = audio.context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.22 * audio.volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
  const osc = audio.context.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = frequency;
  const shimmer = audio.context.createOscillator();
  shimmer.type = 'triangle';
  shimmer.frequency.value = frequency * 2;
  const shimmerGain = audio.context.createGain();
  shimmerGain.gain.value = 0.25;
  osc.connect(gain);
  shimmer.connect(shimmerGain);
  shimmerGain.connect(gain);
  gain.connect(audio.master);
  osc.start(now);
  shimmer.start(now);
  osc.stop(now + 2.8);
  shimmer.stop(now + 2.8);
}

/** The swell follows the breath circle: 0 at rest, up to 1 at full inhale. */
export function setBreathSwell(audio, amount) {
  if (!audio.started || !audio.breathGain) return;
  audio.breathGain.gain.setTargetAtTime(
    audio.muted ? 0 : amount * 0.12 * audio.volume,
    audio.context.currentTime,
    0.4,
  );
}

// All sounds are generated with the Web Audio API - no audio files needed.
// The game works normally if sound is off or the browser blocks audio.
let ctx = null, master = null, musicTimer = null, armed = false, step = 0;
const state = { music: true, sfx: true, volume: 0.5 };

function ac() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = state.volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'square', vol = 0.15, slideTo = 0, delay = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

const play = (fn) => () => { if (state.sfx) fn(); };
export const sfx = {
  move: play(() => tone(180, 0.05, 'triangle', 0.06)),
  coin: play(() => { tone(880, 0.08, 'square', 0.12); tone(1320, 0.14, 'square', 0.12, 0, 0.07); }),
  detect: play(() => { tone(500, 0.18, 'sawtooth', 0.14, 220); tone(500, 0.18, 'sawtooth', 0.14, 220, 0.2); }),
  hit: play(() => tone(160, 0.3, 'sawtooth', 0.2, 50)),
  kill: play(() => tone(300, 0.15, 'square', 0.14, 90)),
  win: play(() => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'square', 0.13, 0, i * 0.14))),
  lose: play(() => [400, 300, 220, 150].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.13, 0, i * 0.18))),
  click: play(() => tone(660, 0.05, 'square', 0.07)),
};

// Looping minor-key arpeggio as background music.
const NOTES = [110, 165, 196, 165, 131, 196, 220, 196];
function startMusic() {
  stopMusic();
  if (!armed || !state.music || !ac()) return;
  musicTimer = setInterval(() => {
    const f = NOTES[step++ % NOTES.length];
    tone(f, 0.22, 'triangle', 0.09);
    if (step % 8 === 1) tone(f / 2, 0.9, 'sine', 0.08);
  }, 240);
}
function stopMusic() {
  clearInterval(musicTimer);
  musicTimer = null;
}

/** Call on the first user click (browsers only allow audio after a gesture). */
export function armAudio() {
  armed = true;
  if (state.music) startMusic();
}

export function setAudio(next) {
  Object.assign(state, next);
  if (master) master.gain.value = state.volume;
  if (!state.music) stopMusic();
  else if (armed && !musicTimer) startMusic();
}

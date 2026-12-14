// All sound is synthesised with WebAudio — no audio files. A soft plop for
// the cast, a rising blip for the bite, reel clicks while winding, a splash
// when a fish jumps, and a little chime arpeggio when a catch lands.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freqFrom, freqTo, seconds, type = 'sine', gainPeak = 0.16, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function noiseBurst(seconds, filterFreq, gainPeak = 0.2, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const frames = Math.max(1, Math.floor(ac.sampleRate * seconds));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, filterFreq * 0.3), t0 + seconds);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainPeak, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

// One entry point: the world pushes event names, main plays them here.
export function playEvent(name) {
  switch (name) {
    case 'cast': noiseBurst(0.28, 1400, 0.1); tone(520, 180, 0.22, 'sine', 0.05); break;
    case 'plop': tone(340, 90, 0.18, 'sine', 0.22); noiseBurst(0.12, 900, 0.12); break;
    case 'nibble': tone(700, 900, 0.07, 'triangle', 0.06); break;
    case 'bite': tone(880, 1320, 0.14, 'triangle', 0.18); tone(1320, 1760, 0.16, 'triangle', 0.14, 0.09); break;
    case 'hook': tone(240, 620, 0.16, 'square', 0.07); noiseBurst(0.2, 1800, 0.16); break;
    case 'reel': tone(1500, 1500, 0.03, 'square', 0.025); break;
    case 'splash': noiseBurst(0.4, 2200, 0.22); tone(300, 110, 0.25, 'sine', 0.1); break;
    case 'snap': tone(900, 120, 0.22, 'sawtooth', 0.14); noiseBurst(0.15, 3000, 0.14); break;
    case 'miss': tone(420, 240, 0.25, 'triangle', 0.1); break;
    case 'coin': tone(1180, 1180, 0.08, 'square', 0.06); tone(1560, 1560, 0.14, 'square', 0.06, 0.07); break;
    case 'catch':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.13, i * 0.09));
      noiseBurst(0.35, 1600, 0.14);
      break;
    case 'buy': tone(784, 784, 0.09, 'triangle', 0.12); tone(1046, 1046, 0.16, 'triangle', 0.12, 0.08); break;
    case 'deny': tone(220, 180, 0.18, 'square', 0.07); break;
    case 'click': tone(660, 660, 0.05, 'triangle', 0.07); break;
    case 'dayend': [392, 523, 659, 523].forEach((f, i) => tone(f, f, 0.3, 'sine', 0.11, i * 0.16)); break;
    default: break;
  }
}

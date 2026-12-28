import { KunKhmerMove } from './kunKhmerEngine';

let boxingCtx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!boxingCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) boxingCtx = new AudioCtx();
  }
  if (boxingCtx && boxingCtx.state === 'suspended') {
    boxingCtx.resume().catch(() => {});
  }
  return boxingCtx;
}

function getImpactNoise(ctx: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 0.14);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.028));
  }
  noiseBuf = buf;
  return buf;
}

/**
 * Metallic boxing ring bell chime (rings=1 for round start, rings=3 for KO/finish).
 */
export function playRingBell(enabled: boolean, rings: 1 | 2 | 3 = 1): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const base = ctx.currentTime;

  for (let r = 0; r < rings; r++) {
    const t = base + r * 0.24;
    const partials = [880, 1764, 2410, 3190];
    partials.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime((idx === 0 ? 0.18 : 0.07) / (idx + 0.5), t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + (idx === 0 ? 0.85 : 0.42));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }
}

/**
 * Synthesized leather/bone impact tailored to each Kun Khmer strike technique.
 */
export function playStrikeImpact(enabled: boolean, move: KunKhmerMove): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const isHeavy = move === 'elbow' || move === 'knee' || move === 'kick' || move === 'special';
  const startFreq = move === 'special' ? 210 : move === 'kick' ? 140 : move === 'elbow' ? 190 : 165;
  const endFreq = move === 'special' ? 38 : 48;

  // Low punch body thud
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = move === 'special' ? 'sawtooth' : 'triangle';
  osc.frequency.setValueAtTime(startFreq, t);
  osc.frequency.exponentialRampToValueAtTime(endFreq, t + (isHeavy ? 0.18 : 0.1));
  oscGain.gain.setValueAtTime(move === 'special' ? 0.28 : isHeavy ? 0.24 : 0.17, t);
  oscGain.gain.exponentialRampToValueAtTime(0.001, t + (isHeavy ? 0.22 : 0.12));

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(move === 'special' ? 950 : 620, t);
  osc.connect(lp);
  lp.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.24);

  // Crisp glove/elbow snap
  const noise = ctx.createBufferSource();
  noise.buffer = getImpactNoise(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(move === 'elbow' ? 1800 : 1100, t);
  bp.Q.setValueAtTime(1.1, t);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(isHeavy ? 0.22 : 0.13, t);
  nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(t);
  noise.stop(t + 0.13);

  // Golden Angkor Elbow chime accent
  if (move === 'special') {
    [523.25, 659.25, 1046.5].forEach((f, idx) => {
      const s = ctx.createOscillator();
      const g = ctx.createGain();
      s.type = 'triangle';
      s.frequency.setValueAtTime(f, t + idx * 0.035);
      g.gain.setValueAtTime(0.11, t + idx * 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      s.connect(g);
      g.connect(ctx.destination);
      s.start(t + idx * 0.035);
      s.stop(t + 0.48);
    });
  }
}

export function playPlayerHurt(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(130, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  gain.gain.setValueAtTime(0.2, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(340, t);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.22);
}

export function playCrowdCheer(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 1.1);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const p = i / len;
    const env = Math.sin(p * Math.PI) * (0.75 + 0.25 * Math.sin(p * 26));
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(720, t);
  bp.Q.setValueAtTime(0.6, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.11, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.08);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + 1.1);
}

/**
 * Short energetic air-whoosh layer for strike swings and quick feints.
 */
export function playStrikeWhoosh(enabled: boolean, intensity: 'light' | 'heavy' = 'light'): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;
  const dur = intensity === 'heavy' ? 0.16 : 0.09;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const p = i / len;
    data[i] = (Math.random() * 2 - 1) * Math.sin(p * Math.PI);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(intensity === 'heavy' ? 420 : 680, t);
  bp.frequency.exponentialRampToValueAtTime(intensity === 'heavy' ? 1400 : 1200, t + dur);
  bp.Q.setValueAtTime(1.4, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(intensity === 'heavy' ? 0.1 : 0.05, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + dur + 0.01);
}


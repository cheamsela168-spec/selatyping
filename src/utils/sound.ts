import { SoundProfile } from '../types/typing';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Exponentially tapered white noise for natural switch transient
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.015));
  }
  noiseBuffer = buffer;
  return buffer;
}

export interface SoundThemeMeta {
  id: SoundProfile;
  labelEn: string;
  labelKm: string;
  descEn: string;
  descKm: string;
}

export const SOUND_THEMES: SoundThemeMeta[] = [
  {
    id: 'mechanical',
    labelEn: 'Mechanical',
    labelKm: 'ក្តាចុចមេកានិច',
    descEn: 'Crisp tactile switch snap & deep housing thock',
    descKm: 'សំឡេងចុចមេកានិចច្បាស់ និងធ្ងន់ល្អ',
  },
  {
    id: 'typewriter',
    labelEn: 'Typewriter',
    labelKm: 'ម៉ាស៊ីនអង្គុលីលេខ',
    descEn: 'Vintage steel typebar strike with carriage spacebar',
    descKm: 'សំឡេងម៉ាស៊ីនអង្គុលីលេខបុរាណ',
  },
  {
    id: 'wooden',
    labelEn: 'Wooden Tap',
    labelKm: 'គោះឈើស្រទន់',
    descEn: 'Warm resonant woodblock tap with smooth decay',
    descKm: 'សំឡេងគោះឈើកក់ក្តៅ និងរលូន',
  },
  {
    id: 'digital',
    labelEn: 'Digital Click',
    labelKm: 'ចុចឌីជីថល',
    descEn: 'Clean ultra-short soft electronic click',
    descKm: 'សំឡេងចុចឌីជីថលស្រាល និងច្បាស់',
  },
  {
    id: 'soft',
    labelEn: 'Soft Touch',
    labelKm: 'ប៉ះស្រាល',
    descEn: 'Quiet cushioned key press for calm study',
    descKm: 'សំឡេងស្រាលស្ងាត់សម្រាប់ការសិក្សា',
  },
];

interface KeySoundOptions {
  profile?: SoundProfile;
  isSpace?: boolean;
  volume?: number; // 0 to 1
  errorSoundEnabled?: boolean;
}

/**
 * Synthesizes realistic keyboard switch acoustics across 5 themes:
 * - mechanical: tactile stem snap + balanced housing thock
 * - typewriter: vintage steel typebar clack + carriage thump
 * - wooden: warm resonant woodblock knock
 * - digital: clean crisp electronic micro-click
 * - soft: quiet cushioned membrane tap
 */
export function playKeySound(
  type: 'hit' | 'error' | 'complete' | 'goal' | 'pop' | 'miss',
  enabled: boolean,
  options?: KeySoundOptions
): void {
  if (!enabled) return;
  if (type === 'error' && options?.errorSoundEnabled === false) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const profile: SoundProfile = options?.profile || 'mechanical';
  const isSpace = Boolean(options?.isSpace);
  const vol = Math.max(0.05, Math.min(1, options?.volume ?? 0.8));

  if (type === 'pop') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.085);
    gain.gain.setValueAtTime(0.16 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    return;
  }

  if (type === 'miss') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.18);
    gain.gain.setValueAtTime(0.11 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
    return;
  }

  if (type === 'hit') {
    const jitter = 0.93 + Math.random() * 0.14;

    if (profile === 'wooden') {
      // Resonant warm woodblock tap
      const woodOsc = ctx.createOscillator();
      const woodGain = ctx.createGain();
      woodOsc.type = 'sine';
      const base = isSpace ? 290 : 480;
      woodOsc.frequency.setValueAtTime(base * jitter, now);
      woodOsc.frequency.exponentialRampToValueAtTime(base * 0.62, now + 0.045);
      woodGain.gain.setValueAtTime(0.22 * vol, now);
      woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      woodOsc.connect(woodGain);
      woodGain.connect(ctx.destination);
      woodOsc.start(now);
      woodOsc.stop(now + 0.06);

      // Subtle harmonic knock
      const overtone = ctx.createOscillator();
      const overtoneGain = ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime((isSpace ? 560 : 940) * jitter, now);
      overtone.frequency.exponentialRampToValueAtTime(340, now + 0.018);
      overtoneGain.gain.setValueAtTime(0.08 * vol, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      overtone.connect(overtoneGain);
      overtoneGain.connect(ctx.destination);
      overtone.start(now);
      overtone.stop(now + 0.025);
      return;
    }

    if (profile === 'digital') {
      // Soft ultra-clean digital micro-click
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'sine';
      const base = isSpace ? 660 : 1220;
      clickOsc.frequency.setValueAtTime(base * jitter, now);
      clickOsc.frequency.exponentialRampToValueAtTime(base * 0.48, now + 0.018);
      clickGain.gain.setValueAtTime(0.11 * vol, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.026);
      return;
    }

    if (profile === 'typewriter') {
      // Vintage Typewriter: crisp metal bar impact + short damped clack + platen thud
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime((isSpace ? 1900 : 4100) * jitter, now);
      hp.Q.setValueAtTime(3.2, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime((isSpace ? 0.2 : 0.28) * vol, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.019);

      noise.connect(hp);
      hp.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.025);

      const clack = ctx.createOscillator();
      const clackGain = ctx.createGain();
      clack.type = 'square';
      clack.frequency.setValueAtTime((isSpace ? 720 : 2100) * jitter, now);
      clack.frequency.exponentialRampToValueAtTime(isSpace ? 280 : 620, now + 0.015);
      clackGain.gain.setValueAtTime(0.06 * vol, now);
      clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      clack.connect(clackGain);
      clackGain.connect(ctx.destination);
      clack.start(now);
      clack.stop(now + 0.02);

      const platen = ctx.createOscillator();
      const platenGain = ctx.createGain();
      platen.type = 'triangle';
      platen.frequency.setValueAtTime((isSpace ? 135 : 220) * jitter, now + 0.004);
      platen.frequency.exponentialRampToValueAtTime(52, now + 0.042);
      platenGain.gain.setValueAtTime((isSpace ? 0.24 : 0.15) * vol, now + 0.004);
      platenGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      platen.connect(platenGain);
      platenGain.connect(ctx.destination);
      platen.start(now);
      platen.stop(now + 0.05);
      return;
    }

    // Mechanical or Soft Touch
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = profile === 'soft' ? 1300 : 2750;
    filter.frequency.setValueAtTime(
      (isSpace ? baseFreq * 0.65 : baseFreq) * jitter,
      now
    );
    filter.Q.setValueAtTime(profile === 'soft' ? 0.9 : 1.7, now);

    const noiseGain = ctx.createGain();
    const peakNoise = (profile === 'soft' ? 0.065 : 0.19) * vol;
    noiseGain.gain.setValueAtTime(peakNoise, now);
    noiseGain.gain.exponentialRampToValueAtTime(
      0.001,
      now + (profile === 'soft' ? 0.018 : 0.024)
    );

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.03);

    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = profile === 'soft' ? 'sine' : 'triangle';

    const startPitch = isSpace ? 114 : profile === 'soft' ? 138 : 192;
    const endPitch = isSpace ? 46 : profile === 'soft' ? 58 : 66;
    bodyOsc.frequency.setValueAtTime(startPitch * jitter, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(endPitch, now + 0.034);

    const bodyAmp = (isSpace ? 0.21 : profile === 'soft' ? 0.095 : 0.18) * vol;
    bodyGain.gain.setValueAtTime(bodyAmp, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.045);
    return;
  }

  if (type === 'error') {
    if (profile === 'wooden') {
      // Muted hollow wooden double-knock for typing error
      [0, 0.055].forEach((offset, idx) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 190 : 142, t);
        osc.frequency.exponentialRampToValueAtTime(84, t + 0.048);
        gain.gain.setValueAtTime((idx === 0 ? 0.16 : 0.12) * vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.052);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.058);
      });
      return;
    }

    // Crisp damped low thud for mechanical / typewriter / digital / soft error
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = profile === 'mechanical' ? 'sawtooth' : 'triangle';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(profile === 'mechanical' ? 540 : 480, now);

    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(88, now + 0.095);
    gain.gain.setValueAtTime(0.14 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    return;
  }

  if (type === 'goal') {
    // Celebratory daily goal chime (warm ascending major-9th chord arpeggio)
    const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
    return;
  }

  const notes =
    profile === 'typewriter' ? [880, 1174.66, 1396.91] : [523.25, 659.25, 783.99];
  notes.forEach((freq, idx) => {
    const t = now + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.08 * vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.28);
  });
}

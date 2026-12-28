import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Keyboard, Play, RotateCcw, Shield, Trophy, Zap } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';

interface ZombieEntity {
  id: number;
  text: string;
  typedCount: number;
  xPct: number; // starts at 96 (right), marches left to 10 (barricade)
  lane: number; // 0..3
  speed: number;
  emoji: string;
}

interface ZombieOutbreakGameProps {
  uiLang: UiLanguage;
  khmerFont: KhmerFontStyle;
  inputMode: InputMode;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  highScore: number;
  speedMultiplier?: number;
  onComplete: (
    session: SessionResult,
    charUpdates: Record<string, { hits: number; misses: number }>,
    score: number
  ) => void;
}

const KHMER_WORDS = [
  'ខ្មែរ', 'ប្រយុទ្ធ', 'កម្លាំង', 'ជ័យជំនះ', 'កាំភ្លើង', 'របង', 'ភ្លើង', 'រត់',
  'លឿន', 'សាលា', 'គ្រូ', 'ផ្ទះ', 'ទឹក', 'ដី', 'ខ្យល់', 'មេឃ',
  'ស្អាត', 'មិត្ត', 'ការពារ', 'ដំបង', 'ដាវ', 'គ្រោះថ្នាក់', 'រឹងមាំ', 'ក្លាហាន',
];

const ENGLISH_WORDS = [
  'nuke', 'shot', 'fire', 'bolt', 'wave', 'dead', 'fast', 'lock',
  'wall', 'guard', 'hero', 'bang', 'boom', 'rage', 'run', 'aim',
  'burn', 'trap', 'safe', 'hold', 'last', 'push', 'doom', 'zero',
];

const ZOMBIE_EMOJIS = ['🧟', '🧟‍♂️', '🧟‍♀️'];

export const ZombieOutbreakGame: React.FC<ZombieOutbreakGameProps> = ({
  uiLang,
  khmerFont,
  inputMode,
  soundEnabled,
  soundProfile,
  highScore,
  speedMultiplier = 1,
  onComplete,
}) => {
  const km = uiLang === 'km';
  const khmerFontClass =
    khmerFont === 'kantumruy'
      ? 'font-khmer-ui'
      : khmerFont === 'serif'
      ? 'font-khmer-serif'
      : 'font-khmer';

  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'GAME_OVER'>('MENU');
  const [poolMode, setPoolMode] = useState<PoolMode>('khmer');
  const [zombies, setZombies] = useState<ZombieEntity[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [fenceHp, setFenceHp] = useState(5);
  const [wave, setWave] = useState(1);
  const [kills, setKills] = useState(0);
  const [nukeCharge, setNukeCharge] = useState(0); // 0..100
  const [nukeFlash, setNukeFlash] = useState(false);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [activeId, setActiveId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const zombiesRef = useRef<ZombieEntity[]>([]);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const fenceHpRef = useRef(5);
  const killsRef = useRef(0);
  const nukeChargeRef = useRef(0);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const activeIdRef = useRef<number | null>(null);
  const phaseRef = useRef<'MENU' | 'PLAYING' | 'GAME_OVER'>('MENU');
  const startedAtRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const isComposingRef = useRef(false);
  const compositionHandledRef = useRef(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const spawnZombie = useCallback(() => {
    const pool = poolMode === 'khmer' ? KHMER_WORDS : ENGLISH_WORDS;
    const usedStarts = new Set(zombiesRef.current.map((z) => z.text[0]));
    let word = pool[Math.floor(Math.random() * pool.length)];
    for (let i = 0; i < 12; i++) {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      if (!usedStarts.has(candidate[0])) {
        word = candidate;
        break;
      }
    }
    const currentWave = 1 + Math.floor(killsRef.current / 6);
    const zombie: ZombieEntity = {
      id: nextIdRef.current++,
      text: word,
      typedCount: 0,
      xPct: 95,
      lane: Math.floor(Math.random() * 4),
      speed: 4.4 + Math.min(6.2, (currentWave - 1) * 0.75) + Math.random() * 1.1,
      emoji: ZOMBIE_EMOJIS[Math.floor(Math.random() * ZOMBIE_EMOJIS.length)],
    };
    zombiesRef.current = [...zombiesRef.current, zombie];
    setZombies(zombiesRef.current);
  }, [poolMode]);

  const triggerNuke = useCallback(() => {
    if (phaseRef.current !== 'PLAYING' || nukeChargeRef.current < 100) return;
    const wiped = zombiesRef.current.length;
    nukeChargeRef.current = 0;
    setNukeCharge(0);
    setNukeFlash(true);
    window.setTimeout(() => setNukeFlash(false), 500);

    if (wiped > 0) {
      killsRef.current += wiped;
      scoreRef.current += wiped * 45;
      setKills(killsRef.current);
      setScore(scoreRef.current);
      zombiesRef.current = [];
      setZombies([]);
      activeIdRef.current = null;
      setActiveId(null);
    }
    fireDailyGoalConfetti();
    playKeySound('goal', soundEnabled, { profile: soundProfile });
    inputRef.current?.focus();
  }, [soundEnabled, soundProfile]);

  const finishGame = useCallback(() => {
    if (phaseRef.current !== 'PLAYING') return;
    phaseRef.current = 'GAME_OVER';
    setPhase('GAME_OVER');

    const now = Date.now();
    const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
    const mins = Math.max(secs / 60, 1 / 60);
    const total = hitsRef.current + missesRef.current;
    const accuracy = total === 0 ? 100 : Math.round((hitsRef.current / total) * 100);

    if (scoreRef.current > highScore && scoreRef.current > 0) {
      fireDailyGoalConfetti();
      playKeySound('goal', soundEnabled, { profile: soundProfile });
    } else {
      playKeySound('miss', soundEnabled, { profile: soundProfile });
    }

    const session: SessionResult = {
      id: `zombie_outbreak_${now}`,
      lessonId: `arcade-zombie-${poolMode}`,
      lessonTitle: `Arcade: Zombie Outbreak (${poolMode})`,
      lessonTitleKm: 'ហ្គេម Zombie Outbreak',
      mode: 'arcade',
      wpm: Math.round((hitsRef.current / 5) / mins),
      cpm: Math.round(hitsRef.current / mins),
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: total,
      errorCount: missesRef.current,
      clustersCompleted: killsRef.current,
      timestamp: now,
    };
    onComplete(session, charStatsRef.current, scoreRef.current);
  }, [highScore, onComplete, poolMode, soundEnabled, soundProfile]);

  const startGame = useCallback(() => {
    zombiesRef.current = [];
    setZombies([]);
    scoreRef.current = 0;
    comboRef.current = 0;
    fenceHpRef.current = 5;
    killsRef.current = 0;
    nukeChargeRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    activeIdRef.current = null;
    charStatsRef.current = {};
    startedAtRef.current = Date.now();
    lastSpawnRef.current = Date.now();

    setScore(0);
    setCombo(0);
    setFenceHp(5);
    setWave(1);
    setKills(0);
    setNukeCharge(0);
    setHits(0);
    setMisses(0);
    setActiveId(null);
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');

    window.setTimeout(() => {
      spawnZombie();
      spawnZombie();
      inputRef.current?.focus();
    }, 60);
  }, [spawnZombie]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const msNow = Date.now();
      const currentWave = 1 + Math.floor(killsRef.current / 6);
      setWave(currentWave);

      const spawnInterval = Math.max(550, Math.round((2600 - (currentWave - 1) * 190) / speedMultiplier));
      if (msNow - lastSpawnRef.current > spawnInterval && zombiesRef.current.length < 7) {
        spawnZombie();
        lastSpawnRef.current = msNow;
      }

      let breached = 0;
      const next: ZombieEntity[] = [];
      for (const z of zombiesRef.current) {
        const xPct = z.xPct - z.speed * speedMultiplier * dt;
        if (xPct <= 11) {
          breached += 1;
          if (activeIdRef.current === z.id) {
            activeIdRef.current = null;
            setActiveId(null);
          }
        } else {
          next.push({ ...z, xPct });
        }
      }
      zombiesRef.current = next;
      setZombies(next);

      if (breached > 0) {
        fenceHpRef.current = Math.max(0, fenceHpRef.current - breached);
        comboRef.current = 0;
        setFenceHp(fenceHpRef.current);
        setCombo(0);
        playKeySound('miss', soundEnabled, { profile: soundProfile });
        if (fenceHpRef.current <= 0) {
          finishGame();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishGame, phase, soundEnabled, soundProfile, spawnZombie, speedMultiplier]);

  const handleChar = useCallback(
    (input: string) => {
      if (phaseRef.current !== 'PLAYING' || !input) return;
      const list = zombiesRef.current;
      if (list.length === 0) return;

      let target = activeIdRef.current
        ? list.find((z) => z.id === activeIdRef.current)
        : undefined;

      if (!target) {
        target = list
          .filter((z) => z.text.startsWith(input))
          .sort((a, b) => a.xPct - b.xPct)[0];
        if (target) {
          activeIdRef.current = target.id;
          setActiveId(target.id);
        }
      }

      if (!target) {
        missesRef.current += 1;
        comboRef.current = 0;
        setMisses(missesRef.current);
        setCombo(0);
        playKeySound('miss', soundEnabled, { profile: soundProfile });
        return;
      }

      const remaining = target.text.slice(target.typedCount);
      const expected = remaining[0];
      if (!expected) return;
      if (!charStatsRef.current[expected]) {
        charStatsRef.current[expected] = { hits: 0, misses: 0 };
      }

      if (remaining.startsWith(input)) {
        hitsRef.current += 1;
        charStatsRef.current[expected].hits += 1;
        setHits(hitsRef.current);
        const nextTyped = target.typedCount + input.length;

        if (nextTyped >= target.text.length) {
          killsRef.current += 1;
          comboRef.current += 1;
          const gain = 30 + comboRef.current * 5;
          scoreRef.current += gain;
          nukeChargeRef.current = Math.min(100, nukeChargeRef.current + 20);

          zombiesRef.current = list.filter((z) => z.id !== target!.id);
          setZombies(zombiesRef.current);
          setKills(killsRef.current);
          setCombo(comboRef.current);
          setScore(scoreRef.current);
          setNukeCharge(nukeChargeRef.current);
          activeIdRef.current = null;
          setActiveId(null);
          playKeySound('complete', soundEnabled, { profile: soundProfile });
        } else {
          zombiesRef.current = list.map((z) =>
            z.id === target!.id ? { ...z, typedCount: nextTyped } : z
          );
          setZombies(zombiesRef.current);
          playKeySound('hit', soundEnabled, { profile: soundProfile });
        }
      } else {
        missesRef.current += 1;
        charStatsRef.current[expected].misses += 1;
        comboRef.current = 0;
        setMisses(missesRef.current);
        setCombo(0);
        playKeySound('miss', soundEnabled, { profile: soundProfile });
      }
    },
    [soundEnabled, soundProfile]
  );

  const getCandidateTargets = useCallback(() => {
    const locked = activeIdRef.current
      ? zombiesRef.current.find((z) => z.id === activeIdRef.current)
      : undefined;
    return locked
      ? [locked.text.slice(locked.typedCount)]
      : zombiesRef.current.map((z) => z.text.slice(z.typedCount));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING') return;
    if (e.key === 'Enter' && nukeChargeRef.current >= 100) {
      e.preventDefault();
      triggerNuke();
      return;
    }
    if (inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) return;
    const candidateTargets = getCandidateTargets();
    const mapped = resolveTypingGameKeyDown({
      code: e.code,
      key: e.key,
      shiftKey: e.shiftKey,
      altKey: e.altKey,
      ctrlKey: e.ctrlKey,
      metaKey: e.metaKey,
      shiftState: e.getModifierState('Shift'),
      altGraphState: e.getModifierState('AltGraph'),
      capsLockState: e.getModifierState('CapsLock'),
      inputMode: 'automap',
      language: poolMode === 'khmer' ? 'km' : 'en',
      expectedChar: candidateTargets[0]?.[0],
      candidateTargets,
    });
    if (mapped) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: mapped, at: Date.now() };
      handleChar(mapped);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || phase !== 'PLAYING') return;
    const candidateTargets = getCandidateTargets();
    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: poolMode === 'khmer' ? 'km' : 'en',
      expectedChar: candidateTargets[0]?.[0],
      candidateTargets,
    });
    if (!resolved) return;
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      return;
    }
    if (resolved.length === 1 || candidateTargets.some((t) => t.startsWith(resolved))) {
      handleChar(resolved);
    } else {
      for (const ch of resolved) handleChar(ch);
    }
  };

  const activeZombie = useMemo(
    () => zombies.find((z) => z.id === activeId) ?? zombies.slice().sort((a, b) => a.xPct - b.xPct)[0],
    [activeId, zombies]
  );
  const nextHint = useMemo(() => {
    if (!activeZombie) return null;
    const rem = activeZombie.text.slice(activeZombie.typedCount);
    const prev = activeZombie.typedCount > 0 ? activeZombie.text[activeZombie.typedCount - 1] : undefined;
    return rem ? findNextKeystrokeHint(rem, prev, poolMode === 'khmer' ? 'km' : 'en', uiLang) : null;
  }, [activeZombie, poolMode, uiLang]);

  const accuracy = useMemo(() => {
    const t = hits + misses;
    return t === 0 ? 100 : Math.round((hits / t) * 100);
  }, [hits, misses]);

  return (
    <div
      onClick={() => phase === 'PLAYING' && inputRef.current?.focus()}
      className={`relative overflow-hidden rounded-2xl border border-emerald-900 bg-gradient-to-b from-slate-950 via-emerald-950 to-slate-900 text-white ${
        nukeFlash ? 'ring-8 ring-amber-400 brightness-150' : ''
      }`}
      style={{ minHeight: 460 }}
    >
      <input
        ref={inputRef}
        type="text"
        aria-label="Zombie Outbreak typing input"
        className="sr-only"
        onKeyDown={handleKeyDown}
        onCompositionStart={() => {
          isComposingRef.current = true;
          compositionHandledRef.current = false;
        }}
        onCompositionEnd={(e) => {
          isComposingRef.current = false;
          const data = e.data;
          if (inputRef.current) inputRef.current.value = '';
          if (!data) return;
          compositionHandledRef.current = true;
          commitImeValue(data);
        }}
        onChange={(e) => {
          if (isComposingRef.current) return;
          if (compositionHandledRef.current) {
            compositionHandledRef.current = false;
            e.target.value = '';
            return;
          }
          const val = e.target.value;
          e.target.value = '';
          commitImeValue(val);
        }}
      />

      {phase === 'MENU' && (
        <div className="flex min-h-[460px] flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-md rounded-2xl border border-emerald-700/60 bg-slate-900/90 p-7 shadow-2xl">
            <div className="mb-3 flex justify-center gap-2 text-3xl">
              <span>🧟</span>
              <span>☢️</span>
              <span>🛡️</span>
            </div>
            <h2 className="text-2xl font-bold text-emerald-300">Zombie Outbreak</h2>
            <p className="mt-2 text-sm text-slate-300">
              {km
                ? 'វាយពាក្យលើក្បាល Zombie ដើម្បីបាញ់កម្ទេចពួកវាមុនពេលវាទម្លុះរបងការពារ! សន្សំថាមពលប្រើគ្រាប់បែក Nuke ☢️ (ចុច Enter) និងប្រព័ន្ធ Wave។'
                : 'Type words above zombies before they breach your barricade! Build charge to unleash the Nuke bomb and survive endless waves.'}
            </p>
            <div className="mt-5 flex justify-center gap-2 rounded-xl bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'khmer' ? 'bg-emerald-600 text-white' : 'text-slate-300'
                }`}
              >
                {km ? 'ភាសាខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'english' ? 'bg-emerald-600 text-white' : 'text-slate-300'
                }`}
              >
                English (QWERTY)
              </button>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-500"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមការពាររបង!' : 'Start Outbreak Defense'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="relative h-[460px] w-full">
          {/* HUD */}
          <div className="absolute top-3 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-700/50 bg-slate-900/85 px-4 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-300">
                <Trophy className="h-4 w-4" />
                {score}
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-orange-400">
                <Flame className="h-4 w-4" />
                {combo}x
              </span>
              <span className="font-semibold text-emerald-300">
                Wave {wave} · {kills} {km ? 'កម្ទេច' : 'kills'} · {accuracy}%
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerNuke();
                }}
                disabled={nukeCharge < 100}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  nukeCharge >= 100
                    ? 'animate-pulse bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/40'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>☢️ NUKE {nukeCharge}%</span>
              </button>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-sky-300">
                <Shield className="h-4 w-4" />
                {fenceHp}/5
              </span>
            </div>
          </div>

          {/* Left Barricade Fence */}
          <div className="absolute top-16 bottom-12 left-[6%] z-10 flex w-6 flex-col justify-between rounded border-2 border-amber-600/80 bg-amber-900/70 py-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-1.5 w-full bg-amber-500/80" />
            ))}
          </div>

          {/* Lane lines */}
          {[0, 1, 2, 3].map((lane) => (
            <div
              key={lane}
              style={{ top: `${22 + lane * 17}%` }}
              className="pointer-events-none absolute right-0 left-[9%] h-px bg-emerald-800/40"
            />
          ))}

          {/* Marching Zombies */}
          {zombies.map((z) => {
            const isTarget = activeZombie?.id === z.id;
            const typed = z.text.slice(0, z.typedCount);
            const rest = z.text.slice(z.typedCount);
            return (
              <div
                key={z.id}
                style={{ left: `${z.xPct}%`, top: `${22 + z.lane * 17}%` }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`mb-1 rounded-md border px-2 py-0.5 text-sm font-bold whitespace-nowrap shadow ${
                      isTarget
                        ? 'border-amber-300 bg-amber-400 text-slate-950 scale-110'
                        : 'border-emerald-500/70 bg-slate-900/95 text-emerald-100'
                    }`}
                  >
                    <span className={khmerFontClass}>
                      <span className={isTarget ? 'text-rose-700 underline' : 'text-amber-300 underline'}>
                        {typed}
                      </span>
                      {rest}
                    </span>
                  </div>
                  <div className="text-3xl leading-none drop-shadow">{z.emoji}</div>
                </div>
              </div>
            );
          })}

          {nextHint && activeZombie && (
            <div className="absolute bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 rounded-lg border border-emerald-700/60 bg-slate-950/90 px-3 py-1.5 text-xs">
              <Keyboard className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {km ? 'ចុច៖' : 'Press:'}{' '}
                <strong className={khmerFontClass}>
                  {formatStandaloneGlyph(nextHint.char)}
                </strong>{' '}
                <span className="font-mono text-amber-300">
                  ({nextHint.modifier === 'shift'
                    ? `Shift+${nextHint.qwerty}`
                    : nextHint.modifier === 'altGr'
                    ? `AltGr+${nextHint.qwerty}`
                    : nextHint.qwerty})
                </span>
              </span>
            </div>
          )}
        </div>
      )}

      {phase === 'GAME_OVER' && (
        <div className="flex min-h-[460px] flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-sm rounded-2xl border border-emerald-700/60 bg-slate-900 p-7 shadow-2xl">
            <div className="text-4xl">🛡️</div>
            <h3 className="mt-2 text-2xl font-bold text-rose-400">
              {km ? 'របងត្រូវបានទម្លុះ!' : 'Barricade Breached!'}
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-800 p-3 text-xs">
              <div>
                <div className="text-slate-400">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-lg font-bold text-amber-300">{score}</div>
              </div>
              <div>
                <div className="text-slate-400">Wave</div>
                <div className="font-mono text-lg font-bold text-emerald-300">{wave}</div>
              </div>
              <div>
                <div className="text-slate-400">{km ? 'ត្រឹមត្រូវ' : 'Acc'}</div>
                <div className="font-mono text-lg font-bold text-sky-300">{accuracy}%</div>
              </div>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{km ? 'លេងម្តងទៀត' : 'Play Again'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Keyboard, Play, RotateCcw, Shield, Trophy, Zap } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';

interface EnemyPod {
  id: number;
  text: string;
  typedCount: number;
  xPct: number;
  yPct: number; // 8 -> 84 (turret shield line)
  speed: number;
}

interface LaserBeam {
  id: number;
  targetX: number;
  targetY: number;
  color: string;
}

interface ArcadeZapDefenseGameProps {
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
  'ពន្លឺ', 'រន្ទះ', 'ថាមពល', 'ផ្កាយ', 'បន្ទាយ', 'ឡាស៊ែរ', 'ការពារ', 'លឿន',
  'ខ្មែរ', 'អង្គរ', 'សាលា', 'គ្រូ', 'សិស្ស', 'មិត្ត', 'ភ្លើង', 'ខ្យល់',
  'ឈ្នះ', 'ស្អាត', 'ជោគជ័យ', 'សៀវភៅ', 'ផ្ទះ', 'ទឹក', 'មេឃ', 'រៀន',
];

const ENGLISH_WORDS = [
  'zap', 'beam', 'laser', 'bolt', 'grid', 'node', 'core', 'nova',
  'pulse', 'volt', 'arc', 'flux', 'fire', 'lock', 'code', 'wave',
  'spark', 'cyber', 'shield', 'blast', 'neon', 'sync', 'star', 'win',
];

export const ArcadeZapDefenseGame: React.FC<ArcadeZapDefenseGameProps> = ({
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
  const [pods, setPods] = useState<EnemyPod[]>([]);
  const [beams, setBeams] = useState<LaserBeam[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [shields, setShields] = useState(4);
  const [wave, setWave] = useState(1);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [activeId, setActiveId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const podsRef = useRef<EnemyPod[]>([]);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const shieldsRef = useRef(4);
  const zappedRef = useRef(0);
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

  const fireLaser = useCallback((xPct: number, yPct: number, big: boolean) => {
    const id = nextIdRef.current++;
    setBeams((prev) => [
      ...prev.slice(-6),
      { id, targetX: xPct, targetY: yPct, color: big ? '#facc15' : '#22d3ee' },
    ]);
    window.setTimeout(() => {
      setBeams((prev) => prev.filter((b) => b.id !== id));
    }, 160);
  }, []);

  const spawnPod = useCallback(() => {
    const pool = poolMode === 'khmer' ? KHMER_WORDS : ENGLISH_WORDS;
    const usedStarts = new Set(podsRef.current.map((p) => p.text[0]));
    let word = pool[Math.floor(Math.random() * pool.length)];
    for (let i = 0; i < 12; i++) {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      if (!usedStarts.has(candidate[0])) {
        word = candidate;
        break;
      }
    }
    const currentWave = 1 + Math.floor(zappedRef.current / 7);
    const pod: EnemyPod = {
      id: nextIdRef.current++,
      text: word,
      typedCount: 0,
      xPct: 12 + Math.random() * 76,
      yPct: 10,
      speed: 6.2 + Math.min(8, (currentWave - 1) * 0.9) + Math.random() * 1.3,
    };
    podsRef.current = [...podsRef.current, pod];
    setPods(podsRef.current);
  }, [poolMode]);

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
      id: `zap_defense_${now}`,
      lessonId: `arcade-zap-${poolMode}`,
      lessonTitle: `Arcade: Zap Defense (${poolMode})`,
      lessonTitleKm: 'ហ្គេម Arcade Zap Defense',
      mode: 'arcade',
      wpm: Math.round((hitsRef.current / 5) / mins),
      cpm: Math.round(hitsRef.current / mins),
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: total,
      errorCount: missesRef.current,
      clustersCompleted: zappedRef.current,
      timestamp: now,
    };
    onComplete(session, charStatsRef.current, scoreRef.current);
  }, [highScore, onComplete, poolMode, soundEnabled, soundProfile]);

  const startGame = useCallback(() => {
    podsRef.current = [];
    setPods([]);
    setBeams([]);
    scoreRef.current = 0;
    comboRef.current = 0;
    shieldsRef.current = 4;
    zappedRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    activeIdRef.current = null;
    charStatsRef.current = {};
    startedAtRef.current = Date.now();
    lastSpawnRef.current = Date.now();

    setScore(0);
    setCombo(0);
    setShields(4);
    setWave(1);
    setHits(0);
    setMisses(0);
    setActiveId(null);
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');

    window.setTimeout(() => {
      spawnPod();
      spawnPod();
      inputRef.current?.focus();
    }, 60);
  }, [spawnPod]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const msNow = Date.now();
      const currentWave = 1 + Math.floor(zappedRef.current / 7);
      setWave(currentWave);

      const spawnInterval = Math.max(550, Math.round((2400 - (currentWave - 1) * 160) / speedMultiplier));
      if (msNow - lastSpawnRef.current > spawnInterval && podsRef.current.length < 7) {
        spawnPod();
        lastSpawnRef.current = msNow;
      }

      let hitBase = 0;
      const next: EnemyPod[] = [];
      for (const p of podsRef.current) {
        const yPct = p.yPct + p.speed * speedMultiplier * dt;
        if (yPct >= 83) {
          hitBase += 1;
          if (activeIdRef.current === p.id) {
            activeIdRef.current = null;
            setActiveId(null);
          }
        } else {
          next.push({ ...p, yPct });
        }
      }
      podsRef.current = next;
      setPods(next);

      if (hitBase > 0) {
        shieldsRef.current = Math.max(0, shieldsRef.current - hitBase);
        comboRef.current = 0;
        setShields(shieldsRef.current);
        setCombo(0);
        playKeySound('miss', soundEnabled, { profile: soundProfile });
        if (shieldsRef.current <= 0) {
          finishGame();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishGame, phase, soundEnabled, soundProfile, spawnPod, speedMultiplier]);

  const handleChar = useCallback(
    (input: string) => {
      if (phaseRef.current !== 'PLAYING' || !input) return;
      const list = podsRef.current;
      if (list.length === 0) return;

      let target = activeIdRef.current
        ? list.find((p) => p.id === activeIdRef.current)
        : undefined;

      if (!target) {
        target = list
          .filter((p) => p.text.startsWith(input))
          .sort((a, b) => b.yPct - a.yPct)[0];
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
        const destroyed = nextTyped >= target.text.length;
        fireLaser(target.xPct, target.yPct, destroyed);

        if (destroyed) {
          zappedRef.current += 1;
          comboRef.current += 1;
          scoreRef.current += 30 + comboRef.current * 5;
          podsRef.current = list.filter((p) => p.id !== target!.id);
          setPods(podsRef.current);
          setCombo(comboRef.current);
          setScore(scoreRef.current);
          activeIdRef.current = null;
          setActiveId(null);
          playKeySound('complete', soundEnabled, { profile: soundProfile });
        } else {
          podsRef.current = list.map((p) =>
            p.id === target!.id ? { ...p, typedCount: nextTyped } : p
          );
          setPods(podsRef.current);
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
    [fireLaser, soundEnabled, soundProfile]
  );

  const getCandidateTargets = useCallback(() => {
    const locked = activeIdRef.current
      ? podsRef.current.find((p) => p.id === activeIdRef.current)
      : undefined;
    return locked
      ? [locked.text.slice(locked.typedCount)]
      : podsRef.current.map((p) => p.text.slice(p.typedCount));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING' || inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }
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

  const activePod = useMemo(
    () => pods.find((p) => p.id === activeId) ?? pods.slice().sort((a, b) => b.yPct - a.yPct)[0],
    [activeId, pods]
  );
  const nextHint = useMemo(() => {
    if (!activePod) return null;
    const rem = activePod.text.slice(activePod.typedCount);
    const prev = activePod.typedCount > 0 ? activePod.text[activePod.typedCount - 1] : undefined;
    return rem ? findNextKeystrokeHint(rem, prev, poolMode === 'khmer' ? 'km' : 'en', uiLang) : null;
  }, [activePod, poolMode, uiLang]);

  const accuracy = useMemo(() => {
    const t = hits + misses;
    return t === 0 ? 100 : Math.round((hits / t) * 100);
  }, [hits, misses]);

  return (
    <div
      onClick={() => phase === 'PLAYING' && inputRef.current?.focus()}
      className="relative overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#070b1a] text-white"
      style={{
        minHeight: 460,
        backgroundImage:
          'linear-gradient(rgba(34,211,238,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.06) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      <input
        ref={inputRef}
        type="text"
        aria-label="Arcade Zap Defense typing input"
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
          <div className="mx-auto max-w-md rounded-2xl border border-cyan-500/40 bg-slate-950/90 p-7 shadow-2xl">
            <div className="mb-3 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
                <Zap className="h-7 w-7" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-cyan-300">Arcade Zap Defense</h2>
            <p className="mt-2 text-sm text-slate-300">
              {km
                ? 'ការពារបន្ទាយរបស់អ្នកដោយការវាយពាក្យដែលធ្លាក់ចុះមកក្រោមដើម្បីបាញ់កាំរស្មីឡាស៊ែរបំផ្លាញពួកវា!'
                : 'Defend your base by typing falling words to lock on and blast them with high-energy laser beams!'}
            </p>
            <div className="mt-5 flex justify-center gap-2 rounded-xl bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'khmer' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                {km ? 'ភាសាខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'english' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                English (QWERTY)
              </button>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមបាញ់ឡាស៊ែរ!' : 'Launch Laser Defense'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="relative h-[460px] w-full">
          {/* HUD */}
          <div className="absolute top-3 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-slate-950/85 px-4 py-2 text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-cyan-300">
                <Trophy className="h-4 w-4 text-amber-400" />
                {score}
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-400">
                <Flame className="h-4 w-4" />
                {combo}x
              </span>
              <span className="font-semibold text-slate-300">
                Wave {wave} · {accuracy}%
              </span>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <Shield
                  key={i}
                  className={`h-4 w-4 ${
                    i < shields ? 'fill-cyan-400 text-cyan-400' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Laser beams SVG layer */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          >
            {beams.map((b) => (
              <g key={b.id}>
                <line
                  x1="50"
                  y1="88"
                  x2={b.targetX}
                  y2={b.targetY}
                  stroke={b.color}
                  strokeWidth="1.6"
                  strokeOpacity="0.45"
                />
                <line
                  x1="50"
                  y1="88"
                  x2={b.targetX}
                  y2={b.targetY}
                  stroke="#ffffff"
                  strokeWidth="0.55"
                />
                <circle cx={b.targetX} cy={b.targetY} r="2.2" fill={b.color} />
              </g>
            ))}
          </svg>

          {/* Descending enemy pods */}
          {pods.map((p) => {
            const isTarget = activePod?.id === p.id;
            const typed = p.text.slice(0, p.typedCount);
            const rest = p.text.slice(p.typedCount);
            return (
              <div
                key={p.id}
                style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className={`rounded-lg border px-3 py-1.5 text-sm font-bold whitespace-nowrap shadow-lg ${
                    isTarget
                      ? 'scale-110 border-amber-300 bg-amber-400/20 text-white shadow-amber-400/30 ring-2 ring-amber-300'
                      : 'border-cyan-400/60 bg-slate-900/90 text-cyan-100'
                  }`}
                >
                  <span className={khmerFontClass}>
                    <span className="text-amber-300 underline">{typed}</span>
                    {rest}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Shield Dome Line & Laser Turret */}
          <div className="pointer-events-none absolute right-0 bottom-12 left-0 h-px bg-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
          <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center">
            <div className="h-5 w-2 rounded-t bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,1)]" />
            <div className="flex h-7 w-14 items-center justify-center rounded-t-full border border-cyan-300 bg-cyan-950 text-[10px] font-bold text-cyan-200">
              ZAP
            </div>
          </div>

          {nextHint && activePod && (
            <div className="absolute right-4 bottom-3 z-20 inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-slate-950/90 px-3 py-1.5 text-xs">
              <Keyboard className="h-3.5 w-3.5 text-cyan-300" />
              <span>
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
          <div className="mx-auto max-w-sm rounded-2xl border border-cyan-500/40 bg-slate-950 p-7 shadow-2xl">
            <div className="text-4xl">⚡</div>
            <h3 className="mt-2 text-2xl font-bold text-cyan-300">
              {km ? 'បន្ទាយត្រូវបានវាយលុក!' : 'Defense Breached!'}
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-900 p-3 text-xs">
              <div>
                <div className="text-slate-400">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-lg font-bold text-cyan-300">{score}</div>
              </div>
              <div>
                <div className="text-slate-400">Wave</div>
                <div className="font-mono text-lg font-bold text-amber-300">{wave}</div>
              </div>
              <div>
                <div className="text-slate-400">{km ? 'ត្រឹមត្រូវ' : 'Acc'}</div>
                <div className="font-mono text-lg font-bold text-emerald-400">{accuracy}%</div>
              </div>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400"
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

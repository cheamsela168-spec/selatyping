import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Heart, Keyboard, Play, RotateCcw, Snowflake, Trophy } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';
type BalloonKind = 'normal' | 'bomb' | 'ice';

interface BalloonEntity {
  id: number;
  text: string;
  typedCount: number;
  kind: BalloonKind;
  xPct: number;
  yPct: number; // starts at 100 (bottom), floats up to 0 (top)
  speed: number;
  colorClass: string;
  swayOffset: number;
}

interface PopFx {
  id: number;
  xPct: number;
  yPct: number;
  label: string;
  color: string;
}

interface BalloonShooterGameProps {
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
  'ប៉េងប៉ោង', 'មេឃ', 'ពពក', 'ខ្យល់', 'ផ្កា', 'ព្រះអាទិត្យ', 'តារា', 'សាលា',
  'គ្រូ', 'សិស្ស', 'ទឹក', 'ភ្លើង', 'ដី', 'ខ្មែរ', 'អង្គរ', 'ផ្ទះ',
  'មិត្ត', 'សុខ', 'ល្អ', 'លឿន', 'ហោះ', 'ឈ្នះ', 'កុមារ', 'សៀវភៅ',
];

const ENGLISH_WORDS = [
  'pop', 'sky', 'wind', 'star', 'boom', 'ice', 'fly', 'glow',
  'fast', 'hero', 'jump', 'win', 'blue', 'gold', 'pink', 'mint',
  'sun', 'cloud', 'blast', 'chill', 'spark', 'focus', 'aim', 'shot',
];

const NORMAL_COLORS = [
  'from-rose-400 to-rose-600 border-rose-300',
  'from-sky-400 to-blue-600 border-sky-300',
  'from-emerald-400 to-emerald-600 border-emerald-300',
  'from-amber-400 to-orange-500 border-amber-300',
  'from-violet-400 to-purple-600 border-violet-300',
];

export const BalloonShooterGame: React.FC<BalloonShooterGameProps> = ({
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
  const [balloons, setBalloons] = useState<BalloonEntity[]>([]);
  const [fxList, setFxList] = useState<PopFx[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [freezeSecsLeft, setFreezeSecsLeft] = useState(0);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [wave, setWave] = useState(1);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const balloonsRef = useRef<BalloonEntity[]>([]);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const livesRef = useRef(3);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const poppedRef = useRef(0);
  const freezeUntilRef = useRef(0);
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

  const addFx = useCallback((xPct: number, yPct: number, label: string, color: string) => {
    const id = nextIdRef.current++;
    setFxList((prev) => [...prev.slice(-10), { id, xPct, yPct, label, color }]);
    window.setTimeout(() => {
      setFxList((prev) => prev.filter((item) => item.id !== id));
    }, 800);
  }, []);

  const spawnBalloon = useCallback(() => {
    const pool = poolMode === 'khmer' ? KHMER_WORDS : ENGLISH_WORDS;
    const activeTexts = new Set(balloonsRef.current.map((b) => b.text));
    const usedStarts = new Set(balloonsRef.current.map((b) => b.text[0]));
    let word = pool[Math.floor(Math.random() * pool.length)];
    for (let i = 0; i < 12; i++) {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      if (!activeTexts.has(candidate) && !usedStarts.has(candidate[0])) {
        word = candidate;
        break;
      }
      if (!activeTexts.has(candidate)) word = candidate;
    }

    const r = Math.random();
    const kind: BalloonKind = r < 0.14 ? 'bomb' : r < 0.27 ? 'ice' : 'normal';
    const currentWave = 1 + Math.floor(poppedRef.current / 8);
    const speed =
      (kind === 'bomb' ? 7.5 : kind === 'ice' ? 6.8 : 6.2) +
      Math.min(7.5, (currentWave - 1) * 0.9) +
      Math.random() * 1.4;

    const entity: BalloonEntity = {
      id: nextIdRef.current++,
      text: word,
      typedCount: 0,
      kind,
      xPct: 10 + Math.random() * 80,
      yPct: 104,
      speed,
      colorClass:
        kind === 'bomb'
          ? 'from-slate-800 to-slate-950 border-rose-500'
          : kind === 'ice'
          ? 'from-cyan-300 to-sky-500 border-white'
          : NORMAL_COLORS[Math.floor(Math.random() * NORMAL_COLORS.length)],
      swayOffset: Math.random() * Math.PI * 2,
    };

    balloonsRef.current = [...balloonsRef.current, entity];
    setBalloons(balloonsRef.current);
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
      id: `balloon_shooter_${now}`,
      lessonId: `arcade-balloon-shooter-${poolMode}`,
      lessonTitle: `Arcade: Balloon Shooter (${poolMode})`,
      lessonTitleKm: 'ហ្គេម Balloon Shooter',
      mode: 'arcade',
      wpm: Math.round((hitsRef.current / 5) / mins),
      cpm: Math.round(hitsRef.current / mins),
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: total,
      errorCount: missesRef.current,
      clustersCompleted: poppedRef.current,
      timestamp: now,
    };
    onComplete(session, charStatsRef.current, scoreRef.current);
  }, [highScore, onComplete, poolMode, soundEnabled, soundProfile]);

  const startGame = useCallback(() => {
    balloonsRef.current = [];
    setBalloons([]);
    setFxList([]);
    scoreRef.current = 0;
    comboRef.current = 0;
    livesRef.current = 3;
    hitsRef.current = 0;
    missesRef.current = 0;
    poppedRef.current = 0;
    freezeUntilRef.current = 0;
    activeIdRef.current = null;
    charStatsRef.current = {};
    startedAtRef.current = Date.now();
    lastSpawnRef.current = Date.now();

    setScore(0);
    setCombo(0);
    setLives(3);
    setHits(0);
    setMisses(0);
    setFreezeSecsLeft(0);
    setActiveId(null);
    setWave(1);
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');

    window.setTimeout(() => {
      spawnBalloon();
      spawnBalloon();
      inputRef.current?.focus();
    }, 60);
  }, [spawnBalloon]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const msNow = Date.now();
      const frozen = msNow < freezeUntilRef.current;
      const secsFrozen = frozen ? Math.ceil((freezeUntilRef.current - msNow) / 1000) : 0;
      setFreezeSecsLeft(secsFrozen);

      const speedMul = frozen ? 0.12 : 1;
      const currentWave = 1 + Math.floor(poppedRef.current / 8);
      setWave(currentWave);

      const spawnInterval = Math.max(600, Math.round((2600 - (currentWave - 1) * 160) / speedMultiplier));
      if (!frozen && msNow - lastSpawnRef.current > spawnInterval && balloonsRef.current.length < 7) {
        spawnBalloon();
        lastSpawnRef.current = msNow;
      }

      let lost = 0;
      const next: BalloonEntity[] = [];
      for (const b of balloonsRef.current) {
        const yPct = b.yPct - b.speed * speedMul * speedMultiplier * dt;
        if (yPct < -8) {
          if (b.kind === 'normal') {
            lost += 1;
            addFx(b.xPct, 6, km ? 'ផុត!' : 'MISSED!', '#f43f5e');
          }
          if (activeIdRef.current === b.id) {
            activeIdRef.current = null;
            setActiveId(null);
          }
        } else {
          next.push({ ...b, yPct });
        }
      }

      balloonsRef.current = next;
      setBalloons(next);

      if (lost > 0) {
        livesRef.current = Math.max(0, livesRef.current - lost);
        comboRef.current = 0;
        setLives(livesRef.current);
        setCombo(0);
        playKeySound('miss', soundEnabled, { profile: soundProfile });
        if (livesRef.current <= 0) {
          finishGame();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [addFx, finishGame, km, phase, soundEnabled, soundProfile, spawnBalloon, speedMultiplier]);

  const handleChar = useCallback(
    (input: string) => {
      if (phaseRef.current !== 'PLAYING' || !input) return;
      const list = balloonsRef.current;
      if (list.length === 0) return;

      let target = activeIdRef.current
        ? list.find((b) => b.id === activeIdRef.current)
        : undefined;

      if (!target) {
        const candidates = list
          .filter((b) => b.text.startsWith(input))
          .sort((a, b) => a.yPct - b.yPct);
        target = candidates[0];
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
          // Pop balloon!
          poppedRef.current += 1;
          comboRef.current += 1;
          setCombo(comboRef.current);
          const bonus = 25 + comboRef.current * 5;
          scoreRef.current += bonus;

          if (target.kind === 'bomb') {
            // Detonate bomb: blast up to 3 nearest balloons!
            const others = list
              .filter((b) => b.id !== target!.id)
              .sort((a, b) => Math.abs(a.yPct - target!.yPct) - Math.abs(b.yPct - target!.yPct));
            const blastedIds = new Set(others.slice(0, 3).map((b) => b.id));
            scoreRef.current += blastedIds.size * 30;
            balloonsRef.current = list.filter((b) => b.id !== target!.id && !blastedIds.has(b.id));
            addFx(target.xPct, target.yPct, `💣 BOOM! +${bonus + blastedIds.size * 30}`, '#f97316');
            playKeySound('goal', soundEnabled, { profile: soundProfile });
          } else if (target.kind === 'ice') {
            freezeUntilRef.current = Date.now() + 5000;
            setFreezeSecsLeft(5);
            balloonsRef.current = list.filter((b) => b.id !== target!.id);
            addFx(target.xPct, target.yPct, km ? '❄️ កក 5s!' : '❄️ FREEZE 5s!', '#06b6d4');
            playKeySound('complete', soundEnabled, { profile: soundProfile });
          } else {
            balloonsRef.current = list.filter((b) => b.id !== target!.id);
            addFx(target.xPct, target.yPct, `+${bonus}`, '#10b981');
            playKeySound('complete', soundEnabled, { profile: soundProfile });
          }

          setScore(scoreRef.current);
          setBalloons(balloonsRef.current);
          activeIdRef.current = null;
          setActiveId(null);
        } else {
          balloonsRef.current = list.map((b) =>
            b.id === target!.id ? { ...b, typedCount: nextTyped } : b
          );
          setBalloons(balloonsRef.current);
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
    [addFx, km, soundEnabled, soundProfile]
  );

  const getCandidateTargets = useCallback(() => {
    const locked = activeIdRef.current
      ? balloonsRef.current.find((b) => b.id === activeIdRef.current)
      : undefined;
    return locked
      ? [locked.text.slice(locked.typedCount)]
      : balloonsRef.current.map((b) => b.text.slice(b.typedCount));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING') return;
    if (e.key === 'Escape') {
      activeIdRef.current = null;
      setActiveId(null);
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

  const activeBalloon = useMemo(
    () => balloons.find((b) => b.id === activeId) ?? balloons.slice().sort((a, b) => a.yPct - b.yPct)[0],
    [activeId, balloons]
  );
  const nextHint = useMemo(() => {
    if (!activeBalloon) return null;
    const rem = activeBalloon.text.slice(activeBalloon.typedCount);
    const prev = activeBalloon.typedCount > 0 ? activeBalloon.text[activeBalloon.typedCount - 1] : undefined;
    return rem ? findNextKeystrokeHint(rem, prev, poolMode === 'khmer' ? 'km' : 'en', uiLang) : null;
  }, [activeBalloon, poolMode, uiLang]);

  const accuracy = useMemo(() => {
    const t = hits + misses;
    return t === 0 ? 100 : Math.round((hits / t) * 100);
  }, [hits, misses]);

  return (
    <div
      onClick={() => phase === 'PLAYING' && inputRef.current?.focus()}
      className={`relative overflow-hidden rounded-2xl border transition-colors ${
        freezeSecsLeft > 0
          ? 'border-cyan-300 bg-gradient-to-b from-cyan-100 via-sky-200 to-blue-200'
          : 'border-sky-200 bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100'
      }`}
      style={{ minHeight: 460 }}
    >
      <input
        ref={inputRef}
        type="text"
        aria-label="Balloon Shooter typing input"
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

      {/* Clouds backdrop */}
      <div className="pointer-events-none absolute top-10 left-[12%] h-10 w-24 rounded-full bg-white/70 blur-[1px]" />
      <div className="pointer-events-none absolute top-16 right-[14%] h-12 w-28 rounded-full bg-white/65 blur-[1px]" />
      <div className="pointer-events-none absolute top-28 left-[45%] h-9 w-20 rounded-full bg-white/50 blur-[1px]" />

      {phase === 'MENU' && (
        <div className="relative z-10 flex min-h-[460px] flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-md rounded-2xl border border-white/80 bg-white/90 p-7 shadow-lg backdrop-blur">
            <div className="mb-3 flex justify-center gap-2 text-3xl">
              <span>🎈</span>
              <span>💣</span>
              <span>❄️</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Balloon Shooter</h2>
            <p className="mt-2 text-sm text-slate-600">
              {km
                ? 'វាយពាក្យដើម្បីបាញ់ទម្លុះប៉េងប៉ោងចម្រុះពណ៌មុនពេលវាអណ្តែតផុត! រួមមានគ្រាប់បែក 💣 (បំផ្ទុះជុំវិញ) និងប៉េងប៉ោងទឹកកក ❄️ (បង្កក 5s)។'
                : 'Type words to pop colorful balloons before they float away! Includes Bomb balloons (chain blast) and Ice balloons (freeze time).'}
            </p>
            <div className="mt-5 flex justify-center gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  poolMode === 'khmer' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                {km ? 'ភាសាខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  poolMode === 'english' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                English (QWERTY)
              </button>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-rose-500"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមបាញ់ប៉េងប៉ោង!' : 'Start Balloon Shooter'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="relative h-[460px] w-full">
          {/* HUD */}
          <div className="absolute top-3 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/80 bg-white/85 px-4 py-2 text-xs backdrop-blur">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-slate-900">
                <Trophy className="h-4 w-4 text-amber-500" />
                {score}
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-orange-600">
                <Flame className="h-4 w-4" />
                {combo}x
              </span>
              <span className="font-semibold text-slate-600">
                {km ? `រលក ${wave}` : `Wave ${wave}`} · {accuracy}%
              </span>
              {freezeSecsLeft > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2 py-0.5 font-bold text-white">
                  <Snowflake className="h-3.5 w-3.5" />
                  {freezeSecsLeft}s
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${i < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-300'}`}
                />
              ))}
            </div>
          </div>

          {/* Floating Balloons */}
          {balloons.map((b) => {
            const isTarget = activeBalloon?.id === b.id;
            const typed = b.text.slice(0, b.typedCount);
            const rest = b.text.slice(b.typedCount);
            return (
              <div
                key={b.id}
                style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-transform"
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`flex min-w-[74px] flex-col items-center justify-center rounded-full border-2 bg-gradient-to-b px-3.5 py-2.5 text-white shadow-lg ${
                      b.colorClass
                    } ${isTarget ? 'scale-110 ring-4 ring-yellow-300' : ''}`}
                  >
                    {b.kind !== 'normal' && (
                      <span className="mb-0.5 text-sm leading-none">
                        {b.kind === 'bomb' ? '💣' : '❄️'}
                      </span>
                    )}
                    <span className={`${khmerFontClass} text-base font-bold leading-tight whitespace-nowrap`}>
                      <span className="text-yellow-200 underline">{typed}</span>
                      <span>{rest}</span>
                    </span>
                  </div>
                  <div className="h-6 w-px bg-slate-600/50" />
                </div>
              </div>
            );
          })}

          {/* Pop effects */}
          {fxList.map((fx) => (
            <div
              key={fx.id}
              style={{ left: `${fx.xPct}%`, top: `${fx.yPct}%`, color: fx.color }}
              className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 animate-bounce text-sm font-extrabold drop-shadow"
            >
              {fx.label}
            </div>
          ))}

          {/* Bottom Key Hint */}
          {nextHint && activeBalloon && (
            <div className="absolute bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 rounded-lg border border-white/80 bg-slate-900/85 px-3 py-1.5 text-xs text-white shadow">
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
        <div className="relative z-10 flex min-h-[460px] flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-xl">
            <div className="text-4xl">🎈</div>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {km ? 'ចប់ហ្គេម!' : 'Game Over!'}
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <div className="text-slate-500">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-lg font-bold text-rose-600">{score}</div>
              </div>
              <div>
                <div className="text-slate-500">{km ? 'រលក' : 'Wave'}</div>
                <div className="font-mono text-lg font-bold text-slate-900">{wave}</div>
              </div>
              <div>
                <div className="text-slate-500">{km ? 'ត្រឹមត្រូវ' : 'Acc'}</div>
                <div className="font-mono text-lg font-bold text-emerald-600">{accuracy}%</div>
              </div>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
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

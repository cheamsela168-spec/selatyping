import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Keyboard, Play, Rocket, RotateCcw, Trophy } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';

interface RocketRaceGameProps {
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
  'ផ្កាយ', 'ព្រះចន្ទ', 'ភព', 'មេឃ', 'អវកាស', 'លឿន', 'ហោះ', 'ឡើង',
  'ខ្មែរ', 'សាលា', 'គ្រូ', 'សិស្ស', 'អង្គរ', 'ផ្ទះ', 'ទឹក', 'ភ្លៀង',
  'ស្អាត', 'ជោគជ័យ', 'ព្យាយាម', 'មិត្ត', 'សុខ', 'ល្អ', 'ខ្ញុំ', 'រៀន',
];

const ENGLISH_WORDS = [
  'star', 'moon', 'mars', 'zoom', 'lift', 'fire', 'fast', 'nova',
  'hero', 'glow', 'warp', 'beam', 'fuel', 'orbit', 'space', 'comet',
  'boost', 'climb', 'power', 'spark', 'speed', 'focus', 'reach', 'win',
];

const GOAL_ALTITUDE = 1000;

export const RocketRaceGame: React.FC<RocketRaceGameProps> = ({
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

  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'WIN' | 'LOSE'>('MENU');
  const [poolMode, setPoolMode] = useState<PoolMode>('khmer');
  const [currentWord, setCurrentWord] = useState<string>('');
  const [typedCount, setTypedCount] = useState<number>(0);
  const [playerAlt, setPlayerAlt] = useState<number>(0);
  const [rivalAlt, setRivalAlt] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [boostFlash, setBoostFlash] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const playerAltRef = useRef<number>(0);
  const rivalAltRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const wordsRef = useRef<number>(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const startedAtRef = useRef<number>(0);
  const phaseRef = useRef<'MENU' | 'PLAYING' | 'WIN' | 'LOSE'>('MENU');
  const currentWordRef = useRef<string>('');
  const typedCountRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const pickWord = useCallback(
    (avoid?: string) => {
      const list = poolMode === 'khmer' ? KHMER_WORDS : ENGLISH_WORDS;
      let next = list[Math.floor(Math.random() * list.length)];
      for (let i = 0; i < 5 && next === avoid; i++) {
        next = list[Math.floor(Math.random() * list.length)];
      }
      return next;
    },
    [poolMode]
  );

  const finishRace = useCallback(
    (result: 'WIN' | 'LOSE') => {
      if (phaseRef.current !== 'PLAYING') return;
      phaseRef.current = result;
      setPhase(result);

      const now = Date.now();
      const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
      const mins = Math.max(secs / 60, 1 / 60);
      const total = hitsRef.current + missesRef.current;
      const accuracy = total === 0 ? 100 : Math.round((hitsRef.current / total) * 100);

      if (result === 'WIN') {
        scoreRef.current += 150;
        setScore(scoreRef.current);
        fireDailyGoalConfetti();
        playKeySound('goal', soundEnabled, { profile: soundProfile });
      } else {
        playKeySound('miss', soundEnabled, { profile: soundProfile });
      }

      const session: SessionResult = {
        id: `rocket_${now}`,
        lessonId: `arcade-rocket-${poolMode}`,
        lessonTitle: `Arcade: Rocket Race (${poolMode})`,
        lessonTitleKm: 'ហ្គេមប្រណាំងរ៉ូកែតឡើងអវកាស',
        mode: 'arcade',
        wpm: Math.round(hitsRef.current / 5 / mins),
        cpm: Math.round(hitsRef.current / mins),
        accuracy,
        elapsedSeconds: secs,
        totalKeystrokes: total,
        errorCount: missesRef.current,
        clustersCompleted: wordsRef.current,
        timestamp: now,
      };
      onComplete(session, charStatsRef.current, scoreRef.current);
    },
    [poolMode, soundEnabled, soundProfile, onComplete]
  );

  const startRace = useCallback(() => {
    playerAltRef.current = 0;
    rivalAltRef.current = 0;
    scoreRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    wordsRef.current = 0;
    charStatsRef.current = {};
    startedAtRef.current = Date.now();

    const initialWord = pickWord();
    currentWordRef.current = initialWord;
    typedCountRef.current = 0;
    comboRef.current = 0;
    setPlayerAlt(0);
    setRivalAlt(0);
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setTypedCount(0);
    setCurrentWord(initialWord);
    setPhase('PLAYING');
    phaseRef.current = 'PLAYING';
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [pickWord]);

  // Rival rocket steady climb
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      if (phaseRef.current !== 'PLAYING') return;
      rivalAltRef.current = Math.min(GOAL_ALTITUDE, rivalAltRef.current + 12 * speedMultiplier);
      setRivalAlt(rivalAltRef.current);
      if (rivalAltRef.current >= GOAL_ALTITUDE) {
        finishRace('LOSE');
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase, finishRace, speedMultiplier]);

  const handleTyped = useCallback(
    (typedStr: string) => {
      const wordNow = currentWordRef.current;
      const typedNow = typedCountRef.current;
      if (phaseRef.current !== 'PLAYING' || !wordNow || !typedStr) return;
      const remaining = wordNow.slice(typedNow);
      if (remaining.startsWith(typedStr)) {
        hitsRef.current += typedStr.length;
        setHits(hitsRef.current);
        for (const ch of Array.from(typedStr)) {
          const prev = charStatsRef.current[ch] || { hits: 0, misses: 0 };
          charStatsRef.current[ch] = { hits: prev.hits + 1, misses: prev.misses };
        }

        const nextTyped = typedNow + typedStr.length;
        if (nextTyped >= wordNow.length) {
          const nextCombo = comboRef.current + 1;
          comboRef.current = nextCombo;
          const boost = 95 + Math.min(nextCombo * 12, 60);
          playerAltRef.current = Math.min(GOAL_ALTITUDE, playerAltRef.current + boost);
          scoreRef.current += 25 + nextCombo * 5;
          wordsRef.current += 1;

          setPlayerAlt(playerAltRef.current);
          setScore(scoreRef.current);
          setCombo(nextCombo);
          typedCountRef.current = 0;
          setTypedCount(0);
          setBoostFlash(true);
          window.setTimeout(() => setBoostFlash(false), 260);
          playKeySound('pop', soundEnabled, { profile: soundProfile });

          if (playerAltRef.current >= GOAL_ALTITUDE) {
            finishRace('WIN');
          } else {
            const nextWord = pickWord(wordNow);
            currentWordRef.current = nextWord;
            setCurrentWord(nextWord);
          }
        } else {
          typedCountRef.current = nextTyped;
          setTypedCount(nextTyped);
          playKeySound('hit', soundEnabled, { profile: soundProfile });
        }
      } else {
        const expected = wordNow[typedNow];
        if (expected) {
          const prev = charStatsRef.current[expected] || { hits: 0, misses: 0 };
          charStatsRef.current[expected] = { hits: prev.hits, misses: prev.misses + 1 };
        }
        missesRef.current += 1;
        comboRef.current = 0;
        setMisses(missesRef.current);
        setCombo(0);
        playKeySound('error', soundEnabled, { profile: soundProfile });
      }
    },
    [pickWord, soundEnabled, soundProfile, finishRace]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING' || inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }
    const remaining = currentWordRef.current.slice(typedCountRef.current);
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
      language: poolMode === 'english' ? 'en' : 'km',
      expectedChar: remaining[0],
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (mapped) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: mapped, at: Date.now() };
      handleTyped(mapped);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || phase !== 'PLAYING') return;
    const remaining = currentWordRef.current.slice(typedCountRef.current);
    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: poolMode === 'english' ? 'en' : 'km',
      expectedChar: remaining[0],
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (!resolved) return;
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      return;
    }
    handleTyped(resolved);
  };

  const nextHint = useMemo(() => {
    if (!currentWord || phase !== 'PLAYING') return null;
    return findNextKeystrokeHint(
      currentWord.slice(typedCount),
      '',
      poolMode === 'english' ? 'en' : 'km',
      uiLang
    );
  }, [currentWord, typedCount, phase, poolMode, uiLang]);

  const playerPct = Math.round((playerAlt / GOAL_ALTITUDE) * 100);
  const rivalPct = Math.round((rivalAlt / GOAL_ALTITUDE) * 100);
  const accuracy = hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);

  return (
    <div
      onClick={() => {
        if (phase === 'PLAYING') inputRef.current?.focus();
      }}
      className="font-khmer-ui relative h-[470px] w-full overflow-hidden rounded-2xl border border-indigo-900 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-white select-none"
    >
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Rocket Race typing input"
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
        className="pointer-events-none fixed left-0 top-0 h-1 w-1 opacity-0"
      />

      {/* Twinkling Starfield */}
      <div className="pointer-events-none absolute inset-0">
        {[
          [8, 12], [22, 34], [38, 18], [52, 62], [68, 22], [82, 48], [91, 14],
          [15, 72], [29, 84], [46, 40], [63, 76], [77, 88], [88, 68], [35, 55],
        ].map(([x, y], i) => (
          <span
            key={i}
            style={{ left: `${x}%`, top: `${y}%` }}
            className="absolute h-1 w-1 rounded-full bg-white/70"
          />
        ))}
      </div>

      {phase === 'MENU' && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-5 rounded-2xl border border-indigo-400/30 bg-slate-900/80 p-6 backdrop-blur-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500 text-white shadow-lg">
              <Rocket className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {km ? 'ប្រណាំងរ៉ូកែតឡើងអវកាស' : 'Rocket Launch Race'}
              </h2>
              <p className="mt-1.5 text-xs text-indigo-200">
                {km
                  ? 'វាយពាក្យឱ្យបានលឿនដើម្បីបញ្ឆេះរ៉ូកែតរបស់អ្នកឡើងដល់ 1000m មុនរ៉ូកែតគូប្រកួត!'
                  : 'Type words quickly to boost your rocket to 1,000m ahead of the rival ship!'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1 rounded-xl bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  poolMode === 'khmer'
                    ? 'bg-indigo-500 text-white'
                    : 'text-indigo-200 hover:text-white'
                }`}
              >
                {km ? 'ភាសាខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  poolMode === 'english'
                    ? 'bg-indigo-500 text-white'
                    : 'text-indigo-200 hover:text-white'
                }`}
              >
                English (QWERTY)
              </button>
            </div>

            <button
              type="button"
              onClick={startRace}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg hover:bg-amber-300"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'បាញ់បង្ហោះរ៉ូកែត!' : 'Launch Rocket!'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="relative z-10 flex h-full gap-6 p-6">
          {/* Left: Vertical Altitude Race Tracks */}
          <div className="flex w-44 shrink-0 flex-col items-center justify-between rounded-2xl border border-indigo-400/20 bg-slate-900/60 px-3 py-4">
            <div className="text-[11px] font-bold text-amber-300">🌕 1000m</div>
            <div className="relative flex w-full flex-1 justify-around py-3">
              {/* Player Lane */}
              <div className="relative flex h-full w-10 flex-col items-center rounded-full bg-slate-800/80">
                <div
                  style={{ bottom: `${Math.min(88, playerPct * 0.88)}%` }}
                  className="absolute flex flex-col items-center transition-all duration-300"
                >
                  <div className={`text-2xl ${boostFlash ? 'scale-125' : ''} transition-transform`}>
                    🚀
                  </div>
                  {boostFlash && <span className="text-xs text-amber-300">🔥</span>}
                </div>
                <span className="absolute -bottom-5 text-[10px] font-semibold text-sky-300">
                  {km ? 'អ្នក' : 'YOU'}
                </span>
              </div>
              {/* Rival Lane */}
              <div className="relative flex h-full w-10 flex-col items-center rounded-full bg-slate-800/80">
                <div
                  style={{ bottom: `${Math.min(88, rivalPct * 0.88)}%` }}
                  className="absolute flex flex-col items-center transition-all duration-500"
                >
                  <div className="text-xl opacity-80">🛸</div>
                </div>
                <span className="absolute -bottom-5 text-[10px] font-semibold text-rose-300">
                  {km ? 'គូប្រកួត' : 'CPU'}
                </span>
              </div>
            </div>
            <div className="mt-4 font-mono text-[11px] text-indigo-200 tabular-nums">
              {playerAlt}m / {rivalAlt}m
            </div>
          </div>

          {/* Right: Active Word & Controls */}
          <div className="flex flex-1 flex-col justify-between">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-lg font-bold text-amber-300">
                  <Trophy className="h-4 w-4" /> {score}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-orange-400">
                  <Flame className="h-4 w-4" /> {combo}x
                </span>
              </div>
              <span className="font-mono text-indigo-200">{accuracy}%</span>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div
                className={`rounded-2xl border-2 px-10 py-7 transition-all ${
                  boostFlash
                    ? 'border-amber-400 bg-indigo-900/90 shadow-lg shadow-amber-400/20'
                    : 'border-indigo-400/40 bg-slate-900/80'
                }`}
              >
                <div
                  className={`${
                    poolMode === 'khmer' ? khmerFontClass : 'font-mono'
                  } text-5xl font-bold tracking-wide`}
                >
                  <span className="text-emerald-400">{currentWord.slice(0, typedCount)}</span>
                  <span className="text-white">{currentWord.slice(typedCount)}</span>
                </div>
              </div>

              {nextHint && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-slate-900/80 px-4 py-1.5 text-xs text-indigo-200">
                  <Keyboard className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    {km ? 'ចុច៖' : 'Key:'}{' '}
                    <strong className="text-white">{formatStandaloneGlyph(nextHint.char)}</strong>{' '}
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

            <div className="text-center text-[11px] text-indigo-300/70">
              {km ? 'រាល់ពាក្យដែលវាយត្រូវ នឹងបញ្ឆេះរ៉ូកែតឡើងខ្ពស់!' : 'Every completed word fires a thruster boost!'}
            </div>
          </div>
        </div>
      )}

      {(phase === 'WIN' || phase === 'LOSE') && (
        <div className="relative z-20 flex h-full flex-col items-center justify-center bg-slate-950/60 p-6 text-center backdrop-blur-xs">
          <div className="max-w-md space-y-5 rounded-2xl border border-indigo-400/40 bg-slate-900 p-6 shadow-2xl">
            <div className="text-4xl">{phase === 'WIN' ? '🏆🚀' : '🛸'}</div>
            <h2 className="text-2xl font-bold text-white">
              {phase === 'WIN'
                ? km
                  ? 'ឈ្នះហើយ! អ្នកដល់ព្រះចន្ទមុនគេ!'
                  : 'Victory! Moon Reached First!'
                : km
                ? 'គូប្រកួតដល់មុន! សាកល្បងម្តងទៀត!'
                : 'Rival Reached First — Try Again!'}
            </h2>
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-indigo-400/20 bg-slate-800/70 p-4">
              <div>
                <div className="text-xs text-indigo-300">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-2xl font-bold text-amber-300">{score}</div>
              </div>
              <div>
                <div className="text-xs text-indigo-300">{km ? 'កម្ពស់' : 'Altitude'}</div>
                <div className="font-mono text-2xl font-bold text-white">{playerAlt}m</div>
              </div>
              <div>
                <div className="text-xs text-indigo-300">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</div>
                <div className="font-mono text-2xl font-bold text-emerald-400">{accuracy}%</div>
              </div>
            </div>
            <p className="text-xs text-indigo-300">
              {km ? 'ពិន្ទុខ្ពស់បំផុត៖' : 'High Score:'}{' '}
              <strong className="font-mono text-white">{Math.max(highScore, score)}</strong>
            </p>
            <button
              type="button"
              onClick={startRace}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{km ? 'ប្រណាំងម្តងទៀត' : 'Race Again'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';

interface HoleSlot {
  index: number;
  char: string | null;
  golden: boolean;
  expiresAt: number;
  poppedFeedback: 'hit' | 'miss' | null;
}

interface KeyWhackGameProps {
  uiLang: UiLanguage;
  khmerFont: KhmerFontStyle;
  inputMode: InputMode;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  highScore: number;
  onComplete: (
    session: SessionResult,
    charUpdates: Record<string, { hits: number; misses: number }>,
    score: number
  ) => void;
}

const KHMER_LETTERS = [
  'ក', 'ខ', 'គ', 'ង', 'ច', 'ឆ', 'ជ', 'ញ', 'ដ', 'ថ', 'ទ', 'ន',
  'ប', 'ផ', 'ព', 'ម', 'យ', 'រ', 'ល', 'វ', 'ស', 'ហ', 'ឡ', 'អ',
];
const ENGLISH_LETTERS = [
  'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l',
  'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p',
  'z', 'x', 'c', 'v', 'b', 'n', 'm',
];

const GAME_SEC = 45;

function emptyBoard(): HoleSlot[] {
  return Array.from({ length: 9 }, (_, index) => ({
    index,
    char: null,
    golden: false,
    expiresAt: 0,
    poppedFeedback: null,
  }));
}

export const KeyWhackGame: React.FC<KeyWhackGameProps> = ({
  uiLang,
  khmerFont,
  inputMode,
  soundEnabled,
  soundProfile,
  highScore,
  onComplete,
}) => {
  const km = uiLang === 'km';
  const khmerFontClass =
    khmerFont === 'kantumruy'
      ? 'font-khmer-ui'
      : khmerFont === 'serif'
      ? 'font-khmer-serif'
      : 'font-khmer';

  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'DONE'>('MENU');
  const [poolMode, setPoolMode] = useState<PoolMode>('khmer');
  const [board, setBoard] = useState<HoleSlot[]>(emptyBoard);
  const [timeLeft, setTimeLeft] = useState<number>(GAME_SEC);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const boardRef = useRef<HoleSlot[]>(emptyBoard());
  const scoreRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const startedAtRef = useRef<number>(0);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  const finishGame = useCallback(() => {
    setPhase('DONE');
    const now = Date.now();
    const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
    const mins = Math.max(secs / 60, 1 / 60);
    const total = hitsRef.current + missesRef.current;
    const accuracy = total === 0 ? 100 : Math.round((hitsRef.current / total) * 100);

    const session: SessionResult = {
      id: `whack_${now}`,
      lessonId: `arcade-whack-${poolMode}`,
      lessonTitle: `Arcade: Key Hunt (${poolMode})`,
      lessonTitleKm: 'ហ្គេមចាប់អក្សររត់ (Key Hunt)',
      mode: 'arcade',
      wpm: Math.round(hitsRef.current / 5 / mins),
      cpm: Math.round(hitsRef.current / mins),
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: total,
      errorCount: missesRef.current,
      clustersCompleted: hitsRef.current,
      timestamp: now,
    };

    playKeySound('complete', soundEnabled, { profile: soundProfile });
    onComplete(session, charStatsRef.current, scoreRef.current);
  }, [poolMode, soundEnabled, soundProfile, onComplete]);

  const startGame = useCallback(() => {
    const fresh = emptyBoard();
    boardRef.current = fresh;
    scoreRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    charStatsRef.current = {};
    startedAtRef.current = Date.now();

    setBoard(fresh);
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(GAME_SEC);
    setPhase('PLAYING');
    setTimeout(() => inputRef.current?.focus(), 30);
  }, []);

  // Spawn & expire letters on the 3x3 board
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const pool = poolMode === 'khmer' ? KHMER_LETTERS : ENGLISH_LETTERS;

    const tick = window.setInterval(() => {
      const now = Date.now();
      let next = boardRef.current.map((slot) => {
        if (slot.char && slot.expiresAt <= now) {
          return { ...slot, char: null, golden: false, poppedFeedback: null };
        }
        return slot;
      });

      const activeCount = next.filter((s) => s.char !== null).length;
      if (activeCount < 3) {
        const emptyIndices = next.filter((s) => !s.char).map((s) => s.index);
        if (emptyIndices.length > 0) {
          const pickIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
          const usedChars = new Set(next.map((s) => s.char).filter(Boolean));
          let ch = pool[Math.floor(Math.random() * pool.length)];
          for (let i = 0; i < 6 && usedChars.has(ch); i++) {
            ch = pool[Math.floor(Math.random() * pool.length)];
          }
          const golden = Math.random() < 0.2;
          next[pickIdx] = {
            index: pickIdx,
            char: ch,
            golden,
            expiresAt: now + (golden ? 2600 : 3600),
            poppedFeedback: null,
          };
        }
      }

      boardRef.current = next;
      setBoard(next);
    }, 320);

    return () => window.clearInterval(tick);
  }, [phase, poolMode]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          queueMicrotask(() => finishGame());
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, finishGame]);

  const handleWhack = useCallback(
    (typed: string) => {
      if (phase !== 'PLAYING' || !typed) return;
      const normalized = poolMode === 'english' ? typed.toLowerCase() : typed;
      const match = boardRef.current.find((s) => s.char === normalized);

      if (match) {
        const pts = (match.golden ? 30 : 10) + Math.min(combo * 2, 20);
        scoreRef.current += pts;
        hitsRef.current += 1;
        setScore(scoreRef.current);
        setHits(hitsRef.current);
        setCombo((c) => c + 1);
        const prev = charStatsRef.current[normalized] || { hits: 0, misses: 0 };
        charStatsRef.current[normalized] = { hits: prev.hits + 1, misses: prev.misses };

        const updated = boardRef.current.map((s) =>
          s.index === match.index
            ? { ...s, char: null, golden: false, poppedFeedback: 'hit' as const }
            : s
        );
        boardRef.current = updated;
        setBoard(updated);
        window.setTimeout(() => {
          boardRef.current = boardRef.current.map((s) =>
            s.index === match.index && s.poppedFeedback === 'hit'
              ? { ...s, poppedFeedback: null }
              : s
          );
          setBoard(boardRef.current);
        }, 180);

        playKeySound('pop', soundEnabled, { profile: soundProfile });
      } else {
        missesRef.current += 1;
        setMisses(missesRef.current);
        setCombo(0);
        playKeySound('error', soundEnabled, { profile: soundProfile });
      }
    },
    [phase, poolMode, combo, soundEnabled, soundProfile]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING' || inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }
    const candidateTargets = boardRef.current
      .map((s) => s.char)
      .filter((ch): ch is string => Boolean(ch));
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
      expectedChar: candidateTargets[0],
      candidateTargets,
    });
    if (mapped) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: mapped, at: Date.now() };
      handleWhack(mapped);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || phase !== 'PLAYING') return;
    const candidateTargets = boardRef.current
      .map((s) => s.char)
      .filter((ch): ch is string => Boolean(ch));
    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: poolMode === 'english' ? 'en' : 'km',
      expectedChar: candidateTargets[0],
      candidateTargets,
    });
    if (!resolved) return;
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      return;
    }
    if (resolved.length === 1) {
      handleWhack(resolved);
    } else {
      for (const ch of resolved) handleWhack(ch);
    }
  };

  const accuracy = hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);

  return (
    <div
      onClick={() => {
        if (phase === 'PLAYING') inputRef.current?.focus();
      }}
      className="font-khmer-ui relative h-[470px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-emerald-50/60 via-white to-slate-50 select-none"
    >
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Key Hunt typing input"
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

      {phase === 'MENU' && (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {km ? 'ហ្គេមចាប់អក្សររត់ (Key Hunt)' : 'Key Hunt 3×3'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {km
                  ? 'ចុចអក្សរដែលលោតឡើងលើតារាង ៣×៣ ឱ្យបានទាន់ពេល! អក្សរពណ៌មាសផ្តល់ពិន្ទុ ៣ ដង!'
                  : 'Press the keys popping up on the 3×3 board before they vanish. Golden tiles give 3× points!'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  poolMode === 'khmer'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {km ? 'ភាសាខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  poolMode === 'english'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English (QWERTY)
              </button>
            </div>

            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមលេង ៤៥ វិនាទី' : 'Start 45s Key Hunt'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="flex h-full flex-col justify-between p-6">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center gap-1.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                <Trophy className="h-4 w-4 text-emerald-600" />
                <span>{score}</span>
              </div>
              <div className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-600 tabular-nums">
                <Flame className="h-4 w-4" />
                <span>{combo}x</span>
              </div>
              <span className="font-mono text-slate-500">
                {hits} {km ? 'ចាប់បាន' : 'hits'} · {accuracy}%
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-base font-bold tabular-nums ${
                timeLeft <= 8 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <Timer className="h-4 w-4" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-3.5">
            {board.map((slot) => (
              <div
                key={slot.index}
                className={`flex h-24 items-center justify-center rounded-2xl border-2 transition-all duration-150 ${
                  slot.poppedFeedback === 'hit'
                    ? 'scale-95 border-emerald-400 bg-emerald-100'
                    : slot.char
                    ? slot.golden
                      ? 'border-amber-400 bg-amber-50 shadow-md ring-2 ring-amber-200'
                      : 'border-emerald-300 bg-white shadow-sm'
                    : 'border-dashed border-slate-200 bg-slate-100/60'
                }`}
              >
                {slot.char ? (
                  <span
                    className={`${
                      poolMode === 'khmer' ? khmerFontClass : 'font-mono'
                    } text-4xl font-bold ${
                      slot.golden ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    {slot.char}
                  </span>
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                )}
              </div>
            ))}
          </div>

          <div className="text-center text-[11px] text-slate-400">
            {km
              ? 'ចុចគ្រាប់ចុចឱ្យត្រូវអក្សរដែលកំពុងបង្ហាញលើតារាង ៣×៣'
              : 'Press any glowing key shown on the 3×3 board'}
          </div>
        </div>
      )}

      {phase === 'DONE' && (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-5">
            <h2 className="text-2xl font-bold text-slate-900">
              {km ? 'ចប់ហ្គេមចាប់អក្សររត់!' : 'Round Complete!'}
            </h2>
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <div className="text-xs text-slate-500">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-2xl font-bold text-emerald-700">{score}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{km ? 'ចាប់បាន' : 'Hits'}</div>
                <div className="font-mono text-2xl font-bold text-slate-900">{hits}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</div>
                <div className="font-mono text-2xl font-bold text-blue-600">{accuracy}%</div>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              {km ? 'ពិន្ទុខ្ពស់បំផុត៖' : 'High Score:'}{' '}
              <strong className="font-mono text-slate-800">{Math.max(highScore, score)}</strong>
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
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

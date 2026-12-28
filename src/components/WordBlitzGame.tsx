import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Keyboard, Play, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';
import {
  isEnglishOnlyAsciiChar,
  resolveTypingGameImeInput,
  resolveTypingGameKeyDown,
} from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english' | 'mixed';

interface WordBlitzGameProps {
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

const KHMER_WORDS = [
  'ខ្ញុំ', 'សាលា', 'គ្រូ', 'សិស្ស', 'ផ្ទះ', 'មិត្ត', 'អង្គរ', 'ខ្មែរ', 'កម្ពុជា',
  'សៀវភៅ', 'ទឹក', 'ភ្លៀង', 'ថ្ងៃ', 'រៀន', 'សុខ', 'ល្អ', 'ស្អាត', 'ប្រទេស',
  'ម្ដាយ', 'ឪពុក', 'ក្មេង', 'ត្រី', 'ផ្លែឈើ', 'បន្លែ', 'ទីផ្សារ', 'ចំណេះ',
  'ភាសា', 'ក្តាចុច', 'ល្បឿន', 'ព្យាយាម', 'ជោគជ័យ', 'សាមគ្គី', 'វប្បធម៌',
  'បរិស្ថាន', 'សន្តិភាព', 'សុវត្ថិភាព', 'សប្បាយ', 'អរគុណ', 'ជម្រាបសួរ',
];

const ENGLISH_WORDS = [
  'learn', 'focus', 'speed', 'khmer', 'study', 'apple', 'river', 'smile',
  'light', 'dream', 'world', 'smart', 'build', 'write', 'music', 'green',
  'cloud', 'happy', 'magic', 'power', 'quick', 'train', 'clean', 'earth',
  'plant', 'sound', 'board', 'track', 'flash', 'score', 'bonus', 'daily',
];

const BLITZ_DURATION_SEC = 60;

export const WordBlitzGame: React.FC<WordBlitzGameProps> = ({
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
  const [currentWord, setCurrentWord] = useState<string>('');
  const [typedCount, setTypedCount] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(BLITZ_DURATION_SEC);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [wordsCleared, setWordsCleared] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [flashError, setFlashError] = useState<boolean>(false);
  const [flashSuccess, setFlashSuccess] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const scoreRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const wordsRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);
  const currentWordRef = useRef<string>('');
  const typedCountRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  const pickWord = useCallback(
    (avoid?: string) => {
      const list =
        poolMode === 'khmer'
          ? KHMER_WORDS
          : poolMode === 'english'
          ? ENGLISH_WORDS
          : [...KHMER_WORDS, ...ENGLISH_WORDS];
      let next = list[Math.floor(Math.random() * list.length)];
      for (let i = 0; i < 4 && next === avoid; i++) {
        next = list[Math.floor(Math.random() * list.length)];
      }
      return next;
    },
    [poolMode]
  );

  const finishGame = useCallback(() => {
    setPhase('DONE');
    const now = Date.now();
    const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
    const mins = Math.max(secs / 60, 1 / 60);
    const total = hitsRef.current + missesRef.current;
    const accuracy = total === 0 ? 100 : Math.round((hitsRef.current / total) * 100);
    const cpm = Math.round(hitsRef.current / mins);
    const wpm = Math.round(hitsRef.current / 5 / mins);

    const session: SessionResult = {
      id: `blitz_${now}`,
      lessonId: `arcade-blitz-${poolMode}`,
      lessonTitle: `Arcade: Speed Blitz (${poolMode})`,
      lessonTitleKm: 'ហ្គេមវាយពាក្យរហ័ស ៦០ វិនាទី',
      mode: 'arcade',
      wpm,
      cpm,
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: total,
      errorCount: missesRef.current,
      clustersCompleted: wordsRef.current,
      timestamp: now,
    };

    playKeySound('complete', soundEnabled, { profile: soundProfile });
    onComplete(session, charStatsRef.current, scoreRef.current);
  }, [poolMode, soundEnabled, soundProfile, onComplete]);

  const startGame = useCallback(() => {
    charStatsRef.current = {};
    scoreRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    wordsRef.current = 0;
    startedAtRef.current = Date.now();

    const initialWord = pickWord();
    currentWordRef.current = initialWord;
    typedCountRef.current = 0;
    comboRef.current = 0;
    setScore(0);
    setCombo(0);
    setWordsCleared(0);
    setHits(0);
    setMisses(0);
    setTypedCount(0);
    setTimeLeft(BLITZ_DURATION_SEC);
    setCurrentWord(initialWord);
    setPhase('PLAYING');
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [pickWord]);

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

  const processInput = useCallback(
    (typedStr: string) => {
      const wordNow = currentWordRef.current;
      const typedNow = typedCountRef.current;
      if (phase !== 'PLAYING' || !wordNow || !typedStr) return;
      const remaining = wordNow.slice(typedNow);
      if (remaining.startsWith(typedStr)) {
        const nextTyped = typedNow + typedStr.length;
        hitsRef.current += typedStr.length;
        setHits(hitsRef.current);
        for (const ch of Array.from(typedStr)) {
          const prev = charStatsRef.current[ch] || { hits: 0, misses: 0 };
          charStatsRef.current[ch] = { hits: prev.hits + 1, misses: prev.misses };
        }

        if (nextTyped >= wordNow.length) {
          const nextCombo = comboRef.current + 1;
          comboRef.current = nextCombo;
          const pts = 20 + Math.min(nextCombo * 5, 40) + wordNow.length * 3;
          scoreRef.current += pts;
          wordsRef.current += 1;
          setScore(scoreRef.current);
          setCombo(nextCombo);
          setWordsCleared(wordsRef.current);
          const nextWord = pickWord(wordNow);
          currentWordRef.current = nextWord;
          typedCountRef.current = 0;
          setTypedCount(0);
          setCurrentWord(nextWord);
          setFlashSuccess(true);
          window.setTimeout(() => setFlashSuccess(false), 180);
          playKeySound('pop', soundEnabled, { profile: soundProfile });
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
        setFlashError(true);
        window.setTimeout(() => setFlashError(false), 180);
        playKeySound('error', soundEnabled, { profile: soundProfile });
      }
    },
    [phase, pickWord, soundEnabled, soundProfile]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING' || inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }
    const remaining = currentWordRef.current.slice(typedCountRef.current);
    const expectedChar = remaining[0] || '';
    const isEnToken = /^[A-Za-z0-9]$/.test(expectedChar) || isEnglishOnlyAsciiChar(expectedChar);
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
      language: isEnToken ? 'en' : 'km',
      expectedChar,
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (mapped) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: mapped, at: Date.now() };
      processInput(mapped);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || phase !== 'PLAYING') return;
    const remaining = currentWordRef.current.slice(typedCountRef.current);
    const expectedChar = remaining[0] || '';
    const isEnToken = /^[A-Za-z0-9]$/.test(expectedChar) || isEnglishOnlyAsciiChar(expectedChar);
    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: isEnToken ? 'en' : 'km',
      expectedChar,
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (!resolved) return;
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      return;
    }
    processInput(resolved);
  };

  const nextHint = useMemo(() => {
    if (!currentWord || phase !== 'PLAYING') return null;
    const expected = currentWord[typedCount] || '';
    const lang = /^[A-Za-z0-9]$/.test(expected) || isEnglishOnlyAsciiChar(expected) ? 'en' : 'km';
    return findNextKeystrokeHint(currentWord.slice(typedCount), '', lang, uiLang);
  }, [currentWord, typedCount, phase, uiLang]);

  const accuracy = hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);
  const progressPct = Math.round((timeLeft / BLITZ_DURATION_SEC) * 100);

  return (
    <div
      onClick={() => {
        if (phase === 'PLAYING') inputRef.current?.focus();
      }}
      className="font-khmer-ui relative h-[470px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-blue-50/70 via-white to-slate-50 select-none"
    >
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Speed Blitz typing input"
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
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {km ? 'ហ្គេមវាយពាក្យរហ័ស (Speed Blitz)' : '60s Speed Blitz'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {km
                  ? 'វាយពាក្យដែលបង្ហាញកណ្តាលអេក្រង់ឱ្យបានច្រើនបំផុតក្នុង ៦០ វិនាទី ដើម្បីបង្កើន Combo!'
                  : 'Type as many words as you can in 60 seconds to stack huge combo bonuses!'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  ['khmer', km ? 'ភាសាខ្មែរ' : 'Khmer'],
                  ['english', 'English'],
                  ['mixed', km ? 'ចម្រុះ (ខ្មែរ + EN)' : 'Mixed'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPoolMode(id)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    poolMode === id
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមប្រកួត ៦០ វិនាទី' : 'Start 60s Blitz'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="flex h-full flex-col justify-between p-6">
          {/* HUD Bar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center gap-1.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  <Trophy className="h-4 w-4 text-blue-600" />
                  <span>{score}</span>
                </div>
                <div className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-600 tabular-nums">
                  <Flame className="h-4 w-4" />
                  <span>{combo}x</span>
                </div>
                <span className="font-mono text-slate-500">
                  {wordsCleared} {km ? 'ពាក្យ' : 'words'} · {accuracy}%
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-base font-bold tabular-nums ${
                  timeLeft <= 10
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-blue-50 text-blue-700'
                }`}
              >
                <Timer className="h-4 w-4" />
                <span>{timeLeft}s</span>
              </div>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  timeLeft <= 10 ? 'bg-rose-500' : 'bg-blue-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Active Word Stage */}
          <div className="flex flex-1 flex-col items-center justify-center">
            <div
              className={`rounded-2xl border-2 px-10 py-8 transition-colors ${
                flashError
                  ? 'border-rose-400 bg-rose-50'
                  : flashSuccess
                  ? 'border-emerald-400 bg-emerald-50'
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div
                className={`${
                  /[\u1780-\u17FF]/.test(currentWord) ? khmerFontClass : 'font-mono'
                } text-5xl font-bold tracking-wide`}
              >
                <span className="text-emerald-600">{currentWord.slice(0, typedCount)}</span>
                <span className="text-slate-900">{currentWord.slice(typedCount)}</span>
              </div>
            </div>

            <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs text-slate-600">
              <Keyboard className="h-3.5 w-3.5 text-blue-600" />
              {nextHint ? (
                <span>
                  {km ? 'គ្រាប់ចុចបន្ទាប់៖' : 'Next key:'}{' '}
                  <strong className="font-semibold text-slate-900">
                    {formatStandaloneGlyph(nextHint.char)}
                  </strong>{' '}
                  <span className="font-mono text-blue-700">
                    ({nextHint.modifier === 'shift'
                      ? `Shift+${nextHint.qwerty}`
                      : nextHint.modifier === 'altGr'
                      ? `AltGr+${nextHint.qwerty}`
                      : nextHint.qwerty})
                  </span>
                </span>
              ) : null}
            </div>
          </div>

          <div className="text-center text-[11px] text-slate-400">
            {km ? 'ចុចអក្សរឱ្យបានលឿន និងត្រឹមត្រូវដើម្បីបង្កើន Combo!' : 'Type accurately to multiply your score combo!'}
          </div>
        </div>
      )}

      {phase === 'DONE' && (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-5">
            <h2 className="text-2xl font-bold text-slate-900">
              {km ? 'ចប់ពេលប្រកួត ៦០ វិនាទី!' : 'Time’s Up!'}
            </h2>
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <div className="text-xs text-slate-500">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-2xl font-bold text-blue-700">{score}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{km ? 'ពាក្យបានវាយ' : 'Words'}</div>
                <div className="font-mono text-2xl font-bold text-slate-900">{wordsCleared}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</div>
                <div className="font-mono text-2xl font-bold text-emerald-600">{accuracy}%</div>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              {km ? 'ពិន្ទុខ្ពស់បំផុត៖' : 'High Score:'}{' '}
              <strong className="font-mono text-slate-800">{Math.max(highScore, score)}</strong>
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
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

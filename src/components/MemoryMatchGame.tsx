import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, Play, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';

interface PairCard {
  id: number;
  label: string;
  meaningKm: string;
  meaningEn: string;
  cleared: boolean;
}

interface MemoryMatchGameProps {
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

const PAIRS_KM: Omit<PairCard, 'id' | 'cleared'>[] = [
  { label: 'សាលា', meaningKm: 'School', meaningEn: 'School' },
  { label: 'គ្រូ', meaningKm: 'Teacher', meaningEn: 'Teacher' },
  { label: 'សៀវភៅ', meaningKm: 'Book', meaningEn: 'Book' },
  { label: 'ទឹក', meaningKm: 'Water', meaningEn: 'Water' },
  { label: 'ផ្ទះ', meaningKm: 'House', meaningEn: 'House' },
  { label: 'មិត្ត', meaningKm: 'Friend', meaningEn: 'Friend' },
];

const PAIRS_EN: Omit<PairCard, 'id' | 'cleared'>[] = [
  { label: 'school', meaningKm: 'សាលា', meaningEn: 'Place to learn' },
  { label: 'teacher', meaningKm: 'គ្រូ', meaningEn: 'Guides students' },
  { label: 'book', meaningKm: 'សៀវភៅ', meaningEn: 'Read stories' },
  { label: 'water', meaningKm: 'ទឹក', meaningEn: 'Clean drink' },
  { label: 'house', meaningKm: 'ផ្ទះ', meaningEn: 'Home sweet home' },
  { label: 'friend', meaningKm: 'មិត្ត', meaningEn: 'Kind classmate' },
];

function buildDeck(mode: PoolMode): PairCard[] {
  const src = mode === 'khmer' ? PAIRS_KM : PAIRS_EN;
  return [...src]
    .sort(() => Math.random() - 0.5)
    .map((p, idx) => ({ ...p, id: idx + 1, cleared: false }));
}

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({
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
  const [cards, setCards] = useState<PairCard[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [typedCount, setTypedCount] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const scoreRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);
  const cardsRef = useRef<PairCard[]>([]);
  const activeIdRef = useRef<number | null>(null);
  const typedCountRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  const activeCard = cards.find((c) => c.id === activeId && !c.cleared) || cards.find((c) => !c.cleared) || null;

  const startGame = useCallback(() => {
    const deck = buildDeck(poolMode);
    charStatsRef.current = {};
    scoreRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    startedAtRef.current = Date.now();
    cardsRef.current = deck;
    activeIdRef.current = deck[0]?.id ?? null;
    typedCountRef.current = 0;
    comboRef.current = 0;

    setCards(deck);
    setActiveId(deck[0]?.id ?? null);
    setTypedCount(0);
    setElapsedSec(0);
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setPhase('PLAYING');
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [poolMode]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const t = window.setInterval(() => {
      setElapsedSec(Math.round((Date.now() - startedAtRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(t);
  }, [phase]);

  const finishGame = useCallback(() => {
    setPhase('DONE');
    const now = Date.now();
    const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
    const mins = Math.max(secs / 60, 1 / 60);
    const total = hitsRef.current + missesRef.current;
    const accuracy = total === 0 ? 100 : Math.round((hitsRef.current / total) * 100);

    fireDailyGoalConfetti();
    playKeySound('goal', soundEnabled, { profile: soundProfile });

    const session: SessionResult = {
      id: `match_${now}`,
      lessonId: `arcade-match-${poolMode}`,
      lessonTitle: `Arcade: Word Match (${poolMode})`,
      lessonTitleKm: 'ហ្គេមផ្គូផ្គងពាក្យខ្មែរ-អង់គ្លេស',
      mode: 'arcade',
      wpm: Math.round(hitsRef.current / 5 / mins),
      cpm: Math.round(hitsRef.current / mins),
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: total,
      errorCount: missesRef.current,
      clustersCompleted: 6,
      timestamp: now,
    };
    onComplete(session, charStatsRef.current, scoreRef.current);
  }, [poolMode, soundEnabled, soundProfile, onComplete]);

  const handleTyped = useCallback(
    (typedStr: string) => {
      const currCards = cardsRef.current;
      const cardNow =
        currCards.find((c) => c.id === activeIdRef.current && !c.cleared) ||
        currCards.find((c) => !c.cleared) ||
        null;
      const typedNow = typedCountRef.current;
      if (phase !== 'PLAYING' || !cardNow || !typedStr) return;
      const remaining = cardNow.label.slice(typedNow);
      if (remaining.startsWith(typedStr)) {
        hitsRef.current += typedStr.length;
        setHits(hitsRef.current);
        for (const ch of Array.from(typedStr)) {
          const prev = charStatsRef.current[ch] || { hits: 0, misses: 0 };
          charStatsRef.current[ch] = { hits: prev.hits + 1, misses: prev.misses };
        }
        const nextTyped = typedNow + typedStr.length;
        if (nextTyped >= cardNow.label.length) {
          const nextCombo = comboRef.current + 1;
          comboRef.current = nextCombo;
          scoreRef.current += 30 + nextCombo * 10;
          setScore(scoreRef.current);
          setCombo(nextCombo);
          typedCountRef.current = 0;
          setTypedCount(0);
          playKeySound('pop', soundEnabled, { profile: soundProfile });

          const updated = currCards.map((c) => (c.id === cardNow.id ? { ...c, cleared: true } : c));
          cardsRef.current = updated;
          setCards(updated);
          const nextCard = updated.find((c) => !c.cleared);
          if (!nextCard) {
            activeIdRef.current = null;
            queueMicrotask(() => finishGame());
          } else {
            activeIdRef.current = nextCard.id;
            setActiveId(nextCard.id);
          }
        } else {
          typedCountRef.current = nextTyped;
          setTypedCount(nextTyped);
          playKeySound('hit', soundEnabled, { profile: soundProfile });
        }
      } else {
        const expected = cardNow.label[typedNow];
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
    [phase, finishGame, soundEnabled, soundProfile]
  );

  const getRemainingNow = () => {
    const currCards = cardsRef.current;
    const cardNow =
      currCards.find((c) => c.id === activeIdRef.current && !c.cleared) ||
      currCards.find((c) => !c.cleared) ||
      null;
    return cardNow ? cardNow.label.slice(typedCountRef.current) : '';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING' || inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }
    const remaining = getRemainingNow();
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
    const remaining = getRemainingNow();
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

  const clearedCount = cards.filter((c) => c.cleared).length;
  const accuracy = hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);

  return (
    <div
      onClick={() => {
        if (phase === 'PLAYING') inputRef.current?.focus();
      }}
      className="font-khmer-ui relative h-[470px] w-full overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-b from-violet-50 via-white to-slate-50 select-none"
    >
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Word Match typing input"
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
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {km ? 'ហ្គេមផ្គូផ្គងពាក្យខ្មែរ-អង់គ្លេស' : 'Word Match Challenge'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {km
                  ? 'មើលអត្ថន័យលើកាត និងវាយពាក្យដែលត្រូវគ្នាដើម្បីដោះសោរកាតទាំង ៦!'
                  : 'Read the clue on each card and type its matching word to clear all 6 cards!'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'khmer' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                {km ? 'វាយពាក្យខ្មែរ' : 'Type Khmer'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'english' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Type English
              </button>
            </div>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមផ្គូផ្គង!' : 'Start Matching!'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="flex h-full flex-col justify-between p-6">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 font-mono text-lg font-bold text-slate-900">
                <Trophy className="h-4 w-4 text-violet-600" /> {score}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-600">
                <Flame className="h-4 w-4" /> {combo}x
              </span>
              <span className="font-mono text-slate-500">
                {clearedCount} / 6 · {accuracy}%
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-violet-100 px-3 py-1 font-mono text-sm font-bold text-violet-800">
              <Timer className="h-3.5 w-3.5" /> {elapsedSec}s
            </span>
          </div>

          <div className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-3.5 sm:grid-cols-3">
            {cards.map((card) => {
              const isActive = activeCard?.id === card.id;
              return (
                <div
                  key={card.id}
                  onClick={() => {
                    if (!card.cleared) {
                      setActiveId(card.id);
                      setTypedCount(0);
                      inputRef.current?.focus();
                    }
                  }}
                  className={`flex h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition-all ${
                    card.cleared
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : isActive
                      ? 'scale-[1.03] border-violet-500 bg-white shadow-md ring-2 ring-violet-200'
                      : 'border-slate-200 bg-white/80 hover:border-violet-300'
                  }`}
                >
                  {card.cleared ? (
                    <>
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                      <span className={`${poolMode === 'khmer' ? khmerFontClass : 'font-mono'} mt-1 text-lg font-bold`}>
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-600">
                        {km ? card.meaningKm : card.meaningEn}
                      </span>
                      <span
                        className={`${
                          poolMode === 'khmer' ? khmerFontClass : 'font-mono'
                        } mt-2 text-2xl font-bold`}
                      >
                        {isActive ? (
                          <>
                            <span className="text-emerald-600">{card.label.slice(0, typedCount)}</span>
                            <span className="text-slate-900">{card.label.slice(typedCount)}</span>
                          </>
                        ) : (
                          <span className="text-slate-400">{card.label}</span>
                        )}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-center text-[11px] text-slate-400">
            {km ? 'ចុចលើកាតណាមួយ ឬវាយពាក្យលើកាតដែលមានស៊ុមពណ៌ស្វាយ' : 'Click any card or type the highlighted word to match it'}
          </div>
        </div>
      )}

      {phase === 'DONE' && (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-5">
            <h2 className="text-2xl font-bold text-slate-900">
              {km ? 'ផ្គូផ្គងបានជោគជ័យទាំង ៦ កាត!' : 'All 6 Cards Matched!'}
            </h2>
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <div className="text-xs text-slate-500">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-2xl font-bold text-violet-700">{score}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{km ? 'រយៈពេល' : 'Time'}</div>
                <div className="font-mono text-2xl font-bold text-slate-900">{elapsedSec}s</div>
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
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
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

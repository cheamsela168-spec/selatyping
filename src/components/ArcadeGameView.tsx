import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Gauge,
  Heart,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  User,
} from 'lucide-react';
import {
  isEnglishOnlyAsciiChar,
  resolveTypingGameImeInput,
  resolveTypingGameKeyDown,
} from '../data/khmerLayout';
import {
  BadgeDefinition,
  InputMode,
  KhmerFontStyle,
  SessionResult,
  SoundProfile,
  UiLanguage,
} from '../types/typing';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';
import { ArcadeZapDefenseGame } from './ArcadeZapDefenseGame';
import { BalloonShooterGame } from './BalloonShooterGame';
import { KeyWhackGame } from './KeyWhackGame';
import { KunKhmerBoxingGame } from './KunKhmerBoxingGame';
import { MarioTypingGame } from './MarioTypingGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { MonsterBattleGame } from './MonsterBattleGame';
import { RocketRaceGame } from './RocketRaceGame';
import { SoundThemePicker } from './SoundThemePicker';
import { WordBlitzGame } from './WordBlitzGame';
import { ZombieOutbreakGame } from './ZombieOutbreakGame';

type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type ArcadeVariant = 'balloon' | 'falling';
type HubGameId =
  | 'action'
  | 'blitz'
  | 'whack'
  | 'mario'
  | 'rocket'
  | 'match'
  | 'shooter'
  | 'zombie'
  | 'zap'
  | 'monster'
  | 'kun-khmer';
type WordPoolId = 'chars' | 'syllables' | 'words' | 'bilingual';
type SpeedLevel = 'slow' | 'normal' | 'fast';

interface ActiveTarget {
  id: number;
  text: string;
  typedCount: number;
  xPct: number; // 10..90
  yPct: number; // 0..100
  speedPctPerSec: number;
  swayPhase: number;
  paletteIndex: number;
}

interface BurstEffect {
  id: number;
  xPct: number;
  yPct: number;
  points: number;
  label: string;
  color: string;
  createdAt: number;
}

interface ArcadeGameViewProps {
  uiLang: UiLanguage;
  khmerFont: KhmerFontStyle;
  inputMode: InputMode;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  highScore: number;
  studentName?: string;
  onUpdatePreferences: (patch: {
    soundEnabled?: boolean;
    soundProfile?: SoundProfile;
    inputMode?: InputMode;
    studentName?: string;
  }) => void;
  onCompleteArcadeRun: (
    session: SessionResult,
    charUpdates: Record<string, { hits: number; misses: number }>,
    score: number
  ) => void;
  onPracticeWeakKeys: () => void;
  newlyUnlockedBadges?: BadgeDefinition[];
}

const POOLS: Record<WordPoolId, string[]> = {
  chars: [
    'ក', 'ខ', 'គ', 'ង', 'ច', 'ឆ', 'ជ', 'ញ',
    'ដ', 'ថ', 'ទ', 'ធ', 'ន', 'ប', 'ផ', 'ព',
    'ម', 'យ', 'រ', 'ល', 'វ', 'ស', 'ហ', 'អ',
  ],
  syllables: [
    'កា', 'សា', 'ដា', 'តា', 'គី', 'មេ', 'លី', 'ចូ',
    'រៀ', 'ដើ', 'បៅ', 'ខៃ', 'ជា', 'ទា', 'ណា', 'ហៅ',
    'ថែ', 'គុ', 'កិ', 'ឆា', 'ពូ', 'នំ', 'ផ្កា', 'ដៃ',
  ],
  words: [
    'ខ្ញុំ', 'ស្អាត', 'គ្រូ', 'សិស្ស', 'ផ្ទះ', 'ថ្ងៃ', 'ក្មេង', 'រៀន',
    'ល្អ', 'ម្ដាយ', 'ឪពុក', 'អង្គរ', 'ទឹក', 'ភ្លៀង', 'ត្រី', 'សុខ',
    'សៀវភៅ', 'សាលា', 'ស្រុក', 'មិត្ត', 'ប្រទេស', 'ខ្មែរ',
  ],
  bilingual: [
    'ខ្មែរ', 'សិស្ស', 'រៀន', 'ផ្ទះ', 'គ្រូ', 'ក្មេង', 'ល្អ', 'អង្គរ',
    'read', 'book', 'learn', 'fast', 'star', 'play', 'word', 'type',
    'sky', 'sun', 'tree', 'code',
  ],
};

const BALLOON_PALETTE = [
  { bg: '#2563EB', border: '#1D4ED8', string: '#93C5FD' }, // Royal Blue
  { bg: '#059669', border: '#047857', string: '#6EE7B7' }, // Emerald
  { bg: '#D97706', border: '#B45309', string: '#FCD34D' }, // Amber
  { bg: '#E11D48', border: '#BE123C', string: '#FDA4AF' }, // Coral Rose
  { bg: '#0284C7', border: '#0369A1', string: '#7DD3FC' }, // Sky Cyan
];

const SPEED_CONFIG: Record<SpeedLevel, { baseSpeed: number; spawnMs: number }> = {
  slow: { baseSpeed: 6.5, spawnMs: 2450 },
  normal: { baseSpeed: 10, spawnMs: 1850 },
  fast: { baseSpeed: 14.5, spawnMs: 1350 },
};

export const ArcadeGameView: React.FC<ArcadeGameViewProps> = ({
  uiLang,
  khmerFont,
  inputMode,
  soundEnabled,
  soundProfile,
  highScore,
  studentName = '',
  onUpdatePreferences,
  onCompleteArcadeRun,
  onPracticeWeakKeys,
  newlyUnlockedBadges = [],
}) => {
  const km = uiLang === 'km';
  const khmerFontClass =
    khmerFont === 'kantumruy'
      ? 'font-khmer-ui'
      : khmerFont === 'serif'
      ? 'font-khmer-serif'
      : 'font-khmer';

  const [hubGame, setHubGame] = useState<HubGameId>('action');
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [variant, setVariant] = useState<ArcadeVariant>('balloon');
  const [poolId, setPoolId] = useState<WordPoolId>('chars');
  const [speedLevel, setSpeedLevel] = useState<SpeedLevel>('normal');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [showHelperHint, setShowHelperHint] = useState<boolean>(true);

  // Live HUD state
  const [targets, setTargets] = useState<ActiveTarget[]>([]);
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [lockedId, setLockedId] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [poppedCount, setPoppedCount] = useState<number>(0);
  const [hitsCount, setHitsCount] = useState<number>(0);
  const [missesCount, setMissesCount] = useState<number>(0);
  const [wave, setWave] = useState<number>(1);
  const [lastTypedFeedback, setLastTypedFeedback] = useState<string | null>(null);

  // Refs for smooth 60fps animation loop & keyboard callbacks
  const targetsRef = useRef<ActiveTarget[]>([]);
  const lockedIdRef = useRef<number | null>(null);
  const scoreRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const maxComboRef = useRef<number>(0);
  const livesRef = useRef<number>(3);
  const poppedRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const waveRef = useRef<number>(1);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const nextIdRef = useRef<number>(1);
  const startTimeRef = useRef<number>(Date.now());
  const lastFrameRef = useRef<number>(0);
  const lastSpawnRef = useRef<number>(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  const finalizeRun = useCallback(() => {
    setGameState('GAME_OVER');
    const now = Date.now();
    const secs = Math.max(1, Math.round((now - startTimeRef.current) / 1000));
    const mins = Math.max(secs / 60, 1 / 60);
    const totalKeys = hitsRef.current + missesRef.current;
    const accuracy =
      totalKeys === 0 ? 100 : Math.round((hitsRef.current / totalKeys) * 100);
    const cpm = Math.round(hitsRef.current / mins);
    const wpm = Math.round(hitsRef.current / 5 / mins);

    const session: SessionResult = {
      id: `arcade_${now}`,
      lessonId: `arcade-${variant}-${poolId}`,
      lessonTitle:
        variant === 'balloon'
          ? `Arcade: Balloon Pop (${poolId})`
          : `Arcade: Falling Words (${poolId})`,
      lessonTitleKm:
        variant === 'balloon'
          ? 'ហ្គេមប៉េងប៉ោងអក្សរខ្មែរ'
          : 'ហ្គេមពាក្យធ្លាក់ពីលើ',
      mode: 'arcade',
      wpm,
      cpm,
      accuracy,
      elapsedSeconds: secs,
      totalKeystrokes: totalKeys,
      errorCount: missesRef.current,
      clustersCompleted: poppedRef.current,
      timestamp: now,
    };

    playKeySound('complete', soundEnabled);
    onCompleteArcadeRun(session, charStatsRef.current, scoreRef.current);
  }, [variant, poolId, soundEnabled, onCompleteArcadeRun]);

  const spawnTarget = useCallback(
    (now: number) => {
      const pool = POOLS[poolId];
      const text = pool[Math.floor(Math.random() * pool.length)];
      const cfg = SPEED_CONFIG[speedLevel];
      const waveMult = 1 + (waveRef.current - 1) * 0.14;
      const randomFactor = 0.86 + Math.random() * 0.28;

      // Avoid horizontal overlap with recent targets
      const usedXs = targetsRef.current.slice(-3).map((t) => t.xPct);
      let xPct = 14 + Math.random() * 72;
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = 14 + Math.random() * 72;
        if (usedXs.every((ux) => Math.abs(ux - candidate) > 13)) {
          xPct = candidate;
          break;
        }
      }

      const nextTarget: ActiveTarget = {
        id: nextIdRef.current++,
        text,
        typedCount: 0,
        xPct,
        yPct: variant === 'balloon' ? 96 : 6,
        speedPctPerSec: cfg.baseSpeed * waveMult * randomFactor,
        swayPhase: Math.random() * Math.PI * 2,
        paletteIndex: Math.floor(Math.random() * BALLOON_PALETTE.length),
      };

      targetsRef.current = [...targetsRef.current, nextTarget];
      setTargets(targetsRef.current);
      lastSpawnRef.current = now;
    },
    [poolId, speedLevel, variant]
  );

  const startGame = useCallback(() => {
    targetsRef.current = [];
    lockedIdRef.current = null;
    scoreRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    livesRef.current = 3;
    poppedRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    waveRef.current = 1;
    charStatsRef.current = {};

    setTargets([]);
    setBursts([]);
    setLockedId(null);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(3);
    setPoppedCount(0);
    setHitsCount(0);
    setMissesCount(0);
    setWave(1);
    setLastTypedFeedback(null);

    const now = performance.now();
    startTimeRef.current = Date.now();
    lastFrameRef.current = now;
    lastSpawnRef.current = now - 1600;
    setGameState('PLAYING');

    setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
  }, []);

  // Main 60fps Arcade Animation Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let rafId = 0;
    const maxOnScreen = speedLevel === 'slow' ? 5 : speedLevel === 'normal' ? 6 : 8;

    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const cfg = SPEED_CONFIG[speedLevel];
      const spawnInterval = Math.max(
        350,
        Math.round((cfg.spawnMs - (waveRef.current - 1) * 140) / speedMultiplier)
      );

      if (
        targetsRef.current.length === 0 ||
        (targetsRef.current.length < maxOnScreen &&
          now - lastSpawnRef.current >= spawnInterval)
      ) {
        spawnTarget(now);
      }

      let escapedCount = 0;
      const surviving: ActiveTarget[] = [];

      for (const item of targetsRef.current) {
        const nextY =
          variant === 'balloon'
            ? item.yPct - item.speedPctPerSec * speedMultiplier * dt
            : item.yPct + item.speedPctPerSec * speedMultiplier * dt;

        const escaped = variant === 'balloon' ? nextY <= 4 : nextY >= 92;
        if (escaped) {
          escapedCount++;
          if (lockedIdRef.current === item.id) {
            lockedIdRef.current = null;
            setLockedId(null);
          }
          // Record miss for first remaining char of escaped word
          const missedChar = item.text[item.typedCount] || item.text[0];
          const prev = charStatsRef.current[missedChar] || { hits: 0, misses: 0 };
          charStatsRef.current[missedChar] = {
            hits: prev.hits,
            misses: prev.misses + 1,
          };
        } else {
          surviving.push({
            ...item,
            yPct: nextY,
            swayPhase: item.swayPhase + dt * 2.1,
          });
        }
      }

      targetsRef.current = surviving;
      setTargets(surviving);

      // Clean expired pop bursts
      const cutoff = Date.now() - 650;
      setBursts((prev) => (prev.some((b) => b.createdAt < cutoff) ? prev.filter((b) => b.createdAt >= cutoff) : prev));

      if (escapedCount > 0) {
        const nextLives = Math.max(0, livesRef.current - escapedCount);
        livesRef.current = nextLives;
        setLives(nextLives);
        comboRef.current = 0;
        setCombo(0);
        missesRef.current += escapedCount;
        setMissesCount(missesRef.current);
        playKeySound('miss', soundEnabled);

        if (nextLives <= 0) {
          finalizeRun();
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    lastFrameRef.current = performance.now();
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState, speedLevel, speedMultiplier, variant, soundEnabled, spawnTarget, finalizeRun]);

  // Process typed key against active balloons/falling targets
  const processArcadeTyped = useCallback(
    (typedStr: string) => {
      if (gameState !== 'PLAYING' || !typedStr) return;

      const currentTargets = targetsRef.current;
      if (currentTargets.length === 0) return;

      // Pick locked target or find highest-danger matching target
      let target =
        lockedIdRef.current !== null
          ? currentTargets.find((t) => t.id === lockedIdRef.current) || null
          : null;

      if (!target) {
        const candidates = currentTargets.filter((t) =>
          t.text.slice(t.typedCount).startsWith(typedStr)
        );
        if (candidates.length > 0) {
          // Prioritize closest to escaping
          candidates.sort((a, b) =>
            variant === 'balloon' ? a.yPct - b.yPct : b.yPct - a.yPct
          );
          target = candidates[0];
          lockedIdRef.current = target.id;
          setLockedId(target.id);
        }
      }

      if (target && target.text.slice(target.typedCount).startsWith(typedStr)) {
        const newTypedCount = target.typedCount + typedStr.length;
        hitsRef.current += typedStr.length;
        setHitsCount(hitsRef.current);

        for (const ch of Array.from(typedStr)) {
          const prev = charStatsRef.current[ch] || { hits: 0, misses: 0 };
          charStatsRef.current[ch] = { hits: prev.hits + 1, misses: prev.misses };
        }

        setLastTypedFeedback(null);

        if (newTypedCount >= target.text.length) {
          // POP / CLEAR!
          const nextCombo = comboRef.current + 1;
          comboRef.current = nextCombo;
          setCombo(nextCombo);
          if (nextCombo > maxComboRef.current) {
            maxComboRef.current = nextCombo;
            setMaxCombo(nextCombo);
          }

          const speedMult = speedLevel === 'fast' ? 1.5 : speedLevel === 'normal' ? 1.2 : 1;
          const gained = Math.round(
            (15 * target.text.length + Math.min(nextCombo, 15) * 4) * speedMult
          );
          scoreRef.current += gained;
          setScore(scoreRef.current);

          poppedRef.current += 1;
          setPoppedCount(poppedRef.current);

          const nextWave = Math.floor(poppedRef.current / 10) + 1;
          if (nextWave !== waveRef.current) {
            waveRef.current = nextWave;
            setWave(nextWave);
          }

          const palette = BALLOON_PALETTE[target.paletteIndex % BALLOON_PALETTE.length];
          setBursts((prev) => [
            ...prev,
            {
              id: Date.now() + Math.random(),
              xPct: target!.xPct,
              yPct: target!.yPct,
              points: gained,
              label: target!.text,
              color: palette.bg,
              createdAt: Date.now(),
            },
          ]);

          targetsRef.current = currentTargets.filter((t) => t.id !== target!.id);
          setTargets(targetsRef.current);
          lockedIdRef.current = null;
          setLockedId(null);
          playKeySound('pop', soundEnabled);
        } else {
          // Partial word progress
          targetsRef.current = currentTargets.map((t) =>
            t.id === target!.id ? { ...t, typedCount: newTypedCount } : t
          );
          setTargets(targetsRef.current);
          playKeySound('hit', soundEnabled, { profile: soundProfile });
        }
      } else {
        // Wrong stroke
        comboRef.current = 0;
        setCombo(0);
        missesRef.current += 1;
        setMissesCount(missesRef.current);

        if (target) {
          const expectedCh = target.text[target.typedCount] || target.text[0];
          const prev = charStatsRef.current[expectedCh] || { hits: 0, misses: 0 };
          charStatsRef.current[expectedCh] = {
            hits: prev.hits,
            misses: prev.misses + 1,
          };
        }

        setLastTypedFeedback(formatStandaloneGlyph(typedStr));
        playKeySound('error', soundEnabled, { profile: soundProfile });
      }
    },
    [gameState, variant, speedLevel, soundEnabled, soundProfile]
  );

  // Determine which target is currently highlighted for the Helper Hint Bar
  const activeHintTarget = useMemo(() => {
    if (targets.length === 0) return null;
    if (lockedId !== null) {
      const found = targets.find((t) => t.id === lockedId);
      if (found) return found;
    }
    const sorted = [...targets].sort((a, b) =>
      variant === 'balloon' ? a.yPct - b.yPct : b.yPct - a.yPct
    );
    return sorted[0];
  }, [targets, lockedId, variant]);

  const activeHintKey = useMemo(() => {
    if (!activeHintTarget) return null;
    const rem = activeHintTarget.text.slice(activeHintTarget.typedCount);
    if (!rem) return null;
    const isAscii = /^[A-Za-z0-9]/.test(rem[0]) || isEnglishOnlyAsciiChar(rem[0]);
    const prev =
      activeHintTarget.typedCount > 0
        ? activeHintTarget.text[activeHintTarget.typedCount - 1]
        : undefined;
    return findNextKeystrokeHint(rem, prev, isAscii ? 'en' : 'km', uiLang);
  }, [activeHintTarget, uiLang]);

  const getCandidateTargets = useCallback(() => {
    const locked =
      lockedIdRef.current !== null
        ? targetsRef.current.find((t) => t.id === lockedIdRef.current)
        : undefined;
    return locked
      ? { locked, list: [locked.text.slice(locked.typedCount)] }
      : { locked: undefined, list: targetsRef.current.map((t) => t.text.slice(t.typedCount)) };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (gameState !== 'PLAYING') return;

    if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault();
      lockedIdRef.current = null;
      setLockedId(null);
      return;
    }

    if (inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }

    const { locked, list: candidateTargets } = getCandidateTargets();
    const expectedChar = (locked
      ? locked.text[locked.typedCount]
      : activeHintTarget?.text[activeHintTarget.typedCount]) || '';
    const hintTargetIsAscii =
      /^[A-Za-z0-9]$/.test(expectedChar) || isEnglishOnlyAsciiChar(expectedChar);

    const common = {
      code: e.code,
      key: e.key,
      shiftKey: e.shiftKey,
      altKey: e.altKey,
      ctrlKey: e.ctrlKey,
      metaKey: e.metaKey,
      shiftState: e.getModifierState('Shift'),
      altGraphState: e.getModifierState('AltGraph'),
      capsLockState: e.getModifierState('CapsLock'),
      inputMode: 'automap' as const,
      expectedChar,
      candidateTargets,
    };

    let resolved: string | null = null;
    if (locked || poolId !== 'bilingual') {
      resolved = resolveTypingGameKeyDown({
        ...common,
        language: hintTargetIsAscii ? 'en' : 'km',
      });
    } else {
      const kmCandidate = resolveTypingGameKeyDown({ ...common, language: 'km' });
      const enCandidate = resolveTypingGameKeyDown({ ...common, language: 'en' });
      const kmMatches = kmCandidate ? candidateTargets.some((t) => t.startsWith(kmCandidate)) : false;
      const enMatches = enCandidate ? candidateTargets.some((t) => t.startsWith(enCandidate)) : false;
      if (enMatches && !kmMatches) {
        resolved = enCandidate;
      } else if (kmMatches && !enMatches) {
        resolved = kmCandidate;
      } else {
        resolved = hintTargetIsAscii ? enCandidate || kmCandidate : kmCandidate || enCandidate;
      }
    }

    if (resolved) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: resolved, at: Date.now() };
      processArcadeTyped(resolved);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || gameState !== 'PLAYING') return;
    const { locked, list: candidateTargets } = getCandidateTargets();
    const expectedChar = (locked
      ? locked.text[locked.typedCount]
      : activeHintTarget?.text[activeHintTarget.typedCount]) || '';
    const hintTargetIsAscii =
      /^[A-Za-z0-9]$/.test(expectedChar) || isEnglishOnlyAsciiChar(expectedChar);

    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: hintTargetIsAscii ? 'en' : 'km',
      expectedChar,
      candidateTargets,
    });
    if (!resolved) return;
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      return;
    }
    if (resolved.length === 1 || candidateTargets.some((t) => t.startsWith(resolved))) {
      processArcadeTyped(resolved);
    } else {
      for (const ch of resolved) processArcadeTyped(ch);
    }
  };

  const liveAccuracy = useMemo(() => {
    const tot = hitsCount + missesCount;
    if (tot === 0) return 100;
    return Math.round((hitsCount / tot) * 100);
  }, [hitsCount, missesCount]);

  return (
    <div className="font-khmer-ui space-y-5">
      {/* 12-Game Arcade Hub Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                id: 'balloon' as const,
                hub: 'action' as const,
                label: km ? 'ប៉េងប៉ោង' : 'Balloon Pop',
              },
              {
                id: 'falling' as const,
                hub: 'action' as const,
                label: km ? 'ពាក្យធ្លាក់' : 'Falling Words',
              },
              {
                id: 'blitz' as const,
                hub: 'blitz' as const,
                label: km ? 'វាយពាក្យរហ័ស 60s' : 'Speed Blitz 60s',
              },
              {
                id: 'whack' as const,
                hub: 'whack' as const,
                label: km ? 'ចាប់អក្សររត់ 3×3' : 'Key Hunt 3×3',
              },
              {
                id: 'mario' as const,
                hub: 'mario' as const,
                label: km ? 'Mario ខ្មែរ' : 'Mario Khmer',
              },
              {
                id: 'rocket' as const,
                hub: 'rocket' as const,
                label: km ? 'រ៉ូកែតអវកាស' : 'Rocket Race',
              },
              {
                id: 'match' as const,
                hub: 'match' as const,
                label: km ? 'ផ្គូផ្គងពាក្យ' : 'Word Match',
              },
              {
                id: 'shooter' as const,
                hub: 'shooter' as const,
                label: 'Balloon Shooter',
              },
              {
                id: 'zombie' as const,
                hub: 'zombie' as const,
                label: 'Zombie Outbreak',
              },
              {
                id: 'zap' as const,
                hub: 'zap' as const,
                label: 'Arcade Zap Defense',
              },
              {
                id: 'monster' as const,
                hub: 'monster' as const,
                label: km ? 'ប្រយុទ្ធបិសាច' : 'Monster Battle',
              },
              {
                id: 'kun-khmer' as const,
                hub: 'kun-khmer' as const,
                label: km ? 'ប្រដាល់គុនខ្មែរ' : 'Kun Khmer Boxing',
              },
            ]
          ).map((item) => {
            const active =
              item.hub === 'action'
                ? hubGame === 'action' && variant === item.id
                : hubGame === item.hub;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.hub === 'action') {
                    setHubGame('action');
                    setVariant(item.id);
                    if (gameState === 'PLAYING') setGameState('MENU');
                  } else {
                    setHubGame(item.hub);
                    if (gameState === 'PLAYING') setGameState('MENU');
                  }
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-800"
            role="group"
            aria-label={km ? 'ល្បឿនហ្គេម' : 'Game speed'}
          >
            <Gauge className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            {([0.5, 1, 1.5, 2, 3] as const).map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => setSpeedMultiplier(mult)}
                className={`rounded-md px-2 py-1 font-mono font-bold transition-colors ${
                  speedMultiplier === mult
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {mult}X
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 focus-within:border-blue-400 focus-within:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:focus-within:border-sky-400 dark:focus-within:bg-slate-800">
            <User className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            <input
              type="text"
              value={studentName}
              onChange={(e) => onUpdatePreferences({ studentName: e.target.value })}
              placeholder={km ? 'ឈ្មោះអ្នកវាយ...' : 'Typist name...'}
              aria-label={km ? 'ឈ្មោះអ្នកវាយ' : 'Typist name'}
              className="w-28 bg-transparent font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none sm:w-32 dark:text-slate-100"
            />
          </label>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Trophy className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
            <span>{km ? 'ពិន្ទុខ្ពស់បំផុត' : 'Best'}:</span>
            <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
              {Math.max(highScore, score)}
            </span>
          </div>
        </div>
      </div>

      {hubGame === 'blitz' ? (
        <WordBlitzGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'whack' ? (
        <KeyWhackGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'mario' ? (
        <MarioTypingGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'rocket' ? (
        <RocketRaceGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'match' ? (
        <MemoryMatchGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'shooter' ? (
        <BalloonShooterGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'zombie' ? (
        <ZombieOutbreakGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'zap' ? (
        <ArcadeZapDefenseGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'monster' ? (
        <MonsterBattleGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : hubGame === 'kun-khmer' ? (
        <KunKhmerBoxingGame
          uiLang={uiLang}
          khmerFont={khmerFont}
          inputMode={inputMode}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          highScore={highScore}
          speedMultiplier={speedMultiplier}
          onComplete={onCompleteArcadeRun}
        />
      ) : (
        <>
      {/* Top Arcade Toolbar & HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">{km ? 'ពិន្ទុ' : 'Score'}</div>
            <div className="font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {score}
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <div>
            <div className="text-slate-500 dark:text-slate-400">{km ? 'ជាប់គ្នា (Combo)' : 'Combo'}</div>
            <div className="inline-flex items-center gap-1 font-mono text-xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
              <Flame className="h-4 w-4" />
              <span>{combo}x</span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <div>
            <div className="text-slate-500 dark:text-slate-400">{km ? 'ជីវិត' : 'Lives'}</div>
            <div className="mt-0.5 flex items-center gap-1">
              {[0, 1, 2].map((idx) => (
                <Heart
                  key={idx}
                  className={`h-4 w-4 ${
                    idx < lives
                      ? 'fill-rose-500 text-rose-500'
                      : 'text-slate-200 dark:text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <div className="hidden sm:block">
            <div className="text-slate-500 dark:text-slate-400">{km ? 'រលក · ភាពត្រឹមត្រូវ' : 'Wave · Accuracy'}</div>
            <div className="font-mono text-sm font-semibold text-slate-800 tabular-nums dark:text-slate-200">
              W{wave} · {liveAccuracy}%
            </div>
          </div>

          <div className="hidden md:block">
            <div className="text-slate-500 dark:text-slate-400">{km ? 'ពិន្ទុខ្ពស់បំផុត' : 'High Score'}</div>
            <div className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-blue-700 tabular-nums dark:text-sky-400">
              <Trophy className="h-3.5 w-3.5" />
              <span>{Math.max(highScore, score)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({
                inputMode: inputMode === 'automap' ? 'ime' : 'automap',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Keyboard className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            <span>{inputMode === 'automap' ? 'NiDA Auto-Map' : 'OS IME'}</span>
          </button>

          <SoundThemePicker
            uiLang={uiLang}
            soundEnabled={soundEnabled}
            soundProfile={soundProfile}
            onChange={onUpdatePreferences}
            onAfterSelect={() => {
              if (gameState === 'PLAYING') inputRef.current?.focus();
            }}
            compact
          />

          {gameState === 'PLAYING' && (
            <button
              type="button"
              onClick={() => setGameState('PAUSED')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Pause className="h-3.5 w-3.5" />
              <span>{km ? 'ផ្អាក' : 'Pause'}</span>
            </button>
          )}

          {gameState === 'PAUSED' && (
            <button
              type="button"
              onClick={() => {
                lastFrameRef.current = performance.now();
                setGameState('PLAYING');
                inputRef.current?.focus();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{km ? 'បន្ត' : 'Resume'}</span>
            </button>
          )}

          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{km ? 'លេងឡើងវិញ' : 'Restart'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Arcade Canvas */}
      <div
        onClick={() => {
          if (gameState === 'PLAYING') inputRef.current?.focus();
        }}
        className="relative h-[470px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-sky-50 via-white to-slate-50 select-none dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950"
      >
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Arcade typing input"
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

        {/* Subtle Horizon / Danger Zone Indicator */}
        {gameState === 'PLAYING' && (
          <div
            className={`pointer-events-none absolute inset-x-0 border-dashed border-rose-300/80 dark:border-rose-700/60 ${
              variant === 'balloon' ? 'top-6 border-b' : 'bottom-8 border-t'
            }`}
          />
        )}

        {/* MENU OVERLAY */}
        {gameState === 'MENU' && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="max-w-xl space-y-5">
              <div>
                <div className="text-xs font-medium text-blue-700 dark:text-sky-400">
                  {km
                    ? 'លំហាត់ល្បឿនបែបកម្សាន្តសម្រាប់សិស្ស'
                    : 'Arcade Speed Training for Students'}
                </div>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {km
                    ? 'ហ្គេមបំបែកប៉េងប៉ោង និងពាក្យធ្លាក់អក្សរខ្មែរ'
                    : 'Khmer Balloon Pop & Falling Words'}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {km
                    ? 'វាយអក្សរ ឬពាក្យខ្មែរឱ្យបានទាន់ពេល មុនពេលប៉េងប៉ោងហោះផុត ឬពាក្យធ្លាក់ដល់ដី!'
                    : 'Type the Khmer characters or words before balloons escape the top or tiles hit the ground.'}
                </p>
              </div>

              {/* Game Mode Selector */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-left">
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {km ? 'របៀបលេង' : 'Game Mode'}
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setVariant('balloon')}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                        variant === 'balloon'
                          ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {km ? 'ប៉េងប៉ោង' : 'Balloons'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVariant('falling')}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                        variant === 'falling'
                          ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {km ? 'ពាក្យធ្លាក់' : 'Falling'}
                    </button>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {km ? 'កម្រិតពាក្យ' : 'Word Pool'}
                  </span>
                  <select
                    value={poolId}
                    onChange={(e) => setPoolId(e.target.value as WordPoolId)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
                  >
                    <option value="chars">
                      {km ? '១. ព្យញ្ជនៈទោល (១ គ្រាប់)' : '1. Single Consonants'}
                    </option>
                    <option value="syllables">
                      {km ? '២. ព្យញ្ជនៈ + ស្រៈ' : '2. Consonant + Vowel'}
                    </option>
                    <option value="words">
                      {km ? '៣. ពាក្យសាមញ្ញ និងជើង' : '3. Khmer Words & Coeng'}
                    </option>
                    <option value="bilingual">
                      {km ? '៤. ទ្វេភាសា (ខ្មែរ + EN)' : '4. Bilingual Mix (KM + EN)'}
                    </option>
                  </select>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {km ? 'ល្បឿនហ្គេម' : 'Speed'}
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        ['slow', km ? 'យឺត' : 'Slow'],
                        ['normal', km ? 'មធ្យម' : 'Normal'],
                        ['fast', km ? 'លឿន' : 'Fast'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSpeedLevel(id)}
                        className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                          speedLevel === id
                            ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Play className="h-4 w-4" />
                  <span>{km ? 'ចាប់ផ្តើមលេងហ្គេម' : 'Start Game'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/35 backdrop-blur-[2px] dark:bg-slate-950/60">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {km ? 'ហ្គេមត្រូវបានផ្អាក' : 'Game Paused'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {km
                  ? `ពិន្ទុបច្ចុប្បន្ន ${score} · បំបែកបាន ${poppedCount}`
                  : `Current Score: ${score} · Popped: ${poppedCount}`}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    lastFrameRef.current = performance.now();
                    setGameState('PLAYING');
                    inputRef.current?.focus();
                  }}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {km ? 'បន្តលេង' : 'Resume'}
                </button>
                <button
                  type="button"
                  onClick={finalizeRun}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {km ? 'បញ្ចប់ & រក្សាទុក' : 'End & Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER OVERLAY */}
        {gameState === 'GAME_OVER' && (
          <div className="flex h-full items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="text-xs font-semibold text-blue-700 dark:text-sky-400">
                {score > 0 && score >= highScore
                  ? km
                    ? 'កំណត់ត្រាពិន្ទុថ្មី!'
                    : 'New High Score!'
                  : km
                  ? 'បញ្ចប់វគ្គលេង'
                  : 'Arcade Run Complete'}
              </div>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums dark:text-slate-100">
                {score} {km ? 'ពិន្ទុ' : 'pts'}
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-800/70">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{km ? 'បំបែកបាន' : 'Popped'}</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {poppedCount}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{km ? 'Combo ខ្ពស់បំផុត' : 'Max Combo'}</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-amber-600 tabular-nums dark:text-amber-400">
                    {maxCombo}x
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {liveAccuracy}%
                  </div>
                </div>
              </div>

              {newlyUnlockedBadges.length > 0 && (
                <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5 text-left text-xs dark:border-amber-800/70 dark:bg-amber-950/40">
                  <div className="font-semibold text-amber-900 dark:text-amber-300">
                    {km ? 'មេដាយថ្មីត្រូវបានដោះសោរ៖' : 'New Medal Unlocked:'}
                  </div>
                  <div className="mt-1 font-medium text-amber-950 dark:text-amber-100">
                    {newlyUnlockedBadges.map((b) => (km ? b.titleKm : b.title)).join(' · ')}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{km ? 'លេងម្តងទៀត' : 'Play Again'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGameState('MENU')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {km ? 'ប្តូរកម្រិត' : 'Change Settings'}
                </button>
                <button
                  type="button"
                  onClick={onPracticeWeakKeys}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60"
                >
                  {km ? 'ហ្វឹកហាត់គ្រាប់ចុចខ្សោយ' : 'Weak Keys Drill'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE FLYING BALLOONS / FALLING WORD TILES */}
        {gameState === 'PLAYING' && (
          <>
            {targets.map((item) => {
              const isLocked = lockedId === item.id;
              const palette = BALLOON_PALETTE[item.paletteIndex % BALLOON_PALETTE.length];
              const swayOffsetPx =
                variant === 'balloon' ? Math.sin(item.swayPhase) * 14 : 0;
              const typedPart = item.text.slice(0, item.typedCount);
              const remainingPart = item.text.slice(item.typedCount);

              if (variant === 'balloon') {
                const widthPx = Math.max(82, item.text.length * 16 + 44);
                return (
                  <div
                    key={item.id}
                    style={{
                      left: `${item.xPct}%`,
                      top: `${item.yPct}%`,
                      transform: `translate3d(calc(-50% + ${swayOffsetPx}px), -50%, 0)`,
                    }}
                    className="pointer-events-none absolute will-change-transform"
                  >
                    <div className="flex flex-col items-center">
                      <div
                        style={{
                          minWidth: `${widthPx}px`,
                          backgroundColor: isLocked ? '#1E3A8A' : palette.bg,
                          borderColor: isLocked ? '#FBBF24' : palette.border,
                        }}
                        className={`flex h-16 items-center justify-center rounded-full border-2 px-4 shadow-sm transition-transform ${
                          isLocked ? 'scale-110 ring-4 ring-amber-300/60' : ''
                        }`}
                      >
                        <span
                          className={`${khmerFontClass} text-[24px] font-semibold tracking-wide text-white`}
                        >
                          {typedPart && (
                            <span className="text-amber-300 underline decoration-2 underline-offset-4">
                              {typedPart}
                            </span>
                          )}
                          <span>{remainingPart}</span>
                        </span>
                      </div>
                      {/* Balloon knot & crisp string */}
                      <div
                        style={{ backgroundColor: palette.border }}
                        className="h-2 w-3 rounded-b-sm"
                      />
                      <div
                        style={{ backgroundColor: palette.string }}
                        className="h-7 w-0.5"
                      />
                    </div>
                  </div>
                );
              }

              // Falling word card tile
              return (
                <div
                  key={item.id}
                  style={{
                    left: `${item.xPct}%`,
                    top: `${item.yPct}%`,
                    transform: 'translate3d(-50%, -50%, 0)',
                  }}
                  className="pointer-events-none absolute will-change-transform"
                >
                  <div
                    className={`rounded-xl border-2 px-4 py-2 shadow-xs ${
                      isLocked
                        ? 'scale-110 border-blue-600 bg-blue-700 text-white ring-4 ring-blue-200 dark:ring-blue-900'
                        : 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <span className={`${khmerFontClass} text-2xl font-semibold`}>
                      {typedPart && (
                        <span className={isLocked ? 'text-amber-300' : 'text-emerald-600 dark:text-emerald-400'}>
                          {typedPart}
                        </span>
                      )}
                      <span>{remainingPart}</span>
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Popped Burst Indicators */}
            {bursts.map((b) => (
              <div
                key={b.id}
                style={{
                  left: `${b.xPct}%`,
                  top: `${b.yPct}%`,
                  transform: 'translate3d(-50%, -50%, 0)',
                }}
                className="pointer-events-none absolute flex flex-col items-center animate-bounce"
              >
                <span
                  style={{ color: b.color }}
                  className="font-mono text-sm font-bold"
                >
                  +{b.points}
                </span>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Bottom Target Assist & Helper Keystroke Hint */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-medium text-slate-500 dark:text-slate-400">
            {km ? 'គោលដៅបន្ទាប់៖' : 'Target Lock:'}
          </span>
          {activeHintTarget ? (
            <div className="flex items-center gap-2.5">
              <span className={`${khmerFontClass} text-xl font-bold text-slate-900 dark:text-slate-100`}>
                {activeHintTarget.text}
              </span>
              {showHelperHint && activeHintKey && (
                <>
                  <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-400">
                    {activeHintKey.modifier === 'shift'
                      ? `Shift + ${activeHintKey.qwerty}`
                      : activeHintKey.modifier === 'altGr'
                      ? `AltGr + ${activeHintKey.qwerty}`
                      : activeHintKey.qwerty}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">({activeHintKey.fingerLabel})</span>
                </>
              )}
            </div>
          ) : (
            <span className="text-slate-400 dark:text-slate-500">
              {km ? 'ចុច ចាប់ផ្តើម ដើម្បីលេង' : 'Press Start Game to begin'}
            </span>
          )}

          {lastTypedFeedback && (
            <span className="ml-2 font-medium text-rose-600 dark:text-rose-400">
              {km
                ? `បានចុចខុស៖ ${lastTypedFeedback}`
                : `Missed stroke: ${lastTypedFeedback}`}
            </span>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={showHelperHint}
            onChange={(e) => setShowHelperHint(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>{km ? 'បង្ហាញជំនួយគ្រាប់ចុច' : 'Show Key Guide'}</span>
        </label>
      </div>
        </>
      )}
    </div>
  );
};

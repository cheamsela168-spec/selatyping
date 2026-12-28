import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flag,
  Flame,
  Hand,
  Heart,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  KEY_BY_CODE,
  getPhysicalKeyFromAsciiChar,
  resolveTypingGameImeInput,
  resolveTypingGameKeyDown,
} from '../data/khmerLayout';
import {
  GROUND_HEIGHT,
  HERO_SCREEN_X,
  LEVEL_POOLS,
  ObstacleItem,
  PaceMode,
  RunnerLevelId,
  WORLD_THEMES,
  calculateObstacleScore,
  computeAccuracy,
  computeApproachSpeed,
  computeFinishLine,
  computeProgressPct,
  computeWpm,
  generateObstacles,
  getStageStars,
  isFeverCombo,
} from '../game/marioRules';
import {
  InputMode,
  KhmerFontStyle,
  SessionResult,
  SoundProfile,
  UiLanguage,
} from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { MarioFxCanvas, MarioFxHandle } from './mario/MarioFxCanvas';
import {
  MarioBackdrop,
  MarioCastleAndFlag,
  MarioHeroSprite,
  MarioObstacleSprite,
  playMarioSfx,
} from './mario/MarioWorldArt';
import { VirtualKeyboard } from './VirtualKeyboard';

interface FloatingPopup {
  id: number;
  xScreen: number;
  yBottom: number;
  label: string;
  color: string;
}

interface MarioTypingGameProps {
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

const LEVEL_ORDER: RunnerLevelId[] = ['homerow', 'consonants', 'vowels', 'words', 'english'];
const STAGE_HEIGHT = 400;

export const MarioTypingGame: React.FC<MarioTypingGameProps> = ({
  uiLang,
  khmerFont,
  inputMode,
  soundEnabled,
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

  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'PAUSED' | 'WIN' | 'GAME_OVER'>('MENU');
  const [levelId, setLevelId] = useState<RunnerLevelId>('homerow');
  const [paceMode, setPaceMode] = useState<PaceMode>('classic');
  const [showHands, setShowHands] = useState<boolean>(true);
  const [localMute, setLocalMute] = useState<boolean>(false);
  const [obstacles, setObstacles] = useState<ObstacleItem[]>([]);
  const [worldX, setWorldX] = useState<number>(0);
  const [ambientTime, setAmbientTime] = useState<number>(0);
  const [heroJumpY, setHeroJumpY] = useState<number>(0);
  const [squash, setSquash] = useState<{ x: number; y: number }>({ x: 1, y: 1 });
  const [punching, setPunching] = useState<boolean>(false);
  const [typedCount, setTypedCount] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [shakeOffset, setShakeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stumbling, setStumbling] = useState<boolean>(false);
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [pressedOutcome, setPressedOutcome] = useState<'hit' | 'error' | null>(null);
  const [waitingAtObstacle, setWaitingAtObstacle] = useState<boolean>(false);
  const [flagDropped, setFlagDropped] = useState<boolean>(false);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopup[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fxRef = useRef<MarioFxHandle | null>(null);
  const obstaclesRef = useRef<ObstacleItem[]>([]);
  const worldXRef = useRef<number>(0);
  const heroJumpRef = useRef<number>(0);
  const heroVelRef = useRef<number>(0);
  const wasAirborneRef = useRef<boolean>(false);
  const squashRef = useRef<{ x: number; y: number }>({ x: 1, y: 1 });
  const traumaRef = useRef<number>(0);
  const hitstopRef = useRef<number>(0);
  const dustTimerRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const coinsRef = useRef<number>(0);
  const comboRef = useRef<number>(0);
  const maxComboRef = useRef<number>(0);
  const livesRef = useRef<number>(3);
  const hitsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const typedCountRef = useRef<number>(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const startedAtRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const finishLineRef = useRef<number>(computeFinishLine(LEVEL_POOLS.homerow.count));
  const phaseRef = useRef<'MENU' | 'PLAYING' | 'PAUSED' | 'WIN' | 'GAME_OVER'>('MENU');
  const popupIdRef = useRef<number>(1);
  const flashTimerRef = useRef<number | null>(null);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);
  const lastPressedPhysicalCodeRef = useRef<string | null>(null);

  const audioActive = soundEnabled && !localMute;
  const activeLevel = LEVEL_POOLS[levelId];
  const biomeTheme = WORLD_THEMES[activeLevel.biome];
  const isEnglishStage = Boolean(activeLevel.isEn);
  const feverActive = isFeverCombo(combo);

  // Sync game state to body attribute for reliable testability
  useEffect(() => {
    phaseRef.current = phase;
    const mapped =
      phase === 'MENU'
        ? 'title'
        : phase === 'PLAYING'
        ? 'playing'
        : phase === 'PAUSED'
        ? 'paused'
        : 'gameover';
    document.body.dataset.state = mapped;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  // Ambient live camera pan on Title screen
  useEffect(() => {
    if (phase !== 'MENU') return;
    let rafId = 0;
    let prev = performance.now();
    const pan = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      worldXRef.current += 42 * dt;
      setWorldX(worldXRef.current);
      setAmbientTime((t) => t + dt);
      rafId = window.requestAnimationFrame(pan);
    };
    rafId = window.requestAnimationFrame(pan);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  // Elapsed timer during active play
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000)));
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Celebratory fireworks on WIN
  useEffect(() => {
    if (phase !== 'WIN') return;
    const fx = fxRef.current;
    if (!fx) return;
    const rect = stageRef.current?.getBoundingClientRect();
    const w = rect?.width || 900;
    fx.spawnFirework(w * 0.3, 120);
    fx.spawnFirework(w * 0.65, 100);
    const id = window.setInterval(() => {
      fxRef.current?.spawnFirework(w * (0.2 + Math.random() * 0.6), 70 + Math.random() * 120);
    }, 780);
    return () => window.clearInterval(id);
  }, [phase]);

  const activeObstacle = useMemo(() => {
    return obstacles.find((o) => !o.cleared && !o.hit) || null;
  }, [obstacles]);

  const spawnPopup = useCallback(
    (xScreen: number, yBottom: number, label: string, color: string) => {
      const id = popupIdRef.current++;
      setFloatingPopups((prev) => [...prev.slice(-6), { id, xScreen, yBottom, label, color }]);
      window.setTimeout(() => {
        setFloatingPopups((prev) => prev.filter((c) => c.id !== id));
      }, 780);
    },
    []
  );

  const flashKey = useCallback((code: string, outcome: 'hit' | 'error') => {
    setPressedCode(code);
    setPressedOutcome(outcome);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setPressedCode(null);
      setPressedOutcome(null);
    }, 180);
  }, []);

  const finalizeGame = useCallback(
    (outcome: 'WIN' | 'GAME_OVER') => {
      if (phaseRef.current !== 'PLAYING') return;
      phaseRef.current = outcome;
      setPhase(outcome);

      const now = Date.now();
      const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
      const total = hitsRef.current + missesRef.current;
      const accuracy = computeAccuracy(hitsRef.current, missesRef.current);

      if (outcome === 'WIN') {
        setFlagDropped(true);
        scoreRef.current += livesRef.current * 150;
        setScore(scoreRef.current);
        fireDailyGoalConfetti();
        playMarioSfx('flag', audioActive);
        window.setTimeout(() => playMarioSfx('win', audioActive), 220);
      } else {
        playMarioSfx('gameover', audioActive);
      }

      const session: SessionResult = {
        id: `mario_${now}`,
        lessonId: `arcade-mario-${levelId}`,
        lessonTitle: `Mario Teaches Typing (${LEVEL_POOLS[levelId].labelEn})`,
        lessonTitleKm: `Mario ខ្មែរ (${LEVEL_POOLS[levelId].labelKm})`,
        mode: 'arcade',
        wpm: computeWpm(hitsRef.current, secs),
        cpm: Math.round(hitsRef.current / Math.max(secs / 60, 1 / 60)),
        accuracy,
        elapsedSeconds: secs,
        totalKeystrokes: total,
        errorCount: missesRef.current,
        clustersCompleted: obstaclesRef.current.filter((o) => o.cleared).length,
        timestamp: now,
      };

      onComplete(session, charStatsRef.current, scoreRef.current);
    },
    [levelId, audioActive, onComplete]
  );

  const startGame = useCallback(
    (targetLevel: RunnerLevelId = levelId) => {
      const generated = generateObstacles(targetLevel);
      const finishLine = computeFinishLine(generated.length);
      obstaclesRef.current = generated;
      finishLineRef.current = finishLine;
      worldXRef.current = 0;
      heroJumpRef.current = 0;
      heroVelRef.current = 0;
      wasAirborneRef.current = false;
      squashRef.current = { x: 1, y: 1 };
      traumaRef.current = 0;
      hitstopRef.current = 0;
      dustTimerRef.current = 0;
      scoreRef.current = 0;
      coinsRef.current = 0;
      comboRef.current = 0;
      maxComboRef.current = 0;
      livesRef.current = 3;
      hitsRef.current = 0;
      missesRef.current = 0;
      typedCountRef.current = 0;
      charStatsRef.current = {};
      startedAtRef.current = Date.now();
      lastFrameRef.current = performance.now();

      fxRef.current?.clear();
      setLevelId(targetLevel);
      setObstacles(generated);
      setWorldX(0);
      setHeroJumpY(0);
      setSquash({ x: 1, y: 1 });
      setShakeOffset({ x: 0, y: 0 });
      setStumbling(false);
      setPunching(false);
      setFlagDropped(false);
      setTypedCount(0);
      setScore(0);
      setCoins(0);
      setCombo(0);
      setMaxCombo(0);
      setLives(3);
      setHits(0);
      setMisses(0);
      setElapsedSec(0);
      setWaitingAtObstacle(false);
      setFloatingPopups([]);
      setPhase('PLAYING');
      phaseRef.current = 'PLAYING';
      window.setTimeout(() => inputRef.current?.focus(), 30);
    },
    [levelId]
  );

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'PLAYING') {
      pausedAtRef.current = Date.now();
      setPhase('PAUSED');
      phaseRef.current = 'PAUSED';
    } else if (phaseRef.current === 'PAUSED') {
      const pausedMs = Date.now() - pausedAtRef.current;
      startedAtRef.current += pausedMs;
      lastFrameRef.current = performance.now();
      setPhase('PLAYING');
      phaseRef.current = 'PLAYING';
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, []);

  // Support ?autostart=1 for quick testing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && phaseRef.current === 'MENU') {
      startGame('homerow');
    }
  }, [startGame]);

  // Global keyboard shortcuts for Title / Pause / Replay
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target !== inputRef.current) return;
      if (phaseRef.current === 'MENU' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame(levelId);
      } else if (phaseRef.current === 'PLAYING' && e.key === 'Escape') {
        e.preventDefault();
        togglePause();
      } else if (phaseRef.current === 'PAUSED' && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [levelId, startGame, togglePause]);

  // 60fps simulation loop with hitstop, squash/stretch, trauma shake, and FX hooks
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    let rafId = 0;
    const baseSpeed = LEVEL_POOLS[levelId].speed * speedMultiplier;

    const tick = (now: number) => {
      if (phaseRef.current !== 'PLAYING') return;
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      // Always decay camera shake & squash-and-stretch in real dt
      if (traumaRef.current > 0) {
        traumaRef.current = Math.max(0, traumaRef.current - dt * 2.8);
        const mag = traumaRef.current * traumaRef.current * 11;
        setShakeOffset({
          x: (Math.random() - 0.5) * 2 * mag,
          y: (Math.random() - 0.5) * 1.4 * mag,
        });
      } else if (shakeOffset.x !== 0 || shakeOffset.y !== 0) {
        setShakeOffset({ x: 0, y: 0 });
      }

      const sx = squashRef.current.x + (1 - squashRef.current.x) * Math.min(1, dt * 14);
      const sy = squashRef.current.y + (1 - squashRef.current.y) * Math.min(1, dt * 14);
      if (Math.abs(sx - squashRef.current.x) > 0.005 || Math.abs(sy - squashRef.current.y) > 0.005) {
        squashRef.current = { x: sx, y: sy };
        setSquash({ x: sx, y: sy });
      }

      // Sim-level hitstop freeze frame
      if (hitstopRef.current > 0) {
        hitstopRef.current = Math.max(0, hitstopRef.current - dt);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // Advance hero jump physics with squash-stretch landing
      if (heroJumpRef.current > 0 || heroVelRef.current > 0) {
        wasAirborneRef.current = true;
        heroJumpRef.current = Math.max(0, heroJumpRef.current + heroVelRef.current * dt);
        heroVelRef.current -= 1600 * dt;
        if (heroJumpRef.current === 0) {
          heroVelRef.current = 0;
          if (wasAirborneRef.current) {
            wasAirborneRef.current = false;
            squashRef.current = { x: 1.24, y: 0.78 };
            setSquash(squashRef.current);
            fxRef.current?.spawnDust(HERO_SCREEN_X + 28, STAGE_HEIGHT - GROUND_HEIGHT - 2, 5);
          }
        }
        setHeroJumpY(heroJumpRef.current);
      }

      const activeIdx = obstaclesRef.current.findIndex((o) => !o.cleared && !o.hit);
      const obs = activeIdx !== -1 ? obstaclesRef.current[activeIdx] : null;
      const screenX = obs ? obs.xWorld - worldXRef.current + HERO_SCREEN_X : 0;

      const { speed, waiting, hitPlayer } = computeApproachSpeed({
        baseSpeed,
        paceMode,
        screenX,
        hasActiveObstacle: Boolean(obs),
      });

      if (hitPlayer && obs) {
        obs.hit = true;
        obstaclesRef.current = [...obstaclesRef.current];
        setObstacles(obstaclesRef.current);
        typedCountRef.current = 0;
        setTypedCount(0);
        comboRef.current = 0;
        setCombo(0);
        livesRef.current -= 1;
        setLives(livesRef.current);
        missesRef.current += 1;
        setMisses(missesRef.current);
        traumaRef.current = 0.85;
        hitstopRef.current = 0.05;
        setStumbling(true);
        window.setTimeout(() => setStumbling(false), 260);
        playMarioSfx('bump', audioActive);
        fxRef.current?.spawnBurst(HERO_SCREEN_X + 34, STAGE_HEIGHT - GROUND_HEIGHT - 36, 12, '#EF4444', 180);
        spawnPopup(HERO_SCREEN_X + 28, 165, '−1 ♥', '#FCA5A5');
        if (livesRef.current <= 0) {
          finalizeGame('GAME_OVER');
          return;
        }
      }

      // Footstep & Fever sparkle dust trail while running on ground
      if (!waiting && heroJumpRef.current < 2) {
        dustTimerRef.current += dt;
        if (dustTimerRef.current >= (isFeverCombo(comboRef.current) ? 0.08 : 0.19)) {
          dustTimerRef.current = 0;
          if (isFeverCombo(comboRef.current)) {
            fxRef.current?.spawnBurst(HERO_SCREEN_X + 18, STAGE_HEIGHT - GROUND_HEIGHT - 16, 2, '#FDE047', 65);
          } else {
            fxRef.current?.spawnDust(HERO_SCREEN_X + 22, STAGE_HEIGHT - GROUND_HEIGHT - 2, 2);
          }
        }
      }

      setWaitingAtObstacle(waiting);
      worldXRef.current += speed * dt;
      setWorldX(worldXRef.current);

      if (worldXRef.current >= finishLineRef.current - HERO_SCREEN_X) {
        finalizeGame('WIN');
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    lastFrameRef.current = performance.now();
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, levelId, paceMode, speedMultiplier, audioActive, finalizeGame, spawnPopup]);

  const handleTyped = useCallback(
    (typedStr: string, physicalCode?: string) => {
      if (phaseRef.current !== 'PLAYING' || !typedStr) return;
      const obs = obstaclesRef.current.find((o) => !o.cleared && !o.hit);
      if (!obs) return;

      const remaining = obs.text.slice(typedCountRef.current);
      if (remaining.startsWith(typedStr)) {
        if (physicalCode) flashKey(physicalCode, 'hit');
        hitsRef.current += typedStr.length;
        setHits(hitsRef.current);
        for (const ch of Array.from(typedStr)) {
          const prev = charStatsRef.current[ch] || { hits: 0, misses: 0 };
          charStatsRef.current[ch] = { hits: prev.hits + 1, misses: prev.misses };
        }

        const nextTyped = typedCountRef.current + typedStr.length;
        if (nextTyped >= obs.text.length) {
          obs.cleared = true;
          obs.bumpOffset = 18;
          obstaclesRef.current = [...obstaclesRef.current];
          setObstacles(obstaclesRef.current);
          typedCountRef.current = 0;
          setTypedCount(0);

          const prevFever = isFeverCombo(comboRef.current);
          const nextCombo = comboRef.current + 1;
          comboRef.current = nextCombo;
          setCombo(nextCombo);
          if (nextCombo > maxComboRef.current) {
            maxComboRef.current = nextCombo;
            setMaxCombo(nextCombo);
          }

          const { points, coins: coinGain, fever } = calculateObstacleScore(obs.kind, nextCombo);
          coinsRef.current += coinGain;
          setCoins(coinsRef.current);
          scoreRef.current += points;
          setScore(scoreRef.current);

          const isOverhead = obs.kind === 'block' || obs.kind === 'brick';
          heroVelRef.current = isOverhead ? 560 : 650;
          squashRef.current = { x: 0.84, y: 1.2 };
          setSquash(squashRef.current);

          const screenX = Math.max(
            HERO_SCREEN_X + 20,
            Math.min(820, obs.xWorld - worldXRef.current + HERO_SCREEN_X + 26)
          );
          const fxY = STAGE_HEIGHT - GROUND_HEIGHT - (isOverhead ? 88 : 44);

          if (obs.kind === 'block') {
            setPunching(true);
            window.setTimeout(() => setPunching(false), 260);
            fxRef.current?.spawnCoinPop(screenX, fxY - 12, coinGain);
            fxRef.current?.spawnBurst(screenX, fxY, 10, '#FDE047', 190);
            playMarioSfx('coin', audioActive, nextCombo);
          } else if (obs.kind === 'brick') {
            setPunching(true);
            window.setTimeout(() => setPunching(false), 260);
            fxRef.current?.spawnBrickDebris(screenX, fxY);
            fxRef.current?.spawnBurst(screenX, fxY, 8, '#FB923C', 170);
            hitstopRef.current = 0.04;
            traumaRef.current = 0.42;
            playMarioSfx('brick', audioActive, nextCombo);
          } else if (obs.kind === 'star') {
            fxRef.current?.spawnShockwave(screenX, fxY, '#FDE047');
            fxRef.current?.spawnBurst(screenX, fxY, 20, '#FDE047', 260);
            fxRef.current?.spawnCoinPop(screenX, fxY - 8, 3);
            hitstopRef.current = 0.055;
            traumaRef.current = 0.5;
            playMarioSfx('star', audioActive, nextCombo);
          } else if (obs.kind === 'goomba') {
            fxRef.current?.spawnBurst(screenX, fxY + 12, 12, '#D97706', 180);
            fxRef.current?.spawnCoinPop(screenX, fxY - 6, 1);
            hitstopRef.current = 0.035;
            playMarioSfx('stomp', audioActive, nextCombo);
          } else {
            fxRef.current?.spawnBurst(screenX, fxY, 12, '#4ADE80', 185);
            fxRef.current?.spawnCoinPop(screenX, fxY - 14, 1);
            playMarioSfx('jump', audioActive, nextCombo);
          }

          if (!prevFever && fever) {
            fxRef.current?.spawnShockwave(HERO_SCREEN_X + 30, STAGE_HEIGHT - GROUND_HEIGHT - 36, '#FACC15');
            playMarioSfx('fever', audioActive, nextCombo);
            spawnPopup(HERO_SCREEN_X + 42, 198, '★ FEVER ×1.5!', '#FDE047');
          }

          spawnPopup(
            screenX,
            isOverhead ? 215 : 175,
            obs.kind === 'star' ? `★ +${points}` : `+${points}`,
            obs.kind === 'star' || fever ? '#FDE047' : '#FFFFFF'
          );
        } else {
          typedCountRef.current = nextTyped;
          setTypedCount(nextTyped);
          if (heroJumpRef.current < 10) {
            heroVelRef.current = 270;
            squashRef.current = { x: 0.9, y: 1.12 };
          }
          fxRef.current?.spawnBurst(HERO_SCREEN_X + 44, STAGE_HEIGHT - GROUND_HEIGHT - 44, 4, '#FEF08A', 110);
          playMarioSfx('tick', audioActive, comboRef.current);
        }
      } else {
        if (physicalCode) flashKey(physicalCode, 'error');
        const expected = obs.text[typedCountRef.current];
        if (expected) {
          const prev = charStatsRef.current[expected] || { hits: 0, misses: 0 };
          charStatsRef.current[expected] = { hits: prev.hits, misses: prev.misses + 1 };
        }
        missesRef.current += 1;
        setMisses(missesRef.current);
        comboRef.current = 0;
        setCombo(0);
        traumaRef.current = 0.55;
        squashRef.current = { x: 1.18, y: 0.84 };
        setStumbling(true);
        window.setTimeout(() => setStumbling(false), 220);
        playMarioSfx('bump', audioActive);
      }
    },
    [audioActive, spawnPopup, flashKey]
  );

  const getRemainingNow = () => {
    const obs = obstaclesRef.current.find((o) => !o.cleared && !o.hit);
    return obs ? obs.text.slice(typedCountRef.current) : '';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING') return;
    if (e.code && KEY_BY_CODE[e.code]) {
      lastPressedPhysicalCodeRef.current = e.code;
    }
    if (inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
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
      language: isEnglishStage ? 'en' : 'km',
      expectedChar: remaining[0],
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (mapped) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: mapped, at: Date.now() };
      handleTyped(mapped, e.code);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || phase !== 'PLAYING') return;
    const remaining = getRemainingNow();
    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: isEnglishStage ? 'en' : 'km',
      expectedChar: remaining[0],
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (!resolved) {
      lastPressedPhysicalCodeRef.current = null;
      return;
    }
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      lastPressedPhysicalCodeRef.current = null;
      return;
    }
    const flashCode =
      lastPressedPhysicalCodeRef.current ||
      (rawVal.length === 1 ? getPhysicalKeyFromAsciiChar(rawVal)?.code : undefined) ||
      nextHint?.code;
    lastPressedPhysicalCodeRef.current = null;
    handleTyped(resolved, flashCode);
  };

  const nextHint = useMemo(() => {
    if (!activeObstacle || phase !== 'PLAYING') return null;
    const lang = isEnglishStage ? 'en' : 'km';
    return findNextKeystrokeHint(activeObstacle.text.slice(typedCount), '', lang, uiLang);
  }, [activeObstacle, typedCount, phase, isEnglishStage, uiLang]);

  const progressPct = computeProgressPct(worldX, finishLineRef.current);
  const accuracy = computeAccuracy(hits, misses);
  const liveWpm = computeWpm(hits, elapsedSec);
  const castleScreenX = finishLineRef.current - worldX + HERO_SCREEN_X;
  const runLegPhase = waitingAtObstacle || phase === 'WIN' ? 0 : Math.sin(worldX * 0.17);
  const paddedScore = String(score).padStart(6, '0');
  const paddedCoins = String(coins).padStart(2, '0');
  const starsEarned = getStageStars(accuracy, lives);
  const currentLevelIdx = LEVEL_ORDER.indexOf(levelId);
  const nextLevelId = LEVEL_ORDER[(currentLevelIdx + 1) % LEVEL_ORDER.length];

  return (
    <div
      onClick={() => {
        if (phase === 'PLAYING') inputRef.current?.focus();
      }}
      className="font-khmer-ui space-y-3 select-none"
    >
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Mario Teaches Typing Khmer input"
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

      {/* Living Parallax World Stage */}
      <div
        ref={stageRef}
        style={{
          height: `${STAGE_HEIGHT}px`,
          transform:
            shakeOffset.x !== 0 || shakeOffset.y !== 0
              ? `translate(${shakeOffset.x.toFixed(1)}px, ${shakeOffset.y.toFixed(1)}px)`
              : undefined,
        }}
        className={`relative w-full overflow-hidden rounded-2xl border-4 shadow-xl transition-colors ${
          feverActive ? 'border-amber-400 shadow-amber-400/25' : 'border-slate-900'
        }`}
      >
        <MarioBackdrop theme={biomeTheme} worldX={worldX} ambientTime={ambientTime} />

        {/* Zero-GC Canvas 2D FX Layer (Coins, Bricks, Dust, Shockwaves, Fireworks) */}
        <MarioFxCanvas
          ref={fxRef}
          ambientColor={biomeTheme.ambientParticleColor}
          active={phase === 'PLAYING' || phase === 'WIN'}
        />

        {/* World-Matched Top Arcade HUD */}
        {phase !== 'MENU' && (
          <div className="relative z-30 flex items-center justify-between gap-2 bg-slate-950/60 px-4 py-2 font-mono text-white shadow-[0_2px_0_rgba(0,0,0,0.45)] sm:px-5">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="leading-none">
                <div className="text-[9px] font-semibold tracking-widest text-white/75">MARIO</div>
                <div className="mt-0.5 text-sm font-black tabular-nums sm:text-base">{paddedScore}</div>
              </div>
              <div className="leading-none">
                <div className="text-[9px] font-semibold tracking-widest text-amber-200/90">COINS</div>
                <div className="mt-0.5 flex items-center gap-1 text-sm font-black tabular-nums text-amber-300 sm:text-base">
                  <span className="mario-coin-spin inline-block h-3.5 w-2.5 rounded-full border border-amber-800 bg-amber-300" />
                  <span>×{paddedCoins}</span>
                </div>
              </div>
              <div className="hidden leading-none sm:block">
                <div className="text-[9px] font-semibold tracking-widest text-white/75">WORLD</div>
                <div className="mt-0.5 text-sm font-black sm:text-base">{activeLevel.worldCode}</div>
              </div>
              <div className="hidden leading-none md:block">
                <div className="text-[9px] font-semibold tracking-widest text-emerald-200/90">
                  WPM · ACC
                </div>
                <div className="mt-0.5 text-sm font-black tabular-nums sm:text-base">
                  {liveWpm} · {accuracy}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {combo > 1 && (
                <div
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-black shadow ${
                    feverActive
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-orange-500 text-white'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{combo}×</span>
                </div>
              )}

              {/* Vitality Heart Sockets */}
              <div className="flex items-center gap-0.5" aria-label={`Lives: ${lives}`}>
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`h-4.5 w-4.5 transition-transform ${
                      i < lives
                        ? 'fill-rose-500 text-rose-100 drop-shadow-[0_1px_0_rgba(0,0,0,0.6)]'
                        : 'fill-slate-900/50 text-white/30'
                    }`}
                  />
                ))}
              </div>

              <span className="hidden font-mono text-xs font-bold tabular-nums text-white/90 sm:inline">
                {elapsedSec}s
              </span>

              {/* Utility Icon Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={localMute ? 'Unmute game audio' : 'Mute game audio'}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    setLocalMute((m) => !m);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded border border-white/25 bg-slate-900/70 text-white hover:bg-slate-800"
                >
                  {audioActive ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Pause game"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    togglePause();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded border border-white/25 bg-slate-900/70 text-white hover:bg-slate-800"
                >
                  <Pause className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Restart level"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    startGame(levelId);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded border border-white/25 bg-slate-900/70 text-white hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TITLE SCREEN (Living World Showcase — zero backdrop-blur) */}
        {phase === 'MENU' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl rounded-2xl border-[3px] border-amber-400 bg-slate-950/84 px-5 py-4 text-center text-white shadow-2xl">
              {/* Custom Display Emblem Lockup */}
              <div className="flex flex-col items-center">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em] text-amber-300">
                  <span>SUPER TYPING WORLD</span>
                  <span>·</span>
                  <span>{km ? 'ខ្មែរ NiDA & EN' : 'KHMER NiDA & EN'}</span>
                </div>
                <h2 className="font-khmer-moul mt-1 text-xl leading-[1.38] text-amber-300 drop-shadow-[0_3px_0_#7C2D12] sm:text-[26px]">
                  {km ? 'Mario វាយអក្សរខ្មែរ' : 'Mario Teaches Typing'}
                </h2>
              </div>

              {/* Pace Mode Switcher */}
              <div className="mx-auto mt-2.5 inline-flex rounded-xl bg-slate-900 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setPaceMode('classic')}
                  className={`rounded-lg px-3.5 py-1.5 font-semibold transition-colors whitespace-nowrap ${
                    paceMode === 'classic'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {km ? 'Classic · រង់ចាំគ្រាប់ចុច' : 'Classic · Wait for Key'}
                </button>
                <button
                  type="button"
                  onClick={() => setPaceMode('arcade')}
                  className={`rounded-lg px-3.5 py-1.5 font-semibold transition-colors whitespace-nowrap ${
                    paceMode === 'arcade'
                      ? 'bg-rose-500 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {km ? 'Arcade · រត់ប្រណាំង' : 'Arcade Race'}
                </button>
              </div>

              {/* 5 Biome Worlds Selector */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {LEVEL_ORDER.map((id) => {
                  const cfg = LEVEL_POOLS[id];
                  const theme = WORLD_THEMES[cfg.biome];
                  const active = levelId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLevelId(id)}
                      className={`group flex flex-col items-start overflow-hidden rounded-xl border-2 text-left transition-all ${
                        active
                          ? 'scale-[1.03] border-amber-400 bg-slate-800 shadow-lg'
                          : 'border-slate-700 bg-slate-900/90 hover:border-slate-500'
                      }`}
                    >
                      <div
                        style={{ background: theme.swatchGradient }}
                        className="relative h-6 w-full"
                      >
                        <span className="absolute right-1.5 bottom-0.5 rounded bg-black/55 px-1 font-mono text-[9px] font-bold text-white">
                          {cfg.worldCode}
                        </span>
                      </div>
                      <div className="px-2 py-1.5">
                        <div className="text-[11px] font-bold leading-tight text-white">
                          {km ? cfg.labelKm.replace(/^\S+\s+/, '') : cfg.labelEn.replace(/^\S+\s+/, '')}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Primary CTA */}
              <div className="mt-3 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => startGame(levelId)}
                  className="inline-flex items-center gap-2 rounded-xl border-b-4 border-rose-800 bg-rose-500 px-8 py-2 text-sm font-black tracking-wide text-white shadow-lg transition-transform hover:bg-rose-400 active:translate-y-0.5"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {km
                      ? `ចាប់ផ្តើមវគ្គ ${activeLevel.worldCode}`
                      : `Start World ${activeLevel.worldCode}`}
                  </span>
                </button>
                <div className="pb-0.5 text-[11px] text-slate-400">
                  {km
                    ? 'ចុច Enter ដើម្បីចាប់ផ្តើម · Esc ដើម្បីផ្អាក'
                    : 'Press Enter to start · Esc to pause'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LIVE GAMEPLAY */}
        {(phase === 'PLAYING' || phase === 'PAUSED' || phase === 'WIN') && (
          <>
            {/* Compact Runner Progress Track & Live Key Prompt */}
            <div className="pointer-events-none relative z-20 flex flex-col items-center gap-2 px-4 pt-2">
              <div className="flex w-full max-w-md items-center gap-2 rounded-full bg-slate-950/60 px-3 py-1 font-mono text-[10px] font-bold text-white">
                <div className="relative h-2 flex-1 rounded-full bg-white/25">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      feverActive ? 'bg-amber-300' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                  {/* Tiny Mario Progress Marker */}
                  <span
                    style={{ left: `${progressPct}%` }}
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500 shadow"
                  />
                </div>
                <Flag className="h-3.5 w-3.5 text-emerald-300" />
                <span className="w-8 text-right tabular-nums">{progressPct}%</span>
              </div>

              {phase === 'PLAYING' && activeObstacle && nextHint && (
                <div
                  className={`inline-flex items-center gap-3 rounded-xl border-[3px] px-4 py-1 shadow-lg transition-colors ${
                    stumbling
                      ? 'border-rose-500 bg-rose-100 text-rose-900'
                      : feverActive
                      ? 'border-amber-400 bg-amber-50 text-slate-950'
                      : 'border-amber-400 bg-white text-slate-900'
                  }`}
                >
                  <span
                    className={`${
                      isEnglishStage ? 'font-mono' : khmerFontClass
                    } text-2xl font-bold leading-normal`}
                  >
                    <span className="text-emerald-600">
                      {activeObstacle.text.slice(0, typedCount)}
                    </span>
                    <span className="underline decoration-amber-500 decoration-[3px] underline-offset-4">
                      {activeObstacle.text.slice(typedCount, typedCount + 1)}
                    </span>
                    <span className="text-slate-600">
                      {activeObstacle.text.slice(typedCount + 1)}
                    </span>
                  </span>
                  <span className="h-6 w-px bg-slate-200" />
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
                    <Keyboard className="h-4 w-4" />
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-xs text-blue-800 border border-blue-200">
                      {nextHint.modifier === 'shift'
                        ? `Shift+${nextHint.qwerty}`
                        : nextHint.modifier === 'altGr'
                        ? `AltGr+${nextHint.qwerty}`
                        : nextHint.qwerty}
                    </span>
                    <span className="hidden text-[11px] font-medium text-slate-500 sm:inline">
                      {formatStandaloneGlyph(nextHint.char)} · {nextHint.fingerLabel}
                    </span>
                  </span>
                </div>
              )}
            </div>

            {/* Obstacles & Targets */}
            {obstacles.map((obs) => {
              const screenX = obs.xWorld - worldX + HERO_SCREEN_X;
              if (screenX < -140 || screenX > 1300) return null;
              const isTarget = activeObstacle?.id === obs.id;

              return (
                <div
                  key={obs.id}
                  style={{
                    left: `${screenX}px`,
                    bottom: `${GROUND_HEIGHT}px`,
                  }}
                  className="pointer-events-none absolute z-10 flex flex-col items-center"
                >
                  {/* Floating Target Plaque above obstacle */}
                  {!obs.cleared && !obs.hit && (
                    <div
                      className={`${obs.kind === 'pipe' ? 'mb-11' : 'mb-2'} rounded-lg border-2 px-3 py-1 shadow-md transition-all ${
                        isTarget
                          ? stumbling
                            ? 'scale-105 border-rose-500 bg-rose-50'
                            : 'scale-110 border-amber-400 bg-white ring-4 ring-amber-300/55'
                          : 'border-slate-300 bg-white/95'
                      }`}
                    >
                      <span
                        className={`${
                          isEnglishStage ? 'font-mono' : khmerFontClass
                        } text-xl font-bold leading-snug`}
                      >
                        {isTarget ? (
                          <>
                            <span className="text-emerald-600">
                              {obs.text.slice(0, typedCount)}
                            </span>
                            <span className="text-slate-900">{obs.text.slice(typedCount)}</span>
                          </>
                        ) : (
                          <span className="text-slate-700">{obs.text}</span>
                        )}
                      </span>
                    </div>
                  )}

                  <MarioObstacleSprite
                    kind={obs.kind}
                    cleared={obs.cleared}
                    hit={obs.hit}
                    isTarget={isTarget}
                  />
                </div>
              );
            })}

            {/* Checkered Flagpole & Angkor-Crowned Castle */}
            {castleScreenX < 1450 && (
              <div
                style={{ left: `${castleScreenX}px`, bottom: `${GROUND_HEIGHT}px` }}
                className="pointer-events-none absolute z-10"
              >
                <MarioCastleAndFlag flagDropped={flagDropped} />
              </div>
            )}

            {/* Expressive Hero Mario Sprite */}
            <div
              style={{
                left: `${HERO_SCREEN_X}px`,
                bottom: `${GROUND_HEIGHT + heroJumpY}px`,
              }}
              className="pointer-events-none absolute z-20"
            >
              <MarioHeroSprite
                jumping={heroJumpY > 4}
                punching={punching}
                stumbling={stumbling}
                victory={phase === 'WIN'}
                waiting={waitingAtObstacle && phase === 'PLAYING'}
                fever={feverActive}
                squashX={squash.x}
                squashY={squash.y}
                legPhase={runLegPhase}
                isEn={isEnglishStage}
                jumpHeight={heroJumpY}
              />
            </div>

            {/* Smooth Rising Floating Popups */}
            {floatingPopups.map((fp) => (
              <div
                key={fp.id}
                style={{
                  left: `${fp.xScreen}px`,
                  bottom: `${fp.yBottom}px`,
                  color: fp.color,
                }}
                className="mario-popup-rise pointer-events-none absolute z-30 font-mono text-base font-black whitespace-nowrap drop-shadow-[0_2px_0_rgba(0,0,0,0.9)]"
              >
                {fp.label}
              </div>
            ))}
          </>
        )}

        {/* PAUSED OVERLAY */}
        {phase === 'PAUSED' && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-xs space-y-4 rounded-2xl border-[3px] border-amber-400 bg-slate-950 p-6 text-center text-white shadow-2xl">
              <div className="text-lg font-extrabold tracking-wide text-amber-300">
                {km ? 'ផ្អាកការលេង' : 'Paused'}
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{km ? 'បន្តលេង' : 'Resume'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startGame(levelId)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{km ? 'លេងឡើងវិញ' : 'Restart'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('MENU')}
                  className="rounded-xl border border-slate-700 px-5 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-900"
                >
                  {km ? 'ជ្រើសវគ្គ' : 'Worlds'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* WIN / GAME OVER OVERLAY */}
        {(phase === 'WIN' || phase === 'GAME_OVER') && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/55 p-4 text-center">
            <div className="w-full max-w-md space-y-4 rounded-2xl border-[3px] border-amber-400 bg-white p-6 shadow-2xl">
              {phase === 'WIN' ? (
                <div className="flex justify-center gap-1.5">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-8 w-8 ${
                        n <= starsEarned
                          ? 'fill-amber-400 text-amber-600'
                          : 'fill-slate-100 text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              ) : (
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                  <Heart className="h-6 w-6" />
                </div>
              )}

              <h2 className="font-khmer-moul text-xl leading-[1.5] text-slate-900">
                {phase === 'WIN'
                  ? km
                    ? 'ជ័យជម្នះ! ឆ្លងវគ្គជោគជ័យ'
                    : 'Course Clear!'
                  : km
                  ? 'សាកល្បងម្តងទៀត!'
                  : 'Game Over'}
              </h2>

              <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div>
                  <div className="text-slate-500">{km ? 'ពិន្ទុ' : 'Score'}</div>
                  <div className="font-mono text-base font-black tabular-nums text-rose-600">
                    {score}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">WPM</div>
                  <div className="font-mono text-base font-black tabular-nums text-blue-700">
                    {liveWpm}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">{km ? 'កាក់' : 'Coins'}</div>
                  <div className="font-mono text-base font-black tabular-nums text-amber-600">
                    {coins}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">{km ? 'ត្រឹមត្រូវ' : 'Acc'}</div>
                  <div className="font-mono text-base font-black tabular-nums text-emerald-600">
                    {accuracy}%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span>{km ? 'ខ្ពស់បំផុត' : 'Best'}:</span>
                  <strong className="font-mono text-slate-800">{Math.max(highScore, score)}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {km ? 'Combo ខ្ពស់' : 'Max Combo'}:{' '}
                  <strong className="font-mono text-slate-800">{maxCombo}×</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {phase === 'WIN' && nextLevelId !== levelId && (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => startGame(nextLevelId)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>
                      {km
                        ? `វគ្គបន្ទាប់ ${LEVEL_POOLS[nextLevelId].worldCode}`
                        : `Next ${LEVEL_POOLS[nextLevelId].worldCode}`}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  data-start={phase === 'GAME_OVER' ? 'true' : undefined}
                  onClick={() => startGame(levelId)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{km ? 'លេងម្តងទៀត' : 'Play Again'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('MENU')}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {km ? 'ជ្រើសវគ្គ' : 'Worlds'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Highlighted Keyboard Guide */}
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Keyboard className="h-3.5 w-3.5 text-blue-600" />
            <span className="font-semibold text-slate-800">
              {isEnglishStage
                ? 'English QWERTY Guide'
                : km
                ? 'ក្តាចុចខ្មែរ NiDA (ចុចតាមពណ៌ខៀវ)'
                : 'Khmer NiDA Keyboard Guide'}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono text-[11px] font-semibold text-slate-500">
              {paceMode === 'classic'
                ? km
                  ? 'Classic'
                  : 'Classic'
                : `${speedMultiplier}X`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowHands((v) => !v);
                inputRef.current?.focus();
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                showHands
                  ? 'border-blue-300 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Hand className="h-3 w-3" />
              <span>{km ? 'បង្ហាញដៃ' : 'Hands'}</span>
            </button>
            {phase === 'PLAYING' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPhase('MENU');
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
              >
                {km ? 'ប្តូរវគ្គ' : 'Change World'}
              </button>
            )}
          </div>
        </div>

        <VirtualKeyboard
          targetHint={phase === 'PLAYING' ? nextHint : null}
          pressedCode={pressedCode}
          pressedOutcome={pressedOutcome}
          keyboardLang={isEnglishStage ? 'en' : 'km'}
          uiLang={uiLang}
          size="sm"
          showHands={showHands}
        />
      </div>
    </div>
  );
};

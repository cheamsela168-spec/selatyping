import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Gauge,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import arenaBgImg from '../assets/images/kun_khmer_arena_bg_1798030117712.jpg';
import beltImg from '../assets/images/kun_khmer_belt_1798030119313.jpg';
import blueCornerImg from '../assets/images/kun_khmer_blue_corner_1798030119602.jpg';
import redCornerImg from '../assets/images/kun_khmer_red_corner_1798030117161.jpg';
import kkRedIdleImg from '../assets/images/kk_red_idle.png';
import kkRedStrikeImg from '../assets/images/kk_red_strike.png';
import kkRedKickImg from '../assets/images/kk_red_kick.png';
import kkBlueVeasnaImg from '../assets/images/kk_blue_veasna.png';
import kkBlueReachseiImg from '../assets/images/kk_blue_reachsei.png';
import kkBlueVireakImg from '../assets/images/kk_blue_vireak.png';
import kkFaceRedImg from '../assets/images/kk_face_red.png';
import kkFaceVeasnaImg from '../assets/images/kk_face_veasna.png';
import kkFaceReachseiImg from '../assets/images/kk_face_reachsei.png';
import kkFaceVireakImg from '../assets/images/kk_face_vireak.png';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import {
  findNextKeystrokeHint,
  formatStandaloneGlyph,
  getAlternativeNiDAHint,
  segmentKhmerClusters,
} from '../utils/khmerSegmenter';
import {
  playCrowdCheer,
  playPlayerHurt,
  playRingBell,
  playStrikeImpact,
  playStrikeWhoosh,
} from '../utils/kunKhmerAudio';
import {
  advanceAttackGauge,
  advanceToNextRound,
  applyCorrectKeystroke,
  applyWordStrike,
  applyWrongKeystroke,
  createInitialMatchState,
  KUN_KHMER_MOVE_META,
  KUN_KHMER_RIVALS,
  KunKhmerMatchState,
  KunKhmerPoolMode,
  KunKhmerStrikeWord,
  pickNextStrikeWord,
  PLAYER_MAX_HP,
} from '../utils/kunKhmerEngine';
import { playKeySound } from '../utils/sound';

interface KunKhmerBoxingGameProps {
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

type FighterPose =
  | 'idle'
  | 'jab'
  | 'hook'
  | 'elbow'
  | 'knee'
  | 'kick'
  | 'special'
  | 'hurt'
  | 'ko'
  | 'victory';

type TempoTier = 'normal' | 'pro' | 'legend';

interface StrikePopup {
  id: number;
  text: string;
  subText: string;
  comboText?: string;
  side: 'red' | 'blue';
  isSpecial: boolean;
}

interface ImpactBurst {
  id: number;
  side: 'red' | 'blue';
  isSpecial: boolean;
}

const TEMPO_TIERS: { id: TempoTier; mult: number; labelKm: string; labelEn: string }[] = [
  { id: 'normal', mult: 0.9, labelKm: 'ធម្មតា', labelEn: 'Normal' },
  { id: 'pro', mult: 1.1, labelKm: 'រហ័ស', labelEn: 'Pro' },
  { id: 'legend', mult: 1.35, labelKm: 'ជើងឯក', labelEn: 'Legend' },
];

const SPARK_VECTORS: Array<{ tx: number; ty: number; size: number; color: string }> = [
  { tx: 48, ty: -38, size: 6, color: '#FDE047' },
  { tx: -42, ty: -44, size: 5, color: '#FFFFFF' },
  { tx: 64, ty: -10, size: 5, color: '#F59E0B' },
  { tx: -58, ty: -14, size: 4, color: '#FDBA74' },
  { tx: 44, ty: 26, size: 5, color: '#FDE047' },
  { tx: -36, ty: 28, size: 4, color: '#FFFFFF' },
  { tx: 18, ty: -58, size: 5, color: '#FB923C' },
  { tx: -16, ty: -56, size: 4, color: '#FDE047' },
  { tx: 70, ty: 14, size: 4, color: '#FFFFFF' },
  { tx: -66, ty: 16, size: 4, color: '#F59E0B' },
  { tx: 32, ty: -62, size: 4, color: '#FBBF24' },
  { tx: -28, ty: 44, size: 4, color: '#FEF08A' },
];

const EMBERS = [
  { left: '12%', bottom: '12%', delay: '0s', dur: '3.6s', size: 3 },
  { left: '24%', bottom: '18%', delay: '1.1s', dur: '4.1s', size: 4 },
  { left: '38%', bottom: '10%', delay: '0.6s', dur: '3.3s', size: 3 },
  { left: '50%', bottom: '14%', delay: '1.8s', dur: '3.9s', size: 4 },
  { left: '62%', bottom: '16%', delay: '0.9s', dur: '3.5s', size: 3 },
  { left: '75%', bottom: '11%', delay: '1.5s', dur: '4.2s', size: 4 },
  { left: '86%', bottom: '15%', delay: '0.3s', dur: '3.7s', size: 3 },
  { left: '46%', bottom: '20%', delay: '2.3s', dur: '3.2s', size: 3 },
];

const CAM_FLASHES = [
  { left: '10%', top: '24%', delay: '0.3s', dur: '4.2s' },
  { left: '29%', top: '18%', delay: '1.9s', dur: '4.8s' },
  { left: '53%', top: '15%', delay: '2.9s', dur: '5.1s' },
  { left: '74%', top: '21%', delay: '1.1s', dur: '4.5s' },
  { left: '90%', top: '28%', delay: '3.1s', dur: '5.2s' },
];

const RIVAL_SPRITES: Record<string, string> = {
  veasna: kkBlueVeasnaImg,
  reachsei: kkBlueReachseiImg,
  vireak: kkBlueVireakImg,
};

const RIVAL_FACES: Record<string, string> = {
  veasna: kkFaceVeasnaImg,
  reachsei: kkFaceReachseiImg,
  vireak: kkFaceVireakImg,
};

interface KunKhmerFighterProps {
  side: 'red' | 'blue';
  pose: FighterPose;
  rivalId?: string;
  isActive?: boolean;
  isDanger?: boolean;
  isSpiritReady?: boolean;
  feint?: boolean;
}

const KunKhmerFighter: React.FC<KunKhmerFighterProps> = ({
  side,
  pose,
  rivalId = 'veasna',
  isActive = true,
  isDanger = false,
  isSpiritReady = false,
  feint = false,
}) => {
  const isRed = side === 'red';
  const isIdleBounce = pose === 'idle' && isActive;
  const bounceClass = isIdleBounce
    ? isRed
      ? 'kk-fighter-bounce-red'
      : 'kk-fighter-bounce-blue'
    : '';

  const dir = isRed ? 1 : -1;
  const isAttacking =
    pose === 'jab' ||
    pose === 'hook' ||
    pose === 'elbow' ||
    pose === 'knee' ||
    pose === 'kick' ||
    pose === 'special';

  const rootTransform = (() => {
    switch (pose) {
      case 'jab':
        return `translateX(${34 * dir}px)`;
      case 'hook':
        return `translateX(${46 * dir}px) rotate(${5 * dir}deg)`;
      case 'elbow':
        return `translateX(${54 * dir}px) rotate(${8 * dir}deg)`;
      case 'knee':
        return `translateX(${48 * dir}px) translateY(-20px)`;
      case 'kick':
        return `translateX(${40 * dir}px) translateY(-16px)`;
      case 'special':
        return `translateX(${64 * dir}px) translateY(-22px) scale(1.09)`;
      case 'hurt':
        return `translateX(${-30 * dir}px) rotate(${-11 * dir}deg)`;
      case 'ko':
        return `translateX(${-46 * dir}px) translateY(56px) rotate(${-84 * dir}deg)`;
      case 'victory':
        return 'translateY(-16px) scale(1.05)';
      default:
        if (!isRed && isDanger) {
          return `translateX(${14 * dir}px) rotate(${3 * dir}deg)`;
        }
        return feint ? `translateX(${12 * dir}px) rotate(${2 * dir}deg)` : 'translateX(0px)';
    }
  })();

  const activeRedPoseKey: 'idle' | 'strike' | 'kick' =
    pose === 'jab' || pose === 'hook' || pose === 'elbow' || pose === 'special'
      ? 'strike'
      : pose === 'knee' || pose === 'kick'
      ? 'kick'
      : 'idle';

  const hitToneFilter =
    pose === 'hurt'
      ? 'brightness(1.45) contrast(1.15) saturate(1.15)'
      : pose === 'special'
      ? 'brightness(1.16) contrast(1.1) saturate(1.2)'
      : pose === 'ko'
      ? 'brightness(0.78) saturate(0.7)'
      : 'brightness(1.03) contrast(1.06)';

  const rivalSprite = RIVAL_SPRITES[rivalId] || kkBlueVeasnaImg;

  return (
    <div className="relative flex flex-col items-end select-none pointer-events-none">
      {/* Spirit 100% golden chakra aura behind Red fighter */}
      {isSpiritReady && (
        <div
          className="kk-spirit-aura absolute -left-8 bottom-4 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.52)_0%,rgba(245,158,11,0.24)_45%,transparent_72%)] pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Rival danger telegraph glow when attack gauge >= 70% */}
      {isDanger && (
        <div
          className="kk-danger-pulse absolute -right-8 bottom-4 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(244,63,94,0.58)_0%,rgba(249,115,22,0.24)_45%,transparent_72%)] pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Grounded contact shadow on the ring canvas */}
      <div
        className="absolute bottom-1 left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-slate-950/80 transition-transform duration-150 motion-reduce:transition-none sm:w-36"
        style={{
          transform:
            pose === 'ko'
              ? `translateX(-50%) scaleX(1.7) translateX(${-16 * dir}px)`
              : pose === 'kick' || pose === 'knee' || pose === 'special'
              ? 'translateX(-50%) scaleX(1.28)'
              : 'translateX(-50%) scaleX(1)',
          opacity: pose === 'kick' || pose === 'knee' || pose === 'special' ? 0.44 : 0.78,
        }}
      />

      {/* Stable foot-anchored fighter slot */}
      <div className={`relative h-[205px] w-[112px] sm:h-[248px] sm:w-[136px] md:h-[278px] md:w-[152px] ${bounceClass}`}>
        {/* Kinetic motion-trail afterimage ghost behind Red fighter during strikes */}
        {isRed && isAttacking && (
          <img
            src={activeRedPoseKey === 'kick' ? kkRedKickImg : kkRedStrikeImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            draggable={false}
            style={{
              transform: `translateX(${pose === 'special' ? -26 : -16}px) scale(0.97)`,
              filter:
                pose === 'special'
                  ? 'brightness(1.3) sepia(1) saturate(3) hue-rotate(-10deg)'
                  : 'brightness(1.2) saturate(0.75)',
            }}
            className="absolute bottom-0 -left-7 h-[96%] w-auto max-w-none opacity-35 transition-transform duration-100 sm:-left-9"
          />
        )}

        <div
          className="relative h-full w-full transition-transform duration-150 ease-out motion-reduce:transition-none"
          style={{
            transform: rootTransform,
            transformOrigin: '50% 88%',
            filter: hitToneFilter,
          }}
        >
          {pose === 'special' && (
            <div
              className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.58)_0%,rgba(245,158,11,0.24)_50%,transparent_74%)] pointer-events-none"
              aria-hidden="true"
            />
          )}

          {isRed ? (
            <>
              <img
                src={kkRedIdleImg}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                draggable={false}
                className={`absolute bottom-0 left-0 h-full w-auto max-w-none select-none transition-opacity duration-75 ${
                  activeRedPoseKey === 'idle' ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={kkRedStrikeImg}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                draggable={false}
                className={`absolute bottom-0 -left-7 h-[96%] w-auto max-w-none select-none transition-opacity duration-75 sm:-left-9 ${
                  activeRedPoseKey === 'strike' ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={kkRedKickImg}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                draggable={false}
                className={`absolute bottom-1 -left-8 h-[96%] w-auto max-w-none select-none transition-opacity duration-75 sm:-left-10 ${
                  activeRedPoseKey === 'kick' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          ) : (
            <img
              src={rivalSprite}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              draggable={false}
              className="absolute bottom-0 right-0 h-full w-auto max-w-none select-none"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const KunKhmerBoxingGame: React.FC<KunKhmerBoxingGameProps> = ({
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
  const fontClass = khmerFont === 'battambang' ? 'font-khmer-battambang' : 'font-khmer-display';

  const [match, setMatch] = useState<KunKhmerMatchState>(() =>
    createInitialMatchState('khmer', 'MENU')
  );
  const [poolMode, setPoolMode] = useState<KunKhmerPoolMode>('khmer');
  const [tempoTier, setTempoTier] = useState<TempoTier>('normal');
  const [activeStrike, setActiveStrike] = useState<KunKhmerStrikeWord>(() =>
    pickNextStrikeWord('khmer', undefined, Math.random, 0)
  );
  const [typedCount, setTypedCount] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(false);

  const [playerPose, setPlayerPose] = useState<FighterPose>('idle');
  const [rivalPose, setRivalPose] = useState<FighterPose>('idle');
  const [impactFlash, setImpactFlash] = useState<'none' | 'normal' | 'special' | 'hurt'>('none');
  const [cameraKick, setCameraKick] = useState<'idle' | 'strike' | 'heavy' | 'hurt'>('idle');
  const [shakeInfo, setShakeInfo] = useState<{ id: number; level: 'none' | 'light' | 'heavy' }>({
    id: 0,
    level: 'none',
  });
  const [burst, setBurst] = useState<ImpactBurst | null>(null);
  const [popup, setPopup] = useState<StrikePopup | null>(null);
  const [playerFeint, setPlayerFeint] = useState(false);
  const [wordPulseKey, setWordPulseKey] = useState(0);

  const matchRef = useRef(match);
  matchRef.current = match;
  const activeStrikeRef = useRef(activeStrike);
  activeStrikeRef.current = activeStrike;
  const typedCountRef = useRef(typedCount);
  typedCountRef.current = typedCount;
  const poolModeRef = useRef(poolMode);
  poolModeRef.current = poolMode;

  const startTimeRef = useRef<number>(Date.now());
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const reportedRef = useRef(false);
  const popupIdRef = useRef(1);
  const poseTimersRef = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  const rival = KUN_KHMER_RIVALS[match.rivalIndex];
  const activeTempoMult =
    (TEMPO_TIERS.find((t) => t.id === tempoTier)?.mult ?? 1) * speedMultiplier;

  const clearPoseTimers = useCallback(() => {
    poseTimersRef.current.forEach((id) => window.clearTimeout(id));
    poseTimersRef.current = [];
  }, []);

  const schedulePoseTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    poseTimersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => clearPoseTimers();
  }, [clearPoseTimers]);

  const showPopup = useCallback(
    (
      text: string,
      subText: string,
      side: 'red' | 'blue',
      isSpecial = false,
      comboText?: string
    ) => {
      const id = popupIdRef.current++;
      setPopup({ id, text, subText, comboText, side, isSpecial });
      schedulePoseTimeout(() => {
        setPopup((curr) => (curr && curr.id === id ? null : curr));
      }, 860);
    },
    [schedulePoseTimeout]
  );

  const triggerBurst = useCallback(
    (side: 'red' | 'blue', isSpecial: boolean) => {
      const id = popupIdRef.current++;
      setBurst({ id, side, isSpecial });
      schedulePoseTimeout(() => {
        setBurst((curr) => (curr && curr.id === id ? null : curr));
      }, 450);
    },
    [schedulePoseTimeout]
  );

  const triggerShake = useCallback(
    (level: 'light' | 'heavy') => {
      const id = popupIdRef.current++;
      setShakeInfo({ id, level });
      schedulePoseTimeout(() => {
        setShakeInfo((curr) => (curr.id === id ? { id, level: 'none' } : curr));
      }, level === 'heavy' ? 340 : 210);
    },
    [schedulePoseTimeout]
  );

  const triggerCameraKick = useCallback(
    (kind: 'strike' | 'heavy' | 'hurt') => {
      setCameraKick(kind);
      schedulePoseTimeout(() => setCameraKick('idle'), kind === 'heavy' ? 220 : 140);
    },
    [schedulePoseTimeout]
  );

  const reportMatchFinished = useCallback(
    (finalState: KunKhmerMatchState) => {
      if (reportedRef.current) return;
      reportedRef.current = true;

      const elapsedSec = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
      const total = finalState.hits + finalState.misses;
      const accuracy = total > 0 ? Math.round((finalState.hits / total) * 100) : 100;
      const wpm = Math.max(1, Math.round((finalState.hits / 5) / (elapsedSec / 60)));

      onComplete(
        {
          id: `kun-khmer-${Date.now()}`,
          lessonId: `arcade-kun-khmer-${finalState.poolMode}`,
          lessonTitle: 'Kun Khmer Boxing Typing',
          lessonTitleKm: 'ប្រដាល់គុនខ្មែរ Typing',
          mode: 'arcade',
          wpm,
          cpm: Math.round(wpm * 5),
          accuracy,
          elapsedSeconds: Math.round(elapsedSec),
          totalKeystrokes: total,
          errorCount: finalState.misses,
          clustersCompleted: finalState.wordsCleared,
          timestamp: Date.now(),
        },
        charStatsRef.current,
        finalState.score
      );
    },
    [onComplete]
  );

  const triggerRivalAttackFx = useCallback(
    (dmg: number, defeated: boolean) => {
      playStrikeWhoosh(soundEnabled, 'heavy');
      playPlayerHurt(soundEnabled);
      setRivalPose('hook');
      setPlayerPose(defeated ? 'ko' : 'hurt');
      setImpactFlash('hurt');
      triggerCameraKick('hurt');
      triggerShake('heavy');
      triggerBurst('red', false);
      showPopup(`-${dmg}`, km ? 'ត្រូវវាយបក!' : 'Counter Hit!', 'red', false);

      schedulePoseTimeout(() => setImpactFlash('none'), 240);
      schedulePoseTimeout(() => {
        if (!defeated) {
          setRivalPose('idle');
          setPlayerPose('idle');
        }
      }, 400);

      if (defeated) {
        playRingBell(soundEnabled, 3);
      }
    },
    [km, schedulePoseTimeout, showPopup, soundEnabled, triggerBurst, triggerCameraKick, triggerShake]
  );

  // Main combat attack-gauge RAF loop
  useEffect(() => {
    if (match.phase !== 'PLAYING') return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = lastTs;

    const tick = (now: number) => {
      const dtSec = Math.max(0, (now - lastTs) / 1000);
      lastTs = now;

      const curr = matchRef.current;
      if (curr.phase !== 'PLAYING') return;

      const result = advanceAttackGauge(curr, dtSec, activeTempoMult);
      matchRef.current = result.state;

      if (result.rivalAttacked || now - lastUiSync >= 65) {
        lastUiSync = now;
        setMatch(result.state);
      }

      if (result.rivalAttacked) {
        const defeated = result.state.phase === 'DEFEAT';
        triggerRivalAttackFx(result.damageTaken, defeated);
        if (defeated) {
          reportMatchFinished(result.state);
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTempoMult, match.phase, reportMatchFinished, triggerRivalAttackFx]);

  const startMatch = useCallback(
    (mode: KunKhmerPoolMode = poolModeRef.current) => {
      clearPoseTimers();
      setPoolMode(mode);
      poolModeRef.current = mode;

      const initial = createInitialMatchState(mode, 'PLAYING');
      matchRef.current = initial;
      setMatch(initial);

      const firstWord = pickNextStrikeWord(mode, undefined, Math.random, 0);
      activeStrikeRef.current = firstWord;
      setActiveStrike(firstWord);
      typedCountRef.current = 0;
      setTypedCount(0);
      setWrongFlash(false);
      setPlayerPose('idle');
      setRivalPose('idle');
      setImpactFlash('none');
      setCameraKick('idle');
      setPopup(null);
      startTimeRef.current = Date.now();
      charStatsRef.current = {};
      reportedRef.current = false;

      playRingBell(soundEnabled, 1);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    },
    [clearPoseTimers, soundEnabled]
  );

  const startNextRound = useCallback(() => {
    clearPoseTimers();
    const nextState = advanceToNextRound(matchRef.current);
    matchRef.current = nextState;
    setMatch(nextState);

    const nextWord = pickNextStrikeWord(
      poolModeRef.current,
      activeStrikeRef.current.word,
      Math.random,
      nextState.rivalIndex
    );
    activeStrikeRef.current = nextWord;
    setActiveStrike(nextWord);
    typedCountRef.current = 0;
    setTypedCount(0);
    setPlayerPose('idle');
    setRivalPose('idle');
    setImpactFlash('none');
    setCameraKick('idle');
    setPopup(null);

    playRingBell(soundEnabled, 1);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [clearPoseTimers, soundEnabled]);

  const togglePause = useCallback(() => {
    setMatch((curr) => {
      if (curr.phase === 'PLAYING') return { ...curr, phase: 'PAUSED' };
      if (curr.phase === 'PAUSED') {
        window.setTimeout(() => inputRef.current?.focus(), 30);
        return { ...curr, phase: 'PLAYING' };
      }
      return curr;
    });
  }, []);

  const processTyped = useCallback(
    (typedStr: string) => {
      const curr = matchRef.current;
      if (curr.phase !== 'PLAYING' || !typedStr) return;

      const strike = activeStrikeRef.current;
      const cursor = typedCountRef.current;
      const remaining = strike.word.slice(cursor);
      const isEnglish = strike.lang === 'en';
      const normalized = isEnglish ? typedStr.toLowerCase() : typedStr;

      const matches = remaining.startsWith(normalized);
      const expectedChar = remaining[0];

      if (matches) {
        if (expectedChar) {
          const prevStat = charStatsRef.current[expectedChar] || { hits: 0, misses: 0 };
          charStatsRef.current[expectedChar] = { ...prevStat, hits: prevStat.hits + 1 };
        }
        playKeySound('hit', soundEnabled, { profile: soundProfile });

        const updatedHits = applyCorrectKeystroke(curr, normalized.length);
        const nextCursor = cursor + normalized.length;

        if (nextCursor >= strike.word.length) {
          const outcome = applyWordStrike(updatedHits, strike);
          matchRef.current = outcome.state;
          setMatch(outcome.state);
          typedCountRef.current = 0;
          setTypedCount(0);
          setPlayerFeint(false);
          setWordPulseKey((k) => k + 1);

          const moveMeta = KUN_KHMER_MOVE_META[outcome.move];
          const isHeavyMove =
            outcome.isSpecial ||
            outcome.isKo ||
            outcome.move === 'elbow' ||
            outcome.move === 'knee' ||
            outcome.move === 'kick';
          playStrikeWhoosh(soundEnabled, isHeavyMove ? 'heavy' : 'light');
          playStrikeImpact(soundEnabled, outcome.move);
          if (outcome.state.combo >= 3 && !outcome.isKo) {
            playCrowdCheer(soundEnabled);
          }

          setPlayerPose(outcome.move);
          setRivalPose(outcome.isKo ? 'ko' : 'hurt');
          setImpactFlash(outcome.isSpecial || outcome.isKo ? 'special' : 'normal');
          triggerCameraKick(outcome.isSpecial || outcome.isKo ? 'heavy' : 'strike');
          triggerShake(isHeavyMove ? 'heavy' : 'light');
          triggerBurst('blue', outcome.isSpecial || outcome.isKo);

          const comboText =
            outcome.state.combo >= 2
              ? `${outcome.state.combo}x COMBO`
              : undefined;

          showPopup(
            outcome.isKo ? 'KO!' : `-${outcome.damage}`,
            km ? moveMeta.labelKm : moveMeta.labelEn,
            'blue',
            outcome.isSpecial || outcome.isKo,
            comboText
          );

          schedulePoseTimeout(() => setImpactFlash('none'), outcome.isSpecial ? 320 : 190);

          if (outcome.isKo) {
            playRingBell(soundEnabled, 3);
            playCrowdCheer(soundEnabled);
            setPlayerPose('victory');
            if (outcome.state.phase === 'VICTORY') {
              fireDailyGoalConfetti();
              reportMatchFinished(outcome.state);
            }
          } else {
            schedulePoseTimeout(() => {
              setPlayerPose('idle');
              setRivalPose('idle');
            }, outcome.isSpecial ? 460 : 360);
            const nextWord = pickNextStrikeWord(
              poolModeRef.current,
              strike.word,
              Math.random,
              outcome.state.rivalIndex
            );
            activeStrikeRef.current = nextWord;
            setActiveStrike(nextWord);
          }
        } else {
          matchRef.current = updatedHits;
          setMatch(updatedHits);
          typedCountRef.current = nextCursor;
          setTypedCount(nextCursor);
          setPlayerFeint(true);
          schedulePoseTimeout(() => setPlayerFeint(false), 110);
        }
      } else {
        if (expectedChar) {
          const prevStat = charStatsRef.current[expectedChar] || { hits: 0, misses: 0 };
          charStatsRef.current[expectedChar] = { ...prevStat, misses: prevStat.misses + 1 };
        }
        playKeySound('error', soundEnabled, { profile: soundProfile });
        const penalized = applyWrongKeystroke(curr);
        matchRef.current = penalized;
        setMatch(penalized);
        setWrongFlash(true);
        triggerShake('light');
        schedulePoseTimeout(() => setWrongFlash(false), 180);
      }
    },
    [
      km,
      reportMatchFinished,
      schedulePoseTimeout,
      showPopup,
      soundEnabled,
      soundProfile,
      triggerBurst,
      triggerCameraKick,
      triggerShake,
    ]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        togglePause();
        return;
      }
      if (
        matchRef.current.phase !== 'PLAYING' ||
        inputMode === 'ime' ||
        isComposingRef.current ||
        e.nativeEvent.isComposing
      ) {
        return;
      }
      const strike = activeStrikeRef.current;
      const remaining = strike.word.slice(typedCountRef.current);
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
        language: strike.lang,
        expectedChar: remaining[0],
        candidateTargets: remaining ? [remaining] : undefined,
      });
      if (mapped) {
        e.preventDefault();
        lastProcessHandledRef.current = { text: mapped, at: Date.now() };
        processTyped(mapped);
      }
    },
    [inputMode, processTyped, togglePause]
  );

  const commitImeValue = useCallback(
    (rawVal: string) => {
      if (!rawVal || matchRef.current.phase !== 'PLAYING') return;
      const strike = activeStrikeRef.current;
      const remaining = strike.word.slice(typedCountRef.current);
      const resolved = resolveTypingGameImeInput({
        value: rawVal,
        inputMode: inputMode === 'ime' ? 'os' : 'automap',
        language: strike.lang,
        expectedChar: remaining[0],
        candidateTargets: remaining ? [remaining] : undefined,
      });
      if (!resolved) return;
      const dup = lastProcessHandledRef.current;
      if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
        lastProcessHandledRef.current = null;
        return;
      }
      processTyped(resolved);
    },
    [inputMode, processTyped]
  );

  const clusters = useMemo(() => segmentKhmerClusters(activeStrike.word), [activeStrike.word]);
  const remainingText = activeStrike.word.slice(typedCount);
  const nextHint = useMemo(
    () =>
      findNextKeystrokeHint(
        remainingText,
        typedCount > 0 ? activeStrike.word[typedCount - 1] : undefined,
        activeStrike.lang,
        uiLang
      ),
    [activeStrike.lang, activeStrike.word, remainingText, typedCount, uiLang]
  );
  const altHint = useMemo(
    () => (nextHint ? getAlternativeNiDAHint(nextHint.char) : null),
    [nextHint]
  );

  const liveAccuracy = useMemo(() => {
    const total = match.hits + match.misses;
    return total > 0 ? Math.round((match.hits / total) * 100) : 100;
  }, [match.hits, match.misses]);

  const liveWpm = useMemo(() => {
    const elapsedMin = Math.max(0.08, (Date.now() - startTimeRef.current) / 60000);
    return Math.round((match.hits / 5) / elapsedMin);
  }, [match.hits]);

  const playerHpPct = Math.round((match.playerHp / PLAYER_MAX_HP) * 100);
  const rivalHpPct = Math.round((match.rivalHp / rival.maxHp) * 100);
  const wordChargePct = Math.min(
    100,
    Math.round((typedCount / Math.max(1, activeStrike.word.length)) * 100)
  );
  const spiritReady = match.spiritPct >= 100;
  const isDangerIncoming = match.phase === 'PLAYING' && match.attackPct >= 72;
  const isHotCombo = match.phase === 'PLAYING' && match.combo >= 3;
  const activeMoveMeta = KUN_KHMER_MOVE_META[spiritReady ? 'special' : activeStrike.move];

  const cameraTransform = (() => {
    if (cameraKick === 'heavy') return 'scale(1.045) translateX(7px)';
    if (cameraKick === 'strike') return 'scale(1.022) translateX(4px)';
    if (cameraKick === 'hurt') return 'scale(1.035) translateX(-7px)';
    return 'scale(1) translateX(0px)';
  })();

  const poolOptions: { id: KunKhmerPoolMode; label: string }[] = [
    { id: 'khmer', label: km ? 'ខ្មែរ (NiDA)' : 'Khmer (NiDA)' },
    { id: 'english', label: 'English' },
    { id: 'bilingual', label: km ? 'ទ្វេភាសា' : 'Bilingual' },
  ];

  return (
    <div
      className="font-khmer-ui space-y-3"
      onClick={() => {
        if (match.phase === 'PLAYING') inputRef.current?.focus();
      }}
    >
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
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
        aria-label={km ? 'វាយពាក្យដើម្បីប្រកួតប្រដាល់គុនខ្មែរ' : 'Type words to strike in Kun Khmer Boxing'}
        className="sr-only"
      />

      {/* Arena Stage Container */}
      <div
        key={`shake-${shakeInfo.id}`}
        className={`relative overflow-hidden rounded-2xl border bg-slate-950 shadow-2xl ${
          spiritReady
            ? 'border-amber-400/90 shadow-amber-500/25'
            : isDangerIncoming
            ? 'border-rose-500/80 shadow-rose-500/20'
            : 'border-amber-500/35'
        } ${
          shakeInfo.level === 'heavy'
            ? 'kk-shake-heavy'
            : shakeInfo.level === 'light'
            ? 'kk-shake-light'
            : ''
        }`}
      >
        {/* Top Broadcast Fight HUD */}
        <div className="relative z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-amber-400/25 bg-slate-950/95 px-3 py-3 sm:px-5">
          {/* Red Corner (Player) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 bg-gradient-to-b from-red-950 to-slate-950 transition-colors sm:h-13 sm:w-13 ${
                playerHpPct <= 30 ? 'border-rose-400' : 'border-red-500'
              }`}
            >
              <img
                src={kkFaceRedImg}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = redCornerImg;
                }}
                alt={km ? 'អ្នកប្រដាល់គុនខ្មែរ បង្គោលក្រហម' : 'Red Corner Kun Khmer Fighter'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="truncate font-bold text-red-300">
                  {km ? 'បង្គោលក្រហម (អ្នក)' : 'Red Corner (You)'}
                </span>
                <span className="shrink-0 font-mono font-bold text-white tabular-nums">
                  {match.playerHp}/{PLAYER_MAX_HP}
                </span>
              </div>

              {/* Layered Fighting Game HP Bar with delayed white ghost damage trail */}
              <div className="relative h-3 w-full overflow-hidden rounded-sm bg-slate-800/90 ring-1 ring-white/10">
                <div
                  className="absolute inset-y-0 left-0 bg-white/75 transition-all duration-500 ease-out motion-reduce:transition-none"
                  style={{ width: `${playerHpPct}%` }}
                />
                <div
                  className={`relative h-full transition-all duration-150 motion-reduce:transition-none ${
                    playerHpPct <= 30
                      ? 'bg-gradient-to-r from-rose-600 to-red-400'
                      : 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-400'
                  }`}
                  style={{ width: `${playerHpPct}%` }}
                />
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                <span className={`inline-flex items-center gap-1 font-semibold ${spiritReady ? 'text-amber-300' : 'text-slate-300'}`}>
                  <Zap className="h-3 w-3 text-amber-400" />
                  <span>
                    {spiritReady
                      ? km
                        ? 'កែងហោះរួចរាល់!'
                        : 'Special Ready!'
                      : km
                      ? 'ថាមពលគុន'
                      : 'Spirit'}
                  </span>
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-slate-800">
                  <div
                    className={`h-full transition-all duration-150 motion-reduce:transition-none ${
                      spiritReady
                        ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.round(match.spiritPct)}%` }}
                  />
                </div>
                <span className="font-mono text-amber-200 tabular-nums">
                  {Math.round(match.spiritPct)}%
                </span>
              </div>
            </div>
          </div>

          {/* Center Championship Scoreboard */}
          <div className="flex flex-col items-center justify-center px-2 text-center">
            {/* 3-Round Tournament Progression Bar */}
            <div className="mb-1 flex items-center gap-1.5" aria-label={km ? `ទឹកទី ${rival.round}` : `Round ${rival.round}`}>
              {KUN_KHMER_RIVALS.map((r, idx) => {
                const isDefeated = idx < match.knockouts;
                const isCurrent = idx === match.rivalIndex;
                return (
                  <span
                    key={r.id}
                    className={`h-1.5 rounded-full transition-all ${
                      isDefeated
                        ? 'w-4 bg-emerald-400'
                        : isCurrent
                        ? 'w-6 bg-amber-400'
                        : 'w-3 bg-slate-700'
                    }`}
                  />
                );
              })}
              <span className="ml-1 text-[10px] font-bold tracking-wider text-amber-300">
                {km ? `ទឹក ${rival.round}/${KUN_KHMER_RIVALS.length}` : `R${rival.round}/${KUN_KHMER_RIVALS.length}`}
              </span>
            </div>

            <div className="font-mono text-xl font-black tracking-tight text-white tabular-nums leading-none sm:text-2xl">
              {match.score}
            </div>

            <div className="mt-1 flex items-center gap-2.5 text-[11px] text-slate-300 tabular-nums">
              <span
                key={`combo-${match.combo}`}
                className={`inline-flex items-center gap-0.5 font-bold ${
                  match.combo >= 3
                    ? 'kk-combo-pop text-amber-300'
                    : match.combo >= 1
                    ? 'text-amber-400'
                    : 'text-slate-500'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {match.combo}x
              </span>

              {match.phase === 'PLAYING' || match.phase === 'PAUSED' ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePause();
                    }}
                    className="rounded-md bg-slate-800/80 p-1 text-slate-200 transition-colors hover:bg-slate-700 hover:text-white"
                    aria-label={match.phase === 'PAUSED' ? (km ? 'បន្ត' : 'Resume') : km ? 'ផ្អាក' : 'Pause'}
                  >
                    {match.phase === 'PAUSED' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startMatch(poolMode);
                    }}
                    className="rounded-md bg-slate-800/80 p-1 text-slate-200 transition-colors hover:bg-slate-700 hover:text-white"
                    aria-label={km ? 'ចាប់ផ្តើមថ្មី' : 'Restart'}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <span className="text-slate-400">
                  {km ? `កំពូល ${Math.max(highScore, match.score)}` : `Best ${Math.max(highScore, match.score)}`}
                </span>
              )}
            </div>
          </div>

          {/* Blue Corner (Rival) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="shrink-0 font-mono font-bold text-white tabular-nums">
                  {match.rivalHp}/{rival.maxHp}
                </span>
                <span className="truncate font-bold text-sky-300">
                  {km ? rival.nameKm : rival.nameEn}
                </span>
              </div>

              <div className="relative h-3 w-full overflow-hidden rounded-sm bg-slate-800/90 ring-1 ring-white/10">
                <div
                  className="ml-auto h-full bg-white/75 transition-all duration-500 ease-out motion-reduce:transition-none"
                  style={{ width: `${rivalHpPct}%` }}
                />
                <div
                  className="absolute inset-y-0 right-0 bg-gradient-to-l from-blue-600 via-sky-500 to-cyan-300 transition-all duration-150 motion-reduce:transition-none"
                  style={{ width: `${rivalHpPct}%` }}
                />
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    isDangerIncoming ? 'text-rose-400' : 'text-rose-300'
                  }`}
                >
                  {Math.round(match.attackPct)}%
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-sm bg-slate-800">
                  <div
                    className={`ml-auto h-full transition-all duration-100 motion-reduce:transition-none ${
                      isDangerIncoming
                        ? 'bg-gradient-to-l from-rose-500 to-amber-400'
                        : 'bg-orange-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.round(match.attackPct))}%` }}
                  />
                </div>
                <span className="inline-flex items-center gap-1 font-semibold text-rose-200">
                  <ShieldAlert className={`h-3 w-3 ${isDangerIncoming ? 'text-rose-400' : 'text-rose-400/80'}`} />
                  <span>{km ? 'វាយបក' : 'Counter'}</span>
                </span>
              </div>
            </div>

            <div
              className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 bg-gradient-to-b from-blue-950 to-slate-950 transition-colors sm:h-13 sm:w-13 ${
                isDangerIncoming ? 'border-rose-400' : 'border-blue-500'
              }`}
            >
              <img
                src={RIVAL_FACES[rival.id] || blueCornerImg}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = blueCornerImg;
                }}
                alt={km ? rival.nameKm : rival.nameEn}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Stadium Ring Viewport with dynamic camera impact zoom */}
        <div className="relative h-[295px] sm:h-[345px] md:h-[375px] overflow-hidden bg-slate-900">
          {/* Dynamic Camera Wrapper */}
          <div
            className="relative h-full w-full transition-transform duration-150 ease-out motion-reduce:transition-none"
            style={{ transform: cameraTransform }}
          >
            {/* Generated Kun Khmer stadium artwork */}
            <img
              src={arenaBgImg}
              alt={km ? 'សង្វៀនប្រដាល់គុនខ្មែរ' : 'Kun Khmer Boxing Stadium Ring'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/10 to-slate-950/80" />

            {/* Sweeping golden stadium spotlights */}
            <svg
              viewBox="0 0 200 420"
              className="kk-spotlight-left pointer-events-none absolute -top-10 left-[14%] h-[420px] w-48"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="kkSpotLeft" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity={isHotCombo || spiritReady ? '0.44' : '0.32'} />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="78,0 122,0 200,420 0,420" fill="url(#kkSpotLeft)" />
            </svg>
            <svg
              viewBox="0 0 200 420"
              className="kk-spotlight-right pointer-events-none absolute -top-10 right-[14%] h-[420px] w-48"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="kkSpotRight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#BAE6FD" stopOpacity={isHotCombo || spiritReady ? '0.38' : '0.28'} />
                  <stop offset="55%" stopColor="#FDE047" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="78,0 122,0 200,420 0,420" fill="url(#kkSpotRight)" />
            </svg>

            {/* Radial speed-lines during hot combos (>=3x) or Special ready */}
            {(isHotCombo || spiritReady) && (
              <svg
                viewBox="0 0 800 400"
                preserveAspectRatio="none"
                className="kk-speedline-pulse pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <g stroke={spiritReady ? '#FDE047' : '#FB923C'} strokeWidth="2" strokeOpacity="0.32">
                  <line x1="0" y1="20" x2="170" y2="130" />
                  <line x1="0" y1="110" x2="130" y2="170" />
                  <line x1="0" y1="310" x2="150" y2="250" />
                  <line x1="800" y1="20" x2="630" y2="130" />
                  <line x1="800" y1="110" x2="670" y2="170" />
                  <line x1="800" y1="310" x2="650" y2="250" />
                </g>
              </svg>
            )}

            {/* Animated stadium crowd silhouettes cheering along lower arena rim */}
            <div
              aria-hidden="true"
              className="kk-crowd-wave pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-50"
            >
              <svg viewBox="0 0 800 60" preserveAspectRatio="none" className="h-full w-full fill-slate-950">
                <path d="M0,60 L0,38 Q22,22 44,38 Q65,24 88,40 Q112,20 136,39 Q162,25 188,41 Q215,24 242,38 Q270,22 298,40 Q330,28 360,42 Q400,26 440,42 Q472,24 504,39 Q536,20 568,40 Q600,24 632,38 Q664,22 696,40 Q728,24 760,38 Q780,26 800,38 L800,60 Z" />
              </svg>
            </div>

            {/* Crowd camera flash pops */}
            {CAM_FLASHES.map((fl, i) => (
              <span
                key={i}
                className="kk-cam-flash pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.35)_30%,transparent_70%)]"
                style={{
                  left: fl.left,
                  top: fl.top,
                  animationDelay: fl.delay,
                  animationDuration: fl.dur,
                }}
                aria-hidden="true"
              />
            ))}

            {/* Rising golden stadium embers */}
            {EMBERS.map((em, i) => (
              <span
                key={i}
                className="kk-ember-rise pointer-events-none absolute rounded-full bg-amber-300/85"
                style={{
                  left: em.left,
                  bottom: em.bottom,
                  width: em.size,
                  height: em.size,
                  animationDelay: em.delay,
                  animationDuration: em.dur,
                }}
                aria-hidden="true"
              />
            ))}

            {/* Warm combo mat glow */}
            {isHotCombo && (
              <div
                className="pointer-events-none absolute inset-x-10 bottom-0 h-24 bg-[linear-gradient(0deg,rgba(245,158,11,0.36)_0%,rgba(249,115,22,0.1)_55%,transparent_100%)]"
                aria-hidden="true"
              />
            )}

            {/* Danger red vignette when rival counter is nearly full */}
            {isDangerIncoming && (
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(225,29,72,0.36)_100%)]"
                aria-hidden="true"
              />
            )}

            {/* Hit flash overlay */}
            {impactFlash !== 'none' && (
              <div
                className={`absolute inset-0 pointer-events-none transition-opacity duration-150 ${
                  impactFlash === 'special'
                    ? 'bg-amber-400/30'
                    : impactFlash === 'hurt'
                    ? 'bg-red-600/34'
                    : 'bg-white/16'
                }`}
              />
            )}

            {/* Photorealistic Kun Khmer fighters standing cleanly inside the canvas ring ropes */}
            <div className="relative z-10 flex h-full items-end justify-center gap-12 px-4 pb-6 sm:gap-20 sm:pb-8 md:gap-28">
              <KunKhmerFighter
                side="red"
                pose={playerPose}
                isActive={match.phase !== 'PAUSED'}
                isSpiritReady={spiritReady && match.phase === 'PLAYING'}
                feint={playerFeint}
              />
              <KunKhmerFighter
                side="blue"
                pose={rivalPose}
                rivalId={rival.id}
                isActive={match.phase !== 'PAUSED'}
                isDanger={match.phase === 'PLAYING' && match.attackPct >= 70}
              />
            </div>

            {/* Dynamic shockwave rings + flying spark particles */}
            {burst && (
              <div
                key={burst.id}
                className={`pointer-events-none absolute top-[45%] z-20 ${
                  burst.side === 'blue' ? 'left-[55%]' : 'left-[45%]'
                }`}
                aria-hidden="true"
              >
                <span
                  className={`kk-shockwave absolute left-0 top-0 h-22 w-22 rounded-full border-4 ${
                    burst.isSpecial
                      ? 'border-amber-300 shadow-[0_0_24px_#FDE047]'
                      : burst.side === 'red'
                      ? 'border-rose-500'
                      : 'border-white'
                  }`}
                />
                {SPARK_VECTORS.map((sp, idx) => (
                  <span
                    key={idx}
                    className="kk-spark-fly absolute left-0 top-0 rounded-full"
                    style={
                      {
                        width: sp.size,
                        height: sp.size,
                        backgroundColor: burst.side === 'red' ? '#FB7185' : sp.color,
                        '--tx': `${sp.tx * (burst.isSpecial ? 1.5 : 1)}px`,
                        '--ty': `${sp.ty * (burst.isSpecial ? 1.5 : 1)}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
                {burst.side === 'blue' && (
                  <svg
                    viewBox="0 0 120 120"
                    className="absolute left-0 top-0 h-28 w-28 -translate-x-1/2 -translate-y-1/2"
                  >
                    <polygon
                      points="60,4 73,42 114,34 84,60 112,88 72,78 60,116 48,78 8,88 36,60 6,34 47,42"
                      fill={burst.isSpecial ? '#FDE047' : '#FDBA74'}
                      opacity="0.92"
                    />
                    <circle cx="60" cy="60" r={burst.isSpecial ? 22 : 14} fill="#FFFFFF" opacity="0.96" />
                  </svg>
                )}
              </div>
            )}

            {/* Pop-and-rise floating move / damage / combo callout */}
            {popup && (
              <div
                key={popup.id}
                className={`kk-popup-rise pointer-events-none absolute top-14 z-30 text-center ${
                  popup.side === 'blue' ? 'left-[59%]' : 'left-[41%]'
                }`}
              >
                <div
                  className={`font-mono font-black drop-shadow-[0_4px_10px_rgba(0,0,0,0.92)] ${
                    popup.isSpecial
                      ? 'text-4xl text-amber-300 sm:text-5xl'
                      : popup.side === 'red'
                      ? 'text-3xl text-rose-400 sm:text-4xl'
                      : 'text-3xl text-white sm:text-4xl'
                  }`}
                >
                  {popup.text}
                </div>
                <div
                  className={`text-xs font-extrabold drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] ${fontClass} ${
                    popup.isSpecial ? 'text-amber-200' : 'text-slate-100'
                  }`}
                >
                  {popup.subText}
                </div>
                {popup.comboText && (
                  <div className="mt-0.5 font-mono text-[11px] font-black tracking-wider text-amber-300 drop-shadow">
                    {popup.comboText}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Broadcast Telemetry Strip (No overlay blocking fighters) */}
          {match.phase === 'PLAYING' && (
            <div className="pointer-events-none absolute inset-x-4 top-3 z-20 flex items-center justify-between gap-3 text-xs drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
              <div className="font-medium text-amber-200/95">
                {km ? rival.stageKm : rival.stageEn} ·{' '}
                <span className="font-mono tabular-nums">{liveWpm} WPM</span> ·{' '}
                <span className="font-mono tabular-nums">{liveAccuracy}%</span>
              </div>

              {isDangerIncoming && (
                <div className="font-bold tracking-wide text-rose-300">
                  {km ? 'ប្រយ័ត្ន! គូប្រកួតត្រៀមវាយបក!' : 'Counter Strike Incoming!'}
                </div>
              )}
            </div>
          )}

          {/* MENU OVERLAY: Modern Tournament Fight Night Card */}
          {match.phase === 'MENU' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/78 px-4 py-4 text-center backdrop-blur-[2px]">
              <h2 className={`text-2xl font-black tracking-tight text-amber-300 sm:text-4xl drop-shadow ${fontClass}`}>
                {km ? 'ប្រដាល់គុនខ្មែរ Typing' : 'Kun Khmer Boxing Typing'}
              </h2>
              <p className="mt-1.5 max-w-xl text-xs text-slate-200 sm:text-sm">
                {km
                  ? 'ទឹកទី ១ វាយអក្សរមួយៗ (ស ដ ថ ង ្ ក ល...) · ទឹកទី ២ ពាក្យខ្លី · ទឹកទី ៣ ពាក្យជើងឯក!'
                  : 'Round 1: Single keystrokes · Round 2: Short words · Round 3: Championship combos!'}
              </p>

              {/* 3-Rival Tournament Ladder Preview */}
              <div className="mt-3 hidden w-full max-w-lg grid-cols-3 gap-2 sm:grid">
                {KUN_KHMER_RIVALS.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-2.5 py-1.5 text-left"
                  >
                    <img
                      src={RIVAL_FACES[r.id] || blueCornerImg}
                      alt=""
                      className="h-8 w-8 shrink-0 rounded-lg object-cover border border-white/15"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[10px] font-bold text-amber-300">
                        {km ? r.stageKm : r.stageEn}
                      </div>
                      <div className="truncate text-[11px] font-semibold text-white">
                        {km ? r.nameKm : r.nameEn}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">HP {r.maxHp}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Language Pool + Fight Tempo Controls */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/90 p-1">
                  {poolOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPoolMode(opt.id)}
                      className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                        poolMode === opt.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/90 p-1">
                  <Gauge className="ml-1.5 h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  {TEMPO_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setTempoTier(tier.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                        tempoTier === tier.id
                          ? 'bg-red-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {km ? tier.labelKm : tier.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => startMatch(poolMode)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 px-7 py-2.5 text-sm font-black text-white shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
              >
                <Swords className="h-4 w-4" />
                <span>{km ? 'ចាប់ផ្តើមប្រកួតឥឡូវ' : 'Enter the Ring'}</span>
              </button>
            </div>
          )}

          {/* PAUSED OVERLAY */}
          {match.phase === 'PAUSED' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/78 px-5 text-center backdrop-blur-[2px]">
              <h3 className={`text-2xl font-extrabold text-white ${fontClass}`}>
                {km ? 'ផ្អាកការប្រកួត' : 'Match Paused'}
              </h3>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{km ? 'បន្តប្រកួត' : 'Resume'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startMatch(poolMode)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{km ? 'ចាប់ផ្តើមថ្មី' : 'Restart'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ROUND KO OVERLAY */}
          {match.phase === 'ROUND_KO' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/78 px-5 text-center backdrop-blur-[2px]">
              <div className="text-xs font-bold text-amber-300">
                {km ? `ឈ្នះទឹកទី ${rival.round} ដោយ KO!` : `Round ${rival.round} KO Victory!`}
              </div>
              <h3 className={`mt-1 text-3xl font-black text-white ${fontClass}`}>
                {km ? 'គូប្រកួតដួលសន្លប់!' : 'Knockout!'}
              </h3>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-200 tabular-nums">
                <span>{km ? `ពិន្ទុ ${match.score}` : `Score ${match.score}`}</span>
                <span className="text-emerald-300 font-semibold">
                  {km ? 'ស្តារកម្លាំង +28 HP' : 'Corner Recovery +28 HP'}
                </span>
                <span>{liveWpm} WPM</span>
                <span>{liveAccuracy}%</span>
              </div>
              <button
                type="button"
                onClick={startNextRound}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 px-6 py-2.5 text-sm font-extrabold text-white hover:from-red-500 hover:to-amber-400"
              >
                <Sparkles className="h-4 w-4" />
                <span>{km ? `ចូលទឹកទី ${rival.round + 1}` : `Enter Round ${rival.round + 1}`}</span>
              </button>
            </div>
          )}

          {/* CHAMPIONSHIP VICTORY OVERLAY */}
          {match.phase === 'VICTORY' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/84 px-5 py-4 text-center backdrop-blur-[2px]">
              <div className="h-24 w-24 overflow-hidden rounded-xl border-2 border-amber-400 shadow-lg bg-slate-900">
                <img
                  src={beltImg}
                  alt={km ? 'ខ្សែក្រវាត់ម្ចាស់ជើងឯកគុនខ្មែរ' : 'Kun Khmer Championship Belt'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className={`mt-2.5 text-2xl font-black text-amber-300 sm:text-3xl ${fontClass}`}>
                {km ? 'ម្ចាស់ខ្សែក្រវាត់គុនខ្មែរ!' : 'Kun Khmer Champion!'}
              </h3>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-200 tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Trophy className="h-3.5 w-3.5" />
                  {match.score}
                </span>
                <span>{km ? `KO ${match.knockouts}` : `${match.knockouts} KOs`}</span>
                <span>{liveWpm} WPM</span>
                <span>{liveAccuracy}%</span>
                <span>{km ? `Combo ${match.maxCombo}x` : `Max ${match.maxCombo}x`}</span>
              </div>
              <button
                type="button"
                onClick={() => startMatch(poolMode)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{km ? 'ប្រកួតម្តងទៀត' : 'Play Again'}</span>
              </button>
            </div>
          )}

          {/* DEFEAT OVERLAY */}
          {match.phase === 'DEFEAT' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/84 px-5 text-center backdrop-blur-[2px]">
              <div className="text-xs font-bold text-rose-400">
                {km ? `ទឹកទី ${rival.round}` : `Round ${rival.round}`}
              </div>
              <h3 className={`mt-1 text-3xl font-black text-white ${fontClass}`}>
                {km ? 'ត្រូវ KO!' : 'Knocked Out'}
              </h3>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-200 tabular-nums">
                <span>{km ? `ពិន្ទុ ${match.score}` : `Score ${match.score}`}</span>
                <span>{liveWpm} WPM</span>
                <span>{liveAccuracy}%</span>
                <span>{km ? `ពាក្យ ${match.wordsCleared}` : `Words ${match.wordsCleared}`}</span>
              </div>
              <button
                type="button"
                onClick={() => startMatch(poolMode)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-red-500"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{km ? 'សងសឹកម្តងទៀត' : 'Rematch'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Dedicated Strike Typing Console below the ring */}
        <div
          className={`relative z-20 border-t px-4 py-4 transition-colors duration-100 motion-reduce:transition-none sm:px-6 ${
            wrongFlash
              ? 'border-rose-500 bg-rose-950/90'
              : spiritReady
              ? 'border-amber-400 bg-slate-900'
              : 'border-amber-500/25 bg-slate-950'
          }`}
        >
          {/* Thin live word-charge bar across the top of the strike deck */}
          {match.phase === 'PLAYING' && (
            <div className="absolute inset-x-0 top-0 h-1 bg-slate-900">
              <div
                className={`h-full transition-all duration-100 motion-reduce:transition-none ${
                  spiritReady
                    ? 'bg-gradient-to-r from-amber-300 to-yellow-200'
                    : 'bg-gradient-to-r from-emerald-500 to-amber-400'
                }`}
                style={{ width: `${wordChargePct}%` }}
              />
            </div>
          )}

          {match.phase === 'MENU' ? (
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-xs text-slate-300">
              <Keyboard className="h-3.5 w-3.5 text-amber-400" />
              <span>
                {km
                  ? 'ប្រើក្តាចុច NiDA ឬ English · វាយពាក្យបញ្ចប់ដើម្បីវាយបក ឬបញ្ចេញកែងហោះ · Esc ដើម្បីផ្អាក'
                  : 'Supports NiDA Khmer & English keyboards · Complete each word to strike · Press Esc to pause'}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-center">
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 text-xs text-slate-300 tabular-nums">
                <span className={`font-bold ${spiritReady ? 'text-amber-300' : 'text-amber-400'}`}>
                  {km ? activeMoveMeta.labelKm : activeMoveMeta.labelEn}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-white">
                  {spiritReady
                    ? `${Math.round(activeStrike.baseDamage * 1.75)} DMG`
                    : `${activeStrike.baseDamage} DMG`}
                </span>
                <span aria-hidden="true">·</span>
                <span>{km ? `ស្នៀតវាយ ${match.wordsCleared}` : `Strikes ${match.wordsCleared}`}</span>
              </div>

              <div
                key={`word-${wordPulseKey}-${typedCount}`}
                className={`min-h-[3.8rem] py-1 leading-[1.6] font-extrabold tracking-wide ${
                  activeStrike.word.length === 1 ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'
                } ${fontClass} ${
                  typedCount === 0 && wordPulseKey > 0 ? 'kk-word-pop' : typedCount > 0 ? 'kk-key-kick' : ''
                }`}
                lang={activeStrike.lang}
              >
                {clusters.map((cluster) => {
                  const isDone = cluster.endCharIndex <= typedCount;
                  const isCurrent =
                    cluster.startCharIndex <= typedCount && cluster.endCharIndex > typedCount;
                  return (
                    <span
                      key={`${activeStrike.word}-${cluster.index}`}
                      className={
                        isDone
                          ? 'text-emerald-400'
                          : isCurrent
                          ? 'text-amber-300 underline decoration-amber-400 decoration-4 underline-offset-[10px]'
                          : 'text-white'
                      }
                    >
                      {formatStandaloneGlyph(cluster.text)}
                    </span>
                  );
                })}
              </div>

              {match.phase === 'PLAYING' && nextHint && (
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-slate-300">
                  <Keyboard className="h-3.5 w-3.5 text-amber-400" />
                  <span className={`font-bold text-amber-200 ${fontClass}`}>
                    {formatStandaloneGlyph(nextHint.char)}
                  </span>
                  <span className="font-mono rounded-md border border-slate-600 bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-white shadow-[0_1px_0_0_rgba(0,0,0,0.6)]">
                    {nextHint.modifier === 'shift' ? 'Shift + ' : nextHint.modifier === 'altGr' ? 'AltGr + ' : ''}
                    {nextHint.qwerty.toUpperCase()}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-400">{nextHint.fingerLabel}</span>
                  {altHint && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {km ? `ឬ ${altHint}` : `or ${altHint}`}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  Gamepad2,
  Home,
  Keyboard,
  Languages,
  Moon,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  KEY_BY_CODE,
  formatKeyHintLabel,
  getKeyHintSublabel,
  getPhysicalKeyFromAsciiChar,
  isEnglishOnlyAsciiChar,
  isPureKhmerInput,
  mapPhysicalKeyToEnglish,
  resolveAutomapImeFallback,
  resolveAutomapKhmerChar,
  resolveKhmerModifiers,
} from '../data/khmerLayout';
import {
  PRACTICE_CATEGORIES,
  PracticeWordCategoryId,
  TIME_DURATION_OPTIONS,
  TimeDurationOption,
  WORDS_COUNT_OPTIONS,
  WordsCountOption,
  buildParagraphPracticeText,
  buildTimedPracticeText,
  buildWordsPracticeText,
  getPracticeCategoryMeta,
} from '../data/freePractice';
import { LESSONS } from '../data/lessons';
import {
  BadgeDefinition,
  GraphemeCluster,
  InputMode,
  KeyboardLanguage,
  KeyboardSize,
  KhmerFontStyle,
  Lesson,
  PracticeMode,
  SessionResult,
  SoundProfile,
  ThemeMode,
  UiLanguage,
} from '../types/typing';
import {
  findNextKeystrokeHint,
  formatFeedbackGlyph,
  formatStandaloneGlyph,
  getAlternativeNiDAHint,
  resolveActiveClusterSteps,
  segmentKhmerClusters,
} from '../utils/khmerSegmenter';
import { SOUND_THEMES, playKeySound } from '../utils/sound';
import { LiveWpmGraph, WpmSample } from './LiveWpmGraph';
import { SoundCustomizerPanel } from './SoundCustomizerPanel';
import { SoundThemePicker } from './SoundThemePicker';
import { VirtualKeyboard } from './VirtualKeyboard';

interface TypingStageProps {
  lesson: Lesson;
  customLessons: Lesson[];
  onSelectLesson: (lesson: Lesson) => void;
  onGoHome: () => void;
  onOpenCustomModal: () => void;
  onOpenAiModal: () => void;
  onOpenArcade: () => void;
  onOpenBooks: () => void;
  onOpenExam?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenRegister?: () => void;
  onOpenAdmin?: () => void;
  onOpenCertificate: (session: SessionResult) => void;
  authUser?: User | null;
  registeredName?: string;
  isAdmin?: boolean;
  uiLang: UiLanguage;
  theme: ThemeMode;
  onToggleTheme: () => void;
  inputMode: InputMode;
  showKeyboard: boolean;
  keyboardSize: KeyboardSize;
  showHands: boolean;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  soundVolume: number;
  errorSoundEnabled: boolean;
  khmerFont: KhmerFontStyle;
  onUpdatePreferences: (patch: {
    uiLanguage?: UiLanguage;
    inputMode?: InputMode;
    showKeyboard?: boolean;
    keyboardSize?: KeyboardSize;
    showHands?: boolean;
    soundEnabled?: boolean;
    soundProfile?: SoundProfile;
    soundVolume?: number;
    errorSoundEnabled?: boolean;
    khmerFont?: KhmerFontStyle;
  }) => void;
  onSessionComplete: (
    result: SessionResult,
    charUpdates: Record<string, { hits: number; misses: number }>
  ) => void;
  onPracticeWeakKeys: () => void;
  newlyUnlockedBadges?: BadgeDefinition[];
  onDismissBadges?: () => void;
}

/**
 * Splits grapheme clusters into balanced visual rows (~10 tiles per row)
 * so the stage displays clean 2-row pages just like classic tile-based tutors,
 * keeping word/group boundaries intact where possible.
 */
function buildClusterRows(clusters: GraphemeCluster[], maxTilesPerRow = 10): GraphemeCluster[][] {
  const rows: GraphemeCluster[][] = [];
  let currentRow: GraphemeCluster[] = [];

  for (const cluster of clusters) {
    currentRow.push(cluster);
    if (currentRow.length >= maxTilesPerRow && cluster.text === ' ') {
      rows.push(currentRow);
      currentRow = [];
    } else if (currentRow.length >= maxTilesPerRow + 2) {
      rows.push(currentRow);
      currentRow = [];
    }
  }
  if (currentRow.length > 0) {
    rows.push(currentRow);
  }
  return rows;
}

export const TypingStage: React.FC<TypingStageProps> = ({
  lesson,
  customLessons,
  onSelectLesson,
  onGoHome,
  onOpenCustomModal,
  onOpenAiModal,
  onOpenArcade,
  onOpenBooks,
  onOpenExam,
  onOpenLeaderboard,
  onOpenRegister,
  onOpenAdmin,
  onOpenCertificate,
  authUser,
  registeredName,
  isAdmin = false,
  uiLang,
  theme,
  onToggleTheme,
  inputMode,
  showKeyboard,
  keyboardSize,
  showHands,
  soundEnabled,
  soundProfile,
  soundVolume,
  errorSoundEnabled,
  khmerFont,
  onUpdatePreferences,
  onSessionComplete,
  onPracticeWeakKeys,
  newlyUnlockedBadges = [],
  onDismissBadges,
}) => {
  const km = uiLang === 'km';
  const khmerFontClass =
    khmerFont === 'kantumruy'
      ? 'font-khmer-ui'
      : khmerFont === 'serif'
      ? 'font-khmer-serif'
      : 'font-khmer';
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('lesson');
  const [practiceCategory, setPracticeCategory] = useState<PracticeWordCategoryId>('common');
  const [wordsCount, setWordsCount] = useState<WordsCountOption>(30);
  const [freeTimeSec, setFreeTimeSec] = useState<TimeDurationOption>(30);
  const [isFreeTimedMode, setIsFreeTimedMode] = useState<boolean>(false);
  const [freePracticeText, setFreePracticeText] = useState<string>(() =>
    buildWordsPracticeText('common', 30)
  );
  const [keyboardLang, setKeyboardLang] = useState<KeyboardLanguage>(
    lesson.keyboardLang || 'km'
  );
  const [timerLimitSec, setTimerLimitSec] = useState<number>(300);
  const [customText, setCustomText] = useState<string>(
    'សួស្តីសិស្សានុសិស្ស! សូមវាយអក្សរខ្មែរយូនីកូដ និង English នៅទីនេះ ដើម្បីអភិវឌ្ឍល្បឿន។'
  );
  const [isEditingCustom, setIsEditingCustom] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const isFlowingWordMode =
    practiceMode === 'words' ||
    practiceMode === 'paragraph' ||
    (practiceMode === 'timed' && isFreeTimedMode);

  const activeText = useMemo(() => {
    if (practiceMode === 'custom') {
      const normalizedCustom = customText
        .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
        .replace(/\u00A0/g, ' ')
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[—–]/g, '-')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      return normalizedCustom.length > 0 ? normalizedCustom : lesson.text;
    }
    if (isFlowingWordMode) {
      return freePracticeText;
    }
    return lesson.text;
  }, [practiceMode, customText, isFlowingWordMode, freePracticeText, lesson.text]);

  const clusters = useMemo(() => segmentKhmerClusters(activeText), [activeText]);
  const clusterRows = useMemo(() => buildClusterRows(clusters, 10), [clusters]);

  const wordTokens = useMemo(() => {
    if (!isFlowingWordMode) return [];
    const parts = activeText.split(' ');
    const tokens: {
      index: number;
      word: string;
      start: number;
      end: number;
      hasTrailingSpace: boolean;
    }[] = [];
    let pos = 0;
    for (let i = 0; i < parts.length; i++) {
      const word = parts[i];
      const start = pos;
      const end = start + word.length;
      const hasTrailingSpace = i < parts.length - 1;
      tokens.push({ index: i, word, start, end, hasTrailingSpace });
      pos = end + (hasTrailingSpace ? 1 : 0);
    }
    return tokens;
  }, [activeText, isFlowingWordMode]);

  // Typing session state
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [errorCount, setErrorCount] = useState<number>(0);
  const [errorClusterIndices, setErrorClusterIndices] = useState<Set<number>>(new Set());
  const [errorCharIndices, setErrorCharIndices] = useState<Set<number>>(new Set());
  const [charStatsRun, setCharStatsRun] = useState<Record<string, { hits: number; misses: number }>>({});
  const [lastErrorMsg, setLastErrorMsg] = useState<string | null>(null);
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [pressedOutcome, setPressedOutcome] = useState<'hit' | 'error' | null>(null);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [completedSession, setCompletedSession] = useState<SessionResult | null>(null);
  const [wpmSamples, setWpmSamples] = useState<WpmSample[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const wordFlowRef = useRef<HTMLDivElement | null>(null);
  const pressTimerRef = useRef<number | null>(null);
  const didMountStageRef = useRef<boolean>(false);
  const lastSampleSecRef = useRef<number>(-1);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);
  const lastPressedPhysicalCodeRef = useRef<string | null>(null);

  // Synchronous mirrors so rapid/2-event Khmer OS keystrokes (e.g. ោ + ះ in one frame)
  // never read a stale React closure for cursorIndex or counters.
  const cursorRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(null);
  const totalKeysRef = useRef<number>(0);
  const errorsRef = useRef<number>(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});

  const resetSession = useCallback(() => {
    cursorRef.current = 0;
    startedAtRef.current = null;
    totalKeysRef.current = 0;
    errorsRef.current = 0;
    charStatsRef.current = {};
    isComposingRef.current = false;
    compositionHandledRef.current = false;
    lastProcessHandledRef.current = null;
    lastPressedPhysicalCodeRef.current = null;
    if (inputRef.current) inputRef.current.value = '';
    setCursorIndex(0);
    setStartedAt(null);
    setNowMs(Date.now());
    setTotalKeystrokes(0);
    setErrorCount(0);
    setErrorClusterIndices(new Set());
    setErrorCharIndices(new Set());
    setCharStatsRun({});
    setLastErrorMsg(null);
    setPressedCode(null);
    setPressedOutcome(null);
    setCompletedSession(null);
    setWpmSamples([]);
    if (wordFlowRef.current) wordFlowRef.current.scrollTop = 0;
    lastSampleSecRef.current = -1;
    setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
  }, []);

  useEffect(() => {
    const sprintMatch = /^sprint-(\d+)-/.exec(lesson.id);
    setIsFreeTimedMode(false);
    if (sprintMatch) {
      const sec = Number(sprintMatch[1]);
      setPracticeMode('timed');
      setTimerLimitSec(sec);
    } else {
      setPracticeMode('lesson');
      setTimerLimitSec(300);
    }
    setIsEditingCustom(false);
    const hasKhmer = /[\u1780-\u17FF]/.test(lesson.text);
    const hasLatin = /[A-Za-z]/.test(lesson.text);
    setKeyboardLang(lesson.keyboardLang || (!hasKhmer && hasLatin ? 'en' : 'km'));
  }, [lesson.id, lesson.text, lesson.keyboardLang]);

  useEffect(() => {
    if (!didMountStageRef.current) {
      didMountStageRef.current = true;
      setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return;
    }
    resetSession();
  }, [activeText, practiceMode, timerLimitSec, resetSession]);

  useEffect(() => {
    if (!startedAt || completedSession) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, [startedAt, completedSession]);

  // Active cluster & visible 2-row page window
  const activeCluster = useMemo(() => {
    if (cursorIndex >= activeText.length) return null;
    return (
      clusters.find(
        (c) => cursorIndex >= c.startCharIndex && cursorIndex < c.endCharIndex
      ) || null
    );
  }, [clusters, cursorIndex, activeText.length]);

  const activeRowIndex = useMemo(() => {
    if (!activeCluster) return 0;
    const found = clusterRows.findIndex((row) =>
      row.some((c) => c.index === activeCluster.index)
    );
    return found >= 0 ? found : 0;
  }, [clusterRows, activeCluster]);

  const visibleRows = useMemo(() => {
    const pageIndex = Math.floor(activeRowIndex / 2);
    const startRow = pageIndex * 2;
    return clusterRows.slice(startRow, startRow + 2);
  }, [clusterRows, activeRowIndex]);

  const activeWordIdx = useMemo(() => {
    if (!isFlowingWordMode || wordTokens.length === 0) return 0;
    const found = wordTokens.findIndex(
      (t) => cursorIndex >= t.start && cursorIndex <= (t.hasTrailingSpace ? t.end : t.end - 1)
    );
    return found >= 0 ? found : wordTokens.length - 1;
  }, [isFlowingWordMode, wordTokens, cursorIndex]);

  useEffect(() => {
    if (!isFlowingWordMode || !wordFlowRef.current) return;
    const container = wordFlowRef.current;
    const activeEl = container.querySelector<HTMLElement>(`[data-word-idx="${activeWordIdx}"]`);
    if (!activeEl) return;
    const targetTop = Math.max(0, activeEl.offsetTop - 52);
    if (Math.abs(container.scrollTop - targetTop) > 4) {
      container.scrollTop = targetTop;
    }
  }, [activeWordIdx, isFlowingWordMode]);

  const targetChar = cursorIndex < activeText.length ? activeText[cursorIndex] : '';
  const prevChar = cursorIndex > 0 ? activeText[cursorIndex - 1] : undefined;
  const remainingTargetText = useMemo(
    () => (cursorIndex < activeText.length ? activeText.slice(cursorIndex) : ''),
    [activeText, cursorIndex]
  );

  // Automatically reflect English keyboard on virtual keyboard when typing English tokens
  // or English-only ASCII symbols (e.g. @ # $ ^ & * _ + : ; ' < > [ ] { } | \ `)
  const targetIsEnglishToken = useMemo(() => {
    if (!targetChar) return false;
    if (/^[A-Za-z0-9]$/.test(targetChar) || isEnglishOnlyAsciiChar(targetChar)) return true;
    const nextChar = remainingTargetText[1] || '';
    if (
      /^[\x21-\x7E]$/.test(targetChar) &&
      ((prevChar && /^[A-Za-z0-9]$/.test(prevChar)) || /^[A-Za-z0-9]$/.test(nextChar))
    ) {
      return true;
    }
    return false;
  }, [targetChar, prevChar, remainingTargetText]);

  const effectiveKeyboardLang: KeyboardLanguage =
    keyboardLang === 'en' || targetIsEnglishToken ? 'en' : 'km';

  const targetHint = useMemo(() => {
    if (!remainingTargetText) return null;
    return findNextKeystrokeHint(remainingTargetText, prevChar, effectiveKeyboardLang, uiLang);
  }, [remainingTargetText, prevChar, effectiveKeyboardLang, uiLang]);

  const activeClusterSteps = useMemo(() => {
    if (!activeCluster) return [];
    const localCursor = cursorIndex - activeCluster.startCharIndex;
    return resolveActiveClusterSteps(activeCluster.text, localCursor, effectiveKeyboardLang, uiLang);
  }, [activeCluster, cursorIndex, effectiveKeyboardLang, uiLang]);

  // Speed & Accuracy calculations
  const elapsedSeconds = useMemo(() => {
    if (!startedAt) return 0;
    return Math.max(1, Math.round((nowMs - startedAt) / 1000));
  }, [startedAt, nowMs]);

  const elapsedMinutes = useMemo(() => {
    if (!startedAt) return 0;
    return Math.max((nowMs - startedAt) / 60000, 1 / 60);
  }, [startedAt, nowMs]);

  const liveWpm = useMemo(() => {
    if (!startedAt || cursorIndex === 0) return 0;
    return Math.round(cursorIndex / 5 / elapsedMinutes);
  }, [startedAt, cursorIndex, elapsedMinutes]);

  const liveAccuracy = useMemo(() => {
    if (totalKeystrokes === 0) return 100;
    const correct = Math.max(0, totalKeystrokes - errorCount);
    return Math.round((correct / totalKeystrokes) * 100);
  }, [totalKeystrokes, errorCount]);

  const isSprintLesson =
    lesson.id.startsWith('sprint-') ||
    (practiceMode === 'timed' && timerLimitSec > 0 && timerLimitSec <= 180);

  // Record 1-second real-time WPM samples during timed sprint tests
  useEffect(() => {
    if (!isSprintLesson || !startedAt || completedSession) return;
    if (elapsedSeconds === lastSampleSecRef.current) return;
    lastSampleSecRef.current = elapsedSeconds;
    setWpmSamples((prev) => [
      ...prev,
      { second: elapsedSeconds, wpm: liveWpm, accuracy: liveAccuracy },
    ]);
  }, [isSprintLesson, startedAt, completedSession, elapsedSeconds, liveWpm, liveAccuracy]);

  const finishSession = useCallback(
    (
      finalCursor: number,
      finalTotalKeys: number,
      finalErrors: number,
      finalStats: Record<string, { hits: number; misses: number }>
    ) => {
      const endMs = Date.now();
      const startMs = startedAt || endMs - 1000;
      const secs = Math.max(1, Math.round((endMs - startMs) / 1000));
      const mins = Math.max((endMs - startMs) / 60000, 1 / 60);
      const cpm = Math.round(finalCursor / mins);
      const wpm = Math.round(finalCursor / 5 / mins);
      const accuracy =
        finalTotalKeys === 0
          ? 100
          : Math.round((Math.max(0, finalTotalKeys - finalErrors) / finalTotalKeys) * 100);

      const categoryMeta = getPracticeCategoryMeta(practiceCategory);
      const sessionMeta = (() => {
        if (practiceMode === 'custom') {
          return {
            lessonId: 'custom-text',
            lessonTitle: 'Custom Practice Text',
            lessonTitleKm: 'អត្ថបទផ្ទាល់ខ្លួន',
            mode: timerLimitSec > 0 ? ('timed' as const) : ('custom' as const),
          };
        }
        if (practiceMode === 'words') {
          return {
            lessonId: `practice-words-${wordsCount}-${categoryMeta.language}`,
            lessonTitle: `Words (${wordsCount}) · ${categoryMeta.labelEn}`,
            lessonTitleKm: `វាយពាក្យ (${wordsCount}) · ${categoryMeta.labelKm}`,
            mode: 'words' as const,
          };
        }
        if (practiceMode === 'paragraph') {
          return {
            lessonId: `practice-paragraph-${categoryMeta.id}-${categoryMeta.language}`,
            lessonTitle: `Paragraph · ${categoryMeta.labelEn}`,
            lessonTitleKm: `វាយកថាខណ្ឌ · ${categoryMeta.labelKm}`,
            mode: 'paragraph' as const,
          };
        }
        if (practiceMode === 'timed' && isFreeTimedMode) {
          return {
            lessonId: `practice-time-${freeTimeSec}s-${categoryMeta.language}`,
            lessonTitle: `Timed (${freeTimeSec}s) · ${categoryMeta.labelEn}`,
            lessonTitleKm: `កំណត់ម៉ោង (${freeTimeSec} វិ.) · ${categoryMeta.labelKm}`,
            mode: 'timed' as const,
          };
        }
        return {
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonTitleKm: lesson.titleKm,
          mode: timerLimitSec > 0 ? ('timed' as const) : practiceMode,
        };
      })();

      const session: SessionResult = {
        id: `sess_${endMs}`,
        lessonId: sessionMeta.lessonId,
        lessonTitle: sessionMeta.lessonTitle,
        lessonTitleKm: sessionMeta.lessonTitleKm,
        mode: sessionMeta.mode,
        wpm,
        cpm,
        accuracy,
        elapsedSeconds: secs,
        totalKeystrokes: finalTotalKeys,
        errorCount: finalErrors,
        clustersCompleted: clusters.filter((c) => c.endCharIndex <= finalCursor).length,
        timestamp: endMs,
      };

      setCompletedSession(session);
      playKeySound('complete', soundEnabled, {
        profile: soundProfile,
        volume: soundVolume,
      });
      onSessionComplete(session, finalStats);
    },
    [
      startedAt,
      practiceMode,
      practiceCategory,
      wordsCount,
      freeTimeSec,
      isFreeTimedMode,
      timerLimitSec,
      lesson,
      clusters,
      soundEnabled,
      soundProfile,
      soundVolume,
      onSessionComplete,
    ]
  );

  // Stop automatically when countdown timer expires
  useEffect(() => {
    if (
      timerLimitSec > 0 &&
      startedAt &&
      !completedSession &&
      nowMs - startedAt >= timerLimitSec * 1000
    ) {
      finishSession(cursorIndex, totalKeystrokes, errorCount, charStatsRun);
    }
  }, [
    timerLimitSec,
    startedAt,
    completedSession,
    nowMs,
    cursorIndex,
    totalKeystrokes,
    errorCount,
    charStatsRun,
    finishSession,
  ]);

  const triggerKeyFlash = useCallback((code: string, outcome: 'hit' | 'error') => {
    if (pressTimerRef.current) {
      window.clearTimeout(pressTimerRef.current);
    }
    setPressedCode(code);
    setPressedOutcome(outcome);
    pressTimerRef.current = window.setTimeout(() => {
      setPressedCode(null);
      setPressedOutcome(null);
    }, 150);
  }, []);

  const processTypedInput = useCallback(
    (typedStr: string, physicalCode: string) => {
      const currentCursor = cursorRef.current;
      if (completedSession || currentCursor >= activeText.length || !typedStr) return;

      if (!startedAtRef.current) {
        const now = Date.now();
        startedAtRef.current = now;
        setStartedAt(now);
        setNowMs(now);
      }

      const remaining = activeText.slice(currentCursor);
      const expectedChar = activeText[currentCursor];
      const normalizedTyped =
        expectedChar === ' ' && typedStr === '\u200B' ? ' ' : typedStr;

      const isMatch = remaining.startsWith(normalizedTyped);
      const nextTotalKeys = totalKeysRef.current + 1;
      totalKeysRef.current = nextTotalKeys;
      setTotalKeystrokes(nextTotalKeys);

      if (isMatch) {
        const advanceBy = normalizedTyped.length;
        const nextCursor = currentCursor + advanceBy;
        cursorRef.current = nextCursor;

        const nextStats = { ...charStatsRef.current };
        for (const ch of Array.from(normalizedTyped)) {
          const prev = nextStats[ch] || { hits: 0, misses: 0 };
          nextStats[ch] = { hits: prev.hits + 1, misses: prev.misses };
        }
        charStatsRef.current = nextStats;

        setCursorIndex(nextCursor);
        setCharStatsRun(nextStats);
        setLastErrorMsg(null);
        triggerKeyFlash(physicalCode, 'hit');
        playKeySound('hit', soundEnabled, {
          profile: soundProfile,
          isSpace: expectedChar === ' ',
          volume: soundVolume,
        });

        if (nextCursor >= activeText.length) {
          finishSession(nextCursor, nextTotalKeys, errorsRef.current, nextStats);
        }
      } else {
        const nextErrors = errorsRef.current + 1;
        errorsRef.current = nextErrors;
        setErrorCount(nextErrors);

        const matchedCluster = clusters.find(
          (c) => currentCursor >= c.startCharIndex && currentCursor < c.endCharIndex
        );
        if (matchedCluster) {
          setErrorClusterIndices((prev) => {
            const next = new Set(prev);
            next.add(matchedCluster.index);
            return next;
          });
        }
        setErrorCharIndices((prev) => {
          const next = new Set(prev);
          next.add(currentCursor);
          return next;
        });

        const prevStat = charStatsRef.current[expectedChar] || { hits: 0, misses: 0 };
        const nextStats = {
          ...charStatsRef.current,
          [expectedChar]: { hits: prevStat.hits, misses: prevStat.misses + 1 },
        };
        charStatsRef.current = nextStats;
        setCharStatsRun(nextStats);

        const currentPrevChar = currentCursor > 0 ? activeText[currentCursor - 1] : undefined;
        const expectedHint = findNextKeystrokeHint(
          remaining,
          currentPrevChar,
          effectiveKeyboardLang,
          uiLang
        )!;
        const keyLabel = formatKeyHintLabel(
          expectedHint.code,
          expectedHint.qwerty,
          expectedHint.modifier
        );
        const altLabel = effectiveKeyboardLang === 'km' ? getAlternativeNiDAHint(expectedHint.char) : null;
        const fullKeyLabel = altLabel ? `${keyLabel} ${km ? 'ឬ' : 'or'} ${altLabel}` : keyLabel;

        const isShiftPeriodMismatch =
          expectedHint.char === '។' && normalizedTyped === '៕';
        const isAsciiPeriodMismatch =
          expectedHint.char === '។' && normalizedTyped === '.';

        setLastErrorMsg(
          isShiftPeriodMismatch
            ? km
              ? `ត្រូវវាយ ។ (សូមលែង Shift រួចចុចគ្រាប់ចុច . Period · ${expectedHint.fingerLabel}) ប៉ុន្តែបានចុច ៕ (Shift+.)`
              : `Expected ។ (release Shift, press . Period · ${expectedHint.fingerLabel}), pressed ៕ (Shift+.)`
            : isAsciiPeriodMismatch
            ? km
              ? `ត្រូវវាយ ។ (សូមប្តូរក្តាចុចទៅ ខ្មែរ Auto-Map ឬក្តាចុចខ្មែរលើ OS រួចចុច . Period) ប៉ុន្តែបានចុច .`
              : `Expected ។ (switch to Khmer Auto-Map or OS Khmer keyboard and press . Period), pressed ASCII .`
            : km
            ? `ត្រូវវាយ ${formatFeedbackGlyph(expectedHint.char)} (${fullKeyLabel} · ${expectedHint.fingerLabel}) ប៉ុន្តែបានចុច ${formatFeedbackGlyph(normalizedTyped)}`
            : `Expected ${formatFeedbackGlyph(expectedHint.char)} (${fullKeyLabel} · ${expectedHint.fingerLabel}), pressed ${formatFeedbackGlyph(normalizedTyped)}`
        );
        triggerKeyFlash(physicalCode, 'error');
        playKeySound('error', soundEnabled, {
          profile: soundProfile,
          volume: soundVolume,
          errorSoundEnabled,
        });
      }
    },
    [
      completedSession,
      activeText,
      clusters,
      soundEnabled,
      soundProfile,
      soundVolume,
      errorSoundEnabled,
      effectiveKeyboardLang,
      uiLang,
      km,
      triggerKeyFlash,
      finishSession,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (completedSession || isEditingCustom) return;
    if (e.code && KEY_BY_CODE[e.code]) {
      lastPressedPhysicalCodeRef.current = e.code;
    }
    if (isComposingRef.current || e.nativeEvent.isComposing) return;
    const altGraphState = e.getModifierState('AltGraph');
    const { effectiveShift, effectiveAltGr: altGrActive } = resolveKhmerModifiers({
      code: e.code,
      key: e.key,
      shiftKey: e.shiftKey,
      altKey: e.altKey,
      shiftState: e.getModifierState('Shift'),
      altGraphState,
      capsLockState: e.getModifierState('CapsLock'),
    });
    if (e.metaKey || (e.ctrlKey && !e.altKey && !altGrActive && !isPureKhmerInput(e.key))) return;

    const ignored = new Set([
      'Shift',
      'Control',
      'Alt',
      'AltGraph',
      'Meta',
      'CapsLock',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
    ]);
    if (ignored.has(e.key)) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      return;
    }

    if (effectiveKeyboardLang === 'en') {
      const mappedEn =
        mapPhysicalKeyToEnglish(e.code, effectiveShift) ||
        (e.key.length === 1 ? e.key : null);
      if (mappedEn) {
        e.preventDefault();
        const flashCode = KEY_BY_CODE[e.code]
          ? e.code
          : getPhysicalKeyFromAsciiChar(e.key)?.code || e.code;
        lastProcessHandledRef.current = { text: mappedEn, at: Date.now() };
        processTypedInput(mappedEn, flashCode);
      }
      return;
    }

    if (inputMode === 'automap') {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        lastProcessHandledRef.current = { text: ' ', at: Date.now() };
        processTypedInput(' ', 'Space');
        return;
      }

      const expectedNow = activeText[cursorRef.current];
      const remainingNow = activeText.slice(cursorRef.current);
      if (isPureKhmerInput(e.key)) {
        const resolvedKhmer = resolveAutomapKhmerChar({
          code: e.code,
          key: e.key,
          effectiveShift,
          altGrActive,
          altGraphState,
          expectedChar: expectedNow,
          remainingTarget: remainingNow,
        });
        const finalKhmer = resolvedKhmer || e.key;
        e.preventDefault();
        lastProcessHandledRef.current = { text: finalKhmer, at: Date.now() };
        processTypedInput(finalKhmer, e.code || targetHint?.code || '');
        return;
      }

      let mapped = resolveAutomapKhmerChar({
        code: e.code,
        key: e.key,
        effectiveShift,
        altGrActive,
        altGraphState,
        expectedChar: expectedNow,
        remainingTarget: remainingNow,
      });
      let flashCode = e.code;
      if (!mapped && !KEY_BY_CODE[e.code] && e.key.length === 1) {
        const fb = getPhysicalKeyFromAsciiChar(e.key);
        if (fb) {
          mapped = resolveAutomapKhmerChar({
            code: fb.code,
            key: e.key,
            effectiveShift: fb.shift || effectiveShift,
            altGrActive,
            altGraphState,
            expectedChar: expectedNow,
            remainingTarget: remainingNow,
          });
          flashCode = fb.code;
        }
      }
      if (mapped) {
        e.preventDefault();
        lastProcessHandledRef.current = { text: mapped, at: Date.now() };
        processTypedInput(mapped, flashCode);
      } else if (altGrActive) {
        e.preventDefault();
      }
    } else if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      lastProcessHandledRef.current = { text: ' ', at: Date.now() };
      processTypedInput(' ', 'Space');
    }
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
    compositionHandledRef.current = false;
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const data = e.data;
    if (!data || completedSession || isEditingCustom) {
      if (inputRef.current) inputRef.current.value = '';
      lastPressedPhysicalCodeRef.current = null;
      return;
    }
    const expectedNow = activeText[cursorRef.current];
    const remainingNow = activeText.slice(cursorRef.current);
    const resolved =
      inputMode === 'automap' && effectiveKeyboardLang === 'km'
        ? resolveAutomapImeFallback(data, expectedNow, remainingNow) || data
        : data;
    const dup = lastProcessHandledRef.current;
    if (dup && (data === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      lastPressedPhysicalCodeRef.current = null;
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    compositionHandledRef.current = true;
    const flashCode = lastPressedPhysicalCodeRef.current || targetHint?.code || '';
    lastPressedPhysicalCodeRef.current = null;
    processTypedInput(resolved, flashCode);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleImeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isComposingRef.current) return;
    if (compositionHandledRef.current) {
      compositionHandledRef.current = false;
      e.target.value = '';
      return;
    }
    const val = e.target.value;
    e.target.value = '';
    if (!val) return;

    const expectedNow = activeText[cursorRef.current];
    const remainingNow = activeText.slice(cursorRef.current);
    const resolved =
      effectiveKeyboardLang === 'en'
        ? val
        : inputMode === 'automap'
        ? resolveAutomapImeFallback(val, expectedNow, remainingNow)
        : val;

    const dup = lastProcessHandledRef.current;
    if (
      dup &&
      (val === dup.text || (resolved !== null && resolved === dup.text)) &&
      Date.now() - dup.at < 150
    ) {
      lastProcessHandledRef.current = null;
      lastPressedPhysicalCodeRef.current = null;
      return;
    }

    const flashCode =
      lastPressedPhysicalCodeRef.current ||
      (val.length === 1 ? getPhysicalKeyFromAsciiChar(val)?.code : null) ||
      targetHint?.code ||
      '';
    lastPressedPhysicalCodeRef.current = null;

    if (effectiveKeyboardLang === 'en' || inputMode === 'ime') {
      processTypedInput(val, flashCode);
    } else if (resolved) {
      processTypedInput(resolved, flashCode);
    }
  };

  const remainingSeconds =
    timerLimitSec > 0
      ? Math.max(0, timerLimitSec - (startedAt ? Math.floor((nowMs - startedAt) / 1000) : 0))
      : elapsedSeconds;

  const formattedClock = `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(
    remainingSeconds % 60
  ).padStart(2, '0')}`;
  const shortClock = `${Math.floor(remainingSeconds / 60)}:${String(
    remainingSeconds % 60
  ).padStart(2, '0')}`;

  const selectFreePracticeMode = useCallback(
    (mode: 'words' | 'paragraph' | 'timed' | 'lesson', categoryOverride?: PracticeWordCategoryId) => {
      const cat = categoryOverride ?? practiceCategory;
      const meta = getPracticeCategoryMeta(cat);
      if (mode === 'lesson') {
        setIsFreeTimedMode(false);
        setPracticeMode('lesson');
        const sprintMatch = /^sprint-(\d+)-/.exec(lesson.id);
        setTimerLimitSec(sprintMatch ? Number(sprintMatch[1]) : 300);
        const hasKhmer = /[\u1780-\u17FF]/.test(lesson.text);
        const hasLatin = /[A-Za-z]/.test(lesson.text);
        setKeyboardLang(lesson.keyboardLang || (!hasKhmer && hasLatin ? 'en' : 'km'));
      } else if (mode === 'words') {
        setIsFreeTimedMode(false);
        setPracticeMode('words');
        setTimerLimitSec(0);
        setKeyboardLang(meta.language);
        setFreePracticeText(buildWordsPracticeText(cat, wordsCount));
      } else if (mode === 'paragraph') {
        setIsFreeTimedMode(false);
        setPracticeMode('paragraph');
        setTimerLimitSec(0);
        setKeyboardLang(meta.language);
        setFreePracticeText((prev) => buildParagraphPracticeText(cat, prev));
      } else {
        setIsFreeTimedMode(true);
        setPracticeMode('timed');
        setTimerLimitSec(freeTimeSec);
        setKeyboardLang(meta.language);
        setFreePracticeText(buildTimedPracticeText(cat, freeTimeSec));
      }
      setIsEditingCustom(false);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    },
    [practiceCategory, lesson.id, lesson.text, lesson.keyboardLang, wordsCount, freeTimeSec]
  );

  const regenerateFreePractice = useCallback(() => {
    const meta = getPracticeCategoryMeta(practiceCategory);
    setKeyboardLang(meta.language);
    let nextText = freePracticeText;
    if (practiceMode === 'words') {
      nextText = buildWordsPracticeText(practiceCategory, wordsCount);
      setFreePracticeText(nextText);
    } else if (practiceMode === 'paragraph') {
      nextText = buildParagraphPracticeText(practiceCategory, freePracticeText);
      setFreePracticeText(nextText);
    } else if (practiceMode === 'timed' && isFreeTimedMode) {
      nextText = buildTimedPracticeText(practiceCategory, freeTimeSec);
      setFreePracticeText(nextText);
    } else {
      resetSession();
      return;
    }
    if (nextText === freePracticeText) {
      resetSession();
    } else {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [
    practiceCategory,
    practiceMode,
    wordsCount,
    isFreeTimedMode,
    freeTimeSec,
    freePracticeText,
    resetSession,
  ]);

  const nextLesson = useMemo(() => {
    const idx = LESSONS.findIndex((l) => l.id === lesson.id);
    if (idx === -1 || idx + 1 >= LESSONS.length) return LESSONS[0];
    return LESSONS[idx + 1];
  }, [lesson.id]);

  // Settings Popover rendered from the keyboard's top-right gear icon
  const settingsPopover = (
    <div
      onClick={(e) => e.stopPropagation()}
      className="font-khmer-ui fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-50 w-80 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/60"
    >
      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {km ? 'ការកំណត់ការអនុវត្ត' : 'Practice Options'}
        </span>
        <button
          type="button"
          onClick={() => setSettingsOpen(false)}
          className="text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          {km ? 'រួចរាល់' : 'Done'}
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label htmlFor="stage-lesson-select" className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
            {km ? 'ជ្រើសរើសមេរៀន' : 'Lesson'}
          </label>
          <select
            id="stage-lesson-select"
            value={lesson.id}
            onChange={(e) => {
              const allLessons = [...customLessons, ...LESSONS];
              const found = allLessons.find((l) => l.id === e.target.value);
              if (found) {
                setIsFreeTimedMode(false);
                setPracticeMode('lesson');
                setIsEditingCustom(false);
                onSelectLesson(found);
              }
            }}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400"
          >
            {lesson.id === 'weak-keys-drill' && (
              <option value="weak-keys-drill">{km ? lesson.titleKm : lesson.title}</option>
            )}
            {customLessons.length > 0 && (
              <optgroup label={km ? 'មេរៀនផ្ទាល់ខ្លួនរបស់ខ្ញុំ' : 'My Custom Lessons'}>
                {customLessons.map((item) => (
                  <option key={item.id} value={item.id}>
                    {km ? `${item.titleKm} (${item.title})` : `${item.title} (${item.titleKm})`}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={km ? 'កម្មវិធីសិក្សាខ្មែរ និងអង់គ្លេស' : 'Standard Khmer & English Curriculum'}>
              {LESSONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.order}. {km ? item.titleKm : item.title}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
            {km ? 'ក្តាចុចវាយអក្សរ (Keyboard)' : 'Typing Keyboard'}
          </span>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setKeyboardLang('km')}
              className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                keyboardLang === 'km'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              ខ្មែរ (NiDA)
            </button>
            <button
              type="button"
              onClick={() => setKeyboardLang('en')}
              className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                keyboardLang === 'en'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              English (QWERTY)
            </button>
          </div>
        </div>

        <div>
          <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
            {km ? 'រយៈពេលកំណត់' : 'Timer Duration'}
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {[
              [300, '05:00'],
              [60, '01:00'],
              [0, km ? 'គ្មានកំណត់' : 'Untimed'],
            ].map(([sec, label]) => (
              <button
                key={String(sec)}
                type="button"
                onClick={() => setTimerLimitSec(Number(sec))}
                className={`rounded-md py-1 font-mono text-[11px] font-medium transition-colors ${
                  timerLimitSec === Number(sec)
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
            {km ? 'អត្ថបទផ្ទាល់ខ្លួន' : 'Custom Practice Text'}
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                onOpenCustomModal();
              }}
              className="rounded-lg border border-blue-200 bg-blue-50 py-1.5 text-[11px] font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60"
            >
              {km ? 'បង្កើត / រក្សាទុក' : 'Create / Save Lesson'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPracticeMode('custom');
                setIsEditingCustom(true);
                setSettingsOpen(false);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {km ? 'បិទភ្ជាប់រហ័ស' : 'Quick Paste Box'}
            </button>
          </div>
        </div>

        <SoundCustomizerPanel
          uiLang={uiLang}
          soundEnabled={soundEnabled}
          soundProfile={soundProfile}
          soundVolume={soundVolume}
          errorSoundEnabled={errorSoundEnabled}
          onChange={onUpdatePreferences}
        />

        <div>
          <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
            {km ? 'ម៉ូតពុម្ពអក្សរខ្មែរ' : 'Khmer Font Style'}
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                ['battambang', 'Battambang'],
                ['kantumruy', 'Kantumruy'],
                ['serif', 'Serif'],
              ] as const
            ).map(([fontId, label]) => (
              <button
                key={fontId}
                type="button"
                onClick={() => onUpdatePreferences({ khmerFont: fontId })}
                className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                  khmerFont === fontId
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">
            {km ? 'ទំហំក្តាចុច' : 'Keyboard Size'}
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                ['sm', km ? 'តូចល្មម' : 'Compact'],
                ['md', km ? 'កណ្តាល' : 'Medium'],
                ['lg', km ? 'ធំ' : 'Large'],
              ] as const
            ).map(([sz, label]) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdatePreferences({ keyboardSize: sz })}
                className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                  keyboardSize === sz
                    ? 'bg-white text-blue-700 shadow-xs font-semibold dark:bg-slate-700 dark:text-blue-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          {[
            [km ? 'បង្ហាញម្រាមដៃសងខាង' : 'Side Hand Guides', showHands, () => onUpdatePreferences({ showHands: !showHands })],
            [km ? 'បង្ហាញក្តាចុចនិម្មិត' : 'Virtual Keyboard', showKeyboard, () => onUpdatePreferences({ showKeyboard: !showKeyboard })],
          ].map(([label, checked, toggle]) => (
            <label key={String(label)} className="flex cursor-pointer items-center justify-between">
              <span className="text-slate-700 dark:text-slate-200">{label as string}</span>
              <input
                type="checkbox"
                checked={checked as boolean}
                onChange={toggle as () => void}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setSettingsOpen(false);
            resetSession();
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{km ? 'ចាប់ផ្តើមមេរៀនឡើងវិញ' : 'Restart Session'}</span>
        </button>
      </div>
    </div>
  );

  const cycleKeyboardInput = () => {
    if (keyboardLang === 'en') {
      setKeyboardLang('km');
      onUpdatePreferences({ inputMode: 'automap' });
    } else if (inputMode === 'automap') {
      onUpdatePreferences({ inputMode: 'ime' });
    } else {
      setKeyboardLang('en');
    }
    inputRef.current?.focus();
  };

  const keyboardButtonText =
    effectiveKeyboardLang === 'en'
      ? 'EN · QWERTY'
      : `ខ្មែរ · ${inputMode === 'automap' ? 'Auto-Map' : 'IME'}`;

  const progressPct =
    activeText.length > 0
      ? Math.min(100, Math.round((cursorIndex / activeText.length) * 100))
      : 0;

  return (
    <div
      className="relative flex min-h-screen flex-col justify-between bg-slate-50/70 transition-colors overflow-x-hidden dark:bg-slate-950"
      onClick={() => {
        if (!isEditingCustom && !settingsOpen && !completedSession) {
          inputRef.current?.focus();
        }
      }}
    >
      {/* Top Studio Header + Practice Control Bar */}
      <div className="w-full">
        <header className="font-khmer-ui border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            {/* Left Zone: Brand + Clean Primary Navigation */}
            <div className="flex min-w-0 flex-1 items-center gap-4 lg:gap-6">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onGoHome();
                }}
                aria-label={km ? 'ទៅកាន់ទំព័រដើម កម្មវិធីសិក្សា និងស្ថិតិ' : 'Go to Curriculum, Analytics, and Keyboard Map'}
                title={km ? 'ទំព័រដើម · មេរៀន និងស្ថិតិ' : 'Home · Curriculum & Analytics'}
                className="group inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs transition-transform group-hover:-translate-y-0.5 dark:bg-blue-500">
                  <Home className="h-4 w-4" />
                </span>
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Sela Typing
                </span>
              </button>

              <nav
                aria-label={km ? 'ម៉ឺនុយចម្បង' : 'Studio navigation'}
                className="flex min-w-0 items-center gap-3.5 lg:gap-5 overflow-x-auto py-0.5"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onGoHome();
                  }}
                  className="text-[13px] font-semibold text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  {km ? 'មេរៀនសិក្សា' : 'Curriculum'}
                </button>
                {onOpenExam && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenExam();
                    }}
                    data-testid="practice-exam-btn"
                    title={
                      km
                        ? 'តេសមុនប្រឡងការីកុំព្យូទ័រ (វាយលិខិតរដ្ឋបាល និងឯកសារការិយាល័យ)'
                        : 'Computer Operator Pre-Exam Typing Test'
                    }
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>{km ? 'តេសមុនប្រឡង' : 'Pre-Exam'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenArcade();
                  }}
                  title={km ? 'លេងហ្គេមបំបែកប៉េងប៉ោងអក្សរខ្មែរ' : 'Play Khmer Balloon & Falling Words Arcade'}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Gamepad2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{km ? 'ហ្គេមអក្សរ' : 'Arcade'}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenBooks();
                  }}
                  title={
                    km
                      ? 'បើកសៀវភៅ Microsoft Word, Excel និង PowerPoint'
                      : 'Open Microsoft Word, Excel & PowerPoint self-study books'
                  }
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{km ? 'សៀវភៅ Office' : 'Office'}</span>
                </button>
                {onOpenLeaderboard && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLeaderboard();
                    }}
                    title={km ? 'មើលតារាងចំណាត់ថ្នាក់ និងសមិទ្ធផល' : 'Open Leaderboard & Achievements'}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-sky-400"
                  >
                    <Trophy className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                    <span>{km ? 'ចំណាត់ថ្នាក់' : 'Ranking'}</span>
                  </button>
                )}
              </nav>
            </div>

            {/* Right Zone: Clean Utility Cluster */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                data-testid="theme-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleTheme();
                  inputRef.current?.focus();
                }}
                aria-label={
                  theme === 'dark'
                    ? km
                      ? 'ប្តូរទៅផ្ទៃភ្លឺ'
                      : 'Switch to light mode'
                    : km
                    ? 'ប្តូរទៅផ្ទៃងងឹត'
                    : 'Switch to dark mode'
                }
                title={
                  theme === 'dark'
                    ? km
                      ? 'ប្តូរទៅផ្ទៃភ្លឺ (Light Mode)'
                      : 'Switch to Light Mode'
                    : km
                    ? 'ប្តូរទៅផ្ទៃងងឹត (Dark Mode)'
                    : 'Switch to Dark Mode'
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdatePreferences({ uiLanguage: km ? 'en' : 'km' });
                  inputRef.current?.focus();
                }}
                aria-label={km ? 'Switch interface to English' : 'ប្តូរភាសាទៅខ្មែរ'}
                title={km ? 'Switch UI to English' : 'ប្តូរភាសាកម្មវិធីទៅជាភាសាខ្មែរ'}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Languages className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                <span>{km ? 'ខ្មែរ / EN' : 'EN / ខ្មែរ'}</span>
              </button>

              <SoundThemePicker
                uiLang={uiLang}
                soundEnabled={soundEnabled}
                soundProfile={soundProfile}
                onChange={onUpdatePreferences}
                onAfterSelect={() => inputRef.current?.focus()}
              />

              {onOpenRegister && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenRegister();
                  }}
                  data-testid="practice-register-btn"
                  title={
                    registeredName
                      ? km
                        ? `អ្នកប្រើប្រាស់៖ ${registeredName}`
                        : `Registered: ${registeredName}`
                      : authUser
                      ? km
                        ? `គណនី ${authUser.email || authUser.displayName || ''}`
                        : `Profile (${authUser.email || authUser.displayName || ''})`
                      : km
                      ? 'ចុះឈ្មោះអ្នកប្រើប្រាស់ថ្មី (មិនចាំបាច់ប្រើ Gmail)'
                      : 'Register learner account (no Gmail required)'
                  }
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    registeredName || authUser
                      ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/50'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                  }`}
                >
                  {registeredName || authUser ? (
                    <UserCheck className="h-3.5 w-3.5" />
                  ) : (
                    <UserPlus className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline max-w-[96px] truncate">
                    {registeredName
                      ? registeredName
                      : authUser
                      ? authUser.displayName?.split(' ')[0] || (km ? 'គណនី' : 'Account')
                      : km
                      ? 'ចុះឈ្មោះ'
                      : 'Register'}
                  </span>
                </button>
              )}

              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenAdmin();
                  }}
                  data-testid="practice-admin-btn"
                  title={
                    isAdmin
                      ? km
                        ? 'ផ្ទាំងអ្នកគ្រប់គ្រង និងគ្រប់គ្រងសិស្ស'
                        : 'Open Admin & Student Management Console'
                      : km
                      ? 'ចូលផ្ទាំងអ្នកគ្រប់គ្រង'
                      : 'Open Admin Console'
                  }
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isAdmin
                      ? 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                  }`}
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-sky-400" />
                  ) : (
                    <Shield className="h-3.5 w-3.5 shrink-0 text-slate-600 dark:text-slate-300" />
                  )}
                  <span>{km ? 'អ្នកគ្រប់គ្រង' : 'Admin'}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Focused Practice Control & Live Telemetry Strip */}
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
            {/* Lesson Selector + Custom/AI Helpers */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={km ? 'ជ្រើសរើសមេរៀនវាយ' : 'Select typing lesson'}
                    value={lesson.id}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const allLessons = [...customLessons, ...LESSONS];
                      const found = allLessons.find((l) => l.id === e.target.value);
                      if (found) {
                        setIsFreeTimedMode(false);
                        setPracticeMode('lesson');
                        setIsEditingCustom(false);
                        onSelectLesson(found);
                        window.setTimeout(() => inputRef.current?.focus(), 40);
                      }
                    }}
                    className={`${khmerFontClass} max-w-[260px] sm:max-w-[330px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-400 hover:bg-white focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-500 dark:focus:bg-slate-900`}
                  >
                    {lesson.id === 'weak-keys-drill' && (
                      <option value="weak-keys-drill">
                        {km ? lesson.titleKm : lesson.title}
                      </option>
                    )}
                    {lesson.id.startsWith('sprint-') && (
                      <option value={lesson.id}>
                        {km ? lesson.titleKm : lesson.title}
                      </option>
                    )}
                    {customLessons.length > 0 && (
                      <optgroup label={km ? 'មេរៀនផ្ទាល់ខ្លួនរបស់ខ្ញុំ' : 'My Custom Lessons'}>
                        {customLessons.map((item) => (
                          <option key={item.id} value={item.id}>
                            {km ? item.titleKm : item.title}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label={km ? 'មេរៀន និងអត្ថបទភាសាខ្មែរ' : 'Khmer Lessons & Passages'}>
                      {LESSONS.filter((l) => l.keyboardLang !== 'en').map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.order}. {km ? item.titleKm : item.title}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={km ? 'មេរៀន និងអត្ថបទភាសាអង់គ្លេស' : 'English Lessons & Passages'}>
                      {LESSONS.filter((l) => l.keyboardLang === 'en').map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.order}. {km ? item.titleKm : item.title}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCustomModal();
                    }}
                    title={km ? 'បង្កើតអត្ថបទអនុវត្តផ្ទាល់ខ្លួន' : 'Create custom lesson or paste paragraph'}
                    className="font-khmer-ui inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-slate-700 whitespace-nowrap"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{km ? 'អត្ថបទផ្ទាល់ខ្លួន' : 'Custom'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenAiModal();
                    }}
                    title={km ? 'បង្កើតមេរៀនដោយ AI' : 'Generate AI-powered lesson'}
                    className="font-khmer-ui inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/80 px-2.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{km ? 'បង្កើតដោយ AI' : 'AI Lesson'}</span>
                  </button>
                </div>

                <div className="font-khmer-ui mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{km ? lesson.unitTitleKm : lesson.unitTitle}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onGoHome();
                    }}
                    className="font-medium text-blue-700 hover:underline dark:text-sky-400"
                  >
                    {km ? 'មើលមេរៀនទាំងអស់' : 'View All Lessons'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Live Telemetry + Clock + Keyboard Input Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 font-mono text-xs tabular-nums dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {liveWpm}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    WPM
                  </span>
                </div>
                <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                <div className="flex items-baseline gap-1">
                  <span
                    className={`text-sm font-bold ${
                      liveAccuracy >= 95
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : liveAccuracy >= 85
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {liveAccuracy}%
                  </span>
                  <span className="font-khmer-ui text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {km ? 'ត្រឹមត្រូវ' : 'Acc'}
                  </span>
                </div>
                {errorCount > 0 && (
                  <>
                    <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                    <span className="font-semibold text-red-600 dark:text-red-400">
                      {errorCount} {km ? 'ខុស' : 'err'}
                    </span>
                  </>
                )}
                <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {formattedClock}
                </span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cycleKeyboardInput();
                }}
                title={
                  km
                    ? 'ចុចដើម្បីប្តូររវាង ខ្មែរ (Auto-Map / IME) និង English (QWERTY)'
                    : 'Click to cycle between Khmer (Auto-Map / IME) and English (QWERTY)'
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 font-khmer-ui text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <Keyboard className="h-3.5 w-3.5" />
                <span>{keyboardButtonText}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetSession();
                }}
                title={km ? 'ចាប់ផ្តើមមេរៀនឡើងវិញ' : 'Restart lesson'}
                aria-label={km ? 'ចាប់ផ្តើមមេរៀនឡើងវិញ' : 'Restart lesson'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Text Editor Drawer */}
      {practiceMode === 'custom' && isEditingCustom && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="font-khmer-ui mx-auto my-4 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {km ? 'អត្ថបទអនុវត្តផ្ទាល់ខ្លួន (ខ្មែរ / English)' : 'Custom Practice Text (Khmer / English)'}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsEditingCustom(false);
                resetSession();
              }}
              className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {km ? 'ចាប់ផ្តើមអនុវត្ត' : 'Start Practice'}
            </button>
          </div>
          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            rows={3}
            className={`${khmerFontClass} w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-base text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100`}
          />
        </div>
      )}

      {/* Center Stage: Calm Studio Focal Container */}
      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
        {/* Words / Paragraph / Time / Lessons Segmented Control Bar */}
        {!isEditingCustom && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="font-khmer-ui mb-4 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-xs shadow-xs dark:border-slate-800 dark:bg-slate-900/95"
          >
            {(
              [
                ['words', km ? 'ពាក្យ' : 'Words'],
                ['paragraph', km ? 'កថាខណ្ឌ' : 'Paragraph'],
                ['timed', km ? 'ពេលវេលា' : 'Time'],
                ['lesson', km ? 'មេរៀន' : 'Lessons'],
              ] as const
            ).map(([modeId, label]) => {
              const active =
                modeId === 'timed'
                  ? practiceMode === 'timed' && isFreeTimedMode
                  : modeId === 'lesson'
                  ? practiceMode === 'lesson' ||
                    practiceMode === 'custom' ||
                    (practiceMode === 'timed' && !isFreeTimedMode)
                  : practiceMode === modeId;
              return (
                <button
                  key={modeId}
                  type="button"
                  data-testid={`practice-mode-${modeId}`}
                  onClick={() => selectFreePracticeMode(modeId)}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-amber-600 text-white shadow-xs dark:bg-amber-500 dark:text-slate-950'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}

            {practiceMode === 'words' && (
              <>
                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                <div className="flex items-center gap-0.5">
                  {WORDS_COUNT_OPTIONS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      data-testid={`words-count-${cnt}`}
                      onClick={() => {
                        setWordsCount(cnt);
                        setFreePracticeText(buildWordsPracticeText(practiceCategory, cnt));
                        window.setTimeout(() => inputRef.current?.focus(), 20);
                      }}
                      className={`rounded-md px-2 py-1 font-mono text-xs transition-colors tabular-nums ${
                        wordsCount === cnt
                          ? 'bg-amber-100 font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {practiceMode === 'timed' && isFreeTimedMode && (
              <>
                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                <div className="flex items-center gap-0.5">
                  {TIME_DURATION_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      data-testid={`time-duration-${sec}`}
                      onClick={() => {
                        setFreeTimeSec(sec);
                        setTimerLimitSec(sec);
                        setFreePracticeText(buildTimedPracticeText(practiceCategory, sec));
                        window.setTimeout(() => inputRef.current?.focus(), 20);
                      }}
                      className={`rounded-md px-2 py-1 font-mono text-xs transition-colors tabular-nums ${
                        freeTimeSec === sec
                          ? 'bg-amber-100 font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </>
            )}

            {isFlowingWordMode && (
              <>
                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                <select
                  aria-label={km ? 'ប្រភេទពាក្យអនុវត្ត' : 'Practice word category'}
                  data-testid="practice-category-select"
                  value={practiceCategory}
                  onChange={(e) => {
                    const nextCat = e.target.value as PracticeWordCategoryId;
                    setPracticeCategory(nextCat);
                    selectFreePracticeMode(
                      practiceMode === 'paragraph'
                        ? 'paragraph'
                        : practiceMode === 'timed'
                        ? 'timed'
                        : 'words',
                      nextCat
                    );
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {PRACTICE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        )}

        {/* Hidden input capturing keyboard strokes */}
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Type Khmer Unicode or English characters here"
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            isComposingRef.current = false;
            compositionHandledRef.current = false;
            lastProcessHandledRef.current = null;
          }}
          onKeyDown={handleKeyDown}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          onChange={handleImeChange}
          className="pointer-events-none fixed left-0 top-0 h-1 w-1 opacity-0"
        />

        {completedSession ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="font-khmer-ui w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>{km ? 'រួចរាល់ · ការអនុវត្តបានបញ្ចប់' : 'Practice Complete'}</span>
            </div>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
              {completedSession.wpm >= lesson.targetWpm
                ? km
                  ? 'អ្នកសម្រេចបានល្បឿនគោលដៅ និងភាពត្រឹមត្រូវល្អប្រសើរ!'
                  : 'Target speed reached with strong accuracy.'
                : km
                ? 'ល្អណាស់! សូមអនុវត្តម្តងទៀត ឬបន្តទៅមេរៀនបន្ទាប់។'
                : 'Good session — repeat or move to the next drill.'}
            </h2>

            <div className="mt-5 grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/70">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{km ? 'ល្បឿន' : 'Speed'}</div>
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {completedSession.wpm}{' '}
                  <span className="text-xs font-normal text-slate-400">WPM</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</div>
                <div className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {completedSession.accuracy}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{km ? 'កំហុស' : 'Errors'}</div>
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {completedSession.errorCount}
                </div>
              </div>
            </div>

            {isSprintLesson && wpmSamples.length > 0 && (
              <div className="mt-4 text-left">
                <LiveWpmGraph
                  samples={wpmSamples}
                  durationSec={Math.max(timerLimitSec || 60, completedSession.elapsedSeconds)}
                  currentWpm={completedSession.wpm}
                  uiLang={uiLang}
                  variant="expanded"
                />
              </div>
            )}

            {newlyUnlockedBadges.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50/80 px-4 py-3 text-left dark:border-amber-700/70 dark:bg-amber-950/50">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300">
                  <Award className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    {km ? 'អបអរសាទរ! មេដាយថ្មីត្រូវបានដោះសោរ៖' : 'New Milestone Medal Unlocked!'}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-amber-950 dark:text-amber-200">
                  {newlyUnlockedBadges.map((b) => (
                    <span key={b.id}>
                      ★ {km ? b.titleKm : b.title}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onDismissBadges?.();
                  if (isFlowingWordMode) {
                    regenerateFreePractice();
                  } else {
                    resetSession();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{km ? 'អនុវត្តម្តងទៀត' : 'Retry'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCertificate(completedSession)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60"
              >
                <Award className="h-3.5 w-3.5" />
                <span>{km ? 'វិញ្ញាបនបត្រ (PDF / PNG)' : 'Certificate (PDF / PNG)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDismissBadges?.();
                  setIsFreeTimedMode(false);
                  setPracticeMode('lesson');
                  onSelectLesson(nextLesson);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <span>{km ? 'មេរៀនបន្ទាប់' : 'Next Lesson'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onPracticeWeakKeys}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <span>{km ? 'ហ្វឹកហាត់គ្រាប់ចុចខ្សោយ' : 'Practice Weak Keys'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center rounded-2xl border border-slate-200/90 bg-white px-4 py-6 shadow-xs sm:px-8 sm:py-7 dark:border-slate-800 dark:bg-slate-900/80">
            {isFlowingWordMode ? (
              <>
                {/* Flowing Word Telemetry Strip (Words / Paragraph / Time) */}
                <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    {practiceMode === 'timed' ? (
                      <span className="font-bold text-amber-700 dark:text-amber-400">
                        {shortClock}
                      </span>
                    ) : (
                      <span className="font-bold text-amber-700 dark:text-amber-400">
                        {Math.min(wordTokens.length, activeWordIdx + 1)} / {wordTokens.length}
                      </span>
                    )}
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {liveWpm} <span className="font-normal text-slate-500 dark:text-slate-400">WPM</span>
                    </span>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {liveAccuracy}% <span className="font-normal text-slate-500 dark:text-slate-400">ACC</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
                    <span className="hidden sm:inline text-[11px]">
                      {effectiveKeyboardLang === 'en'
                        ? km
                          ? 'ចាប់ផ្តើមវាយភ្លាមៗ — ក្តារចុច English QWERTY'
                          : 'Start typing right away — English QWERTY active'
                        : km
                        ? 'ចាប់ផ្តើមវាយភ្លាមៗ — ក្តារចុច NiDA ខ្មែរដំណើរការដោយស្វ័យប្រវត្តិ'
                        : 'Start typing right away — built-in NiDA Khmer mapping works automatically'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        regenerateFreePractice();
                      }}
                      title={km ? 'ប្តូរពាក្យ / កថាខណ្ឌថ្មី' : 'New words / reset'}
                      aria-label={km ? 'ប្តូរពាក្យថ្មី' : 'Shuffle new text'}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Flowing Word Canvas */}
                <div
                  ref={wordFlowRef}
                  lang={effectiveKeyboardLang}
                  className={`relative max-h-[11.25rem] sm:max-h-[12.75rem] w-full overflow-hidden select-none ${
                    effectiveKeyboardLang === 'en' ? 'font-sans' : khmerFontClass
                  }`}
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2.5 text-[23px] sm:text-[27px] leading-[1.85]">
                    {wordTokens.map((token) => {
                      const isDone = token.index < activeWordIdx;
                      const isCurrent = token.index === activeWordIdx;
                      let tokenHasError = false;
                      for (let p = token.start; p <= token.end; p++) {
                        if (errorCharIndices.has(p)) {
                          tokenHasError = true;
                          break;
                        }
                      }

                      if (isCurrent) {
                        const typedLen = Math.max(0, Math.min(token.word.length, cursorIndex - token.start));
                        const waitingSpace = token.hasTrailingSpace && cursorIndex === token.end;
                        const typedPart = token.word.slice(0, typedLen);
                        const remainingPart = token.word.slice(typedLen);

                        return (
                          <span
                            key={`${token.index}-${token.start}`}
                            data-word-idx={token.index}
                            className={`inline-flex items-baseline rounded-lg border px-2.5 py-0.5 transition-colors duration-100 ${
                              pressedOutcome === 'error'
                                ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100'
                                : 'border-amber-300 bg-amber-50/90 text-slate-900 dark:border-amber-500/60 dark:bg-amber-950/50 dark:text-amber-50'
                            }`}
                          >
                            {typedPart && (
                              <span className="text-emerald-700 dark:text-emerald-400">
                                {typedPart}
                              </span>
                            )}
                            {remainingPart && (
                              <span className="text-slate-900 dark:text-amber-50">
                                {remainingPart}
                              </span>
                            )}
                            {waitingSpace && (
                              <span className="ml-1 inline-block rounded bg-amber-200/80 px-1 text-[11px] font-mono font-semibold text-amber-900 dark:bg-amber-500/30 dark:text-amber-200">
                                ␣
                              </span>
                            )}
                          </span>
                        );
                      }

                      return (
                        <span
                          key={`${token.index}-${token.start}`}
                          data-word-idx={token.index}
                          className={`rounded-lg px-1 py-0.5 transition-colors duration-100 ${
                            isDone
                              ? tokenHasError
                                ? 'text-amber-700/85 underline decoration-rose-400/70 decoration-2 underline-offset-4 dark:text-amber-400/80'
                                : 'text-emerald-700/80 dark:text-emerald-400/75'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {token.word}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Subtle Progress Rail */}
                <div className="mb-5 flex w-full max-w-3xl items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-150 dark:bg-sky-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                    {progressPct}%
                  </span>
                </div>

                {/* Tile Rows Prompt */}
                <div className="flex flex-col items-center gap-3">
                  {visibleRows.map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
                    >
                      {row.map((cluster) => {
                        const isDone = cluster.endCharIndex <= cursorIndex;
                        const isCurrent =
                          cursorIndex >= cluster.startCharIndex &&
                          cursorIndex < cluster.endCharIndex;
                        const hadError = errorClusterIndices.has(cluster.index);
                        const isSpace = cluster.text === ' ';

                        let tileClass =
                          'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100';

                        if (isCurrent) {
                          tileClass =
                            pressedOutcome === 'error'
                              ? 'border-red-600 bg-red-500 text-white shadow-sm dark:border-red-400 dark:bg-red-600'
                              : 'border-blue-600 bg-blue-600 text-white shadow-sm ring-2 ring-blue-100 dark:border-blue-400 dark:bg-blue-600 dark:ring-blue-900/60';
                        } else if (isDone) {
                          tileClass = hadError
                            ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-300'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-300';
                        }

                        if (isSpace) {
                          return (
                            <div
                              key={cluster.index}
                              className={`mr-1.5 sm:mr-2.5 flex h-14 w-13 sm:h-16 sm:w-15 items-center justify-center rounded-xl border text-[11px] font-medium transition-colors duration-100 select-none ${
                                isCurrent
                                  ? pressedOutcome === 'error'
                                    ? 'border-red-600 bg-red-500 text-white dark:border-red-400 dark:bg-red-600'
                                    : 'border-blue-600 bg-blue-600 text-white ring-2 ring-blue-100 dark:border-blue-400 dark:bg-blue-600 dark:ring-blue-900/60'
                                  : isDone
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-300'
                                  : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-500'
                              }`}
                            >
                              Space
                            </div>
                          );
                        }

                        return (
                          <div
                            key={cluster.index}
                            className={`flex h-14 min-w-[3.25rem] sm:h-16 sm:min-w-[3.75rem] items-center justify-center rounded-xl border px-2.5 transition-colors duration-100 select-none ${tileClass}`}
                          >
                            <span
                              className={`${khmerFontClass} text-[25px] sm:text-[29px] font-normal leading-[1.35]`}
                            >
                              {cluster.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Compact Multi-Keystroke Cluster Sequence */}
            {activeCluster && activeClusterSteps.length > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                {activeClusterSteps.map((step, i) => {
                  const keyCombo =
                    step.hint.modifier === 'shift'
                      ? `⇧+${step.hint.qwerty}`
                      : step.hint.modifier === 'altGr'
                      ? `Alt+${step.hint.qwerty}`
                      : step.hint.qwerty;

                  const stepClass =
                    step.status === 'done'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : step.status === 'current'
                      ? step.hint.role === 'coeng'
                        ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-200'
                        : 'border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400';

                  return (
                    <React.Fragment key={step.idx}>
                      {i > 0 && (
                        <span aria-hidden="true" className="text-xs text-slate-300 dark:text-slate-600">
                          →
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${stepClass}`}
                      >
                        <span className={`${khmerFontClass} text-sm font-semibold leading-tight`}>
                          {formatStandaloneGlyph(step.hint.char)}
                        </span>
                        <span className="font-mono text-[10px]">({keyCombo})</span>
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* Single-Line Real-Time Status / Error Feedback */}
            <div className="font-khmer-ui mt-4 min-h-[24px] flex items-center justify-center text-xs">
              {lastErrorMsg ? (
                <div className="inline-flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{lastErrorMsg}</span>
                </div>
              ) : !isFocused && cursorIndex === 0 ? (
                <button
                  type="button"
                  onClick={() => inputRef.current?.focus()}
                  className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  <span>
                    {km
                      ? 'ចុចត្រង់ណាក៏បាន ឬចាប់ផ្តើមវាយលើក្តាចុចរបស់អ្នក'
                      : 'Click anywhere or start typing on your keyboard'}
                  </span>
                </button>
              ) : targetHint ? (
                <span className="inline-flex flex-wrap items-center justify-center gap-1.5 text-slate-400 dark:text-slate-400">
                  <span>
                    {targetHint.fingerLabel} · {km ? 'គ្រាប់ចុច' : 'Key'}
                  </span>
                  <kbd className="inline-flex min-w-[1.5rem] items-center justify-center rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none text-slate-700 shadow-xs dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
                    {targetHint.modifier === 'shift'
                      ? `Shift+${targetHint.qwerty}`
                      : targetHint.modifier === 'altGr'
                      ? `AltGr+${targetHint.qwerty}`
                      : targetHint.qwerty}
                  </kbd>
                  {getKeyHintSublabel(targetHint.code) && (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      ({getKeyHintSublabel(targetHint.code)})
                    </span>
                  )}
                  {effectiveKeyboardLang === 'km' && getAlternativeNiDAHint(targetHint.char) && (
                    <>
                      <span className="text-slate-400 dark:text-slate-500">{km ? 'ឬ' : 'or'}</span>
                      <span className="font-mono font-medium text-slate-500 dark:text-slate-300">
                        {getAlternativeNiDAHint(targetHint.char)}
                      </span>
                    </>
                  )}
                </span>
              ) : null}
            </div>

            {isSprintLesson && (
              <div className="mx-auto mt-2.5 w-full max-w-2xl">
                <LiveWpmGraph
                  samples={wpmSamples}
                  durationSec={timerLimitSec > 0 ? timerLimitSec : 60}
                  currentWpm={liveWpm}
                  uiLang={uiLang}
                  variant="compact"
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Centered Keyboard + Side Hand Guides */}
      <div className="pb-4 sm:pb-6">
        {showKeyboard ? (
          <VirtualKeyboard
            targetHint={completedSession ? null : targetHint}
            pressedCode={pressedCode}
            pressedOutcome={pressedOutcome}
            keyboardLang={effectiveKeyboardLang}
            uiLang={uiLang}
            size={keyboardSize}
            onSizeChange={(sz) => {
              onUpdatePreferences({ keyboardSize: sz });
              inputRef.current?.focus();
            }}
            showHands={showHands}
            onToggleSettings={() => setSettingsOpen((o) => !o)}
            settingsOpen={settingsOpen}
            settingsPopover={settingsPopover}
          />
        ) : (
          <div className="mx-auto flex max-w-[820px] justify-end">
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSettingsOpen((o) => !o);
                }}
                className="font-khmer-ui rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {km ? 'ការកំណត់' : 'Practice Options'}
              </button>
              {settingsOpen && settingsPopover}
            </div>
          </div>
        )}
        <div className="font-khmer-ui mt-6 text-center text-[11px] text-slate-400 dark:text-slate-500">
          រៀបរៀងដោយ មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី
        </div>
      </div>
    </div>
  );
};

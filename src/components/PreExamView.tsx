import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Keyboard,
  Play,
  RotateCcw,
  ShieldAlert,
  Target,
  XCircle,
} from 'lucide-react';
import {
  KEY_BY_CODE,
  formatKeyHintLabel,
  getPhysicalKeyFromAsciiChar,
  isEnglishOnlyAsciiChar,
  isPureKhmerInput,
  mapPhysicalKeyToEnglish,
  resolveAutomapImeFallback,
  resolveAutomapKhmerChar,
  resolveKhmerModifiers,
} from '../data/khmerLayout';
import { PRE_EXAM_SETS } from '../data/preExamSets';
import {
  GraphemeCluster,
  InputMode,
  KeyboardLanguage,
  KhmerFontStyle,
  SessionResult,
  UiLanguage,
} from '../types/typing';
import {
  findNextKeystrokeHint,
  formatFeedbackGlyph,
  getAlternativeNiDAHint,
  segmentKhmerClusters,
} from '../utils/khmerSegmenter';
import {
  EXAM_DURATIONS,
  EXAM_TIERS,
  ExamDurationSec,
  ExamPaperFilter,
  ExamTierId,
  PreExamEvaluation,
  computeNetWpm,
  evaluatePreExamResult,
  filterPreExamSets,
  formatExamClock,
  isBilingualExamSet,
  summarizePastExams,
} from '../utils/preExamEngine';
import { playKeySound } from '../utils/sound';
import { LiveWpmGraph, WpmSample } from './LiveWpmGraph';

interface PreExamViewProps {
  uiLang: UiLanguage;
  khmerFont: KhmerFontStyle;
  inputMode: InputMode;
  soundEnabled: boolean;
  soundProfile: 'mechanical' | 'typewriter' | 'wooden' | 'digital' | 'soft';
  soundVolume: number;
  errorSoundEnabled: boolean;
  studentName: string;
  sessions: SessionResult[];
  onUpdateInputMode: (mode: InputMode) => void;
  onSessionComplete: (
    result: SessionResult,
    charUpdates: Record<string, { hits: number; misses: number }>
  ) => void;
  onOpenCertificate: (session: SessionResult) => void;
}

type ExamPhase = 'setup' | 'running' | 'finished';

/** Groups grapheme clusters into space-separated words so Khmer words never break mid-word. */
function groupClustersIntoWords(clusters: GraphemeCluster[]): GraphemeCluster[][] {
  const words: GraphemeCluster[][] = [];
  let currentWord: GraphemeCluster[] = [];

  for (const cluster of clusters) {
    if (cluster.text === ' ') {
      if (currentWord.length > 0) {
        words.push(currentWord);
        currentWord = [];
      }
      words.push([cluster]);
    } else {
      currentWord.push(cluster);
    }
  }
  if (currentWord.length > 0) {
    words.push(currentWord);
  }
  return words;
}

export const PreExamView: React.FC<PreExamViewProps> = ({
  uiLang,
  khmerFont,
  inputMode,
  soundEnabled,
  soundProfile,
  soundVolume,
  errorSoundEnabled,
  studentName,
  sessions,
  onUpdateInputMode,
  onSessionComplete,
  onOpenCertificate,
}) => {
  const km = uiLang === 'km';
  const khmerFontClass =
    khmerFont === 'kantumruy'
      ? 'font-khmer-ui'
      : khmerFont === 'serif'
      ? 'font-khmer-serif'
      : 'font-khmer';

  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [paperFilter, setPaperFilter] = useState<ExamPaperFilter>('all');
  const [selectedSetId, setSelectedSetId] = useState<string>(PRE_EXAM_SETS[0].id);
  const [durationSec, setDurationSec] = useState<ExamDurationSec>(300);
  const [tierId, setTierId] = useState<ExamTierId>('standard');
  const [strictMode, setStrictMode] = useState<boolean>(true);

  const filteredPapers = useMemo(
    () => filterPreExamSets(PRE_EXAM_SETS, paperFilter),
    [paperFilter]
  );

  const paperCounts = useMemo(
    () => ({
      all: PRE_EXAM_SETS.length,
      km: filterPreExamSets(PRE_EXAM_SETS, 'km').length,
      bilingual: filterPreExamSets(PRE_EXAM_SETS, 'bilingual').length,
      en: filterPreExamSets(PRE_EXAM_SETS, 'en').length,
    }),
    []
  );

  const selectedSet = useMemo(
    () => PRE_EXAM_SETS.find((s) => s.id === selectedSetId) || PRE_EXAM_SETS[0],
    [selectedSetId]
  );

  const clusters = useMemo(() => segmentKhmerClusters(selectedSet.text), [selectedSet.text]);
  const wordGroups = useMemo(() => groupClustersIntoWords(clusters), [clusters]);
  const pastSummary = useMemo(() => summarizePastExams(sessions, tierId), [sessions, tierId]);

  // Running exam state
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [errorCount, setErrorCount] = useState<number>(0);
  const [errorClusterIndices, setErrorClusterIndices] = useState<Set<number>>(new Set());
  const [charStatsRun, setCharStatsRun] = useState<Record<string, { hits: number; misses: number }>>({});
  const [lastErrorMsg, setLastErrorMsg] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [wpmSamples, setWpmSamples] = useState<WpmSample[]>([]);
  const [completedSession, setCompletedSession] = useState<SessionResult | null>(null);
  const [evaluation, setEvaluation] = useState<PreExamEvaluation | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeClusterRef = useRef<HTMLSpanElement | null>(null);
  const lastSampleSecRef = useRef<number>(-1);
  const isComposingRef = useRef<boolean>(false);
  const compositionHandledRef = useRef<boolean>(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  const cursorRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(null);
  const totalKeysRef = useRef<number>(0);
  const errorsRef = useRef<number>(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const finishedRef = useRef<boolean>(false);

  const resetRunCounters = useCallback(() => {
    cursorRef.current = 0;
    startedAtRef.current = null;
    totalKeysRef.current = 0;
    errorsRef.current = 0;
    charStatsRef.current = {};
    finishedRef.current = false;
    lastSampleSecRef.current = -1;
    isComposingRef.current = false;
    compositionHandledRef.current = false;
    lastProcessHandledRef.current = null;
    if (inputRef.current) inputRef.current.value = '';
    setCursorIndex(0);
    setStartedAt(null);
    setNowMs(Date.now());
    setTotalKeystrokes(0);
    setErrorCount(0);
    setErrorClusterIndices(new Set());
    setCharStatsRun({});
    setLastErrorMsg(null);
    setWpmSamples([]);
    setCompletedSession(null);
    setEvaluation(null);
  }, []);

  const startExam = useCallback(() => {
    resetRunCounters();
    setPhase('running');
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
  }, [resetRunCounters]);

  useEffect(() => {
    if (phase !== 'running' || !startedAt) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, startedAt]);

  const activeCluster = useMemo(() => {
    if (cursorIndex >= selectedSet.text.length) return null;
    return (
      clusters.find((c) => cursorIndex >= c.startCharIndex && cursorIndex < c.endCharIndex) ||
      null
    );
  }, [clusters, cursorIndex, selectedSet.text.length]);

  useEffect(() => {
    if (phase === 'running' && activeClusterRef.current) {
      activeClusterRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [phase, activeCluster?.index]);

  const targetChar = cursorIndex < selectedSet.text.length ? selectedSet.text[cursorIndex] : '';
  const prevChar = cursorIndex > 0 ? selectedSet.text[cursorIndex - 1] : undefined;
  const remainingTargetText = useMemo(
    () => (cursorIndex < selectedSet.text.length ? selectedSet.text.slice(cursorIndex) : ''),
    [selectedSet.text, cursorIndex]
  );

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
    selectedSet.keyboardLang === 'en' || targetIsEnglishToken ? 'en' : 'km';

  const targetHint = useMemo(() => {
    if (!remainingTargetText) return null;
    return findNextKeystrokeHint(remainingTargetText, prevChar, effectiveKeyboardLang, uiLang);
  }, [remainingTargetText, prevChar, effectiveKeyboardLang, uiLang]);

  const elapsedSeconds = useMemo(() => {
    if (!startedAt) return 0;
    return Math.max(1, Math.round((nowMs - startedAt) / 1000));
  }, [startedAt, nowMs]);

  const elapsedMinutes = useMemo(() => {
    if (!startedAt) return 0;
    return Math.max((nowMs - startedAt) / 60000, 1 / 60);
  }, [startedAt, nowMs]);

  const liveGrossWpm = useMemo(() => {
    if (!startedAt || cursorIndex === 0) return 0;
    return Math.round(cursorIndex / 5 / elapsedMinutes);
  }, [startedAt, cursorIndex, elapsedMinutes]);

  const liveNetWpm = useMemo(
    () => (startedAt ? computeNetWpm(liveGrossWpm, errorCount, elapsedSeconds) : 0),
    [startedAt, liveGrossWpm, errorCount, elapsedSeconds]
  );

  const liveAccuracy = useMemo(() => {
    if (totalKeystrokes === 0) return 100;
    return Math.round((Math.max(0, totalKeystrokes - errorCount) / totalKeystrokes) * 100);
  }, [totalKeystrokes, errorCount]);

  useEffect(() => {
    if (phase !== 'running' || !startedAt) return;
    if (elapsedSeconds === lastSampleSecRef.current) return;
    lastSampleSecRef.current = elapsedSeconds;
    setWpmSamples((prev) => [
      ...prev,
      { second: elapsedSeconds, wpm: liveNetWpm, accuracy: liveAccuracy },
    ]);
  }, [phase, startedAt, elapsedSeconds, liveNetWpm, liveAccuracy]);

  const finishExam = useCallback(
    (
      finalCursor: number,
      finalTotalKeys: number,
      finalErrors: number,
      finalStats: Record<string, { hits: number; misses: number }>
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const endMs = Date.now();
      const startMs = startedAtRef.current || endMs - 1000;
      const secs = Math.max(1, Math.round((endMs - startMs) / 1000));
      const mins = Math.max((endMs - startMs) / 60000, 1 / 60);
      const cpm = Math.round(finalCursor / mins);
      const grossWpm = Math.round(finalCursor / 5 / mins);
      const clustersCompleted = clusters.filter((c) => c.endCharIndex <= finalCursor).length;

      const evalResult = evaluatePreExamResult({
        grossWpm,
        errorCount: finalErrors,
        elapsedSeconds: secs,
        totalKeystrokes: finalTotalKeys,
        clustersCompleted,
        totalClusters: clusters.length,
        tierId,
      });

      const session: SessionResult = {
        id: `exam_${endMs}`,
        lessonId: selectedSet.id,
        lessonTitle: `Pre-Exam: ${selectedSet.titleEn}`,
        lessonTitleKm: `តេសមុនប្រឡង៖ ${selectedSet.titleKm}`,
        mode: 'timed',
        wpm: evalResult.netWpm,
        cpm,
        accuracy: evalResult.accuracy,
        elapsedSeconds: secs,
        totalKeystrokes: finalTotalKeys,
        errorCount: finalErrors,
        clustersCompleted,
        timestamp: endMs,
      };

      setEvaluation(evalResult);
      setCompletedSession(session);
      setPhase('finished');

      playKeySound('complete', soundEnabled, {
        profile: soundProfile,
        volume: soundVolume,
      });

      if (finalTotalKeys > 0) {
        onSessionComplete(session, finalStats);
      }
    },
    [clusters, tierId, selectedSet, soundEnabled, soundProfile, soundVolume, onSessionComplete]
  );

  // Auto-finish when exam countdown reaches 00:00
  useEffect(() => {
    if (
      phase === 'running' &&
      startedAt &&
      !finishedRef.current &&
      nowMs - startedAt >= durationSec * 1000
    ) {
      finishExam(cursorRef.current, totalKeysRef.current, errorsRef.current, charStatsRef.current);
    }
  }, [phase, startedAt, nowMs, durationSec, finishExam]);

  const processTypedInput = useCallback(
    (typedStr: string) => {
      if (phase !== 'running' || finishedRef.current) return;
      const currentCursor = cursorRef.current;
      if (currentCursor >= selectedSet.text.length || !typedStr) return;

      if (!startedAtRef.current) {
        const now = Date.now();
        startedAtRef.current = now;
        setStartedAt(now);
        setNowMs(now);
      }

      const remaining = selectedSet.text.slice(currentCursor);
      const expectedChar = selectedSet.text[currentCursor];
      const normalizedTyped =
        expectedChar === ' ' && typedStr === '\u200B' ? ' ' : typedStr;

      const isMatch = remaining.startsWith(normalizedTyped);
      const nextTotalKeys = totalKeysRef.current + 1;
      totalKeysRef.current = nextTotalKeys;
      setTotalKeystrokes(nextTotalKeys);

      if (isMatch) {
        const nextCursor = currentCursor + normalizedTyped.length;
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

        playKeySound('hit', soundEnabled, {
          profile: soundProfile,
          isSpace: expectedChar === ' ',
          volume: soundVolume,
        });

        if (nextCursor >= selectedSet.text.length) {
          finishExam(nextCursor, nextTotalKeys, errorsRef.current, nextStats);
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

        const prevStat = charStatsRef.current[expectedChar] || { hits: 0, misses: 0 };
        const nextStats = {
          ...charStatsRef.current,
          [expectedChar]: { hits: prevStat.hits, misses: prevStat.misses + 1 },
        };
        charStatsRef.current = nextStats;
        setCharStatsRun(nextStats);

        if (!strictMode) {
          const currentPrevChar = currentCursor > 0 ? selectedSet.text[currentCursor - 1] : undefined;
          const expectedHint = findNextKeystrokeHint(
            remaining,
            currentPrevChar,
            effectiveKeyboardLang,
            uiLang
          );
          if (expectedHint) {
            const keyLabel = formatKeyHintLabel(
              expectedHint.code,
              expectedHint.qwerty,
              expectedHint.modifier
            );
            const altLabel =
              effectiveKeyboardLang === 'km' ? getAlternativeNiDAHint(expectedHint.char) : null;
            const fullKeyLabel = altLabel
              ? `${keyLabel} ${km ? 'ឬ' : 'or'} ${altLabel}`
              : keyLabel;
            const isShiftPeriodMismatch =
              expectedHint.char === '។' && normalizedTyped === '៕';
            const isAsciiPeriodMismatch =
              expectedHint.char === '។' && normalizedTyped === '.';
            setLastErrorMsg(
              isShiftPeriodMismatch
                ? km
                  ? `ត្រូវវាយ ។ (សូមលែង Shift រួចចុចគ្រាប់ចុច . Period) ប៉ុន្តែបានចុច ៕ (Shift+.)`
                  : `Expected ។ (release Shift, press . Period), pressed ៕ (Shift+.)`
                : isAsciiPeriodMismatch
                ? km
                  ? `ត្រូវវាយ ។ (សូមប្តូរក្តាចុចទៅ ខ្មែរ Auto-Map ឬក្តាចុចខ្មែរលើ OS រួចចុច . Period) ប៉ុន្តែបានចុច .`
                  : `Expected ។ (switch to Khmer Auto-Map or OS Khmer keyboard and press . Period), pressed ASCII .`
                : km
                ? `ត្រូវវាយ ${formatFeedbackGlyph(expectedHint.char)} (${fullKeyLabel}) ប៉ុន្តែបានចុច ${formatFeedbackGlyph(normalizedTyped)}`
                : `Expected ${formatFeedbackGlyph(expectedHint.char)} (${fullKeyLabel}), pressed ${formatFeedbackGlyph(normalizedTyped)}`
            );
          }
        }

        playKeySound('error', soundEnabled, {
          profile: soundProfile,
          volume: soundVolume,
          errorSoundEnabled,
        });
      }
    },
    [
      phase,
      selectedSet.text,
      clusters,
      strictMode,
      effectiveKeyboardLang,
      uiLang,
      km,
      soundEnabled,
      soundProfile,
      soundVolume,
      errorSoundEnabled,
      finishExam,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'running') return;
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
        lastProcessHandledRef.current = { text: mappedEn, at: Date.now() };
        processTypedInput(mappedEn);
      }
      return;
    }

    if (inputMode === 'automap') {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        lastProcessHandledRef.current = { text: ' ', at: Date.now() };
        processTypedInput(' ');
        return;
      }
      const expectedNow = selectedSet.text[cursorRef.current];
      const remainingNow = selectedSet.text.slice(cursorRef.current);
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
        processTypedInput(finalKhmer);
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
        }
      }
      if (mapped) {
        e.preventDefault();
        lastProcessHandledRef.current = { text: mapped, at: Date.now() };
        processTypedInput(mapped);
      } else if (altGrActive) {
        e.preventDefault();
      }
    } else if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      lastProcessHandledRef.current = { text: ' ', at: Date.now() };
      processTypedInput(' ');
    }
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
    compositionHandledRef.current = false;
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const data = e.data;
    if (!data || phase !== 'running') {
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    const expectedNow = selectedSet.text[cursorRef.current];
    const remainingNow = selectedSet.text.slice(cursorRef.current);
    const resolved =
      inputMode === 'automap' && effectiveKeyboardLang === 'km'
        ? resolveAutomapImeFallback(data, expectedNow, remainingNow) || data
        : data;
    const dup = lastProcessHandledRef.current;
    if (dup && (data === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    compositionHandledRef.current = true;
    processTypedInput(resolved);
    if (inputRef.current) inputRef.current.value = '';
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
    const expectedNow = selectedSet.text[cursorRef.current];
    const remainingNow = selectedSet.text.slice(cursorRef.current);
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
      return;
    }
    if (effectiveKeyboardLang === 'en' || inputMode === 'ime') {
      processTypedInput(val);
    } else if (resolved) {
      processTypedInput(resolved);
    }
  };

  const remainingSeconds = Math.max(
    0,
    durationSec - (startedAt ? Math.floor((nowMs - startedAt) / 1000) : 0)
  );
  const progressPct =
    selectedSet.text.length > 0
      ? Math.min(100, Math.round((cursorIndex / selectedSet.text.length) * 100))
      : 0;

  const nextSet = useMemo(() => {
    const idx = PRE_EXAM_SETS.findIndex((s) => s.id === selectedSet.id);
    return PRE_EXAM_SETS[(idx + 1) % PRE_EXAM_SETS.length];
  }, [selectedSet.id]);

  // 1. Setup Screen
  if (phase === 'setup') {
    return (
      <section data-testid="preexam-setup" className="font-khmer-ui space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-sky-400">
              <ClipboardCheck className="h-4 w-4" />
              <span>
                {km
                  ? 'កម្មវិធីសាកល្បងមុនប្រឡងផ្លូវការ'
                  : 'Official Exam Readiness Simulator'}
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {km
                ? 'តេសមុនប្រឡងការីកុំព្យូទ័រ'
                : 'Computer Operator Pre-Exam Typing Test'}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {km
                ? 'សាកល្បងវាយលិខិតរដ្ឋបាល កំណត់ហេតុប្រជុំ និងឯកសារការិយាល័យក្រោមម៉ោងកំណត់ ដើម្បីវាស់ស្ទង់ល្បឿនសុទ្ធ (Net WPM) និងភាពត្រឹមត្រូវមុនចូលប្រឡងពិត។'
                : 'Test your readiness with timed administrative documents, meeting minutes, and bilingual IT texts graded on Net WPM and accuracy.'}
            </p>
          </div>

          <button
            type="button"
            onClick={startExam}
            data-testid="preexam-start-btn"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 active:scale-[0.99] dark:bg-blue-600 dark:hover:bg-blue-500 shrink-0"
          >
            <Play className="h-4 w-4" />
            <span>{km ? 'ចាប់ផ្តើមតេសប្រឡង' : 'Start Pre-Exam'}</span>
          </button>
        </div>

        {/* Past Pre-Exam Summary Strip */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ចំនួនតេសសាកល្បង' : 'Exam Attempts'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {pastSummary.attempts}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ល្បឿនសុទ្ធខ្ពស់បំផុត' : 'Best Net WPM'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-700 dark:text-sky-400">
              {pastSummary.bestWpm} WPM
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ភាពត្រឹមត្រូវខ្ពស់បំផុត' : 'Best Accuracy'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {pastSummary.bestAccuracy > 0 ? `${pastSummary.bestAccuracy}%` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ចំនួនតេសជាប់' : 'Exams Passed'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {pastSummary.passedCount}
            </div>
          </div>
        </div>

        {/* Configuration Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Exam Papers */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {km
                  ? `១. ជ្រើសរើសវិញ្ញាសាប្រឡង (${filteredPapers.length}/${PRE_EXAM_SETS.length})`
                  : `1. Choose Exam Paper (${filteredPapers.length}/${PRE_EXAM_SETS.length})`}
              </h2>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      id: 'all',
                      labelKm: `ទាំងអស់ (${paperCounts.all})`,
                      labelEn: `All (${paperCounts.all})`,
                    },
                    {
                      id: 'km',
                      labelKm: `ខ្មែរសុទ្ធ (${paperCounts.km})`,
                      labelEn: `Khmer (${paperCounts.km})`,
                    },
                    {
                      id: 'bilingual',
                      labelKm: `ខ្មែរ + EN (${paperCounts.bilingual})`,
                      labelEn: `Bilingual (${paperCounts.bilingual})`,
                    },
                    {
                      id: 'en',
                      labelKm: `English (${paperCounts.en})`,
                      labelEn: `English (${paperCounts.en})`,
                    },
                  ] as const
                ).map((tab) => {
                  const active = paperFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-testid={`preexam-filter-${tab.id}`}
                      onClick={() => {
                        setPaperFilter(tab.id);
                        const nextList = filterPreExamSets(PRE_EXAM_SETS, tab.id);
                        if (nextList.length > 0 && !nextList.some((p) => p.id === selectedSetId)) {
                          setSelectedSetId(nextList[0].id);
                        }
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {km ? tab.labelKm : tab.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {filteredPapers.map((paper) => {
                const active = paper.id === selectedSetId;
                const langTag =
                  paper.keyboardLang === 'en'
                    ? 'EN'
                    : isBilingualExamSet(paper)
                    ? km
                      ? 'ខ្មែរ + EN'
                      : 'KM + EN'
                    : km
                    ? 'ខ្មែរ'
                    : 'KM';
                return (
                  <button
                    key={paper.id}
                    type="button"
                    data-testid={`preexam-paper-${paper.id}`}
                    onClick={() => setSelectedSetId(paper.id)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600 dark:border-sky-400 dark:bg-sky-950/40 dark:ring-sky-400'
                        : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="text-blue-700 dark:text-sky-400">
                          {km ? paper.categoryKm : paper.categoryEn}
                        </span>
                        <span className="font-mono text-slate-400 dark:text-slate-500">
                          {langTag}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                        {km ? paper.titleKm : paper.titleEn}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {km ? paper.descriptionKm : paper.descriptionEn}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <span>
                        {km ? `វិញ្ញាសាទី ${paper.paperNumber}` : `Paper #${paper.paperNumber}`}
                      </span>
                      <span className="font-mono">
                        {segmentKhmerClusters(paper.text).length} {km ? 'តួអក្សរ' : 'clusters'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rules, Duration & Target Standard */}
          <div className="space-y-4 lg:sticky lg:top-6 lg:col-span-5 lg:self-start">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Clock className="h-4 w-4 text-blue-700 dark:text-sky-400" />
                  <span>{km ? '២. រយៈពេលប្រឡង' : '2. Exam Duration'}</span>
                </h2>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {EXAM_DURATIONS.map((d) => {
                    const active = durationSec === d.sec;
                    return (
                      <button
                        key={d.sec}
                        type="button"
                        data-testid={`preexam-duration-${d.sec}`}
                        onClick={() => setDurationSec(d.sec)}
                        className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                        }`}
                      >
                        {km ? d.labelKm : d.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Target className="h-4 w-4 text-blue-700 dark:text-sky-400" />
                  <span>{km ? '៣. កម្រិតស្តង់ដារវាយតម្លៃ' : '3. Passing Standard'}</span>
                </h2>
                <div className="mt-2.5 space-y-2">
                  {EXAM_TIERS.map((tier) => {
                    const active = tierId === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        data-testid={`preexam-tier-${tier.id}`}
                        onClick={() => setTierId(tier.id)}
                        className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-50/80 dark:border-sky-400 dark:bg-sky-950/50'
                            : 'border-slate-200 bg-slate-50 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {km ? tier.labelKm : tier.labelEn}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {km ? tier.subtitleKm : tier.subtitleEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  role="switch"
                  aria-checked={strictMode}
                  data-testid="preexam-strict-toggle"
                  onClick={() => setStrictMode((v) => !v)}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {km
                        ? 'បរិយាកាសប្រឡងពិត (បិទជំនួយគ្រាប់ចុច)'
                        : 'Strict Exam Mode (Hide Key Hints)'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {km
                        ? 'បិទការបង្ហាញគ្រាប់ចុចបន្ទាប់ ដើម្បីសាកល្បងសមត្ថភាពពិតប្រាកដ'
                        : 'Hides keystroke hints so you test pure memory under exam rules'}
                    </div>
                  </div>
                  <span
                    className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      strictMode
                        ? 'bg-blue-700 dark:bg-sky-500'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                        strictMode ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. Finished Exam Result Card
  if (phase === 'finished' && evaluation && completedSession) {
    const { passed, grade } = evaluation;
    return (
      <section data-testid="preexam-result" className="font-khmer-ui mx-auto max-w-4xl space-y-6">
        <div
          className={`rounded-xl border p-6 ${
            passed
              ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/30'
              : 'border-rose-200 bg-rose-50/70 dark:border-rose-800/70 dark:bg-rose-950/30'
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border text-2xl font-bold ${
                  passed
                    ? 'border-emerald-300 bg-white text-emerald-700 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-400'
                    : 'border-rose-300 bg-white text-rose-700 dark:border-rose-700 dark:bg-slate-900 dark:text-rose-400'
                }`}
              >
                {grade}
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  {passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  )}
                  <span
                    className={
                      passed
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-rose-800 dark:text-rose-300'
                    }
                  >
                    {km ? evaluation.verdictTitleKm : evaluation.verdictTitleEn}
                  </span>
                </div>
                <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                  {km ? selectedSet.titleKm : selectedSet.titleEn}
                </h1>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {studentName ? `${studentName} · ` : ''}
                  {km ? evaluation.tier.labelKm : evaluation.tier.labelEn}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startExam}
                data-testid="preexam-retake-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{km ? 'ធ្វើតេសម្តងទៀត' : 'Retake Exam'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedSetId(nextSet.id);
                  setPhase('setup');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>{km ? 'វិញ្ញាសាបន្ទាប់' : 'Next Paper'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Core Exam Metrics */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ល្បឿនសុទ្ធ (Net WPM)' : 'Net WPM'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-700 dark:text-sky-400">
              {evaluation.netWpm}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {km
                ? `គោលដៅ ${evaluation.tier.targetNetWpm} WPM`
                : `Target ${evaluation.tier.targetNetWpm} WPM`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ល្បឿនសរុប (Gross WPM)' : 'Gross WPM'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {evaluation.grossWpm}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {completedSession.cpm} CPM
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}
            </div>
            <div
              className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                evaluation.accuracy >= evaluation.tier.targetAccuracy
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {evaluation.accuracy}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {km
                ? `គោលដៅ ${evaluation.tier.targetAccuracy}%`
                : `Target ${evaluation.tier.targetAccuracy}%`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'កំហុស / រយៈពេល' : 'Errors / Time'}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {evaluation.errorCount}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {formatExamClock(evaluation.elapsedSeconds, uiLang)} · {evaluation.completionPct}%
            </div>
          </div>
        </div>

        {/* Advice & Trajectory Graph */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-sky-400" />
            <p>{km ? evaluation.adviceKm : evaluation.adviceEn}</p>
          </div>

          {wpmSamples.length >= 2 && (
            <div className="pt-2">
              <LiveWpmGraph
                samples={wpmSamples}
                durationSec={evaluation.elapsedSeconds}
                currentWpm={evaluation.netWpm}
                uiLang={uiLang}
                variant="expanded"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onOpenCertificate(completedSession)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <Award className="h-4 w-4" />
              <span>{km ? 'បោះពុម្ពវិញ្ញាបនបត្រ' : 'Print Certificate'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {km ? 'ត្រឡប់ទៅផ្ទាំងរៀបចំតេស' : 'Back to Exam Setup'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 3. Running Exam View
  return (
    <section data-testid="preexam-running" className="font-khmer-ui mx-auto max-w-5xl space-y-5">
      {/* Exam Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <FileText className="h-3.5 w-3.5 text-blue-700 dark:text-sky-400" />
            <span>
              {km ? `វិញ្ញាសាទី ${selectedSet.paperNumber}` : `Paper #${selectedSet.paperNumber}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{studentName || (km ? 'បេក្ខជន' : 'Candidate')}</span>
          </div>
          <h1 className="mt-0.5 truncate text-base font-bold text-slate-900 dark:text-slate-100">
            {km ? selectedSet.titleKm : selectedSet.titleEn}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
            <div>
              <div className="text-[10px] uppercase text-slate-400">Net WPM</div>
              <div className="text-base font-bold text-blue-700 dark:text-sky-400">
                {liveNetWpm}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">
                {km ? 'ត្រឹមត្រូវ' : 'Acc'}
              </div>
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                {liveAccuracy}%
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">
                {km ? 'កំហុស' : 'Err'}
              </div>
              <div className="text-base font-bold text-rose-600 dark:text-rose-400">
                {errorCount}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">
                {km ? 'វឌ្ឍនភាព' : 'Done'}
              </div>
              <div className="text-base font-bold text-slate-700 dark:text-slate-200">
                {progressPct}%
              </div>
            </div>
          </div>

          <div
            data-testid="preexam-clock"
            className={`rounded-lg px-3.5 py-1.5 font-mono text-lg font-bold tabular-nums text-white ${
              remainingSeconds <= 10
                ? 'bg-rose-600'
                : remainingSeconds <= 30
                ? 'bg-amber-500'
                : 'bg-emerald-600'
            }`}
          >
            {formatExamClock(remainingSeconds, uiLang)}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          style={{ width: `${progressPct}%` }}
          className="h-full rounded-full bg-blue-600 transition-all duration-150 dark:bg-sky-400"
        />
      </div>

      {/* Exam Paper Typing Surface */}
      <div
        data-testid="preexam-paper"
        onClick={() => inputRef.current?.focus()}
        className={`relative cursor-text rounded-xl border bg-white p-6 sm:p-8 shadow-xs transition-colors dark:bg-slate-900 ${
          isFocused
            ? 'border-blue-400 ring-2 ring-blue-500/15 dark:border-sky-500 dark:ring-sky-400/15'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <input
          ref={inputRef}
          type="text"
          aria-label={km ? 'ប្រអប់វាយតេសមុនប្រឡង' : 'Pre-exam typing input'}
          data-testid="preexam-typing-input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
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
          className="pointer-events-none fixed -top-10 -left-10 h-1 w-1 opacity-0"
        />

        <div
          className={`mb-4 flex h-8 items-center justify-between rounded-lg border px-3 text-xs font-medium transition-colors ${
            isFocused
              ? 'border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200'
          }`}
        >
          <span>
            {isFocused
              ? km
                ? 'កំពុងត្រៀមវាយអក្សរ — ចាប់ផ្តើមវាយដើម្បីរាប់ម៉ោងប្រឡង'
                : 'Paper focused — start typing to begin countdown'
              : km
              ? 'សូមចុចលើអត្ថបទខាងក្រោមដើម្បីចាប់ផ្តើមវាយតេសប្រឡង'
              : 'Click anywhere on the exam passage below to focus and start typing'}
          </span>
        </div>

        <div
          className={`${khmerFontClass} max-h-[340px] overflow-y-auto text-xl sm:text-2xl leading-[2.25] tracking-wide select-none`}
        >
          {wordGroups.map((word, wIdx) => {
            const isSpaceWord = word.length === 1 && word[0].text === ' ';
            if (isSpaceWord) {
              const spaceCluster = word[0];
              const isCurrent = activeCluster?.index === spaceCluster.index;
              const isDone = cursorIndex >= spaceCluster.endCharIndex;
              return (
                <span
                  key={`sp-${spaceCluster.index}`}
                  ref={isCurrent ? activeClusterRef : undefined}
                  className={`inline rounded-xs ${
                    isCurrent
                      ? 'bg-blue-200/80 px-1 underline decoration-2 decoration-blue-700 dark:bg-sky-800/70 dark:decoration-sky-300'
                      : isDone
                      ? 'text-slate-400'
                      : ''
                  }`}
                >
                  {' '}
                </span>
              );
            }

            return (
              <span key={`w-${wIdx}`} className="inline-block whitespace-nowrap">
                {word.map((cluster) => {
                  const isCurrent = activeCluster?.index === cluster.index;
                  const isDone = cursorIndex >= cluster.endCharIndex;
                  const hadError = errorClusterIndices.has(cluster.index);
                  return (
                    <span
                      key={cluster.index}
                      ref={isCurrent ? activeClusterRef : undefined}
                      className={`rounded-xs px-[1px] transition-colors ${
                        isCurrent
                          ? 'bg-blue-100 text-blue-900 underline decoration-2 decoration-blue-700 underline-offset-4 dark:bg-sky-900/70 dark:text-sky-100 dark:decoration-sky-300'
                          : isDone
                          ? hadError
                            ? 'text-amber-700 underline decoration-rose-400/70 decoration-wavy dark:text-amber-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cluster.text}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </div>

        {/* Hint / Strict Mode Footer Strip */}
        <div className="font-khmer-ui mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
          {strictMode ? (
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>
                {km
                  ? 'របៀបប្រឡងពិត៖ ជំនួយគ្រាប់ចុចត្រូវបានបិទ។ ម៉ោងនឹងរាប់ថយក្រោយពេលអ្នកចាប់ផ្តើមវាយតួអក្សរដំបូង។'
                  : 'Strict Exam Mode: key hints are hidden. Timer starts on your first keystroke.'}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              {targetHint && (
                <span className="font-medium text-blue-700 dark:text-sky-400">
                  {km ? 'គ្រាប់ចុចបន្ទាប់៖ ' : 'Next key: '}
                  <span className="font-mono font-bold">
                    {formatKeyHintLabel(targetHint.code, targetHint.qwerty, targetHint.modifier)}
                  </span>{' '}
                  ({targetHint.fingerLabel})
                </span>
              )}
              {lastErrorMsg && (
                <span className="text-rose-600 dark:text-rose-400">{lastErrorMsg}</span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStrictMode((v) => !v);
              inputRef.current?.focus();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {strictMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>
              {strictMode
                ? km
                  ? 'បង្ហាញជំនួយ'
                  : 'Show Hints'
                : km
                ? 'បិទជំនួយ'
                : 'Hide Hints'}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onUpdateInputMode(inputMode === 'automap' ? 'ime' : 'automap');
              inputRef.current?.focus();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Keyboard className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            <span>
              {inputMode === 'automap'
                ? km
                  ? 'Auto-Map (EN → ខ្មែរ)'
                  : 'Auto-Map'
                : km
                ? 'ក្តាចុច OS (IME)'
                : 'OS IME'}
            </span>
          </button>

          <button
            type="button"
            onClick={startExam}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{km ? 'ចាប់ផ្តើមសាជាថ្មី' : 'Restart'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              finishExam(
                cursorRef.current,
                totalKeysRef.current,
                errorsRef.current,
                charStatsRef.current
              )
            }
            data-testid="preexam-finish-btn"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>{km ? 'បញ្ចប់ និងវាយតម្លៃ' : 'Finish & Grade'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPhase('setup')}
            data-testid="preexam-cancel-btn"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {km ? 'បោះបង់' : 'Cancel'}
          </button>
        </div>
      </div>
    </section>
  );
};

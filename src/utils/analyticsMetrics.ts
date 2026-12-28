import { LESSONS } from '../data/lessons';
import { Lesson, LessonProgress, SessionResult, TypingSkillLevel } from '../types/typing';
import { isKhmerTypingSession } from './badges';
import { computeNetWpm } from './preExamEngine';

export interface StudentDashboardKpis {
  avgWpm: number;
  peakWpm: number;
  avgAccuracy: number;
  totalMinutes: number;
  totalClusters: number;
  recentWpmDelta: number;
  completedLessonsCount: number;
  examAttempts: number;
  examBestNetWpm: number;
  examPassCount: number;
}

export interface CategoryBreakdownItem {
  id: 'khmer' | 'english' | 'exam' | 'arcade';
  labelEn: string;
  labelKm: string;
  sessionsCount: number;
  avgWpm: number;
  bestWpm: number;
  avgAccuracy: number;
}

export interface SkillReadinessSummary {
  level: TypingSkillLevel;
  titleEn: string;
  titleKm: string;
  nextThresholdWpm: number | null;
  progressPct: number;
}

export interface StudentDashboardBreakdown {
  coreCompletedCount: number;
  coreTotalCount: number;
  coreCompletionPct: number;
  avgErrorsPerSession: number;
  last7DaysSessions: number;
  last7DaysMinutes: number;
  categories: CategoryBreakdownItem[];
  skillReadiness: SkillReadinessSummary;
}

export function computeStudentDashboardKpis(
  sessions: SessionResult[],
  lessonProgress: Record<string, LessonProgress>
): StudentDashboardKpis {
  const completedLessonsCount = Object.values(lessonProgress || {}).filter(
    (p) => (p.completions ?? 0) > 0
  ).length;

  if (sessions.length === 0) {
    return {
      avgWpm: 0,
      peakWpm: 0,
      avgAccuracy: 0,
      totalMinutes: 0,
      totalClusters: 0,
      recentWpmDelta: 0,
      completedLessonsCount,
      examAttempts: 0,
      examBestNetWpm: 0,
      examPassCount: 0,
    };
  }

  const avgWpm = Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length);
  const peakWpm = Math.max(...sessions.map((s) => s.wpm));
  const avgAccuracy = Math.round(
    sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length
  );
  const totalSeconds = sessions.reduce((acc, s) => acc + s.elapsedSeconds, 0);
  const totalClusters = sessions.reduce((acc, s) => acc + s.clustersCompleted, 0);

  // Compare newest 5 runs against previous 5 runs (sessions array is newest-first)
  let recentWpmDelta = 0;
  if (sessions.length >= 4) {
    const recentSlice = sessions.slice(0, Math.min(5, Math.floor(sessions.length / 2)));
    const prevSlice = sessions.slice(recentSlice.length, recentSlice.length * 2);
    if (recentSlice.length > 0 && prevSlice.length > 0) {
      const recentAvg =
        recentSlice.reduce((sum, s) => sum + s.wpm, 0) / recentSlice.length;
      const prevAvg = prevSlice.reduce((sum, s) => sum + s.wpm, 0) / prevSlice.length;
      recentWpmDelta = Math.round(recentAvg - prevAvg);
    }
  }

  const examSessions = sessions.filter((s) => s.lessonId.startsWith('exam-'));
  let examBestNetWpm = 0;
  let examPassCount = 0;
  for (const s of examSessions) {
    const net = computeNetWpm(s.wpm, s.errorCount, s.elapsedSeconds);
    if (net > examBestNetWpm) examBestNetWpm = net;
    if (net >= 25 && s.accuracy >= 90) examPassCount++;
  }

  return {
    avgWpm,
    peakWpm,
    avgAccuracy,
    totalMinutes: Math.max(1, Math.round(totalSeconds / 60)),
    totalClusters,
    recentWpmDelta,
    completedLessonsCount,
    examAttempts: examSessions.length,
    examBestNetWpm,
    examPassCount,
  };
}

function summarizeGroup(
  id: CategoryBreakdownItem['id'],
  labelEn: string,
  labelKm: string,
  list: SessionResult[]
): CategoryBreakdownItem {
  if (list.length === 0) {
    return {
      id,
      labelEn,
      labelKm,
      sessionsCount: 0,
      avgWpm: 0,
      bestWpm: 0,
      avgAccuracy: 0,
    };
  }
  const avgWpm = Math.round(list.reduce((sum, s) => sum + s.wpm, 0) / list.length);
  const bestWpm = Math.max(...list.map((s) => s.wpm));
  const avgAccuracy = Math.round(list.reduce((sum, s) => sum + s.accuracy, 0) / list.length);
  return {
    id,
    labelEn,
    labelKm,
    sessionsCount: list.length,
    avgWpm,
    bestWpm,
    avgAccuracy,
  };
}

export function computeSkillReadiness(
  avgWpm: number,
  avgAccuracy: number,
  sessionsCount: number
): SkillReadinessSummary {
  if (sessionsCount === 0) {
    return {
      level: 'starter',
      titleEn: 'Starter',
      titleKm: 'អ្នកចាប់ផ្តើម',
      nextThresholdWpm: 20,
      progressPct: 0,
    };
  }

  const effectiveScore = avgAccuracy >= 90 ? avgWpm : Math.round(avgWpm * 0.85);

  if (effectiveScore >= 65 && avgAccuracy >= 94) {
    return {
      level: 'master',
      titleEn: 'Master Typist',
      titleKm: 'កម្រិតជំនាញជាន់ខ្ពស់',
      nextThresholdWpm: null,
      progressPct: 100,
    };
  }
  if (effectiveScore >= 45 && avgAccuracy >= 92) {
    return {
      level: 'advanced',
      titleEn: 'Advanced',
      titleKm: 'កម្រិតខ្ពស់',
      nextThresholdWpm: 65,
      progressPct: Math.min(99, Math.max(10, Math.round(((effectiveScore - 45) / 20) * 100))),
    };
  }
  if (effectiveScore >= 25) {
    return {
      level: 'intermediate',
      titleEn: 'Intermediate',
      titleKm: 'កម្រិតមធ្យម',
      nextThresholdWpm: 45,
      progressPct: Math.min(99, Math.max(10, Math.round(((effectiveScore - 25) / 20) * 100))),
    };
  }
  return {
    level: 'beginner',
    titleEn: 'Beginner',
    titleKm: 'កម្រិតដំបូង',
    nextThresholdWpm: 25,
    progressPct: Math.min(99, Math.max(5, Math.round((effectiveScore / 25) * 100))),
  };
}

export function computeDashboardBreakdown(
  sessions: SessionResult[],
  lessonProgress: Record<string, LessonProgress>,
  customLessons: Lesson[] = [],
  nowMs: number = Date.now()
): StudentDashboardBreakdown {
  const coreTotalCount = LESSONS.length;
  const coreCompletedCount = LESSONS.filter(
    (l) => (lessonProgress[l.id]?.completions ?? 0) > 0
  ).length;
  const coreCompletionPct =
    coreTotalCount > 0 ? Math.round((coreCompletedCount / coreTotalCount) * 100) : 0;

  const avgErrorsPerSession =
    sessions.length > 0
      ? Math.round((sessions.reduce((sum, s) => sum + s.errorCount, 0) / sessions.length) * 10) / 10
      : 0;

  const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
  const recent7 = sessions.filter((s) => s.timestamp >= sevenDaysAgo);
  const last7DaysSessions = recent7.length;
  const last7DaysSeconds = recent7.reduce((sum, s) => sum + Math.max(1, s.elapsedSeconds), 0);
  const last7DaysMinutes =
    last7DaysSeconds === 0 ? 0 : Math.max(1, Math.round(last7DaysSeconds / 60));

  const examSessions = sessions.filter((s) => s.lessonId.startsWith('exam-'));
  const arcadeSessions = sessions.filter((s) => s.mode === 'arcade');
  const khmerSessions = sessions.filter(
    (s) =>
      !s.lessonId.startsWith('exam-') &&
      s.mode !== 'arcade' &&
      isKhmerTypingSession(s, customLessons)
  );
  const englishSessions = sessions.filter(
    (s) =>
      !s.lessonId.startsWith('exam-') &&
      s.mode !== 'arcade' &&
      !isKhmerTypingSession(s, customLessons)
  );

  const categories: CategoryBreakdownItem[] = [
    summarizeGroup('khmer', 'Khmer Unicode', 'អក្សរខ្មែរយូនីកូដ', khmerSessions),
    summarizeGroup('english', 'English QWERTY', 'ភាសាអង់គ្លេស', englishSessions),
    summarizeGroup('exam', 'Pre-Exam Mock', 'តេសមុនប្រឡង', examSessions),
    summarizeGroup('arcade', 'Arcade Games', 'ហ្គេមវាយអក្សរ', arcadeSessions),
  ];

  const avgWpm =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length)
      : 0;
  const avgAccuracy =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length)
      : 0;

  return {
    coreCompletedCount,
    coreTotalCount,
    coreCompletionPct,
    avgErrorsPerSession,
    last7DaysSessions,
    last7DaysMinutes,
    categories,
    skillReadiness: computeSkillReadiness(avgWpm, avgAccuracy, sessions.length),
  };
}

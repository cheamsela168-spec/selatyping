import { LESSONS } from '../data/lessons';
import {
  CategoryAchievement,
  LeaderboardCategory,
  LeaderboardEntry,
  Lesson,
  LessonProgress,
  SessionResult,
} from '../types/typing';
import { computeStreakSummary } from './streak';

export const LEADERBOARD_STORAGE_KEY = 'sastratype_leaderboard_v1';

const CORE_LESSON_MAP = new Map<string, Lesson>(LESSONS.map((l) => [l.id, l]));

export interface CategoryStats {
  bestWpm: number;
  avgWpm: number;
  bestAccuracy: number;
  runsCount: number;
  highScore: number;
}

export interface AllCategoryStats {
  khmer: CategoryStats;
  english: CategoryStats;
  sprint: CategoryStats;
  arcade: CategoryStats;
  overall: {
    bestAccuracy: number;
    totalRuns: number;
    ratingScore: number;
  };
}

export function classifySessionCategory(
  session: SessionResult,
  customLessons: Lesson[] = []
): 'khmer' | 'english' | 'sprint' | 'arcade' {
  if (session.mode === 'arcade') return 'arcade';
  if (session.lessonId.startsWith('sprint-') || session.lessonId.startsWith('practice-time-')) {
    return 'sprint';
  }
  if (session.lessonId.startsWith('practice-') && session.lessonId.endsWith('-en')) {
    return 'english';
  }

  const core = CORE_LESSON_MAP.get(session.lessonId);
  if (core) {
    return core.keyboardLang === 'en' ? 'english' : 'khmer';
  }

  const custom = customLessons.find((l) => l.id === session.lessonId);
  if (custom) {
    if (custom.keyboardLang === 'en') return 'english';
    return /[\u1780-\u17FF]/.test(custom.text) ? 'khmer' : 'english';
  }

  if (session.lessonId === 'english-1' || session.lessonId === 'english-2') {
    return 'english';
  }
  return 'khmer';
}

function summarizeBucket(runs: SessionResult[]): Omit<CategoryStats, 'highScore'> {
  if (runs.length === 0) {
    return { bestWpm: 0, avgWpm: 0, bestAccuracy: 0, runsCount: 0 };
  }
  let bestWpm = 0;
  let sumWpm = 0;
  let bestAccuracy = 0;
  for (const r of runs) {
    if (r.wpm > bestWpm) bestWpm = r.wpm;
    sumWpm += r.wpm;
    if (r.accuracy > bestAccuracy) bestAccuracy = r.accuracy;
  }
  return {
    bestWpm,
    avgWpm: Math.round(sumWpm / runs.length),
    bestAccuracy,
    runsCount: runs.length,
  };
}

export function computeRatingScore(params: {
  khmerBestWpm: number;
  englishBestWpm: number;
  sprintBestWpm: number;
  arcadeBestScore: number;
  bestAccuracy: number;
  unlockedBadgesCount: number;
}): number {
  return Math.round(
    params.khmerBestWpm * 10 +
      params.englishBestWpm * 6 +
      params.sprintBestWpm * 8 +
      params.arcadeBestScore * 0.4 +
      params.bestAccuracy * 2 +
      params.unlockedBadgesCount * 40
  );
}

export function computeCategoryStats(
  sessions: SessionResult[],
  customLessons: Lesson[] = [],
  arcadeHighScore = 0
): AllCategoryStats {
  const buckets: Record<'khmer' | 'english' | 'sprint' | 'arcade', SessionResult[]> = {
    khmer: [],
    english: [],
    sprint: [],
    arcade: [],
  };

  let overallBestAcc = 0;
  for (const s of sessions) {
    const cat = classifySessionCategory(s, customLessons);
    buckets[cat].push(s);
    if (s.totalKeystrokes >= 10 && s.accuracy > overallBestAcc) {
      overallBestAcc = s.accuracy;
    } else if (overallBestAcc === 0 && s.accuracy > overallBestAcc) {
      overallBestAcc = s.accuracy;
    }
  }

  const khmerSum = summarizeBucket(buckets.khmer);
  const englishSum = summarizeBucket(buckets.english);
  const sprintSum = summarizeBucket(buckets.sprint);
  const arcadeSum = summarizeBucket(buckets.arcade);

  const ratingScore = computeRatingScore({
    khmerBestWpm: khmerSum.bestWpm,
    englishBestWpm: englishSum.bestWpm,
    sprintBestWpm: sprintSum.bestWpm,
    arcadeBestScore: arcadeHighScore,
    bestAccuracy: overallBestAcc,
    unlockedBadgesCount: 0,
  });

  return {
    khmer: { ...khmerSum, highScore: 0 },
    english: { ...englishSum, highScore: 0 },
    sprint: { ...sprintSum, highScore: 0 },
    arcade: { ...arcadeSum, highScore: arcadeHighScore },
    overall: {
      bestAccuracy: overallBestAcc,
      totalRuns: sessions.length,
      ratingScore,
    },
  };
}

export function loadSavedLeaderboardEntries(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is LeaderboardEntry =>
          Boolean(e) &&
          typeof e === 'object' &&
          typeof e.id === 'string' &&
          typeof e.studentName === 'string' &&
          e.studentName.trim().length > 0
      )
      .map((e) => ({
        ...e,
        schoolName: typeof e.schoolName === 'string' ? e.schoolName : '',
        khmerBestWpm: Math.max(0, Math.round(Number(e.khmerBestWpm) || 0)),
        englishBestWpm: Math.max(0, Math.round(Number(e.englishBestWpm) || 0)),
        sprintBestWpm: Math.max(0, Math.round(Number(e.sprintBestWpm) || 0)),
        arcadeBestScore: Math.max(0, Math.round(Number(e.arcadeBestScore) || 0)),
        bestAccuracy: Math.max(0, Math.min(100, Math.round(Number(e.bestAccuracy) || 0))),
        totalSessions: Math.max(0, Math.round(Number(e.totalSessions) || 0)),
        unlockedBadgesCount: Math.max(0, Math.round(Number(e.unlockedBadgesCount) || 0)),
        ratingScore: Math.max(0, Math.round(Number(e.ratingScore) || 0)),
        updatedAt: typeof e.updatedAt === 'number' ? e.updatedAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function saveLeaderboardEntries(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(entries.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLeaderboardMetric(entry: LeaderboardEntry, category: LeaderboardCategory): number {
  switch (category) {
    case 'khmer':
      return entry.khmerBestWpm;
    case 'english':
      return entry.englishBestWpm;
    case 'sprint':
      return entry.sprintBestWpm;
    case 'arcade':
      return entry.arcadeBestScore;
    default:
      return entry.ratingScore;
  }
}

export function sortLeaderboardEntries(
  entries: LeaderboardEntry[],
  category: LeaderboardCategory
): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    const diff = getLeaderboardMetric(b, category) - getLeaderboardMetric(a, category);
    if (diff !== 0) return diff;
    if (b.bestAccuracy !== a.bestAccuracy) return b.bestAccuracy - a.bestAccuracy;
    if (b.ratingScore !== a.ratingScore) return b.ratingScore - a.ratingScore;
    return a.studentName.localeCompare(b.studentName);
  });
}

export function upsertLeaderboardEntry(
  existing: LeaderboardEntry[],
  entry: LeaderboardEntry
): LeaderboardEntry[] {
  const normalizedName = entry.studentName.trim().toLowerCase();
  const idx = existing.findIndex(
    (e) => e.id === entry.id || e.studentName.trim().toLowerCase() === normalizedName
  );
  if (idx >= 0) {
    const prev = existing[idx];
    const merged: LeaderboardEntry = {
      ...prev,
      ...entry,
      id: prev.id,
      khmerBestWpm: Math.max(prev.khmerBestWpm, entry.khmerBestWpm),
      englishBestWpm: Math.max(prev.englishBestWpm, entry.englishBestWpm),
      sprintBestWpm: Math.max(prev.sprintBestWpm, entry.sprintBestWpm),
      arcadeBestScore: Math.max(prev.arcadeBestScore, entry.arcadeBestScore),
      bestAccuracy: Math.max(prev.bestAccuracy, entry.bestAccuracy),
      totalSessions: Math.max(prev.totalSessions, entry.totalSessions),
      unlockedBadgesCount: Math.max(prev.unlockedBadgesCount, entry.unlockedBadgesCount),
      updatedAt: entry.updatedAt,
    };
    merged.ratingScore = computeRatingScore(merged);
    return existing.map((item, i) => (i === idx ? merged : item));
  }
  const fresh: LeaderboardEntry = {
    ...entry,
    ratingScore: computeRatingScore(entry),
  };
  return [fresh, ...existing].slice(0, 100);
}

export function buildRankedLeaderboard(
  savedEntries: LeaderboardEntry[],
  activeEntry: LeaderboardEntry,
  category: LeaderboardCategory
): Array<LeaderboardEntry & { rank: number }> {
  const activeKey = activeEntry.studentName.trim().toLowerCase();
  const merged: Array<LeaderboardEntry & { isCurrentStudent: boolean }> = savedEntries
    .filter((e) => e.studentName.trim().toLowerCase() !== activeKey && e.id !== activeEntry.id)
    .map((e) => ({
      ...e,
      ratingScore: computeRatingScore(e),
      isCurrentStudent: false,
    }));

  const currentWithScore: LeaderboardEntry & { isCurrentStudent: boolean } = {
    ...activeEntry,
    ratingScore: computeRatingScore(activeEntry),
    isCurrentStudent: true,
  };

  if (
    currentWithScore.totalSessions > 0 ||
    currentWithScore.arcadeBestScore > 0 ||
    merged.length === 0
  ) {
    merged.push(currentWithScore);
  }

  return sortLeaderboardEntries(merged, category).map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function evaluateCategoryAchievements(params: {
  sessions: SessionResult[];
  lessonProgress: Record<string, LessonProgress>;
  arcadeHighScore: number;
  dailyGoalMinutes: number;
  dailyGoalSessions: number;
  customLessons?: Lesson[];
}): CategoryAchievement[] {
  const {
    sessions,
    lessonProgress,
    arcadeHighScore,
    dailyGoalMinutes,
    dailyGoalSessions,
    customLessons = [],
  } = params;

  const stats = computeCategoryStats(sessions, customLessons, arcadeHighScore);
  const streak = computeStreakSummary(sessions, {
    targetMinutes: dailyGoalMinutes,
    targetSessions: dailyGoalSessions,
  });

  const completedCoreCount = LESSONS.filter(
    (l) => (lessonProgress[l.id]?.completions || 0) > 0
  ).length;
  const coengDone = ['coeng-1', 'coeng-2'].filter(
    (id) => (lessonProgress[id]?.completions || 0) > 0 && (lessonProgress[id]?.bestAccuracy || 0) >= 90
  ).length;

  const bestAccQualified = sessions.reduce(
    (best, s) => (s.totalKeystrokes >= 20 && s.accuracy > best ? s.accuracy : best),
    0
  );

  const specs: Array<{
    id: string;
    category: CategoryAchievement['category'];
    tier: CategoryAchievement['tier'];
    titleEn: string;
    titleKm: string;
    descriptionEn: string;
    descriptionKm: string;
    currentValue: number;
    targetValue: number;
    unitLabel: string;
  }> = [
    // Khmer Typing
    {
      id: 'ach-khmer-30',
      category: 'khmer',
      tier: 'bronze',
      titleEn: 'Khmer Rising Typist',
      titleKm: 'អ្នកវាយខ្មែរកម្រិតដំបូង',
      descriptionEn: 'Hit 30 WPM in any Khmer Unicode typing session.',
      descriptionKm: 'សម្រេចល្បឿន ៣០ WPM ក្នុងមេរៀនភាសាខ្មែរ។',
      currentValue: stats.khmer.bestWpm,
      targetValue: 30,
      unitLabel: 'WPM',
    },
    {
      id: 'ach-khmer-50',
      category: 'khmer',
      tier: 'silver',
      titleEn: 'Khmer Fluency Pro',
      titleKm: 'ស្ទាត់ជំនាញអក្សរខ្មែរ',
      descriptionEn: 'Reach 50 WPM in Khmer NiDA typing.',
      descriptionKm: 'សម្រេចល្បឿន ៥០ WPM ក្នុងក្តាចុចខ្មែរ NiDA។',
      currentValue: stats.khmer.bestWpm,
      targetValue: 50,
      unitLabel: 'WPM',
    },
    {
      id: 'ach-khmer-75',
      category: 'khmer',
      tier: 'gold',
      titleEn: 'Khmer Grandmaster',
      titleKm: 'កំពូលអ្នកវាយអក្សរខ្មែរ',
      descriptionEn: 'Achieve 75 WPM in Khmer Unicode typing.',
      descriptionKm: 'សម្រេចល្បឿន ៧៥ WPM ក្នុងអក្សរខ្មែរយូនីកូដ។',
      currentValue: stats.khmer.bestWpm,
      targetValue: 75,
      unitLabel: 'WPM',
    },
    // English Typing
    {
      id: 'ach-en-40',
      category: 'english',
      tier: 'blue',
      titleEn: 'QWERTY Explorer',
      titleKm: 'អ្នកស្វែងយល់ QWERTY',
      descriptionEn: 'Reach 40 WPM in English typing practice.',
      descriptionKm: 'សម្រេចល្បឿន ៤០ WPM ក្នុងមេរៀនភាសាអង់គ្លេស។',
      currentValue: stats.english.bestWpm,
      targetValue: 40,
      unitLabel: 'WPM',
    },
    {
      id: 'ach-en-65',
      category: 'english',
      tier: 'gold',
      titleEn: 'Bilingual Speedster',
      titleKm: 'ល្បឿនទ្វេភាសាអង់គ្លេស',
      descriptionEn: 'Achieve 65 WPM in English QWERTY practice.',
      descriptionKm: 'សម្រេចល្បឿន ៦៥ WPM ក្នុងការវាយភាសាអង់គ្លេស។',
      currentValue: stats.english.bestWpm,
      targetValue: 65,
      unitLabel: 'WPM',
    },
    // Speed Sprint
    {
      id: 'ach-sprint-3',
      category: 'sprint',
      tier: 'amber',
      titleEn: 'Sprint Competitor',
      titleKm: 'អ្នកប្រកួតល្បឿនសកម្ម',
      descriptionEn: 'Complete 3 timed Speed Sprint sessions (60s/180s).',
      descriptionKm: 'បញ្ចប់ការប្រកួតល្បឿនកំណត់ម៉ោងចំនួន ៣ វគ្គ។',
      currentValue: stats.sprint.runsCount,
      targetValue: 3,
      unitLabel: 'runs',
    },
    {
      id: 'ach-sprint-45',
      category: 'sprint',
      tier: 'gold',
      titleEn: 'Lightning Sprinter',
      titleKm: 'ផ្លេកបន្ទោរប្រកួតល្បឿន',
      descriptionEn: 'Hit 45 WPM in a timed Speed Sprint run.',
      descriptionKm: 'សម្រេចល្បឿន ៤៥ WPM ក្នុងការប្រកួតកំណត់ម៉ោង។',
      currentValue: stats.sprint.bestWpm,
      targetValue: 45,
      unitLabel: 'WPM',
    },
    // Accuracy
    {
      id: 'ach-acc-95',
      category: 'accuracy',
      tier: 'emerald',
      titleEn: 'Steady Hands',
      titleKm: 'ដៃនឹង និងត្រឹមត្រូវ',
      descriptionEn: 'Finish a 20+ key session with 95%+ accuracy.',
      descriptionKm: 'បញ្ចប់វគ្គ (២០+ គ្រាប់) ដោយភាពត្រឹមត្រូវ ៩៥%+។',
      currentValue: bestAccQualified,
      targetValue: 95,
      unitLabel: '%',
    },
    {
      id: 'ach-acc-99',
      category: 'accuracy',
      tier: 'gold',
      titleEn: 'Zero-Slip Precision',
      titleKm: 'សុក្រឹតភាពកម្រិតកំពូល',
      descriptionEn: 'Reach 99%+ accuracy in a 20+ key session.',
      descriptionKm: 'សម្រេចភាពត្រឹមត្រូវ ៩៩%+ ក្នុងវគ្គ ២០+ គ្រាប់។',
      currentValue: bestAccQualified,
      targetValue: 99,
      unitLabel: '%',
    },
    // Arcade
    {
      id: 'ach-arcade-500',
      category: 'arcade',
      tier: 'rose',
      titleEn: 'Arcade Champion',
      titleKm: 'ជើងឯកហ្គេមអក្សរ',
      descriptionEn: 'Score 500+ points in any typing arcade game.',
      descriptionKm: 'ទទួលបាន ៥០០+ ពិន្ទុក្នុងហ្គេមអក្សរ។',
      currentValue: arcadeHighScore,
      targetValue: 500,
      unitLabel: 'pts',
    },
    // Mastery & Habit
    {
      id: 'ach-coeng-master',
      category: 'mastery',
      tier: 'blue',
      titleEn: 'Coeng Subscript Master',
      titleKm: 'ជំនាញជើងអក្សរ Coeng',
      descriptionEn: 'Finish both Coeng lessons with 90%+ accuracy.',
      descriptionKm: 'បញ្ចប់មេរៀនជើងអក្សរទាំង ២ ដោយត្រឹមត្រូវ ៩០%+។',
      currentValue: coengDone,
      targetValue: 2,
      unitLabel: 'lessons',
    },
    {
      id: 'ach-curriculum-10',
      category: 'mastery',
      tier: 'emerald',
      titleEn: 'Dedicated Scholar',
      titleKm: 'សិស្សឧស្សាហ៍ព្យាយាម',
      descriptionEn: 'Complete 10 core curriculum lessons.',
      descriptionKm: 'បញ្ចប់មេរៀនគោលចំនួន ១០ មេរៀន។',
      currentValue: completedCoreCount,
      targetValue: 10,
      unitLabel: 'lessons',
    },
    {
      id: 'ach-streak-7',
      category: 'mastery',
      tier: 'amber',
      titleEn: '7-Day Habit Builder',
      titleKm: 'ទម្លាប់ល្អ ៧ ថ្ងៃជាប់គ្នា',
      descriptionEn: 'Practice for 7 consecutive calendar days.',
      descriptionKm: 'ហ្វឹកហាត់ជាប់គ្នាចំនួន ៧ ថ្ងៃ។',
      currentValue: streak.longestStreak,
      targetValue: 7,
      unitLabel: 'days',
    },
  ];

  return specs.map((s) => {
    const unlocked = s.currentValue >= s.targetValue;
    const progressPct = unlocked
      ? 100
      : Math.min(99, Math.max(0, Math.round((s.currentValue / s.targetValue) * 100)));
    return {
      ...s,
      unlocked,
      progressPct,
    };
  });
}

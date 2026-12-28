import { LESSONS } from '../data/lessons';
import {
  BadgeDefinition,
  DailyGoalConfig,
  EvaluatedBadge,
  Lesson,
  LessonProgress,
  SessionResult,
  StudentStorage,
} from '../types/typing';
import { computeStreakSummary } from './streak';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'khmer-speed-30',
    tier: 'bronze',
    category: 'speed',
    threshold: 30,
    title: 'Bronze Khmer Sprinter (30 WPM)',
    titleKm: 'មេដាយសំរឹទ្ធ · ៣០ WPM',
    description: 'Reach 30 WPM or higher in any Khmer typing lesson, drill, or arcade run.',
    descriptionKm: 'សម្រេចល្បឿន ៣០ WPM ឡើងទៅក្នុងការវាយអក្សរខ្មែរ។',
    shortLabel: '30 WPM',
  },
  {
    id: 'khmer-speed-50',
    tier: 'silver',
    category: 'speed',
    threshold: 50,
    title: 'Silver Khmer Fluency (50 WPM)',
    titleKm: 'មេដាយប្រាក់ · ៥០ WPM',
    description: 'Reach 50 WPM or higher in Khmer Unicode typing with strong control.',
    descriptionKm: 'សម្រេចល្បឿន ៥០ WPM ឡើងទៅក្នុងការវាយអក្សរខ្មែរយូនីកូដ។',
    shortLabel: '50 WPM',
  },
  {
    id: 'khmer-speed-75',
    tier: 'gold',
    category: 'speed',
    threshold: 75,
    title: 'Gold Khmer Grandmaster (75 WPM)',
    titleKm: 'មេដាយមាស · ៧៥ WPM',
    description: 'Achieve 75 WPM or higher in Khmer Unicode typing — elite mastery.',
    descriptionKm: 'សម្រេចល្បឿន ៧៥ WPM ឡើងទៅក្នុងការវាយអក្សរខ្មែរកម្រិតជំនាញ។',
    shortLabel: '75 WPM',
  },
  {
    id: 'precision-98',
    tier: 'emerald',
    category: 'accuracy',
    threshold: 98,
    title: 'Precision Scholar (98%+)',
    titleKm: 'ភាពត្រឹមត្រូវកម្រិតខ្ពស់ (៩៨%+)',
    description: 'Finish any typing session (20+ keystrokes) with 98% accuracy or above.',
    descriptionKm: 'បញ្ចប់លំហាត់វាយអក្សរ (២០ គ្រាប់ឡើង) ដោយមានភាពត្រឹមត្រូវ ៩៨% ឡើង។',
    shortLabel: '98% ACC',
  },
  {
    id: 'coeng-craftsman',
    tier: 'blue',
    category: 'mastery',
    threshold: 2,
    title: 'Coeng Subscript Craftsman',
    titleKm: 'ស្ទាត់ជំនាញជើងអក្សរ (Coeng)',
    description: 'Complete both Subscript Coeng unit lessons with 90%+ accuracy.',
    descriptionKm: 'បញ្ចប់មេរៀនជើងអក្សរ (Coeng) ទាំង ២ ដោយភាពត្រឹមត្រូវ ៩០% ឡើង។',
    shortLabel: 'COENG',
  },
  {
    id: 'streak-7',
    tier: 'amber',
    category: 'habit',
    threshold: 7,
    title: '7-Day Practice Streak',
    titleKm: 'ស្ទ្រីកហ្វឹកហាត់ ៧ ថ្ងៃជាប់គ្នា',
    description: 'Practice Khmer or English typing for 7 consecutive calendar days.',
    descriptionKm: 'ហ្វឹកហាត់វាយអក្សរជាប់គ្នាចំនួន ៧ ថ្ងៃ។',
    shortLabel: '7 DAYS',
  },
  {
    id: 'arcade-500',
    tier: 'rose',
    category: 'arcade',
    threshold: 500,
    title: 'Arcade Word Champion (500+)',
    titleKm: 'ជើងឯកហ្គេមអក្សរ (៥០០+ ពិន្ទុ)',
    description: 'Score 500 points or more in Balloon Pop or Falling Words Arcade.',
    descriptionKm: 'ទទួលបាន ៥០០ ពិន្ទុឡើងទៅក្នុងហ្គេមបំបែកប៉េងប៉ោង ឬពាក្យធ្លាក់។',
    shortLabel: '500 PTS',
  },
];

const CORE_LESSON_MAP = new Map<string, Lesson>(LESSONS.map((l) => [l.id, l]));

/**
 * Determines whether a session counts toward Khmer typing speed milestones (30 / 50 / 75 WPM).
 * English-only lessons (`english-1`, `english-2`) and pure-ASCII custom lessons are excluded.
 */
export function isKhmerTypingSession(
  session: SessionResult,
  customLessons: Lesson[] = []
): boolean {
  const core = CORE_LESSON_MAP.get(session.lessonId);
  if (core) {
    return core.keyboardLang !== 'en';
  }
  const custom = customLessons.find((l) => l.id === session.lessonId);
  if (custom) {
    if (custom.keyboardLang === 'en') return false;
    return /[\u1780-\u17FF]/.test(custom.text);
  }
  if (session.lessonId === 'english-1' || session.lessonId === 'english-2') {
    return false;
  }
  // Arcade runs, Khmer drills, bilingual lessons, and Khmer-titled custom passages count
  return (
    session.mode === 'arcade' ||
    /[\u1780-\u17FF]/.test(session.lessonTitleKm) ||
    session.lessonId.includes('khmer') ||
    session.lessonId === 'weak-keys-drill'
  );
}

export function getPeakKhmerWpm(
  sessions: SessionResult[],
  customLessons: Lesson[] = []
): number {
  let peak = 0;
  for (const s of sessions) {
    if (isKhmerTypingSession(s, customLessons) && s.wpm > peak) {
      peak = s.wpm;
    }
  }
  return peak;
}

export function evaluateBadges(params: {
  sessions: SessionResult[];
  lessonProgress: Record<string, LessonProgress>;
  arcadeHighScore: number;
  dailyGoal: DailyGoalConfig;
  unlockedBadges?: Record<string, number>;
  customLessons?: Lesson[];
}): {
  badges: EvaluatedBadge[];
  peakKhmerWpm: number;
  nextSpeedTarget: number | null;
} {
  const {
    sessions,
    lessonProgress,
    arcadeHighScore,
    dailyGoal,
    unlockedBadges = {},
    customLessons = [],
  } = params;

  const peakKhmerWpm = getPeakKhmerWpm(sessions, customLessons);

  const bestQualifyingAccuracy = sessions.reduce((best, s) => {
    if (s.totalKeystrokes >= 20 && s.accuracy > best) return s.accuracy;
    return best;
  }, 0);

  const coengCompletedCount = ['coeng-1', 'coeng-2'].filter((id) => {
    const prog = lessonProgress[id];
    return prog && prog.completions > 0 && prog.bestAccuracy >= 90;
  }).length;

  const streak = computeStreakSummary(sessions, dailyGoal);
  const bestStreak = streak.longestStreak;

  const badges: EvaluatedBadge[] = BADGE_DEFINITIONS.map((def) => {
    let currentValue = 0;
    const targetValue = def.threshold ?? 1;
    let conditionMet = false;

    switch (def.id) {
      case 'khmer-speed-30':
      case 'khmer-speed-50':
      case 'khmer-speed-75': {
        currentValue = peakKhmerWpm;
        conditionMet = peakKhmerWpm >= targetValue;
        break;
      }
      case 'precision-98': {
        currentValue = bestQualifyingAccuracy;
        conditionMet = bestQualifyingAccuracy >= 98;
        break;
      }
      case 'coeng-craftsman': {
        currentValue = coengCompletedCount;
        conditionMet = coengCompletedCount >= 2;
        break;
      }
      case 'streak-7': {
        currentValue = bestStreak;
        conditionMet = bestStreak >= 7;
        break;
      }
      case 'arcade-500': {
        currentValue = arcadeHighScore;
        conditionMet = arcadeHighScore >= 500;
        break;
      }
    }

    const persistedAt = unlockedBadges[def.id] ?? null;
    const unlocked = conditionMet || persistedAt !== null;
    const progressPct = unlocked
      ? 100
      : Math.min(99, Math.max(0, Math.round((currentValue / targetValue) * 100)));

    return {
      ...def,
      unlocked,
      unlockedAt: persistedAt,
      currentValue,
      targetValue,
      progressPct,
    };
  });

  const nextSpeedTarget =
    peakKhmerWpm < 30 ? 30 : peakKhmerWpm < 50 ? 50 : peakKhmerWpm < 75 ? 75 : null;

  return { badges, peakKhmerWpm, nextSpeedTarget };
}

/**
 * Reconciles `unlockedBadges` map from current student progress, preserving original
 * unlock timestamps and stamping any newly earned medals.
 */
export function reconcileUnlockedBadges(
  storage: Pick<
    StudentStorage,
    'sessions' | 'lessonProgress' | 'arcadeHighScore' | 'unlockedBadges' | 'customLessons' | 'preferences'
  >,
  timestamp = Date.now()
): Record<string, number> {
  const { badges } = evaluateBadges({
    sessions: storage.sessions,
    lessonProgress: storage.lessonProgress,
    arcadeHighScore: storage.arcadeHighScore,
    dailyGoal: storage.preferences.dailyGoal,
    unlockedBadges: storage.unlockedBadges,
    customLessons: storage.customLessons,
  });

  const nextMap: Record<string, number> = { ...(storage.unlockedBadges || {}) };
  for (const badge of badges) {
    if (badge.unlocked && !nextMap[badge.id]) {
      nextMap[badge.id] = timestamp;
    }
  }
  return nextMap;
}

export function getNewlyUnlockedBadgeIds(
  prevMap: Record<string, number> | undefined,
  nextMap: Record<string, number>
): BadgeDefinition[] {
  const prev = prevMap || {};
  return BADGE_DEFINITIONS.filter((b) => !prev[b.id] && Boolean(nextMap[b.id]));
}

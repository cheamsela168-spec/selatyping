import { AdminUserRecord, LearnerGender, TypingSkillLevel, UiLanguage } from '../types/typing';

export type AdminUserFilter = 'all' | 'active24h' | 'active7d' | 'admins';
export type AdminUserSort = 'lastActive' | 'bestWpm' | 'sessions' | 'newest';
export type AdminLevelFilter = 'all' | TypingSkillLevel;

export interface TypingSkillLevelInfo {
  level: TypingSkillLevel;
  labelKm: string;
  labelEn: string;
  wpmRangeLabel: string;
  nextTargetWpm: number | null;
  progressToNextPct: number;
  barColorClass: string;
  textColorClass: string;
}

export interface DailyUserBucket {
  dateKey: string;
  label: string;
  activeCount: number;
  newUsersCount: number;
}

export interface AdminUserSummary {
  totalUsers: number;
  activeTodayCount: number;
  active7DaysCount: number;
  active30DaysCount: number;
  newTodayCount: number;
  adminCount: number;
  totalSessionsSum: number;
  avgBestWpm: number;
  avgAccuracyOverall: number;
  topWpm: number;
  maleCount: number;
  femaleCount: number;
  directCount: number;
  googleCount: number;
  levelCounts: Record<TypingSkillLevel, number>;
  dailyBuckets: DailyUserBucket[];
}

export const TYPING_SKILL_ORDER: TypingSkillLevel[] = [
  'starter',
  'beginner',
  'intermediate',
  'advanced',
  'master',
];

const KHMER_DIGITS = '០១២៣៤៥៦៧៨៩';

export function normalizePhoneNumber(raw: string): string {
  const ascii = String(raw || '').replace(/[\u17E0-\u17E9]/g, (ch) =>
    String(KHMER_DIGITS.indexOf(ch))
  );
  return ascii
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 25);
}

export function validatePhoneNumber(raw: string): { valid: boolean; normalized: string } {
  const normalized = normalizePhoneNumber(raw);
  if (normalized.length < 7 || normalized.length > 25) {
    return { valid: false, normalized };
  }
  if (!/^[0-9+\-\s()]+$/.test(normalized)) {
    return { valid: false, normalized };
  }
  const digits = normalized.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    return { valid: false, normalized };
  }
  return { valid: true, normalized };
}

export function formatGenderLabel(
  gender: LearnerGender | undefined,
  uiLang: UiLanguage
): string {
  if (gender === 'male') return uiLang === 'km' ? 'ប្រុស' : 'Male';
  if (gender === 'female') return uiLang === 'km' ? 'ស្រី' : 'Female';
  return '—';
}

export function getTypingSkillLevelInfo(
  bestWpm: number,
  totalSessions: number = 0
): TypingSkillLevelInfo {
  const wpm = Math.max(0, Number(bestWpm) || 0);
  const sessions = Math.max(0, Number(totalSessions) || 0);

  if (sessions === 0 || wpm < 15) {
    return {
      level: 'starter',
      labelKm: 'កំរិតចាប់ផ្តើម',
      labelEn: 'Starter',
      wpmRangeLabel: '0–14 WPM',
      nextTargetWpm: 15,
      progressToNextPct: Math.min(100, Math.round((wpm / 15) * 100)),
      barColorClass: 'bg-slate-400 dark:bg-slate-500',
      textColorClass: 'text-slate-600 dark:text-slate-400',
    };
  }
  if (wpm < 30) {
    return {
      level: 'beginner',
      labelKm: 'កំរិតមូលដ្ឋាន',
      labelEn: 'Beginner',
      wpmRangeLabel: '15–29 WPM',
      nextTargetWpm: 30,
      progressToNextPct: Math.min(100, Math.round(((wpm - 15) / 15) * 100)),
      barColorClass: 'bg-sky-500 dark:bg-sky-400',
      textColorClass: 'text-sky-700 dark:text-sky-400',
    };
  }
  if (wpm < 50) {
    return {
      level: 'intermediate',
      labelKm: 'កំរិតមធ្យម',
      labelEn: 'Intermediate',
      wpmRangeLabel: '30–49 WPM',
      nextTargetWpm: 50,
      progressToNextPct: Math.min(100, Math.round(((wpm - 30) / 20) * 100)),
      barColorClass: 'bg-blue-600 dark:bg-blue-400',
      textColorClass: 'text-blue-700 dark:text-blue-400',
    };
  }
  if (wpm < 75) {
    return {
      level: 'advanced',
      labelKm: 'កំរិតខ្ពស់',
      labelEn: 'Advanced',
      wpmRangeLabel: '50–74 WPM',
      nextTargetWpm: 75,
      progressToNextPct: Math.min(100, Math.round(((wpm - 50) / 25) * 100)),
      barColorClass: 'bg-emerald-500 dark:bg-emerald-400',
      textColorClass: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  return {
    level: 'master',
    labelKm: 'កំរិតជំនាញ',
    labelEn: 'Master',
    wpmRangeLabel: '75+ WPM',
    nextTargetWpm: null,
    progressToNextPct: 100,
    barColorClass: 'bg-amber-500 dark:bg-amber-400',
    textColorClass: 'text-amber-700 dark:text-amber-400',
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

function toLocalDateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeAdminUserSummary(
  users: AdminUserRecord[],
  serverTotalCount?: number | null,
  nowMs: number = Date.now()
): AdminUserSummary {
  const totalUsers =
    typeof serverTotalCount === 'number' && serverTotalCount >= users.length
      ? serverTotalCount
      : users.length;

  const cutoff24h = nowMs - DAY_MS;
  const cutoff7d = nowMs - 7 * DAY_MS;
  const cutoff30d = nowMs - 30 * DAY_MS;
  const todayKey = toLocalDateKey(nowMs);

  let activeTodayCount = 0;
  let active7DaysCount = 0;
  let active30DaysCount = 0;
  let newTodayCount = 0;
  let adminCount = 0;
  let totalSessionsSum = 0;
  let wpmSum = 0;
  let wpmUsers = 0;
  let accSum = 0;
  let accUsers = 0;
  let topWpm = 0;
  let maleCount = 0;
  let femaleCount = 0;
  let directCount = 0;
  let googleCount = 0;

  const levelCounts: Record<TypingSkillLevel, number> = {
    starter: 0,
    beginner: 0,
    intermediate: 0,
    advanced: 0,
    master: 0,
  };

  const activeByDay = new Map<string, number>();
  const newByDay = new Map<string, number>();

  for (const user of users) {
    if (user.lastActiveAtMs >= cutoff24h) activeTodayCount++;
    if (user.lastActiveAtMs >= cutoff7d) active7DaysCount++;
    if (user.lastActiveAtMs >= cutoff30d) active30DaysCount++;
    if (user.createdAtMs > 0 && toLocalDateKey(user.createdAtMs) === todayKey) newTodayCount++;
    if (user.isAdmin) adminCount++;
    if (user.gender === 'male') maleCount++;
    else if (user.gender === 'female') femaleCount++;
    if (user.registrationSource === 'direct') directCount++;
    else googleCount++;

    totalSessionsSum += Math.max(0, user.totalSessions || 0);
    if (user.bestWpm > 0) {
      wpmSum += user.bestWpm;
      wpmUsers++;
    }
    if (user.avgAccuracy > 0) {
      accSum += user.avgAccuracy;
      accUsers++;
    }
    if (user.bestWpm > topWpm) topWpm = user.bestWpm;

    const skill = getTypingSkillLevelInfo(user.bestWpm, user.totalSessions);
    levelCounts[skill.level]++;

    if (user.lastActiveAtMs > 0) {
      const aKey = toLocalDateKey(user.lastActiveAtMs);
      activeByDay.set(aKey, (activeByDay.get(aKey) || 0) + 1);
    }
    if (user.createdAtMs > 0) {
      const cKey = toLocalDateKey(user.createdAtMs);
      newByDay.set(cKey, (newByDay.get(cKey) || 0) + 1);
    }
  }

  const dailyBuckets: DailyUserBucket[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dayMs = nowMs - offset * DAY_MS;
    const d = new Date(dayMs);
    const dateKey = toLocalDateKey(dayMs);
    const label = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
    dailyBuckets.push({
      dateKey,
      label,
      activeCount: activeByDay.get(dateKey) || 0,
      newUsersCount: newByDay.get(dateKey) || 0,
    });
  }

  return {
    totalUsers,
    activeTodayCount,
    active7DaysCount,
    active30DaysCount,
    newTodayCount,
    adminCount,
    totalSessionsSum,
    avgBestWpm: wpmUsers > 0 ? Math.round(wpmSum / wpmUsers) : 0,
    avgAccuracyOverall: accUsers > 0 ? Math.round(accSum / accUsers) : 0,
    topWpm,
    maleCount,
    femaleCount,
    directCount,
    googleCount,
    levelCounts,
    dailyBuckets,
  };
}

export function filterAdminUsers(
  users: AdminUserRecord[],
  searchQuery: string,
  filter: AdminUserFilter,
  sort: AdminUserSort = 'lastActive',
  nowMs: number = Date.now(),
  levelFilter: AdminLevelFilter = 'all'
): AdminUserRecord[] {
  const q = searchQuery.trim().toLowerCase();
  const cutoff24h = nowMs - DAY_MS;
  const cutoff7d = nowMs - 7 * DAY_MS;

  const filtered = users.filter((u) => {
    if (filter === 'active24h' && u.lastActiveAtMs < cutoff24h) return false;
    if (filter === 'active7d' && u.lastActiveAtMs < cutoff7d) return false;
    if (filter === 'admins' && !u.isAdmin) return false;

    if (levelFilter !== 'all') {
      const skill = getTypingSkillLevelInfo(u.bestWpm, u.totalSessions);
      if (skill.level !== levelFilter) return false;
    }

    if (!q) return true;
    return (
      u.displayName.toLowerCase().includes(q) ||
      (u.phoneNumber || '').toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.schoolName.toLowerCase().includes(q) ||
      u.uid.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'bestWpm':
        return b.bestWpm - a.bestWpm || b.totalSessions - a.totalSessions;
      case 'sessions':
        return b.totalSessions - a.totalSessions || b.lastActiveAtMs - a.lastActiveAtMs;
      case 'newest':
        return b.createdAtMs - a.createdAtMs;
      case 'lastActive':
      default:
        return b.lastActiveAtMs - a.lastActiveAtMs;
    }
  });
}

export interface RankableStudentMetrics {
  bestWpm: number;
  avgAccuracy: number;
  completedLessons: number;
  totalSessions: number;
  arcadeHighScore: number;
  displayName: string;
}

export function compareStudentPerformance(
  a: RankableStudentMetrics,
  b: RankableStudentMetrics
): number {
  return (
    (b.bestWpm || 0) - (a.bestWpm || 0) ||
    (b.avgAccuracy || 0) - (a.avgAccuracy || 0) ||
    (b.completedLessons || 0) - (a.completedLessons || 0) ||
    (b.totalSessions || 0) - (a.totalSessions || 0) ||
    (b.arcadeHighScore || 0) - (a.arcadeHighScore || 0) ||
    String(a.displayName || '').localeCompare(String(b.displayName || ''))
  );
}

export function hasRankedActivity(student: RankableStudentMetrics): boolean {
  return (
    (student.bestWpm || 0) > 0 ||
    (student.totalSessions || 0) > 0 ||
    (student.arcadeHighScore || 0) > 0
  );
}

function hasSameRankScore(
  a: RankableStudentMetrics,
  b: RankableStudentMetrics
): boolean {
  return (
    (a.bestWpm || 0) === (b.bestWpm || 0) &&
    (a.avgAccuracy || 0) === (b.avgAccuracy || 0) &&
    (a.completedLessons || 0) === (b.completedLessons || 0) &&
    (a.totalSessions || 0) === (b.totalSessions || 0) &&
    (a.arcadeHighScore || 0) === (b.arcadeHighScore || 0)
  );
}

/**
 * Computes standard competition rankings (1, 2, 2, 4) across students by
 * bestWpm, avgAccuracy, completedLessons, totalSessions, and arcadeHighScore.
 * Students with zero activity across all metrics are omitted (unranked).
 */
export function computeStudentRankMap<T extends RankableStudentMetrics>(
  students: T[],
  getId: (item: T) => string
): Map<string, number> {
  const rankMap = new Map<string, number>();
  const active = [...students].filter(hasRankedActivity).sort(compareStudentPerformance);

  let currentRank = 0;
  for (let i = 0; i < active.length; i++) {
    const entry = active[i];
    if (i === 0 || !hasSameRankScore(active[i - 1], entry)) {
      currentRank = i + 1;
    }
    rankMap.set(getId(entry), currentRank);
  }
  return rankMap;
}

export function rankStudentsList<T extends RankableStudentMetrics>(
  students: T[],
  getId: (item: T) => string
): Array<T & { rank: number | null }> {
  const sorted = [...students].sort(compareStudentPerformance);
  const rankMap = computeStudentRankMap(students, getId);
  return sorted.map((item) => ({
    ...item,
    rank: rankMap.get(getId(item)) ?? null,
  }));
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function buildAdminUsersCsv(
  users: AdminUserRecord[],
  rankMap?: Map<string, number>
): string {
  const resolvedRanks = rankMap ?? computeStudentRankMap(users, (u) => u.uid);
  const headers = [
    'Rank',
    'UID',
    'DisplayName',
    'Gender',
    'PhoneNumber',
    'Email',
    'School',
    'Role',
    'TypingLevel',
    'BestWPM',
    'AvgAccuracyPct',
    'CompletedLessons',
    'TotalSessions',
    'ArcadeHighScore',
    'Language',
    'CreatedAtISO',
    'LastActiveAtISO',
  ];
  const rows = users.map((u) => {
    const skill = getTypingSkillLevelInfo(u.bestWpm, u.totalSessions);
    const rank = resolvedRanks.get(u.uid);
    return [
      rank ?? '',
      u.uid,
      u.displayName,
      formatGenderLabel(u.gender, 'en'),
      u.phoneNumber || '',
      u.email,
      u.schoolName,
      u.isAdmin ? 'Admin' : 'Student',
      skill.labelEn,
      u.bestWpm,
      u.avgAccuracy,
      u.completedLessons,
      u.totalSessions,
      u.arcadeHighScore,
      u.uiLanguage,
      u.createdAtMs > 0 ? new Date(u.createdAtMs).toISOString() : '',
      u.lastActiveAtMs > 0 ? new Date(u.lastActiveAtMs).toISOString() : '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
}

export function formatRelativeActivity(
  ms: number,
  uiLang: UiLanguage,
  nowMs: number = Date.now()
): string {
  if (!ms || ms <= 0) return uiLang === 'km' ? 'មិនទាន់មាន' : 'Never';
  const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
  if (diffSec < 60) return uiLang === 'km' ? 'ទើបតែសកម្ម' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return uiLang === 'km' ? `${diffMin} នាទីមុន` : `${diffMin}m ago`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return uiLang === 'km' ? `${diffHours} ម៉ោងមុន` : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return uiLang === 'km' ? `${diffDays} ថ្ងៃមុន` : `${diffDays}d ago`;
  }
  return new Date(ms).toLocaleDateString(uiLang === 'km' ? 'km-KH' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

import { DailyGoalConfig, SessionResult } from '../types/typing';

export interface DailyActivityDay {
  dateKey: string; // YYYY-MM-DD
  labelShort: string;
  labelFull: string;
  sessionsCount: number;
  minutesCount: number;
  goalMet: boolean;
  isToday: boolean;
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  practicedToday: boolean;
  todaySessions: number;
  todayMinutes: number;
  todaySeconds: number;
  minutesProgressPct: number;
  sessionsProgressPct: number;
  goalMetToday: boolean;
  last14Days: DailyActivityDay[];
}

export function getLocalDateKey(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return getLocalDateKey(dt.getTime());
}

export function computeStreakSummary(
  sessions: SessionResult[],
  dailyGoal: DailyGoalConfig,
  nowMs: number = Date.now()
): StreakSummary {
  const todayKey = getLocalDateKey(nowMs);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);

  const byDay = new Map<string, { sessions: number; seconds: number }>();
  for (const s of sessions) {
    const key = getLocalDateKey(s.timestamp);
    const prev = byDay.get(key) || { sessions: 0, seconds: 0 };
    byDay.set(key, {
      sessions: prev.sessions + 1,
      seconds: prev.seconds + Math.max(1, s.elapsedSeconds),
    });
  }

  const todayEntry = byDay.get(todayKey) || { sessions: 0, seconds: 0 };
  const todaySessions = todayEntry.sessions;
  const todaySeconds = todayEntry.seconds;
  const todayMinutes =
    todaySeconds === 0 ? 0 : Math.max(1, Math.round(todaySeconds / 60));

  const targetSeconds = Math.max(60, dailyGoal.targetMinutes * 60);
  const minutesProgressPct = Math.min(
    100,
    Math.round((todaySeconds / targetSeconds) * 100)
  );
  const sessionsProgressPct = Math.min(
    100,
    Math.round((todaySessions / Math.max(1, dailyGoal.targetSessions)) * 100)
  );

  const goalMetToday =
    todaySeconds >= targetSeconds || todaySessions >= dailyGoal.targetSessions;

  const practicedToday = todaySessions > 0;

  // Current streak: consecutive days ending today (or yesterday if not practiced today yet)
  let currentStreak = 0;
  let cursorKey = practicedToday ? todayKey : byDay.has(yesterdayKey) ? yesterdayKey : '';
  while (cursorKey && byDay.has(cursorKey)) {
    currentStreak++;
    cursorKey = addDaysToDateKey(cursorKey, -1);
  }

  // Longest historical streak across all recorded days
  const sortedKeys = Array.from(byDay.keys()).sort();
  let longestStreak = 0;
  let run = 0;
  let prevKey = '';
  for (const k of sortedKeys) {
    if (prevKey && addDaysToDateKey(prevKey, 1) === k) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevKey = k;
  }

  // Build 14-day rolling calendar strip (oldest -> today)
  const last14Days: DailyActivityDay[] = [];
  for (let offset = -13; offset <= 0; offset++) {
    const key = addDaysToDateKey(todayKey, offset);
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const entry = byDay.get(key) || { sessions: 0, seconds: 0 };
    const mins = entry.seconds === 0 ? 0 : Math.max(1, Math.round(entry.seconds / 60));
    const met =
      entry.seconds >= targetSeconds || entry.sessions >= dailyGoal.targetSessions;

    last14Days.push({
      dateKey: key,
      labelShort: String(d),
      labelFull: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sessionsCount: entry.sessions,
      minutesCount: mins,
      goalMet: met,
      isToday: key === todayKey,
    });
  }

  return {
    currentStreak,
    longestStreak,
    practicedToday,
    todaySessions,
    todayMinutes,
    todaySeconds,
    minutesProgressPct,
    sessionsProgressPct,
    goalMetToday,
    last14Days,
  };
}

export interface CalendarDayCell {
  dateKey: string; // YYYY-MM-DD
  dayOfMonth: number;
  dayOfWeek: number; // 0 = Sun ... 6 = Sat
  labelFull: string;
  sessionsCount: number;
  secondsCount: number;
  minutesCount: number;
  avgWpm: number;
  goalMet: boolean;
  isToday: boolean;
  isFuture: boolean;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface CalendarMonthLabel {
  weekIndex: number;
  labelEn: string;
  labelKm: string;
}

export interface StreakCalendarData {
  weeks: CalendarDayCell[][];
  monthLabels: CalendarMonthLabel[];
  totalActiveDays: number;
  totalSessions: number;
  totalMinutes: number;
  goalMetDays: number;
  currentStreak: number;
  longestStreak: number;
  todayKey: string;
}

const MONTH_SHORT_KM = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
];

function computeDayIntensity(
  sessionsCount: number,
  secondsCount: number,
  goalMet: boolean
): 0 | 1 | 2 | 3 | 4 {
  if (sessionsCount === 0) return 0;
  if (!goalMet) return secondsCount >= 180 || sessionsCount >= 2 ? 2 : 1;
  return secondsCount >= 900 || sessionsCount >= 4 ? 4 : 3;
}

export function computeStreakCalendar(
  sessions: SessionResult[],
  dailyGoal: DailyGoalConfig,
  weekCount: number = 14,
  nowMs: number = Date.now()
): StreakCalendarData {
  const safeWeeks = Math.max(4, Math.min(26, Math.round(weekCount)));
  const todayKey = getLocalDateKey(nowMs);
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const todayDate = new Date(ty, tm - 1, td);
  const todayDow = todayDate.getDay(); // 0=Sun..6=Sat

  // Align grid end to the Saturday of the current week, start Sunday (safeWeeks - 1) weeks earlier
  const endOffset = 6 - todayDow;
  const startOffset = endOffset - safeWeeks * 7 + 1;

  const targetSeconds = Math.max(60, dailyGoal.targetMinutes * 60);
  const byDay = new Map<string, { sessions: number; seconds: number; wpmSum: number }>();
  for (const s of sessions) {
    const key = getLocalDateKey(s.timestamp);
    const prev = byDay.get(key) || { sessions: 0, seconds: 0, wpmSum: 0 };
    byDay.set(key, {
      sessions: prev.sessions + 1,
      seconds: prev.seconds + Math.max(1, s.elapsedSeconds),
      wpmSum: prev.wpmSum + s.wpm,
    });
  }

  const weeks: CalendarDayCell[][] = [];
  const monthLabels: CalendarMonthLabel[] = [];
  let prevMonth = -1;
  let totalActiveDays = 0;
  let totalSessions = 0;
  let totalSeconds = 0;
  let goalMetDays = 0;

  for (let w = 0; w < safeWeeks; w++) {
    const week: CalendarDayCell[] = [];
    for (let d = 0; d < 7; d++) {
      const offset = startOffset + w * 7 + d;
      const key = addDaysToDateKey(todayKey, offset);
      const [y, m, dayNum] = key.split('-').map(Number);
      const dt = new Date(y, m - 1, dayNum);
      const isFuture = offset > 0;
      const entry = isFuture ? undefined : byDay.get(key);
      const sessionsCount = entry?.sessions || 0;
      const secondsCount = entry?.seconds || 0;
      const minutesCount =
        secondsCount === 0 ? 0 : Math.max(1, Math.round(secondsCount / 60));
      const avgWpm =
        sessionsCount > 0 ? Math.round((entry?.wpmSum || 0) / sessionsCount) : 0;
      const goalMet =
        !isFuture &&
        (secondsCount >= targetSeconds || sessionsCount >= dailyGoal.targetSessions);
      const intensity = isFuture
        ? 0
        : computeDayIntensity(sessionsCount, secondsCount, goalMet);

      if (d === 0 && m !== prevMonth) {
        monthLabels.push({
          weekIndex: w,
          labelEn: dt.toLocaleDateString('en-US', { month: 'short' }),
          labelKm: MONTH_SHORT_KM[m - 1] || '',
        });
        prevMonth = m;
      }

      if (!isFuture && sessionsCount > 0) {
        totalActiveDays++;
        totalSessions += sessionsCount;
        totalSeconds += secondsCount;
        if (goalMet) goalMetDays++;
      }

      week.push({
        dateKey: key,
        dayOfMonth: dayNum,
        dayOfWeek: d,
        labelFull: dt.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        sessionsCount,
        secondsCount,
        minutesCount,
        avgWpm,
        goalMet,
        isToday: key === todayKey,
        isFuture,
        intensity,
      });
    }
    weeks.push(week);
  }

  const streakSummary = computeStreakSummary(sessions, dailyGoal, nowMs);

  return {
    weeks,
    monthLabels,
    totalActiveDays,
    totalSessions,
    totalMinutes: totalSeconds === 0 ? 0 : Math.max(1, Math.round(totalSeconds / 60)),
    goalMetDays,
    currentStreak: streakSummary.currentStreak,
    longestStreak: streakSummary.longestStreak,
    todayKey,
  };
}

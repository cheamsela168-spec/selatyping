import { CharStat, Lesson, LessonProgress, SessionResult, StudentStorage } from '../types/typing';
import { reconcileUnlockedBadges } from './badges';

const STORAGE_KEY = 'sastratype_khmer_v1';

const DEFAULT_STORAGE: StudentStorage = {
  sessions: [],
  charStats: {},
  lessonProgress: {},
  customLessons: [],
  arcadeHighScore: 0,
  unlockedBadges: {},
  preferences: {
    uiLanguage: 'km',
    theme: 'light',
    inputMode: 'automap',
    showKeyboard: true,
    keyboardSize: 'md',
    showHands: true,
    soundEnabled: true,
    soundProfile: 'mechanical',
    soundVolume: 0.8,
    errorSoundEnabled: true,
    khmerFont: 'battambang',
    studentName: '',
    schoolName: '',
    gender: '',
    phoneNumber: '',
    dailyGoal: {
      targetMinutes: 10,
      targetSessions: 2,
    },
  },
};

function normalizeSoundProfile(raw?: string): StudentStorage['preferences']['soundProfile'] {
  if (raw === 'typewriter' || raw === 'clicky') return 'typewriter';
  if (raw === 'wooden') return 'wooden';
  if (raw === 'digital') return 'digital';
  if (raw === 'soft') return 'soft';
  return 'mechanical';
}

function normalizeSoundVolume(raw?: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return 0.8;
  return Math.max(0.1, Math.min(1, num));
}

function normalizeKeyboardSize(raw?: string): StudentStorage['preferences']['keyboardSize'] {
  if (raw === 'sm' || raw === 'lg') return raw;
  return 'md';
}

function normalizeTheme(raw?: unknown): StudentStorage['preferences']['theme'] {
  return raw === 'dark' ? 'dark' : 'light';
}

function normalizeGender(raw?: unknown): StudentStorage['preferences']['gender'] {
  if (raw === 'male' || raw === 'female') return raw;
  return '';
}

function normalizePhonePref(raw?: unknown): string {
  return typeof raw === 'string' ? raw.trim().slice(0, 25) : '';
}

export function loadStudentStorage(): StudentStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORAGE;
    const parsed = JSON.parse(raw) as Partial<StudentStorage> & {
      preferences?: Partial<StudentStorage['preferences']> & { serifFont?: boolean };
    };
    const legacySerif = parsed.preferences?.serifFont;
    const base: StudentStorage = {
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      charStats: parsed.charStats && typeof parsed.charStats === 'object' ? parsed.charStats : {},
      lessonProgress:
        parsed.lessonProgress && typeof parsed.lessonProgress === 'object' ? parsed.lessonProgress : {},
      customLessons: Array.isArray(parsed.customLessons) ? parsed.customLessons : [],
      arcadeHighScore: typeof parsed.arcadeHighScore === 'number' ? parsed.arcadeHighScore : 0,
      unlockedBadges:
        parsed.unlockedBadges && typeof parsed.unlockedBadges === 'object' ? parsed.unlockedBadges : {},
      preferences: {
        ...DEFAULT_STORAGE.preferences,
        ...(parsed.preferences || {}),
        uiLanguage: parsed.preferences?.uiLanguage === 'en' ? 'en' : 'km',
        theme: normalizeTheme(parsed.preferences?.theme),
        keyboardSize: normalizeKeyboardSize(parsed.preferences?.keyboardSize),
        soundProfile: normalizeSoundProfile(parsed.preferences?.soundProfile),
        soundVolume: normalizeSoundVolume(parsed.preferences?.soundVolume),
        errorSoundEnabled: parsed.preferences?.errorSoundEnabled !== false,
        khmerFont:
          parsed.preferences?.khmerFont || (legacySerif ? 'serif' : 'battambang'),
        gender: normalizeGender(parsed.preferences?.gender),
        phoneNumber: normalizePhonePref(parsed.preferences?.phoneNumber),
        dailyGoal: {
          targetMinutes: parsed.preferences?.dailyGoal?.targetMinutes || 10,
          targetSessions: parsed.preferences?.dailyGoal?.targetSessions || 2,
        },
      },
    };
    base.unlockedBadges = reconcileUnlockedBadges(base);
    return base;
  } catch {
    return DEFAULT_STORAGE;
  }
}

export function saveStudentStorage(data: StudentStorage): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function saveArcadeHighScoreInStorage(
  current: StudentStorage,
  score: number
): StudentStorage {
  const highScore = Math.max(current.arcadeHighScore, score);
  const draft: StudentStorage = {
    ...current,
    arcadeHighScore: highScore,
  };
  const next: StudentStorage = {
    ...draft,
    unlockedBadges: reconcileUnlockedBadges(draft),
  };
  saveStudentStorage(next);
  return next;
}

export function saveCustomLessonInStorage(
  current: StudentStorage,
  lesson: Lesson
): StudentStorage {
  const existsIdx = current.customLessons.findIndex((l) => l.id === lesson.id);
  const nextCustomLessons =
    existsIdx >= 0
      ? current.customLessons.map((l, i) => (i === existsIdx ? lesson : l))
      : [lesson, ...current.customLessons];

  const next: StudentStorage = {
    ...current,
    customLessons: nextCustomLessons,
  };
  saveStudentStorage(next);
  return next;
}

export function deleteCustomLessonInStorage(
  current: StudentStorage,
  lessonId: string
): StudentStorage {
  const next: StudentStorage = {
    ...current,
    customLessons: current.customLessons.filter((l) => l.id !== lessonId),
  };
  saveStudentStorage(next);
  return next;
}

export function recordSessionInStorage(
  current: StudentStorage,
  session: SessionResult,
  charUpdates: Record<string, { hits: number; misses: number }>
): StudentStorage {
  const nextCharStats: Record<string, CharStat> = { ...current.charStats };
  for (const [ch, delta] of Object.entries(charUpdates)) {
    const prev = nextCharStats[ch] || { char: ch, hits: 0, misses: 0 };
    nextCharStats[ch] = {
      char: ch,
      hits: prev.hits + delta.hits,
      misses: prev.misses + delta.misses,
    };
  }

  const prevLesson: LessonProgress = current.lessonProgress[session.lessonId] || {
    lessonId: session.lessonId,
    bestWpm: 0,
    bestAccuracy: 0,
    completions: 0,
    lastPracticedAt: session.timestamp,
  };

  const nextLessonProgress: Record<string, LessonProgress> = {
    ...current.lessonProgress,
    [session.lessonId]: {
      lessonId: session.lessonId,
      bestWpm: Math.max(prevLesson.bestWpm, session.wpm),
      bestAccuracy: Math.max(prevLesson.bestAccuracy, session.accuracy),
      completions: prevLesson.completions + 1,
      lastPracticedAt: session.timestamp,
    },
  };

  const draft: StudentStorage = {
    ...current,
    sessions: [session, ...current.sessions].slice(0, 60),
    charStats: nextCharStats,
    lessonProgress: nextLessonProgress,
  };

  const next: StudentStorage = {
    ...draft,
    unlockedBadges: reconcileUnlockedBadges(draft, session.timestamp),
  };

  saveStudentStorage(next);
  return next;
}

export function clearStudentHistory(current: StudentStorage): StudentStorage {
  const next: StudentStorage = {
    ...DEFAULT_STORAGE,
    customLessons: current.customLessons,
    preferences: current.preferences,
  };
  saveStudentStorage(next);
  return next;
}

export interface StudentBackupPayload {
  app: 'SastraType';
  schemaVersion: 1;
  exportedAt: string;
  data: StudentStorage;
}

export interface BackupImportSummary {
  mode: 'merge' | 'replace';
  sessionsImported: number;
  totalSessions: number;
  customLessonsImported: number;
  totalCustomLessons: number;
}

export function buildExportPayload(
  data: StudentStorage,
  exportedAtIso: string = new Date().toISOString()
): StudentBackupPayload {
  return {
    app: 'SastraType',
    schemaVersion: 1,
    exportedAt: exportedAtIso,
    data: {
      sessions: data.sessions,
      charStats: data.charStats,
      lessonProgress: data.lessonProgress,
      customLessons: data.customLessons,
      arcadeHighScore: data.arcadeHighScore,
      unlockedBadges: data.unlockedBadges,
      preferences: data.preferences,
    },
  };
}

function isValidSession(value: unknown): value is SessionResult {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    typeof s.lessonId === 'string' &&
    typeof s.wpm === 'number' &&
    typeof s.accuracy === 'number' &&
    typeof s.timestamp === 'number'
  );
}

function isValidLesson(value: unknown): value is Lesson {
  if (!value || typeof value !== 'object') return false;
  const l = value as Record<string, unknown>;
  return (
    typeof l.id === 'string' &&
    typeof l.title === 'string' &&
    typeof l.text === 'string' &&
    l.text.trim().length > 0
  );
}

function normalizeStudentStorageData(raw: Record<string, unknown>): StudentStorage {
  const sessions = Array.isArray(raw.sessions) ? raw.sessions.filter(isValidSession) : [];
  const customLessons = Array.isArray(raw.customLessons)
    ? raw.customLessons.filter(isValidLesson)
    : [];

  const charStats: Record<string, CharStat> = {};
  if (raw.charStats && typeof raw.charStats === 'object' && !Array.isArray(raw.charStats)) {
    for (const [key, val] of Object.entries(raw.charStats as Record<string, unknown>)) {
      if (val && typeof val === 'object') {
        const st = val as Record<string, unknown>;
        if (typeof st.hits === 'number' && typeof st.misses === 'number') {
          charStats[key] = {
            char: typeof st.char === 'string' ? st.char : key,
            hits: Math.max(0, Math.round(st.hits)),
            misses: Math.max(0, Math.round(st.misses)),
          };
        }
      }
    }
  }

  const lessonProgress: Record<string, LessonProgress> = {};
  if (
    raw.lessonProgress &&
    typeof raw.lessonProgress === 'object' &&
    !Array.isArray(raw.lessonProgress)
  ) {
    for (const [key, val] of Object.entries(raw.lessonProgress as Record<string, unknown>)) {
      if (val && typeof val === 'object') {
        const lp = val as Record<string, unknown>;
        if (typeof lp.completions === 'number' && typeof lp.bestWpm === 'number') {
          lessonProgress[key] = {
            lessonId: typeof lp.lessonId === 'string' ? lp.lessonId : key,
            bestWpm: Math.max(0, Math.round(lp.bestWpm)),
            bestAccuracy: Math.max(0, Math.min(100, Math.round(Number(lp.bestAccuracy) || 0))),
            completions: Math.max(0, Math.round(lp.completions)),
            lastPracticedAt: typeof lp.lastPracticedAt === 'number' ? lp.lastPracticedAt : Date.now(),
          };
        }
      }
    }
  }

  const unlockedBadges: Record<string, number> = {};
  if (
    raw.unlockedBadges &&
    typeof raw.unlockedBadges === 'object' &&
    !Array.isArray(raw.unlockedBadges)
  ) {
    for (const [k, v] of Object.entries(raw.unlockedBadges as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        unlockedBadges[k] = v;
      }
    }
  }

  const rawPrefs =
    raw.preferences && typeof raw.preferences === 'object'
      ? (raw.preferences as Partial<StudentStorage['preferences']>)
      : {};

  const normalized: StudentStorage = {
    sessions: sessions.sort((a, b) => b.timestamp - a.timestamp).slice(0, 200),
    charStats,
    lessonProgress,
    customLessons,
    arcadeHighScore:
      typeof raw.arcadeHighScore === 'number' && Number.isFinite(raw.arcadeHighScore)
        ? Math.max(0, Math.round(raw.arcadeHighScore))
        : 0,
    unlockedBadges,
    preferences: {
      ...DEFAULT_STORAGE.preferences,
      ...rawPrefs,
      uiLanguage: rawPrefs.uiLanguage === 'en' ? 'en' : 'km',
      theme: normalizeTheme(rawPrefs.theme),
      keyboardSize: normalizeKeyboardSize(rawPrefs.keyboardSize),
      soundProfile: normalizeSoundProfile(rawPrefs.soundProfile),
      soundVolume: normalizeSoundVolume(rawPrefs.soundVolume),
      errorSoundEnabled: rawPrefs.errorSoundEnabled !== false,
      gender: normalizeGender(rawPrefs.gender),
      phoneNumber: normalizePhonePref(rawPrefs.phoneNumber),
      dailyGoal: {
        targetMinutes: Math.max(
          1,
          Math.min(180, Number(rawPrefs.dailyGoal?.targetMinutes) || 10)
        ),
        targetSessions: Math.max(
          1,
          Math.min(50, Number(rawPrefs.dailyGoal?.targetSessions) || 2)
        ),
      },
    },
  };

  normalized.unlockedBadges = reconcileUnlockedBadges(normalized);
  return normalized;
}

export function parseAndValidateBackup(rawJson: string): StudentBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('INVALID_STRUCTURE');
  }

  const obj = parsed as Record<string, unknown>;
  const dataObj =
    obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : obj;

  const hasRecognizedField =
    Array.isArray(dataObj.sessions) ||
    Array.isArray(dataObj.customLessons) ||
    (dataObj.lessonProgress && typeof dataObj.lessonProgress === 'object') ||
    (dataObj.charStats && typeof dataObj.charStats === 'object');

  if (!hasRecognizedField) {
    throw new Error('INVALID_STRUCTURE');
  }

  const normalized = normalizeStudentStorageData(dataObj);
  return {
    app: 'SastraType',
    schemaVersion: 1,
    exportedAt:
      typeof obj.exportedAt === 'string' && obj.exportedAt
        ? obj.exportedAt
        : new Date().toISOString(),
    data: normalized,
  };
}

export function applyBackupToStorage(
  current: StudentStorage,
  backup: StudentBackupPayload,
  mode: 'merge' | 'replace'
): { next: StudentStorage; summary: BackupImportSummary } {
  const incoming = backup.data;

  if (mode === 'replace') {
    const draft: StudentStorage = {
      ...incoming,
      preferences: {
        ...current.preferences,
        ...incoming.preferences,
        dailyGoal: incoming.preferences.dailyGoal || current.preferences.dailyGoal,
      },
    };
    const next: StudentStorage = {
      ...draft,
      unlockedBadges: reconcileUnlockedBadges(draft),
    };
    return {
      next,
      summary: {
        mode: 'replace',
        sessionsImported: incoming.sessions.length,
        totalSessions: next.sessions.length,
        customLessonsImported: incoming.customLessons.length,
        totalCustomLessons: next.customLessons.length,
      },
    };
  }

  // Merge mode: deduplicate sessions by id and customLessons by id
  const sessionMap = new Map<string, SessionResult>();
  for (const s of current.sessions) {
    sessionMap.set(s.id, s);
  }
  let addedSessions = 0;
  for (const s of incoming.sessions) {
    if (!sessionMap.has(s.id)) {
      addedSessions++;
    }
    sessionMap.set(s.id, s);
  }
  const mergedSessions = Array.from(sessionMap.values())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 200);

  const lessonMap = new Map<string, Lesson>();
  for (const l of current.customLessons) {
    lessonMap.set(l.id, l);
  }
  let addedLessons = 0;
  for (const l of incoming.customLessons) {
    if (!lessonMap.has(l.id)) {
      addedLessons++;
    }
    lessonMap.set(l.id, l);
  }
  const mergedCustomLessons = Array.from(lessonMap.values());

  const mergedCharStats: Record<string, CharStat> = { ...current.charStats };
  for (const [ch, st] of Object.entries(incoming.charStats)) {
    const prev = mergedCharStats[ch];
    if (!prev) {
      mergedCharStats[ch] = { ...st };
    } else {
      mergedCharStats[ch] = {
        char: ch,
        hits: Math.max(prev.hits, st.hits),
        misses: Math.max(prev.misses, st.misses),
      };
    }
  }

  const mergedProgress: Record<string, LessonProgress> = { ...current.lessonProgress };
  for (const [lessonId, lp] of Object.entries(incoming.lessonProgress)) {
    const prev = mergedProgress[lessonId];
    if (!prev) {
      mergedProgress[lessonId] = { ...lp };
    } else {
      mergedProgress[lessonId] = {
        lessonId,
        bestWpm: Math.max(prev.bestWpm, lp.bestWpm),
        bestAccuracy: Math.max(prev.bestAccuracy, lp.bestAccuracy),
        completions: Math.max(prev.completions, lp.completions),
        lastPracticedAt: Math.max(prev.lastPracticedAt, lp.lastPracticedAt),
      };
    }
  }

  const draft: StudentStorage = {
    ...current,
    sessions: mergedSessions,
    charStats: mergedCharStats,
    lessonProgress: mergedProgress,
    customLessons: mergedCustomLessons,
    arcadeHighScore: Math.max(current.arcadeHighScore, incoming.arcadeHighScore),
    unlockedBadges: { ...incoming.unlockedBadges, ...current.unlockedBadges },
  };
  const next: StudentStorage = {
    ...draft,
    unlockedBadges: reconcileUnlockedBadges(draft),
  };

  return {
    next,
    summary: {
      mode: 'merge',
      sessionsImported: addedSessions,
      totalSessions: next.sessions.length,
      customLessonsImported: addedLessons,
      totalCustomLessons: next.customLessons.length,
    },
  };
}

export function importBackupInStorage(
  current: StudentStorage,
  backup: StudentBackupPayload,
  mode: 'merge' | 'replace'
): { next: StudentStorage; summary: BackupImportSummary } {
  const result = applyBackupToStorage(current, backup, mode);
  saveStudentStorage(result.next);
  return result;
}

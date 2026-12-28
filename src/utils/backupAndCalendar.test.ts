import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyBackupToStorage,
  buildExportPayload,
  parseAndValidateBackup,
} from './storage';
import { computeStreakCalendar } from './streak';
import { computeHeatmapLevel, computeKeyboardHeatmap } from './heatmap';
import { Lesson, SessionResult, StudentStorage } from '../types/typing';

const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime(); // Dec 16, 2026 local noon
const DAY_MS = 24 * 60 * 60 * 1000;

function makeSession(overrides: Partial<SessionResult> & { id: string }): SessionResult {
  return {
    lessonId: 'l-1',
    lessonTitle: 'Home Row',
    lessonTitleKm: 'ជួរកណ្តាល',
    mode: 'lesson',
    wpm: 32,
    cpm: 160,
    accuracy: 96,
    elapsedSeconds: 180,
    totalKeystrokes: 160,
    errorCount: 3,
    clustersCompleted: 45,
    timestamp: NOW,
    ...overrides,
  };
}

function makeLesson(id: string, title: string): Lesson {
  return {
    id,
    unitId: 'fluency',
    unitTitle: 'Custom',
    unitTitleKm: 'ផ្ទាល់ខ្លួន',
    order: 99,
    title,
    titleKm: title,
    description: 'Custom test lesson',
    difficulty: 'Intermediate',
    focusKeys: [],
    targetWpm: 25,
    text: 'សួស្តីកម្ពុជា',
  };
}

function makeStorage(): StudentStorage {
  return {
    sessions: [makeSession({ id: 's-1', wpm: 30, timestamp: NOW })],
    charStats: { ក: { char: 'ក', hits: 10, misses: 1 } },
    lessonProgress: {
      'l-1': {
        lessonId: 'l-1',
        bestWpm: 30,
        bestAccuracy: 95,
        completions: 1,
        lastPracticedAt: NOW - DAY_MS,
      },
    },
    customLessons: [makeLesson('c-1', 'Lesson One')],
    arcadeHighScore: 500,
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
      studentName: 'Sela',
      schoolName: 'RLC',
      dailyGoal: { targetMinutes: 10, targetSessions: 2 },
    },
  };
}

test('buildExportPayload and parseAndValidateBackup round-trip cleanly', () => {
  const storage = makeStorage();
  const payload = buildExportPayload(storage, '2026-12-16T00:00:00.000Z');
  assert.equal(payload.app, 'SastraType');
  assert.equal(payload.schemaVersion, 1);

  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.data.sessions.length, 1);
  assert.equal(parsed.data.customLessons.length, 1);
  assert.equal(parsed.data.arcadeHighScore, 500);
});

test('parseAndValidateBackup rejects invalid JSON and invalid structures', () => {
  assert.throws(() => parseAndValidateBackup('{not json'), /INVALID_JSON/);
  assert.throws(() => parseAndValidateBackup('{"hello":"world"}'), /INVALID_STRUCTURE/);
  assert.throws(() => parseAndValidateBackup('[]'), /INVALID_STRUCTURE/);
});

test('applyBackupToStorage merge mode deduplicates and keeps best scores', () => {
  const current = makeStorage();
  const backup = buildExportPayload({
    ...makeStorage(),
    sessions: [
      makeSession({ id: 's-1', wpm: 30, timestamp: NOW }), // duplicate
      makeSession({ id: 's-2', wpm: 44, timestamp: NOW - DAY_MS }), // new
    ],
    customLessons: [
      makeLesson('c-1', 'Lesson One Updated'), // duplicate id
      makeLesson('c-2', 'Lesson Two'), // new
    ],
    lessonProgress: {
      'l-1': {
        lessonId: 'l-1',
        bestWpm: 44,
        bestAccuracy: 98,
        completions: 3,
        lastPracticedAt: NOW,
      },
    },
    arcadeHighScore: 850,
  });

  const { next, summary } = applyBackupToStorage(current, backup, 'merge');
  assert.equal(summary.sessionsImported, 1);
  assert.equal(summary.totalSessions, 2);
  assert.equal(summary.customLessonsImported, 1);
  assert.equal(summary.totalCustomLessons, 2);
  assert.equal(next.arcadeHighScore, 850);
  assert.equal(next.lessonProgress['l-1'].bestWpm, 44);
  assert.equal(next.lessonProgress['l-1'].completions, 3);
});

test('applyBackupToStorage replace mode restores backup state cleanly', () => {
  const current = makeStorage();
  const backup = buildExportPayload({
    ...makeStorage(),
    sessions: [makeSession({ id: 's-99', wpm: 50, timestamp: NOW })],
    customLessons: [makeLesson('c-99', 'Only Lesson')],
    arcadeHighScore: 1200,
  });

  const { next, summary } = applyBackupToStorage(current, backup, 'replace');
  assert.equal(summary.mode, 'replace');
  assert.equal(next.sessions.length, 1);
  assert.equal(next.sessions[0].id, 's-99');
  assert.equal(next.customLessons.length, 1);
  assert.equal(next.customLessons[0].id, 'c-99');
  assert.equal(next.arcadeHighScore, 1200);
});

test('computeStreakCalendar builds aligned 12-week heatmap with streaks and intensity', () => {
  const sessions: SessionResult[] = [
    makeSession({ id: 'a1', elapsedSeconds: 300, wpm: 30, timestamp: NOW }),
    makeSession({ id: 'a2', elapsedSeconds: 400, wpm: 40, timestamp: NOW }), // today goal met (2 sessions, ~12 min)
    makeSession({ id: 'b1', elapsedSeconds: 120, wpm: 28, timestamp: NOW - DAY_MS }), // yesterday active, below goal
  ];

  const cal = computeStreakCalendar(
    sessions,
    { targetMinutes: 10, targetSessions: 2 },
    12,
    NOW
  );

  assert.equal(cal.weeks.length, 12);
  for (const w of cal.weeks) {
    assert.equal(w.length, 7);
  }
  assert.equal(cal.totalActiveDays, 2);
  assert.equal(cal.goalMetDays, 1);
  assert.equal(cal.totalSessions, 3);
  assert.equal(cal.currentStreak, 2);
  assert.equal(cal.longestStreak, 2);

  const todayCell = cal.weeks.flat().find((c) => c.isToday);
  assert.ok(todayCell);
  assert.equal(todayCell.goalMet, true);
  assert.equal(todayCell.avgWpm, 35);
  assert.ok(todayCell.intensity >= 3);
});

test('computeKeyboardHeatmap aggregates hits/misses per physical key and assigns error levels', () => {
  const summary = computeKeyboardHeatmap({
    ក: { char: 'ក', hits: 20, misses: 0 }, // KeyK -> 0% error (level 1)
    គ: { char: 'គ', hits: 6, misses: 4 }, // Shift+KeyK -> merged into KeyK: 26/30 (13% error -> level 2)
    ខ: { char: 'ខ', hits: 5, misses: 5 }, // KeyX -> 50% error (level 4 hotspot)
    ស: { char: 'ស', hits: 16, misses: 4 }, // KeyS -> 20% error (level 3 hotspot)
  });

  assert.equal(summary.trackedKeysCount, 3);
  assert.equal(summary.hotspotKeysCount, 2);
  assert.equal(summary.byCode['KeyK'].hits, 26);
  assert.equal(summary.byCode['KeyK'].misses, 4);
  assert.equal(summary.byCode['KeyK'].level, 2);
  assert.equal(summary.byCode['KeyX'].level, 4);
  assert.equal(summary.byCode['KeyS'].level, 3);
  assert.equal(summary.topProblemKeys[0].code, 'KeyX');
  assert.equal(computeHeatmapLevel(0, 0), 0);
  assert.equal(computeHeatmapLevel(10, 2), 1);
  assert.equal(computeHeatmapLevel(10, 10), 2);
  assert.equal(computeHeatmapLevel(10, 20), 3);
  assert.equal(computeHeatmapLevel(10, 35), 4);
});

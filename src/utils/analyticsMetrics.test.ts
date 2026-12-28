import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDashboardBreakdown, computeStudentDashboardKpis } from './analyticsMetrics';
import { LessonProgress, SessionResult } from '../types/typing';

test('computeStudentDashboardKpis returns zeroed metrics for empty sessions', () => {
  const kpis = computeStudentDashboardKpis([], {});
  assert.equal(kpis.avgWpm, 0);
  assert.equal(kpis.peakWpm, 0);
  assert.equal(kpis.recentWpmDelta, 0);
  assert.equal(kpis.examAttempts, 0);
});

test('computeStudentDashboardKpis computes WPM momentum delta, lesson completion, and pre-exam summary', () => {
  const sessions: SessionResult[] = [
    // newest 2 runs avg = 55 WPM
    {
      id: 's4',
      lessonId: 'exam-admin-notice',
      lessonTitle: 'Admin Notice',
      lessonTitleKm: 'លិខិតរដ្ឋបាល',
      mode: 'timed',
      wpm: 60,
      cpm: 300,
      accuracy: 96,
      elapsedSeconds: 180,
      totalKeystrokes: 500,
      errorCount: 3,
      clustersCompleted: 180,
      timestamp: 4000,
    },
    {
      id: 's3',
      lessonId: 'homerow-2',
      lessonTitle: 'Home Row 2',
      lessonTitleKm: 'ជួរកណ្តាល ២',
      mode: 'lesson',
      wpm: 50,
      cpm: 250,
      accuracy: 94,
      elapsedSeconds: 90,
      totalKeystrokes: 220,
      errorCount: 4,
      clustersCompleted: 90,
      timestamp: 3000,
    },
    // older 2 runs avg = 35 WPM -> delta = +20
    {
      id: 's2',
      lessonId: 'homerow-1',
      lessonTitle: 'Home Row 1',
      lessonTitleKm: 'ជួរកណ្តាល ១',
      mode: 'lesson',
      wpm: 40,
      cpm: 200,
      accuracy: 92,
      elapsedSeconds: 60,
      totalKeystrokes: 160,
      errorCount: 5,
      clustersCompleted: 70,
      timestamp: 2000,
    },
    {
      id: 's1',
      lessonId: 'homerow-1',
      lessonTitle: 'Home Row 1',
      lessonTitleKm: 'ជួរកណ្តាល ១',
      mode: 'lesson',
      wpm: 30,
      cpm: 150,
      accuracy: 90,
      elapsedSeconds: 60,
      totalKeystrokes: 140,
      errorCount: 6,
      clustersCompleted: 60,
      timestamp: 1000,
    },
  ];

  const progress: Record<string, LessonProgress> = {
    'homerow-1': { lessonId: 'homerow-1', bestWpm: 40, bestAccuracy: 92, completions: 2, lastPracticedAt: 2000 },
    'homerow-2': { lessonId: 'homerow-2', bestWpm: 50, bestAccuracy: 94, completions: 1, lastPracticedAt: 3000 },
  };

  const kpis = computeStudentDashboardKpis(sessions, progress);
  assert.equal(kpis.avgWpm, 45);
  assert.equal(kpis.peakWpm, 60);
  assert.equal(kpis.avgAccuracy, 93);
  assert.equal(kpis.recentWpmDelta, 20);
  assert.equal(kpis.completedLessonsCount, 2);
  assert.equal(kpis.examAttempts, 1);
  assert.equal(kpis.examPassCount, 1);
  assert.ok(kpis.examBestNetWpm >= 55);
});

test('computeDashboardBreakdown groups sessions by Khmer, English, Pre-Exam, and Arcade', () => {
  const now = 1_700_000_000_000;
  const sessions: SessionResult[] = [
    {
      id: 'a1',
      lessonId: 'homerow-1',
      lessonTitle: 'Home Row',
      lessonTitleKm: 'ជួរកណ្តាល',
      mode: 'lesson',
      wpm: 48,
      cpm: 240,
      accuracy: 96,
      elapsedSeconds: 120,
      totalKeystrokes: 250,
      errorCount: 2,
      clustersCompleted: 120,
      timestamp: now - 60_000,
    },
    {
      id: 'a2',
      lessonId: 'english-1',
      lessonTitle: 'English Home Row',
      lessonTitleKm: 'អង់គ្លេស',
      mode: 'lesson',
      wpm: 56,
      cpm: 280,
      accuracy: 98,
      elapsedSeconds: 90,
      totalKeystrokes: 210,
      errorCount: 1,
      clustersCompleted: 100,
      timestamp: now - 120_000,
    },
    {
      id: 'a3',
      lessonId: 'exam-official-1',
      lessonTitle: 'Official Exam',
      lessonTitleKm: 'វិញ្ញាសាផ្លូវការ',
      mode: 'timed',
      wpm: 42,
      cpm: 210,
      accuracy: 94,
      elapsedSeconds: 180,
      totalKeystrokes: 380,
      errorCount: 5,
      clustersCompleted: 170,
      timestamp: now - 10 * 24 * 60 * 60 * 1000,
    },
  ];

  const progress: Record<string, LessonProgress> = {
    'homerow-1': { lessonId: 'homerow-1', bestWpm: 48, bestAccuracy: 96, completions: 1, lastPracticedAt: now },
  };

  const breakdown = computeDashboardBreakdown(sessions, progress, [], now);
  assert.equal(breakdown.coreCompletedCount, 1);
  assert.equal(breakdown.last7DaysSessions, 2);
  assert.equal(breakdown.last7DaysMinutes, 4);
  assert.equal(breakdown.skillReadiness.level, 'advanced');

  const khmerCat = breakdown.categories.find((c) => c.id === 'khmer');
  const enCat = breakdown.categories.find((c) => c.id === 'english');
  const examCat = breakdown.categories.find((c) => c.id === 'exam');
  assert.equal(khmerCat?.sessionsCount, 1);
  assert.equal(enCat?.bestWpm, 56);
  assert.equal(examCat?.sessionsCount, 1);
});

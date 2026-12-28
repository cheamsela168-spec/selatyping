import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRankedLeaderboard,
  classifySessionCategory,
  computeCategoryStats,
  computeRatingScore,
  evaluateCategoryAchievements,
  upsertLeaderboardEntry,
} from './leaderboard';
import {
  EXCEL_ERROR_DEFINITIONS,
  EXCEL_FORMULAS,
  EXCEL_FORMULA_CATEGORIES,
} from '../data/excelFormulas';
import { LeaderboardEntry, SessionResult } from '../types/typing';

function makeSession(overrides: Partial<SessionResult>): SessionResult {
  return {
    id: overrides.id || 's1',
    lessonId: overrides.lessonId || 'km-home-1',
    lessonTitle: overrides.lessonTitle || 'Home Row',
    lessonTitleKm: overrides.lessonTitleKm || 'ជួរកណ្តាល',
    timestamp: overrides.timestamp || Date.now(),
    wpm: overrides.wpm ?? 32,
    cpm: overrides.cpm ?? 160,
    accuracy: overrides.accuracy ?? 96,
    errorCount: overrides.errorCount ?? 2,
    totalKeystrokes: overrides.totalKeystrokes ?? 120,
    elapsedSeconds: overrides.elapsedSeconds ?? 60,
    clustersCompleted: overrides.clustersCompleted ?? 30,
    mode: overrides.mode ?? 'lesson',
  };
}

test('classifySessionCategory accurately splits khmer, english, sprint, and arcade', () => {
  assert.equal(classifySessionCategory(makeSession({ lessonId: 'km-home-1' })), 'khmer');
  assert.equal(classifySessionCategory(makeSession({ lessonId: 'english-1' })), 'english');
  assert.equal(classifySessionCategory(makeSession({ lessonId: 'sprint-60-km' })), 'sprint');
  assert.equal(classifySessionCategory(makeSession({ lessonId: 'arcade-run-1', mode: 'arcade' })), 'arcade');
});

test('computeRatingScore and computeCategoryStats aggregate category bests', () => {
  const sessions = [
    makeSession({ id: '1', lessonId: 'km-1', wpm: 28, accuracy: 97 }),
    makeSession({ id: '2', lessonId: 'km-2', wpm: 40, accuracy: 94 }),
    makeSession({ id: '3', lessonId: 'english-1', wpm: 55, accuracy: 98 }),
    makeSession({ id: '4', lessonId: 'sprint-60-km', wpm: 45, accuracy: 95 }),
  ];

  const stats = computeCategoryStats(sessions, [], 320);
  assert.equal(stats.khmer.bestWpm, 40);
  assert.equal(stats.english.bestWpm, 55);
  assert.equal(stats.sprint.bestWpm, 45);
  assert.equal(stats.overall.bestAccuracy, 98);

  const score = computeRatingScore({
    khmerBestWpm: 40,
    englishBestWpm: 55,
    sprintBestWpm: 45,
    arcadeBestScore: 320,
    bestAccuracy: 98,
    unlockedBadgesCount: 3,
  });
  assert.equal(score, 400 + 330 + 360 + 128 + 196 + 120);
});

test('upsertLeaderboardEntry preserves best scores per student and buildRankedLeaderboard ranks cleanly', () => {
  const baseA: LeaderboardEntry = {
    id: 'a',
    studentName: 'សុខ ដារ៉ា',
    schoolName: 'RLC',
    khmerBestWpm: 35,
    englishBestWpm: 40,
    sprintBestWpm: 30,
    arcadeBestScore: 150,
    bestAccuracy: 95,
    totalSessions: 4,
    unlockedBadgesCount: 2,
    ratingScore: 0,
    updatedAt: 1000,
  };
  const updatedA: LeaderboardEntry = {
    ...baseA,
    khmerBestWpm: 25, // lower than previous -> should keep 35
    englishBestWpm: 52, // higher -> should update to 52
    updatedAt: 2000,
  };
  const studentB: LeaderboardEntry = {
    id: 'b',
    studentName: 'ចាន់ នីតា',
    schoolName: 'RLC',
    khmerBestWpm: 48,
    englishBestWpm: 35,
    sprintBestWpm: 50,
    arcadeBestScore: 400,
    bestAccuracy: 99,
    totalSessions: 10,
    unlockedBadgesCount: 5,
    ratingScore: 0,
    updatedAt: 2500,
  };

  let entries = upsertLeaderboardEntry([], baseA);
  entries = upsertLeaderboardEntry(entries, updatedA);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].khmerBestWpm, 35);
  assert.equal(entries[0].englishBestWpm, 52);

  const rankedOverall = buildRankedLeaderboard(entries, studentB, 'overall');
  assert.equal(rankedOverall.length, 2);
  assert.equal(rankedOverall[0].rank, 1);
  assert.equal(rankedOverall[0].studentName, 'ចាន់ នីតា');
  assert.equal(rankedOverall[0].isCurrentStudent, true);

  const rankedEn = buildRankedLeaderboard(entries, studentB, 'english');
  assert.equal(rankedEn[0].studentName, 'សុខ ដារ៉ា');
  assert.equal(rankedEn[0].englishBestWpm, 52);
});

test('evaluateCategoryAchievements unlocks achievements across categories', () => {
  const sessions = [
    makeSession({ id: '1', lessonId: 'km-1', wpm: 35, accuracy: 98, totalKeystrokes: 100 }),
    makeSession({ id: '2', lessonId: 'english-1', wpm: 50, accuracy: 99, totalKeystrokes: 100 }),
    makeSession({ id: '3', lessonId: 'sprint-60-km', wpm: 46, accuracy: 97, totalKeystrokes: 100 }),
  ];

  const achievements = evaluateCategoryAchievements({
    sessions,
    lessonProgress: {
      'km-1': { lessonId: 'km-1', bestWpm: 35, bestAccuracy: 98, completions: 2, lastPracticedAt: Date.now() },
    },
    arcadeHighScore: 300,
    dailyGoalMinutes: 10,
    dailyGoalSessions: 2,
  });

  assert.ok(achievements.length >= 12);
  assert.ok(achievements.some((a) => a.category === 'khmer' && a.unlocked));
  assert.ok(achievements.some((a) => a.category === 'english' && a.unlocked));
  assert.ok(achievements.some((a) => a.category === 'sprint' && a.unlocked));
  assert.ok(achievements.some((a) => a.category === 'accuracy' && a.unlocked));
});

test('EXCEL_FORMULAS glossary has unique formulas, bilingual definitions, valid syntax, and error guide', () => {
  assert.ok(EXCEL_FORMULAS.length >= 35);
  const validCategories = new Set(
    EXCEL_FORMULA_CATEGORIES.map((c) => c.id).filter((id) => id !== 'all')
  );
  const names = new Set<string>();

  for (const f of EXCEL_FORMULAS) {
    assert.ok(!names.has(f.name), `Duplicate formula name: ${f.name}`);
    names.add(f.name);
    assert.ok(validCategories.has(f.category), `Invalid category for ${f.name}`);
    assert.ok(f.syntax.startsWith('='), `Syntax must start with '=' for ${f.name}`);
    assert.ok(f.exampleFormula.startsWith('='), `Example must start with '=' for ${f.name}`);
    assert.ok(f.definitionKm.trim().length > 5);
    assert.ok(f.definitionEn.trim().length > 5);
    assert.ok(f.resultKm.trim().length > 0);
    assert.ok(f.resultEn.trim().length > 0);
  }

  assert.ok(EXCEL_ERROR_DEFINITIONS.length >= 5);
  for (const err of EXCEL_ERROR_DEFINITIONS) {
    assert.ok(err.code.trim().length > 0);
    assert.ok(err.meaningKm.trim().length > 3);
    assert.ok(err.fixKm.trim().length > 3);
  }
});

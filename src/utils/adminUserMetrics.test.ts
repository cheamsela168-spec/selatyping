import test from 'node:test';
import assert from 'node:assert/strict';
import { AdminUserRecord } from '../types/typing';
import {
  buildAdminUsersCsv,
  computeAdminUserSummary,
  computeStudentRankMap,
  filterAdminUsers,
  formatGenderLabel,
  formatRelativeActivity,
  getTypingSkillLevelInfo,
  rankStudentsList,
  validatePhoneNumber,
} from './adminUserMetrics';

const NOW = new Date('2026-12-23T12:00:00.000Z').getTime();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const SAMPLE_USERS: AdminUserRecord[] = [
  {
    uid: 'u1',
    displayName: 'Sokha Dara',
    schoolName: 'RLC Center',
    photoUrl: '',
    email: 'cheamsela.169@gmail.com',
    emailVerified: true,
    isAdmin: true,
    bestWpm: 62,
    avgAccuracy: 97,
    completedLessons: 18,
    totalSessions: 25,
    arcadeHighScore: 1400,
    uiLanguage: 'km',
    createdAtMs: NOW - 10 * DAY,
    lastActiveAtMs: NOW - 2 * HOUR,
  },
  {
    uid: 'u2',
    displayName: 'Bopha Chan',
    schoolName: 'Phnom Penh High',
    photoUrl: '',
    email: 'bopha@example.com',
    emailVerified: true,
    isAdmin: false,
    bestWpm: 48,
    avgAccuracy: 94,
    completedLessons: 9,
    totalSessions: 12,
    arcadeHighScore: 600,
    uiLanguage: 'km',
    createdAtMs: NOW - 1 * HOUR,
    lastActiveAtMs: NOW - 1 * HOUR,
  },
  {
    uid: 'u3',
    displayName: 'Vannak Pich',
    schoolName: 'Siem Reap School',
    photoUrl: '',
    email: 'vannak@example.com',
    emailVerified: true,
    isAdmin: false,
    bestWpm: 0,
    avgAccuracy: 0,
    completedLessons: 0,
    totalSessions: 3,
    arcadeHighScore: 0,
    uiLanguage: 'en',
    createdAtMs: NOW - 15 * DAY,
    lastActiveAtMs: NOW - 4 * DAY,
  },
  {
    uid: 'u4',
    displayName: 'Dara Leap',
    schoolName: 'Battambang',
    photoUrl: '',
    email: 'dara@example.com',
    emailVerified: true,
    isAdmin: false,
    bestWpm: 30,
    avgAccuracy: 91,
    completedLessons: 4,
    totalSessions: 5,
    arcadeHighScore: 200,
    uiLanguage: 'km',
    createdAtMs: NOW - 45 * DAY,
    lastActiveAtMs: NOW - 40 * DAY,
  },
];

test('computeAdminUserSummary aggregates exact counts, active windows, typing levels, and 7-day buckets', () => {
  const summary = computeAdminUserSummary(SAMPLE_USERS, 18, NOW);
  assert.equal(summary.totalUsers, 18);
  assert.equal(summary.activeTodayCount, 2);
  assert.equal(summary.active7DaysCount, 3);
  assert.equal(summary.active30DaysCount, 3);
  assert.equal(summary.newTodayCount, 1);
  assert.equal(summary.adminCount, 1);
  assert.equal(summary.totalSessionsSum, 45);
  assert.equal(summary.avgBestWpm, 47);
  assert.equal(summary.avgAccuracyOverall, 94);
  assert.equal(summary.topWpm, 62);
  assert.equal(summary.googleCount, 4);
  assert.equal(summary.directCount, 0);
  assert.equal(summary.levelCounts.starter, 1);
  assert.equal(summary.levelCounts.intermediate, 2);
  assert.equal(summary.levelCounts.advanced, 1);
  assert.equal(summary.dailyBuckets.length, 7);
  assert.equal(summary.dailyBuckets[6].activeCount, 2);
  assert.equal(summary.dailyBuckets[6].newUsersCount, 1);
});

test('getTypingSkillLevelInfo classifies all five typing skill levels accurately', () => {
  assert.equal(getTypingSkillLevelInfo(0, 0).level, 'starter');
  assert.equal(getTypingSkillLevelInfo(22, 4).level, 'beginner');
  assert.equal(getTypingSkillLevelInfo(35, 8).level, 'intermediate');
  assert.equal(getTypingSkillLevelInfo(62, 15).level, 'advanced');
  assert.equal(getTypingSkillLevelInfo(82, 30).level, 'master');
});

test('filterAdminUsers filters by activity window, role, typing level, search query, and sorting', () => {
  assert.equal(filterAdminUsers(SAMPLE_USERS, '', 'active24h', 'lastActive', NOW).length, 2);
  assert.equal(filterAdminUsers(SAMPLE_USERS, '', 'admins', 'lastActive', NOW).length, 1);
  assert.equal(
    filterAdminUsers(SAMPLE_USERS, '', 'all', 'lastActive', NOW, 'intermediate').length,
    2
  );
  const search = filterAdminUsers(SAMPLE_USERS, 'bopha', 'all', 'lastActive', NOW);
  assert.equal(search.length, 1);
  assert.equal(search[0].uid, 'u2');

  const byWpm = filterAdminUsers(SAMPLE_USERS, '', 'all', 'bestWpm', NOW);
  assert.deepEqual(
    byWpm.map((u) => u.uid),
    ['u1', 'u2', 'u4', 'u3']
  );
});

test('buildAdminUsersCsv includes typing level and neutralizes formula prefixes cleanly', () => {
  const tricky: AdminUserRecord = {
    ...SAMPLE_USERS[1],
    displayName: '=CMD|calc',
    schoolName: 'RLC, Campus',
  };
  const csv = buildAdminUsersCsv([tricky]);
  assert.ok(csv.includes("'=CMD|calc"));
  assert.ok(csv.includes('"RLC, Campus"'));
  assert.ok(csv.includes('Intermediate'));
});

test('formatRelativeActivity outputs localized Khmer and English relative times', () => {
  assert.equal(formatRelativeActivity(NOW - 30_000, 'km', NOW), 'ទើបតែសកម្ម');
  assert.equal(formatRelativeActivity(NOW - 2 * HOUR, 'en', NOW), '2h ago');
});

test('validatePhoneNumber and formatGenderLabel validate Cambodian/international numbers and format labels', () => {
  assert.deepEqual(validatePhoneNumber('  012   345 678  '), {
    valid: true,
    normalized: '012 345 678',
  });
  assert.equal(validatePhoneNumber('+855 12 345 678').valid, true);
  assert.equal(validatePhoneNumber('01234').valid, false);
  assert.equal(validatePhoneNumber('abc123456').valid, false);

  assert.equal(formatGenderLabel('male', 'km'), 'ប្រុស');
  assert.equal(formatGenderLabel('female', 'km'), 'ស្រី');
  assert.equal(formatGenderLabel('female', 'en'), 'Female');
  assert.equal(formatGenderLabel('', 'km'), '—');
});

test('filterAdminUsers matches phone numbers and buildAdminUsersCsv exports gender and phone safely', () => {
  const withPhone: AdminUserRecord[] = [
    {
      ...SAMPLE_USERS[1],
      gender: 'female',
      phoneNumber: '+855 12 987 654',
    },
  ];
  const found = filterAdminUsers(withPhone, '987', 'all', 'lastActive', NOW);
  assert.equal(found.length, 1);

  const csv = buildAdminUsersCsv(withPhone);
  assert.ok(csv.includes('Gender,PhoneNumber'));
  assert.ok(csv.includes('Female'));
  assert.ok(csv.includes("'+855 12 987 654"));
});

test('validatePhoneNumber normalizes Khmer digits (០-៩) to ASCII digits cleanly', () => {
  assert.deepEqual(validatePhoneNumber('០១២ ៣៤៥ ៦៧៨'), {
    valid: true,
    normalized: '012 345 678',
  });
  assert.deepEqual(validatePhoneNumber('+៨៥៥ ៩៦ ៧៧៧ ៨៨៨៨'), {
    valid: true,
    normalized: '+855 96 777 8888',
  });
});

test('computeStudentRankMap and rankStudentsList use Excel-style competition ranking and leave zero-activity learners unranked', () => {
  const candidates = [
    { id: 'a', displayName: 'Alice', bestWpm: 50, avgAccuracy: 95, completedLessons: 5, totalSessions: 10, arcadeHighScore: 300 },
    { id: 'b', displayName: 'Bob', bestWpm: 40, avgAccuracy: 92, completedLessons: 4, totalSessions: 8, arcadeHighScore: 100 },
    { id: 'c', displayName: 'Chanda', bestWpm: 40, avgAccuracy: 92, completedLessons: 4, totalSessions: 8, arcadeHighScore: 100 },
    { id: 'd', displayName: 'Dara', bestWpm: 30, avgAccuracy: 90, completedLessons: 2, totalSessions: 3, arcadeHighScore: 50 },
    { id: 'e', displayName: 'Inactive', bestWpm: 0, avgAccuracy: 0, completedLessons: 0, totalSessions: 0, arcadeHighScore: 0 },
  ];

  const ranks = computeStudentRankMap(candidates, (c) => c.id);
  assert.equal(ranks.get('a'), 1);
  assert.equal(ranks.get('b'), 2);
  assert.equal(ranks.get('c'), 2);
  assert.equal(ranks.get('d'), 4);
  assert.equal(ranks.get('e'), undefined);

  const ranked = rankStudentsList(candidates, (c) => c.id);
  assert.deepEqual(
    ranked.map((r) => ({ id: r.id, rank: r.rank })),
    [
      { id: 'a', rank: 1 },
      { id: 'b', rank: 2 },
      { id: 'c', rank: 2 },
      { id: 'd', rank: 4 },
      { id: 'e', rank: null },
    ]
  );

  const csv = buildAdminUsersCsv(SAMPLE_USERS);
  assert.ok(csv.includes('Rank,UID,DisplayName'));
});

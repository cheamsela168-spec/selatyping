import test from 'node:test';
import assert from 'node:assert/strict';
import { PRE_EXAM_SETS } from '../data/preExamSets';
import { findNextKeystrokeHint, segmentKhmerClusters } from './khmerSegmenter';
import {
  computeNetWpm,
  evaluatePreExamResult,
  filterPreExamSets,
  formatExamClock,
  isBilingualExamSet,
  summarizePastExams,
} from './preExamEngine';
import { SessionResult } from '../types/typing';

test('computeNetWpm penalizes typing errors cleanly and never returns negative', () => {
  assert.equal(computeNetWpm(40, 0, 60), 40);
  // 10 errors in 1 minute = 5 WPM penalty => 40 - 5 = 35
  assert.equal(computeNetWpm(40, 10, 60), 35);
  assert.equal(computeNetWpm(5, 50, 60), 0);
});

test('evaluatePreExamResult awards Grade A/B/C on pass and F with accurate gap feedback on fail', () => {
  const gradeA = evaluatePreExamResult({
    grossWpm: 50,
    errorCount: 2,
    elapsedSeconds: 180,
    totalKeystrokes: 400,
    clustersCompleted: 120,
    totalClusters: 120,
    tierId: 'standard', // target: 25 WPM, 90%
  });
  assert.equal(gradeA.passed, true);
  assert.equal(gradeA.grade, 'A');
  assert.equal(gradeA.completionPct, 100);

  const failedLowSpeed = evaluatePreExamResult({
    grossWpm: 28,
    errorCount: 2,
    elapsedSeconds: 180,
    totalKeystrokes: 300,
    clustersCompleted: 90,
    totalClusters: 120,
    tierId: 'competitive', // target: 35 WPM, 93%
  });
  assert.equal(failedLowSpeed.passed, false);
  assert.equal(failedLowSpeed.grade, 'F');
  assert.ok(failedLowSpeed.wpmDelta < 0);
  assert.ok(failedLowSpeed.adviceEn.includes('Net WPM'));
});

test('summarizePastExams counts only exam-* sessions and evaluates pass count per tier', () => {
  const sessions: SessionResult[] = [
    {
      id: '1',
      lessonId: 'homerow-1',
      lessonTitle: 'Home Row',
      lessonTitleKm: 'ជួរកណ្តាល',
      mode: 'lesson',
      wpm: 70,
      cpm: 350,
      accuracy: 99,
      elapsedSeconds: 120,
      totalKeystrokes: 300,
      errorCount: 1,
      clustersCompleted: 80,
      timestamp: 1000,
    },
    {
      id: '2',
      lessonId: 'exam-admin-notice',
      lessonTitle: 'Exam 1',
      lessonTitleKm: 'វិញ្ញាសា ១',
      mode: 'timed',
      wpm: 38,
      cpm: 190,
      accuracy: 95,
      elapsedSeconds: 180,
      totalKeystrokes: 400,
      errorCount: 4,
      clustersCompleted: 110,
      timestamp: 2000,
    },
    {
      id: '3',
      lessonId: 'exam-meeting-minutes',
      lessonTitle: 'Exam 2',
      lessonTitleKm: 'វិញ្ញាសា ២',
      mode: 'timed',
      wpm: 20,
      cpm: 100,
      accuracy: 88,
      elapsedSeconds: 180,
      totalKeystrokes: 250,
      errorCount: 30,
      clustersCompleted: 60,
      timestamp: 3000,
    },
  ];

  const summary = summarizePastExams(sessions, 'competitive');
  assert.equal(summary.attempts, 2);
  assert.equal(summary.bestWpm, 38);
  assert.equal(summary.bestAccuracy, 95);
  assert.equal(summary.passedCount, 1);
  assert.equal(formatExamClock(185, 'km'), '03:05');
});

test('filterPreExamSets partitions all 12 exam papers cleanly across Khmer, Bilingual, and English', () => {
  assert.ok(PRE_EXAM_SETS.length >= 12);
  const all = filterPreExamSets(PRE_EXAM_SETS, 'all');
  const kmOnly = filterPreExamSets(PRE_EXAM_SETS, 'km');
  const bilingual = filterPreExamSets(PRE_EXAM_SETS, 'bilingual');
  const enOnly = filterPreExamSets(PRE_EXAM_SETS, 'en');

  assert.equal(all.length, PRE_EXAM_SETS.length);
  assert.ok(kmOnly.length >= 6);
  assert.ok(bilingual.length >= 3);
  assert.ok(enOnly.length >= 2);
  assert.equal(kmOnly.length + bilingual.length + enOnly.length, all.length);
  assert.ok(bilingual.every((s) => isBilingualExamSet(s)));
});

test('All Pre-Exam sets have sequential paper numbers and 100% mapped NiDA/QWERTY keystrokes', () => {
  const seenIds = new Set<string>();
  PRE_EXAM_SETS.forEach((exam, idx) => {
    assert.equal(exam.paperNumber, idx + 1, `Expected sequential paperNumber ${idx + 1} for ${exam.id}`);
    assert.equal(seenIds.has(exam.id), false, `Duplicate exam id ${exam.id}`);
    seenIds.add(exam.id);
    assert.ok(exam.id.startsWith('exam-'), `Exam ID must start with exam-: ${exam.id}`);
    const clusters = segmentKhmerClusters(exam.text);
    assert.ok(clusters.length >= 40, `Exam ${exam.id} must be rich enough for an exam`);

    for (let i = 0; i < exam.text.length; i++) {
      const ch = exam.text[i];
      const prev = i > 0 ? exam.text[i - 1] : undefined;
      const next = i + 1 < exam.text.length ? exam.text[i + 1] : '';
      const isEnglishRun =
        exam.keyboardLang === 'en' ||
        /^[A-Za-z0-9]$/.test(ch) ||
        (/^[\x21-\x7E]$/.test(ch) &&
          ((prev && /^[A-Za-z0-9]$/.test(prev)) || /^[A-Za-z0-9]$/.test(next)));

      const hint = findNextKeystrokeHint(
        exam.text.slice(i),
        prev,
        isEnglishRun ? 'en' : 'km',
        'km'
      );
      assert.ok(hint !== null, `No hint for char '${ch}' in ${exam.id} at index ${i}`);
      assert.notEqual(
        hint.code,
        '',
        `Unmapped char '${ch}' (U+${ch.codePointAt(0)?.toString(16).toUpperCase()}) in ${exam.id} at index ${i}`
      );
    }
  });
});

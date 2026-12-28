import test from 'node:test';
import assert from 'node:assert/strict';
import { OFFICE_BOOKS } from '../data/officeBooks';
import {
  computeBookProgress,
  filterBookChapters,
  searchAllOfficeBooks,
  toggleChapterCompletion,
} from './officeBooks';

test('office books include Word, Excel, and PowerPoint with 6 chapters each', () => {
  const ids = OFFICE_BOOKS.map((b) => b.id);
  assert.deepEqual(ids, ['word', 'excel', 'powerpoint']);
  for (const book of OFFICE_BOOKS) {
    assert.equal(book.chapters.length, 6, `${book.id} should have 6 chapters`);
    for (const chapter of book.chapters) {
      assert.ok(chapter.sections.length > 0, `${chapter.id} needs sections`);
      assert.ok(chapter.quiz.length > 0, `${chapter.id} needs quiz questions`);
    }
  }
});

test('toggleChapterCompletion adds and removes chapter IDs cleanly', () => {
  const first = toggleChapterCompletion([], 'word-ch1');
  assert.deepEqual(first, ['word-ch1']);
  const second = toggleChapterCompletion(first, 'excel-ch3');
  assert.deepEqual(second, ['word-ch1', 'excel-ch3']);
  const removed = toggleChapterCompletion(second, 'word-ch1');
  assert.deepEqual(removed, ['excel-ch3']);
});

test('computeBookProgress calculates exact percentage per book', () => {
  const excel = OFFICE_BOOKS.find((b) => b.id === 'excel')!;
  const stats = computeBookProgress(excel, ['excel-ch1', 'excel-ch2', 'excel-ch3', 'word-ch1']);
  assert.equal(stats.completed, 3);
  assert.equal(stats.total, 6);
  assert.equal(stats.percent, 50);
});

test('filterBookChapters matches Excel formulas and Khmer headings', () => {
  const excel = OFFICE_BOOKS.find((b) => b.id === 'excel')!;
  const vlookup = filterBookChapters(excel, 'VLOOKUP');
  assert.equal(vlookup.length, 1);
  assert.equal(vlookup[0].id, 'excel-ch4');

  const khmer = filterBookChapters(excel, 'ក្រាហ្វ');
  assert.ok(khmer.some((ch) => ch.id === 'excel-ch5'));
});

test('searchAllOfficeBooks finds chapters across multiple books', () => {
  const results = searchAllOfficeBooks(OFFICE_BOOKS, 'PDF');
  assert.ok(results.length >= 2);
  assert.ok(results.some((r) => r.book.id === 'word'));
  assert.ok(results.some((r) => r.book.id === 'powerpoint'));
});

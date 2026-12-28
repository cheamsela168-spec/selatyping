import { OfficeBook, OfficeChapter } from '../data/officeBooks';

const PROGRESS_STORAGE_KEY = 'sastratype_office_books_progress_v1';

export interface BookProgressStats {
  completed: number;
  total: number;
  percent: number;
}

export function loadCompletedChapterIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveCompletedChapterIds(ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function toggleChapterCompletion(completedIds: string[], chapterId: string): string[] {
  const set = new Set(completedIds);
  if (set.has(chapterId)) {
    set.delete(chapterId);
  } else {
    set.add(chapterId);
  }
  return Array.from(set);
}

export function computeBookProgress(book: OfficeBook, completedIds: string[]): BookProgressStats {
  const set = new Set(completedIds);
  const total = book.chapters.length;
  const completed = book.chapters.filter((ch) => set.has(ch.id)).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
}

export function filterBookChapters(book: OfficeBook, query: string): OfficeChapter[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return book.chapters;

  return book.chapters.filter((ch) => {
    const haystacks = [
      ch.titleKm,
      ch.titleEn,
      ch.summaryKm,
      ch.summaryEn,
      ch.exerciseKm,
      ch.exerciseEn,
      ...ch.sections.flatMap((s) => [
        s.headingKm,
        s.headingEn,
        s.bodyKm,
        s.bodyEn,
        s.tipKm || '',
        s.tipEn || '',
      ]),
      ...(ch.shortcuts || []).flatMap((sc) => [sc.keys, sc.actionKm, sc.actionEn]),
      ...(ch.formulas || []).flatMap((f) => [
        f.formula,
        f.labelKm,
        f.labelEn,
        f.exampleKm,
        f.exampleEn,
      ]),
    ];
    return haystacks.some((item) => item.toLowerCase().includes(needle));
  });
}

export function searchAllOfficeBooks(
  books: OfficeBook[],
  query: string
): { book: OfficeBook; chapter: OfficeChapter }[] {
  const needle = query.trim();
  if (!needle) return [];
  const results: { book: OfficeBook; chapter: OfficeChapter }[] = [];
  for (const book of books) {
    for (const chapter of filterBookChapters(book, needle)) {
      results.push({ book, chapter });
    }
  }
  return results;
}

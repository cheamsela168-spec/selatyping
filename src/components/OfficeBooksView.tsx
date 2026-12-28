import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  FunctionSquare,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Presentation,
  Printer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EXCEL_FORMULAS } from '../data/excelFormulas';
import { OFFICE_BOOKS, OfficeBook, OfficeBookId } from '../data/officeBooks';
import { OFFICE_SHORTCUTS } from '../data/officeShortcuts';
import { OFFICE_TEMPLATES } from '../data/officeTemplates';
import { UiLanguage } from '../types/typing';
import {
  computeBookProgress,
  loadCompletedChapterIds,
  saveCompletedChapterIds,
  searchAllOfficeBooks,
  toggleChapterCompletion,
} from '../utils/officeBooks';
import { printElementById } from '../utils/printHelper';
import { ExcelFormulasSection } from './ExcelFormulasSection';
import { OfficeShortcutsSection } from './OfficeShortcutsSection';
import { OfficeTemplatesSection } from './OfficeTemplatesSection';

interface OfficeBooksViewProps {
  uiLang: UiLanguage;
}

const BOOK_STYLES: Record<
  OfficeBook['accent'],
  {
    activeCard: string;
    iconBox: string;
    badge: string;
    progressBar: string;
    activeChapter: string;
    accentBtn: string;
    tipBox: string;
  }
> = {
  blue: {
    activeCard:
      'border-blue-500 bg-blue-50/70 ring-2 ring-blue-100 dark:border-blue-500/80 dark:bg-blue-950/35 dark:ring-blue-900/50',
    iconBox: 'bg-blue-600 text-white dark:bg-blue-500',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300',
    progressBar: 'bg-blue-600 dark:bg-blue-400',
    activeChapter:
      'bg-blue-50 text-blue-800 border-blue-200 font-semibold dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/80',
    accentBtn:
      'bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-500',
    tipBox:
      'border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-800/70 dark:bg-blue-950/35 dark:text-blue-100',
  },
  emerald: {
    activeCard:
      'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-100 dark:border-emerald-500/80 dark:bg-emerald-950/35 dark:ring-emerald-900/50',
    iconBox: 'bg-emerald-600 text-white dark:bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
    progressBar: 'bg-emerald-600 dark:bg-emerald-400',
    activeChapter:
      'bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/80',
    accentBtn:
      'bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500',
    tipBox:
      'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/35 dark:text-emerald-100',
  },
  orange: {
    activeCard:
      'border-orange-500 bg-orange-50/70 ring-2 ring-orange-100 dark:border-orange-500/80 dark:bg-orange-950/35 dark:ring-orange-900/50',
    iconBox: 'bg-orange-600 text-white dark:bg-orange-500',
    badge: 'bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300',
    progressBar: 'bg-orange-600 dark:bg-orange-400',
    activeChapter:
      'bg-orange-50 text-orange-800 border-orange-200 font-semibold dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/80',
    accentBtn:
      'bg-orange-600 hover:bg-orange-700 text-white dark:bg-orange-600 dark:hover:bg-orange-500',
    tipBox:
      'border-orange-200 bg-orange-50/70 text-orange-950 dark:border-orange-800/70 dark:bg-orange-950/35 dark:text-orange-100',
  },
};

function renderBookIcon(id: OfficeBookId, className = 'h-5 w-5') {
  switch (id) {
    case 'word':
      return <FileText className={className} />;
    case 'excel':
      return <FileSpreadsheet className={className} />;
    case 'powerpoint':
      return <Presentation className={className} />;
  }
}

export const OfficeBooksView: React.FC<OfficeBooksViewProps> = ({ uiLang }) => {
  const km = uiLang === 'km';
  const [viewMode, setViewMode] = useState<'books' | 'templates' | 'formulas' | 'shortcuts'>('books');
  const [selectedBookId, setSelectedBookId] = useState<OfficeBookId>('word');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(OFFICE_BOOKS[0].chapters[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedChapterIds());
  const [copiedFormula, setCopiedFormula] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const activeBook = useMemo(
    () => OFFICE_BOOKS.find((b) => b.id === selectedBookId) || OFFICE_BOOKS[0],
    [selectedBookId]
  );

  const activeChapterIndex = useMemo(() => {
    const idx = activeBook.chapters.findIndex((ch) => ch.id === selectedChapterId);
    return idx >= 0 ? idx : 0;
  }, [activeBook, selectedChapterId]);

  const activeChapter = activeBook.chapters[activeChapterIndex];
  const style = BOOK_STYLES[activeBook.accent];
  const isChapterDone = completedIds.includes(activeChapter.id);

  const searchResults = useMemo(
    () => searchAllOfficeBooks(OFFICE_BOOKS, searchQuery),
    [searchQuery]
  );

  const totalChaptersAll = useMemo(
    () => OFFICE_BOOKS.reduce((acc, b) => acc + b.chapters.length, 0),
    []
  );
  const totalCompletedAll = useMemo(() => {
    const validIds = new Set(OFFICE_BOOKS.flatMap((b) => b.chapters.map((c) => c.id)));
    return completedIds.filter((id) => validIds.has(id)).length;
  }, [completedIds]);

  const handleSelectBook = (book: OfficeBook) => {
    setSelectedBookId(book.id);
    setSelectedChapterId(book.chapters[0].id);
  };

  const handleOpenSearchResult = (book: OfficeBook, chapterId: string) => {
    setSelectedBookId(book.id);
    setSelectedChapterId(chapterId);
    setSearchQuery('');
  };

  const handleToggleComplete = (chapterId: string) => {
    setCompletedIds((prev) => {
      const next = toggleChapterCompletion(prev, chapterId);
      saveCompletedChapterIds(next);
      return next;
    });
  };

  const handleCopyFormula = async (formula: string) => {
    try {
      await navigator.clipboard.writeText(formula);
      setCopiedFormula(formula);
      window.setTimeout(() => {
        setCopiedFormula((curr) => (curr === formula ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleNextChapter = () => {
    if (activeChapterIndex < activeBook.chapters.length - 1) {
      setSelectedChapterId(activeBook.chapters[activeChapterIndex + 1].id);
      return;
    }
    const bookIdx = OFFICE_BOOKS.findIndex((b) => b.id === activeBook.id);
    if (bookIdx < OFFICE_BOOKS.length - 1) {
      const nextBook = OFFICE_BOOKS[bookIdx + 1];
      setSelectedBookId(nextBook.id);
      setSelectedChapterId(nextBook.chapters[0].id);
    }
  };

  const handlePrevChapter = () => {
    if (activeChapterIndex > 0) {
      setSelectedChapterId(activeBook.chapters[activeChapterIndex - 1].id);
    }
  };

  const isLastChapterOfAll =
    activeBook.id === 'powerpoint' && activeChapterIndex === activeBook.chapters.length - 1;

  return (
    <div className="font-khmer-ui space-y-6">
      {/* Library Header + Global Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-end sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <BookOpen className="h-4 w-4" />
            <span>{km ? 'បណ្ណាល័យសិក្សាដោយខ្លួនឯង' : 'Self-Study Library'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">
              {km
                ? `បានសិក្សា ${totalCompletedAll}/${totalChaptersAll} ជំពូក`
                : `${totalCompletedAll}/${totalChaptersAll} chapters done`}
            </span>
          </div>
          <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
            {km
              ? 'សៀវភៅ Microsoft Word, Excel & PowerPoint'
              : 'Microsoft Word, Excel & PowerPoint Handbooks'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {km
              ? 'មេរៀនសង្ខេបងាយយល់ រូបមន្ត Excel គ្រាប់ចុចកាត់ លំហាត់អនុវត្ត និងគំរូឯកសារ .docx/.xlsx/.pptx ទាញយកបានភ្លាមៗ។'
              : 'Clear bilingual guides, copyable Excel formulas, shortcuts, quizzes, and downloadable .docx/.xlsx/.pptx files.'}
          </p>

          <div
            role="tablist"
            aria-label={km ? 'ផ្នែកសិក្សា Office' : 'Office study mode'}
            className="mt-4 inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'books'}
              onClick={() => setViewMode('books')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'books'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{km ? 'សៀវភៅមេរៀន (18)' : 'Handbooks (18)'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'templates'}
              onClick={() => setViewMode('templates')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'templates'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {km
                  ? `គំរូឯកសារ (${OFFICE_TEMPLATES.length})`
                  : `Templates (${OFFICE_TEMPLATES.length})`}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'formulas'}
              onClick={() => setViewMode('formulas')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'formulas'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-700 dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <FunctionSquare className="h-3.5 w-3.5" />
              <span>
                {km
                  ? `និយមន័យរូបមន្ត Excel (${EXCEL_FORMULAS.length})`
                  : `Excel Formulas (${EXCEL_FORMULAS.length})`}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'shortcuts'}
              onClick={() => setViewMode('shortcuts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'shortcuts'
                  ? 'bg-white text-amber-700 shadow-xs dark:bg-slate-700 dark:text-amber-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span>
                {km
                  ? `គ្រាប់ចុចកាត់ (${OFFICE_SHORTCUTS.length})`
                  : `Shortcuts (${OFFICE_SHORTCUTS.length})`}
              </span>
            </button>
          </div>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value.trim() && viewMode !== 'books') setViewMode('books');
            }}
            placeholder={
              km ? 'ស្វែងរកមេរៀន រូបមន្ត ឬ Shortcut...' : 'Search topics, formulas, shortcuts...'
            }
            aria-label={km ? 'ស្វែងរកក្នុងសៀវភៅ Office' : 'Search Office books'}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:bg-slate-800"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={km ? 'លុបការស្វែងរក' : 'Clear search'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {viewMode === 'templates' ? (
        <OfficeTemplatesSection uiLang={uiLang} />
      ) : viewMode === 'formulas' ? (
        <ExcelFormulasSection uiLang={uiLang} />
      ) : viewMode === 'shortcuts' ? (
        <OfficeShortcutsSection uiLang={uiLang} />
      ) : (
        <>

      {/* Live Search Results Panel */}
      {searchQuery.trim() && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {km
              ? `លទ្ធផលស្វែងរក (${searchResults.length})`
              : `Search results (${searchResults.length})`}
          </div>
          {searchResults.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {km
                ? 'រកមិនឃើញមេរៀនដែលត្រូវនឹងពាក្យស្វែងរកនេះទេ។'
                : 'No matching chapters found.'}
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map(({ book, chapter }) => {
                const st = BOOK_STYLES[book.accent];
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => handleOpenSearchResult(book, chapter.id)}
                    className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-blue-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-blue-500/60 dark:hover:bg-slate-800"
                  >
                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${st.badge}`}>
                      {book.shortName} · {km ? `ជំពូក ${chapter.order}` : `Ch. ${chapter.order}`}
                    </span>
                    <span className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {km ? chapter.titleKm : chapter.titleEn}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {km ? chapter.summaryKm : chapter.summaryEn}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3-Book Shelf Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {OFFICE_BOOKS.map((book) => {
          const st = BOOK_STYLES[book.accent];
          const progress = computeBookProgress(book, completedIds);
          const isActive = book.id === activeBook.id;
          return (
            <button
              key={book.id}
              type="button"
              onClick={() => handleSelectBook(book)}
              aria-pressed={isActive}
              className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                isActive
                  ? st.activeCard
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs ${st.iconBox}`}>
                  {renderBookIcon(book.id, 'h-5 w-5')}
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {km ? `${book.chapters.length} ជំពូក` : `${book.chapters.length} chapters`}
                </span>
              </div>
              <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                {km ? book.titleKm : book.titleEn}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {km ? book.subtitleKm : book.subtitleEn}
              </p>
              <div className="mt-4 w-full">
                <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span>{km ? book.levelKm : book.levelEn}</span>
                  <span className="tabular-nums">{progress.percent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${st.progressBar}`}
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Reader: Left Chapter List + Right Study Canvas */}
      <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
        {/* Left Sidebar TOC */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:sticky lg:top-20 lg:self-start dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${style.iconBox}`}>
              {renderBookIcon(activeBook.id, 'h-4 w-4')}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                {activeBook.shortName}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {km ? 'មាតិកាជំពូក' : 'Chapters'}
              </div>
            </div>
          </div>

          <nav aria-label={km ? 'មាតិកាសៀវភៅ' : 'Book chapters'} className="space-y-1.5">
            {activeBook.chapters.map((chapter) => {
              const isSelected = chapter.id === activeChapter.id;
              const done = completedIds.includes(chapter.id);
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setSelectedChapterId(chapter.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? style.activeChapter
                      : 'border-transparent text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : isSelected
                        ? `${style.iconBox}`
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" /> : chapter.order}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs leading-snug font-medium">
                      {km ? chapter.titleKm : chapter.titleEn}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-slate-400 dark:text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span>
                        {km ? `${chapter.readMinutes} នាទី` : `${chapter.readMinutes} min`}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Reader Article */}
        <article
          id="printable-office-chapter"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900"
        >
          {/* Chapter Top Bar */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${style.badge}`}>
                  {activeBook.shortName} ·{' '}
                  {km ? `ជំពូកទី ${activeChapter.order}` : `Chapter ${activeChapter.order}`}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {km
                    ? `អានប្រហែល ${activeChapter.readMinutes} នាទី`
                    : `${activeChapter.readMinutes} min read`}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold leading-snug text-slate-900 sm:text-2xl dark:text-slate-100">
                {km ? activeChapter.titleKm : activeChapter.titleEn}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {km ? activeChapter.summaryKm : activeChapter.summaryEn}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 print:hidden">
              <button
                type="button"
                onClick={() =>
                  printElementById('printable-office-chapter', {
                    title: `${activeBook.shortName} - ${km ? activeChapter.titleKm : activeChapter.titleEn}`,
                    landscape: false,
                    uiLang,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{km ? 'បោះពុម្ព' : 'Print'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleComplete(activeChapter.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  isChapterDone
                    ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                    : style.accentBtn
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {isChapterDone
                    ? km
                      ? 'បានសិក្សារួច'
                      : 'Completed'
                    : km
                    ? 'សម្គាល់ថាបានសិក្សា'
                    : 'Mark Complete'}
                </span>
              </button>
            </div>
          </div>

          {/* Core Teaching Sections */}
          <div className="mt-6 space-y-6">
            {activeChapter.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {km ? section.headingKm : section.headingEn}
                </h3>
                <p className="text-sm leading-[1.85] text-slate-700 dark:text-slate-300">
                  {km ? section.bodyKm : section.bodyEn}
                </p>

                {((km ? section.stepsKm : section.stepsEn) || []).length > 0 && (
                  <ol className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                    {(km ? section.stepsKm : section.stepsEn)!.map((step, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${style.iconBox}`}>
                          {sIdx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {(km ? section.tipKm : section.tipEn) && (
                  <div className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${style.tipBox}`}>
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <span className="font-semibold">
                        {km ? 'គន្លឹះសំខាន់៖ ' : 'Pro Tip: '}
                      </span>
                      <span>{km ? section.tipKm : section.tipEn}</span>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Copyable Excel Formulas */}
            {activeChapter.formulas && activeChapter.formulas.length > 0 && (
              <section className="space-y-3 pt-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                  <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{km ? 'រូបមន្ត Excel សំខាន់ៗ (ចុច Copy បាន)' : 'Key Excel Formulas'}</span>
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeChapter.formulas.map((item) => {
                    const isCopied = copiedFormula === item.formula;
                    return (
                      <div
                        key={item.formula}
                        className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/30"
                      >
                        <div>
                          <div className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                            {km ? item.labelKm : item.labelEn}
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 dark:border-emerald-800/80 dark:bg-slate-900">
                            <code className="truncate font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                              {item.formula}
                            </code>
                            <button
                              type="button"
                              onClick={() => handleCopyFormula(item.formula)}
                              aria-label={`${km ? 'ចម្លងរូបមន្ត' : 'Copy formula'} ${item.formula}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-200 dark:bg-emerald-900/70 dark:text-emerald-200 dark:hover:bg-emerald-800"
                            >
                              {isCopied ? (
                                <>
                                  <ClipboardCheck className="h-3 w-3" />
                                  <span>{km ? 'បានចម្លង' : 'Copied'}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            {km ? item.exampleKm : item.exampleEn}
                          </p>
                        </div>
                        <div className="mt-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          {km ? 'លទ្ធផល៖ ' : 'Output: '}
                          {km ? item.resultKm : item.resultEn}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Keyboard Shortcuts Table */}
            {activeChapter.shortcuts && activeChapter.shortcuts.length > 0 && (
              <section className="space-y-3 pt-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                  <Keyboard className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  <span>{km ? 'គ្រាប់ចុចកាត់ (Shortcuts)' : 'Keyboard Shortcuts'}</span>
                </h3>
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <tr>
                        <th className="px-4 py-2.5 w-44">{km ? 'គ្រាប់ចុច' : 'Keys'}</th>
                        <th className="px-4 py-2.5">{km ? 'មុខងារ' : 'Action'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeChapter.shortcuts.map((sc) => (
                        <tr key={sc.keys} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                          <td className="px-4 py-2.5">
                            <kbd className="inline-block rounded-md border border-slate-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 shadow-[0_1px_0_0_rgba(148,163,184,0.4)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_1px_0_0_rgba(15,23,42,0.8)]">
                              {sc.keys}
                            </kbd>
                          </td>
                          <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                            {km ? sc.actionKm : sc.actionEn}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Hands-on Practice Exercise */}
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/30">
              <div className="text-xs font-bold uppercase tracking-wide text-amber-900 dark:text-amber-300">
                {km ? 'លំហាត់អនុវត្តផ្ទាល់' : 'Hands-On Exercise'}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-950 dark:text-amber-100">
                {km ? activeChapter.exerciseKm : activeChapter.exerciseEn}
              </p>
            </section>

            {/* Quick Interactive Self-Check Quiz */}
            <section className="space-y-3 pt-2 print:hidden">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                <HelpCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>{km ? 'សំណួរសាកល្បងចំណេះដឹង' : 'Quick Self-Check'}</span>
              </h3>
              <div className="space-y-3">
                {activeChapter.quiz.map((q) => {
                  const chosen = quizAnswers[q.id];
                  const hasAnswered = typeof chosen === 'number';
                  const isCorrect = chosen === q.correctIndex;
                  const options = km ? q.optionsKm : q.optionsEn;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/50"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {km ? q.questionKm : q.questionEn}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {options.map((opt, oIdx) => {
                          let btnClass =
                            'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-slate-800';
                          if (hasAnswered) {
                            if (oIdx === q.correctIndex) {
                              btnClass =
                                'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold dark:border-emerald-500/80 dark:bg-emerald-950/60 dark:text-emerald-300';
                            } else if (oIdx === chosen) {
                              btnClass =
                                'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/80 dark:bg-rose-950/50 dark:text-rose-300';
                            } else {
                              btnClass =
                                'border-slate-200 bg-white/60 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${btnClass}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {hasAnswered && (
                        <p
                          className={`mt-2.5 text-xs font-medium ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect
                            ? km
                              ? 'ត្រឹមត្រូវ! '
                              : 'Correct! '
                            : km
                            ? 'សាកម្តងទៀត! '
                            : 'Not quite — '}
                          {km ? q.explanationKm : q.explanationEn}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Chapter Navigation Footer */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 print:hidden dark:border-slate-800">
            <button
              type="button"
              disabled={activeChapterIndex === 0}
              onClick={handlePrevChapter}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{km ? 'ជំពូកមុន' : 'Previous'}</span>
            </button>

            <button
              type="button"
              disabled={isLastChapterOfAll}
              onClick={handleNextChapter}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${style.accentBtn}`}
            >
              <span>
                {activeChapterIndex < activeBook.chapters.length - 1
                  ? km
                    ? 'ជំពូកបន្ទាប់'
                    : 'Next Chapter'
                  : isLastChapterOfAll
                  ? km
                    ? 'បានបញ្ចប់គ្រប់សៀវភៅ'
                    : 'All Books Finished'
                  : km
                  ? 'ទៅសៀវភៅបន្ទាប់'
                  : 'Next Book'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>
      </div>
        </>
      )}
    </div>
  );
};

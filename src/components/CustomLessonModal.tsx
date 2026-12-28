import React, { useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { KeyboardLanguage, Lesson, UiLanguage } from '../types/typing';
import { segmentKhmerClusters } from '../utils/khmerSegmenter';

interface CustomLessonModalProps {
  uiLang: UiLanguage;
  initialLesson?: Lesson | null;
  onClose: () => void;
  onSaveAndPractice: (lesson: Lesson) => void;
  onSaveOnly?: (lesson: Lesson) => void;
}

const STARTER_TEMPLATES: {
  label: string;
  labelKm: string;
  lang: KeyboardLanguage;
  title: string;
  titleKm: string;
  text: string;
}[] = [
  {
    label: 'School Essay (Khmer)',
    labelKm: 'តែងសេចក្តី (ខ្មែរ)',
    lang: 'km',
    title: 'Importance of Education',
    titleKm: 'សារៈសំខាន់នៃការអប់រំ',
    text: 'ការអប់រំគឺជាគ្រឹះដ៏រឹងមាំសម្រាប់ការអភិវឌ្ឍធនធានមនុស្ស និងសង្គមជាតិ។ សិស្សានុសិស្សត្រូវខិតខំប្រឹងប្រែងសិក្សារៀនសូត្រ និងហ្វឹកហាត់ជំនាញជាប្រចាំ។',
  },
  {
    label: 'Khmer Proverbs',
    labelKm: 'សុភាសិតខ្មែរ',
    lang: 'km',
    title: 'Traditional Proverbs',
    titleKm: 'សុភាសិតបុរាណខ្មែរ',
    text: 'សំណាបយោងដី ស្រីយោងប្រុស។ ទឹកត្រជាក់ត្រីកុំ។ ចេះឯងឱ្យក្រែងចេះគេ។ ធ្វើស្រែទាន់ក្ដៅដី ចង់ស្រីទាន់ក្ដៅចិត្ត។',
  },
  {
    label: 'Subscript Coeng Drill',
    labelKm: 'លំហាត់ផ្ញើជើង',
    lang: 'km',
    title: 'Coeng Practice Set',
    titleKm: 'លំហាត់ពាក្យផ្ញើជើង',
    text: 'ខ្ញុំ ស្អាត ប្រទេស ក្រសួង សិស្សានុសិស្ស អក្សរសាស្ត្រ វិទ្យាសាស្ត្រ ព្រះរាជាណាចក្រ ប្រជាពលរដ្ឋ មិត្តភក្តិ។',
  },
  {
    label: 'English Fluency',
    labelKm: 'អត្ថបទអង់គ្លេស',
    lang: 'en',
    title: 'English Study & Technology',
    titleKm: 'អត្ថបទអង់គ្លេសបច្ចេកវិទ្យា',
    text: 'Consistent daily practice builds strong typing fluency. Keep your wrists relaxed and let your eyes follow the words ahead.',
  },
  {
    label: 'Bilingual Paragraph',
    labelKm: 'អត្ថបទពីរភាសា',
    lang: 'km',
    title: 'Bilingual Khmer & English',
    titleKm: 'អត្ថបទពីរភាសា ខ្មែរ និងអង់គ្លេស',
    text: 'សិស្សានុសិស្សត្រូវចេះជំនាញ Unicode និង Computer Science ដើម្បីត្រៀមខ្លួនសម្រាប់យុគសម័យ Digital នៅ Cambodia។',
  },
];

/**
 * Strips invisible zero-width spaces (U+200B), zero-width non-joiners,
 * tabs, and redundant spaces/newlines common in copied documents.
 */
function normalizePastedText(raw: string): string {
  return raw
    .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export const CustomLessonModal: React.FC<CustomLessonModalProps> = ({
  uiLang,
  initialLesson,
  onClose,
  onSaveAndPractice,
  onSaveOnly,
}) => {
  const km = uiLang === 'km';
  const [titleKm, setTitleKm] = useState<string>(
    initialLesson?.titleKm || 'អត្ថបទអនុវត្តផ្ទាល់ខ្លួន'
  );
  const [title, setTitle] = useState<string>(
    initialLesson?.title || 'Custom Bilingual Practice'
  );
  const [difficulty, setDifficulty] = useState<Lesson['difficulty']>(
    initialLesson?.difficulty || 'Intermediate'
  );
  const [targetWpm, setTargetWpm] = useState<number>(initialLesson?.targetWpm || 25);
  const [text, setText] = useState<string>(
    initialLesson?.text ||
      'សួស្តីសិស្សានុសិស្ស! សូមបញ្ចូល ឬបិទភ្ជាប់អត្ថបទភាសាខ្មែរ ឬភាសាអង់គ្លេសនៅទីនេះ ដើម្បីហ្វឹកហាត់វាយឱ្យបានលឿន និងត្រឹមត្រូវ។'
  );
  const [error, setError] = useState<string | null>(null);

  const cleanedPreview = useMemo(() => normalizePastedText(text), [text]);
  const stats = useMemo(() => {
    const clusters = segmentKhmerClusters(cleanedPreview);
    const coengCount = (cleanedPreview.match(/\u17D2/g) || []).length;
    const hasKhmer = /[\u1780-\u17FF]/.test(cleanedPreview);
    const hasLatin = /[A-Za-z]/.test(cleanedPreview);
    const detectedLang: KeyboardLanguage = !hasKhmer && hasLatin ? 'en' : 'km';
    const uniqueFocus = Array.from(
      new Set(
        Array.from(cleanedPreview).filter(
          (ch) => /[\u1780-\u17FFA-Za-z]/.test(ch) && ch !== ' '
        )
      )
    ).slice(0, 8);
    return {
      clusterCount: clusters.length,
      keystrokeCount: cleanedPreview.length,
      coengCount,
      hasKhmer,
      hasLatin,
      detectedLang,
      focusKeys: uniqueFocus.length > 0 ? uniqueFocus : ['ក', 'ស', '្'],
    };
  }, [cleanedPreview]);

  const buildLessonObject = (): Lesson | null => {
    if (!cleanedPreview || cleanedPreview.length < 2) {
      setError(
        km
          ? 'សូមបញ្ចូល ឬបិទភ្ជាប់យ៉ាងតិច ២ តួអក្សរ (ខ្មែរ ឬអង់គ្លេស) ដើម្បីហ្វឹកហាត់។'
          : 'Please enter or paste at least 2 characters (Khmer or English) to practice.'
      );
      return null;
    }
    const now = Date.now();
    const isMixed = stats.hasKhmer && stats.hasLatin;
    const description =
      stats.detectedLang === 'en'
        ? `${stats.clusterCount} English characters`
        : isMixed
        ? `${stats.clusterCount} bilingual syllables · ${stats.coengCount} Coeng`
        : `${stats.clusterCount} Khmer syllables · ${stats.coengCount} subscript Coeng strokes`;

    const descriptionKm =
      stats.detectedLang === 'en'
        ? `${stats.clusterCount} តួអក្សរអង់គ្លេស`
        : isMixed
        ? `${stats.clusterCount} ព្យាង្គពីរភាសា · ${stats.coengCount} ជើងព្យញ្ជនៈ`
        : `${stats.clusterCount} ព្យាង្គខ្មែរ · ${stats.coengCount} ជើងព្យញ្ជនៈ`;

    return {
      id: initialLesson?.id || `custom_${now}`,
      unitId: stats.detectedLang === 'en' ? 'english' : 'fluency',
      unitTitle: 'Custom Teacher / Student Lesson',
      unitTitleKm: 'មេរៀនបង្កើតដោយខ្លួនឯង',
      order: initialLesson?.order || 0,
      title: title.trim() || 'Custom Practice',
      titleKm: titleKm.trim() || 'អត្ថបទអនុវត្តផ្ទាល់ខ្លួន',
      description,
      descriptionKm,
      difficulty,
      keyboardLang: stats.detectedLang,
      focusKeys: stats.focusKeys,
      targetWpm: Math.max(10, Math.min(100, targetWpm)),
      text: cleanedPreview,
    };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-lesson-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] dark:bg-slate-950/70"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="custom-lesson-modal-title"
              className="font-khmer-ui text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {initialLesson
                ? km
                  ? 'កែសម្រួលមេរៀនផ្ទាល់ខ្លួន'
                  : 'Edit Custom Lesson'
                : km
                ? 'បង្កើត ឬបិទភ្ជាប់អត្ថបទផ្ទាល់ខ្លួន'
                : 'Create or Paste Custom Lesson'}
            </h2>
            <p className="font-khmer-ui mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {km
                ? 'គ្រូបង្រៀន និងសិស្សអាចបញ្ចូលអត្ថបទខ្មែរ អង់គ្លេស ឬពីរភាសារួមគ្នា រួចរក្សាទុកក្នុងកម្មវិធី។'
                : 'Teachers and students can paste Khmer Unicode, English, or bilingual paragraphs saved locally.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="mt-4 space-y-4">
          {/* Quick Templates */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-khmer-ui text-slate-500 dark:text-slate-400">
              {km ? 'គំរូរហ័ស៖' : 'Quick Starter:'}
            </span>
            {STARTER_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setTitle(tpl.title);
                  setTitleKm(tpl.titleKm);
                  setText(tpl.text);
                  setError(null);
                }}
                className="font-khmer-ui rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500/60 dark:hover:bg-slate-700 dark:hover:text-sky-300"
              >
                {km ? tpl.labelKm : tpl.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-title-km" className="font-khmer-ui mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'ចំណងជើងខ្មែរ' : 'Khmer Title'}
              </label>
              <input
                id="custom-title-km"
                type="text"
                value={titleKm}
                onChange={(e) => setTitleKm(e.target.value)}
                placeholder="ឧ. អត្ថបទអនុវត្តថ្នាក់ទី ៨"
                className="font-khmer-ui w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
              />
            </div>

            <div>
              <label htmlFor="custom-title-en" className="font-khmer-ui mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'ចំណងជើងអង់គ្លេស / ថ្នាក់' : 'Lesson Label (English / Class)'}
              </label>
              <input
                id="custom-title-en"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Grade 8 Reading Drill"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="custom-difficulty" className="font-khmer-ui mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'កម្រិតលំបាក' : 'Difficulty'}
              </label>
              <select
                id="custom-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Lesson['difficulty'])}
                className="font-khmer-ui w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
              >
                <option value="Beginner">{km ? 'កម្រិតដំបូង (Beginner)' : 'Beginner'}</option>
                <option value="Intermediate">{km ? 'មធ្យម (Intermediate)' : 'Intermediate'}</option>
                <option value="Advanced">{km ? 'កម្រិតខ្ពស់ (Advanced)' : 'Advanced'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="custom-target-wpm" className="font-khmer-ui mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'ល្បឿនគោលដៅ (WPM)' : 'Target Speed (WPM)'}
              </label>
              <input
                id="custom-target-wpm"
                type="number"
                min={10}
                max={100}
                value={targetWpm}
                onChange={(e) => setTargetWpm(Number(e.target.value) || 25)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-medium text-slate-800 tabular-nums focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="custom-khmer-text" className="font-khmer-ui text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'អត្ថបទខ្មែរ ឬអង់គ្លេស' : 'Khmer / English Text or Paragraph'}
              </label>
              <button
                type="button"
                onClick={() => {
                  setText(normalizePastedText(text));
                  setError(null);
                }}
                className="font-khmer-ui inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline dark:text-sky-400"
              >
                <Sparkles className="h-3 w-3" />
                <span>{km ? 'សម្អាតចន្លោះអក្សរ' : 'Clean Pasted Spacing'}</span>
              </button>
            </div>
            <textarea
              id="custom-khmer-text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              rows={5}
              placeholder={
                km
                  ? 'បញ្ចូល ឬបិទភ្ជាប់អត្ថបទខ្មែរ ឬអង់គ្លេសនៅទីនេះ...'
                  : 'Enter or paste Khmer or English text here...'
              }
              className="font-khmer w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-lg leading-[1.7] text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
            />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                {stats.clusterCount} {km ? 'ព្យាង្គ/តួ' : 'tokens'} · {stats.keystrokeCount}{' '}
                {km ? 'គ្រាប់ចុច' : 'keystrokes'} · {stats.coengCount}{' '}
                {km ? 'ជើង (្)' : 'Coeng (្)'}
              </span>
              <span className="font-khmer-ui">
                {km
                  ? 'សម្អាតចន្លោះមើលមិនឃើញដោយស្វ័យប្រវត្តិ'
                  : 'Zero-width spaces are automatically cleaned on save.'}
              </span>
            </div>
          </div>

          {error && (
            <p className="font-khmer-ui text-xs font-medium text-red-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="font-khmer-ui rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {km ? 'បោះបង់' : 'Cancel'}
          </button>
          {onSaveOnly && (
            <button
              type="button"
              onClick={() => {
                const built = buildLessonObject();
                if (built) onSaveOnly(built);
              }}
              className="font-khmer-ui rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60"
            >
              {km ? 'រក្សាទុកក្នុងបណ្ណាល័យ' : 'Save to Library'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const built = buildLessonObject();
              if (built) onSaveAndPractice(built);
            }}
            className="font-khmer-ui rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {km ? 'រក្សាទុក & ចាប់ផ្តើមហ្វឹកហាត់' : 'Save & Start Practice'}
          </button>
        </div>
      </div>
    </div>
  );
};


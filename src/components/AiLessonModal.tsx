import React, { useMemo, useState } from 'react';
import { AlertCircle, Loader2, Sparkles, X } from 'lucide-react';
import { KeyboardLanguage, Lesson, UiLanguage } from '../types/typing';
import { segmentKhmerClusters } from '../utils/khmerSegmenter';

interface AiLessonModalProps {
  uiLang: UiLanguage;
  onClose: () => void;
  onSaveAndPractice: (lesson: Lesson) => void;
  onSaveOnly?: (lesson: Lesson) => void;
}

const TOPIC_SUGGESTIONS = [
  'Cambodian History & Angkor',
  'Digital Literacy for Students',
  'Khmer Proverbs & Ethics',
  'Nature & Mekong River',
  'Daily School Conversation',
  'Science & Innovation',
];

export const AiLessonModal: React.FC<AiLessonModalProps> = ({
  uiLang,
  onClose,
  onSaveAndPractice,
  onSaveOnly,
}) => {
  const km = uiLang === 'km';
  const [topic, setTopic] = useState<string>('Digital Literacy for Students');
  const [language, setLanguage] = useState<'km' | 'en' | 'bi'>('km');
  const [level, setLevel] = useState<Lesson['difficulty']>('Intermediate');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [focus, setFocus] = useState<'general' | 'coeng' | 'vowels' | 'proverbs' | 'capitals'>('general');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [generated, setGenerated] = useState<{
    titleKm: string;
    titleEn: string;
    description: string;
    text: string;
    targetWpm: number;
    keyboardLang?: KeyboardLanguage;
  } | null>(null);

  const stats = useMemo(() => {
    if (!generated) return null;
    const clusters = segmentKhmerClusters(generated.text);
    const coengCount = (generated.text.match(/\u17D2/g) || []).length;
    const focusKeys = Array.from(
      new Set(
        Array.from(generated.text).filter(
          (ch) => /[\u1780-\u17FFA-Za-z]/.test(ch) && ch !== ' '
        )
      )
    ).slice(0, 8);
    return {
      clusterCount: clusters.length,
      keystrokes: generated.text.length,
      coengCount,
      focusKeys: focusKeys.length > 0 ? focusKeys : ['ក', 'ស', '្'],
    };
  }, [generated]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = topic.trim();
    if (trimmed.length < 2) {
      setError(
        km
          ? 'សូមបញ្ចូលប្រធានបទយ៉ាងតិច ២ តួអក្សរ។'
          : 'Please enter a topic (at least 2 characters).'
      );
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/lessons/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: trimmed, level, length, focus, language }),
      });

      const data = (await response.json()) as {
        lesson?: {
          titleKm: string;
          titleEn: string;
          description: string;
          text: string;
          targetWpm: number;
          keyboardLang?: KeyboardLanguage;
        };
        error?: string;
      };

      if (!response.ok || !data.lesson) {
        throw new Error(data.error || (km ? 'មិនអាចបង្កើតមេរៀនបានទេ។' : 'Could not generate lesson.'));
      }

      setGenerated(data.lesson);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : km ? 'មានបញ្ហាក្នុងការបង្កើតមេរៀន។' : 'Unable to generate lesson right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const buildLesson = (): Lesson | null => {
    if (!generated || !stats) return null;
    const cleaned = generated.text.replace(/[\u200B\u200C\u200D\uFEFF]/g, '').trim();
    if (!cleaned) return null;
    const kbLang: KeyboardLanguage =
      generated.keyboardLang || (language === 'en' ? 'en' : 'km');
    return {
      id: `ai_${Date.now()}`,
      unitId: kbLang === 'en' ? 'english' : 'fluency',
      unitTitle: 'AI-Generated Lesson',
      unitTitleKm: 'មេរៀនបង្កើតដោយ AI',
      order: 0,
      title: generated.titleEn,
      titleKm: generated.titleKm,
      description: generated.description,
      difficulty: level,
      focusKeys: stats.focusKeys,
      targetWpm: generated.targetWpm,
      keyboardLang: kbLang,
      text: cleaned,
    };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-lesson-modal-title"
      className="font-khmer-ui fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] dark:bg-slate-950/70"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{km ? 'ស្ទូឌីយោបង្កើតមេរៀន AI' : 'AI Lesson Studio'}</span>
            </div>
            <h2
              id="ai-lesson-modal-title"
              className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {km ? 'បង្កើតមេរៀនវាយអក្សរដោយ AI' : 'Generate Typing Lesson with AI'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {km
                ? 'បង្កើតអត្ថបទអនុវត្តជាភាសាខ្មែរ អង់គ្លេស ឬទ្វេភាសា តាមប្រធានបទ និងកម្រិតសិក្សារបស់អ្នក។'
                : 'Create custom Khmer, English, or bilingual passages tailored to any topic and reading level.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={km ? 'បិទ' : 'Close AI lesson modal'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="mt-4 space-y-4">
          <div>
            <label htmlFor="ai-topic-input" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {km ? 'ប្រធានបទមេរៀន (Topic)' : 'Lesson Topic or Theme'}
            </label>
            <input
              id="ai-topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                km
                  ? 'ឧ. ប្រវត្តិប្រាសាទអង្គរវត្ត, បច្ចេកវិទ្យាឌីជីថល...'
                  : 'e.g. Angkor Wat architecture, Khmer New Year, Coding basics...'
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TOPIC_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setTopic(suggestion)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                    topic === suggestion
                      ? 'border-blue-300 bg-blue-50 font-medium text-blue-800 dark:border-blue-500/70 dark:bg-blue-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'ភាសាអត្ថបទ (Passage Language)' : 'Passage Language'}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(
                  [
                    ['km', km ? 'ខ្មែរ' : 'Khmer'],
                    ['en', km ? 'អង់គ្លេស' : 'English'],
                    ['bi', km ? 'ទ្វេភាសា' : 'Bilingual'],
                  ] as const
                ).map(([langId, label]) => (
                  <button
                    key={langId}
                    type="button"
                    onClick={() => {
                      setLanguage(langId);
                      if (langId === 'en' && focus !== 'general' && focus !== 'capitals') {
                        setFocus('general');
                      } else if (langId !== 'en' && focus === 'capitals') {
                        setFocus('general');
                      }
                    }}
                    className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                      language === langId
                        ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'កម្រិតអំណាន (Reading Level)' : 'Reading Level'}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                      level === lvl
                        ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {km
                      ? lvl === 'Beginner'
                        ? 'ដំបូង'
                        : lvl === 'Intermediate'
                        ? 'មធ្យម'
                        : 'កម្រិតខ្ពស់'
                      : lvl === 'Intermediate'
                      ? 'Interm.'
                      : lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'ប្រវែងអត្ថបទ' : 'Passage Length'}
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(
                  [
                    ['short', km ? 'ខ្លី' : 'Short'],
                    ['medium', km ? 'មធ្យម' : 'Medium'],
                    ['long', km ? 'វែង' : 'Long'],
                  ] as const
                ).map(([lenId, label]) => (
                  <button
                    key={lenId}
                    type="button"
                    onClick={() => setLength(lenId)}
                    className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                      length === lenId
                        ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ai-focus-select" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {km ? 'ការផ្តោតការហ្វឹកហាត់' : 'Typing Focus'}
              </label>
              <select
                id="ai-focus-select"
                value={focus}
                onChange={(e) => setFocus(e.target.value as typeof focus)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
              >
                <option value="general">{km ? 'ទូទៅមានតុល្យភាព' : 'Balanced General'}</option>
                {language !== 'en' && (
                  <>
                    <option value="coeng">{km ? 'ព្យញ្ជនៈផ្ញើជើង (◌្)' : 'Subscript Coeng (្)'}</option>
                    <option value="vowels">{km ? 'ស្រៈនិស្ស័យ និងស្រៈផ្សំ' : 'Vowels & Split Vowels'}</option>
                    <option value="proverbs">{km ? 'សុភាសិត និងគតិអប់រំ' : 'Proverbs & Maxims'}</option>
                  </>
                )}
                {language === 'en' && (
                  <option value="capitals">{km ? 'អក្សរធំ និងសញ្ញា Shift' : 'Capitals, Symbols & Shift'}</option>
                )}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{km ? 'កំពុងបង្កើតមេរៀន...' : 'Generating Lesson...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {generated
                      ? km
                        ? 'បង្កើតម្តងទៀត'
                        : 'Regenerate Lesson'
                      : km
                      ? 'បង្កើតមេរៀន'
                      : 'Generate Lesson'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {generated && stats && (
          <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-khmer-ui text-base font-semibold text-slate-900 dark:text-slate-100">
                  {km ? generated.titleKm : generated.titleEn}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {km ? generated.titleEn : generated.titleKm} · {km ? 'គោលដៅ' : 'Goal'}{' '}
                  {generated.targetWpm} WPM
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {stats.clusterCount} {km ? 'ព្យាង្គ' : 'units'} · {stats.keystrokes}{' '}
                {km ? 'តួអក្សរ' : 'keys'} · {stats.coengCount} Coeng
              </span>
            </div>

            <textarea
              value={generated.text}
              onChange={(e) =>
                setGenerated((prev) => (prev ? { ...prev, text: e.target.value } : prev))
              }
              rows={4}
              aria-label="Generated lesson text"
              className="font-khmer w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-lg leading-[1.7] text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
            />

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              {onSaveOnly && (
                <button
                  type="button"
                  onClick={() => {
                    const built = buildLesson();
                    if (built) onSaveOnly(built);
                  }}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60"
                >
                  {km ? 'រក្សាទុកក្នុងបណ្ណាល័យ' : 'Save to Library'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const built = buildLesson();
                  if (built) onSaveAndPractice(built);
                }}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {km ? 'រក្សាទុក និងចាប់ផ្តើមវាយ' : 'Save & Start Practice'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

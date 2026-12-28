import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Pencil,
  Plus,
  Sparkles,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import { LESSONS, UNIT_ORDER } from '../data/lessons';
import {
  DailyGoalConfig,
  KeyboardLanguage,
  Lesson,
  LessonProgress,
  LessonUnitId,
  SessionResult,
  UiLanguage,
} from '../types/typing';
import { AchievementBadgesPanel } from './AchievementBadgesPanel';
import { StreakGoalWidget } from './StreakGoalWidget';

interface CurriculumViewProps {
  uiLang: UiLanguage;
  sessions: SessionResult[];
  dailyGoal: DailyGoalConfig;
  lessonProgress: Record<string, LessonProgress>;
  customLessons: Lesson[];
  arcadeHighScore: number;
  unlockedBadges: Record<string, number>;
  activeLessonId: string;
  onUpdateDailyGoal: (goal: DailyGoalConfig) => void;
  onStartLesson: (lesson: Lesson) => void;
  onStartSprint: (durationSec: 60 | 180, lang: KeyboardLanguage) => void;
  onOpenArcade: () => void;
  onCreateCustomLesson: () => void;
  onOpenAiLesson: () => void;
  onEditCustomLesson: (lesson: Lesson) => void;
  onDeleteCustomLesson: (lessonId: string) => void;
}

function formatDifficulty(difficulty: Lesson['difficulty'], km: boolean): string {
  if (!km) return difficulty;
  if (difficulty === 'Beginner') return 'កម្រិតដំបូង';
  if (difficulty === 'Intermediate') return 'កម្រិតមធ្យម';
  return 'កម្រិតខ្ពស់';
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  uiLang,
  sessions,
  dailyGoal,
  lessonProgress,
  customLessons,
  arcadeHighScore,
  unlockedBadges,
  activeLessonId,
  onUpdateDailyGoal,
  onStartLesson,
  onStartSprint,
  onOpenArcade,
  onCreateCustomLesson,
  onOpenAiLesson,
  onEditCustomLesson,
  onDeleteCustomLesson,
}) => {
  const km = uiLang === 'km';
  const [unitFilter, setUnitFilter] = useState<LessonUnitId | 'all'>('all');
  const [langFilter, setLangFilter] = useState<'all' | 'km' | 'en'>('all');
  const [sprintLang, setSprintLang] = useState<KeyboardLanguage>('km');

  const languageCounts = useMemo(() => {
    const kmCount = LESSONS.filter((l) => l.keyboardLang !== 'en').length;
    const enCount = LESSONS.filter((l) => l.keyboardLang === 'en').length;
    return { all: LESSONS.length, km: kmCount, en: enCount };
  }, []);

  const bestSprintWpm = useMemo(() => {
    const getBest = (dur: 60 | 180) => {
      const id = `sprint-${dur}-${sprintLang}`;
      const best = sessions
        .filter((s) => s.lessonId === id)
        .reduce((max, s) => Math.max(max, s.wpm), 0);
      return best;
    };
    return {
      s60: getBest(60),
      s180: getBest(180),
    };
  }, [sessions, sprintLang]);

  const completedLessonsCount = LESSONS.filter(
    (l) => (lessonProgress[l.id]?.completions || 0) > 0
  ).length;

  const visibleUnits =
    unitFilter === 'all'
      ? UNIT_ORDER
      : UNIT_ORDER.filter((u) => u.id === unitFilter);

  return (
    <div className="font-khmer-ui space-y-8">
      {/* Curriculum Header & Actions */}
      <div className="space-y-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{km ? 'កម្មវិធីសិក្សាខ្មែរ NiDA & English' : 'Khmer NiDA & English Curriculum'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {completedLessonsCount} / {LESSONS.length}{' '}
                {km ? 'មេរៀនបានបញ្ចប់' : 'core lessons completed'}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {km
                ? 'កម្មវិធីហ្វឹកហាត់វាយអក្សរខ្មែរ និងអង់គ្លេស'
                : 'Structured Khmer & English Typing Curriculum'}
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {km
                ? 'រៀនចាប់ពីព្យញ្ជនៈជួរកណ្តាល ស្រៈ ជើងអក្សរខ្មែរ រហូតដល់ភាសាអង់គ្លេស ឬបង្កើតមេរៀនផ្ទាល់ខ្លួនរបស់អ្នក។'
                : 'Progress from home row consonants and Coeng subscripts to English QWERTY, or create custom bilingual reading lessons.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenArcade}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-900/50"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>{km ? 'លេងហ្គេមអក្សរ' : 'Play Arcade'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAiLesson}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 whitespace-nowrap shrink-0 dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{km ? 'បង្កើតមេរៀន AI' : 'Generate with AI'}</span>
            </button>

            <button
              type="button"
              onClick={onCreateCustomLesson}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{km ? 'បង្កើតមេរៀនផ្ទាល់ខ្លួន' : 'Create Custom Lesson'}</span>
            </button>
          </div>
        </div>

        {/* Dedicated Clean Filter Strip */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Language Filter: All / Khmer / English */}
          <div
            role="group"
            aria-label={km ? 'ចម្រោះភាសាមេរៀន' : 'Filter lessons by language'}
            className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-800/90"
          >
            {(
              [
                { id: 'all', label: km ? `ទាំងអស់ (${languageCounts.all})` : `All (${languageCounts.all})` },
                { id: 'km', label: km ? `ខ្មែរ (${languageCounts.km})` : `Khmer (${languageCounts.km})` },
                { id: 'en', label: `English (${languageCounts.en})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLangFilter(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  langFilter === opt.id
                    ? 'bg-white text-blue-700 shadow-xs font-semibold dark:bg-slate-700 dark:text-sky-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Unit Filter Strip */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-800/90">
            <button
              type="button"
              onClick={() => setUnitFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                unitFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {km ? 'គ្រប់ជំពូក' : 'All Units'}
            </button>
            {UNIT_ORDER.map((unit, idx) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => setUnitFilter(unit.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  unitFilter === unit.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {km ? `ជំពូក ${idx + 1}` : `Unit ${idx + 1}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Typing Streak & Goal Tracker */}
      <StreakGoalWidget
        uiLang={uiLang}
        sessions={sessions}
        dailyGoal={dailyGoal}
        onUpdateDailyGoal={onUpdateDailyGoal}
        onStartPractice={() => onStartLesson(LESSONS[0])}
      />

      {/* Competitive Timed Sprint Mode (1-Min & 3-Min with Live WPM Graph) */}
      <section
        aria-label={km ? 'របៀបប្រកួតល្បឿនកំណត់ម៉ោង' : 'Timed Speed Sprint Mode'}
        className="font-khmer-ui rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300">
              <Timer className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {km
                  ? 'ប្រកួតល្បឿនកំណត់ម៉ោង (Speed Sprint)'
                  : 'Timed Speed Sprint Mode'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {km
                  ? 'សាកល្បងល្បឿនវាយអក្សរ ១ នាទី ឬ ៣ នាទី ជាមួយក្រាហ្វ WPM ផ្ទាល់។'
                  : 'Test competitive typing speed with real-time WPM graphs.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSprintLang('km')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                sprintLang === 'km'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {km ? 'ខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
            </button>
            <button
              type="button"
              onClick={() => setSprintLang('en')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                sprintLang === 'en'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              English (QWERTY)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onStartSprint(60, sprintLang)}
            className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/60 dark:border-slate-700/80 dark:bg-slate-800/60 dark:hover:border-blue-500/70 dark:hover:bg-blue-950/40"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {km ? 'ប្រកួត ១ នាទី' : '1-Minute Sprint'}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-blue-700 dark:text-blue-400">
                    60s
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {bestSprintWpm.s60 > 0
                    ? km
                      ? `ល្បឿនខ្ពស់បំផុត៖ ${bestSprintWpm.s60} WPM`
                      : `Personal best: ${bestSprintWpm.s60} WPM`
                    : km
                    ? 'តេស្តល្បឿនរហ័ស ជាមួយក្រាហ្វ WPM ផ្ទាល់'
                    : 'Fast burst test with live WPM curve'}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700 dark:group-hover:text-blue-400" />
          </button>

          <button
            type="button"
            onClick={() => onStartSprint(180, sprintLang)}
            className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700/80 dark:bg-slate-800/60 dark:hover:border-indigo-500/70 dark:hover:bg-indigo-950/40"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <Timer className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {km ? 'ប្រកួត ៣ នាទី' : '3-Minute Sprint'}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-indigo-700 dark:text-indigo-400">
                    180s
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {bestSprintWpm.s180 > 0
                    ? km
                      ? `ល្បឿនខ្ពស់បំផុត៖ ${bestSprintWpm.s180} WPM`
                      : `Personal best: ${bestSprintWpm.s180} WPM`
                    : km
                    ? 'តេស្តស្ថិរភាព និងល្បឿនរយៈពេលវែង'
                    : 'Endurance speed & consistency test'}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-700 dark:group-hover:text-indigo-400" />
          </button>
        </div>
      </section>

      {/* Khmer Speed Milestone Medals (30 / 50 / 75 WPM) */}
      <AchievementBadgesPanel
        uiLang={uiLang}
        sessions={sessions}
        lessonProgress={lessonProgress}
        arcadeHighScore={arcadeHighScore}
        dailyGoal={dailyGoal}
        unlockedBadges={unlockedBadges}
        customLessons={customLessons}
        variant="compact"
      />

      {/* Custom Teacher & Student Lessons Section */}
      {unitFilter === 'all' && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {km ? 'មេរៀនបង្កើតផ្ទាល់ខ្លួន (My Custom Lessons)' : 'My Custom Lessons'}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {km ? 'មេរៀនបង្កើតដោយគ្រូ និងសិស្ស' : 'Teacher & Student Saved Passages'}
            </span>
          </div>

          {customLessons.length === 0 ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {km ? 'មិនទាន់មានមេរៀនផ្ទាល់ខ្លួននៅឡើយទេ' : 'No custom lessons saved yet'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {km
                    ? 'បិទភ្ជាប់អត្ថបទភាសាខ្មែរ អង់គ្លេស ឬកិច្ចការសាលា ដើម្បីអនុវត្ត និងតាមដានល្បឿន WPM។'
                    : 'Paste a Khmer, English, or bilingual paragraph to practice and track WPM on it.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onCreateCustomLesson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 whitespace-nowrap shrink-0 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{km ? 'បង្កើតមេរៀនដំបូង' : 'Paste / Create First Lesson'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {customLessons.map((lesson) => {
                const prog = lessonProgress[lesson.id];
                const isDone = (prog?.completions || 0) > 0;
                const isCurrent = activeLessonId === lesson.id;

                return (
                  <div
                    key={lesson.id}
                    className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors dark:bg-slate-900 ${
                      isCurrent
                        ? 'border-blue-600 ring-1 ring-blue-100 dark:border-blue-500 dark:ring-blue-900/60'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <span>{km ? 'ផ្ទាល់ខ្លួន' : 'Custom'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDifficulty(lesson.difficulty, km)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {km ? `គោលដៅ ${lesson.targetWpm} WPM` : `Target ${lesson.targetWpm} WPM`}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditCustomLesson(lesson)}
                            aria-label={`Edit ${lesson.title}`}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCustomLesson(lesson.id)}
                            aria-label={`Delete ${lesson.title}`}
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {km ? lesson.titleKm : lesson.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {km ? lesson.title : lesson.titleKm}
                      </p>
                      <p className="font-khmer mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {lesson.text}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {prog ? (
                          <span>
                            {km ? 'ល្អបំផុត៖ ' : 'Best: '}
                            <strong className="text-slate-900 dark:text-slate-100">{prog.bestWpm} WPM</strong> ·{' '}
                            <strong className="text-emerald-700 dark:text-emerald-400">{prog.bestAccuracy}%</strong>
                          </span>
                        ) : (
                          <span>{lesson.description}</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartLesson(lesson)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
                      >
                        <span>
                          {isDone
                            ? km
                              ? 'អនុវត្តម្តងទៀត'
                              : 'Practice Again'
                            : km
                            ? 'ចាប់ផ្តើមអនុវត្ត'
                            : 'Start Practice'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Standard Units & Lessons Grid */}
      <div className="space-y-8">
        {visibleUnits.map((unit) => {
          const unitLessons = LESSONS.filter((l) => {
            if (l.unitId !== unit.id) return false;
            if (langFilter === 'km') return l.keyboardLang !== 'en';
            if (langFilter === 'en') return l.keyboardLang === 'en';
            return true;
          });
          if (unitLessons.length === 0) return null;
          return (
            <section key={unit.id} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {km ? unit.titleKm : unit.title}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {km ? unit.title : unit.titleKm}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {unitLessons.map((lesson) => {
                  const prog = lessonProgress[lesson.id];
                  const isDone = (prog?.completions || 0) > 0;
                  const isCurrent = activeLessonId === lesson.id;

                  return (
                    <div
                      key={lesson.id}
                      className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors dark:bg-slate-900 ${
                        isCurrent
                          ? 'border-blue-600 ring-1 ring-blue-100 dark:border-blue-500 dark:ring-blue-900/60'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-2">
                            <span>{km ? `មេរៀនទី ${lesson.order}` : `Lesson ${lesson.order}`}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDifficulty(lesson.difficulty, km)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {km ? `គោលដៅ ${lesson.targetWpm} WPM` : `Target ${lesson.targetWpm} WPM`}
                            </span>
                          </div>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{km ? 'បានបញ្ចប់' : 'Completed'}</span>
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                          {km ? lesson.titleKm : lesson.title}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {km ? lesson.title : lesson.titleKm}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {km && lesson.descriptionKm ? lesson.descriptionKm : lesson.description}
                        </p>

                        {/* Focus Characters Preview */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                          <span>{km ? 'គ្រាប់ចុចសំខាន់៖' : 'Focus:'}</span>
                          <span className="font-khmer text-sm font-medium tracking-wide text-slate-800 dark:text-slate-100">
                            {lesson.focusKeys.join('  ')}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {prog ? (
                            <span>
                              {km ? 'ល្អបំផុត៖ ' : 'Best: '}
                              <strong className="text-slate-900 dark:text-slate-100">{prog.bestWpm} WPM</strong> ·{' '}
                              <strong className="text-emerald-700 dark:text-emerald-400">{prog.bestAccuracy}%</strong>
                            </span>
                          ) : (
                            <span>{km ? 'មិនទាន់បានអនុវត្ត' : 'Not attempted yet'}</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onStartLesson(lesson)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
                        >
                          <span>
                            {isDone
                              ? km
                                ? 'អនុវត្តម្តងទៀត'
                                : 'Practice Again'
                              : km
                              ? 'ចាប់ផ្តើមមេរៀន'
                              : 'Start Lesson'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

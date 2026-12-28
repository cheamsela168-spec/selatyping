import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, SlidersHorizontal, Target } from 'lucide-react';
import { DailyGoalConfig, SessionResult, UiLanguage } from '../types/typing';
import { computeStreakSummary } from '../utils/streak';

interface StreakGoalWidgetProps {
  uiLang: UiLanguage;
  sessions: SessionResult[];
  dailyGoal: DailyGoalConfig;
  onUpdateDailyGoal: (goal: DailyGoalConfig) => void;
  onStartPractice?: () => void;
}

const MINUTE_PRESETS = [5, 10, 15, 25];
const SESSION_PRESETS = [1, 2, 3, 5];

export const StreakGoalWidget: React.FC<StreakGoalWidgetProps> = ({
  uiLang,
  sessions,
  dailyGoal,
  onUpdateDailyGoal,
  onStartPractice,
}) => {
  const km = uiLang === 'km';
  const [editingGoal, setEditingGoal] = useState(false);

  const summary = useMemo(
    () => computeStreakSummary(sessions, dailyGoal),
    [sessions, dailyGoal]
  );

  return (
    <section
      aria-label={km ? 'តាមដានគោលដៅ និងស្ទ្រីកប្រចាំថ្ងៃ' : 'Daily typing streak and goal tracker'}
      className="font-khmer-ui rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left Zone: Streak Counter & Today's Goals */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                  summary.currentStreak > 0
                    ? 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-400'
                    : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                <Flame className="h-6 w-6" />
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {summary.currentStreak}
                  </span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {km
                      ? 'ថ្ងៃជាប់គ្នា'
                      : summary.currentStreak === 1
                      ? 'Day Streak'
                      : 'Days Streak'}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {km
                      ? `ខ្ពស់បំផុត ${summary.longestStreak} ថ្ងៃ`
                      : `Best ${summary.longestStreak}d`}
                  </span>
                </div>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {summary.goalMetToday
                    ? km
                      ? 'អបអរសាទរ! អ្នកសម្រេចគោលដៅហ្វឹកហាត់ថ្ងៃនេះហើយ។'
                      : 'Daily practice goal completed today.'
                    : summary.practicedToday
                    ? km
                      ? 'កំពុងបន្តដំណើរបានល្អ — សូមហ្វឹកហាត់បន្ថែមបន្តិចដើម្បីគ្រប់គោលដៅថ្ងៃនេះ។'
                      : 'Active today — finish a bit more to hit your daily target.'
                    : km
                    ? 'ហ្វឹកហាត់ ១ មេរៀនឬហ្គេមថ្ងៃនេះ ដើម្បីរក្សាស្ទ្រីករបស់អ្នក!'
                    : 'Complete one lesson or arcade round today to extend your streak.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {summary.goalMetToday && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{km ? 'គ្រប់គោលដៅថ្ងៃនេះ' : 'Goal Met Today'}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => setEditingGoal((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-slate-700 dark:hover:text-blue-300"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{km ? 'កំណត់គោលដៅ' : 'Edit Goal'}</span>
              </button>
            </div>
          </div>

          {/* Inline Goal Editor */}
          {editingGoal && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700 dark:bg-slate-800/70">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    <Target className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    <span>{km ? 'នាទីគោលដៅប្រចាំថ្ងៃ' : 'Daily Minutes Target'}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-900/70">
                    {MINUTE_PRESETS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() =>
                          onUpdateDailyGoal({ ...dailyGoal, targetMinutes: mins })
                        }
                        className={`rounded-md py-1 font-mono text-xs font-medium transition-colors ${
                          dailyGoal.targetMinutes === mins
                            ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    {km ? 'ចំនួនមេរៀន / ហ្គេមប្រចាំថ្ងៃ' : 'Daily Sessions Target'}
                  </div>
                  <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-900/70">
                    {SESSION_PRESETS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() =>
                          onUpdateDailyGoal({ ...dailyGoal, targetSessions: count })
                        }
                        className={`rounded-md py-1 font-mono text-xs font-medium transition-colors ${
                          dailyGoal.targetSessions === count
                            ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {count}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Daily Goal Completion Notification Banner */}
          {(summary.goalMetToday ||
            summary.minutesProgressPct >= 100 ||
            summary.sessionsProgressPct >= 100) && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="font-semibold">
                  {summary.goalMetToday
                    ? km
                      ? 'សម្រេចគោលដៅប្រចាំថ្ងៃទាំងពីរហើយ!'
                      : 'Both daily practice goals completed!'
                    : summary.minutesProgressPct >= 100
                    ? km
                      ? 'សម្រេចគោលដៅពេលវេលាហ្វឹកហាត់ថ្ងៃនេះហើយ!'
                      : 'Daily practice time goal reached!'
                    : km
                    ? 'សម្រេចគោលដៅចំនួនមេរៀនថ្ងៃនេះហើយ!'
                    : 'Daily lesson goal reached!'}
                </span>
              </div>
              <span className="font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300 tabular-nums">
                {summary.todayMinutes}/{dailyGoal.targetMinutes} {km ? 'នាទី' : 'min'} ·{' '}
                {summary.todaySessions}/{dailyGoal.targetSessions} {km ? 'វគ្គ' : 'runs'}
              </span>
            </div>
          )}

          {/* Dual Progress Bars: Minutes & Sessions */}
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-slate-600 dark:text-slate-400">
                  {km ? 'ពេលវេលាហ្វឹកហាត់' : 'Practice Time'}
                </span>
                <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {summary.todayMinutes} / {dailyGoal.targetMinutes}{' '}
                    {km ? 'នាទី' : 'min'}
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      summary.minutesProgressPct >= 100
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-blue-700 dark:text-sky-400'
                    }`}
                  >
                    {Math.min(100, Math.round(summary.minutesProgressPct))}%
                  </span>
                </div>
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.min(100, Math.round(summary.minutesProgressPct))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={km ? 'ភាគរយពេលវេលាហ្វឹកហាត់ថ្ងៃនេះ' : 'Daily practice time progress'}
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    summary.minutesProgressPct >= 100
                      ? 'bg-emerald-500'
                      : 'bg-blue-600 dark:bg-blue-500'
                  }`}
                  style={{ width: `${Math.min(100, summary.minutesProgressPct)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-slate-600 dark:text-slate-400">
                  {km ? 'មេរៀន / វគ្គថ្ងៃនេះ' : 'Completed Runs'}
                </span>
                <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {summary.todaySessions} / {dailyGoal.targetSessions}
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      summary.sessionsProgressPct >= 100
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-blue-700 dark:text-sky-400'
                    }`}
                  >
                    {Math.min(100, Math.round(summary.sessionsProgressPct))}%
                  </span>
                </div>
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.min(100, Math.round(summary.sessionsProgressPct))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={km ? 'ភាគរយមេរៀនថ្ងៃនេះ' : 'Daily lesson goal progress'}
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    summary.sessionsProgressPct >= 100
                      ? 'bg-emerald-500'
                      : 'bg-blue-600 dark:bg-blue-500'
                  }`}
                  style={{ width: `${Math.min(100, summary.sessionsProgressPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden h-24 w-px bg-slate-200 lg:block dark:bg-slate-800" aria-hidden="true" />

        {/* Right Zone: 14-Day Habit Consistency Strip */}
        <div className="shrink-0 space-y-2.5">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {km ? 'ប្រវត្តិវិន័យ ១៤ ថ្ងៃចុងក្រោយ' : '14-Day Habit Tracker'}
            </span>
            {onStartPractice && !summary.practicedToday && (
              <button
                type="button"
                onClick={onStartPractice}
                className="font-medium text-blue-700 hover:underline whitespace-nowrap dark:text-blue-400"
              >
                {km ? 'ហ្វឹកហាត់ឥឡូវនេះ →' : 'Practice today →'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14">
            {summary.last14Days.map((day) => {
              let boxClass =
                'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-500';
              if (day.goalMet) {
                boxClass = 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-600';
              } else if (day.sessionsCount > 0) {
                boxClass =
                  'border-blue-300 bg-blue-100 text-blue-800 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300';
              } else if (day.isToday) {
                boxClass =
                  'border-blue-400 bg-white text-blue-700 ring-1 ring-blue-100 dark:border-blue-500 dark:bg-slate-900 dark:text-blue-300 dark:ring-blue-900/60';
              }

              return (
                <div
                  key={day.dateKey}
                  title={`${day.labelFull}: ${day.sessionsCount} ${
                    km ? 'វគ្គ' : 'runs'
                  } · ${day.minutesCount} ${km ? 'នាទី' : 'min'}`}
                  className={`flex h-9 w-8 flex-col items-center justify-center rounded-lg border font-mono text-[11px] font-medium tabular-nums select-none ${boxClass}`}
                >
                  <span>{day.labelShort}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800" />
                <span>{km ? 'គ្មាន' : 'None'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs border border-blue-300 bg-blue-100 dark:border-blue-700 dark:bg-blue-950" />
                <span>{km ? 'បានហ្វឹកហាត់' : 'Practiced'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                <span>{km ? 'គ្រប់គោលដៅ' : 'Goal Met'}</span>
              </span>
            </div>
            <span className="font-mono text-slate-400 dark:text-slate-500">
              {km ? 'ថ្ងៃនេះនៅខាងស្តាំ' : 'Today on right'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

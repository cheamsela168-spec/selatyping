import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Flame } from 'lucide-react';
import { DailyGoalConfig, SessionResult, UiLanguage } from '../types/typing';
import { CalendarDayCell, computeStreakCalendar } from '../utils/streak';

interface StreakCalendarChartProps {
  uiLang: UiLanguage;
  sessions: SessionResult[];
  dailyGoal: DailyGoalConfig;
}

const INTENSITY_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-slate-100 hover:bg-slate-200/80 border-slate-200/70 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700/70',
  1: 'bg-emerald-100 hover:bg-emerald-200 border-emerald-200 dark:bg-emerald-950/80 dark:hover:bg-emerald-900 dark:border-emerald-800/80',
  2: 'bg-emerald-300 hover:bg-emerald-400 border-emerald-300 dark:bg-emerald-800 dark:hover:bg-emerald-700 dark:border-emerald-700',
  3: 'bg-emerald-500 hover:bg-emerald-600 border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:border-emerald-500',
  4: 'bg-emerald-700 hover:bg-emerald-800 border-emerald-700 dark:bg-emerald-400 dark:hover:bg-emerald-300 dark:border-emerald-400',
};

const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LABELS_KM = ['អា', 'ច', 'អ', 'ព', 'ព្រ', 'សុ', 'ស'];

export const StreakCalendarChart: React.FC<StreakCalendarChartProps> = ({
  uiLang,
  sessions,
  dailyGoal,
}) => {
  const km = uiLang === 'km';
  const [rangeWeeks, setRangeWeeks] = useState<12 | 16 | 24>(16);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const calendar = useMemo(
    () => computeStreakCalendar(sessions, dailyGoal, rangeWeeks),
    [sessions, dailyGoal, rangeWeeks]
  );

  const selectedCell: CalendarDayCell | null = useMemo(() => {
    const targetKey = selectedDateKey || calendar.todayKey;
    for (const week of calendar.weeks) {
      for (const day of week) {
        if (day.dateKey === targetKey) return day;
      }
    }
    return null;
  }, [calendar, selectedDateKey]);

  const monthLabelByWeek = useMemo(() => {
    const map = new Map<number, string>();
    for (let i = 0; i < calendar.monthLabels.length; i++) {
      const curr = calendar.monthLabels[i];
      const next = calendar.monthLabels[i + 1];
      // Avoid crowding two month labels on adjacent columns at the left edge
      if (next && next.weekIndex - curr.weekIndex < 2) continue;
      map.set(curr.weekIndex, km ? curr.labelKm : curr.labelEn);
    }
    return map;
  }, [calendar.monthLabels, km]);

  const dayLabels = km ? DAY_LABELS_KM : DAY_LABELS_EN;

  return (
    <section
      className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      aria-label={km ? 'ប្រតិទិនភាពទៀងទាត់ប្រចាំថ្ងៃ' : 'Daily typing streak calendar'}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {km ? 'ប្រតិទិនភាពទៀងទាត់ប្រចាំថ្ងៃ' : 'Daily Typing Streak Calendar'}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {km
              ? `តាមដានថ្ងៃដែលអ្នកបានហ្វឹកហាត់ក្នុងរយៈពេល ${rangeWeeks} សប្តាហ៍ចុងក្រោយ`
              : `Track your practice consistency over the last ${rangeWeeks} weeks`}
          </p>
        </div>

        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-950"
          role="group"
          aria-label={km ? 'ជ្រើសរយៈពេល' : 'Select calendar range'}
        >
          {([12, 16, 24] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setRangeWeeks(w)}
              className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                rangeWeeks === w
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {km ? `${w} សប្តាហ៍` : `${w}W`}
            </button>
          ))}
        </div>
      </div>

      {/* Balanced Heatmap + Summary Layout */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Heatmap Grid */}
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex flex-col gap-1.5">
            {/* Month labels row */}
            <div className="flex items-center gap-1.5 pl-9">
              {calendar.weeks.map((_, wIdx) => {
                const label = monthLabelByWeek.get(wIdx) || '';
                return (
                  <div
                    key={`m-${wIdx}`}
                    className="h-4 w-5 shrink-0 sm:w-6 text-[10px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap overflow-visible"
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            {/* 7 rows (Sun - Sat) */}
            <div className="flex items-start gap-2">
              <div className="flex w-7 shrink-0 flex-col gap-1.5 pr-1 text-right text-[10px] font-medium text-slate-400 dark:text-slate-500">
                {dayLabels.map((lbl, dow) => (
                  <div
                    key={lbl + dow}
                    className="flex h-5 sm:h-6 items-center justify-end leading-none"
                  >
                    {dow === 1 || dow === 3 || dow === 5 ? lbl : ''}
                  </div>
                ))}
              </div>

              <div className="flex gap-1.5" role="grid" aria-label={km ? 'ក្រឡាប្រតិទិនហ្វឹកហាត់' : 'Practice heatmap grid'}>
                {calendar.weeks.map((week, wIdx) => (
                  <div key={`w-${wIdx}`} className="flex flex-col gap-1.5" role="row">
                    {week.map((day) => {
                      const isSelected = selectedCell?.dateKey === day.dateKey;
                      const ariaText = day.isFuture
                        ? `${day.labelFull}: ${km ? 'ថ្ងៃខាងមុខ' : 'Upcoming'}`
                        : day.sessionsCount === 0
                        ? `${day.labelFull}: ${km ? 'មិនមានការហ្វឹកហាត់' : 'No practice'}`
                        : `${day.labelFull}: ${day.sessionsCount} ${
                            km ? 'ដង' : day.sessionsCount === 1 ? 'session' : 'sessions'
                          }, ${day.minutesCount} ${km ? 'នាទី' : 'min'}, ${day.avgWpm} WPM`;

                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          disabled={day.isFuture}
                          onMouseEnter={() => !day.isFuture && setSelectedDateKey(day.dateKey)}
                          onFocus={() => !day.isFuture && setSelectedDateKey(day.dateKey)}
                          onClick={() => !day.isFuture && setSelectedDateKey(day.dateKey)}
                          aria-label={ariaText}
                          title={ariaText}
                          className={`h-5 w-5 sm:h-6 sm:w-6 shrink-0 rounded-[4px] border transition-colors ${
                            day.isFuture
                              ? 'border-transparent bg-slate-50/70 dark:bg-slate-900/40 cursor-default'
                              : INTENSITY_CLASSES[day.intensity]
                          } ${
                            isSelected
                              ? 'ring-2 ring-blue-600 ring-offset-1 dark:ring-sky-400 dark:ring-offset-slate-900'
                              : day.isToday
                              ? 'ring-2 ring-slate-400 ring-offset-1 dark:ring-slate-500 dark:ring-offset-slate-900'
                              : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right-hand Consistency Summary Stats */}
        <div className="grid grid-cols-2 gap-3 lg:w-64 lg:shrink-0 lg:border-l lg:border-slate-100 lg:pl-5 dark:lg:border-slate-800">
          <div className="rounded-lg bg-slate-50/80 px-3 py-2.5 dark:bg-slate-950/60">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>{km ? 'ថ្ងៃសកម្ម' : 'Active Days'}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {calendar.totalActiveDays}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50/80 px-3 py-2.5 dark:bg-slate-950/60">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>{km ? 'សម្រេចគោលដៅ' : 'Goal Met'}</span>
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {calendar.goalMetDays}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50/80 px-3 py-2.5 dark:bg-slate-950/60">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {km ? 'ជាប់គ្នាយូរបំផុត' : 'Best Streak'}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {calendar.longestStreak} <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">{km ? 'ថ្ងៃ' : 'd'}</span>
            </div>
          </div>
          <div className="rounded-lg bg-slate-50/80 px-3 py-2.5 dark:bg-slate-950/60">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {km ? 'ពេលវេលាសរុប' : 'Total Practice'}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-blue-700 dark:text-sky-400 tabular-nums">
              {calendar.totalMinutes} <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">{km ? 'នាទី' : 'min'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Day Readout + Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
          {selectedCell && (
            <>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedCell.labelFull}</span>
              {selectedCell.isToday && (
                <span className="text-[11px] font-semibold text-blue-700 dark:text-sky-400">
                  · {km ? 'ថ្ងៃនេះ' : 'Today'}
                </span>
              )}
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              {selectedCell.sessionsCount === 0 ? (
                <span className="text-slate-500 dark:text-slate-400">
                  {km ? 'មិនទាន់មានកំណត់ត្រា' : 'No practice logged'}
                </span>
              ) : (
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {selectedCell.sessionsCount}{' '}
                  <span className="font-khmer-ui">
                    {km ? 'ដង' : selectedCell.sessionsCount === 1 ? 'session' : 'sessions'}
                  </span>
                  {' · '}
                  {selectedCell.minutesCount}{' '}
                  <span className="font-khmer-ui">{km ? 'នាទី' : 'min'}</span>
                  {' · '}
                  {selectedCell.avgWpm} WPM
                  {selectedCell.goalMet && (
                    <span className="ml-2 font-khmer-ui font-semibold text-emerald-700 dark:text-emerald-400">
                      {km ? '· សម្រេចគោលដៅ' : '· Goal met'}
                    </span>
                  )}
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{km ? 'តិច' : 'Less'}</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              aria-hidden="true"
              className={`h-3.5 w-3.5 rounded-[3px] border ${INTENSITY_CLASSES[level]}`}
            />
          ))}
          <span>{km ? 'ច្រើន' : 'More'}</span>
        </div>
      </div>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { FileText, Printer, X } from 'lucide-react';
import { LESSONS, UNIT_ORDER } from '../data/lessons';
import {
  CharStat,
  DailyGoalConfig,
  Lesson,
  LessonProgress,
  SessionResult,
  UiLanguage,
} from '../types/typing';
import { evaluateBadges } from '../utils/badges';
import { findKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { computeStreakSummary } from '../utils/streak';
import { printElementById } from '../utils/printHelper';

type ReportRange = 'all' | '7d' | '30d';

interface ProgressReportModalProps {
  uiLang: UiLanguage;
  sessions: SessionResult[];
  charStats: Record<string, CharStat>;
  lessonProgress: Record<string, LessonProgress>;
  customLessons: Lesson[];
  dailyGoal: DailyGoalConfig;
  arcadeHighScore: number;
  unlockedBadges: Record<string, number>;
  initialStudentName: string;
  initialSchoolName: string;
  onUpdateProfileNames: (studentName: string, schoolName: string) => void;
  onClose: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  uiLang,
  sessions,
  charStats,
  lessonProgress,
  customLessons,
  dailyGoal,
  arcadeHighScore,
  unlockedBadges,
  initialStudentName,
  initialSchoolName,
  onUpdateProfileNames,
  onClose,
}) => {
  const km = uiLang === 'km';
  const defaultStudentLabel = km ? 'សិស្សហ្វឹកហាត់វាយអក្សរ' : 'Typing Student';
  const defaultSchoolLabel = km
    ? 'មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី'
    : 'RLC Training Center';
  const [studentName, setStudentName] = useState<string>(initialStudentName || '');
  const [schoolName, setSchoolName] = useState<string>(initialSchoolName || '');
  const [teacherNote, setTeacherNote] = useState<string>('');
  const [range, setRange] = useState<ReportRange>('all');

  const filteredSessions = useMemo(() => {
    if (range === 'all') return sessions;
    const days = range === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 86400 * 1000;
    return sessions.filter((s) => s.timestamp >= cutoff);
  }, [sessions, range]);

  const metrics = useMemo(() => {
    if (filteredSessions.length === 0) {
      return {
        avgWpm: 0,
        peakWpm: 0,
        avgAccuracy: 0,
        totalMinutes: 0,
        totalClusters: 0,
        totalErrors: 0,
      };
    }
    const avgWpm = Math.round(
      filteredSessions.reduce((acc, s) => acc + s.wpm, 0) / filteredSessions.length
    );
    const peakWpm = Math.max(...filteredSessions.map((s) => s.wpm));
    const avgAccuracy = Math.round(
      filteredSessions.reduce((acc, s) => acc + s.accuracy, 0) / filteredSessions.length
    );
    const totalSeconds = filteredSessions.reduce((acc, s) => acc + s.elapsedSeconds, 0);
    const totalClusters = filteredSessions.reduce((acc, s) => acc + s.clustersCompleted, 0);
    const totalErrors = filteredSessions.reduce((acc, s) => acc + s.errorCount, 0);
    return {
      avgWpm,
      peakWpm,
      avgAccuracy,
      totalMinutes: Math.max(1, Math.round(totalSeconds / 60)),
      totalClusters,
      totalErrors,
    };
  }, [filteredSessions]);

  const streakSummary = useMemo(
    () => computeStreakSummary(sessions, dailyGoal),
    [sessions, dailyGoal]
  );

  const badgeSummary = useMemo(
    () =>
      evaluateBadges({
        sessions,
        lessonProgress,
        arcadeHighScore,
        dailyGoal,
        unlockedBadges,
        customLessons,
      }),
    [sessions, lessonProgress, arcadeHighScore, dailyGoal, unlockedBadges, customLessons]
  );

  const unitMastery = useMemo(() => {
    return UNIT_ORDER.map((unit) => {
      const unitLessons = LESSONS.filter((l) => l.unitId === unit.id);
      const completed = unitLessons.filter(
        (l) => (lessonProgress[l.id]?.completions || 0) > 0
      );
      const bestWpm = Math.max(
        0,
        ...unitLessons.map((l) => lessonProgress[l.id]?.bestWpm || 0)
      );
      const avgUnitAcc =
        completed.length > 0
          ? Math.round(
              completed.reduce(
                (acc, l) => acc + (lessonProgress[l.id]?.bestAccuracy || 0),
                0
              ) / completed.length
            )
          : 0;
      return {
        id: unit.id,
        title: km ? unit.titleKm : unit.title,
        total: unitLessons.length,
        completed: completed.length,
        bestWpm,
        avgAccuracy: avgUnitAcc,
      };
    });
  }, [lessonProgress, km]);

  const totalCoreCompleted = useMemo(
    () => LESSONS.filter((l) => (lessonProgress[l.id]?.completions || 0) > 0).length,
    [lessonProgress]
  );

  const weakestChars = useMemo(() => {
    return Object.values(charStats)
      .filter((st) => st.hits + st.misses >= 2 && st.char !== ' ')
      .map((st) => {
        const total = st.hits + st.misses;
        return {
          ...st,
          total,
          accuracy: Math.round((st.hits / total) * 100),
        };
      })
      .sort((a, b) => a.accuracy - b.accuracy || b.misses - a.misses)
      .slice(0, 6);
  }, [charStats]);

  const generatedDate = useMemo(() => {
    return new Date().toLocaleDateString(km ? 'km-KH' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, [km]);

  const reportId = useMemo(
    () => `RPT-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    []
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] dark:bg-slate-950/75"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="font-khmer-ui max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Modal Header (Hidden on Print) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-blue-700 dark:text-sky-400" />
            <div>
              <h2 id="progress-report-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {km ? 'នាំចេញរបាយការណ៍វឌ្ឍនភាពសិស្ស (PDF)' : 'Export Student Progress Report (PDF)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {km
                  ? 'បញ្ចូលឈ្មោះសិស្ស និងជ្រើសរើសរយៈពេល រួចចុច បោះពុម្ព / រក្សាទុកជា PDF។'
                  : 'Customize student details and timeframe, then print or save as a formatted PDF summary.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close progress report modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Report Configuration Controls (Hidden on Print) */}
        <div className="print:hidden mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="report-student-name" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {km ? 'ឈ្មោះសិស្ស' : 'Student Name'}
            </label>
            <input
              id="report-student-name"
              type="text"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                onUpdateProfileNames(e.target.value, schoolName);
              }}
              placeholder={km ? 'វាយឈ្មោះសិស្ស...' : 'Enter student name...'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <label htmlFor="report-school-name" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {km ? 'សាលា / ថ្នាក់ / គ្រូបង្រៀន' : 'School / Class / Instructor'}
            </label>
            <input
              id="report-school-name"
              type="text"
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                onUpdateProfileNames(studentName, e.target.value);
              }}
              placeholder={km ? 'ឧ. មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី' : 'e.g. RLC Training Center'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {km ? 'រយៈពេលរបាយការណ៍' : 'Report Period'}
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  ['all', km ? 'ទាំងអស់' : 'All Time'],
                  ['7d', km ? '៧ ថ្ងៃ' : '7 Days'],
                  ['30d', km ? '៣០ ថ្ងៃ' : '30 Days'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRange(id)}
                  className={`rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                    range === id
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="print:hidden mt-3">
          <label htmlFor="report-teacher-note" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            {km ? 'មតិយោបល់របស់គ្រូ / កំណត់ចំណាំ (ជម្រើស)' : 'Instructor / Student Remarks (Optional)'}
          </label>
          <input
            id="report-teacher-note"
            type="text"
            value={teacherNote}
            onChange={(e) => setTeacherNote(e.target.value)}
            placeholder={
              km
                ? 'ឧ. វាយព្យញ្ជនៈជួរកណ្តាលបានល្អ សូមបន្តហ្វឹកហាត់ជើងអក្សរខ្មែរ...'
                : 'e.g. Strong home-row posture; continue practicing Coeng subscripts.'
            }
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
          />
        </div>

        {/* Printable Document Preview */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-100 p-3 sm:p-5 print:border-0 print:bg-white print:p-0 dark:border-slate-800 dark:bg-slate-950">
          <article
            id="printable-progress-report"
            className="mx-auto space-y-6 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 text-slate-900 shadow-xs print:border-0 print:p-0 print:shadow-none"
          >
            {/* Document Header */}
            <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
              <div>
                <div className="text-xs font-semibold tracking-wider text-blue-700">
                  SASTRATYPE · KHMER UNICODE &amp; ENGLISH TYPING
                </div>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {km ? 'របាយការណ៍វឌ្ឍនភាពការសិក្សាវាយអក្សរ' : 'Comprehensive Student Progress Report'}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span>
                    {km ? 'សិស្ស៖ ' : 'Student: '}
                    <strong className="text-slate-900">{studentName.trim() || defaultStudentLabel}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {km ? 'សាលា/ថ្នាក់៖ ' : 'Institution: '}
                    <strong className="text-slate-900">{schoolName.trim() || defaultSchoolLabel}</strong>
                  </span>
                </div>
              </div>

              <div className="text-right text-xs text-slate-500 font-mono">
                <div className="font-semibold text-slate-800">{reportId}</div>
                <div className="font-khmer-ui mt-0.5">{generatedDate}</div>
                <div className="mt-0.5">
                  {km ? `សរុប ${filteredSessions.length} វគ្គ` : `${filteredSessions.length} sessions`}
                </div>
              </div>
            </header>

            {/* Executive Summary KPI Grid */}
            <section>
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {km ? '១. សង្ខេបលទ្ធផលទូទៅ' : '1. Performance Summary'}
              </h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {[
                  {
                    label: km ? 'ល្បឿនមធ្យម' : 'Avg Speed',
                    value: `${metrics.avgWpm} WPM`,
                    accent: 'text-slate-900',
                  },
                  {
                    label: km ? 'ល្បឿនខ្ពស់បំផុត' : 'Peak Speed',
                    value: `${metrics.peakWpm} WPM`,
                    accent: 'text-blue-700',
                  },
                  {
                    label: km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy',
                    value: `${metrics.avgAccuracy}%`,
                    accent: 'text-emerald-700',
                  },
                  {
                    label: km ? 'ពេលហ្វឹកហាត់' : 'Active Time',
                    value: `${metrics.totalMinutes} min`,
                    accent: 'text-slate-900',
                  },
                  {
                    label: km ? 'ស្ទ្រីកជាប់គ្នា' : 'Day Streak',
                    value: `${streakSummary.currentStreak}d (Max ${streakSummary.longestStreak}d)`,
                    accent: 'text-amber-700',
                  },
                  {
                    label: km ? 'ពិន្ទុហ្គេមអក្សរ' : 'Arcade Best',
                    value: `${arcadeHighScore} pts`,
                    accent: 'text-slate-900',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5"
                  >
                    <div className="text-[10px] font-medium text-slate-500">{kpi.label}</div>
                    <div className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${kpi.accent}`}>
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>
              {badgeSummary.badges.some((b) => b.unlocked) && (
                <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/50 px-3 py-2 text-xs text-slate-800">
                  <span className="font-semibold text-amber-900">
                    {km ? 'មេដាយសមិទ្ធផលដែលសម្រេចបាន៖ ' : 'Earned Milestone Medals: '}
                  </span>
                  <span>
                    {badgeSummary.badges
                      .filter((b) => b.unlocked)
                      .map((b) => (km ? b.titleKm : b.title))
                      .join(' · ')}
                  </span>
                </div>
              )}
            </section>

            {/* Curriculum Mastery Breakdown */}
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {km ? '២. វឌ្ឍនភាពកម្មវិធីសិក្សា' : '2. Curriculum Unit Mastery'}
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {totalCoreCompleted} / {LESSONS.length}{' '}
                  {km ? 'មេរៀនបានបញ្ចប់' : 'lessons completed'}
                </span>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <th className="px-3 py-2 font-medium">{km ? 'ជំពូកសិក្សា' : 'Unit'}</th>
                      <th className="px-3 py-2 text-right font-medium">{km ? 'បានបញ្ចប់' : 'Completed'}</th>
                      <th className="px-3 py-2 text-right font-medium">{km ? 'ល្បឿនល្អបំផុត' : 'Best WPM'}</th>
                      <th className="px-3 py-2 text-right font-medium">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {unitMastery.map((u) => (
                      <tr key={u.id}>
                        <td className="px-3 py-1.5 font-medium text-slate-800">{u.title}</td>
                        <td className="px-3 py-1.5 text-right font-mono tabular-nums text-slate-700">
                          {u.completed} / {u.total}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono tabular-nums text-blue-700 font-semibold">
                          {u.bestWpm > 0 ? `${u.bestWpm} WPM` : '—'}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                          {u.avgAccuracy > 0 ? `${u.avgAccuracy}%` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Weak Keys Diagnostic */}
            {weakestChars.length > 0 && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {km ? '៣. គ្រាប់ចុចដែលត្រូវហ្វឹកហាត់បន្ថែម' : '3. Keystroke Focus Areas'}
                </h2>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {weakestChars.map((item) => {
                    const isAscii = /^[\x20-\x7E]+$/.test(item.char);
                    const hint = findKeystrokeHint(
                      item.char,
                      undefined,
                      isAscii ? 'en' : 'km',
                      uiLang
                    );
                    const keyLabel =
                      hint.modifier === 'shift'
                        ? `Shift+${hint.qwerty}`
                        : hint.modifier === 'altGr'
                        ? `AltGr+${hint.qwerty}`
                        : hint.qwerty;
                    return (
                      <div
                        key={item.char}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-khmer flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-slate-50 text-sm font-semibold">
                            {formatStandaloneGlyph(item.char)}
                          </span>
                          <div>
                            <div className="font-mono text-[11px] font-semibold text-slate-800">
                              {keyLabel}
                            </div>
                            <div className="text-[10px] text-slate-500">{hint.fingerLabel}</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-amber-700 tabular-nums">
                          {item.accuracy}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Recent Session Log */}
            {filteredSessions.length > 0 && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {km ? '៤. កំណត់ត្រាការអនុវត្តចុងក្រោយ' : '4. Session Log'}
                </h2>
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <th className="px-3 py-2 font-medium">{km ? 'មេរៀន' : 'Lesson'}</th>
                        <th className="px-3 py-2 text-right font-medium">WPM</th>
                        <th className="px-3 py-2 text-right font-medium">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</th>
                        <th className="px-3 py-2 text-right font-medium">{km ? 'កំហុស' : 'Errors'}</th>
                        <th className="px-3 py-2 text-right font-medium">{km ? 'រយៈពេល' : 'Time'}</th>
                        <th className="px-3 py-2 text-right font-medium">{km ? 'កាលបរិច្ឆេទ' : 'Date'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSessions.slice(0, 12).map((s) => (
                        <tr key={s.id}>
                          <td className="px-3 py-1.5 font-medium text-slate-800">
                            {km ? s.lessonTitleKm : s.lessonTitle}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                            {s.wpm}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums text-emerald-700">
                            {s.accuracy}%
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums text-slate-600">
                            {s.errorCount}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums text-slate-600">
                            {s.elapsedSeconds}s
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono text-[11px] tabular-nums text-slate-500">
                            {new Date(s.timestamp).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Instructor Remarks & Signature */}
            <footer className="border-t border-slate-200 pt-4 text-xs">
              {teacherNote.trim() && (
                <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold text-slate-600">
                    {km ? 'មតិយោបល់របស់គ្រូ / កំណត់ចំណាំ៖' : 'Instructor Remarks:'}
                  </div>
                  <p className="mt-1 text-slate-800">{teacherNote}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-8 pt-2">
                <div>
                  <div className="h-6 border-b border-slate-300" />
                  <div className="mt-1 text-[11px] text-slate-500">
                    {km ? 'ហត្ថលេខាគ្រូបង្រៀន / អាណាព្យាបាល' : 'Instructor / Parent Signature'}
                  </div>
                </div>
                <div>
                  <div className="flex h-6 items-end justify-between border-b border-slate-300 font-mono text-[11px] text-slate-600">
                    <span>{generatedDate}</span>
                    <span>{reportId}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {km ? 'កាលបរិច្ឆេទ និងលេខសម្គាល់របាយការណ៍' : 'Date & Report Verification Code'}
                  </div>
                </div>
              </div>
              <div className="mt-4 text-center text-[11px] text-slate-500">
                រៀបរៀងដោយ មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី
              </div>
            </footer>
          </article>
        </div>

        {/* Footer Actions (Hidden on Print) */}
        <div className="print:hidden mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {km ? 'បិទ' : 'Close'}
          </button>
          <button
            type="button"
            onClick={() =>
              printElementById('printable-progress-report', {
                title: km
                  ? `របាយការណ៍វឌ្ឍនភាព - ${studentName.trim() || defaultStudentLabel}`
                  : `Progress Report - ${studentName.trim() || defaultStudentLabel}`,
                landscape: false,
                uiLang,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{km ? 'បោះពុម្ព / នាំចេញ PDF' : 'Print / Save as PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

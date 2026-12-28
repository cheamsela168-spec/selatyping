import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  FileText,
  Flame,
  Gauge,
  History,
  Keyboard,
  Play,
  Search,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import {
  CharStat,
  DailyGoalConfig,
  Lesson,
  LessonProgress,
  SessionResult,
  StudentStorage,
  UiLanguage,
} from '../types/typing';
import {
  computeDashboardBreakdown,
  computeStudentDashboardKpis,
} from '../utils/analyticsMetrics';
import { evaluateBadges } from '../utils/badges';
import { findKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import {
  BackupImportSummary,
  StudentBackupPayload,
  buildExportPayload,
  parseAndValidateBackup,
} from '../utils/storage';
import { computeStreakSummary } from '../utils/streak';
import { AchievementBadgesPanel, MedalEmblem } from './AchievementBadgesPanel';
import { StreakCalendarChart } from './StreakCalendarChart';
import { StreakGoalWidget } from './StreakGoalWidget';

interface AnalyticsViewProps {
  uiLang: UiLanguage;
  studentStorage: StudentStorage;
  sessions: SessionResult[];
  charStats: Record<string, CharStat>;
  lessonProgress: Record<string, LessonProgress>;
  customLessons: Lesson[];
  arcadeHighScore: number;
  unlockedBadges: Record<string, number>;
  dailyGoal: DailyGoalConfig;
  onUpdateDailyGoal: (goal: DailyGoalConfig) => void;
  onPracticeWeakKeys: (weakChars: string[]) => void;
  onOpenHeatmap?: () => void;
  onOpenCertificate: (session: SessionResult) => void;
  onExportPdfReport: () => void;
  onImportBackup: (
    backup: StudentBackupPayload,
    mode: 'merge' | 'replace'
  ) => BackupImportSummary;
  onClearHistory: () => void;
  onStartPracticing: () => void;
}

type AnalyticsSubTab = 'overview' | 'streaks' | 'history';
type SessionModeFilter = 'all' | 'lesson' | 'exam' | 'timed' | 'arcade';
type ChartRangeCount = 8 | 16 | 30;

function formatSessionTimestamp(ts: number, km: boolean): string {
  const date = new Date(ts);
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return km ? `ថ្ងៃនេះ · ${timeStr}` : `Today · ${timeStr}`;
  if (isYesterday) return km ? `ម្សិលមិញ · ${timeStr}` : `Yesterday · ${timeStr}`;
  const dateStr = date.toLocaleDateString(km ? 'km-KH' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `${dateStr} · ${timeStr}`;
}

function formatModeLabel(s: SessionResult, km: boolean): string {
  if (s.lessonId.startsWith('exam-')) return km ? 'តេសប្រឡង' : 'Pre-Exam';
  if (s.mode === 'arcade') return km ? 'ហ្គេម' : 'Arcade';
  if (s.mode === 'timed') return km ? 'វាស់ម៉ោង' : 'Time';
  if (s.mode === 'words') return km ? 'ពាក្យ' : 'Words';
  if (s.mode === 'paragraph') return km ? 'កថាខណ្ឌ' : 'Paragraph';
  if (s.mode === 'custom') return km ? 'ផ្ទាល់ខ្លួន' : 'Custom';
  return km ? 'មេរៀន' : 'Lesson';
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  uiLang,
  studentStorage,
  sessions,
  charStats,
  lessonProgress,
  customLessons,
  arcadeHighScore,
  unlockedBadges,
  dailyGoal,
  onUpdateDailyGoal,
  onPracticeWeakKeys,
  onOpenHeatmap,
  onOpenCertificate,
  onExportPdfReport,
  onImportBackup,
  onClearHistory,
  onStartPracticing,
}) => {
  const km = uiLang === 'km';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backupMenuRef = useRef<HTMLDivElement | null>(null);

  const [subTab, setSubTab] = useState<AnalyticsSubTab>('overview');
  const [chartRange, setChartRange] = useState<ChartRangeCount>(16);
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);
  const [historySearch, setHistorySearch] = useState('');
  const [modeFilter, setModeFilter] = useState<SessionModeFilter>('all');
  const [backupMenuOpen, setBackupMenuOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<StudentBackupPayload | null>(null);
  const [backupNotice, setBackupNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!backupMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (backupMenuRef.current && !backupMenuRef.current.contains(e.target as Node)) {
        setBackupMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [backupMenuOpen]);

  const studentName = studentStorage.preferences.studentName.trim();

  const kpis = useMemo(
    () => computeStudentDashboardKpis(sessions, lessonProgress),
    [sessions, lessonProgress]
  );

  const breakdown = useMemo(
    () => computeDashboardBreakdown(sessions, lessonProgress, customLessons),
    [sessions, lessonProgress, customLessons]
  );

  const streakSummary = useMemo(
    () => computeStreakSummary(sessions, dailyGoal),
    [sessions, dailyGoal]
  );

  const badgeEval = useMemo(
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

  const spotlightBadges = useMemo(() => {
    const unlockedCount = badgeEval.badges.filter((b) => b.unlocked).length;
    const inProgress = badgeEval.badges
      .filter((b) => !b.unlocked)
      .sort((a, b) => b.progressPct - a.progressPct)
      .slice(0, 2);
    const featured =
      inProgress.length > 0
        ? inProgress
        : badgeEval.badges.filter((b) => b.unlocked).slice(0, 2);
    return {
      unlockedCount,
      totalCount: badgeEval.badges.length,
      featured,
    };
  }, [badgeEval]);

  const weakestChars = useMemo(() => {
    const entries = Object.values(charStats)
      .filter((st) => st.hits + st.misses >= 2 && st.char !== ' ')
      .map((st) => {
        const total = st.hits + st.misses;
        const accuracy = Math.round((st.hits / total) * 100);
        return { ...st, total, accuracy };
      })
      .sort((a, b) => a.accuracy - b.accuracy || b.misses - a.misses);
    return entries.slice(0, 6);
  }, [charStats]);

  // Chronological sessions for interactive SVG trend chart (oldest -> newest)
  const chartSessions = useMemo(() => {
    return [...sessions].slice(0, chartRange).reverse();
  }, [sessions, chartRange]);

  const chartGeometry = useMemo(() => {
    if (chartSessions.length === 0) return null;
    const width = 680;
    const height = 228;
    const padL = 38;
    const padR = 36;
    const padT = 18;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;
    const maxWpm = Math.max(45, Math.ceil((Math.max(...chartSessions.map((s) => s.wpm)) + 12) / 10) * 10);

    const points = chartSessions.map((s, i) => {
      const x =
        chartSessions.length === 1
          ? padL + innerW / 2
          : padL + (i / (chartSessions.length - 1)) * innerW;
      const yWpm = padT + innerH - (s.wpm / maxWpm) * innerH;
      const yAcc = padT + innerH - (Math.min(100, Math.max(0, s.accuracy)) / 100) * innerH;
      return { x, yWpm, yAcc, session: s, index: i };
    });

    const wpmLine = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.yWpm}`).join(' ');
    const accLine = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.yAcc}`).join(' ');
    const areaPath =
      points.length > 1
        ? `${wpmLine} L ${points[points.length - 1].x} ${padT + innerH} L ${points[0].x} ${padT + innerH} Z`
        : '';
    const targetAccY = padT + innerH - 0.95 * innerH;

    return {
      width,
      height,
      padL,
      padR,
      padT,
      padB,
      innerW,
      innerH,
      maxWpm,
      targetAccY,
      points,
      wpmLine,
      accLine,
      areaPath,
    };
  }, [chartSessions]);

  const inspectedPoint = useMemo(() => {
    if (!chartGeometry || chartGeometry.points.length === 0) return null;
    if (
      hoveredChartIdx !== null &&
      hoveredChartIdx >= 0 &&
      hoveredChartIdx < chartGeometry.points.length
    ) {
      return chartGeometry.points[hoveredChartIdx];
    }
    return chartGeometry.points[chartGeometry.points.length - 1];
  }, [chartGeometry, hoveredChartIdx]);

  const filteredHistorySessions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return sessions.filter((s) => {
      if (modeFilter === 'exam' && !s.lessonId.startsWith('exam-')) return false;
      if (modeFilter === 'lesson' && s.mode !== 'lesson') return false;
      if (modeFilter === 'timed' && (s.mode !== 'timed' || s.lessonId.startsWith('exam-')))
        return false;
      if (modeFilter === 'arcade' && s.mode !== 'arcade') return false;
      if (!q) return true;
      return (
        s.lessonTitle.toLowerCase().includes(q) ||
        s.lessonTitleKm.toLowerCase().includes(q) ||
        s.mode.toLowerCase().includes(q)
      );
    });
  }, [sessions, historySearch, modeFilter]);

  const khmerCategory = breakdown.categories.find((c) => c.id === 'khmer');
  const englishCategory = breakdown.categories.find((c) => c.id === 'english');
  const nextSpeedTarget = badgeEval.nextSpeedTarget ?? 75;
  const speedMedalPct = Math.min(100, Math.round((badgeEval.peakKhmerWpm / nextSpeedTarget) * 100));

  const handleExportJson = () => {
    setBackupMenuOpen(false);
    const payload = buildExportPayload(studentStorage);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sela-typing-backup-${dateSlug}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setPendingBackup(null);
    setBackupNotice({
      type: 'success',
      message: km
        ? `បាននាំចេញឯកសារបម្រុងទុក (${sessions.length} ដង, ${customLessons.length} មេរៀនផ្ទាល់ខ្លួន) រួចរាល់។`
        : `Exported backup JSON (${sessions.length} sessions, ${customLessons.length} custom lessons).`,
    });
  };

  const handleExportCsv = () => {
    setBackupMenuOpen(false);
    if (sessions.length === 0) return;
    const headers = [
      'Date',
      'LessonTitle',
      'LessonTitleKm',
      'Mode',
      'WPM',
      'CPM',
      'AccuracyPct',
      'Errors',
      'ElapsedSeconds',
      'ClustersCompleted',
    ];
    const escapeCell = (val: string | number) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = sessions.map((s) =>
      [
        new Date(s.timestamp).toISOString(),
        s.lessonTitle,
        s.lessonTitleKm,
        formatModeLabel(s, false),
        s.wpm,
        s.cpm,
        s.accuracy,
        s.errorCount,
        s.elapsedSeconds,
        s.clustersCompleted,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sela-typing-history-${dateSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupNotice({
      type: 'success',
      message: km
        ? `បាននាំចេញតារាងប្រវត្តិ CSV (${sessions.length} កំណត់ត្រា) រួចរាល់។`
        : `Exported history CSV (${sessions.length} records).`,
    });
  };

  const handleTriggerImport = () => {
    setBackupMenuOpen(false);
    setBackupNotice(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validated = parseAndValidateBackup(text);
      setPendingBackup(validated);
      setBackupNotice(null);
    } catch {
      setPendingBackup(null);
      setBackupNotice({
        type: 'error',
        message: km
          ? 'ឯកសារ JSON មិនត្រឹមត្រូវ ឬមិនមែនជាឯកសារបម្រុងទុករបស់ Sela Typing ទេ។'
          : 'Invalid JSON file or unrecognized Sela Typing backup format.',
      });
    }
  };

  const handleConfirmImport = (mode: 'merge' | 'replace') => {
    if (!pendingBackup) return;
    const summary = onImportBackup(pendingBackup, mode);
    setPendingBackup(null);
    setBackupNotice({
      type: 'success',
      message: km
        ? mode === 'merge'
          ? `បានបញ្ចូលរួមដោយជោគជ័យ៖ បន្ថែម ${summary.sessionsImported} កំណត់ត្រា និង ${summary.customLessonsImported} មេរៀនផ្ទាល់ខ្លួន។`
          : `បានជំនួសទិន្នន័យដោយជោគជ័យ៖ ${summary.totalSessions} កំណត់ត្រា និង ${summary.totalCustomLessons} មេរៀនផ្ទាល់ខ្លួន។`
        : mode === 'merge'
        ? `Merged successfully: added ${summary.sessionsImported} sessions and ${summary.customLessonsImported} custom lessons.`
        : `Replaced successfully: ${summary.totalSessions} sessions and ${summary.totalCustomLessons} custom lessons restored.`,
    });
  };

  const renderBackupDropdown = () => (
    <div ref={backupMenuRef} className="relative">
      <button
        type="button"
        onClick={() => setBackupMenuOpen((prev) => !prev)}
        aria-expanded={backupMenuOpen}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
      >
        <Download className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        <span>{km ? 'ទិន្នន័យបម្រុងទុក' : 'Data & Backup'}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      </button>

      {backupMenuOpen && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1.5 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleExportJson}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true" />
            <span>{km ? 'នាំចេញឯកសារ JSON' : 'Export Backup (JSON)'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleTriggerImport}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>{km ? 'នាំចូលឯកសារ JSON' : 'Import Backup (JSON)'}</span>
          </button>
          {sessions.length > 0 && (
            <button
              type="button"
              role="menuitem"
              onClick={handleExportCsv}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>{km ? 'នាំចេញតារាង CSV' : 'Export History (CSV)'}</span>
            </button>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        aria-label={km ? 'ជ្រើសឯកសារបម្រុងទុក JSON' : 'Choose JSON backup file'}
        onChange={handleFileChange}
      />
    </div>
  );

  const renderBackupBanners = () => (
    <>
      {pendingBackup && (
        <div
          role="region"
          aria-label={km ? 'បញ្ជាក់ការនាំចូល JSON' : 'Confirm JSON import'}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/80 px-5 py-3.5 text-xs text-slate-800 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-slate-100"
        >
          <div className="space-y-0.5">
            <div className="font-semibold text-blue-900 dark:text-sky-300">
              {km ? 'រួចរាល់សម្រាប់នាំចូលឯកសារបម្រុងទុក' : 'Backup ready to import'}
            </div>
            <div className="text-slate-700 dark:text-slate-300">
              {km
                ? `រកឃើញ ${pendingBackup.data.sessions.length} កំណត់ត្រាការហ្វឹកហាត់ និង ${pendingBackup.data.customLessons.length} មេរៀនផ្ទាល់ខ្លួន។ តើអ្នកចង់បញ្ចូលរួម ឬជំនួសទិន្នន័យបច្ចុប្បន្ន?`
                : `Found ${pendingBackup.data.sessions.length} sessions and ${pendingBackup.data.customLessons.length} custom lessons. Merge with or replace your current data?`}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleConfirmImport('merge')}
              className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {km ? 'បញ្ចូលរួម' : 'Merge'}
            </button>
            <button
              type="button"
              onClick={() => handleConfirmImport('replace')}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/40"
            >
              {km ? 'ជំនួសទាំងស្រុង' : 'Replace All'}
            </button>
            <button
              type="button"
              onClick={() => setPendingBackup(null)}
              className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              {km ? 'បោះបង់' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {backupNotice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${
            backupNotice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {backupNotice.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            )}
            <span>{backupNotice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBackupNotice(null)}
            aria-label={km ? 'បិទសារ' : 'Dismiss message'}
            className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );

  if (sessions.length === 0) {
    return (
      <div data-testid="student-dashboard-empty" className="font-khmer-ui space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {km
                ? 'ផ្ទាំងវឌ្ឍនភាពសិស្ស · រក្សាទុកក្នុងកម្មវិធីរុករក'
                : 'Student Progress Dashboard · Saved Locally'}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {studentName
                ? km
                  ? `សួស្តី, ${studentName}`
                  : `Welcome, ${studentName}`
                : km
                ? 'ផ្ទាំងវឌ្ឍនភាព និងទិន្នន័យបម្រុងទុក'
                : 'Typing Progress & Insights'}
            </h1>
          </div>
          {renderBackupDropdown()}
        </div>

        {renderBackupBanners()}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-sky-950/60 dark:text-sky-400">
              <Keyboard className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">
              {km ? 'ចាប់ផ្តើមកសាងទិន្នន័យវឌ្ឍនភាពរបស់អ្នក' : 'Start Building Your Typing Insights'}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {km
                ? 'បញ្ចប់មេរៀនដំបូង ឬតេសសាកល្បង ដើម្បីដោះសោក្រាហ្វវិភាគល្បឿន WPM ការវាស់ភាពត្រឹមត្រូវ និងផែនទីគ្រាប់ចុចដែលត្រូវពង្រឹង។'
                : 'Complete your first typing drill or import a backup to unlock interactive WPM charts, per-key accuracy diagnostics, and milestone medals.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartPracticing}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{km ? 'ចាប់ផ្តើមមេរៀនដំបូង' : 'Start First Lesson'}</span>
              </button>
              <button
                type="button"
                onClick={handleTriggerImport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{km ? 'នាំចូល JSON' : 'Import JSON'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {[
              {
                icon: TrendingUp,
                titleKm: 'ក្រាហ្វនិន្នាការ WPM & ភាពត្រឹមត្រូវ',
                titleEn: 'Interactive Speed & Accuracy Trends',
                descKm: 'តាមដានការរីកចម្រើនរាល់វគ្គហ្វឹកហាត់',
                descEn: 'Track progress across every completed session',
              },
              {
                icon: Target,
                titleKm: 'វិភាគគ្រាប់ចុចខ្សោយស្វ័យប្រវត្តិ',
                titleEn: 'Smart Weak-Key Diagnostics',
                descKm: 'រកឃើញអក្សរខ្មែរដែលឧស្សាហ៍ចុចខុស',
                descEn: 'Pinpoints Khmer characters needing targeted practice',
              },
              {
                icon: Award,
                titleKm: 'មេដាយសមិទ្ធផល និងស្ទ្រីកប្រចាំថ្ងៃ',
                titleEn: 'Milestones & Daily Streak Tracker',
                descKm: 'ដោះសោមេដាយ 30 · 50 · 75 WPM',
                descEn: 'Earn 30 · 50 · 75 WPM milestone medals',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.titleEn}
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {km ? item.titleKm : item.titleEn}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {km ? item.descKm : item.descEn}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <StreakGoalWidget
          uiLang={uiLang}
          sessions={sessions}
          dailyGoal={dailyGoal}
          onUpdateDailyGoal={onUpdateDailyGoal}
          onStartPractice={onStartPracticing}
        />

        <StreakCalendarChart
          uiLang={uiLang}
          sessions={sessions}
          dailyGoal={dailyGoal}
        />

        <AchievementBadgesPanel
          uiLang={uiLang}
          sessions={sessions}
          lessonProgress={lessonProgress}
          arcadeHighScore={arcadeHighScore}
          dailyGoal={dailyGoal}
          unlockedBadges={unlockedBadges}
          customLessons={customLessons}
          variant="full"
        />
      </div>
    );
  }

  return (
    <div data-testid="student-dashboard" className="font-khmer-ui space-y-6">
      {/* Top Command Header & Sub-Navigation */}
      <div className="space-y-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {km ? 'ផ្ទាំងវឌ្ឍនភាពសិស្ស' : 'Student Progress Dashboard'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-blue-700 dark:text-sky-400">
                {km ? breakdown.skillReadiness.titleKm : breakdown.skillReadiness.titleEn}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {breakdown.last7DaysSessions}{' '}
                {km ? 'វគ្គក្នុង ៧ ថ្ងៃចុងក្រោយ' : 'runs in last 7d'}
              </span>
            </div>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {studentName
                ? km
                  ? `សួស្តី, ${studentName} — ទិន្នន័យវឌ្ឍនភាព`
                  : `${studentName} — Performance Dashboard`
                : km
                ? 'ផ្ទាំងវឌ្ឍនភាព និងការវិភាគការវាយអក្សរ'
                : 'Typing Performance Dashboard'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {renderBackupDropdown()}
            <button
              type="button"
              onClick={onExportPdfReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>{km ? 'របាយការណ៍ PDF' : 'PDF Report'}</span>
            </button>
            <button
              type="button"
              onClick={onStartPracticing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{km ? 'ហ្វឹកហាត់បន្ត' : 'Practice Now'}</span>
            </button>
          </div>
        </div>

        {/* Sub-Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={km ? 'ផ្នែកផ្ទាំងវឌ្ឍនភាព' : 'Dashboard sections'}
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900"
          >
            {(
              [
                {
                  id: 'overview',
                  icon: BarChart3,
                  km: 'ទិដ្ឋភាពទូទៅ',
                  en: 'Overview',
                },
                {
                  id: 'streaks',
                  icon: CalendarDays,
                  km: 'ស្ទ្រីក និងមេដាយ',
                  en: 'Streaks & Badges',
                },
                {
                  id: 'history',
                  icon: History,
                  km: `ប្រវត្តិ (${sessions.length})`,
                  en: `History (${sessions.length})`,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`analytics-tab-${tab.id}`}
                  onClick={() => setSubTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{km ? tab.km : tab.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>
              {breakdown.coreCompletedCount}/{breakdown.coreTotalCount}{' '}
              <span className="font-khmer-ui">{km ? 'មេរៀន' : 'lessons'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              ~{kpis.totalMinutes}{' '}
              <span className="font-khmer-ui">{km ? 'នាទីសកម្ម' : 'min active'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {spotlightBadges.unlockedCount}/{spotlightBadges.totalCount}{' '}
              <span className="font-khmer-ui">{km ? 'មេដាយ' : 'badges'}</span>
            </span>
          </div>
        </div>
      </div>

      {renderBackupBanners()}

      {/* OVERVIEW TAB */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          {/* Compact Daily Goal & Streak Snapshot Strip */}
          <section
            aria-label={km ? 'សង្ខេបគោលដៅប្រចាំថ្ងៃ' : 'Daily goal snapshot'}
            className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
              {/* Streak */}
              <div className="flex items-center gap-3.5 lg:col-span-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    streakSummary.currentStreak > 0
                      ? 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-400'
                      : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                  }`}
                >
                  <Flame className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {streakSummary.currentStreak}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {km ? 'ថ្ងៃជាប់គ្នា' : 'Day Streak'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {km ? `ខ្ពស់បំផុត ${streakSummary.longestStreak} ថ្ងៃ` : `Best ${streakSummary.longestStreak}d`}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {streakSummary.goalMetToday
                      ? km
                        ? 'សម្រេចគោលដៅហ្វឹកហាត់ថ្ងៃនេះរួចរាល់!'
                        : 'Today’s daily goal completed!'
                      : km
                      ? `ថ្ងៃនេះ៖ ${streakSummary.todayMinutes}/${dailyGoal.targetMinutes} នាទី · ${streakSummary.todaySessions}/${dailyGoal.targetSessions} វគ្គ`
                      : `Today: ${streakSummary.todayMinutes}/${dailyGoal.targetMinutes} min · ${streakSummary.todaySessions}/${dailyGoal.targetSessions} runs`}
                  </p>
                </div>
              </div>

              {/* Dual Progress Bars */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {km ? 'ពេលវេលាថ្ងៃនេះ' : 'Today’s Time'}
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {streakSummary.todayMinutes}/{dailyGoal.targetMinutes}m
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        streakSummary.minutesProgressPct >= 100
                          ? 'bg-emerald-500'
                          : 'bg-blue-600 dark:bg-sky-500'
                      }`}
                      style={{ width: `${Math.min(100, streakSummary.minutesProgressPct)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {km ? 'ចំនួនវគ្គថ្ងៃនេះ' : 'Today’s Runs'}
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {streakSummary.todaySessions}/{dailyGoal.targetSessions}x
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        streakSummary.sessionsProgressPct >= 100
                          ? 'bg-emerald-500'
                          : 'bg-blue-600 dark:bg-sky-500'
                      }`}
                      style={{ width: `${Math.min(100, streakSummary.sessionsProgressPct)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 7-Day Mini Consistency + Link */}
              <div className="flex items-center justify-between gap-3 lg:col-span-3 lg:justify-end">
                <div className="flex items-center gap-1" aria-label={km ? 'សកម្មភាព ៧ ថ្ងៃចុងក្រោយ' : 'Last 7 days activity'}>
                  {streakSummary.last14Days.slice(-7).map((day) => (
                    <div
                      key={day.dateKey}
                      title={`${day.labelFull}: ${day.sessionsCount} ${km ? 'វគ្គ' : 'runs'} · ${day.minutesCount} ${km ? 'នាទី' : 'min'}`}
                      className={`flex h-7 w-7 items-center justify-center rounded-md border font-mono text-[10px] font-semibold tabular-nums ${
                        day.goalMet
                          ? 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-600'
                          : day.sessionsCount > 0
                          ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/70 dark:text-sky-300'
                          : day.isToday
                          ? 'border-blue-400 bg-white text-blue-700 dark:border-sky-500 dark:bg-slate-900 dark:text-sky-300'
                          : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-500'
                      }`}
                    >
                      {day.labelShort}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSubTab('streaks')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap dark:text-sky-400"
                >
                  <span>{km ? 'ប្រតិទិន' : 'Streaks'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* KPI 1: Average Speed */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{km ? 'ល្បឿនមធ្យម' : 'Average Speed'}</span>
                <Gauge className="h-4 w-4 text-blue-600 dark:text-sky-400" aria-hidden="true" />
              </div>
              <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {kpis.avgWpm}
                </span>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">WPM</span>
                {kpis.recentWpmDelta !== 0 && (
                  <span
                    className={`ml-auto text-xs font-semibold ${
                      kpis.recentWpmDelta > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {kpis.recentWpmDelta > 0 ? `+${kpis.recentWpmDelta}` : kpis.recentWpmDelta} WPM
                  </span>
                )}
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span>
                  KM {khmerCategory?.avgWpm || 0}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  EN {englishCategory?.avgWpm || 0}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-khmer-ui">
                  {sessions.length} {km ? 'វគ្គ' : 'runs'}
                </span>
              </div>
            </div>

            {/* KPI 2: Peak Speed */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{km ? 'ល្បឿនខ្ពស់បំផុត' : 'Peak Speed'}</span>
                <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              </div>
              <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-3xl font-bold tracking-tight text-blue-700 dark:text-sky-400">
                  {kpis.peakWpm}
                </span>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">WPM</span>
                <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                  {km ? 'គោលដៅ' : 'Next'} {nextSpeedTarget}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
                  style={{ width: `${speedMedalPct}%` }}
                />
              </div>
            </div>

            {/* KPI 3: Average Accuracy */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{km ? 'ភាពត្រឹមត្រូវមធ្យម' : 'Average Accuracy'}</span>
                <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  {kpis.avgAccuracy}%
                </span>
                <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                  {kpis.avgAccuracy >= 95
                    ? km
                      ? 'ល្អប្រសើរ'
                      : 'On target'
                    : km
                    ? 'គោលដៅ ≥95%'
                    : 'Target ≥95%'}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full ${
                    kpis.avgAccuracy >= 95
                      ? 'bg-emerald-500'
                      : kpis.avgAccuracy >= 88
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, kpis.avgAccuracy)}%` }}
                />
              </div>
            </div>

            {/* KPI 4: Curriculum & Pre-Exam */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{km ? 'វឌ្ឍនភាពមេរៀន និងប្រឡង' : 'Curriculum & Pre-Exam'}</span>
                <ClipboardCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              </div>
              <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {breakdown.coreCompletedCount}
                  <span className="text-lg font-medium text-slate-400 dark:text-slate-500">
                    /{breakdown.coreTotalCount}
                  </span>
                </span>
                <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                  {kpis.examAttempts > 0
                    ? km
                      ? `ប្រឡងជាប់ ${kpis.examPassCount}/${kpis.examAttempts}`
                      : `Exam ${kpis.examPassCount}/${kpis.examAttempts}`
                    : `${breakdown.coreCompletionPct}%`}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-500 dark:bg-amber-400"
                  style={{ width: `${breakdown.coreCompletionPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Main Two-Column Analytics Row: Interactive Chart (7 cols) + Weak Keys (5 cols) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive WPM & Accuracy Trend Chart */}
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {km ? 'និន្នាការល្បឿន និងភាពត្រឹមត្រូវ' : 'WPM & Accuracy Trend'}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {km
                        ? `បង្ហាញលទ្ធផល ${chartSessions.length} វគ្គចុងក្រោយ · ចុច ឬដាក់ Mouse លើចំណុចដើម្បីមើលលម្អិត`
                        : `Showing last ${chartSessions.length} runs · Hover or tap any point to inspect`}
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label={km ? 'ចំនួនវគ្គលើក្រាហ្វ' : 'Chart session range'}
                    className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-950"
                  >
                    {([8, 16, 30] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => {
                          setChartRange(count);
                          setHoveredChartIdx(null);
                        }}
                        className={`rounded-md px-2.5 py-1 font-mono transition-colors ${
                          chartRange === count
                            ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Inspected Point Readout Strip */}
                {inspectedPoint && (
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50/90 px-3.5 py-2 text-xs dark:bg-slate-800/50">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                        #{inspectedPoint.index + 1}
                      </span>
                      <span className="font-khmer truncate font-semibold text-slate-900 dark:text-slate-100">
                        {km ? inspectedPoint.session.lessonTitleKm : inspectedPoint.session.lessonTitle}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                        {formatSessionTimestamp(inspectedPoint.session.timestamp, km)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="font-bold text-blue-700 dark:text-sky-400">
                        {inspectedPoint.session.wpm} WPM
                      </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {inspectedPoint.session.accuracy}%
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {inspectedPoint.session.errorCount} {km ? 'កំហុស' : 'err'}
                      </span>
                    </div>
                  </div>
                )}

                {chartGeometry && (
                  <div className="mt-3 w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                      className="h-56 w-full select-none"
                      role="img"
                      aria-label="Interactive typing WPM and accuracy trend chart"
                      onMouseLeave={() => setHoveredChartIdx(null)}
                    >
                      <defs>
                        <linearGradient id="dashWpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal grid lines */}
                      {[0.25, 0.5, 0.75, 1].map((frac) => {
                        const y = chartGeometry.padT + chartGeometry.innerH * (1 - frac);
                        const labelVal = Math.round(chartGeometry.maxWpm * frac);
                        return (
                          <g key={frac}>
                            <line
                              x1={chartGeometry.padL}
                              x2={chartGeometry.width - chartGeometry.padR}
                              y1={y}
                              y2={y}
                              className="stroke-slate-200/80 dark:stroke-slate-800"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={chartGeometry.padL - 8}
                              y={y + 3}
                              textAnchor="end"
                              className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                            >
                              {labelVal}
                            </text>
                          </g>
                        );
                      })}

                      {/* Right Y-axis 95% Accuracy Target Reference */}
                      <line
                        x1={chartGeometry.padL}
                        x2={chartGeometry.width - chartGeometry.padR}
                        y1={chartGeometry.targetAccY}
                        y2={chartGeometry.targetAccY}
                        className="stroke-emerald-500/40 dark:stroke-emerald-400/35"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={chartGeometry.width - chartGeometry.padR + 5}
                        y={chartGeometry.targetAccY + 3}
                        textAnchor="start"
                        className="fill-emerald-600/80 dark:fill-emerald-400/80 font-mono text-[9px]"
                      >
                        95%
                      </text>

                      {/* X-axis baseline */}
                      <line
                        x1={chartGeometry.padL}
                        x2={chartGeometry.width - chartGeometry.padR}
                        y1={chartGeometry.padT + chartGeometry.innerH}
                        y2={chartGeometry.padT + chartGeometry.innerH}
                        className="stroke-slate-300 dark:stroke-slate-700"
                      />

                      {/* Crosshair for inspected point */}
                      {inspectedPoint && (
                        <line
                          x1={inspectedPoint.x}
                          x2={inspectedPoint.x}
                          y1={chartGeometry.padT}
                          y2={chartGeometry.padT + chartGeometry.innerH}
                          className="stroke-blue-500/35 dark:stroke-sky-400/35"
                          strokeWidth="1.25"
                          strokeDasharray="3 2"
                        />
                      )}

                      {chartGeometry.areaPath && (
                        <path d={chartGeometry.areaPath} fill="url(#dashWpmAreaGrad)" />
                      )}

                      {chartGeometry.points.length > 1 && (
                        <>
                          <path
                            d={chartGeometry.accLine}
                            fill="none"
                            className="stroke-emerald-600 dark:stroke-emerald-400"
                            strokeWidth="1.75"
                            strokeDasharray="4 3"
                          />
                          <path
                            d={chartGeometry.wpmLine}
                            fill="none"
                            className="stroke-blue-700 dark:stroke-sky-400"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                        </>
                      )}

                      {chartGeometry.points.map((pt, idx) => {
                        const isSelected = inspectedPoint?.index === idx;
                        return (
                          <g
                            key={pt.session.id}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredChartIdx(idx)}
                            onClick={() => setHoveredChartIdx(idx)}
                          >
                            {/* Wide invisible hit column for effortless hover/tap */}
                            <rect
                              x={pt.x - 14}
                              y={chartGeometry.padT}
                              width="28"
                              height={chartGeometry.innerH + 14}
                              fill="transparent"
                            />
                            <circle
                              cx={pt.x}
                              cy={pt.yAcc}
                              r={isSelected ? 4 : 2.75}
                              className="fill-emerald-600 dark:fill-emerald-400 transition-all"
                            />
                            <circle
                              cx={pt.x}
                              cy={pt.yWpm}
                              r={isSelected ? 6 : 4}
                              className="fill-blue-700 stroke-white dark:fill-sky-400 dark:stroke-slate-900 transition-all"
                              strokeWidth={isSelected ? 2 : 1.5}
                            />
                            {(chartGeometry.points.length <= 16 || idx % 2 === 0 || isSelected) && (
                              <text
                                x={pt.x}
                                y={chartGeometry.height - 8}
                                textAnchor="middle"
                                className={`font-mono text-[10px] ${
                                  isSelected
                                    ? 'fill-blue-700 font-bold dark:fill-sky-400'
                                    : 'fill-slate-400 dark:fill-slate-500'
                                }`}
                              >
                                #{idx + 1}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-blue-700 dark:bg-sky-400" aria-hidden="true" />
                    <span>{km ? 'ល្បឿន (WPM)' : 'Speed (WPM)'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
                    <span>{km ? 'ភាពត្រឹមត្រូវ (%)' : 'Accuracy (%)'}</span>
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums">
                  {km
                    ? `កំហុសមធ្យម ${breakdown.avgErrorsPerSession} / វគ្គ`
                    : `Avg ${breakdown.avgErrorsPerSession} errors / run`}
                </span>
              </div>
            </section>

            {/* Weakest Characters Diagnostic */}
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {km ? 'គ្រាប់ចុចដែលវាយខុសញឹកញាប់' : 'Weakest Characters'}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {km
                        ? 'តួអក្សរដែលមានភាពត្រឹមត្រូវទាបបំផុត'
                        : 'Keys needing targeted finger drill'}
                    </p>
                  </div>
                  {onOpenHeatmap && (
                    <button
                      type="button"
                      onClick={onOpenHeatmap}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                    >
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{km ? 'ផែនទីកំហុស' : 'Heatmap'}</span>
                    </button>
                  )}
                </div>

                {weakestChars.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                    {km
                      ? 'បន្តការហ្វឹកហាត់ដើម្បីប្រមូលទិន្នន័យគ្រាប់ចុចបន្ថែម។'
                      : 'Keep practicing to gather enough per-character data.'}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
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

                      const barTone =
                        item.accuracy >= 90
                          ? 'bg-emerald-500'
                          : item.accuracy >= 75
                          ? 'bg-amber-500'
                          : 'bg-rose-500';

                      return (
                        <div
                          key={item.char}
                          className="flex items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-khmer flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                              {formatStandaloneGlyph(item.char)}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate font-medium text-slate-800 dark:text-slate-200">
                                {hint.roleLabel} ·{' '}
                                <span className="font-mono text-slate-500 dark:text-slate-400">
                                  {keyLabel}
                                </span>
                              </div>
                              <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                                {km
                                  ? `ត្រូវ ${item.hits} / ខុស ${item.misses}`
                                  : `${item.hits} hits / ${item.misses} misses`}
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 sm:block dark:bg-slate-800">
                              <div
                                className={`h-full rounded-full ${barTone}`}
                                style={{ width: `${item.accuracy}%` }}
                              />
                            </div>
                            <span
                              className={`w-10 text-right font-mono text-xs font-bold tabular-nums ${
                                item.accuracy >= 90
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : item.accuracy >= 75
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {item.accuracy}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onPracticeWeakKeys(weakestChars.map((w) => w.char))}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <span>{km ? 'ហ្វឹកហាត់គ្រាប់ចុចខ្សោយ' : 'Practice Weak Keys'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </section>
          </div>

          {/* Secondary Two-Column Insights: Category Performance + Milestone Spotlight */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Category & Language Performance */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {km ? 'លទ្ធផលតាមប្រភេទ និងភាសា' : 'Performance by Category'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {km
                      ? 'ប្រៀបធៀបល្បឿនខ្មែរ អង់គ្លេស តេសប្រឡង និងហ្គេម'
                      : 'Compare Khmer, English, Pre-Exam, and Arcade runs'}
                  </p>
                </div>
                <BookOpen className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {breakdown.categories.map((cat) => {
                  const pctOfPeak =
                    kpis.peakWpm > 0 && cat.bestWpm > 0
                      ? Math.min(100, Math.round((cat.bestWpm / Math.max(kpis.peakWpm, 40)) * 100))
                      : 0;
                  return (
                    <div key={cat.id} className="py-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {km ? cat.labelKm : cat.labelEn}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                            {cat.sessionsCount} {km ? 'វគ្គ' : 'runs'}
                          </span>
                        </div>

                        {cat.sessionsCount > 0 ? (
                          <div className="flex items-center gap-3 font-mono tabular-nums">
                            <span className="text-slate-500 dark:text-slate-400">
                              {km ? 'មធ្យម' : 'Avg'} <strong className="text-slate-900 dark:text-slate-100">{cat.avgWpm}</strong>
                            </span>
                            <span className="text-blue-700 dark:text-sky-400 font-semibold">
                              {km ? 'ខ្ពស់បំផុត' : 'Best'} {cat.bestWpm}
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              {cat.avgAccuracy}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            {km ? 'មិនទាន់មានទិន្នន័យ' : 'No runs yet'}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-600/80 transition-all duration-300 dark:bg-sky-500/80"
                          style={{ width: `${pctOfPeak}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Skill Readiness & Next Milestone Badges */}
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {km ? 'កម្រិតជំនាញ និងមេដាយបន្ទាប់' : 'Skill Readiness & Next Milestones'}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {km
                        ? `ដោះសោរបាន ${spotlightBadges.unlockedCount} ក្នុងចំណោម ${spotlightBadges.totalCount} មេដាយ`
                        : `Unlocked ${spotlightBadges.unlockedCount} of ${spotlightBadges.totalCount} achievement badges`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubTab('streaks')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap dark:text-sky-400"
                  >
                    <span>{km ? 'មើលទាំងអស់' : 'All Badges'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Current Skill Readiness Bar */}
                <div className="rounded-xl bg-slate-50/90 p-3.5 dark:bg-slate-800/50">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-blue-600 dark:text-sky-400" aria-hidden="true" />
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {km ? breakdown.skillReadiness.titleKm : breakdown.skillReadiness.titleEn}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                      {breakdown.skillReadiness.nextThresholdWpm
                        ? km
                          ? `កម្រិតបន្ទាប់៖ ${breakdown.skillReadiness.nextThresholdWpm} WPM`
                          : `Next tier: ${breakdown.skillReadiness.nextThresholdWpm} WPM`
                        : km
                        ? 'កម្រិតកំពូល'
                        : 'Top Tier'}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-blue-700 transition-all duration-300 dark:bg-sky-400"
                      style={{ width: `${breakdown.skillReadiness.progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Featured Next 2 Milestones */}
                <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {spotlightBadges.featured.map((badge) => (
                    <div key={badge.id} className="flex items-center gap-3.5 py-3">
                      <MedalEmblem badge={badge} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                            {km ? badge.titleKm : badge.title}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                            {badge.unlocked ? (km ? 'ដោះសោរហើយ' : 'Unlocked') : `${badge.progressPct}%`}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              badge.unlocked
                                ? 'bg-emerald-500'
                                : 'bg-blue-600 dark:bg-sky-500'
                            }`}
                            style={{ width: `${badge.progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Compact Recent Practice Table (Latest 6) */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600 dark:text-sky-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {km ? 'កំណត់ត្រាការហ្វឹកហាត់ថ្មីៗ' : 'Recent Practice Log'}
                </h2>
              </div>
              {sessions.length > 6 && (
                <button
                  type="button"
                  onClick={() => setSubTab('history')}
                  className="text-xs font-semibold text-blue-700 hover:underline dark:text-sky-400"
                >
                  {km ? `មើលទាំងអស់ (${sessions.length})` : `View all (${sessions.length})`}
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                    <th className="px-5 py-2.5 font-medium">{km ? 'មេរៀន / វិញ្ញាសា' : 'Lesson / Exam'}</th>
                    <th className="px-4 py-2.5 font-medium">{km ? 'កាលបរិច្ឆេទ' : 'When'}</th>
                    <th className="px-4 py-2.5 font-medium">{km ? 'របៀប' : 'Mode'}</th>
                    <th className="px-4 py-2.5 font-medium text-right">WPM</th>
                    <th className="px-4 py-2.5 font-medium text-right">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</th>
                    <th className="px-4 py-2.5 font-medium text-right">{km ? 'កំហុស' : 'Errors'}</th>
                    <th className="px-4 py-2.5 font-medium text-right">{km ? 'រយៈពេល' : 'Duration'}</th>
                    <th className="px-5 py-2.5 font-medium text-right">{km ? 'វិញ្ញាបនបត្រ' : 'Certificate'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {sessions.slice(0, 6).map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3">
                        <div className="font-khmer font-medium text-slate-900 dark:text-slate-100">
                          {km ? s.lessonTitleKm : s.lessonTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {km ? s.lessonTitle : s.lessonTitleKm}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {formatSessionTimestamp(s.timestamp, km)}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatModeLabel(s, km)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {s.wpm}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                          s.accuracy >= 95
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : s.accuracy >= 85
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {s.accuracy}%
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                        {s.errorCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {s.elapsedSeconds}s
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenCertificate(s)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400 dark:hover:bg-slate-700"
                        >
                          <Award className="h-3 w-3" aria-hidden="true" />
                          <span>{km ? 'វិញ្ញាបនបត្រ' : 'Certificate'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* STREAKS & ACHIEVEMENT BADGES TAB */}
      {subTab === 'streaks' && (
        <div className="space-y-6">
          <StreakGoalWidget
            uiLang={uiLang}
            sessions={sessions}
            dailyGoal={dailyGoal}
            onUpdateDailyGoal={onUpdateDailyGoal}
            onStartPractice={onStartPracticing}
          />

          <StreakCalendarChart
            uiLang={uiLang}
            sessions={sessions}
            dailyGoal={dailyGoal}
          />

          <AchievementBadgesPanel
            uiLang={uiLang}
            sessions={sessions}
            lessonProgress={lessonProgress}
            arcadeHighScore={arcadeHighScore}
            dailyGoal={dailyGoal}
            unlockedBadges={unlockedBadges}
            customLessons={customLessons}
            variant="full"
          />
        </div>
      )}

      {/* FULL SEARCHABLE HISTORY & DATA MANAGEMENT TAB */}
      {subTab === 'history' && (
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder={km ? 'ស្វែងរកមេរៀន ឬវិញ្ញាសា...' : 'Search lesson or exam...'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950">
                  {(
                    [
                      { id: 'all', km: 'ទាំងអស់', en: 'All' },
                      { id: 'lesson', km: 'មេរៀន', en: 'Lessons' },
                      { id: 'exam', km: 'ប្រឡង', en: 'Pre-Exam' },
                      { id: 'timed', km: 'វាស់ម៉ោង', en: 'Timed' },
                      { id: 'arcade', km: 'ហ្គេម', en: 'Arcade' },
                    ] as const
                  ).map((m) => {
                    const active = modeFilter === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setModeFilter(m.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {km ? m.km : m.en}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <span>{km ? 'នាំចេញ CSV' : 'Export CSV'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmClearOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{km ? 'សម្អាតប្រវត្តិ' : 'Reset History'}</span>
                </button>
              </div>
            </div>

            {confirmClearOpen && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-200 bg-rose-50/80 px-5 py-3 text-xs dark:border-rose-900/60 dark:bg-rose-950/40">
                <span className="font-medium text-rose-900 dark:text-rose-200">
                  {km
                    ? 'តើអ្នកប្រាកដជាចង់លុបប្រវត្តិការហ្វឹកហាត់ និងស្ថិតិគ្រាប់ចុចទាំងអស់មែនទេ? មេរៀនផ្ទាល់ខ្លួននឹងត្រូវរក្សាទុក។'
                    : 'Reset all practice history and character stats? Custom lessons will be kept.'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClearOpen(false);
                      onClearHistory();
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
                  >
                    {km ? 'បញ្ជាក់ការលុប' : 'Confirm Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {km ? 'បោះបង់' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                    <th className="px-5 py-2.5 font-medium">{km ? 'មេរៀន / វិញ្ញាសា' : 'Lesson / Exam'}</th>
                    <th className="px-4 py-2.5 font-medium">{km ? 'កាលបរិច្ឆេទ' : 'When'}</th>
                    <th className="px-4 py-2.5 font-medium">{km ? 'របៀប' : 'Mode'}</th>
                    <th className="px-4 py-2.5 font-medium text-right">WPM</th>
                    <th className="px-4 py-2.5 font-medium text-right">CPM</th>
                    <th className="px-4 py-2.5 font-medium text-right">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</th>
                    <th className="px-4 py-2.5 font-medium text-right">{km ? 'កំហុស' : 'Errors'}</th>
                    <th className="px-4 py-2.5 font-medium text-right">{km ? 'រយៈពេល' : 'Duration'}</th>
                    <th className="px-5 py-2.5 font-medium text-right">{km ? 'វិញ្ញាបនបត្រ' : 'Certificate'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredHistorySessions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-10 text-center text-slate-500 dark:text-slate-400">
                        {km
                          ? 'មិនមានកំណត់ត្រាត្រូវនឹងការស្វែងរកនេះទេ។'
                          : 'No practice records match your filter.'}
                      </td>
                    </tr>
                  ) : (
                    filteredHistorySessions.slice(0, 40).map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3">
                          <div className="font-khmer font-medium text-slate-900 dark:text-slate-100">
                            {km ? s.lessonTitleKm : s.lessonTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {km ? s.lessonTitle : s.lessonTitleKm}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                          {formatSessionTimestamp(s.timestamp, km)}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {formatModeLabel(s, km)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {s.wpm}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                          {s.cpm}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                            s.accuracy >= 95
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : s.accuracy >= 85
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {s.accuracy}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                          {s.errorCount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {s.elapsedSeconds}s
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onOpenCertificate(s)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400 dark:hover:bg-slate-700"
                          >
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>{km ? 'វិញ្ញាបនបត្រ' : 'Certificate'}</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

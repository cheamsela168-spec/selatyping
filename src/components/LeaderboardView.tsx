import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Download,
  Flame,
  Gamepad2,
  Globe2,
  Lock,
  Medal,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import {
  fetchAdminDashboardUsers,
  fetchCloudLeaderboardEntries,
  publishAdminUsersToLeaderboard,
} from '../firebase';
import {
  AchievementCategory,
  CloudLeaderboardEntry,
  LeaderboardCategory,
  LeaderboardEntry,
  Lesson,
  LessonProgress,
  SessionResult,
  UiLanguage,
} from '../types/typing';
import { rankStudentsList } from '../utils/adminUserMetrics';
import {
  buildRankedLeaderboard,
  computeCategoryStats,
  computeRatingScore,
  evaluateCategoryAchievements,
  getLeaderboardMetric,
  loadSavedLeaderboardEntries,
  saveLeaderboardEntries,
  upsertLeaderboardEntry,
} from '../utils/leaderboard';

interface LeaderboardViewProps {
  uiLang: UiLanguage;
  studentName: string;
  schoolName: string;
  isAdmin?: boolean;
  currentEntryId?: string | null;
  sessions: SessionResult[];
  lessonProgress: Record<string, LessonProgress>;
  customLessons: Lesson[];
  arcadeHighScore: number;
  dailyGoalMinutes: number;
  dailyGoalSessions: number;
  onUpdateProfileNames: (studentName: string, schoolName: string) => void;
  onOpenCertificate: (session: SessionResult) => void;
  onStartPractice: () => void;
}

const RANKING_TABS: Array<{ id: LeaderboardCategory; labelKm: string; labelEn: string }> = [
  { id: 'overall', labelKm: 'សរុបរួម', labelEn: 'Overall' },
  { id: 'khmer', labelKm: 'ខ្មែរ NiDA', labelEn: 'Khmer NiDA' },
  { id: 'english', labelKm: 'English', labelEn: 'English' },
  { id: 'sprint', labelKm: 'ប្រកួតល្បឿន', labelEn: 'Speed Sprint' },
  { id: 'arcade', labelKm: 'ហ្គេមអក្សរ', labelEn: 'Arcade' },
];

const ACHIEVEMENT_CATEGORIES: Array<{
  id: AchievementCategory | 'all';
  labelKm: string;
  labelEn: string;
}> = [
  { id: 'all', labelKm: 'ទាំងអស់', labelEn: 'All' },
  { id: 'khmer', labelKm: 'ខ្មែរ', labelEn: 'Khmer' },
  { id: 'english', labelKm: 'English', labelEn: 'English' },
  { id: 'sprint', labelKm: 'Sprint', labelEn: 'Sprint' },
  { id: 'accuracy', labelKm: 'ភាពត្រឹមត្រូវ', labelEn: 'Accuracy' },
  { id: 'arcade', labelKm: 'ហ្គេម', labelEn: 'Arcade' },
  { id: 'mastery', labelKm: 'ជំនាញ & វិន័យ', labelEn: 'Mastery' },
];

function getCategoryMetricLabel(category: LeaderboardCategory, km: boolean): string {
  switch (category) {
    case 'khmer':
    case 'english':
    case 'sprint':
      return 'WPM';
    case 'arcade':
      return km ? 'ពិន្ទុ' : 'pts';
    default:
      return km ? 'ពិន្ទុសរុប' : 'Rating';
  }
}

function getTierClasses(tier: string): string {
  switch (tier) {
    case 'gold':
      return 'border-yellow-300 bg-yellow-50/75 text-yellow-950 dark:border-yellow-600/70 dark:bg-yellow-950/40 dark:text-yellow-200';
    case 'silver':
      return 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-100';
    case 'bronze':
      return 'border-amber-300 bg-amber-50/75 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200';
    case 'emerald':
      return 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-700/70 dark:bg-emerald-950/40 dark:text-emerald-200';
    case 'blue':
      return 'border-blue-300 bg-blue-50/70 text-blue-950 dark:border-blue-700/70 dark:bg-blue-950/40 dark:text-blue-200';
    case 'amber':
      return 'border-orange-300 bg-orange-50/70 text-orange-950 dark:border-orange-700/70 dark:bg-orange-950/40 dark:text-orange-200';
    default:
      return 'border-rose-300 bg-rose-50/70 text-rose-950 dark:border-rose-700/70 dark:bg-rose-950/40 dark:text-rose-200';
  }
}

function getAchievementIcon(cat: AchievementCategory) {
  switch (cat) {
    case 'khmer':
      return <Award className="h-4 w-4" />;
    case 'english':
      return <Sparkles className="h-4 w-4" />;
    case 'sprint':
      return <Zap className="h-4 w-4" />;
    case 'accuracy':
      return <Target className="h-4 w-4" />;
    case 'arcade':
      return <Gamepad2 className="h-4 w-4" />;
    default:
      return <Flame className="h-4 w-4" />;
  }
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  uiLang,
  studentName,
  schoolName,
  isAdmin = false,
  currentEntryId = null,
  sessions,
  lessonProgress,
  customLessons,
  arcadeHighScore,
  dailyGoalMinutes,
  dailyGoalSessions,
  onUpdateProfileNames,
  onOpenCertificate,
  onStartPractice,
}) => {
  const km = uiLang === 'km';
  const [category, setCategory] = useState<LeaderboardCategory>('overall');
  const [achFilter, setAchFilter] = useState<AchievementCategory | 'all'>('all');
  const [savedEntries, setSavedEntries] = useState<LeaderboardEntry[]>(() =>
    loadSavedLeaderboardEntries()
  );

  // Cloud PII-free student ranking state
  const [cloudEntries, setCloudEntries] = useState<CloudLeaderboardEntry[]>([]);
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [syncingCloud, setSyncingCloud] = useState<boolean>(false);

  // Active student profile editor
  const [draftName, setDraftName] = useState(studentName);
  const [draftSchool, setDraftSchool] = useState(schoolName);
  const [snapshotNotice, setSnapshotNotice] = useState<string | null>(null);

  // Add classmate form (shared computer lab ranking)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSchool, setNewSchool] = useState(schoolName || '');
  const [newKhmerWpm, setNewKhmerWpm] = useState('35');
  const [newEnglishWpm, setNewEnglishWpm] = useState('40');
  const [newSprintWpm, setNewSprintWpm] = useState('32');
  const [newArcadeScore, setNewArcadeScore] = useState('250');
  const [newAccuracy, setNewAccuracy] = useState('96');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const loadCloudRankings = useCallback(async () => {
    setCloudLoading(true);
    setCloudError(null);
    try {
      const items = await fetchCloudLeaderboardEntries();
      setCloudEntries(items);
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setCloudError(
        km
          ? `មិនអាចទាញយកតារាងចំណាត់ថ្នាក់អនឡាញបានទេ (${raw.slice(0, 120)})`
          : `Could not load cloud rankings (${raw.slice(0, 120)})`
      );
    } finally {
      setCloudLoading(false);
    }
  }, [km]);

  useEffect(() => {
    void loadCloudRankings();
  }, [loadCloudRankings]);

  const handleAdminSyncCloudRankings = useCallback(async () => {
    if (!isAdmin) return;
    setSyncingCloud(true);
    setCloudError(null);
    try {
      const res = await fetchAdminDashboardUsers();
      const count = await publishAdminUsersToLeaderboard(res.users);
      await loadCloudRankings();
      setSnapshotNotice(
        km
          ? `បានធ្វើសមកាលកម្មចំណាត់ថ្នាក់សិស្សចំនួន ${count} នាក់រួចរាល់។`
          : `Synced ${count} student rankings to the leaderboard.`
      );
      window.setTimeout(() => setSnapshotNotice(null), 3500);
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setCloudError(
        km
          ? `បរាជ័យក្នុងការធ្វើសមកាលកម្មសិស្ស (${raw.slice(0, 120)})`
          : `Failed to sync student rankings (${raw.slice(0, 120)})`
      );
    } finally {
      setSyncingCloud(false);
    }
  }, [isAdmin, km, loadCloudRankings]);

  const rankedCloud = useMemo(
    () => rankStudentsList(cloudEntries, (e) => e.entryId),
    [cloudEntries]
  );

  const stats = useMemo(
    () => computeCategoryStats(sessions, customLessons, arcadeHighScore),
    [sessions, customLessons, arcadeHighScore]
  );

  const achievements = useMemo(
    () =>
      evaluateCategoryAchievements({
        sessions,
        lessonProgress,
        arcadeHighScore,
        dailyGoalMinutes,
        dailyGoalSessions,
        customLessons,
      }),
    [sessions, lessonProgress, arcadeHighScore, dailyGoalMinutes, dailyGoalSessions, customLessons]
  );

  const unlockedAchCount = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );

  const activeEntry = useMemo<LeaderboardEntry>(() => {
    const cleanName = studentName.trim() || (km ? 'សិស្សបច្ចុប្បន្ន' : 'Current Student');
    const base = {
      id: 'active-local-student',
      studentName: cleanName,
      schoolName: schoolName.trim(),
      khmerBestWpm: stats.khmer.bestWpm,
      englishBestWpm: stats.english.bestWpm,
      sprintBestWpm: stats.sprint.bestWpm,
      arcadeBestScore: stats.arcade.highScore,
      bestAccuracy: stats.overall.bestAccuracy,
      totalSessions: stats.overall.totalRuns,
      unlockedBadgesCount: unlockedAchCount,
      updatedAt: Date.now(),
      isCurrentStudent: true,
    };
    return {
      ...base,
      ratingScore: computeRatingScore(base),
    };
  }, [studentName, schoolName, stats, unlockedAchCount, km]);

  const ranked = useMemo(
    () => buildRankedLeaderboard(savedEntries, activeEntry, category),
    [savedEntries, activeEntry, category]
  );

  const topRuns = useMemo(() => {
    return [...sessions]
      .filter((s) => s.wpm > 0)
      .sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy)
      .slice(0, 6);
  }, [sessions]);

  const filteredAchievements = useMemo(
    () =>
      achFilter === 'all' ? achievements : achievements.filter((a) => a.category === achFilter),
    [achievements, achFilter]
  );

  const handleSaveSnapshot = () => {
    const cleanName = draftName.trim() || (km ? 'សិស្សបច្ចុប្បន្ន' : 'Current Student');
    const cleanSchool = draftSchool.trim();
    onUpdateProfileNames(cleanName, cleanSchool);

    const entry: LeaderboardEntry = {
      ...activeEntry,
      id: `lb_${cleanName.toLowerCase().replace(/\s+/g, '_')}`,
      studentName: cleanName,
      schoolName: cleanSchool,
      updatedAt: Date.now(),
      isCurrentStudent: false,
    };

    const next = upsertLeaderboardEntry(savedEntries, entry);
    setSavedEntries(next);
    saveLeaderboardEntries(next);
    setSnapshotNotice(
      km
        ? `បានរក្សាទុកចំណាត់ថ្នាក់របស់ «${cleanName}» ក្នុងម៉ាស៊ីននេះ។`
        : `Saved "${cleanName}" snapshot to local leaderboard.`
    );
    window.setTimeout(() => setSnapshotNotice(null), 3200);
  };

  const handleAddClassmate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) {
      setFormError(km ? 'សូមបញ្ចូលឈ្មោះសិស្ស។' : 'Please enter a student name.');
      return;
    }
    setFormError(null);
    const khmerWpm = Math.max(0, Math.min(250, Math.round(Number(newKhmerWpm) || 0)));
    const enWpm = Math.max(0, Math.min(250, Math.round(Number(newEnglishWpm) || 0)));
    const spWpm = Math.max(0, Math.min(250, Math.round(Number(newSprintWpm) || 0)));
    const arc = Math.max(0, Math.round(Number(newArcadeScore) || 0));
    const acc = Math.max(0, Math.min(100, Math.round(Number(newAccuracy) || 0)));

    const entry: LeaderboardEntry = {
      id: `peer_${Date.now()}`,
      studentName: clean,
      schoolName: newSchool.trim(),
      khmerBestWpm: khmerWpm,
      englishBestWpm: enWpm,
      sprintBestWpm: spWpm,
      arcadeBestScore: arc,
      bestAccuracy: acc,
      totalSessions: 1,
      unlockedBadgesCount: (khmerWpm >= 30 ? 1 : 0) + (khmerWpm >= 50 ? 1 : 0) + (acc >= 95 ? 1 : 0),
      ratingScore: 0,
      updatedAt: Date.now(),
      isCurrentStudent: false,
    };
    entry.ratingScore = computeRatingScore(entry);

    const next = upsertLeaderboardEntry(savedEntries, entry);
    setSavedEntries(next);
    saveLeaderboardEntries(next);
    setNewName('');
    setShowAddForm(false);
    setSnapshotNotice(
      km ? `បានបន្ថែម «${clean}» ទៅក្នុងតារាងចំណាត់ថ្នាក់។` : `Added "${clean}" to the local ranking.`
    );
    window.setTimeout(() => setSnapshotNotice(null), 3200);
  };

  const handleRemoveEntry = (id: string) => {
    const next = savedEntries.filter((e) => e.id !== id);
    setSavedEntries(next);
    saveLeaderboardEntries(next);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        entries: savedEntries,
        activeStudent: activeEntry,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sela-typing-leaderboard-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleClearSaved = () => {
    setSavedEntries([]);
    saveLeaderboardEntries([]);
    setConfirmClear(false);
  };

  const currentStudentRank = ranked.find((r) => r.isCurrentStudent)?.rank ?? null;

  return (
    <div className="font-khmer-ui space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-end lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-400">
            <Trophy className="h-4 w-4" />
            <span>{km ? 'ចំណាត់ថ្នាក់ និងសមិទ្ធផលក្នុងម៉ាស៊ីន' : 'Local Ranking & Achievements'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">
              {ranked.length} {km ? 'បេក្ខជន' : 'ranked'}
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {km ? 'តារាងចំណាត់ថ្នាក់សិស្ស (Leaderboard)' : 'Student Leaderboard'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {km
              ? 'ប្រៀបធៀបលទ្ធផលវាយអក្សរខ្មែរ អង់គ្លេស Speed Sprint និងហ្គេមអក្សរ ដោយរក្សាទុកក្នុង Local Storage សម្រាប់សិស្សម្នាក់ៗ ឬថ្នាក់រៀនរួម។'
              : 'Compare real Khmer, English, Speed Sprint, and Arcade scores saved in local storage — ideal for personal records or shared classroom PCs.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{km ? 'បន្ថែមឈ្មោះសិស្ស' : 'Add Student Score'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{km ? 'នាំចេញ JSON' : 'Export JSON'}</span>
          </button>
          {savedEntries.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{km ? 'សម្អាត' : 'Clear'}</span>
            </button>
          )}
          {confirmClear && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs dark:border-rose-800 dark:bg-rose-950/60">
              <span className="text-rose-800 dark:text-rose-300">{km ? 'លុបទាំងអស់?' : 'Clear all?'}</span>
              <button
                type="button"
                onClick={handleClearSaved}
                className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700"
              >
                {km ? 'បាទ/ចាស' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded px-2 py-0.5 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {km ? 'ទេ' : 'No'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Inline Student Profile & Snapshot Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lb-student-name"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {km ? 'ឈ្មោះសិស្សបច្ចុប្បន្ន' : 'Active Student Name'}
              </label>
              <input
                id="lb-student-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={km ? 'ឧ. សុខា ចន្ទា' : 'e.g. Sokha Chanda'}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:bg-slate-800"
              />
            </div>
            <div>
              <label
                htmlFor="lb-school-name"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {km ? 'សាលា / ថ្នាក់រៀន' : 'School / Class'}
              </label>
              <input
                id="lb-school-name"
                type="text"
                value={draftSchool}
                onChange={(e) => setDraftSchool(e.target.value)}
                placeholder={km ? 'ឧ. មជ្ឈមណ្ឌល អ អិល ស៊ី' : 'e.g. RLC Training Center'}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <button
            type="button"
            data-testid="save-snapshot-btn"
            onClick={handleSaveSnapshot}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <UserCheck className="h-4 w-4" />
            <span>{km ? 'រក្សាទុកចំណាត់ថ្នាក់' : 'Save Snapshot to Ranking'}</span>
          </button>
        </div>

        {snapshotNotice && (
          <div
            role="status"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{snapshotNotice}</span>
          </div>
        )}

        {/* Active Student KPI Summary */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              label: km ? 'ចំណាត់ថ្នាក់បច្ចុប្បន្ន' : 'Current Rank',
              value: currentStudentRank ? `#${currentStudentRank}` : '—',
              accent: 'text-violet-700 dark:text-violet-400',
            },
            {
              label: km ? 'ខ្មែរល្អបំផុត' : 'Khmer Best',
              value: `${stats.khmer.bestWpm} WPM`,
              accent: 'text-blue-700 dark:text-blue-400',
            },
            {
              label: km ? 'English ល្អបំផុត' : 'English Best',
              value: `${stats.english.bestWpm} WPM`,
              accent: 'text-sky-700 dark:text-sky-400',
            },
            {
              label: km ? 'Sprint ល្អបំផុត' : 'Sprint Best',
              value: `${stats.sprint.bestWpm} WPM`,
              accent: 'text-indigo-700 dark:text-indigo-400',
            },
            {
              label: km ? 'ហ្គេមអក្សរ' : 'Arcade High',
              value: `${arcadeHighScore}`,
              accent: 'text-amber-700 dark:text-amber-400',
            },
            {
              label: km ? 'សមិទ្ធផលដោះសោរ' : 'Achievements',
              value: `${unlockedAchCount}/${achievements.length}`,
              accent: 'text-emerald-700 dark:text-emerald-400',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
              <div className={`mt-0.5 font-mono text-base font-bold tabular-nums ${item.accent}`}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Classmate / Peer Entry Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddClassmate}
          className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 dark:border-blue-800/70 dark:bg-slate-900"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>
                {km ? 'បន្ថែមលទ្ធផលសិស្សរួមថ្នាក់' : 'Add Classmate / Shared Lab Entry'}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {km ? 'បិទ' : 'Close'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={km ? 'ឈ្មោះសិស្ស *' : 'Student name *'}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              value={newSchool}
              onChange={(e) => setNewSchool(e.target.value)}
              placeholder={km ? 'ថ្នាក់ / សាលា' : 'Class / School'}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <div className="flex items-center gap-2">
              <label className="w-24 text-xs text-slate-600 dark:text-slate-400">
                {km ? 'ខ្មែរ WPM' : 'Khmer WPM'}
              </label>
              <input
                type="number"
                min={0}
                max={250}
                value={newKhmerWpm}
                onChange={(e) => setNewKhmerWpm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-24 text-xs text-slate-600 dark:text-slate-400">
                {km ? 'EN WPM' : 'EN WPM'}
              </label>
              <input
                type="number"
                min={0}
                max={250}
                value={newEnglishWpm}
                onChange={(e) => setNewEnglishWpm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-24 text-xs text-slate-600 dark:text-slate-400">
                {km ? 'Sprint WPM' : 'Sprint WPM'}
              </label>
              <input
                type="number"
                min={0}
                max={250}
                value={newSprintWpm}
                onChange={(e) => setNewSprintWpm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-24 text-xs text-slate-600 dark:text-slate-400">
                {km ? 'Arcade' : 'Arcade'}
              </label>
              <input
                type="number"
                min={0}
                value={newArcadeScore}
                onChange={(e) => setNewArcadeScore(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-24 text-xs text-slate-600 dark:text-slate-400">
                {km ? 'ត្រឹមត្រូវ %' : 'Accuracy %'}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={newAccuracy}
                onChange={(e) => setNewAccuracy(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              data-testid="submit-classmate-btn"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {km ? 'រក្សាទុកចូលតារាង' : 'Save to Ranking'}
            </button>
          </div>
          {formError && (
            <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{formError}</p>
          )}
        </form>
      )}

      {/* Live Cloud Student Rankings (PII-Free: no phone or email exposed) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <Globe2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <span>
                {km
                  ? 'ចំណាត់ថ្នាក់សិស្សទាំងអស់ក្នុងប្រព័ន្ធ (Cloud)'
                  : 'All Registered Students Ranking (Cloud)'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {km
                ? 'គណនាចំណាត់ថ្នាក់ដោយស្វ័យប្រវត្តិតាម WPM, ភាពត្រឹមត្រូវ, មេរៀន និងវគ្គហ្វឹកហាត់ (មិនបង្ហាញលេខទូរស័ព្ទ ឬអ៊ីមែល)។'
                : 'Ranked automatically by best WPM, accuracy, completed lessons, and sessions (phone numbers and emails remain private).'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleAdminSyncCloudRankings()}
                disabled={syncingCloud || cloudLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800 transition-colors hover:bg-violet-100 disabled:opacity-50 dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-300 dark:hover:bg-violet-900/50"
              >
                <Trophy className={`h-3.5 w-3.5 ${syncingCloud ? 'animate-pulse' : ''}`} />
                <span>
                  {syncingCloud
                    ? km
                      ? 'កំពុងធ្វើសមកាលកម្ម...'
                      : 'Syncing...'
                    : km
                    ? 'ផ្សព្វផ្សាយសិស្សចាស់'
                    : 'Sync All Students'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void loadCloudRankings()}
              disabled={cloudLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${cloudLoading ? 'animate-spin' : ''}`} />
              <span>{km ? 'ធ្វើបច្ចុប្បន្នភាព' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {cloudError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {cloudError}
          </div>
        )}

        {cloudLoading && rankedCloud.length === 0 ? (
          <div className="space-y-2 py-4">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-9 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : rankedCloud.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
            {isAdmin
              ? km
                ? 'មិនទាន់មានសិស្សផ្សព្វផ្សាយក្នុងតារាងអនឡាញនៅឡើយទេ។ សូមចុច «ផ្សព្វផ្សាយសិស្សចាស់» ខាងលើដើម្បីបង្ហាញចំណាត់ថ្នាក់សិស្សទាំងអស់។'
                : 'No students published to the cloud leaderboard yet. Click "Sync All Students" above to publish existing learners.'
              : km
              ? 'មិនទាន់មានចំណាត់ថ្នាក់សិស្សអនឡាញនៅឡើយទេ។ សូមចុះឈ្មោះ ឬបញ្ចប់វគ្គហ្វឹកហាត់ដើម្បីបង្ហាញចំណាត់ថ្នាក់របស់អ្នក។'
              : 'No cloud student rankings yet. Register or complete a typing session to appear here.'}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
                <tr>
                  <th className="w-20 px-4 py-3 text-center">{km ? 'ចំណាត់ថ្នាក់' : 'Rank'}</th>
                  <th className="px-4 py-3">{km ? 'ឈ្មោះសិស្ស' : 'Student'}</th>
                  <th className="px-3 py-3 text-right">{km ? 'ល្បឿនខ្ពស់បំផុត' : 'Best WPM'}</th>
                  <th className="px-3 py-3 text-right">{km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}</th>
                  <th className="px-3 py-3 text-right">{km ? 'មេរៀន' : 'Lessons'}</th>
                  <th className="px-3 py-3 text-right">{km ? 'វគ្គ' : 'Runs'}</th>
                  <th className="px-4 py-3 text-right">{km ? 'ហ្គេម' : 'Arcade'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rankedCloud.map((entry) => {
                  const isMe = Boolean(currentEntryId && entry.entryId === currentEntryId);
                  return (
                    <tr
                      key={entry.entryId}
                      className={
                        isMe
                          ? 'bg-blue-50/60 dark:bg-blue-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="px-4 py-3 text-center font-mono font-bold tabular-nums">
                        {entry.rank === 1 ? (
                          <span className="inline-flex items-center justify-center gap-1 rounded-md bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300">
                            <Medal className="h-3.5 w-3.5" />1
                          </span>
                        ) : entry.rank === 2 ? (
                          <span className="inline-flex items-center justify-center gap-1 rounded-md bg-slate-200 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            <Medal className="h-3.5 w-3.5" />2
                          </span>
                        ) : entry.rank === 3 ? (
                          <span className="inline-flex items-center justify-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            <Medal className="h-3.5 w-3.5" />3
                          </span>
                        ) : entry.rank !== null ? (
                          <span className="text-slate-700 dark:text-slate-300">#{entry.rank}</span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {entry.displayName}
                          </span>
                          {isMe && (
                            <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              {km ? 'អ្នក' : 'You'}
                            </span>
                          )}
                        </div>
                        {entry.schoolName && (
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {entry.schoolName}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-bold text-violet-700 tabular-nums dark:text-violet-300">
                        {entry.bestWpm} WPM
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
                        {entry.avgAccuracy > 0 ? `${entry.avgAccuracy}%` : '—'}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {entry.completedLessons}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {entry.totalSessions}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {entry.arcadeHighScore}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ranked Leaderboard Table + Category Tabs (Local Classroom / Personal History) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {km ? 'ចំណាត់ថ្នាក់តាមប្រភេទ' : 'Rankings by Category'}
          </h2>
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
          >
            {RANKING_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                onClick={() => setCategory(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  category === tab.id
                    ? 'bg-white text-violet-700 shadow-xs dark:bg-slate-700 dark:text-violet-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {km ? tab.labelKm : tab.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Top 3 Podium Cards */}
        {ranked.length > 0 && (
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {ranked.slice(0, 3).map((entry) => {
              const metric = getLeaderboardMetric(entry, category);
              const medalColor =
                entry.rank === 1
                  ? 'border-yellow-300 bg-yellow-50/70 dark:border-yellow-600/70 dark:bg-yellow-950/35'
                  : entry.rank === 2
                  ? 'border-slate-300 bg-slate-50 dark:border-slate-600 dark:bg-slate-800/70'
                  : 'border-amber-300 bg-amber-50/70 dark:border-amber-700/70 dark:bg-amber-950/35';
              const badgeColor =
                entry.rank === 1
                  ? 'bg-yellow-500 text-white'
                  : entry.rank === 2
                  ? 'bg-slate-500 text-white'
                  : 'bg-amber-600 text-white';

              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${medalColor}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold ${badgeColor}`}
                    >
                      #{entry.rank}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                          {entry.studentName}
                        </span>
                        {entry.isCurrentStudent && (
                          <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            {km ? 'អ្នក' : 'You'}
                          </span>
                        )}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {entry.schoolName || (km ? 'កំណត់ត្រាផ្ទាល់ខ្លួន' : 'Local Profile')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                      {metric}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {getCategoryMetricLabel(category, km)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full Ranked Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
              <tr>
                <th className="w-16 px-4 py-3">{km ? 'លេខ' : 'Rank'}</th>
                <th className="px-4 py-3">{km ? 'ឈ្មោះសិស្ស' : 'Student'}</th>
                <th className="px-3 py-3 text-right">{km ? 'ខ្មែរ' : 'Khmer'}</th>
                <th className="px-3 py-3 text-right">English</th>
                <th className="px-3 py-3 text-right">Sprint</th>
                <th className="px-3 py-3 text-right">{km ? 'ហ្គេម' : 'Arcade'}</th>
                <th className="px-3 py-3 text-right">{km ? 'ត្រឹមត្រូវ' : 'Acc'}</th>
                <th className="px-4 py-3 text-right">{km ? 'ពិន្ទុ' : 'Rating'}</th>
                <th className="w-12 px-2 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ranked.map((entry) => (
                <tr
                  key={entry.id}
                  className={`transition-colors ${
                    entry.isCurrentStudent
                      ? 'bg-blue-50/60 dark:bg-blue-950/35'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="px-4 py-3 font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {entry.rank === 1 ? (
                      <span className="inline-flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
                        <Medal className="h-4 w-4" />1
                      </span>
                    ) : (
                      `#${entry.rank}`
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {entry.studentName}
                      </span>
                      {entry.isCurrentStudent && (
                        <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-900/70 dark:text-blue-200">
                          {km ? 'អ្នកបច្ចុប្បន្ន' : 'Active'}
                        </span>
                      )}
                    </div>
                    {entry.schoolName && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.schoolName}
                      </div>
                    )}
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-mono tabular-nums ${
                      category === 'khmer'
                        ? 'font-bold text-violet-700 dark:text-violet-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {entry.khmerBestWpm} WPM
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-mono tabular-nums ${
                      category === 'english'
                        ? 'font-bold text-violet-700 dark:text-violet-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {entry.englishBestWpm} WPM
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-mono tabular-nums ${
                      category === 'sprint'
                        ? 'font-bold text-violet-700 dark:text-violet-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {entry.sprintBestWpm} WPM
                  </td>
                  <td
                    className={`px-3 py-3 text-right font-mono tabular-nums ${
                      category === 'arcade'
                        ? 'font-bold text-violet-700 dark:text-violet-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {entry.arcadeBestScore}
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {entry.bestAccuracy}%
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono tabular-nums ${
                      category === 'overall'
                        ? 'font-bold text-violet-700 dark:text-violet-300'
                        : 'font-semibold text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {entry.ratingScore}
                  </td>
                  <td className="px-2 py-3 text-center">
                    {!entry.isCurrentStudent && (
                      <button
                        type="button"
                        onClick={() => handleRemoveEntry(entry.id)}
                        aria-label={`Remove ${entry.studentName}`}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {savedEntries.length === 0 && sessions.length === 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
            <span>
              {km
                ? 'មិនទាន់មានកំណត់ត្រាវាយអក្សរនៅឡើយទេ។ ចាប់ផ្តើមហ្វឹកហាត់ដើម្បីបង្កើតចំណាត់ថ្នាក់ពិតប្រាកដ ឬបន្ថែមឈ្មោះសិស្ស។'
                : 'No completed runs recorded yet. Practice a lesson to set your real score or add classmates above.'}
            </span>
            <button
              type="button"
              onClick={onStartPractice}
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
            >
              {km ? 'ចាប់ផ្តើមវាយឥឡូវ' : 'Start Typing'}
            </button>
          </div>
        )}
      </section>

      {/* Personal Top Runs with Certificate */}
      {topRuns.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-slate-100">
            {km ? 'កំណត់ត្រាល្អបំផុតរបស់អ្នក' : 'Your Personal Best Runs'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topRuns.map((run) => (
              <div
                key={run.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {km ? run.lessonTitleKm : run.lessonTitle}
                  </div>
                  <div className="mt-1 flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span className="font-bold text-blue-700 dark:text-blue-400">
                      {run.wpm} WPM
                    </span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {run.accuracy}%
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {new Date(run.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCertificate(run)}
                  className="mt-3 inline-flex items-center gap-1.5 self-start rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-blue-950/60"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>{km ? 'ទាញយកវិញ្ញាបនបត្រ' : 'Certificate'}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category Achievements Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {km
                ? 'សមិទ្ធផលតាមប្រភេទការវាយអក្សរ'
                : 'Achievements Across Typing Categories'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {km
                ? `សម្រេចបាន ${unlockedAchCount} / ${achievements.length} សមិទ្ធផល`
                : `${unlockedAchCount} / ${achievements.length} achievements unlocked`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {ACHIEVEMENT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setAchFilter(cat.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  achFilter === cat.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {km ? cat.labelKm : cat.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAchievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-xl border p-4 transition-colors ${
                ach.unlocked
                  ? getTierClasses(ach.tier)
                  : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      ach.unlocked
                        ? 'bg-white/80 text-slate-900 shadow-xs dark:bg-slate-900/60 dark:text-slate-100'
                        : 'bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                    }`}
                  >
                    {getAchievementIcon(ach.category)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {km ? ach.titleKm : ach.titleEn}
                    </div>
                    <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {ach.category}
                    </div>
                  </div>
                </div>
                {ach.unlocked ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                )}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {km ? ach.descriptionKm : ach.descriptionEn}
              </p>

              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-700">
                  <div
                    style={{ width: `${ach.progressPct}%` }}
                    className={`h-full rounded-full transition-all ${
                      ach.unlocked ? 'bg-emerald-500' : 'bg-blue-600 dark:bg-blue-500'
                    }`}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>
                    {ach.currentValue} / {ach.targetValue} {ach.unitLabel}
                  </span>
                  <span>{ach.progressPct}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

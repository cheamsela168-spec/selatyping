import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Download,
  LogIn,
  LogOut,
  Medal,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  deleteDirectLearnerRecord,
  fetchAdminDashboardUsers,
  grantAdminAccess,
  isBootstrappedAdminEmail,
  publishAdminUsersToLeaderboard,
  revokeAdminAccess,
} from '../firebase';
import { AdminUserRecord, UiLanguage } from '../types/typing';
import {
  AdminLevelFilter,
  AdminUserFilter,
  AdminUserSort,
  TYPING_SKILL_ORDER,
  buildAdminUsersCsv,
  computeAdminUserSummary,
  computeStudentRankMap,
  filterAdminUsers,
  formatGenderLabel,
  formatRelativeActivity,
  getTypingSkillLevelInfo,
} from '../utils/adminUserMetrics';

interface AdminUsersViewProps {
  uiLang: UiLanguage;
  authUser: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onBackToPractice: () => void;
}

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({
  uiLang,
  authUser,
  authLoading,
  isAdmin,
  signingIn,
  authError,
  onSignIn,
  onSignOut,
  onBackToPractice,
}) => {
  const km = uiLang === 'km';
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [serverTotalCount, setServerTotalCount] = useState<number>(0);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [lastUpdatedMs, setLastUpdatedMs] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filter, setFilter] = useState<AdminUserFilter>('all');
  const [levelFilter, setLevelFilter] = useState<AdminLevelFilter>('all');
  const [sort, setSort] = useState<AdminUserSort>('bestWpm');
  const [pendingRoleUid, setPendingRoleUid] = useState<string | null>(null);
  const [publishingRanks, setPublishingRanks] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [adminViewTab, setAdminViewTab] = useState<'all' | 'charts' | 'directory'>('all');

  const loadDirectory = useCallback(async () => {
    if (!authUser || !isAdmin) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const res = await fetchAdminDashboardUsers();
      setUsers(res.users);
      setServerTotalCount(res.totalServerCount);
      setLastUpdatedMs(Date.now());
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setDataError(
        km
          ? `មិនអាចទាញយកបញ្ជីអ្នកប្រើប្រាស់បានទេ (${raw.slice(0, 120)})`
          : `Failed to load user directory (${raw.slice(0, 120)})`
      );
    } finally {
      setLoadingData(false);
    }
  }, [authUser, isAdmin, km]);

  useEffect(() => {
    if (authUser && isAdmin) {
      void loadDirectory();
    } else {
      setUsers([]);
      setServerTotalCount(0);
      setLastUpdatedMs(null);
      setDataError(null);
    }
  }, [authUser, isAdmin, loadDirectory]);

  const summary = useMemo(
    () => computeAdminUserSummary(users, serverTotalCount),
    [users, serverTotalCount]
  );

  // Compute global competition ranks across ALL learners so search/filters preserve true rank.
  const rankMap = useMemo(
    () => computeStudentRankMap(users, (u) => u.uid),
    [users]
  );

  const filteredUsers = useMemo(
    () => filterAdminUsers(users, searchQuery, filter, sort, Date.now(), levelFilter),
    [users, searchQuery, filter, sort, levelFilter]
  );

  const maxBucketValue = useMemo(() => {
    let maxVal = 1;
    for (const bucket of summary.dailyBuckets) {
      maxVal = Math.max(maxVal, bucket.activeCount, bucket.newUsersCount);
    }
    return maxVal;
  }, [summary.dailyBuckets]);

  const handleToggleAdminRole = useCallback(
    async (record: AdminUserRecord) => {
      if (!authUser) return;
      if (isBootstrappedAdminEmail(record.email, record.emailVerified)) return;
      if (record.uid === authUser.uid) return;

      setPendingRoleUid(record.uid);
      setActionNotice(null);
      try {
        if (record.isAdmin) {
          await revokeAdminAccess(record.uid);
          setActionNotice(
            km
              ? `បានដកសិទ្ធិអ្នកគ្រប់គ្រងពី ${record.displayName}`
              : `Revoked admin access from ${record.displayName}`
          );
        } else {
          await grantAdminAccess(record.uid);
          setActionNotice(
            km
              ? `បានផ្តល់សិទ្ធិអ្នកគ្រប់គ្រងដល់ ${record.displayName}`
              : `Granted admin access to ${record.displayName}`
          );
        }
        await loadDirectory();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setActionNotice(
          km ? `បរាជ័យក្នុងការកែប្រែសិទ្ធិ៖ ${msg}` : `Role update failed: ${msg}`
        );
      } finally {
        setPendingRoleUid(null);
      }
    },
    [authUser, km, loadDirectory]
  );

  const handleDeleteDirectLearner = useCallback(
    async (record: AdminUserRecord) => {
      if (!authUser || record.registrationSource !== 'direct') return;
      setPendingRoleUid(record.uid);
      setActionNotice(null);
      try {
        await deleteDirectLearnerRecord(record.uid);
        setActionNotice(
          km
            ? `បានលុបទិន្នន័យអ្នកប្រើប្រាស់ ${record.displayName}`
            : `Removed learner record for ${record.displayName}`
        );
        await loadDirectory();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setActionNotice(
          km ? `បរាជ័យក្នុងការលុប៖ ${msg}` : `Delete failed: ${msg}`
        );
      } finally {
        setPendingRoleUid(null);
      }
    },
    [authUser, km, loadDirectory]
  );

  const handlePublishLeaderboard = useCallback(async () => {
    if (!authUser || !isAdmin || users.length === 0) return;
    setPublishingRanks(true);
    setActionNotice(null);
    try {
      const count = await publishAdminUsersToLeaderboard(users);
      setActionNotice(
        km
          ? `បានផ្សព្វផ្សាយចំណាត់ថ្នាក់សិស្សចំនួន ${count} នាក់ទៅតារាងចំណាត់ថ្នាក់រួមរួចរាល់`
          : `Published ${count} student rankings to the public leaderboard`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setActionNotice(
        km ? `បរាជ័យក្នុងការផ្សព្វផ្សាយចំណាត់ថ្នាក់៖ ${msg}` : `Leaderboard sync failed: ${msg}`
      );
    } finally {
      setPublishingRanks(false);
    }
  }, [authUser, isAdmin, km, users]);

  const handleExportCsv = useCallback(() => {
    const csv = buildAdminUsersCsv(filteredUsers, rankMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `sela-typing-users-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [filteredUsers, rankMap]);

  // 1. Auth resolving state
  if (authLoading) {
    return (
      <section
        aria-label={km ? 'កំពុងផ្ទៀងផ្ទាត់សិទ្ធិ' : 'Checking administrator access'}
        className="font-khmer-ui space-y-5"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      </section>
    );
  }

  // 2. Signed-out Access Gate (Zero user counts or PII exposed)
  if (!authUser) {
    return (
      <section
        data-testid="admin-access-gate"
        className="font-khmer-ui mx-auto max-w-xl py-8"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-sky-400">
              <Shield className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {km
                  ? 'ផ្ទាំងគ្រប់គ្រងចំនួនអ្នកប្រើប្រាស់ (អ្នកគ្រប់គ្រងប្រព័ន្ធ)'
                  : 'System Administrator User Console'}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {km
                  ? 'ដើម្បីការពារឯកជនភាពអ្នកសិក្សា ទិន្នន័យចំនួនអ្នកប្រើប្រាស់ និងស្ថិតិប្រព័ន្ធត្រូវបានបើកឱ្យមើលសម្រាប់តែគណនីអ្នកគ្រប់គ្រងប្រព័ន្ធដែលបានផ្ទៀងផ្ទាត់ប៉ុណ្ណោះ។'
                  : 'To protect learner privacy, total user counts and account analytics are restricted to verified system administrator accounts.'}
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              data-testid="admin-google-signin"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <LogIn className="h-4 w-4" />
              <span>
                {signingIn
                  ? km
                    ? 'កំពុងភ្ជាប់គណនី Google...'
                    : 'Signing in...'
                  : km
                  ? 'ចូលគណនី Google អ្នកគ្រប់គ្រង'
                  : 'Sign in with Google'}
              </span>
            </button>

            <button
              type="button"
              onClick={onBackToPractice}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{km ? 'ត្រឡប់ទៅហ្វឹកហាត់' : 'Back to Practice'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 3. Signed-in Non-Admin Gate (Zero user counts or PII exposed)
  if (!isAdmin) {
    return (
      <section
        data-testid="admin-access-denied"
        className="font-khmer-ui mx-auto max-w-xl py-8"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
              <ShieldOff className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {km ? 'គណនីនេះមិនទាន់មានសិទ្ធិអ្នកគ្រប់គ្រងទេ' : 'Administrator Access Required'}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {km
                  ? `អ្នកបានចូលដោយគណនី ${authUser.email || ''}។ គណនីសិស្សអាចហ្វឹកហាត់ និងរក្សាទុកស្ថិតិផ្ទាល់ខ្លួនបាន ប៉ុន្តែមិនអាចមើលចំនួនអ្នកប្រើប្រាស់សរុបក្នុងប្រព័ន្ធបានទេ។`
                  : `Signed in as ${authUser.email || 'learner account'}. Standard accounts can sync their own typing progress, while system-wide user counts require administrator clearance.`}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <LogIn className="h-4 w-4" />
              <span>{km ? 'ប្តូរគណនី Google' : 'Switch Google Account'}</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{km ? 'ចាកចេញ' : 'Sign Out'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToPractice}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{km ? 'ត្រឡប់ទៅហ្វឹកហាត់' : 'Back to Practice'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 4. Verified System Administrator Dashboard
  return (
    <section
      data-testid="admin-dashboard"
      className="font-khmer-ui space-y-6"
    >
      {/* Top Admin Header Strip + Segmented Sub-Nav */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 shrink-0 text-blue-700 dark:text-sky-400" />
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {km ? 'ផ្ទាំងគ្រប់គ្រង និងស្ថិតិអ្នកប្រើប្រាស់' : 'System User Analytics'}
              </h1>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{authUser.email}</span>
              <span aria-hidden="true">·</span>
              <span>{km ? 'សិទ្ធិអ្នកគ្រប់គ្រងប្រព័ន្ធ' : 'System Administrator'}</span>
              {lastUpdatedMs && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {km ? 'ទិន្នន័យថ្មី៖ ' : 'Synced '}
                    {formatRelativeActivity(lastUpdatedMs, uiLang)}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadDirectory()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>{km ? 'ធ្វើបច្ចុប្បន្នភាព' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handlePublishLeaderboard()}
              disabled={publishingRanks || loadingData || users.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-medium text-violet-800 transition-colors hover:bg-violet-100 disabled:opacity-50 dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-300 dark:hover:bg-violet-900/50"
            >
              <Trophy className={`h-3.5 w-3.5 ${publishingRanks ? 'animate-pulse' : ''}`} />
              <span>
                {publishingRanks
                  ? km
                    ? 'កំពុងធ្វើសមកាលកម្ម...'
                    : 'Syncing...'
                  : km
                  ? 'ផ្សព្វផ្សាយចំណាត់ថ្នាក់'
                  : 'Sync Rankings'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredUsers.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{km ? 'ទាញយក CSV' : 'Export CSV'}</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{km ? 'ចាកចេញ' : 'Sign Out'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <div
            role="tablist"
            aria-label={km ? 'ផ្នែកផ្ទាំងអ្នកគ្រប់គ្រង' : 'Admin dashboard sections'}
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950"
          >
            {(
              [
                { id: 'all', km: 'ទិដ្ឋភាពទូទៅ', en: 'Overview', testId: 'admin-view-all' },
                { id: 'charts', km: 'ស្ថិតិ និងក្រាហ្វ', en: 'Insights & Charts', testId: 'admin-view-charts' },
                { id: 'directory', km: 'បញ្ជីអ្នកប្រើប្រាស់', en: 'User Directory', testId: 'admin-view-directory' },
              ] as const
            ).map((tab) => {
              const active = adminViewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={tab.testId}
                  onClick={() => setAdminViewTab(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-800 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {km ? tab.km : tab.en}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            <span>
              {km ? `សរុប ${summary.totalUsers.toLocaleString()} នាក់` : `${summary.totalUsers.toLocaleString()} total`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {km ? `WPM ខ្ពស់បំផុត ${summary.topWpm}` : `Top ${summary.topWpm} WPM`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {km ? `ភាពត្រឹមត្រូវមធ្យម ${summary.avgAccuracyOverall}%` : `Avg Acc ${summary.avgAccuracyOverall}%`}
            </span>
          </div>
        </div>
      </div>

      {dataError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{dataError}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadDirectory()}
            className="rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white hover:bg-rose-800"
          >
            {km ? 'សាកល្បងម្តងទៀត' : 'Retry'}
          </button>
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-800 dark:border-blue-800/70 dark:bg-blue-950/40 dark:text-blue-200"
        >
          {actionNotice}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{km ? 'អ្នកប្រើប្រាស់សរុប' : 'Total Registered Users'}</span>
            <Users className="h-4 w-4 text-blue-600 dark:text-sky-400" />
          </div>
          <div
            data-testid="admin-total-users"
            className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100"
          >
            {loadingData && users.length === 0 ? '—' : summary.totalUsers.toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {km
                ? `ចុះឈ្មោះថ្ងៃនេះ +${summary.newTodayCount}`
                : `+${summary.newTodayCount} today`}
            </span>
            <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {km ? `${summary.directCount} ផ្ទាល់` : `${summary.directCount} direct`}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              style={{
                width: `${
                  summary.totalUsers > 0
                    ? Math.max(6, Math.round((summary.directCount / summary.totalUsers) * 100))
                    : 0
                }%`,
              }}
              className="h-full rounded-full bg-blue-600 dark:bg-sky-400"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{km ? 'សកម្មក្នុង ២៤ ម៉ោង' : 'Active Today (24h)'}</span>
            <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {loadingData && users.length === 0 ? '—' : summary.activeTodayCount.toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {summary.totalUsers > 0
                ? `${Math.round((summary.activeTodayCount / summary.totalUsers) * 100)}% ${
                    km ? 'នៃអ្នកប្រើប្រាស់សរុប' : 'of total users'
                  }`
                : km
                ? 'គ្មានទិន្នន័យសកម្ម'
                : 'No recent activity'}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              style={{
                width: `${
                  summary.totalUsers > 0
                    ? Math.min(100, Math.round((summary.activeTodayCount / summary.totalUsers) * 100))
                    : 0
                }%`,
              }}
              className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{km ? 'សកម្មក្នុង ៧ ថ្ងៃ' : 'Active Last 7 Days'}</span>
            <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {loadingData && users.length === 0 ? '—' : summary.active7DaysCount.toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {km
                ? `៣០ ថ្ងៃចុងក្រោយ៖ ${summary.active30DaysCount}`
                : `${summary.active30DaysCount} active in 30d`}
            </span>
            <span className="font-mono tabular-nums">
              {summary.totalUsers > 0
                ? `${Math.round((summary.active7DaysCount / summary.totalUsers) * 100)}%`
                : '0%'}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              style={{
                width: `${
                  summary.totalUsers > 0
                    ? Math.min(100, Math.round((summary.active7DaysCount / summary.totalUsers) * 100))
                    : 0
                }%`,
              }}
              className="h-full rounded-full bg-indigo-500 dark:bg-indigo-400"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{km ? 'វគ្គហ្វឹកហាត់សរុប' : 'Total Practice Sessions'}</span>
            <UserCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {loadingData && users.length === 0 ? '—' : summary.totalSessionsSum.toLocaleString()}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              {km ? `មធ្យម ${summary.avgBestWpm} WPM` : `Avg ${summary.avgBestWpm} WPM`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {km ? `អ្នកគ្រប់គ្រង ${summary.adminCount}` : `${summary.adminCount} admins`}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              style={{
                width: `${Math.min(100, Math.round((summary.avgBestWpm / 75) * 100))}%`,
              }}
              className="h-full rounded-full bg-amber-500 dark:bg-amber-400"
            />
          </div>
        </div>
      </div>

      {/* 7-Day Activity & Typing Skill Level Distribution */}
      {adminViewTab !== 'directory' && (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {km
                    ? 'សកម្មភាពអ្នកប្រើប្រាស់ ៧ ថ្ងៃចុងក្រោយ'
                    : '7-Day User Activity & Sign-ups'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {km
                    ? 'គណនីចូលប្រើប្រាស់ និងគណនីចុះឈ្មោះថ្មីតាមថ្ងៃ'
                    : 'Daily active accounts alongside new sign-ups'}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-600 dark:bg-sky-500" />
                  {km ? 'សកម្ម' : 'Active'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500 dark:bg-emerald-400" />
                  {km ? 'ថ្មី' : 'New'}
                </span>
              </div>
            </div>

            <div className="relative mt-5">
              {/* Subtle horizontal reference gridlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
              >
                <div className="border-t border-dashed border-slate-200/80 dark:border-slate-800" />
                <div className="border-t border-dashed border-slate-200/80 dark:border-slate-800" />
                <div className="border-t border-slate-200 dark:border-slate-800" />
              </div>

              <div className="relative grid grid-cols-7 gap-2 sm:gap-3">
                {summary.dailyBuckets.map((bucket) => {
                  const activePct = Math.round((bucket.activeCount / maxBucketValue) * 100);
                  const newPct = Math.round((bucket.newUsersCount / maxBucketValue) * 100);
                  return (
                    <div key={bucket.dateKey} className="flex flex-col items-center">
                      <div className="flex h-32 w-full items-end justify-center gap-1.5 rounded-lg bg-slate-50/75 px-1 pb-1.5 pt-4 dark:bg-slate-950/50">
                        <div className="flex h-full w-3 sm:w-3.5 flex-col items-center justify-end">
                          {bucket.activeCount > 0 && (
                            <span className="mb-1 font-mono text-[10px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                              {bucket.activeCount}
                            </span>
                          )}
                          <div
                            style={{ height: `${bucket.activeCount > 0 ? Math.max(10, activePct) : 3}%` }}
                            className={`w-full rounded-t-xs transition-all ${
                              bucket.activeCount > 0
                                ? 'bg-blue-600 dark:bg-sky-500'
                                : 'bg-slate-200 dark:bg-slate-800'
                            }`}
                            title={`${bucket.label}: ${bucket.activeCount} active`}
                          />
                        </div>
                        <div className="flex h-full w-3 sm:w-3.5 flex-col items-center justify-end">
                          {bucket.newUsersCount > 0 && (
                            <span className="mb-1 font-mono text-[10px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                              {bucket.newUsersCount}
                            </span>
                          )}
                          <div
                            style={{ height: `${bucket.newUsersCount > 0 ? Math.max(10, newPct) : 3}%` }}
                            className={`w-full rounded-t-xs transition-all ${
                              bucket.newUsersCount > 0
                                ? 'bg-emerald-500 dark:bg-emerald-400'
                                : 'bg-slate-200 dark:bg-slate-800'
                            }`}
                            title={`${bucket.label}: ${bucket.newUsersCount} new`}
                          />
                        </div>
                      </div>
                      <span className="mt-2 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {bucket.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Demographics & Registration Source Breakdown */}
          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-400">
                  {km ? 'បែងចែកតាមភេទ' : 'Gender Split'}
                </span>
                <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                  {km
                    ? `ប្រុស ${summary.maleCount} · ស្រី ${summary.femaleCount}`
                    : `${summary.maleCount}M · ${summary.femaleCount}F`}
                </span>
              </div>
              <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                {summary.maleCount + summary.femaleCount > 0 && (
                  <>
                    <div
                      style={{
                        width: `${Math.round(
                          (summary.maleCount / (summary.maleCount + summary.femaleCount)) * 100
                        )}%`,
                      }}
                      className="h-full bg-blue-600 dark:bg-sky-500"
                    />
                    <div
                      style={{
                        width: `${Math.round(
                          (summary.femaleCount / (summary.maleCount + summary.femaleCount)) * 100
                        )}%`,
                      }}
                      className="h-full bg-emerald-500 dark:bg-emerald-400"
                    />
                  </>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-400">
                  {km ? 'ប្រភពចុះឈ្មោះ' : 'Registration Channel'}
                </span>
                <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                  {km
                    ? `ផ្ទាល់ ${summary.directCount} · Google ${summary.googleCount}`
                    : `Direct ${summary.directCount} · Google ${summary.googleCount}`}
                </span>
              </div>
              <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                {summary.directCount + summary.googleCount > 0 && (
                  <>
                    <div
                      style={{
                        width: `${Math.round(
                          (summary.directCount / (summary.directCount + summary.googleCount)) * 100
                        )}%`,
                      }}
                      className="h-full bg-indigo-500 dark:bg-indigo-400"
                    />
                    <div
                      style={{
                        width: `${Math.round(
                          (summary.googleCount / (summary.directCount + summary.googleCount)) * 100
                        )}%`,
                      }}
                      className="h-full bg-amber-500 dark:bg-amber-400"
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Typing Skill Level Distribution Breakdown */}
        <div
          data-testid="admin-typing-levels-card"
          className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {km ? 'កំរិតវាយរបស់អ្នកប្រើប្រាស់' : 'User Typing Skill Levels'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {km
                  ? `ភាពត្រឹមត្រូវមធ្យម ${summary.avgAccuracyOverall}% · ចុចដើម្បីត្រង`
                  : `Avg accuracy ${summary.avgAccuracyOverall}% · Click a tier to filter`}
              </p>
            </div>
            {levelFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setLevelFilter('all')}
                className="text-xs font-medium text-blue-700 hover:underline dark:text-sky-400"
              >
                {km ? 'បង្ហាញទាំងអស់' : 'Show all'}
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {TYPING_SKILL_ORDER.map((tier) => {
              const info = getTypingSkillLevelInfo(
                tier === 'starter'
                  ? 0
                  : tier === 'beginner'
                  ? 20
                  : tier === 'intermediate'
                  ? 40
                  : tier === 'advanced'
                  ? 60
                  : 80,
                tier === 'starter' ? 0 : 1
              );
              const count = summary.levelCounts[tier] || 0;
              const pct = users.length > 0 ? Math.round((count / users.length) * 100) : 0;
              const selected = levelFilter === tier;

              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setLevelFilter(selected ? 'all' : tier)}
                  className={`block w-full rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                    selected
                      ? 'bg-blue-50/90 ring-1 ring-blue-300 dark:bg-sky-950/50 dark:ring-sky-700'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${info.textColorClass}`}>
                        {km ? info.labelKm : info.labelEn}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                        {info.wpmRangeLabel}
                      </span>
                    </div>
                    <div className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {count} <span className="text-slate-400">({pct}%)</span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      style={{ width: `${count > 0 ? Math.max(6, pct) : 0}%` }}
                      className={`h-full rounded-full transition-all ${info.barColorClass}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Directory Controls & Registered Users Table */}
      {adminViewTab !== 'charts' && (
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {km ? 'បញ្ជីអ្នកប្រើប្រាស់ក្នុងប្រព័ន្ធ' : 'Registered Learners Directory'}
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {km
              ? `បង្ហាញ ${filteredUsers.length} នៃ ${users.length} អ្នកប្រើប្រាស់`
              : `Showing ${filteredUsers.length} of ${users.length} learners`}
          </span>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                km
                  ? 'ស្វែងរកឈ្មោះ លេខទូរស័ព្ទ អ៊ីមែល ឬសាលា...'
                  : 'Search name, phone, email, school...'
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={km ? 'តម្រងអ្នកប្រើប្រាស់' : 'Filter users'}
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950"
            >
              {(
                [
                  { id: 'all', km: 'ទាំងអស់', en: 'All' },
                  { id: 'active24h', km: '២៤ម៉ោង', en: '24h' },
                  { id: 'active7d', km: '៧ ថ្ងៃ', en: '7d' },
                  { id: 'admins', km: 'អ្នកគ្រប់គ្រង', en: 'Admins' },
                ] as { id: AdminUserFilter; km: string; en: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-800 dark:text-sky-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {km ? tab.km : tab.en}
                  </button>
                );
              })}
            </div>

            <select
              aria-label={km ? 'តម្រងកំរិតវាយ' : 'Filter by typing level'}
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as AdminLevelFilter)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">{km ? 'គ្រប់កំរិតវាយ' : 'All Levels'}</option>
              <option value="starter">{km ? 'កំរិតចាប់ផ្តើម (0-14 WPM)' : 'Starter (0-14)'}</option>
              <option value="beginner">{km ? 'កំរិតមូលដ្ឋាន (15-29 WPM)' : 'Beginner (15-29)'}</option>
              <option value="intermediate">{km ? 'កំរិតមធ្យម (30-49 WPM)' : 'Intermediate (30-49)'}</option>
              <option value="advanced">{km ? 'កំរិតខ្ពស់ (50-74 WPM)' : 'Advanced (50-74)'}</option>
              <option value="master">{km ? 'កំរិតជំនាញ (75+ WPM)' : 'Master (75+)'}</option>
            </select>

            <select
              aria-label={km ? 'តម្រៀបតាម' : 'Sort users by'}
              value={sort}
              onChange={(e) => setSort(e.target.value as AdminUserSort)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="lastActive">{km ? 'សកម្មចុងក្រោយ' : 'Last Active'}</option>
              <option value="bestWpm">{km ? 'ល្បឿន WPM ខ្ពស់' : 'Best WPM'}</option>
              <option value="sessions">{km ? 'ចំនួនវគ្គច្រើន' : 'Most Sessions'}</option>
              <option value="newest">{km ? 'ចុះឈ្មោះថ្មីបំផុត' : 'Newest Users'}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="w-20 px-4 py-3 text-center">{km ? 'ចំណាត់ថ្នាក់' : 'Rank'}</th>
                <th className="px-4 py-3">{km ? 'អ្នកប្រើប្រាស់' : 'Learner'}</th>
                <th className="px-4 py-3">{km ? 'លេខទូរស័ព្ទ / ទំនាក់ទំនង' : 'Phone / Contact'}</th>
                <th className="px-4 py-3">{km ? 'កំរិតវាយ' : 'Typing Level'}</th>
                <th className="px-4 py-3 text-right">{km ? 'WPM / ត្រឹមត្រូវ' : 'WPM / Acc'}</th>
                <th className="px-4 py-3 text-right">{km ? 'មេរៀន / វគ្គ' : 'Lessons / Runs'}</th>
                <th className="px-4 py-3">{km ? 'សកម្មចុងក្រោយ' : 'Last Active'}</th>
                <th className="px-4 py-3 text-right">{km ? 'សិទ្ធិប្រព័ន្ធ' : 'Access'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loadingData && users.length === 0 ? (
                [0, 1, 2].map((idx) => (
                  <tr key={idx}>
                    <td colSpan={8} className="px-4 py-4">
                      <div className="h-5 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    <div>
                      {users.length === 0
                        ? km
                          ? 'មិនទាន់មានគណនីអ្នកប្រើប្រាស់ចុះឈ្មោះនៅឡើយទេ។'
                          : 'No registered user accounts synced yet.'
                        : km
                        ? 'រកមិនឃើញអ្នកប្រើប្រាស់ដែលត្រូវនឹងការស្វែងរកនេះទេ។'
                        : 'No users match the current search or filter.'}
                    </div>
                    {(searchQuery || filter !== 'all' || levelFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setFilter('all');
                          setLevelFilter('all');
                        }}
                        className="mt-2 text-xs font-semibold text-blue-700 hover:underline dark:text-sky-400"
                      >
                        {km ? 'បង្ហាញអ្នកប្រើប្រាស់ទាំងអស់' : 'Reset filters'}
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((record) => {
                  const isBootstrapped = isBootstrappedAdminEmail(
                    record.email,
                    record.emailVerified
                  );
                  const isSelf = record.uid === authUser.uid;
                  const initials = (record.displayName || 'U').slice(0, 1).toUpperCase();
                  const skill = getTypingSkillLevelInfo(record.bestWpm, record.totalSessions);
                  const studentRank = rankMap.get(record.uid) ?? null;

                  return (
                    <tr
                      key={record.uid}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 text-center font-mono tabular-nums">
                        {studentRank === 1 ? (
                          <span className="inline-flex items-center justify-center gap-1 rounded-md bg-yellow-100 px-2 py-0.5 text-xs font-bold text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300">
                            <Medal className="h-3.5 w-3.5" />1
                          </span>
                        ) : studentRank === 2 ? (
                          <span className="inline-flex items-center justify-center gap-1 rounded-md bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            <Medal className="h-3.5 w-3.5" />2
                          </span>
                        ) : studentRank === 3 ? (
                          <span className="inline-flex items-center justify-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            <Medal className="h-3.5 w-3.5" />3
                          </span>
                        ) : studentRank !== null ? (
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            #{studentRank}
                          </span>
                        ) : (
                          <span
                            title={km ? 'មិនទាន់មានវគ្គហ្វឹកហាត់' : 'No completed activity yet'}
                            className="text-xs text-slate-400 dark:text-slate-500"
                          >
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {record.photoUrl ? (
                            <img
                              src={record.photoUrl}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-7 w-7 shrink-0 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                            />
                          ) : (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              {initials}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                                {record.displayName}
                              </span>
                              {record.isAdmin && (
                                <span className="text-[10px] font-semibold text-blue-700 dark:text-sky-400">
                                  · Admin
                                </span>
                              )}
                            </div>
                            <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {record.gender ? `${formatGenderLabel(record.gender, uiLang)} · ` : ''}
                              {record.schoolName || (km ? 'អ្នកសិក្សាទូទៅ' : 'Independent learner')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-600 dark:text-slate-300">
                        <div className="space-y-0.5">
                          {record.phoneNumber ? (
                            <div className="font-mono font-medium text-slate-800 dark:text-slate-200">
                              {record.phoneNumber}
                            </div>
                          ) : null}
                          {record.email ? (
                            <div className="font-mono text-slate-500 dark:text-slate-400">
                              {record.email}
                            </div>
                          ) : !record.phoneNumber && record.registrationSource === 'direct' ? (
                            <span className="text-slate-400 dark:text-slate-500">
                              {km ? 'ចុះឈ្មោះផ្ទាល់ (គ្មាន Gmail)' : 'Direct (No Gmail)'}
                            </span>
                          ) : !record.phoneNumber ? (
                            '—'
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="min-w-[128px]">
                          <div className={`font-semibold ${skill.textColorClass}`}>
                            {km ? skill.labelKm : skill.labelEn}
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div
                                style={{ width: `${Math.max(8, skill.progressToNextPct)}%` }}
                                className={`h-full rounded-full ${skill.barColorClass}`}
                              />
                            </div>
                            <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                              {skill.wpmRangeLabel}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {record.bestWpm} WPM
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {record.avgAccuracy > 0 ? `${record.avgAccuracy}%` : '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        <div>
                          {record.completedLessons} {km ? 'មេរៀន' : 'lessons'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {record.totalSessions} {km ? 'វគ្គ' : 'runs'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {formatRelativeActivity(record.lastActiveAtMs, uiLang)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {record.registrationSource === 'direct' ? (
                          <button
                            type="button"
                            disabled={pendingRoleUid === record.uid}
                            onClick={() => void handleDeleteDirectLearner(record)}
                            title={km ? 'លុបទិន្នន័យអ្នកប្រើប្រាស់' : 'Remove learner record'}
                            aria-label={km ? 'លុបទិន្នន័យអ្នកប្រើប្រាស់' : 'Remove learner record'}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>
                              {pendingRoleUid === record.uid
                                ? '...'
                                : km
                                ? 'លុប'
                                : 'Remove'}
                            </span>
                          </button>
                        ) : isBootstrapped ? (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            {km ? 'ការពារ' : 'Protected'}
                          </span>
                        ) : isSelf ? (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            {km ? 'គណនីបច្ចុប្បន្ន' : 'Current'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={pendingRoleUid === record.uid}
                            onClick={() => void handleToggleAdminRole(record)}
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                              record.isAdmin
                                ? 'border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40'
                                : 'border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                            }`}
                          >
                            {pendingRoleUid === record.uid
                              ? '...'
                              : record.isAdmin
                              ? km
                                ? 'ដកសិទ្ធិ Admin'
                                : 'Revoke Admin'
                              : km
                              ? 'ផ្តល់សិទ្ធិ Admin'
                              : 'Make Admin'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </section>
  );
};

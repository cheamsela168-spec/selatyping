import React from 'react';
import { User } from 'firebase/auth';
import { Languages, Moon, Shield, ShieldCheck, Sun, UserCheck, UserPlus } from 'lucide-react';
import { NavTab, ThemeMode, UiLanguage } from '../types/typing';

interface HeaderProps {
  activeTab: NavTab;
  uiLang: UiLanguage;
  theme: ThemeMode;
  authUser?: User | null;
  registeredName?: string;
  isAdmin?: boolean;
  signingIn?: boolean;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onSelectTab: (tab: NavTab) => void;
  onQuickDrill: () => void;
  onOpenRegister?: () => void;
}

const NAV_ITEMS: { id: NavTab; labelEn: string; labelKm: string }[] = [
  { id: 'practice', labelEn: 'Practice', labelKm: 'ហ្វឹកហាត់' },
  { id: 'exam', labelEn: 'Pre-Exam', labelKm: 'តេសមុនប្រឡង' },
  { id: 'arcade', labelEn: 'Arcade', labelKm: 'ហ្គេមអក្សរ' },
  { id: 'books', labelEn: 'Office', labelKm: 'សៀវភៅ Office' },
  { id: 'curriculum', labelEn: 'Curriculum', labelKm: 'មេរៀនសិក្សា' },
  { id: 'leaderboard', labelEn: 'Leaderboard', labelKm: 'ចំណាត់ថ្នាក់' },
  { id: 'analytics', labelEn: 'Analytics', labelKm: 'ស្ថិតិវឌ្ឍនភាព' },
  { id: 'keyboard', labelEn: 'Keyboard', labelKm: 'ផែនទីក្តាចុច' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  uiLang,
  theme,
  authUser,
  registeredName,
  isAdmin = false,
  signingIn = false,
  onToggleLanguage,
  onToggleTheme,
  onSelectTab,
  onQuickDrill,
  onOpenRegister,
}) => {
  const km = uiLang === 'km';
  const isDark = theme === 'dark';

  return (
    <header className="font-khmer-ui sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-6 px-4 py-3 sm:px-6">
        {/* Zone 1: Clean Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('practice')}
          className="group inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-900 font-mono text-xs font-bold text-white shadow-[0_1px_0_0_rgba(15,23,42,0.35)] transition-transform group-hover:-translate-y-0.5 dark:border-slate-700 dark:bg-blue-600"
          >
            ST
          </span>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Sela Typing
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="flex min-w-0 flex-1 items-center gap-4 lg:gap-5 overflow-x-auto py-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'text-blue-700 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {km ? item.labelKm : item.labelEn}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[11px] h-0.5 rounded-full bg-blue-700 dark:bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Cohesive Utility Controls + Primary Quick Drill CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="theme-toggle"
            aria-label={
              isDark
                ? km
                  ? 'ប្តូរទៅផ្ទៃភ្លឺ (Light Mode)'
                  : 'Switch to Light Mode'
                : km
                ? 'ប្តូរទៅផ្ទៃងងឹត (Dark Mode)'
                : 'Switch to Dark Mode'
            }
            title={
              isDark
                ? km
                  ? 'ប្តូរទៅផ្ទៃភ្លឺ (Light Mode)'
                  : 'Switch to Light Mode'
                : km
                ? 'ប្តូរទៅផ្ទៃងងឹត (Dark Mode)'
                : 'Switch to Dark Mode'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={km ? 'Switch to English UI' : 'ប្តូរទៅភាសាខ្មែរ'}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Languages className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            <span>{km ? 'ខ្មែរ / EN' : 'EN / ខ្មែរ'}</span>
          </button>

          {onOpenRegister && (
            <button
              type="button"
              onClick={onOpenRegister}
              disabled={signingIn}
              data-testid="header-register-btn"
              title={
                registeredName
                  ? km
                    ? `អ្នកប្រើប្រាស់៖ ${registeredName}`
                    : `Registered: ${registeredName}`
                  : authUser
                  ? km
                    ? `គណនី ${authUser.email || authUser.displayName || ''}`
                    : `Profile (${authUser.email || authUser.displayName || ''})`
                  : km
                  ? 'ចុះឈ្មោះអ្នកប្រើប្រាស់ថ្មី'
                  : 'Register learner account'
              }
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 ${
                registeredName || authUser
                  ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/50'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
              }`}
            >
              {registeredName || authUser ? (
                <UserCheck className="h-3.5 w-3.5" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" />
              )}
              <span className="max-w-[96px] truncate">
                {registeredName
                  ? registeredName
                  : authUser
                  ? authUser.displayName?.split(' ')[0] || (km ? 'គណនី' : 'Account')
                  : km
                  ? 'ចុះឈ្មោះ'
                  : 'Register'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectTab('admin')}
            data-testid="header-admin-btn"
            aria-label={km ? 'ផ្ទាំងអ្នកគ្រប់គ្រង' : 'Open Admin Console'}
            title={
              isAdmin
                ? km
                  ? 'ផ្ទាំងអ្នកគ្រប់គ្រង និងគ្រប់គ្រងសិស្ស'
                  : 'Open Admin & Student Management Console'
                : km
                ? 'ចូលផ្ទាំងអ្នកគ្រប់គ្រង'
                : 'Open Admin Console'
            }
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'admin'
                ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                : isAdmin
                ? 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Shield className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{km ? 'អ្នកគ្រប់គ្រង' : 'Admin'}</span>
          </button>

          <button
            type="button"
            onClick={onQuickDrill}
            className="inline-flex h-9 items-center rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 active:scale-[0.98] dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {km ? 'ហ្វឹកហាត់រហ័ស' : 'Quick Drill'}
          </button>
        </div>
      </div>
    </header>
  );
};

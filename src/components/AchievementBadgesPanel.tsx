import React, { useMemo } from 'react';
import { Award, CheckCircle2, Flame, Gamepad2, Lock, Sparkles, Target } from 'lucide-react';
import {
  BadgeTier,
  DailyGoalConfig,
  EvaluatedBadge,
  Lesson,
  LessonProgress,
  SessionResult,
  UiLanguage,
} from '../types/typing';
import { evaluateBadges } from '../utils/badges';

interface AchievementBadgesPanelProps {
  uiLang: UiLanguage;
  sessions: SessionResult[];
  lessonProgress: Record<string, LessonProgress>;
  arcadeHighScore: number;
  dailyGoal: DailyGoalConfig;
  unlockedBadges: Record<string, number>;
  customLessons?: Lesson[];
  variant?: 'compact' | 'full';
}

const TIER_STYLES: Record<
  BadgeTier,
  {
    ring: string;
    bg: string;
    text: string;
    ribbon: string;
    medalOuter: string;
    medalInner: string;
    medalStroke: string;
    bar: string;
  }
> = {
  bronze: {
    ring: 'border-amber-300/90 dark:border-amber-700/80',
    bg: 'bg-amber-50/70 dark:bg-amber-950/40',
    text: 'text-amber-900 dark:text-amber-200',
    ribbon: '#D97706',
    medalOuter: '#F59E0B',
    medalInner: '#FEF3C7',
    medalStroke: '#B45309',
    bar: 'bg-amber-600 dark:bg-amber-500',
  },
  silver: {
    ring: 'border-slate-300 dark:border-slate-600',
    bg: 'bg-slate-50 dark:bg-slate-800/80',
    text: 'text-slate-900 dark:text-slate-100',
    ribbon: '#475569',
    medalOuter: '#CBD5E1',
    medalInner: '#F8FAFC',
    medalStroke: '#475569',
    bar: 'bg-slate-600 dark:bg-slate-400',
  },
  gold: {
    ring: 'border-yellow-400 dark:border-yellow-600/80',
    bg: 'bg-yellow-50/80 dark:bg-yellow-950/40',
    text: 'text-yellow-950 dark:text-yellow-200',
    ribbon: '#CA8A04',
    medalOuter: '#FACC15',
    medalInner: '#FEF9C3',
    medalStroke: '#A16207',
    bar: 'bg-yellow-600 dark:bg-yellow-500',
  },
  emerald: {
    ring: 'border-emerald-300 dark:border-emerald-700/80',
    bg: 'bg-emerald-50/60 dark:bg-emerald-950/40',
    text: 'text-emerald-950 dark:text-emerald-200',
    ribbon: '#059669',
    medalOuter: '#34D399',
    medalInner: '#ECFDF5',
    medalStroke: '#047857',
    bar: 'bg-emerald-600 dark:bg-emerald-500',
  },
  blue: {
    ring: 'border-blue-300 dark:border-blue-700/80',
    bg: 'bg-blue-50/60 dark:bg-blue-950/40',
    text: 'text-blue-950 dark:text-blue-200',
    ribbon: '#1D4ED8',
    medalOuter: '#60A5FA',
    medalInner: '#EFF6FF',
    medalStroke: '#1D4ED8',
    bar: 'bg-blue-700 dark:bg-blue-500',
  },
  amber: {
    ring: 'border-orange-300 dark:border-orange-700/80',
    bg: 'bg-orange-50/60 dark:bg-orange-950/40',
    text: 'text-orange-950 dark:text-orange-200',
    ribbon: '#EA580C',
    medalOuter: '#FB923C',
    medalInner: '#FFF7ED',
    medalStroke: '#C2410C',
    bar: 'bg-orange-600 dark:bg-orange-500',
  },
  rose: {
    ring: 'border-rose-300 dark:border-rose-700/80',
    bg: 'bg-rose-50/60 dark:bg-rose-950/40',
    text: 'text-rose-950 dark:text-rose-200',
    ribbon: '#E11D48',
    medalOuter: '#FB7185',
    medalInner: '#FFF1F2',
    medalStroke: '#BE123C',
    bar: 'bg-rose-600 dark:bg-rose-500',
  },
};

export const MedalEmblem: React.FC<{ badge: EvaluatedBadge; size?: 'sm' | 'md' }> = ({
  badge,
  size = 'md',
}) => {
  const style = TIER_STYLES[badge.tier];
  const dim = size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';

  if (badge.category === 'speed') {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`${dim} shrink-0`}
        aria-hidden="true"
      >
        {/* Ribbon V */}
        <path
          d="M15 4 L21 17 L15 17 L11 4 Z"
          fill={badge.unlocked ? style.ribbon : '#CBD5E1'}
        />
        <path
          d="M33 4 L27 17 L33 17 L37 4 Z"
          fill={badge.unlocked ? style.ribbon : '#94A3B8'}
          opacity={badge.unlocked ? 0.85 : 1}
        />
        {/* Medal Disc */}
        <circle
          cx="24"
          cy="29"
          r="15"
          fill={badge.unlocked ? style.medalOuter : '#F1F5F9'}
          stroke={badge.unlocked ? style.medalStroke : '#CBD5E1'}
          strokeWidth="2"
        />
        <circle
          cx="24"
          cy="29"
          r="11"
          fill={badge.unlocked ? style.medalInner : '#FFFFFF'}
          stroke={badge.unlocked ? style.medalStroke : '#E2E8F0'}
          strokeWidth="1"
        />
        <text
          x="24"
          y="33"
          textAnchor="middle"
          className="font-mono text-[11px] font-extrabold"
          fill={badge.unlocked ? style.medalStroke : '#94A3B8'}
        >
          {badge.threshold}
        </text>
      </svg>
    );
  }

  const Icon =
    badge.category === 'accuracy'
      ? Target
      : badge.category === 'mastery'
      ? Sparkles
      : badge.category === 'habit'
      ? Flame
      : Gamepad2;

  return (
    <div
      className={`${dim} flex items-center justify-center rounded-full border-2 shrink-0 ${
        badge.unlocked
          ? `${style.ring} ${style.bg} ${style.text}`
          : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
      }`}
    >
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
    </div>
  );
};

export const AchievementBadgesPanel: React.FC<AchievementBadgesPanelProps> = ({
  uiLang,
  sessions,
  lessonProgress,
  arcadeHighScore,
  dailyGoal,
  unlockedBadges,
  customLessons = [],
  variant = 'full',
}) => {
  const km = uiLang === 'km';

  const { badges, peakKhmerWpm, nextSpeedTarget } = useMemo(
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

  const speedBadges = badges.filter((b) => b.category === 'speed');
  const otherBadges = badges.filter((b) => b.category !== 'speed');
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const speedLadderPct = Math.min(100, Math.round((peakKhmerWpm / 75) * 100));

  return (
    <section className="font-khmer-ui rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 shrink-0 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-400">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {km
                ? 'មេដាយសមិទ្ធផល និងល្បឿនខ្មែរ (៣០ · ៥០ · ៧៥ WPM)'
                : 'Khmer Typing Milestone Medals & Badges'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {km
                ? `ដោះសោរបាន ${unlockedCount} / ${badges.length} មេដាយ · ល្បឿនខ្មែរខ្ពស់បំផុត៖ ${peakKhmerWpm} WPM`
                : `Unlocked ${unlockedCount} / ${badges.length} medals · Peak Khmer speed: ${peakKhmerWpm} WPM`}
            </p>
          </div>
        </div>

        <div className="text-xs font-medium text-slate-600 dark:text-slate-300 font-mono tabular-nums">
          {nextSpeedTarget ? (
            <span>
              {km
                ? `គោលដៅបន្ទាប់៖ ${nextSpeedTarget} WPM (នៅខ្វះ ${Math.max(0, nextSpeedTarget - peakKhmerWpm)})`
                : `Next medal: ${nextSpeedTarget} WPM (${Math.max(0, nextSpeedTarget - peakKhmerWpm)} WPM to go)`}
            </span>
          ) : (
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {km ? 'សម្រេចគោលដៅមេដាយល្បឿនទាំងអស់ (75+ WPM)!' : 'All Speed Medals Unlocked (75+ WPM)!'}
            </span>
          )}
        </div>
      </div>

      {/* Speed Milestone Ladder (0 -> 30 -> 50 -> 75 WPM) */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/80 dark:bg-slate-800/60">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {km ? 'កម្រិតល្បឿនវាយអក្សរខ្មែរ (Khmer WPM Ladder)' : 'Khmer Speed Threshold Ladder'}
          </span>
          <span className="font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            {peakKhmerWpm} / 75 WPM
          </span>
        </div>

        <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            style={{ width: `${speedLadderPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-blue-600 to-yellow-500 transition-all duration-300"
          />
          {/* Threshold tick marks at 30/75 (40%) and 50/75 (66.7%) */}
          <div
            style={{ left: '40%' }}
            className="absolute inset-y-0 w-0.5 bg-white/90 dark:bg-slate-900/90"
            aria-hidden="true"
          />
          <div
            style={{ left: '66.666%' }}
            className="absolute inset-y-0 w-0.5 bg-white/90 dark:bg-slate-900/90"
            aria-hidden="true"
          />
        </div>

        <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>0 WPM</span>
          <span className={peakKhmerWpm >= 30 ? 'font-bold text-amber-700 dark:text-amber-400' : ''}>
            30 WPM · {km ? 'សំរឹទ្ធ' : 'Bronze'}
          </span>
          <span className={peakKhmerWpm >= 50 ? 'font-bold text-slate-800 dark:text-slate-100' : ''}>
            50 WPM · {km ? 'ប្រាក់' : 'Silver'}
          </span>
          <span className={peakKhmerWpm >= 75 ? 'font-bold text-yellow-700 dark:text-yellow-400' : ''}>
            75 WPM · {km ? 'មាស' : 'Gold'}
          </span>
        </div>
      </div>

      {/* Primary Speed Threshold Medals Grid (30, 50, 75 WPM) */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {speedBadges.map((badge) => {
          const style = TIER_STYLES[badge.tier];
          return (
            <div
              key={badge.id}
              className={`flex items-start gap-3.5 rounded-xl border p-3.5 transition-colors ${
                badge.unlocked
                  ? `${style.ring} ${style.bg}`
                  : 'border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-800/40'
              }`}
            >
              <MedalEmblem badge={badge} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      badge.unlocked ? style.text : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {km ? badge.titleKm : badge.title}
                  </span>
                  {badge.unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                  )}
                </div>

                {variant === 'full' && (
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {km ? badge.descriptionKm : badge.description}
                  </p>
                )}

                <div className="mt-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      style={{ width: `${badge.progressPct}%` }}
                      className={`h-full rounded-full transition-all ${
                        badge.unlocked ? style.bar : 'bg-slate-400 dark:bg-slate-500'
                      }`}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {badge.unlocked
                        ? km
                          ? 'សម្រេចបានហើយ'
                          : 'Unlocked'
                        : `${badge.currentValue} / ${badge.targetValue} WPM`}
                    </span>
                    <span>
                      {badge.unlocked && badge.unlockedAt
                        ? new Date(badge.unlockedAt).toLocaleDateString()
                        : `${badge.progressPct}%`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Additional Mastery & Habit Badges (Full mode or summary row in Compact mode) */}
      {variant === 'full' ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {otherBadges.map((badge) => {
            const style = TIER_STYLES[badge.tier];
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                  badge.unlocked
                    ? `${style.ring} ${style.bg}`
                    : 'border-slate-200 bg-slate-50/50 dark:border-slate-700/80 dark:bg-slate-800/40'
                }`}
              >
                <MedalEmblem badge={badge} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`text-xs font-semibold truncate ${
                        badge.unlocked ? style.text : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {km ? badge.titleKm : badge.title}
                    </span>
                    {badge.unlocked ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500 shrink-0" />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    {km ? badge.descriptionKm : badge.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {badge.unlocked
                        ? km
                          ? 'ដោះសោរហើយ'
                          : 'Earned'
                        : `${badge.currentValue}/${badge.targetValue}`}
                    </span>
                    <span>{badge.progressPct}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          {otherBadges.map((badge) => (
            <div key={badge.id} className="inline-flex items-center gap-1.5">
              {badge.unlocked ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              )}
              <span
                className={
                  badge.unlocked
                    ? 'font-semibold text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400'
                }
              >
                {km ? badge.titleKm : badge.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

import React, { useMemo } from 'react';
import { UiLanguage } from '../types/typing';

export interface WpmSample {
  second: number;
  wpm: number;
  accuracy: number;
}

interface LiveWpmGraphProps {
  samples: WpmSample[];
  durationSec: number;
  currentWpm: number;
  uiLang: UiLanguage;
  variant?: 'compact' | 'expanded';
}

export const LiveWpmGraph: React.FC<LiveWpmGraphProps> = ({
  samples,
  durationSec,
  currentWpm,
  uiLang,
  variant = 'compact',
}) => {
  const km = uiLang === 'km';
  const height = variant === 'expanded' ? 140 : 44;
  const width = 420;
  const padX = 12;
  const padY = 6;

  const { linePath, areaPath, maxWpm, peakWpm, avgWpm, lastPoint } = useMemo(() => {
    const valid = samples.length > 0 ? samples : [{ second: 0, wpm: 0, accuracy: 100 }];
    const peak = Math.max(currentWpm, ...valid.map((s) => s.wpm), 0);
    const avg =
      valid.length > 0
        ? Math.round(valid.reduce((sum, s) => sum + s.wpm, 0) / valid.length)
        : 0;
    const maxScale = Math.max(20, Math.ceil((peak + 8) / 10) * 10);
    const xMax = Math.max(durationSec, valid[valid.length - 1]?.second || 1, 1);

    const pts = valid.map((s) => {
      const x = padX + (Math.min(s.second, xMax) / xMax) * (width - padX * 2);
      const y = height - padY - (Math.min(s.wpm, maxScale) / maxScale) * (height - padY * 2);
      return { x, y, wpm: s.wpm, second: s.second };
    });

    const dLine = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const last = pts[pts.length - 1];
    const first = pts[0];
    const baseY = height - padY;
    const dArea = `${dLine} L ${last.x.toFixed(1)} ${baseY} L ${first.x.toFixed(1)} ${baseY} Z`;

    return {
      linePath: dLine,
      areaPath: dArea,
      maxWpm: maxScale,
      peakWpm: peak,
      avgWpm: avg,
      lastPoint: last,
    };
  }, [samples, durationSec, currentWpm, height]);

  const gradientId = variant === 'expanded' ? 'sprintWpmFillLg' : 'sprintWpmFillSm';

  return (
    <div
      className={`font-khmer-ui rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
        variant === 'expanded' ? 'p-4' : 'px-3.5 py-2.5'
      }`}
    >
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-sky-400" />
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {km ? 'ក្រាហ្វល្បឿន WPM ផ្ទាល់' : 'Live WPM Graph'}
          </span>
          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
            ({Math.round(durationSec / 60)} {km ? 'នាទី' : 'min'})
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
          <span>
            {km ? 'ឥឡូវ' : 'Now'}:{' '}
            <strong className="text-blue-700 dark:text-sky-400">{currentWpm}</strong>
          </span>
          <span>
            {km ? 'ខ្ពស់បំផុត' : 'Peak'}:{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">{peakWpm}</strong>
          </span>
          <span>
            {km ? 'មធ្យម' : 'Avg'}:{' '}
            <strong className="text-slate-900 dark:text-slate-100">{avgWpm}</strong>
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={km ? 'ក្រាហ្វល្បឿន WPM ពេលប្រកួត' : 'Real-time WPM speed graph'}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal guide lines */}
        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + ratio * (height - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Baseline */}
        <line
          x1={padX}
          x2={width - padX}
          y1={height - padY}
          y2={height - padY}
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1"
        />

        {samples.length > 1 && (
          <>
            <path d={areaPath} fill={`url(#${gradientId})`} />
            <path
              d={linePath}
              fill="none"
              stroke="#2563eb"
              strokeWidth={variant === 'expanded' ? '2.5' : '2'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        <circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r={variant === 'expanded' ? '4.5' : '3.5'}
          fill="#2563eb"
          stroke="#ffffff"
          strokeWidth="2"
        />

        <text
          x={padX}
          y={padY + 4}
          fontSize="9"
          fill="#94a3b8"
          fontFamily="IBM Plex Mono, monospace"
        >
          {maxWpm} WPM
        </text>
      </svg>
    </div>
  );
};

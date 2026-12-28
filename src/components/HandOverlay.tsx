import React from 'react';
import { FINGER_LABELS, FINGER_LABELS_KM } from '../data/khmerLayout';
import { FingerId, KeyboardSize, UiLanguage } from '../types/typing';

interface HandOverlayProps {
  activeFinger: FingerId | null;
  secondaryFinger?: FingerId | null;
}

export interface SideHandPanelProps {
  side: 'left' | 'right';
  activeFinger: FingerId | null;
  secondaryFinger?: FingerId | null;
  isAltGrTarget?: boolean;
  uiLang?: UiLanguage;
  size?: KeyboardSize;
}

interface FingerOverlaySpec {
  id: FingerId;
  /** Smooth highlight region covering this finger and fading softly into its knuckle base */
  overlayPath: string;
  /** Clean rounded ivory nail path near the fingertip */
  nailPath: string;
  /** Soft inner shading / cuticle tint line at the bottom of the nail */
  nailBasePath: string;
  /** Fingertip center for subtle zone dot & active pulse ring */
  tip: { x: number; y: number };
  /** Matching finger-zone accent color */
  zoneColor: string;
}

/**
 * Clean, flat-illustrated human left hand (`viewBox="0 0 240 260"`):
 * - Single organic contour with soft rounded U-shaped finger webbing
 * - Four tapered fingers + naturally curved thumb facing inward toward the keyboard
 * - Simple rounded ivory fingernails with subtle fingertip zone cues
 * The right hand reuses the exact geometry mirrored horizontally so both thumbs
 * naturally point inward toward the keyboard chassis.
 */
const LEFT_PALM_SILHOUETTE = [
  'M 52 260',
  'C 49 232 42 204 30 176',
  'C 19 150 15 126 19 102',
  // Pinky
  'C 21 88 24 76 28 69',
  'C 32 62 40 62 44 68',
  'C 48 75 49 90 50 112',
  // Web 1
  'C 50.5 119 54 119 55 112',
  // Ring
  'C 57 86 60 52 64 34',
  'C 66.5 23 76 22 80 32',
  'C 84 44 85 74 86 105',
  // Web 2
  'C 86.5 112 90.5 112 91 105',
  // Middle
  'C 93 74 96 36 100 20',
  'C 103 9 113 9 117 20',
  'C 121 36 122 72 123 107',
  // Web 3
  'C 123.5 114 127.5 114 128 107',
  // Index
  'C 130 78 134 48 139 36',
  'C 143 26 153 28 156 39',
  'C 159 54 160 88 159 124',
  // Thumb-index web
  'C 159 138 160 148 163 148',
  'C 166 148 169 134 174 118',
  // Thumb
  'C 178 105 184 98 191 100',
  'C 198 102 201 112 199 126',
  'C 196 148 188 172 174 196',
  'C 162 216 154 236 150 260',
  'Z',
].join(' ');

const LEFT_FINGERS: FingerOverlaySpec[] = [
  {
    id: 'left-pinky',
    overlayPath:
      'M 19 112 C 20 92 23 77 28 69 C 32 62 40 62 44 68 C 48 75 49 90 50 112 C 51 134 52 152 46 168 L 19 168 Z',
    nailPath:
      'M 29.5 76.5 C 29.8 68.8 32.8 64.2 36.8 64.5 C 40.8 64.8 43.0 69.8 42.6 77.2 C 42.3 81.2 39.2 83.2 35.8 83.0 C 32.0 82.8 29.2 80.5 29.5 76.5 Z',
    nailBasePath: 'M 30.8 79.8 C 33.4 82.4 38.6 82.4 41.2 79.8',
    tip: { x: 36, y: 74 },
    zoneColor: '#F43F5E',
  },
  {
    id: 'left-ring',
    overlayPath:
      'M 54 114 C 57 86 60 52 64 34 C 66.5 23 76 22 80 32 C 84 44 85 74 86 105 C 86.5 130 85 148 80 162 L 54 162 Z',
    nailPath:
      'M 64.8 39.6 C 65.4 30.6 68.4 25.2 72.8 25.6 C 77.2 26.0 79.4 31.6 79.0 40.4 C 78.7 45.2 75.5 47.4 71.5 47.1 C 67.5 46.8 64.5 44.2 64.8 39.6 Z',
    nailBasePath: 'M 66.2 43.8 C 69.0 46.6 74.6 46.8 77.4 44.2',
    tip: { x: 72, y: 36 },
    zoneColor: '#F59E0B',
  },
  {
    id: 'left-middle',
    overlayPath:
      'M 90 107 C 93 74 96 36 100 20 C 103 9 113 9 117 20 C 121 36 122 72 123 107 C 123.5 132 121 150 116 164 L 89.5 164 Z',
    nailPath:
      'M 101.2 26.4 C 101.6 16.8 104.8 11.4 109.2 11.6 C 113.6 11.8 116.4 17.4 116.2 27.0 C 116.0 32.0 112.8 34.4 108.4 34.3 C 104.0 34.1 101.0 31.4 101.2 26.4 Z',
    nailBasePath: 'M 102.6 30.8 C 105.6 33.8 111.4 33.8 114.4 31.0',
    tip: { x: 109, y: 23 },
    zoneColor: '#10B981',
  },
  {
    id: 'left-index',
    overlayPath:
      'M 127 108 C 130 78 134 48 139 36 C 143 26 153 28 156 39 C 159 54 160 88 159 124 C 158 145 154 156 149 168 L 126.5 168 Z',
    nailPath:
      'M 139.6 42.6 C 140.8 34.2 144.2 29.2 148.6 29.9 C 153.0 30.6 155.2 36.2 154.0 44.6 C 153.3 49.4 149.8 51.4 145.6 50.8 C 141.4 50.2 138.9 47.2 139.6 42.6 Z',
    nailBasePath: 'M 140.8 47.0 C 143.4 50.2 149.0 50.8 152.0 48.4',
    tip: { x: 147, y: 40 },
    zoneColor: '#0EA5E9',
  },
  {
    id: 'thumb',
    overlayPath:
      'M 162 148 C 166 148 169 134 174 118 C 178 105 184 98 191 100 C 198 102 201 112 199 126 C 196 148 188 172 174 210 L 148 210 C 150 178 154 154 162 148 Z',
    nailPath:
      'M 177.2 114.2 C 179.4 105.6 184.0 100.6 189.2 101.8 C 194.2 103.0 196.4 109.2 194.4 117.6 C 193.2 122.4 189.0 124.4 184.2 123.4 C 179.4 122.4 176.0 118.8 177.2 114.2 Z',
    nailBasePath: 'M 178.4 119.2 C 181.2 122.8 187.4 123.8 191.4 121.4',
    tip: { x: 186, y: 113 },
    zoneColor: '#64748B',
  },
];

function mapSideFingerId(side: 'left' | 'right', leftId: FingerId): FingerId {
  if (side === 'left' || leftId === 'thumb') return leftId;
  switch (leftId) {
    case 'left-pinky':
      return 'right-pinky';
    case 'left-ring':
      return 'right-ring';
    case 'left-middle':
      return 'right-middle';
    case 'left-index':
      return 'right-index';
    default:
      return leftId;
  }
}

interface IllustratedHandProps {
  side: 'left' | 'right';
  mode: 'side' | 'overlay';
  getHighlightState: (finger: FingerId) => 'primary' | 'secondary' | 'altGr' | null;
  className?: string;
}

const IllustratedHandSvg: React.FC<IllustratedHandProps> = ({
  side,
  mode,
  getHighlightState,
  className = '',
}) => {
  const uid = `${mode}_${side === 'left' ? 'L' : 'R'}`;

  return (
    <svg viewBox="0 0 240 260" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`skinBase_${uid}`} x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#FDE2C4" />
          <stop offset="52%" stopColor="#F8CBA3" />
          <stop offset="100%" stopColor="#F0BA8E" />
        </linearGradient>

        <radialGradient id={`palmWarmth_${uid}`} cx="44%" cy="56%" r="54%">
          <stop offset="0%" stopColor="#FFF0DC" stopOpacity="0.48" />
          <stop offset="70%" stopColor="#F8CBA3" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#D89868" stopOpacity="0.24" />
        </radialGradient>

        <linearGradient id={`nailCream_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF9EF" stopOpacity="0.98" />
          <stop offset="68%" stopColor="#FDF0DC" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#F2D4B6" stopOpacity="0.86" />
        </linearGradient>

        <linearGradient id={`nailActive_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="70%" stopColor="#DBEAFE" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.92" />
        </linearGradient>

        <linearGradient id={`nailAltGr_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="70%" stopColor="#FFE4E6" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0.92" />
        </linearGradient>

        {/* Primary active finger glow (Blue matching target keycap) */}
        <linearGradient id={`activePrimary_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.78" />
          <stop offset="84%" stopColor="#60A5FA" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#F8CBA3" stopOpacity="0" />
        </linearGradient>

        {/* Secondary Shift modifier highlight (Warm Indigo/Amber) */}
        <linearGradient id={`activeSecondary_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#F87171" stopOpacity="0.74" />
          <stop offset="84%" stopColor="#FB923C" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#F8CBA3" stopOpacity="0" />
        </linearGradient>

        {/* AltGr right-thumb highlight (Rose matching AltGr keycap) */}
        <linearGradient id={`activeAltGr_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E11D48" stopOpacity="0.94" />
          <stop offset="55%" stopColor="#F43F5E" stopOpacity="0.78" />
          <stop offset="84%" stopColor="#FB7185" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F8CBA3" stopOpacity="0" />
        </linearGradient>

        <clipPath id={`handClip_${uid}`}>
          <path d={LEFT_PALM_SILHOUETTE} />
        </clipPath>

        <linearGradient id={`wristFade_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="76%" stopColor="white" stopOpacity="0.98" />
          <stop offset="92%" stopColor="white" stopOpacity="0.45" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={`handMask_${uid}`}>
          <rect x="0" y="0" width="240" height="260" fill={`url(#wristFade_${uid})`} />
        </mask>

        <filter id={`handDrop_${uid}`} x="-12%" y="-10%" width="124%" height="124%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1E293B" floodOpacity="0.2" />
        </filter>
      </defs>

      <g
        transform={side === 'right' ? 'translate(240, 0) scale(-1, 1)' : undefined}
        mask={`url(#handMask_${uid})`}
        filter={`url(#handDrop_${uid})`}
      >
        <path
          d={LEFT_PALM_SILHOUETTE}
          fill={`url(#skinBase_${uid})`}
          stroke="#DA9F72"
          strokeWidth="1.15"
          strokeOpacity="0.7"
          strokeLinejoin="round"
        />

        <g clipPath={`url(#handClip_${uid})`}>
          <path d={LEFT_PALM_SILHOUETTE} fill={`url(#palmWarmth_${uid})`} />

          <path
            d="M 164 146 C 174 166 172 190 156 220 C 148 236 146 248 146 260 L 160 260 L 204 126 Z"
            fill="#DC9F71"
            opacity="0.18"
          />

          {/* Active finger highlight(s) */}
          {LEFT_FINGERS.map((f) => {
            const mapped = mapSideFingerId(side, f.id);
            const state = getHighlightState(mapped);
            if (!state) return null;
            const fillId =
              state === 'altGr'
                ? `activeAltGr_${uid}`
                : state === 'secondary'
                ? `activeSecondary_${uid}`
                : `activePrimary_${uid}`;
            return (
              <path
                key={`lit-${f.id}`}
                d={f.overlayPath}
                fill={`url(#${fillId})`}
                className="transition-opacity duration-150"
              />
            );
          })}

          {/* Inter-finger webbing */}
          <g fill="none" stroke="#C8875B" strokeWidth="1.9" strokeLinecap="round" opacity="0.44">
            <path d="M 49.5 110 C 50.5 120 54.5 120 55.5 110" />
            <path d="M 85.5 103 C 86.5 113 90.5 113 91.5 103" />
            <path d="M 122.5 105 C 123.5 115 127.5 115 128.5 105" />
            <path d="M 159.0 132 C 159.5 151 164.5 152 167.5 138" />
          </g>

          {/* Subtle knuckle lines */}
          <g fill="none" stroke="#D9A076" strokeWidth="1.15" strokeLinecap="round" opacity="0.24">
            <path d="M 31 114 C 36 112 42 112 47 114" />
            <path d="M 62 104 C 69 102 76 102 82 104" />
            <path d="M 97 99 C 104 97 112 97 118 99" />
            <path d="M 134 105 C 141 103 148 104 154 106" />
          </g>

          {/* Nails + active fingertip focus ring */}
          {LEFT_FINGERS.map((f) => {
            const mapped = mapSideFingerId(side, f.id);
            const state = getHighlightState(mapped);
            const isAlt = state === 'altGr';
            const dotColor = side === 'right' && f.id === 'left-index' ? '#6366F1' : f.zoneColor;

            return (
              <g key={`nail-${f.id}`}>
                <path
                  d={f.nailPath}
                  fill={
                    isAlt
                      ? `url(#nailAltGr_${uid})`
                      : state
                      ? `url(#nailActive_${uid})`
                      : `url(#nailCream_${uid})`
                  }
                />
                <path
                  d={f.nailBasePath}
                  fill="none"
                  stroke={isAlt ? '#E11D48' : state ? '#2563EB' : '#DDA880'}
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity={state ? '0.62' : '0.34'}
                />
                {mode === 'side' && (
                  <circle
                    cx={f.tip.x}
                    cy={f.tip.y + 16}
                    r={state ? 4.4 : 2.6}
                    fill={state ? '#FFFFFF' : dotColor}
                    fillOpacity={state ? 0.95 : 0.72}
                    stroke={state ? (isAlt ? '#E11D48' : '#1D4ED8') : '#FFFFFF'}
                    strokeWidth={state ? 1.8 : 0.9}
                  />
                )}
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
};

/**
 * Ergonomic single-hand guide positioned alongside the left or right edge of the
 * virtual keyboard (`ម្រាមដៃដាក់សងខាង keyboard`) so no keycaps are ever covered.
 */
export const SideHandPanel: React.FC<SideHandPanelProps> = ({
  side,
  activeFinger,
  secondaryFinger = null,
  isAltGrTarget = false,
  uiLang = 'km',
  size = 'md',
}) => {
  const km = uiLang === 'km';
  const isLeft = side === 'left';

  const getHighlightState = (finger: FingerId): 'primary' | 'secondary' | 'altGr' | null => {
    if (finger === 'thumb') {
      if (isAltGrTarget && secondaryFinger === 'thumb') {
        return isLeft ? null : 'altGr';
      }
      if (activeFinger === 'thumb') {
        return 'primary';
      }
      return null;
    }

    if (activeFinger === finger) return 'primary';
    if (secondaryFinger === finger) return 'secondary';
    return null;
  };

  const activeSideFinger: FingerId | null = (() => {
    const sideFingers: FingerId[] = isLeft
      ? ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb']
      : ['right-index', 'right-middle', 'right-ring', 'right-pinky', 'thumb'];

    for (const f of sideFingers) {
      if (getHighlightState(f) === 'primary') return f;
    }
    for (const f of sideFingers) {
      if (getHighlightState(f) !== null) return f;
    }
    return null;
  })();

  const isHighlighted = activeSideFinger !== null;
  const isThumbAltGr = activeSideFinger === 'thumb' && isAltGrTarget && !isLeft;
  const isShiftFinger = activeSideFinger !== null && secondaryFinger === activeSideFinger && activeSideFinger !== 'thumb';

  const fingerLabel = activeSideFinger
    ? km
      ? FINGER_LABELS_KM[activeSideFinger]
      : FINGER_LABELS[activeSideFinger]
    : null;

  const sizeClass =
    size === 'lg'
      ? 'w-24 sm:w-28 lg:w-32'
      : size === 'sm'
      ? 'w-16 sm:w-20 lg:w-24'
      : 'w-20 sm:w-24 lg:w-28';

  return (
    <div
      aria-hidden="true"
      className={`font-khmer-ui flex flex-col items-center justify-end select-none rounded-2xl border px-2 pt-2.5 pb-2 transition-colors duration-150 ${sizeClass} ${
        isThumbAltGr
          ? 'border-rose-300 bg-rose-50/75 dark:border-rose-500/50 dark:bg-rose-950/35'
          : isHighlighted
          ? 'border-blue-300 bg-blue-50/70 dark:border-sky-500/50 dark:bg-sky-950/30'
          : 'border-slate-200/80 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/70'
      }`}
    >
      <div className="w-full">
        <IllustratedHandSvg
          side={side}
          mode="side"
          getHighlightState={getHighlightState}
          className="h-auto w-full"
        />
      </div>

      <div className="mt-1 w-full text-center leading-tight">
        <div
          className={`text-[10px] font-semibold tracking-tight ${
            isThumbAltGr
              ? 'text-rose-700 dark:text-rose-300'
              : isHighlighted
              ? 'text-blue-700 dark:text-sky-300'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {isLeft ? (km ? 'ដៃឆ្វេង' : 'Left Hand') : km ? 'ដៃស្តាំ' : 'Right Hand'}
        </div>
        <div
          className={`mt-0.5 min-h-[14px] truncate text-[9.5px] font-medium ${
            isThumbAltGr
              ? 'text-rose-600 dark:text-rose-300'
              : isHighlighted
              ? 'text-slate-800 dark:text-slate-100'
              : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {fingerLabel
            ? isThumbAltGr
              ? 'AltGr'
              : isShiftFinger
              ? `${fingerLabel} · Shift`
              : fingerLabel
            : km
            ? 'ទីតាំងដើម'
            : 'Home row'}
        </div>
      </div>
    </div>
  );
};

/**
 * Dual-hand guide component retained for compatibility; renders left & right hands cleanly.
 */
export const HandOverlay: React.FC<HandOverlayProps> = ({
  activeFinger,
  secondaryFinger = null,
}) => {
  const getHighlightState = (finger: FingerId): 'primary' | 'secondary' | null => {
    if (activeFinger === finger) return 'primary';
    if (secondaryFinger === finger) return 'secondary';
    return null;
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-6 z-20 h-full select-none"
    >
      <IllustratedHandSvg
        side="left"
        mode="overlay"
        getHighlightState={getHighlightState}
        className="absolute bottom-[-22%] left-[10.8%] h-auto w-[35.5%] opacity-75 transition-opacity"
      />
      <IllustratedHandSvg
        side="right"
        mode="overlay"
        getHighlightState={getHighlightState}
        className="absolute bottom-[-22%] left-[44.2%] h-auto w-[35.5%] opacity-75 transition-opacity"
      />
    </div>
  );
};

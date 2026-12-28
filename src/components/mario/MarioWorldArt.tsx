import React from 'react';
import {
  GROUND_HEIGHT,
  ObstacleKind,
  WorldBiomeTheme,
} from '../../game/marioRules';

let sharedMarioCtx: AudioContext | null = null;
function getMarioAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedMarioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedMarioCtx = new AudioCtx();
    }
  }
  if (sharedMarioCtx && sharedMarioCtx.state === 'suspended') {
    sharedMarioCtx.resume().catch(() => {});
  }
  return sharedMarioCtx;
}

export function playMarioSfx(
  kind:
    | 'coin'
    | 'jump'
    | 'brick'
    | 'stomp'
    | 'star'
    | 'fever'
    | 'bump'
    | 'tick'
    | 'flag'
    | 'win'
    | 'gameover',
  enabled: boolean,
  comboLevel = 0
): void {
  if (!enabled) return;
  const ctx = getMarioAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const pitchBoost = Math.min(1.38, 1 + comboLevel * 0.032);

  const tone = (
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    vol: number,
    offset = 0
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now + offset);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, freqEnd),
        now + offset + duration
      );
    }
    gain.gain.setValueAtTime(vol, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + duration + 0.02);
  };

  switch (kind) {
    case 'coin':
      tone(988 * pitchBoost, 988 * pitchBoost, 0.06, 'square', 0.055, 0);
      tone(1319 * pitchBoost, 1319 * pitchBoost, 0.17, 'square', 0.055, 0.055);
      break;
    case 'jump':
      tone(290, 760, 0.14, 'triangle', 0.09, 0);
      break;
    case 'brick':
      tone(520, 180, 0.09, 'sawtooth', 0.075, 0);
      tone(160, 90, 0.08, 'square', 0.06, 0.03);
      tone(940 * pitchBoost, 1280 * pitchBoost, 0.1, 'triangle', 0.05, 0.04);
      break;
    case 'stomp':
      tone(420, 110, 0.09, 'square', 0.075, 0);
      tone(540 * pitchBoost, 880 * pitchBoost, 0.11, 'triangle', 0.07, 0.05);
      break;
    case 'star':
      [587, 784, 988, 1175, 1568].forEach((f, idx) => {
        tone(f, f * 1.03, 0.09, 'triangle', 0.065, idx * 0.05);
      });
      break;
    case 'fever':
      [523, 659, 784, 1047].forEach((f, idx) => {
        tone(f, f, 0.1, 'square', 0.05, idx * 0.06);
      });
      break;
    case 'tick':
      tone(660 * pitchBoost, 780 * pitchBoost, 0.045, 'triangle', 0.05, 0);
      break;
    case 'bump':
      tone(185, 92, 0.15, 'square', 0.07, 0);
      break;
    case 'flag':
      tone(1046, 392, 0.34, 'triangle', 0.07, 0);
      break;
    case 'win':
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, idx) => {
        tone(f, f, idx === 6 ? 0.38 : 0.085, 'square', 0.055, idx * 0.088);
      });
      break;
    case 'gameover':
      [392, 349, 311, 262, 196].forEach((f, idx) => {
        tone(f, f * 0.94, 0.16, 'triangle', 0.075, idx * 0.13);
      });
      break;
  }
}

export const MarioBackdrop: React.FC<{
  theme: WorldBiomeTheme;
  worldX: number;
  ambientTime: number;
}> = ({ theme, worldX, ambientTime }) => {
  const starPositions = [
    { x: 6, y: 12, s: 2, d: 0 },
    { x: 14, y: 24, s: 1.5, d: 0.4 },
    { x: 24, y: 9, s: 2.5, d: 1.1 },
    { x: 33, y: 28, s: 1.5, d: 0.8 },
    { x: 44, y: 14, s: 2, d: 1.5 },
    { x: 55, y: 22, s: 1.8, d: 0.2 },
    { x: 66, y: 10, s: 2.6, d: 0.9 },
    { x: 76, y: 26, s: 1.5, d: 1.3 },
    { x: 85, y: 16, s: 2.2, d: 0.6 },
    { x: 93, y: 29, s: 1.8, d: 1.8 },
  ];

  const clouds = [
    { base: 80, top: 6, scale: 1.0 },
    { base: 330, top: 26, scale: 0.82 },
    { base: 590, top: 2, scale: 1.12 },
    { base: 870, top: 22, scale: 0.9 },
    { base: 1120, top: 10, scale: 0.78 },
  ];

  const angkorClusters = [110, 560, 1020];
  const hillClusters = [30, 380, 730, 1080];
  const propClusters = [170, 510, 860, 1210];

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyMid} 58%, ${theme.skyBottom} 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Twinkling Night Stars */}
      {theme.hasStars && (
        <div className="absolute inset-x-0 top-0 h-44">
          {starPositions.map((st, idx) => (
            <span
              key={idx}
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: `${st.s * 2}px`,
                height: `${st.s * 2}px`,
                animationDelay: `${st.d}s`,
              }}
              className="mario-star-twinkle absolute rounded-full bg-amber-100 shadow-[0_0_8px_rgba(254,243,199,0.9)]"
            />
          ))}
        </div>
      )}

      {/* Radiant Celestial Body (Sun / Sunset / Moon) */}
      <div className="absolute right-[10%] top-[16%]">
        <div
          className="mario-ray-spin absolute -inset-12 opacity-25"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${theme.celestialColor} 0deg 14deg, transparent 14deg 36deg)`,
            borderRadius: '9999px',
            maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 20%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 20%, transparent 72%)',
          }}
        />
        <div
          className="relative h-16 w-16 rounded-full"
          style={{
            background: theme.celestialColor,
            boxShadow: `0 0 38px 14px ${theme.celestialGlow}`,
          }}
        >
          {theme.celestial === 'moon' && (
            <>
              <span className="absolute left-3 top-3 h-3 w-3 rounded-full bg-amber-200/60" />
              <span className="absolute bottom-4 right-3 h-2.5 w-2.5 rounded-full bg-amber-200/50" />
              <span className="absolute bottom-3 left-5 h-2 w-2 rounded-full bg-amber-200/40" />
            </>
          )}
        </div>
      </div>

      {/* Floating Sky Lanterns in Lantern Night */}
      {theme.hasLanterns && (
        <div className="absolute inset-x-0 top-14 h-36">
          {[12, 28, 48, 67, 82].map((pct, idx) => (
            <div
              key={idx}
              style={{
                left: `${pct}%`,
                top: `${10 + (idx % 3) * 26}px`,
                animationDelay: `${idx * 0.7}s`,
              }}
              className="mario-lantern-drift absolute flex flex-col items-center"
            >
              <div className="h-5 w-4 rounded-t-md rounded-b-sm bg-gradient-to-b from-amber-200 via-amber-400 to-orange-500 shadow-[0_0_16px_rgba(251,191,36,0.9)]" />
              <div className="h-1 w-1.5 rounded-b bg-amber-900" />
            </div>
          ))}
        </div>
      )}

      {/* Drifting Multi-Layer Clouds */}
      <div className="absolute inset-x-0 top-14 h-24">
        {clouds.map(({ base, top, scale }, idx) => {
          const cx =
            (((base - (worldX * 0.16 + ambientTime * 10)) % 1320) + 1320) % 1320 - 150;
          return (
            <div
              key={idx}
              style={{
                transform: `translateX(${cx}px) scale(${scale})`,
                top: `${top}px`,
                opacity: theme.hasStars ? 0.28 : 0.94,
              }}
              className="absolute left-0 flex items-end"
            >
              <div className="h-5 w-20 rounded-full bg-white shadow-[inset_0_-4px_0_rgba(148,163,184,0.35)]" />
              <div className="-ml-16 mb-2.5 h-9 w-9 rounded-full bg-white" />
              <div className="-ml-3 mb-4 h-10 w-10 rounded-full bg-white" />
              <div className="-ml-3 mb-2 h-7 w-7 rounded-full bg-white" />
            </div>
          );
        })}
      </div>

      {/* Far Parallax Mountains + Angkor-Inspired Prasat Silhouettes */}
      <div
        style={{ bottom: `${GROUND_HEIGHT}px` }}
        className="absolute inset-x-0 h-40"
      >
        {angkorClusters.map((base, idx) => {
          const fx = (((base - worldX * 0.14) % 1380) + 1380) % 1380 - 180;
          return (
            <div
              key={idx}
              style={{ transform: `translateX(${fx}px)` }}
              className="absolute bottom-0 left-0 flex items-end"
            >
              {/* Soft Distant Mountain */}
              <svg width="260" height="120" viewBox="0 0 260 120" className="opacity-65">
                <path
                  d="M0 120 Q55 18 118 68 Q176 12 260 120 Z"
                  fill={theme.farHill}
                />
                {theme.hasAngkorSilhouettes && (
                  <g fill={theme.farHillAccent} transform="translate(88, 22)">
                    {/* Iconic Cambodian 3-tower lotus prasat silhouette */}
                    <rect x="6" y="70" width="92" height="28" rx="1" />
                    <path d="M18 70 L23 44 L29 36 L35 44 L40 70 Z" />
                    <path d="M40 70 L45 28 L52 14 L59 28 L64 70 Z" />
                    <path d="M64 70 L69 44 L75 36 L81 44 L86 70 Z" />
                    <rect x="46" y="54" width="12" height="16" fill={theme.farHill} opacity="0.45" />
                  </g>
                )}
              </svg>
            </div>
          );
        })}
      </div>

      {/* Midground Rolling Hills & Swaying Bushes */}
      <div
        style={{ bottom: `${GROUND_HEIGHT}px` }}
        className="absolute inset-x-0 h-32"
      >
        {hillClusters.map((base, idx) => {
          const hx = (((base - worldX * 0.34) % 1400) + 1400) % 1400 - 210;
          return (
            <div
              key={idx}
              style={{ transform: `translateX(${hx}px)` }}
              className="absolute bottom-0 left-0"
            >
              {/* Rounded Shaded Hill */}
              <div
                style={{
                  backgroundColor: theme.midHill,
                  borderColor: theme.midHillBorder,
                }}
                className="relative h-24 w-48 rounded-t-full border-2 border-b-0 shadow-[inset_-12px_0_0_rgba(0,0,0,0.12),inset_10px_8px_0_rgba(255,255,255,0.12)]"
              >
                <span
                  style={{ backgroundColor: theme.midHillSpot }}
                  className="absolute left-12 top-5 h-3 w-3 rounded-full"
                />
                <span
                  style={{ backgroundColor: theme.midHillSpot }}
                  className="absolute left-24 top-10 h-3.5 w-3.5 rounded-full"
                />
                <span
                  style={{ backgroundColor: theme.midHillSpot }}
                  className="absolute left-32 top-6 h-2.5 w-2.5 rounded-full"
                />
              </div>

              {/* Fluffy Bush beside hill */}
              <div className="mario-sway absolute bottom-0 left-52 flex items-end">
                <div
                  style={{
                    backgroundColor: theme.bushFill,
                    borderColor: theme.bushBorder,
                  }}
                  className="h-7 w-11 rounded-t-full border-2 border-b-0"
                />
                <div
                  style={{
                    backgroundColor: theme.bushFill,
                    borderColor: theme.bushBorder,
                  }}
                  className="-ml-4 h-10 w-12 rounded-t-full border-2 border-b-0"
                />
                <div
                  style={{
                    backgroundColor: theme.bushFill,
                    borderColor: theme.bushBorder,
                  }}
                  className="-ml-4 h-7 w-10 rounded-t-full border-2 border-b-0"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Swaying Palm / Bamboo Silhouettes + Wildflowers */}
      <div
        style={{ bottom: `${GROUND_HEIGHT}px` }}
        className="absolute inset-x-0 h-24"
      >
        {propClusters.map((base, idx) => {
          const px = (((base - worldX * 0.56) % 1400) + 1400) % 1400 - 120;
          const isBamboo = theme.id === 'bamboo';
          return (
            <div
              key={idx}
              style={{ transform: `translateX(${px}px)` }}
              className="absolute bottom-0 left-0 flex items-end gap-6"
            >
              {isBamboo ? (
                <div className="mario-sway flex items-end gap-1.5" style={{ animationDelay: `${idx * 0.4}s` }}>
                  <div className="h-16 w-2 rounded-t bg-emerald-800 border border-emerald-950" />
                  <div className="h-22 w-2.5 rounded-t bg-emerald-600 border border-emerald-950" />
                  <div className="h-12 w-2 rounded-t bg-emerald-700 border border-emerald-950" />
                </div>
              ) : (
                <div className="mario-sway flex items-end" style={{ animationDelay: `${idx * 0.35}s` }}>
                  <div className="relative flex flex-col items-center">
                    <div className="h-2 w-8 rounded-full bg-amber-300/80 shadow" />
                    <div className="h-6 w-1 bg-emerald-800" />
                  </div>
                </div>
              )}
              <div className="mb-0.5 flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-300 border border-amber-700/40" />
                <span className="h-2 w-2 rounded-full bg-rose-300 border border-rose-700/40" />
                <span className="h-1.5 w-1.5 rounded-full bg-white border border-slate-400/40" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Textured Turf & Staggered Brick Ground */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: `${GROUND_HEIGHT}px`,
          backgroundColor: theme.brickBase,
          borderTop: `4px solid ${theme.turfBorder}`,
        }}
      >
        {/* Turf strip with scalloped grass highlights */}
        <div
          className="relative h-4 w-full"
          style={{
            backgroundColor: theme.turfTop,
            boxShadow: `inset 0 -4px 0 ${theme.turfShade}`,
            backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 14px, transparent 14px, transparent 28px)`,
            backgroundPositionX: `${-(worldX % 28)}px`,
          }}
        />
        {/* Staggered masonry courses */}
        <div
          className="h-full w-full"
          style={{
            backgroundImage: `
              repeating-linear-gradient(90deg, ${theme.brickMortar} 0px, ${theme.brickMortar} 2px, transparent 2px, transparent 48px),
              repeating-linear-gradient(0deg, ${theme.brickMortar} 0px, ${theme.brickMortar} 2px, transparent 2px, transparent 22px)
            `,
            backgroundPositionX: `${-(worldX % 48)}px`,
          }}
        >
          <div
            className="h-1.5 w-full opacity-55"
            style={{ backgroundColor: theme.brickHighlight }}
          />
        </div>
      </div>
    </div>
  );
};

export const MarioHeroSprite: React.FC<{
  jumping: boolean;
  punching: boolean;
  stumbling: boolean;
  victory: boolean;
  waiting: boolean;
  fever: boolean;
  squashX: number;
  squashY: number;
  legPhase: number;
  isEn: boolean;
  jumpHeight: number;
}> = ({
  jumping,
  punching,
  stumbling,
  victory,
  waiting,
  fever,
  squashX,
  squashY,
  legPhase,
  isEn,
  jumpHeight,
}) => {
  const leftLegY = jumping ? -5 : Math.round(legPhase * 5);
  const rightLegY = jumping ? 4 : Math.round(-legPhase * 5);
  const shadowScale = Math.max(0.45, 1 - jumpHeight / 170);
  const shadowOpacity = Math.max(0.14, 0.36 - jumpHeight / 340);

  return (
    <div className="relative flex flex-col items-center">
      {/* Ground Contact Shadow */}
      <div
        className="pointer-events-none absolute -bottom-1 h-2.5 w-11 rounded-full bg-black"
        style={{
          transform: `translateY(${jumpHeight}px) scaleX(${shadowScale})`,
          opacity: shadowOpacity,
        }}
      />

      {/* Hero SVG with Squash & Stretch */}
      <div
        style={{
          transform: `scale(${squashX}, ${squashY}) rotate(${stumbling ? -12 : victory ? -4 : jumping ? 4 : 0}deg)`,
          transformOrigin: 'bottom center',
        }}
        className={`relative ${waiting ? 'mario-bob-fast' : ''} ${
          fever ? 'drop-shadow-[0_0_12px_rgba(250,204,21,0.95)]' : 'drop-shadow-[0_4px_4px_rgba(0,0,0,0.3)]'
        }`}
      >
        <svg width="62" height="72" viewBox="0 0 62 72" aria-hidden="true">
          {/* Flowing Fever / Hero Cape */}
          <path
            d={`M18 35 Q${fever ? 0 : 4} ${38 + Math.round(legPhase * 4)} ${fever ? 2 : 8} ${54 + Math.round(legPhase * 2)} Q18 52 24 44 Z`}
            fill={fever ? '#FACC15' : '#DC2626'}
            stroke={fever ? '#B45309' : '#7F1D1D'}
            strokeWidth="1.5"
          />

          {/* Back Arm */}
          <rect x="14" y={punching || victory ? 18 : 34} width="9" height="14" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
          <circle cx="18.5" cy={punching || victory ? 18 : 48} r="5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />

          {/* Legs & Boots */}
          <g transform={`translate(0, ${leftLegY})`}>
            <rect x="20" y="49" width="10" height="11" rx="2.5" fill="#1D4ED8" stroke="#172554" strokeWidth="1.5" />
            <rect x="19" y="58" width="14" height="8" rx="3.5" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
            <rect x="21" y="59.5" width="7" height="2" rx="1" fill="#B45309" opacity="0.65" />
          </g>
          <g transform={`translate(0, ${rightLegY})`}>
            <rect x="33" y="49" width="10" height="11" rx="2.5" fill="#1D4ED8" stroke="#172554" strokeWidth="1.5" />
            <rect x="32" y="58" width="15" height="8" rx="3.5" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
            <rect x="34" y="59.5" width="8" height="2" rx="1" fill="#B45309" opacity="0.65" />
          </g>

          {/* Torso / Overalls */}
          <rect x="19" y="33" width="25" height="20" rx="6" fill={fever ? '#FFFFFF' : '#DC2626'} stroke={fever ? '#B45309' : '#7F1D1D'} strokeWidth="1.5" />
          <rect x="21" y="38" width="21" height="16" rx="3.5" fill={fever ? '#DC2626' : '#2563EB'} stroke={fever ? '#7F1D1D' : '#172554'} strokeWidth="1.5" />
          <rect x="23" y="33" width="4.2" height="10" fill={fever ? '#DC2626' : '#2563EB'} />
          <rect x="35.5" y="33" width="4.2" height="10" fill={fever ? '#DC2626' : '#2563EB'} />
          <circle cx="25" cy="41.5" r="2.4" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
          <circle cx="37.5" cy="41.5" r="2.4" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />

          {/* Head */}
          <rect x="20" y="15" width="25" height="19" rx="7" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
          {/* Warm Cheek */}
          <ellipse cx="32" cy="27" rx="3" ry="1.8" fill="#FB7185" opacity="0.4" />
          {/* Sideburn */}
          <rect x="20" y="18" width="4.5" height="9" rx="1.2" fill="#78350F" />
          {/* Expressive Eye */}
          <ellipse cx="36.5" cy="22.5" rx="2.3" ry="3.4" fill="#0F172A" />
          <circle cx="37.5" cy="21" r="1" fill="#FFFFFF" />
          {/* Nose */}
          <ellipse cx="45" cy="24.5" rx="4.5" ry="3.4" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" />
          {/* Classic Mustache */}
          <path d="M30 29 Q37 25.5 46 28.5 Q45 32.5 37 31.8 Q31 32.2 30 29 Z" fill="#451A03" />

          {/* Classic Cap */}
          <path d="M17 17 Q17 4 33 4 Q48 4 48 17 Z" fill={fever ? '#FACC15' : '#EF4444'} stroke={fever ? '#92400E' : '#7F1D1D'} strokeWidth="1.5" />
          <rect x="34" y="13" width="18" height="5.5" rx="2.75" fill={fever ? '#D97706' : '#B91C1C'} stroke={fever ? '#78350F' : '#7F1D1D'} strokeWidth="1.2" />
          <circle cx="32" cy="11" r="5.5" fill="#FFFFFF" stroke={fever ? '#B45309' : '#B91C1C'} strokeWidth="1.1" />
          <text
            x="32"
            y="14.5"
            textAnchor="middle"
            fontSize="9"
            fontWeight="900"
            fontFamily="IBM Plex Mono, sans-serif"
            fill={fever ? '#B45309' : '#DC2626'}
          >
            {isEn ? 'M' : 'K'}
          </text>

          {/* Front Action Arm */}
          {punching || victory ? (
            <>
              <rect x="38" y="6" width="9.5" height="26" rx="4.5" fill={fever ? '#FFFFFF' : '#DC2626'} stroke={fever ? '#B45309' : '#7F1D1D'} strokeWidth="1.3" />
              <circle cx="42.8" cy="6" r="6" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <rect x="39" y={jumping ? 24 : 34} width="8.5" height="13" rx="4" fill={fever ? '#FFFFFF' : '#DC2626'} stroke={fever ? '#B45309' : '#7F1D1D'} strokeWidth="1.2" />
              <circle cx="44.5" cy={jumping ? 23 : 46.5} r="5.2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
            </>
          )}
        </svg>
      </div>
    </div>
  );
};

export const MarioObstacleSprite: React.FC<{
  kind: ObstacleKind;
  cleared: boolean;
  hit: boolean;
  isTarget: boolean;
}> = ({ kind, cleared, hit, isTarget }) => {
  if (kind === 'block') {
    return (
      <div
        className={`mb-14 flex h-14 w-14 items-center justify-center rounded-md border-[3px] transition-transform duration-150 ${
          cleared
            ? 'translate-y-[-14px] border-[#451A03] bg-[#92400E] text-[#451A03] shadow-none'
            : `border-[#78350F] bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] text-[#78350F] shadow-[inset_0_3px_0_#FEF9C3,inset_0_-3px_0_#B45309,0_4px_0_rgba(0,0,0,0.3)] ${
                isTarget ? 'mario-bob-fast ring-4 ring-amber-200/70' : 'mario-float'
              }`
        }`}
      >
        <div className="relative flex h-full w-full items-center justify-center font-mono text-3xl font-black">
          {/* Corner rivets */}
          <span className="absolute left-1 top-1 h-1.5 w-1.5 rounded-full bg-[#78350F]/70" />
          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#78350F]/70" />
          <span className="absolute bottom-1 left-1 h-1.5 w-1.5 rounded-full bg-[#78350F]/70" />
          <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-[#78350F]/70" />
          {cleared ? '·' : '?'}
        </div>
      </div>
    );
  }

  if (kind === 'brick') {
    return (
      <div
        className={`mb-14 flex h-13 w-15 items-center justify-center rounded-sm border-[3px] border-[#451A03] bg-[#B45309] shadow-[inset_0_3px_0_#F59E0B,0_4px_0_rgba(0,0,0,0.32)] transition-all duration-200 ${
          cleared ? 'scale-0 opacity-0' : isTarget ? 'mario-bob-fast' : ''
        }`}
      >
        <svg viewBox="0 0 60 52" className="h-full w-full" aria-hidden="true">
          <rect x="0" y="0" width="60" height="52" fill="#C2410C" />
          <line x1="0" y1="17" x2="60" y2="17" stroke="#451A03" strokeWidth="3" />
          <line x1="0" y1="35" x2="60" y2="35" stroke="#451A03" strokeWidth="3" />
          <line x1="30" y1="0" x2="30" y2="17" stroke="#451A03" strokeWidth="3" />
          <line x1="15" y1="17" x2="15" y2="35" stroke="#451A03" strokeWidth="3" />
          <line x1="45" y1="17" x2="45" y2="35" stroke="#451A03" strokeWidth="3" />
          <line x1="30" y1="35" x2="30" y2="52" stroke="#451A03" strokeWidth="3" />
          <rect x="2" y="2" width="26" height="4" fill="#FB923C" opacity="0.55" />
          <rect x="32" y="2" width="26" height="4" fill="#FB923C" opacity="0.55" />
        </svg>
      </div>
    );
  }

  if (kind === 'pipe') {
    return (
      <div className="relative flex flex-col items-center">
        {/* Popping Piranha / Lotus Bud */}
        {!cleared && (
          <div className="mario-piranha absolute -top-9 flex flex-col items-center">
            <div className="relative h-7 w-7 rounded-full border-2 border-[#7F1D1D] bg-gradient-to-br from-[#F43F5E] to-[#BE123C]">
              <span className="absolute left-1.5 top-2 h-1.5 w-1.5 rounded-full bg-white" />
              <span className="absolute right-1.5 top-3 h-1.5 w-1.5 rounded-full bg-white" />
              <div className="absolute inset-x-1 top-0 h-1.5 rounded-t-full bg-white/75" />
            </div>
            <div className="h-3.5 w-2 bg-[#15803D]" />
          </div>
        )}
        {/* Cylindrical 3D Pipe */}
        <div className="relative z-10 h-6 w-18 rounded-sm border-[3px] border-[#052E16] bg-gradient-to-r from-[#14532D] via-[#4ADE80] to-[#14532D] shadow-[inset_0_2px_0_#BBF7D0,0_3px_0_rgba(0,0,0,0.28)]" />
        <div className="relative z-10 h-15 w-14 border-x-[3px] border-[#052E16] bg-gradient-to-r from-[#14532D] via-[#4ADE80] to-[#14532D]" />
      </div>
    );
  }

  if (kind === 'goomba') {
    return (
      <div
        className={`flex flex-col items-center transition-all duration-200 ${
          cleared
            ? 'scale-y-25 opacity-60'
            : hit
            ? 'opacity-40'
            : isTarget
            ? 'mario-bob-fast'
            : ''
        }`}
      >
        <div className="relative flex h-11 w-14 flex-col items-center justify-end rounded-t-[26px] rounded-b-md border-[3px] border-[#451A03] bg-gradient-to-b from-[#B45309] to-[#78350F] pb-1.5 shadow-[inset_0_4px_0_#D97706]">
          {/* Angry eyebrows */}
          <div className="flex gap-2">
            <span className="h-1 w-3.5 rotate-18 rounded bg-[#451A03]" />
            <span className="h-1 w-3.5 -rotate-18 rounded bg-[#451A03]" />
          </div>
          {/* Eyes */}
          <div className="mt-0.5 flex gap-2.5">
            <span className="relative h-3 w-2.5 rounded-sm border border-black bg-white">
              <span className="absolute bottom-0.5 right-0.5 h-1.5 w-1 rounded-full bg-black" />
            </span>
            <span className="relative h-3 w-2.5 rounded-sm border border-black bg-white">
              <span className="absolute bottom-0.5 left-0.5 h-1.5 w-1 rounded-full bg-black" />
            </span>
          </div>
        </div>
        <div className="flex gap-2.5">
          <div className="h-3 w-4.5 rounded-b-md border border-black bg-[#451A03]" />
          <div className="h-3 w-4.5 rounded-b-md border border-black bg-[#451A03]" />
        </div>
      </div>
    );
  }

  // Super Star
  return (
    <div
      className={`mb-12 flex h-14 w-14 items-center justify-center transition-all duration-200 ${
        cleared ? 'scale-0 opacity-0' : 'mario-star-twinkle'
      }`}
    >
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-yellow-300/45 blur-md" />
        <svg viewBox="0 0 64 64" className="relative h-14 w-14 drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]" aria-hidden="true">
          <polygon
            points="32,4 40,22 60,24 45,37 49,57 32,46 15,57 19,37 4,24 24,22"
            fill="#FDE047"
            stroke="#92400E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="25" y="25" width="3.5" height="9" rx="1.7" fill="#451A03" />
          <rect x="35.5" y="25" width="3.5" height="9" rx="1.7" fill="#451A03" />
        </svg>
      </div>
    </div>
  );
};

export const MarioCastleAndFlag: React.FC<{ flagDropped: boolean }> = ({ flagDropped }) => (
  <div className="flex items-end gap-6">
    {/* Checkered Goal Flagpole */}
    <div className="relative flex flex-col items-center">
      <div className="h-4.5 w-4.5 rounded-full border-2 border-amber-700 bg-gradient-to-br from-yellow-200 to-amber-500 shadow" />
      <div className="relative h-48 w-2.5 border border-slate-500 bg-gradient-to-r from-slate-100 via-white to-slate-300">
        <div
          style={{
            transform: `translateY(${flagDropped ? 124 : 0}px)`,
            transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="absolute left-2 top-3 flex h-10 w-16 items-center justify-center rounded-r-md border-2 border-emerald-900 bg-emerald-500 font-mono text-[10px] font-black tracking-wider text-white shadow-md"
        >
          ★ GOAL
        </div>
      </div>
      <div className="h-5 w-10 rounded-t-sm border-2 border-[#451A03] bg-[#92400E]" />
    </div>

    {/* Angkor-Crowned Brick Castle */}
    <div className="relative flex flex-col items-center">
      {/* Battlements */}
      <div className="flex gap-1.5">
        <div className="h-4.5 w-5 border-2 border-[#451A03] bg-[#B45309]" />
        <div className="h-6 w-6 rounded-t-full border-2 border-[#78350F] bg-gradient-to-b from-amber-300 to-amber-600" />
        <div className="h-4.5 w-5 border-2 border-[#451A03] bg-[#B45309]" />
      </div>
      <div className="relative flex h-32 w-32 flex-col items-center justify-end border-[3px] border-[#451A03] bg-gradient-to-b from-[#C2410C] to-[#9A3412] shadow-lg">
        {/* Flickering torches */}
        <span className="mario-bob-fast absolute left-3 top-8 h-3.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
        <span className="mario-bob-fast absolute right-3 top-8 h-3.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
        {/* Arch Gate */}
        <div className="h-16 w-14 rounded-t-full border-2 border-[#451A03] bg-slate-950" />
      </div>
    </div>
  </div>
);

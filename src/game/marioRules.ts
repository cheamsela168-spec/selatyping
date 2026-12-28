export type RunnerLevelId = 'homerow' | 'consonants' | 'vowels' | 'words' | 'english';
export type PaceMode = 'classic' | 'arcade';
export type ObstacleKind = 'block' | 'brick' | 'pipe' | 'goomba' | 'star';
export type BiomeId = 'plains' | 'sunset' | 'bamboo' | 'twilight' | 'skyway';

export interface ObstacleItem {
  id: number;
  kind: ObstacleKind;
  text: string;
  xWorld: number;
  cleared: boolean;
  hit: boolean;
  koTimer: number; // 0..1 elapsed KO animation progress
  bumpOffset: number;
}

export interface WorldBiomeTheme {
  id: BiomeId;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  celestial: 'sun' | 'sunset-sun' | 'soft-sun' | 'moon' | 'clouds-sun';
  celestialColor: string;
  celestialGlow: string;
  farHill: string;
  farHillAccent: string;
  midHill: string;
  midHillBorder: string;
  midHillSpot: string;
  bushFill: string;
  bushBorder: string;
  turfTop: string;
  turfShade: string;
  turfBorder: string;
  brickBase: string;
  brickMortar: string;
  brickHighlight: string;
  hasAngkorSilhouettes: boolean;
  hasStars: boolean;
  hasLanterns: boolean;
  ambientParticleColor: string;
  swatchGradient: string;
}

export interface LevelConfig {
  id: RunnerLevelId;
  worldCode: string;
  biome: BiomeId;
  labelKm: string;
  labelEn: string;
  descKm: string;
  descEn: string;
  items: string[];
  count: number;
  speed: number;
  isEn?: boolean;
}

export const HERO_SCREEN_X = 160;
export const OBSTACLE_SPACING = 305;
export const START_OFFSET = 380;
export const GROUND_HEIGHT = 78;
export const FEVER_COMBO_THRESHOLD = 5;

export const WORLD_THEMES: Record<BiomeId, WorldBiomeTheme> = {
  plains: {
    id: 'plains',
    skyTop: '#2F7DF6',
    skyMid: '#5CA5FF',
    skyBottom: '#A6DBFF',
    celestial: 'sun',
    celestialColor: '#FEF08A',
    celestialGlow: 'rgba(254, 240, 138, 0.48)',
    farHill: '#60A5FA',
    farHillAccent: '#3B82F6',
    midHill: '#16A34A',
    midHillBorder: '#14532D',
    midHillSpot: '#15803D',
    bushFill: '#22C55E',
    bushBorder: '#14532D',
    turfTop: '#4ADE80',
    turfShade: '#15803D',
    turfBorder: '#14532D',
    brickBase: '#C85619',
    brickMortar: '#7C2D12',
    brickHighlight: '#EA7A36',
    hasAngkorSilhouettes: true,
    hasStars: false,
    hasLanterns: false,
    ambientParticleColor: 'rgba(255,255,255,0.6)',
    swatchGradient: 'linear-gradient(135deg, #2F7DF6 0%, #60A5FA 52%, #16A34A 52%, #C85619 100%)',
  },
  sunset: {
    id: 'sunset',
    skyTop: '#4C1D95',
    skyMid: '#C2410C',
    skyBottom: '#FDBA74',
    celestial: 'sunset-sun',
    celestialColor: '#FDE047',
    celestialGlow: 'rgba(251, 146, 60, 0.52)',
    farHill: '#7C2D12',
    farHillAccent: '#451A03',
    midHill: '#9A3412',
    midHillBorder: '#431407',
    midHillSpot: '#7C2D12',
    bushFill: '#B45309',
    bushBorder: '#451A03',
    turfTop: '#D97706',
    turfShade: '#92400E',
    turfBorder: '#451A03',
    brickBase: '#9A3412',
    brickMortar: '#431407',
    brickHighlight: '#EA580C',
    hasAngkorSilhouettes: true,
    hasStars: false,
    hasLanterns: false,
    ambientParticleColor: 'rgba(254, 240, 138, 0.72)',
    swatchGradient: 'linear-gradient(135deg, #4C1D95 0%, #C2410C 48%, #FDBA74 68%, #7C2D12 100%)',
  },
  bamboo: {
    id: 'bamboo',
    skyTop: '#0F766E',
    skyMid: '#2DD4BF',
    skyBottom: '#CCFBF1',
    celestial: 'soft-sun',
    celestialColor: '#FEF9C3',
    celestialGlow: 'rgba(204, 251, 241, 0.5)',
    farHill: '#0D9488',
    farHillAccent: '#115E59',
    midHill: '#047857',
    midHillBorder: '#064E3B',
    midHillSpot: '#065F46',
    bushFill: '#10B981',
    bushBorder: '#064E3B',
    turfTop: '#34D399',
    turfShade: '#047857',
    turfBorder: '#064E3B',
    brickBase: '#57534E',
    brickMortar: '#292524',
    brickHighlight: '#78716C',
    hasAngkorSilhouettes: true,
    hasStars: false,
    hasLanterns: false,
    ambientParticleColor: 'rgba(209, 250, 229, 0.75)',
    swatchGradient: 'linear-gradient(135deg, #0F766E 0%, #2DD4BF 52%, #047857 52%, #57534E 100%)',
  },
  twilight: {
    id: 'twilight',
    skyTop: '#0B1120',
    skyMid: '#1E1B4B',
    skyBottom: '#4338CA',
    celestial: 'moon',
    celestialColor: '#FEF3C7',
    celestialGlow: 'rgba(253, 224, 71, 0.32)',
    farHill: '#1E1B4B',
    farHillAccent: '#0F172A',
    midHill: '#1E3A5F',
    midHillBorder: '#0B1120',
    midHillSpot: '#172554',
    bushFill: '#1D4ED8',
    bushBorder: '#0F172A',
    turfTop: '#38BDF8',
    turfShade: '#0369A1',
    turfBorder: '#082F49',
    brickBase: '#334155',
    brickMortar: '#0F172A',
    brickHighlight: '#475569',
    hasAngkorSilhouettes: true,
    hasStars: true,
    hasLanterns: true,
    ambientParticleColor: 'rgba(253, 224, 71, 0.85)',
    swatchGradient: 'linear-gradient(135deg, #0B1120 0%, #312E81 55%, #F59E0B 72%, #1E293B 100%)',
  },
  skyway: {
    id: 'skyway',
    skyTop: '#0284C7',
    skyMid: '#38BDF8',
    skyBottom: '#E0F2FE',
    celestial: 'clouds-sun',
    celestialColor: '#FDE047',
    celestialGlow: 'rgba(254, 240, 138, 0.5)',
    farHill: '#7DD3FC',
    farHillAccent: '#38BDF8',
    midHill: '#10B981',
    midHillBorder: '#065F46',
    midHillSpot: '#059669',
    bushFill: '#34D399',
    bushBorder: '#065F46',
    turfTop: '#FACC15',
    turfShade: '#CA8A04',
    turfBorder: '#713F12',
    brickBase: '#E11D48',
    brickMortar: '#881337',
    brickHighlight: '#FB7185',
    hasAngkorSilhouettes: false,
    hasStars: false,
    hasLanterns: false,
    ambientParticleColor: 'rgba(254, 240, 138, 0.78)',
    swatchGradient: 'linear-gradient(135deg, #0284C7 0%, #7DD3FC 55%, #FACC15 55%, #E11D48 100%)',
  },
};

export const LEVEL_POOLS: Record<RunnerLevelId, LevelConfig> = {
  homerow: {
    id: 'homerow',
    worldCode: '1-1',
    biome: 'plains',
    labelKm: '1-1 វាលស្មៅព្រឹក',
    labelEn: '1-1 Green Plains',
    descKm: 'ព្យញ្ជនៈជួរកណ្តាលងាយៗ',
    descEn: 'Easy Khmer home row keys',
    items: ['ស', 'ដ', 'ថ', 'ង', 'ហ', 'ក', 'ល', 'ា', 'ើ', '់', '្'],
    count: 16,
    speed: 102,
  },
  consonants: {
    id: 'consonants',
    worldCode: '1-2',
    biome: 'sunset',
    labelKm: '1-2 ថ្ងៃលិចអង្គរ',
    labelEn: '1-2 Angkor Sunset',
    descKm: 'ព្យញ្ជនៈទាំង ២៤ តួ',
    descEn: 'Core Khmer consonants',
    items: [
      'ក', 'ខ', 'គ', 'ង', 'ច', 'ឆ', 'ជ', 'ញ', 'ដ', 'ត', 'ថ', 'ទ',
      'ន', 'ប', 'ផ', 'ព', 'ម', 'យ', 'រ', 'ល', 'វ', 'ស', 'ហ', 'អ',
    ],
    count: 18,
    speed: 112,
  },
  vowels: {
    id: 'vowels',
    worldCode: '1-3',
    biome: 'bamboo',
    labelKm: '1-3 ព្រៃឫស្សី',
    labelEn: '1-3 Bamboo Grove',
    descKm: 'ព្យាង្គផ្សំ និងព្យញ្ជនៈផ្ញើជើង',
    descEn: 'Syllables & subscript clusters',
    items: [
      'កា', 'កិ', 'កី', 'កុ', 'កូ', 'កេ', 'កោ', 'សា', 'ដា', 'តា',
      'ខ្មែរ', 'ផ្កា', 'ស្រៈ', 'ក្រ', 'ព្រ', 'ត្រ', 'ប្រ', 'ស្ត', 'ខ្ញ',
    ],
    count: 14,
    speed: 92,
  },
  words: {
    id: 'words',
    worldCode: '1-4',
    biome: 'twilight',
    labelKm: '1-4 រាត្រីគោមភ្លើង',
    labelEn: '1-4 Lantern Night',
    descKm: 'ពាក្យប្រចាំថ្ងៃ និងឃ្លាខ្មែរ',
    descEn: 'Everyday Khmer words & phrases',
    items: [
      'ខ្ញុំ', 'សាលា', 'គ្រូ', 'សិស្ស', 'ផ្ទះ', 'មិត្ត', 'អង្គរ', 'ខ្មែរ',
      'ទឹក', 'ភ្លៀង', 'ស្អាត', 'ថ្ងៃ', 'រៀន', 'សុខ', 'ល្អ', 'សៀវភៅ',
    ],
    count: 12,
    speed: 82,
  },
  english: {
    id: 'english',
    worldCode: '1-5',
    biome: 'skyway',
    labelKm: '1-5 English Skyway',
    labelEn: '1-5 English Skyway',
    descKm: 'Classic QWERTY typing stage',
    descEn: 'Classic QWERTY typing stage',
    items: [
      'jump', 'coin', 'star', 'pipe', 'fast', 'hero', 'goal', 'play',
      'type', 'run', 'dash', 'win', 'brick', 'world', 'super', 'clear',
    ],
    count: 14,
    speed: 96,
    isEn: true,
  },
};

export function generateObstacles(
  levelId: RunnerLevelId,
  rng: () => number = Math.random
): ObstacleItem[] {
  const cfg = LEVEL_POOLS[levelId];
  const kinds: ObstacleKind[] = ['block', 'goomba', 'pipe', 'brick', 'star'];
  const list: ObstacleItem[] = [];
  for (let i = 0; i < cfg.count; i++) {
    const idx = Math.floor(rng() * cfg.items.length) % cfg.items.length;
    const text = cfg.items[idx];
    const kind = kinds[i % kinds.length];
    list.push({
      id: i + 1,
      kind,
      text,
      xWorld: START_OFFSET + i * OBSTACLE_SPACING,
      cleared: false,
      hit: false,
      koTimer: 0,
      bumpOffset: 0,
    });
  }
  return list;
}

export function isFeverCombo(combo: number): boolean {
  return combo >= FEVER_COMBO_THRESHOLD;
}

export function calculateObstacleScore(kind: ObstacleKind, nextCombo: number): {
  points: number;
  coins: number;
  fever: boolean;
} {
  const basePts = kind === 'star' ? 200 : kind === 'block' ? 150 : kind === 'brick' ? 130 : 110;
  const comboBonus = Math.min(nextCombo * 15, 120);
  const fever = isFeverCombo(nextCombo);
  const multiplier = fever ? 1.5 : 1;
  const points = Math.round((basePts + comboBonus) * multiplier);
  const coins = kind === 'star' ? 3 : kind === 'block' ? 2 : 1;
  return { points, coins, fever };
}

export function computeFinishLine(obstacleCount: number): number {
  return START_OFFSET + obstacleCount * OBSTACLE_SPACING + 160;
}

export function computeProgressPct(worldX: number, finishLine: number): number {
  const denom = Math.max(1, finishLine - HERO_SCREEN_X);
  return Math.max(0, Math.min(100, Math.round((worldX / denom) * 100)));
}

export function computeAccuracy(hits: number, misses: number): number {
  const total = hits + misses;
  if (total <= 0) return 100;
  return Math.round((hits / total) * 100);
}

export function computeWpm(hits: number, elapsedSec: number): number {
  if (elapsedSec <= 0 || hits <= 0) return 0;
  return Math.round((hits / 5) / (elapsedSec / 60));
}

export function getStageStars(accuracy: number, livesLeft: number): 1 | 2 | 3 {
  if (accuracy >= 95 && livesLeft >= 3) return 3;
  if (accuracy >= 82 && livesLeft >= 2) return 2;
  return 1;
}

export function computeApproachSpeed(params: {
  baseSpeed: number;
  paceMode: PaceMode;
  screenX: number;
  hasActiveObstacle: boolean;
}): { speed: number; waiting: boolean; hitPlayer: boolean } {
  const { baseSpeed, paceMode, screenX, hasActiveObstacle } = params;
  if (!hasActiveObstacle) {
    return { speed: baseSpeed * 2.0, waiting: false, hitPlayer: false };
  }

  if (paceMode === 'classic') {
    if (screenX > HERO_SCREEN_X + 260) {
      return { speed: baseSpeed * 2.15, waiting: false, hitPlayer: false };
    }
    if (screenX <= HERO_SCREEN_X + 76) {
      return { speed: 0, waiting: true, hitPlayer: false };
    }
    return { speed: baseSpeed * 1.4, waiting: false, hitPlayer: false };
  }

  // Arcade Race mode
  if (screenX <= HERO_SCREEN_X + 34) {
    return { speed: baseSpeed * 0.6, waiting: false, hitPlayer: true };
  }
  if (screenX < HERO_SCREEN_X + 125) {
    return { speed: baseSpeed * 0.64, waiting: false, hitPlayer: false };
  }
  return { speed: baseSpeed, waiting: false, hitPlayer: false };
}

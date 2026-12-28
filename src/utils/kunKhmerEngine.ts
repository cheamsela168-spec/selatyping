export type KunKhmerMove = 'jab' | 'hook' | 'elbow' | 'knee' | 'kick' | 'special';
export type KunKhmerPoolMode = 'khmer' | 'english' | 'bilingual';
export type KunKhmerPhase = 'MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_KO' | 'VICTORY' | 'DEFEAT';

export interface KunKhmerFighterDef {
  id: string;
  round: number;
  nameKm: string;
  nameEn: string;
  titleKm: string;
  titleEn: string;
  maxHp: number;
  attackSec: number;
  attackDamage: number;
  accentHex: string;
  shortsHex: string;
  stageKm: string;
  stageEn: string;
}

export interface KunKhmerStrikeWord {
  word: string;
  move: Exclude<KunKhmerMove, 'special'>;
  baseDamage: number;
  lang: 'km' | 'en';
}

export const KUN_KHMER_MOVE_META: Record<
  KunKhmerMove,
  { labelKm: string; labelEn: string; bonusMult: number }
> = {
  jab: { labelKm: 'ដាល់ត្រង់', labelEn: 'Straight Jab', bonusMult: 1 },
  hook: { labelKm: 'ដាល់កោង', labelEn: 'Power Hook', bonusMult: 1.15 },
  elbow: { labelKm: 'កែងបុក', labelEn: 'Kun Khmer Elbow', bonusMult: 1.3 },
  knee: { labelKm: 'ជង្គង់ហោះ', labelEn: 'Flying Knee', bonusMult: 1.35 },
  kick: { labelKm: 'ទាត់ធ្ងន់', labelEn: 'Roundhouse Kick', bonusMult: 1.2 },
  special: { labelKm: 'កែងហោះគុនខ្មែរ', labelEn: 'Golden Angkor Elbow', bonusMult: 1.9 },
};

export const KUN_KHMER_RIVALS: KunKhmerFighterDef[] = [
  {
    id: 'veasna',
    round: 1,
    nameKm: 'ហង្ស វាសនា',
    nameEn: 'Hong Veasna',
    titleKm: 'សិស្សគុនបាតតារាង',
    titleEn: 'Rising Contender',
    maxHp: 110,
    attackSec: 7.2,
    attackDamage: 14,
    accentHex: '#10B981',
    shortsHex: '#047857',
    stageKm: 'ទឹក ១ · វាយអក្សរមួយៗ',
    stageEn: 'Round 1 · Single Letters',
  },
  {
    id: 'reachsei',
    round: 2,
    nameKm: 'សុខា រាជសីហ៍',
    nameEn: 'Sokha Reachsei',
    titleKm: 'ជើងខ្លាំងខេត្តសៀមរាប',
    titleEn: 'Siem Reap Striker',
    maxHp: 150,
    attackSec: 5.9,
    attackDamage: 18,
    accentHex: '#3B82F6',
    shortsHex: '#1D4ED8',
    stageKm: 'ទឹក ២ · ពាក្យខ្លីៗ',
    stageEn: 'Round 2 · Short Words',
  },
  {
    id: 'vireak',
    round: 3,
    nameKm: 'ក្របីព្រៃ វីរៈ',
    nameEn: 'Krabei Prey Vireak',
    titleKm: 'ម្ចាស់ខ្សែក្រវាត់គុនខ្មែរ',
    titleEn: 'Kun Khmer Champion',
    maxHp: 200,
    attackSec: 4.9,
    attackDamage: 22,
    accentHex: '#F59E0B',
    shortsHex: '#1E293B',
    stageKm: 'ទឹក ៣ · ពាក្យជើងឯក',
    stageEn: 'Round 3 · Champion Words',
  },
];

export const KUN_KHMER_WORDS_KM: KunKhmerStrikeWord[] = [
  { word: 'ដាល់', move: 'jab', baseDamage: 18, lang: 'km' },
  { word: 'ទាត់', move: 'kick', baseDamage: 22, lang: 'km' },
  { word: 'កែង', move: 'elbow', baseDamage: 24, lang: 'km' },
  { word: 'ជង្គង់', move: 'knee', baseDamage: 28, lang: 'km' },
  { word: 'រារាំង', move: 'jab', baseDamage: 19, lang: 'km' },
  { word: 'កម្លាំង', move: 'hook', baseDamage: 23, lang: 'km' },
  { word: 'ក្លាហាន', move: 'elbow', baseDamage: 26, lang: 'km' },
  { word: 'លឿន', move: 'jab', baseDamage: 18, lang: 'km' },
  { word: 'ស្វាហាប់', move: 'kick', baseDamage: 24, lang: 'km' },
  { word: 'គុនខ្មែរ', move: 'knee', baseDamage: 30, lang: 'km' },
  { word: 'សង្វៀន', move: 'hook', baseDamage: 22, lang: 'km' },
  { word: 'ប្រដាល់', move: 'hook', baseDamage: 24, lang: 'km' },
  { word: 'អង្គរ', move: 'elbow', baseDamage: 26, lang: 'km' },
  { word: 'ជ័យជំនះ', move: 'knee', baseDamage: 30, lang: 'km' },
  { word: 'វីរបុរស', move: 'kick', baseDamage: 25, lang: 'km' },
  { word: 'ខ្លាំង', move: 'hook', baseDamage: 21, lang: 'km' },
  { word: 'ដួល', move: 'kick', baseDamage: 20, lang: 'km' },
  { word: 'ហោះ', move: 'knee', baseDamage: 25, lang: 'km' },
  { word: 'បុក', move: 'elbow', baseDamage: 22, lang: 'km' },
  { word: 'ការពារ', move: 'jab', baseDamage: 20, lang: 'km' },
  { word: 'ស្មារតី', move: 'hook', baseDamage: 24, lang: 'km' },
  { word: 'មង្គល', move: 'kick', baseDamage: 23, lang: 'km' },
  { word: 'ខ្សែក្រវាត់', move: 'knee', baseDamage: 32, lang: 'km' },
  { word: 'ក្តាប់ដៃ', move: 'jab', baseDamage: 21, lang: 'km' },
];

export const KUN_KHMER_WORDS_EN: KunKhmerStrikeWord[] = [
  { word: 'jab', move: 'jab', baseDamage: 17, lang: 'en' },
  { word: 'cross', move: 'hook', baseDamage: 21, lang: 'en' },
  { word: 'hook', move: 'hook', baseDamage: 20, lang: 'en' },
  { word: 'elbow', move: 'elbow', baseDamage: 24, lang: 'en' },
  { word: 'knee', move: 'knee', baseDamage: 25, lang: 'en' },
  { word: 'kick', move: 'kick', baseDamage: 22, lang: 'en' },
  { word: 'guard', move: 'jab', baseDamage: 19, lang: 'en' },
  { word: 'block', move: 'jab', baseDamage: 19, lang: 'en' },
  { word: 'ring', move: 'jab', baseDamage: 18, lang: 'en' },
  { word: 'power', move: 'hook', baseDamage: 23, lang: 'en' },
  { word: 'strike', move: 'elbow', baseDamage: 25, lang: 'en' },
  { word: 'champ', move: 'knee', baseDamage: 26, lang: 'en' },
  { word: 'angkor', move: 'elbow', baseDamage: 27, lang: 'en' },
  { word: 'spirit', move: 'knee', baseDamage: 27, lang: 'en' },
  { word: 'sweep', move: 'kick', baseDamage: 23, lang: 'en' },
  { word: 'clinch', move: 'elbow', baseDamage: 25, lang: 'en' },
  { word: 'dodge', move: 'jab', baseDamage: 20, lang: 'en' },
  { word: 'upper', move: 'hook', baseDamage: 24, lang: 'en' },
  { word: 'round', move: 'kick', baseDamage: 22, lang: 'en' },
  { word: 'belt', move: 'knee', baseDamage: 26, lang: 'en' },
];

export const KUN_KHMER_ROUND1_CHARS_KM: KunKhmerStrikeWord[] = [
  // Home Row core (ស ដ ថ ង ្ ក ល ា ហ ើ ់)
  { word: 'ស', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ដ', move: 'hook', baseDamage: 10, lang: 'km' },
  { word: 'ថ', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ង', move: 'kick', baseDamage: 10, lang: 'km' },
  { word: '្', move: 'elbow', baseDamage: 11, lang: 'km' },
  { word: 'ក', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ល', move: 'kick', baseDamage: 10, lang: 'km' },
  { word: 'ា', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ហ', move: 'hook', baseDamage: 10, lang: 'km' },
  { word: 'ើ', move: 'elbow', baseDamage: 11, lang: 'km' },
  { word: '់', move: 'knee', baseDamage: 11, lang: 'km' },
  // Top & Bottom Row Consonants + Vowels (Normal)
  { word: 'ឆ', move: 'jab', baseDamage: 11, lang: 'km' },
  { word: 'ឹ', move: 'hook', baseDamage: 11, lang: 'km' },
  { word: 'េ', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'រ', move: 'kick', baseDamage: 10, lang: 'km' },
  { word: 'ត', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'យ', move: 'hook', baseDamage: 10, lang: 'km' },
  { word: 'ុ', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ិ', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ោ', move: 'kick', baseDamage: 11, lang: 'km' },
  { word: 'ផ', move: 'elbow', baseDamage: 11, lang: 'km' },
  { word: 'ឋ', move: 'knee', baseDamage: 12, lang: 'km' },
  { word: 'ខ', move: 'hook', baseDamage: 11, lang: 'km' },
  { word: 'ច', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'វ', move: 'kick', baseDamage: 10, lang: 'km' },
  { word: 'ប', move: 'hook', baseDamage: 10, lang: 'km' },
  { word: 'ន', move: 'jab', baseDamage: 10, lang: 'km' },
  { word: 'ម', move: 'elbow', baseDamage: 10, lang: 'km' },
  { word: '។', move: 'knee', baseDamage: 11, lang: 'km' },
  // Shifted Consonants & Vowels
  { word: 'ឈ', move: 'elbow', baseDamage: 12, lang: 'km' },
  { word: 'ទ', move: 'kick', baseDamage: 12, lang: 'km' },
  { word: 'ី', move: 'jab', baseDamage: 11, lang: 'km' },
  { word: 'ូ', move: 'hook', baseDamage: 11, lang: 'km' },
  { word: 'ែ', move: 'elbow', baseDamage: 12, lang: 'km' },
  { word: 'ៅ', move: 'knee', baseDamage: 12, lang: 'km' },
  { word: 'ភ', move: 'hook', baseDamage: 12, lang: 'km' },
  { word: 'គ', move: 'kick', baseDamage: 12, lang: 'km' },
  { word: 'ធ', move: 'elbow', baseDamage: 12, lang: 'km' },
  { word: 'អ', move: 'knee', baseDamage: 12, lang: 'km' },
  { word: 'ញ', move: 'hook', baseDamage: 12, lang: 'km' },
  { word: 'ឡ', move: 'kick', baseDamage: 12, lang: 'km' },
  { word: 'ឃ', move: 'elbow', baseDamage: 12, lang: 'km' },
  { word: 'ជ', move: 'knee', baseDamage: 12, lang: 'km' },
  { word: 'ព', move: 'hook', baseDamage: 12, lang: 'km' },
  { word: 'ណ', move: 'kick', baseDamage: 12, lang: 'km' },
  { word: 'ំ', move: 'elbow', baseDamage: 12, lang: 'km' },
  { word: 'ះ', move: 'knee', baseDamage: 12, lang: 'km' },
  { word: 'ៃ', move: 'elbow', baseDamage: 12, lang: 'km' },
];

export const KUN_KHMER_ROUND1_CHARS_EN: KunKhmerStrikeWord[] = [
  { word: 'a', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 's', move: 'hook', baseDamage: 10, lang: 'en' },
  { word: 'd', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'f', move: 'kick', baseDamage: 10, lang: 'en' },
  { word: 'g', move: 'elbow', baseDamage: 11, lang: 'en' },
  { word: 'h', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'j', move: 'kick', baseDamage: 10, lang: 'en' },
  { word: 'k', move: 'hook', baseDamage: 10, lang: 'en' },
  { word: 'l', move: 'knee', baseDamage: 11, lang: 'en' },
  { word: 'q', move: 'elbow', baseDamage: 11, lang: 'en' },
  { word: 'w', move: 'hook', baseDamage: 10, lang: 'en' },
  { word: 'e', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'r', move: 'kick', baseDamage: 10, lang: 'en' },
  { word: 't', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'y', move: 'hook', baseDamage: 11, lang: 'en' },
  { word: 'u', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'i', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'o', move: 'kick', baseDamage: 10, lang: 'en' },
  { word: 'p', move: 'elbow', baseDamage: 11, lang: 'en' },
  { word: 'z', move: 'knee', baseDamage: 12, lang: 'en' },
  { word: 'x', move: 'elbow', baseDamage: 12, lang: 'en' },
  { word: 'c', move: 'hook', baseDamage: 11, lang: 'en' },
  { word: 'v', move: 'kick', baseDamage: 11, lang: 'en' },
  { word: 'b', move: 'hook', baseDamage: 11, lang: 'en' },
  { word: 'n', move: 'jab', baseDamage: 10, lang: 'en' },
  { word: 'm', move: 'elbow', baseDamage: 11, lang: 'en' },
];

export const PLAYER_MAX_HP = 100;
export const STAGGER_REDUCTION_PCT = 42;
export const SPECIAL_SPIRIT_GAIN = 26;

export interface KunKhmerMatchState {
  phase: KunKhmerPhase;
  poolMode: KunKhmerPoolMode;
  rivalIndex: number;
  playerHp: number;
  rivalHp: number;
  attackPct: number; // 0..100
  spiritPct: number; // 0..100
  combo: number;
  maxCombo: number;
  score: number;
  wordsCleared: number;
  hits: number;
  misses: number;
  knockouts: number;
}

export function createInitialMatchState(
  poolMode: KunKhmerPoolMode = 'khmer',
  phase: KunKhmerPhase = 'MENU'
): KunKhmerMatchState {
  return {
    phase,
    poolMode,
    rivalIndex: 0,
    playerHp: PLAYER_MAX_HP,
    rivalHp: KUN_KHMER_RIVALS[0].maxHp,
    attackPct: 0,
    spiritPct: 0,
    combo: 0,
    maxCombo: 0,
    score: 0,
    wordsCleared: 0,
    hits: 0,
    misses: 0,
    knockouts: 0,
  };
}

export function getWordPool(
  poolMode: KunKhmerPoolMode,
  roundIndex?: number
): KunKhmerStrikeWord[] {
  let kmPool: KunKhmerStrikeWord[];
  let enPool: KunKhmerStrikeWord[];

  if (roundIndex === 0) {
    kmPool = KUN_KHMER_ROUND1_CHARS_KM;
    enPool = KUN_KHMER_ROUND1_CHARS_EN;
  } else if (roundIndex === 1) {
    kmPool = KUN_KHMER_WORDS_KM.filter((item) => item.word.length <= 5);
    enPool = KUN_KHMER_WORDS_EN.filter((item) => item.word.length <= 5);
  } else if (roundIndex !== undefined && roundIndex >= 2) {
    kmPool = KUN_KHMER_WORDS_KM.filter((item) => item.word.length >= 5);
    enPool = KUN_KHMER_WORDS_EN.filter((item) => item.word.length >= 5);
  } else {
    kmPool = KUN_KHMER_WORDS_KM;
    enPool = KUN_KHMER_WORDS_EN;
  }

  if (poolMode === 'khmer') return kmPool;
  if (poolMode === 'english') return enPool;
  return [...kmPool, ...enPool];
}

export function pickNextStrikeWord(
  poolMode: KunKhmerPoolMode,
  previousWord?: string,
  rng: () => number = Math.random,
  roundIndex: number = 0
): KunKhmerStrikeWord {
  const pool = getWordPool(poolMode, roundIndex);
  const candidates =
    pool.length > 1 && previousWord
      ? pool.filter((item) => item.word !== previousWord)
      : pool;
  const idx = Math.floor(rng() * candidates.length) % candidates.length;
  return candidates[idx];
}

export interface StrikeResult {
  state: KunKhmerMatchState;
  move: KunKhmerMove;
  damage: number;
  pointsEarned: number;
  isSpecial: boolean;
  isKo: boolean;
}

/**
 * Applies a completed word strike against the current rival.
 * If spiritPct is at 100, unleashes the Golden Angkor Elbow special attack.
 */
export function applyWordStrike(
  prev: KunKhmerMatchState,
  strike: KunKhmerStrikeWord
): StrikeResult {
  const isSpecial = prev.spiritPct >= 100;
  const move: KunKhmerMove = isSpecial ? 'special' : strike.move;
  const nextCombo = prev.combo + 1;
  const comboBonus = Math.min(18, (nextCombo - 1) * 3);
  const moveMult = KUN_KHMER_MOVE_META[move].bonusMult;
  const damage = Math.round(strike.baseDamage * (isSpecial ? 1.75 : moveMult > 1.2 ? 1.15 : 1) + comboBonus);

  const nextRivalHp = Math.max(0, prev.rivalHp - damage);
  const isKo = nextRivalHp === 0;
  const pointsEarned = Math.round(damage * 10 + (isSpecial ? 250 : 0) + nextCombo * 25 + (isKo ? 400 : 0));

  const staggerAmount = isSpecial ? 85 : STAGGER_REDUCTION_PCT;
  const nextAttackPct = isKo ? 0 : Math.max(0, prev.attackPct - staggerAmount);
  const nextSpiritPct = isSpecial
    ? 0
    : Math.min(100, prev.spiritPct + SPECIAL_SPIRIT_GAIN + Math.min(10, nextCombo * 2));

  let nextPhase: KunKhmerPhase = prev.phase;
  let nextKnockouts = prev.knockouts;
  if (isKo) {
    nextKnockouts += 1;
    nextPhase = prev.rivalIndex >= KUN_KHMER_RIVALS.length - 1 ? 'VICTORY' : 'ROUND_KO';
  }

  return {
    state: {
      ...prev,
      phase: nextPhase,
      rivalHp: nextRivalHp,
      attackPct: nextAttackPct,
      spiritPct: nextSpiritPct,
      combo: nextCombo,
      maxCombo: Math.max(prev.maxCombo, nextCombo),
      score: prev.score + pointsEarned,
      wordsCleared: prev.wordsCleared + 1,
      knockouts: nextKnockouts,
    },
    move,
    damage,
    pointsEarned,
    isSpecial,
    isKo,
  };
}

export function advanceToNextRound(prev: KunKhmerMatchState): KunKhmerMatchState {
  const nextRivalIdx = prev.rivalIndex + 1;
  if (nextRivalIdx >= KUN_KHMER_RIVALS.length) {
    return { ...prev, phase: 'VICTORY' };
  }
  return {
    ...prev,
    phase: 'PLAYING',
    rivalIndex: nextRivalIdx,
    rivalHp: KUN_KHMER_RIVALS[nextRivalIdx].maxHp,
    playerHp: Math.min(PLAYER_MAX_HP, prev.playerHp + 28), // between-round corner recovery
    attackPct: 0,
  };
}

export function applyCorrectKeystroke(
  prev: KunKhmerMatchState,
  count: number = 1
): KunKhmerMatchState {
  return {
    ...prev,
    hits: prev.hits + count,
  };
}

export function applyWrongKeystroke(prev: KunKhmerMatchState): KunKhmerMatchState {
  return {
    ...prev,
    combo: 0,
    misses: prev.misses + 1,
    attackPct: Math.min(100, prev.attackPct + 6), // mistake gives rival small opening
  };
}

export interface AttackTickResult {
  state: KunKhmerMatchState;
  rivalAttacked: boolean;
  damageTaken: number;
}

export function advanceAttackGauge(
  prev: KunKhmerMatchState,
  dtSec: number,
  speedMultiplier: number = 1
): AttackTickResult {
  if (prev.phase !== 'PLAYING') {
    return { state: prev, rivalAttacked: false, damageTaken: 0 };
  }
  const rival = KUN_KHMER_RIVALS[prev.rivalIndex];
  const clampedDt = Math.max(0, Math.min(dtSec, 0.25));
  const clampedMult = Math.max(0.5, Math.min(speedMultiplier, 3));
  const nextPct = prev.attackPct + (clampedDt / rival.attackSec) * 100 * clampedMult;

  if (nextPct < 100) {
    return {
      state: { ...prev, attackPct: nextPct },
      rivalAttacked: false,
      damageTaken: 0,
    };
  }

  const damageTaken = rival.attackDamage;
  const nextPlayerHp = Math.max(0, prev.playerHp - damageTaken);
  return {
    state: {
      ...prev,
      playerHp: nextPlayerHp,
      attackPct: 0,
      combo: 0,
      phase: nextPlayerHp === 0 ? 'DEFEAT' : prev.phase,
    },
    rivalAttacked: true,
    damageTaken,
  };
}

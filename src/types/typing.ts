export type NavTab =
  | 'practice'
  | 'exam'
  | 'arcade'
  | 'books'
  | 'curriculum'
  | 'leaderboard'
  | 'analytics'
  | 'keyboard'
  | 'admin';

export type TypingSkillLevel =
  | 'starter'
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'master';

export type LearnerGender = 'male' | 'female' | '';

export interface AdminUserRecord {
  uid: string;
  displayName: string;
  schoolName: string;
  gender?: LearnerGender;
  phoneNumber?: string;
  photoUrl: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
  registrationSource?: 'direct' | 'google';
  bestWpm: number;
  avgAccuracy: number;
  completedLessons: number;
  totalSessions: number;
  arcadeHighScore: number;
  uiLanguage: UiLanguage;
  createdAtMs: number;
  lastActiveAtMs: number;
}

export type ThemeMode = 'light' | 'dark';

export type LeaderboardCategory = 'overall' | 'khmer' | 'english' | 'sprint' | 'arcade';

export type AchievementCategory = 'khmer' | 'english' | 'sprint' | 'accuracy' | 'arcade' | 'mastery';

export interface LeaderboardEntry {
  id: string;
  studentName: string;
  schoolName: string;
  khmerBestWpm: number;
  englishBestWpm: number;
  sprintBestWpm: number;
  arcadeBestScore: number;
  bestAccuracy: number;
  totalSessions: number;
  unlockedBadgesCount: number;
  ratingScore: number;
  updatedAt: number;
  isCurrentStudent?: boolean;
}

export interface CloudLeaderboardEntry {
  entryId: string;
  displayName: string;
  schoolName: string;
  source: 'google' | 'direct';
  bestWpm: number;
  avgAccuracy: number;
  completedLessons: number;
  totalSessions: number;
  arcadeHighScore: number;
  updatedAtMs: number;
}

export interface CategoryAchievement {
  id: string;
  category: AchievementCategory;
  tier: BadgeTier;
  titleEn: string;
  titleKm: string;
  descriptionEn: string;
  descriptionKm: string;
  currentValue: number;
  targetValue: number;
  unitLabel: string;
  unlocked: boolean;
  progressPct: number;
}

export type UiLanguage = 'km' | 'en';

export type KeyboardLanguage = 'km' | 'en';

export type PracticeMode = 'lesson' | 'words' | 'paragraph' | 'timed' | 'custom' | 'arcade';

export type InputMode = 'automap' | 'ime';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyCapMapping {
  code: string;
  qwerty: string;
  enShift?: string;
  normal: string;
  shift?: string;
  altGr?: string;
  finger: FingerId;
  width?: '1' | '1.25' | '1.5' | '1.75' | '2' | '2.25' | '2.75' | 'space';
  isModifier?: boolean;
  modifierLabel?: string;
}

export type KhmerCharRole =
  | 'consonant'
  | 'subscript'
  | 'coeng'
  | 'vowel'
  | 'independent-vowel'
  | 'diacritic'
  | 'numeral'
  | 'punctuation'
  | 'space'
  | 'english'
  | 'other';

export interface KeystrokeHint {
  char: string;
  code: string;
  qwerty: string;
  modifier: 'none' | 'shift' | 'altGr';
  finger: FingerId;
  fingerLabel: string;
  role: KhmerCharRole;
  roleLabel: string;
  codePointHex: string;
}

export interface GraphemeCluster {
  index: number;
  text: string;
  startCharIndex: number;
  endCharIndex: number;
}

export type LessonUnitId =
  | 'homerow'
  | 'consonants'
  | 'vowels'
  | 'coeng'
  | 'diacritics'
  | 'fluency'
  | 'english'
  | 'passages';

export interface Lesson {
  id: string;
  unitId: LessonUnitId;
  unitTitle: string;
  unitTitleKm: string;
  order: number;
  title: string;
  titleKm: string;
  description: string;
  descriptionKm?: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  focusKeys: string[];
  targetWpm: number;
  keyboardLang?: KeyboardLanguage;
  text: string;
}

export interface SessionResult {
  id: string;
  lessonId: string;
  lessonTitle: string;
  lessonTitleKm: string;
  mode: PracticeMode;
  wpm: number;
  cpm: number;
  accuracy: number;
  elapsedSeconds: number;
  totalKeystrokes: number;
  errorCount: number;
  clustersCompleted: number;
  timestamp: number;
}

export interface CharStat {
  char: string;
  hits: number;
  misses: number;
}

export interface LessonProgress {
  lessonId: string;
  bestWpm: number;
  bestAccuracy: number;
  completions: number;
  lastPracticedAt: number;
}

export type KhmerFontStyle = 'battambang' | 'kantumruy' | 'serif';

export type KeyboardSize = 'sm' | 'md' | 'lg';

export type SoundProfile = 'mechanical' | 'typewriter' | 'wooden' | 'digital' | 'soft';

export interface DailyGoalConfig {
  targetMinutes: number;
  targetSessions: number;
}

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'emerald' | 'blue' | 'amber' | 'rose';

export interface BadgeDefinition {
  id: string;
  tier: BadgeTier;
  category: 'speed' | 'accuracy' | 'mastery' | 'habit' | 'arcade';
  threshold?: number;
  title: string;
  titleKm: string;
  description: string;
  descriptionKm: string;
  shortLabel: string;
}

export interface EvaluatedBadge extends BadgeDefinition {
  unlocked: boolean;
  unlockedAt: number | null;
  currentValue: number;
  targetValue: number;
  progressPct: number;
}

export interface StudentStorage {
  sessions: SessionResult[];
  charStats: Record<string, CharStat>;
  lessonProgress: Record<string, LessonProgress>;
  customLessons: Lesson[];
  arcadeHighScore: number;
  unlockedBadges: Record<string, number>;
  preferences: {
    uiLanguage: UiLanguage;
    theme: ThemeMode;
    inputMode: InputMode;
    showKeyboard: boolean;
    keyboardSize: KeyboardSize;
    showHands: boolean;
    soundEnabled: boolean;
    soundProfile: SoundProfile;
    soundVolume: number;
    errorSoundEnabled: boolean;
    khmerFont: KhmerFontStyle;
    studentName: string;
    schoolName: string;
    gender?: LearnerGender;
    phoneNumber?: string;
    dailyGoal: DailyGoalConfig;
  };
}

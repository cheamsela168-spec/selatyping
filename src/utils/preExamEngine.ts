import { KeyboardLanguage, SessionResult, UiLanguage } from '../types/typing';

export type ExamTierId = 'standard' | 'competitive' | 'specialist';
export type ExamDurationSec = 180 | 300 | 600;
export type ExamGrade = 'A' | 'B' | 'C' | 'F';

export interface ExamTierConfig {
  id: ExamTierId;
  labelKm: string;
  labelEn: string;
  subtitleKm: string;
  subtitleEn: string;
  targetNetWpm: number;
  targetAccuracy: number;
}

export interface PreExamSet {
  id: string;
  paperNumber: number;
  categoryKm: string;
  categoryEn: string;
  titleKm: string;
  titleEn: string;
  descriptionKm: string;
  descriptionEn: string;
  keyboardLang: KeyboardLanguage;
  text: string;
}

export type ExamPaperFilter = 'all' | 'km' | 'bilingual' | 'en';

export function isBilingualExamSet(paper: PreExamSet): boolean {
  return paper.keyboardLang === 'km' && /[A-Za-z]/.test(paper.text);
}

export function filterPreExamSets(sets: PreExamSet[], filter: ExamPaperFilter): PreExamSet[] {
  if (filter === 'all') return sets;
  if (filter === 'en') return sets.filter((s) => s.keyboardLang === 'en');
  if (filter === 'bilingual') return sets.filter((s) => isBilingualExamSet(s));
  return sets.filter((s) => s.keyboardLang === 'km' && !isBilingualExamSet(s));
}

export interface PreExamEvaluationInput {
  grossWpm: number;
  errorCount: number;
  elapsedSeconds: number;
  totalKeystrokes: number;
  clustersCompleted: number;
  totalClusters: number;
  tierId: ExamTierId;
}

export interface PreExamEvaluation {
  tier: ExamTierConfig;
  grossWpm: number;
  netWpm: number;
  accuracy: number;
  errorCount: number;
  elapsedSeconds: number;
  completionPct: number;
  passed: boolean;
  grade: ExamGrade;
  wpmDelta: number;
  accuracyDelta: number;
  verdictTitleKm: string;
  verdictTitleEn: string;
  adviceKm: string;
  adviceEn: string;
}

export const EXAM_TIERS: ExamTierConfig[] = [
  {
    id: 'standard',
    labelKm: 'កម្រិតស្តង់ដារ (ការីកុំព្យូទ័រទូទៅ)',
    labelEn: 'Standard Clerk',
    subtitleKm: 'ត្រូវការល្បឿនសុទ្ធ ≥ 25 WPM និងភាពត្រឹមត្រូវ ≥ 90%',
    subtitleEn: 'Requires ≥ 25 Net WPM and ≥ 90% accuracy',
    targetNetWpm: 25,
    targetAccuracy: 90,
  },
  {
    id: 'competitive',
    labelKm: 'កម្រិតប្រកួតប្រជែង (ក្រសួង / ស្ថាប័ន)',
    labelEn: 'Competitive Ministry',
    subtitleKm: 'ត្រូវការល្បឿនសុទ្ធ ≥ 35 WPM និងភាពត្រឹមត្រូវ ≥ 93%',
    subtitleEn: 'Requires ≥ 35 Net WPM and ≥ 93% accuracy',
    targetNetWpm: 35,
    targetAccuracy: 93,
  },
  {
    id: 'specialist',
    labelKm: 'កម្រិតខ្ពស់ (ការីកុំព្យូទ័រជំនាញ)',
    labelEn: 'Senior Specialist',
    subtitleKm: 'ត្រូវការល្បឿនសុទ្ធ ≥ 45 WPM និងភាពត្រឹមត្រូវ ≥ 95%',
    subtitleEn: 'Requires ≥ 45 Net WPM and ≥ 95% accuracy',
    targetNetWpm: 45,
    targetAccuracy: 95,
  },
];

export const EXAM_DURATIONS: { sec: ExamDurationSec; labelKm: string; labelEn: string }[] = [
  { sec: 180, labelKm: '៣ នាទី', labelEn: '3 min' },
  { sec: 300, labelKm: '៥ នាទី', labelEn: '5 min' },
  { sec: 600, labelKm: '១០ នាទី', labelEn: '10 min' },
];

export function getExamTierConfig(tierId: ExamTierId): ExamTierConfig {
  return EXAM_TIERS.find((t) => t.id === tierId) || EXAM_TIERS[0];
}

export function computeNetWpm(
  grossWpm: number,
  errorCount: number,
  elapsedSeconds: number
): number {
  const safeGross = Math.max(0, Math.round(grossWpm || 0));
  const mins = Math.max((elapsedSeconds || 1) / 60, 1 / 60);
  const errorPenalty = (Math.max(0, errorCount || 0) / mins) * 0.5;
  return Math.max(0, Math.round(safeGross - errorPenalty));
}

export function evaluatePreExamResult(input: PreExamEvaluationInput): PreExamEvaluation {
  const tier = getExamTierConfig(input.tierId);
  const grossWpm = Math.max(0, Math.round(input.grossWpm || 0));
  const errorCount = Math.max(0, Math.round(input.errorCount || 0));
  const elapsedSeconds = Math.max(1, Math.round(input.elapsedSeconds || 1));
  const totalKeystrokes = Math.max(0, Math.round(input.totalKeystrokes || 0));

  const accuracy =
    totalKeystrokes === 0
      ? 0
      : Math.round((Math.max(0, totalKeystrokes - errorCount) / totalKeystrokes) * 100);

  const netWpm = computeNetWpm(grossWpm, errorCount, elapsedSeconds);
  const completionPct =
    input.totalClusters > 0
      ? Math.min(100, Math.round((input.clustersCompleted / input.totalClusters) * 100))
      : 0;

  const passed =
    totalKeystrokes > 0 &&
    netWpm >= tier.targetNetWpm &&
    accuracy >= tier.targetAccuracy;

  let grade: ExamGrade = 'F';
  if (passed) {
    if (netWpm >= tier.targetNetWpm + 12 && accuracy >= Math.min(98, tier.targetAccuracy + 4)) {
      grade = 'A';
    } else if (netWpm >= tier.targetNetWpm + 5 && accuracy >= tier.targetAccuracy + 2) {
      grade = 'B';
    } else {
      grade = 'C';
    }
  }

  const wpmDelta = netWpm - tier.targetNetWpm;
  const accuracyDelta = accuracy - tier.targetAccuracy;

  const verdictTitleKm = passed
    ? grade === 'A'
      ? 'ជាប់តេសមុនប្រឡង · និទ្ទេស A (ល្អប្រសើរ)'
      : grade === 'B'
      ? 'ជាប់តេសមុនប្រឡង · និទ្ទេស B (ល្អ)'
      : 'ជាប់តេសមុនប្រឡង · និទ្ទេស C (គ្រប់ស្តង់ដារ)'
    : 'មិនទាន់គ្រប់លក្ខខណ្ឌប្រឡងការីកុំព្យូទ័រ';

  const verdictTitleEn = passed
    ? grade === 'A'
      ? 'Exam Passed · Grade A (Distinction)'
      : grade === 'B'
      ? 'Exam Passed · Grade B (Merit)'
      : 'Exam Passed · Grade C (Pass)'
    : 'Not Yet Passing Pre-Exam Standard';

  let adviceKm = '';
  let adviceEn = '';
  if (passed) {
    adviceKm =
      'លទ្ធផលរបស់អ្នកគ្រប់គ្រាន់តាមស្តង់ដារប្រឡងការីកុំព្យូទ័រហើយ។ សូមរក្សាលំនឹងម្រាមដៃ និងភាពត្រឹមត្រូវបន្តទៀត។';
    adviceEn =
      'You meet the Computer Operator pre-exam standard. Maintain steady accuracy and rhythm.';
  } else if (accuracy < tier.targetAccuracy && netWpm >= tier.targetNetWpm) {
    adviceKm = `ល្បឿនដល់គោលដៅហើយ ប៉ុន្តែភាពត្រឹមត្រូវនៅខ្វះ ${tier.targetAccuracy - accuracy}%។ សូមបន្ថយល្បឿនបន្តិចដើម្បីកាត់បន្ថយកំហុស។`;
    adviceEn = `Your speed meets the target, but accuracy is ${tier.targetAccuracy - accuracy}% short. Slow down slightly to cut typos.`;
  } else if (accuracy >= tier.targetAccuracy && netWpm < tier.targetNetWpm) {
    adviceKm = `ភាពត្រឹមត្រូវល្អហើយ (${accuracy}%) ប៉ុន្តែល្បឿនសុទ្ធនៅខ្វះ ${tier.targetNetWpm - netWpm} WPM ទៀត។ សូមហ្វឹកហាត់ជើងអក្សរ និងពាក្យរដ្ឋបាលបន្ថែម។`;
    adviceEn = `Your accuracy is solid (${accuracy}%), but Net WPM needs +${tier.targetNetWpm - netWpm} WPM to pass.`;
  } else {
    adviceKm = `ត្រូវបង្កើនល្បឿនសុទ្ធ +${Math.max(1, tier.targetNetWpm - netWpm)} WPM និងភាពត្រឹមត្រូវ +${Math.max(1, tier.targetAccuracy - accuracy)}% ដើម្បីឈានដល់កម្រិតប្រឡង។`;
    adviceEn = `Increase Net WPM by +${Math.max(1, tier.targetNetWpm - netWpm)} and accuracy by +${Math.max(1, tier.targetAccuracy - accuracy)}% to pass this tier.`;
  }

  return {
    tier,
    grossWpm,
    netWpm,
    accuracy,
    errorCount,
    elapsedSeconds,
    completionPct,
    passed,
    grade,
    wpmDelta,
    accuracyDelta,
    verdictTitleKm,
    verdictTitleEn,
    adviceKm,
    adviceEn,
  };
}

export function summarizePastExams(
  sessions: SessionResult[],
  tierId: ExamTierId
): {
  attempts: number;
  bestWpm: number;
  bestAccuracy: number;
  passedCount: number;
} {
  const tier = getExamTierConfig(tierId);
  const examSessions = sessions.filter((s) => s.lessonId.startsWith('exam-'));
  let bestWpm = 0;
  let bestAccuracy = 0;
  let passedCount = 0;

  for (const s of examSessions) {
    if (s.wpm > bestWpm) bestWpm = s.wpm;
    if (s.accuracy > bestAccuracy) bestAccuracy = s.accuracy;
    const net = computeNetWpm(s.wpm, s.errorCount, s.elapsedSeconds);
    if (net >= tier.targetNetWpm && s.accuracy >= tier.targetAccuracy) {
      passedCount++;
    }
  }

  return {
    attempts: examSessions.length,
    bestWpm,
    bestAccuracy,
    passedCount,
  };
}

export function formatExamClock(seconds: number, uiLang: UiLanguage): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return uiLang === 'km' ? `${m}:${s}` : `${m}:${s}`;
}

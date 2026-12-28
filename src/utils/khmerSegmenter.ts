import { GraphemeCluster, KeyboardLanguage, KeystrokeHint, KhmerCharRole, UiLanguage } from '../types/typing';
import { FINGER_LABELS, FINGER_LABELS_KM, formatKeycapGlyph, KHMER_KEYBOARD_ROWS } from '../data/khmerLayout';

const COENG = '\u17D2';

/**
 * Two-codepoint Khmer Unicode sequences mapped to single physical keys on the NiDA layout.
 */
const MULTI_KEY_SEQUENCES = ['ាំ', 'ោះ', 'េះ', 'ុំ', 'ុះ'] as const;

/**
 * Segment Khmer and English text into intact visual grapheme clusters so HarfBuzz/browser
 * shaping for stacked subscripts (e.g., ខ្ញុំ, ស្ត្រី) never breaks across spans.
 */
export function segmentKhmerClusters(text: string): GraphemeCluster[] {
  if (!text) return [];

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('km', { granularity: 'grapheme' });
    const result: GraphemeCluster[] = [];
    let idx = 0;
    for (const seg of segmenter.segment(text)) {
      result.push({
        index: idx++,
        text: seg.segment,
        startCharIndex: seg.index,
        endCharIndex: seg.index + seg.segment.length,
      });
    }
    return result;
  }

  // Fallback for environments lacking Intl.Segmenter: keep COENG+consonant+marks grouped
  const clusters: GraphemeCluster[] = [];
  let i = 0;
  let idx = 0;
  while (i < text.length) {
    const start = i;
    i++;
    while (i < text.length) {
      const code = text.charCodeAt(i);
      const prevCode = text.charCodeAt(i - 1);
      if (
        prevCode === 0x17d2 ||
        code === 0x17d2 ||
        (code >= 0x17b6 && code <= 0x17d3) ||
        code === 0x17dd
      ) {
        i++;
      } else {
        break;
      }
    }
    clusters.push({
      index: idx++,
      text: text.slice(start, i),
      startCharIndex: start,
      endCharIndex: i,
    });
  }
  return clusters;
}

export function classifyKhmerChar(
  char: string,
  prevChar?: string,
  uiLang: UiLanguage = 'en'
): { role: KhmerCharRole; label: string } {
  const km = uiLang === 'km';
  if (char === ' ' || char === '\u200B') {
    return { role: 'space', label: km ? 'ដកឃ្លា' : 'Space' };
  }
  if (char === COENG) {
    return { role: 'coeng', label: km ? 'ជើងអក្សរ (្)' : 'Coeng ្' };
  }
  if (char.length > 1) {
    return { role: 'vowel', label: km ? 'ស្រៈផ្សំ' : 'Combined Vowel' };
  }
  const code = char.charCodeAt(0);
  if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) {
    return {
      role: 'english',
      label:
        code >= 65 && code <= 90
          ? km
            ? 'អក្សរអង់គ្លេស (ធំ)'
            : 'English Uppercase'
          : km
          ? 'អក្សរអង់គ្លេស'
          : 'English Letter',
    };
  }
  if (code >= 48 && code <= 57) {
    return { role: 'numeral', label: km ? 'លេខអារ៉ាប់' : 'Digit' };
  }
  if (prevChar === COENG && code >= 0x1780 && code <= 0x17a2) {
    return { role: 'subscript', label: km ? 'ជើងព្យញ្ជនៈ' : 'Subscript' };
  }
  if (code >= 0x1780 && code <= 0x17a2) {
    return { role: 'consonant', label: km ? 'ព្យញ្ជនៈ' : 'Consonant' };
  }
  if (code >= 0x17a3 && code <= 0x17b3) {
    return { role: 'independent-vowel', label: km ? 'ស្រៈពេញតួ' : 'Indep. Vowel' };
  }
  if (code >= 0x17b6 && code <= 0x17c5) {
    return { role: 'vowel', label: km ? 'ស្រៈនិស្ស័យ' : 'Vowel' };
  }
  if ((code >= 0x17c6 && code <= 0x17d3) || code === 0x17dd) {
    return { role: 'diacritic', label: km ? 'វណ្ណយុត្តិ' : 'Diacritic' };
  }
  if (code >= 0x17e0 && code <= 0x17e9) {
    return { role: 'numeral', label: km ? 'លេខខ្មែរ' : 'Numeral' };
  }
  if (code >= 0x17d4 && code <= 0x17db) {
    return { role: 'punctuation', label: km ? 'ខណ្ឌ / សញ្ញា' : 'Punctuation' };
  }
  return { role: 'other', label: km ? 'និមិត្តសញ្ញា' : 'Symbol' };
}

function findEnglishKeyInRows(char: string) {
  for (const row of KHMER_KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.isModifier) continue;
      if (/^Key[A-Z]$/.test(key.code)) {
        if (key.qwerty.toLowerCase() === char) {
          return { key, modifier: 'none' as const };
        }
        if (key.qwerty.toUpperCase() === char) {
          return { key, modifier: 'shift' as const };
        }
      } else {
        if (key.qwerty === char) {
          return { key, modifier: 'none' as const };
        }
        if (key.enShift === char) {
          return { key, modifier: 'shift' as const };
        }
      }
    }
  }
  return null;
}

function findKhmerKeyInRows(char: string) {
  for (const row of KHMER_KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.isModifier) continue;
      if (key.normal === char) return { key, modifier: 'none' as const };
      if (key.shift === char) return { key, modifier: 'shift' as const };
      if (key.altGr === char) return { key, modifier: 'altGr' as const };
    }
  }
  return null;
}

export function findKeystrokeHint(
  char: string,
  prevChar?: string,
  preferredLang: KeyboardLanguage = 'km',
  uiLang: UiLanguage = 'en'
): KeystrokeHint {
  const { role, label } = classifyKhmerChar(char, prevChar, uiLang);
  const fingerMap = uiLang === 'km' ? FINGER_LABELS_KM : FINGER_LABELS;
  const codePointHex = Array.from(char)
    .map((c) => `U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
    .join('+');

  if (char === ' ' || char === '\u200B') {
    return {
      char: ' ',
      code: 'Space',
      qwerty: 'Space',
      modifier: 'none',
      finger: 'thumb',
      fingerLabel: fingerMap.thumb,
      role: 'space',
      roleLabel: uiLang === 'km' ? 'ដកឃ្លា' : 'Space',
      codePointHex: 'U+0020',
    };
  }

  const isLatinLetter = /^[A-Za-z]$/.test(char);
  const match =
    preferredLang === 'en' || isLatinLetter
      ? findEnglishKeyInRows(char) || findKhmerKeyInRows(char)
      : findKhmerKeyInRows(char) || findEnglishKeyInRows(char);

  if (match) {
    return {
      char,
      code: match.key.code,
      qwerty: match.key.qwerty,
      modifier: match.modifier,
      finger: match.key.finger,
      fingerLabel: fingerMap[match.key.finger],
      role,
      roleLabel: label,
      codePointHex,
    };
  }

  return {
    char,
    code: '',
    qwerty: char,
    modifier: 'none',
    finger: 'right-index',
    fingerLabel: uiLang === 'km' ? 'ម្រាមដៃណាមួយ' : 'Any Finger',
    role,
    roleLabel: label,
    codePointHex,
  };
}

/**
 * Resolves the next keystroke hint from the remaining target string,
 * matching official NiDA 2-codepoint keys (ាំ, ោះ, េះ, ុំ, ុះ) before single code points.
 */
export function findNextKeystrokeHint(
  remainingText: string,
  prevChar?: string,
  preferredLang: KeyboardLanguage = 'km',
  uiLang: UiLanguage = 'en'
): KeystrokeHint | null {
  if (!remainingText) return null;
  for (const seq of MULTI_KEY_SEQUENCES) {
    if (remainingText.startsWith(seq)) {
      return findKeystrokeHint(seq, prevChar, preferredLang, uiLang);
    }
  }
  return findKeystrokeHint(remainingText[0], prevChar, preferredLang, uiLang);
}

export interface ClusterKeystrokeStep {
  idx: number;
  localStart: number;
  localEnd: number;
  hint: KeystrokeHint;
}

/**
 * Breaks a visual Khmer grapheme cluster into sequential NiDA keystrokes,
 * keeping single-key NiDA combinations (ាំ, ោះ, េះ, ុំ, ុះ) as one step.
 */
export function buildClusterKeystrokeSteps(
  clusterText: string,
  preferredLang: KeyboardLanguage = 'km',
  uiLang: UiLanguage = 'en'
): ClusterKeystrokeStep[] {
  const steps: ClusterKeystrokeStep[] = [];
  let i = 0;
  let idx = 0;
  while (i < clusterText.length) {
    const rest = clusterText.slice(i);
    const prev = i > 0 ? clusterText[i - 1] : undefined;
    const matchedMulti = MULTI_KEY_SEQUENCES.find((seq) => rest.startsWith(seq));
    const token = matchedMulti || clusterText[i];
    steps.push({
      idx: idx++,
      localStart: i,
      localEnd: i + token.length,
      hint: findKeystrokeHint(token, prev, preferredLang, uiLang),
    });
    i += token.length;
  }
  return steps;
}

export interface ActiveClusterKeystrokeStep extends ClusterKeystrokeStep {
  status: 'done' | 'current' | 'upcoming';
}

/**
 * Computes active mini-step pills for the current cluster. When the student
 * types the first key of a 2-key sequential alternative (e.g. O inside ោះ),
 * splits that compound NiDA step into individual codepoint steps so the hint
 * pills stay synchronized with the actual cursor position.
 */
export function resolveActiveClusterSteps(
  clusterText: string,
  localCursor: number,
  preferredLang: KeyboardLanguage = 'km',
  uiLang: UiLanguage = 'en'
): ActiveClusterKeystrokeStep[] {
  const baseSteps = buildClusterKeystrokeSteps(clusterText, preferredLang, uiLang);
  const resolved: ActiveClusterKeystrokeStep[] = [];
  let idx = 0;

  for (const step of baseSteps) {
    if (localCursor > step.localStart && localCursor < step.localEnd) {
      for (let pos = step.localStart; pos < step.localEnd; pos++) {
        const ch = clusterText[pos];
        const prev = pos > 0 ? clusterText[pos - 1] : undefined;
        resolved.push({
          idx: idx++,
          localStart: pos,
          localEnd: pos + 1,
          hint: findKeystrokeHint(ch, prev, preferredLang, uiLang),
          status: pos < localCursor ? 'done' : pos === localCursor ? 'current' : 'upcoming',
        });
      }
    } else {
      resolved.push({
        ...step,
        idx: idx++,
        status:
          step.localEnd <= localCursor
            ? 'done'
            : localCursor === step.localStart
            ? 'current'
            : 'upcoming',
      });
    }
  }

  return resolved;
}

/**
 * Two-key sequential alternatives for the 5 NiDA single-key compound vowels,
 * for students who type the base vowel and sign separately (or use OS IMEs).
 */
export const MULTI_KEY_ALTERNATIVES: Record<
  string,
  { codes: [string, string]; shifts: [boolean, boolean]; label: string }
> = {
  'ាំ': { codes: ['KeyA', 'KeyM'], shifts: [false, true], label: 'A + Shift+M' },
  'ោះ': { codes: ['KeyO', 'KeyH'], shifts: [false, true], label: 'O + Shift+H' },
  'េះ': { codes: ['KeyE', 'KeyH'], shifts: [false, true], label: 'E + Shift+H' },
  'ុំ': { codes: ['KeyU', 'KeyM'], shifts: [false, true], label: 'U + Shift+M' },
  'ុះ': { codes: ['KeyU', 'KeyH'], shifts: [false, true], label: 'U + Shift+H' },
};

export function getAlternativeNiDAHint(token: string): string | null {
  return MULTI_KEY_ALTERNATIVES[token]?.label ?? null;
}

/**
 * Formats a Khmer combining mark safely with dotted circle (◌) when isolated in UI badges
 * so students can see exact vowel/diacritic placement.
 */
export function formatStandaloneGlyph(char: string): string {
  if (char === ' ' || char === '\u200B') return '␣';
  return formatKeycapGlyph(char);
}

/**
 * Formats glyphs for error/status messages where U+2423 (␣) can render as a tiny
 * underscore in Khmer fonts, substituting the readable label "Space".
 */
export function formatFeedbackGlyph(char: string): string {
  if (char === ' ' || char === '\u200B') return 'Space';
  return formatKeycapGlyph(char);
}


import { FingerId, KeyCapMapping } from '../types/typing';

export const FINGER_LABELS: Record<FingerId, string> = {
  'left-pinky': 'Left Pinky',
  'left-ring': 'Left Ring',
  'left-middle': 'Left Middle',
  'left-index': 'Left Index',
  thumb: 'Thumb',
  'right-index': 'Right Index',
  'right-middle': 'Right Middle',
  'right-ring': 'Right Ring',
  'right-pinky': 'Right Pinky',
};

export const FINGER_LABELS_KM: Record<FingerId, string> = {
  'left-pinky': 'កូនដៃឆ្វេង',
  'left-ring': 'នាងដៃឆ្វេង',
  'left-middle': 'ដៃកណ្តាលឆ្វេង',
  'left-index': 'ចង្អុលដៃឆ្វេង',
  thumb: 'មេដៃ',
  'right-index': 'ចង្អុលដៃស្តាំ',
  'right-middle': 'ដៃកណ្តាលស្តាំ',
  'right-ring': 'នាងដៃស្តាំ',
  'right-pinky': 'កូនដៃស្តាំ',
};

export const FINGER_ZONE_COLORS: Record<FingerId, string> = {
  'left-pinky': 'bg-rose-400',
  'left-ring': 'bg-amber-400',
  'left-middle': 'bg-emerald-500',
  'left-index': 'bg-sky-500',
  thumb: 'bg-slate-400',
  'right-index': 'bg-indigo-500',
  'right-middle': 'bg-emerald-500',
  'right-ring': 'bg-amber-400',
  'right-pinky': 'bg-rose-400',
};

/**
 * Standard Khmer Unicode NiDA Keyboard Layout (Windows KBDKHMR / macOS / XKB kh)
 * alongside standard US-QWERTY Shift pairs (`enShift`) for bilingual typing.
 * Normal (bottom-right), Shift (top-right), AltGr (top-left: ឯ ឫ ឦ ឱ ឰ ឩ ឳ × ៎ ៖ ៈ).
 */
export const KHMER_KEYBOARD_ROWS: KeyCapMapping[][] = [
  // Row 1: Numbers & Top Symbols
  [
    { code: 'Backquote', qwerty: '`', enShift: '~', normal: '«', shift: '»', altGr: '~', finger: 'left-pinky' },
    { code: 'Digit1', qwerty: '1', enShift: '!', normal: '១', shift: '!', altGr: '1', finger: 'left-pinky' },
    { code: 'Digit2', qwerty: '2', enShift: '@', normal: '២', shift: 'ៗ', altGr: '2', finger: 'left-ring' },
    { code: 'Digit3', qwerty: '3', enShift: '#', normal: '៣', shift: '"', altGr: '3', finger: 'left-middle' },
    { code: 'Digit4', qwerty: '4', enShift: '$', normal: '៤', shift: '៛', altGr: '4', finger: 'left-index' },
    { code: 'Digit5', qwerty: '5', enShift: '%', normal: '៥', shift: '%', altGr: '5', finger: 'left-index' },
    { code: 'Digit6', qwerty: '6', enShift: '^', normal: '៦', shift: '៍', altGr: '6', finger: 'right-index' },
    { code: 'Digit7', qwerty: '7', enShift: '&', normal: '៧', shift: '័', altGr: '7', finger: 'right-index' },
    { code: 'Digit8', qwerty: '8', enShift: '*', normal: '៨', shift: '៏', altGr: '8', finger: 'right-middle' },
    { code: 'Digit9', qwerty: '9', enShift: '(', normal: '៩', shift: '(', altGr: '9', finger: 'right-ring' },
    { code: 'Digit0', qwerty: '0', enShift: ')', normal: '០', shift: ')', altGr: '0', finger: 'right-pinky' },
    { code: 'Minus', qwerty: '-', enShift: '_', normal: 'ឥ', shift: '៌', altGr: '-', finger: 'right-pinky' },
    { code: 'Equal', qwerty: '=', enShift: '+', normal: 'ឲ', shift: '=', altGr: '៎', finger: 'right-pinky' },
    { code: 'Backspace', qwerty: '⌫', normal: '⌫', finger: 'right-pinky', width: '2', isModifier: true, modifierLabel: '⌫ Back' },
  ],
  // Row 2: Top Letter Row
  [
    { code: 'Tab', qwerty: 'Tab', normal: 'Tab', finger: 'left-pinky', width: '1.5', isModifier: true, modifierLabel: 'Tab' },
    { code: 'KeyQ', qwerty: 'Q', normal: 'ឆ', shift: 'ឈ', finger: 'left-pinky' },
    { code: 'KeyW', qwerty: 'W', normal: 'ឹ', shift: 'ឺ', finger: 'left-ring' },
    { code: 'KeyE', qwerty: 'E', normal: 'េ', shift: 'ែ', altGr: 'ឯ', finger: 'left-middle' },
    { code: 'KeyR', qwerty: 'R', normal: 'រ', shift: 'ឬ', altGr: 'ឫ', finger: 'left-index' },
    { code: 'KeyT', qwerty: 'T', normal: 'ត', shift: 'ទ', finger: 'left-index' },
    { code: 'KeyY', qwerty: 'Y', normal: 'យ', shift: 'ួ', finger: 'right-index' },
    { code: 'KeyU', qwerty: 'U', normal: 'ុ', shift: 'ូ', finger: 'right-index' },
    { code: 'KeyI', qwerty: 'I', normal: 'ិ', shift: 'ី', altGr: 'ឦ', finger: 'right-middle' },
    { code: 'KeyO', qwerty: 'O', normal: 'ោ', shift: 'ៅ', altGr: 'ឱ', finger: 'right-ring' },
    { code: 'KeyP', qwerty: 'P', normal: 'ផ', shift: 'ភ', altGr: 'ឰ', finger: 'right-pinky' },
    { code: 'BracketLeft', qwerty: '[', enShift: '{', normal: 'ៀ', shift: 'ឿ', altGr: 'ឩ', finger: 'right-pinky' },
    { code: 'BracketRight', qwerty: ']', enShift: '}', normal: 'ឪ', shift: 'ឧ', altGr: 'ឳ', finger: 'right-pinky' },
    { code: 'Backslash', qwerty: '\\', enShift: '|', normal: 'ឮ', shift: 'ឭ', altGr: '×', finger: 'right-pinky', width: '1.5' },
  ],
  // Row 3: Home Row
  [
    { code: 'CapsLock', qwerty: 'Caps', normal: 'Caps', finger: 'left-pinky', width: '1.75', isModifier: true, modifierLabel: 'Caps' },
    { code: 'KeyA', qwerty: 'A', normal: 'ា', shift: 'ាំ', finger: 'left-pinky' },
    { code: 'KeyS', qwerty: 'S', normal: 'ស', shift: 'ៃ', finger: 'left-ring' },
    { code: 'KeyD', qwerty: 'D', normal: 'ដ', shift: 'ឌ', finger: 'left-middle' },
    { code: 'KeyF', qwerty: 'F', normal: 'ថ', shift: 'ធ', finger: 'left-index' },
    { code: 'KeyG', qwerty: 'G', normal: 'ង', shift: 'អ', finger: 'left-index' },
    { code: 'KeyH', qwerty: 'H', normal: 'ហ', shift: 'ះ', finger: 'right-index' },
    { code: 'KeyJ', qwerty: 'J', normal: '្', shift: 'ញ', finger: 'right-index' },
    { code: 'KeyK', qwerty: 'K', normal: 'ក', shift: 'គ', finger: 'right-middle' },
    { code: 'KeyL', qwerty: 'L', normal: 'ល', shift: 'ឡ', finger: 'right-ring' },
    { code: 'Semicolon', qwerty: ';', enShift: ':', normal: 'ើ', shift: 'ោះ', altGr: '៖', finger: 'right-pinky' },
    { code: 'Quote', qwerty: "'", enShift: '"', normal: '់', shift: '៉', altGr: 'ៈ', finger: 'right-pinky' },
    { code: 'Enter', qwerty: 'Enter', normal: 'Enter', finger: 'right-pinky', width: '2.25', isModifier: true, modifierLabel: '↵ Enter' },
  ],
  // Row 4: Bottom Letter Row
  [
    { code: 'ShiftLeft', qwerty: 'Shift', normal: 'Shift', finger: 'left-pinky', width: '2.25', isModifier: true, modifierLabel: '⇧ Shift · ប្តូរ' },
    { code: 'KeyZ', qwerty: 'Z', normal: 'ឋ', shift: 'ឍ', finger: 'left-pinky' },
    { code: 'KeyX', qwerty: 'X', normal: 'ខ', shift: 'ឃ', finger: 'left-ring' },
    { code: 'KeyC', qwerty: 'C', normal: 'ច', shift: 'ជ', finger: 'left-middle' },
    { code: 'KeyV', qwerty: 'V', normal: 'វ', shift: 'េះ', finger: 'left-index' },
    { code: 'KeyB', qwerty: 'B', normal: 'ប', shift: 'ព', finger: 'left-index' },
    { code: 'KeyN', qwerty: 'N', normal: 'ន', shift: 'ណ', finger: 'right-index' },
    { code: 'KeyM', qwerty: 'M', normal: 'ម', shift: 'ំ', finger: 'right-index' },
    { code: 'Comma', qwerty: ',', enShift: '<', normal: 'ុំ', shift: 'ុះ', altGr: ',', finger: 'right-middle' },
    { code: 'Period', qwerty: '.', enShift: '>', normal: '។', shift: '៕', altGr: '.', finger: 'right-ring' },
    { code: 'Slash', qwerty: '/', enShift: '?', normal: '៊', shift: '?', altGr: '/', finger: 'right-pinky' },
    { code: 'ShiftRight', qwerty: 'Shift', normal: 'Shift', finger: 'right-pinky', width: '2.75', isModifier: true, modifierLabel: '⇧ Shift · ប្តូរ' },
  ],
  // Row 5: Space Bar (sum = 1.5 + 1.5 + 9 + 1.5 + 1.5 = 15.0, matching Rows 1-4)
  [
    { code: 'ControlLeft', qwerty: 'Ctrl', normal: 'Ctrl', finger: 'left-pinky', width: '1.5', isModifier: true, modifierLabel: 'Ctrl' },
    { code: 'AltLeft', qwerty: 'Alt', normal: 'Alt', finger: 'thumb', width: '1.5', isModifier: true, modifierLabel: 'Alt' },
    { code: 'Space', qwerty: 'Space', normal: ' ', shift: ' ', finger: 'thumb', width: 'space', modifierLabel: 'Space · ដកឃ្លា' },
    { code: 'AltRight', qwerty: 'AltGr', normal: 'AltGr', finger: 'thumb', width: '1.5', isModifier: true, modifierLabel: 'AltGr · ឆ្លាស់' },
    { code: 'ControlRight', qwerty: 'Ctrl', normal: 'Ctrl', finger: 'right-pinky', width: '1.5', isModifier: true, modifierLabel: 'Ctrl' },
  ],
];

export const KEY_BY_CODE: Record<string, KeyCapMapping> = {};
for (const row of KHMER_KEYBOARD_ROWS) {
  for (const key of row) {
    KEY_BY_CODE[key.code] = key;
  }
}

export function mapPhysicalKeyToKhmer(
  code: string,
  shiftKey: boolean,
  altGrKey: boolean
): string | null {
  if (code === 'Space') return ' ';
  const mapping = KEY_BY_CODE[code];
  if (!mapping || mapping.isModifier) {
    return null;
  }
  if (altGrKey) return mapping.altGr ?? null;
  if (shiftKey && mapping.shift) return mapping.shift;
  return mapping.normal;
}

const SHIFTED_PUNCTUATION_BY_CODE: Record<string, string> = {
  Backquote: '~',
  Digit1: '!',
  Digit2: '@',
  Digit3: '#',
  Digit4: '$',
  Digit5: '%',
  Digit6: '^',
  Digit7: '&',
  Digit8: '*',
  Digit9: '(',
  Digit0: ')',
  Minus: '_',
  Equal: '+',
  BracketLeft: '{',
  BracketRight: '}',
  Backslash: '|',
  Semicolon: ':',
  Quote: '"',
  Comma: '<',
  Period: '>',
  Slash: '?',
};

/**
 * Resolves effective Shift / AltGr state for Khmer NiDA input.
 * - None of the 11 Khmer AltGr keys require Shift, so Shift+Alt or a latched
 *   AltGraph state (e.g. after Windows Alt+Shift layout switch or typing ៖ with
 *   AltGr+;) must never hijack Shift+V (េះ), Shift+; (ោះ), Shift+A (ាំ), etc.
 * - On virtual/remote keyboards that drop shiftKey while emitting uppercase ASCII
 *   (with CapsLock off) or shifted punctuation (e.g. ":" on Semicolon, "<" on
 *   Comma, ">" on Period), still treat it as Shift.
 */
export function resolveKhmerModifiers(params: {
  code: string;
  key: string;
  shiftKey: boolean;
  altKey: boolean;
  shiftState?: boolean;
  altGraphState?: boolean;
  capsLockState?: boolean;
}): { effectiveShift: boolean; effectiveAltGr: boolean } {
  const mapping = KEY_BY_CODE[params.code];
  const inferredUnambiguousKhmerShift = Boolean(
    mapping &&
      !mapping.isModifier &&
      mapping.shift &&
      mapping.shift !== mapping.normal &&
      (isPureKhmerInput(params.key) || params.key === '»') &&
      params.key === mapping.shift
  );
  const inferredShiftFromKey =
    (SHIFTED_PUNCTUATION_BY_CODE[params.code] !== undefined &&
      params.key === SHIFTED_PUNCTUATION_BY_CODE[params.code]) ||
    (/^Key[A-Z]$/.test(params.code) &&
      !params.capsLockState &&
      /^[A-Z]$/.test(params.key)) ||
    inferredUnambiguousKhmerShift;
  const effectiveShift =
    params.shiftKey || Boolean(params.shiftState) || inferredShiftFromKey;
  const effectiveAltGr =
    (Boolean(params.altGraphState) || params.altKey) && !effectiveShift;
  return { effectiveShift, effectiveAltGr };
}

/**
 * Checks whether a key string is already pure Khmer Unicode (including ។ U+17D4, ៕ U+17D5,
 * diacritics, numerals, and zero-width space).
 */
export function isPureKhmerInput(key: string): boolean {
  return Boolean(key) && /^[\u1780-\u17FF\u200B]+$/.test(key);
}

/**
 * Resolves the effective Khmer character typed on `automap`:
 * - Always normalizes Space (`code === 'Space'`) to `' '`.
 * - Expands a truncated single-codepoint OS key event on a NiDA 2-codepoint
 *   ligature key (e.g. Shift+V emitting only "េ" while "េះ" is expected).
 * - Always honors OS-produced Khmer Unicode characters (even if Alt/Ctrl+Alt is sticky
 *   after switching layouts with Alt+Shift or typing ៖/ៈ with AltGr), as well as
 *   Khmer guillemets « » and multiplication sign ×.
 * - If a sticky non-AltGraph Alt key turns Period (.) into ASCII "." while the expected
 *   target is Khmer Khan (។), treat it as ។.
 */
export function resolveAutomapKhmerChar(params: {
  code: string;
  key: string;
  effectiveShift: boolean;
  altGrActive: boolean;
  altGraphState?: boolean;
  expectedChar?: string;
  remainingTarget?: string;
}): string | null {
  if (params.code === 'Space') {
    return ' ';
  }
  const mapped = mapPhysicalKeyToKhmer(params.code, params.effectiveShift, params.altGrActive);

  if (isPureKhmerInput(params.key)) {
    if (
      mapped &&
      mapped.length > params.key.length &&
      mapped.startsWith(params.key) &&
      params.remainingTarget?.startsWith(mapped)
    ) {
      return mapped;
    }
    if (
      !params.effectiveShift &&
      !params.altGraphState &&
      params.code === 'Period' &&
      params.expectedChar === '។' &&
      params.key === 'ឞ'
    ) {
      return '។';
    }
    return params.key;
  }

  if (params.key === '«' || params.key === '»' || params.key === '×') {
    return params.key;
  }

  if (
    (mapped === '.' &&
      params.code === 'Period' &&
      !params.effectiveShift &&
      params.expectedChar === '។') ||
    (params.key === '.' && !params.altGraphState && params.expectedChar === '។')
  ) {
    return '។';
  }
  return mapped;
}

const ASCII_CHAR_TO_PHYSICAL_KEY: Record<string, { code: string; shift: boolean }> = {
  ' ': { code: 'Space', shift: false },
  '`': { code: 'Backquote', shift: false },
  '~': { code: 'Backquote', shift: true },
  '1': { code: 'Digit1', shift: false },
  '!': { code: 'Digit1', shift: true },
  '2': { code: 'Digit2', shift: false },
  '@': { code: 'Digit2', shift: true },
  '3': { code: 'Digit3', shift: false },
  '#': { code: 'Digit3', shift: true },
  '4': { code: 'Digit4', shift: false },
  '$': { code: 'Digit4', shift: true },
  '5': { code: 'Digit5', shift: false },
  '%': { code: 'Digit5', shift: true },
  '6': { code: 'Digit6', shift: false },
  '^': { code: 'Digit6', shift: true },
  '7': { code: 'Digit7', shift: false },
  '&': { code: 'Digit7', shift: true },
  '8': { code: 'Digit8', shift: false },
  '*': { code: 'Digit8', shift: true },
  '9': { code: 'Digit9', shift: false },
  '(': { code: 'Digit9', shift: true },
  '0': { code: 'Digit0', shift: false },
  ')': { code: 'Digit0', shift: true },
  '-': { code: 'Minus', shift: false },
  _: { code: 'Minus', shift: true },
  '=': { code: 'Equal', shift: false },
  '+': { code: 'Equal', shift: true },
  '[': { code: 'BracketLeft', shift: false },
  '{': { code: 'BracketLeft', shift: true },
  ']': { code: 'BracketRight', shift: false },
  '}': { code: 'BracketRight', shift: true },
  '\\': { code: 'Backslash', shift: false },
  '|': { code: 'Backslash', shift: true },
  ';': { code: 'Semicolon', shift: false },
  ':': { code: 'Semicolon', shift: true },
  "'": { code: 'Quote', shift: false },
  '"': { code: 'Quote', shift: true },
  ',': { code: 'Comma', shift: false },
  '<': { code: 'Comma', shift: true },
  '.': { code: 'Period', shift: false },
  '>': { code: 'Period', shift: true },
  '/': { code: 'Slash', shift: false },
  '?': { code: 'Slash', shift: true },
};

const KHMER_MAPPED_ASCII_CHARS = new Set<string>();
const ENGLISH_QWERTY_ASCII_CHARS = new Set<string>();

for (const row of KHMER_KEYBOARD_ROWS) {
  for (const key of row) {
    if (key.isModifier || key.code === 'Space') continue;
    for (const candidate of [key.normal, key.shift, key.altGr]) {
      if (candidate && /^[\x21-\x7E]$/.test(candidate)) {
        KHMER_MAPPED_ASCII_CHARS.add(candidate);
      }
    }
    if (/^Key[A-Z]$/.test(key.code)) {
      ENGLISH_QWERTY_ASCII_CHARS.add(key.qwerty.toLowerCase());
      ENGLISH_QWERTY_ASCII_CHARS.add(key.qwerty.toUpperCase());
    } else {
      if (/^[\x21-\x7E]$/.test(key.qwerty)) {
        ENGLISH_QWERTY_ASCII_CHARS.add(key.qwerty);
      }
      if (key.enShift && /^[\x21-\x7E]$/.test(key.enShift)) {
        ENGLISH_QWERTY_ASCII_CHARS.add(key.enShift);
      }
    }
  }
}

/**
 * Returns true when `char` is a printable US-QWERTY ASCII symbol/letter that does NOT
 * exist anywhere on the Khmer NiDA layout (e.g. `@ # $ ^ & * _ + { } | ; : ' < > [ ] \ \` A-Z a-z`),
 * so typing lessons/exams can route directly to the English keycap without getting stuck in Khmer mode.
 */
export function isEnglishOnlyAsciiChar(char: string): boolean {
  if (!char || char.length !== 1) return false;
  return ENGLISH_QWERTY_ASCII_CHARS.has(char) && !KHMER_MAPPED_ASCII_CHARS.has(char);
}

/**
 * Maps a single ASCII character back to its US-QWERTY physical key code & shift state.
 */
export function getPhysicalKeyFromAsciiChar(
  char: string
): { code: string; shift: boolean } | null {
  if (ASCII_CHAR_TO_PHYSICAL_KEY[char]) {
    return ASCII_CHAR_TO_PHYSICAL_KEY[char];
  }
  if (/^[A-Za-z]$/.test(char)) {
    return { code: `Key${char.toUpperCase()}`, shift: char >= 'A' && char <= 'Z' };
  }
  return null;
}

/**
 * Resolves text delivered via compositionend or input onChange when Auto-Map is
 * active (e.g. mobile/touch keyboards with empty e.code, or composing IMEs that
 * commit ASCII "." instead of Khmer "។").
 */
export function resolveAutomapImeFallback(
  val: string,
  expectedChar?: string,
  remainingTarget?: string
): string | null {
  if (!val) return null;
  if (isPureKhmerInput(val) || val === '«' || val === '»' || val === '×') {
    if (
      val.length === 1 &&
      remainingTarget &&
      !remainingTarget.startsWith(val) &&
      expectedChar === val[0]
    ) {
      return val;
    }
    return val;
  }
  if (val.length !== 1) return null;
  if (val === '\u200B') return ' ';
  const lookup = getPhysicalKeyFromAsciiChar(val);
  if (!lookup) return null;
  return resolveAutomapKhmerChar({
    code: lookup.code,
    key: val,
    effectiveShift: lookup.shift,
    altGrActive: false,
    expectedChar,
    remainingTarget,
  });
}

export function mapPhysicalKeyToEnglish(
  code: string,
  shiftKey: boolean
): string | null {
  if (code === 'Space') return ' ';
  const mapping = KEY_BY_CODE[code];
  if (!mapping || mapping.isModifier) {
    return null;
  }
  if (/^Key[A-Z]$/.test(code)) {
    return shiftKey ? mapping.qwerty.toUpperCase() : mapping.qwerty.toLowerCase();
  }
  if (shiftKey && mapping.enShift) {
    return mapping.enShift;
  }
  return mapping.qwerty;
}

const NON_TYPING_KEYS = new Set([
  'Shift',
  'Alt',
  'AltGraph',
  'Control',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Tab',
  'Enter',
  'Escape',
  'Backspace',
  'Delete',
  'Insert',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ContextMenu',
  'Dead',
  'Unidentified',
  'Process',
]);

export interface TypingGameKeyDownParams {
  code: string;
  key: string;
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftState?: boolean;
  altGraphState?: boolean;
  capsLockState?: boolean;
  inputMode: 'automap' | 'os';
  language?: 'km' | 'en';
  expectedChar?: string;
  candidateTargets?: string[];
}

/**
 * Unified keydown resolver for Arcade games & mini-drills.
 * Handles Khmer NiDA Auto-Map, latched AltGr, CapsLock guard, truncated OS
 * 2-codepoint ligatures (`ាំ`, `ោះ`, `េះ`, `ុំ`, `ុះ`), `«`/`»`/`×`, `Space`,
 * and English/ASCII fallback.
 */
export function resolveTypingGameKeyDown(
  params: TypingGameKeyDownParams
): string | null {
  if (
    params.metaKey ||
    (params.ctrlKey && !params.altKey && !params.altGraphState)
  ) {
    return null;
  }
  if (NON_TYPING_KEYS.has(params.key) || /^F\d{1,2}$/.test(params.key)) {
    return null;
  }
  if (params.code === 'Space' || params.key === ' ') {
    return ' ';
  }

  const { effectiveShift, effectiveAltGr } = resolveKhmerModifiers({
    code: params.code,
    key: params.key,
    shiftKey: params.shiftKey,
    altKey: params.altKey,
    shiftState: params.shiftState,
    altGraphState: params.altGraphState,
    capsLockState: params.capsLockState,
  });

  const useEnglish =
    params.language === 'en' ||
    Boolean(params.expectedChar && isEnglishOnlyAsciiChar(params.expectedChar));

  if (useEnglish) {
    return (
      mapPhysicalKeyToEnglish(params.code, effectiveShift) ||
      (params.key.length === 1 ? params.key : null)
    );
  }

  const mappedKhmer = mapPhysicalKeyToKhmer(
    params.code,
    effectiveShift,
    effectiveAltGr
  );
  const matchingTarget =
    (mappedKhmer
      ? params.candidateTargets?.find((t) => t.startsWith(mappedKhmer))
      : undefined) ?? params.candidateTargets?.[0];

  if (params.inputMode === 'automap') {
    return resolveAutomapKhmerChar({
      code: params.code,
      key: params.key,
      effectiveShift,
      altGrActive: effectiveAltGr,
      altGraphState: params.altGraphState,
      expectedChar: params.expectedChar,
      remainingTarget: matchingTarget,
    });
  }

  if (
    isPureKhmerInput(params.key) ||
    params.key === '«' ||
    params.key === '»' ||
    params.key === '×'
  ) {
    if (
      mappedKhmer &&
      mappedKhmer.length > params.key.length &&
      mappedKhmer.startsWith(params.key) &&
      matchingTarget?.startsWith(mappedKhmer)
    ) {
      return mappedKhmer;
    }
    return params.key;
  }

  return params.key.length === 1 ? params.key : null;
}

/**
 * Unified IME / compositionend / mobile onChange resolver for Arcade games.
 */
export function resolveTypingGameImeInput(params: {
  value: string;
  inputMode: 'automap' | 'os';
  language?: 'km' | 'en';
  expectedChar?: string;
  candidateTargets?: string[];
}): string | null {
  const { value, inputMode, language, expectedChar, candidateTargets } = params;
  if (!value) return null;

  const useEnglish =
    language === 'en' ||
    Boolean(expectedChar && isEnglishOnlyAsciiChar(expectedChar));

  if (useEnglish) {
    return value;
  }

  if (inputMode === 'automap') {
    let matchingTarget = candidateTargets?.[0];
    if (value.length === 1) {
      const lookup = getPhysicalKeyFromAsciiChar(value);
      const possibleMapped = lookup
        ? mapPhysicalKeyToKhmer(lookup.code, lookup.shift, false)
        : null;
      if (possibleMapped) {
        const hit = candidateTargets?.find((t) => t.startsWith(possibleMapped));
        if (hit) matchingTarget = hit;
      } else if (isPureKhmerInput(value)) {
        const hit = candidateTargets?.find((t) => t.startsWith(value));
        if (hit) matchingTarget = hit;
      }
    }
    return resolveAutomapImeFallback(value, expectedChar, matchingTarget);
  }

  return value;
}

/**
 * Checks whether a key's AltGr character is a special Khmer NiDA AltGr glyph
 * (shown in red in the top-left corner: ឯ ឫ ឦ ឱ ឰ ឩ ឳ × ◌៎ ៖ ◌ៈ).
 */
export function isKhmerUnicodeChar(str?: string): boolean {
  if (!str) return false;
  return /[\u1780-\u17FF\u00D7]/.test(str);
}

/**
 * Formats isolated Khmer dependent vowels, Coeng, and diacritics with a
 * dotted circle base (◌ U+25CC) so they sit cleanly on keycaps and badges,
 * matching official NiDA keyboard charts.
 */
export function formatKeycapGlyph(glyph: string): string {
  if (!glyph) return '';
  if (glyph === ' ') return 'Space';
  const firstCode = glyph.charCodeAt(0);
  const isDependentOrSign =
    (firstCode >= 0x17b6 && firstCode <= 0x17d3) || firstCode === 0x17dd;
  return isDependentOrSign ? `\u25CC${glyph}` : glyph;
}

const PUNCTUATION_KEY_NAMES: Record<string, string> = {
  Backquote: 'Backquote',
  Minus: 'Minus',
  Equal: 'Equal',
  BracketLeft: 'Left Bracket',
  BracketRight: 'Right Bracket',
  Backslash: 'Backslash',
  Semicolon: 'Semicolon',
  Quote: 'Apostrophe',
  Comma: 'Comma',
  Period: 'Period',
  Slash: 'Slash',
};

export function getKeyHintSublabel(code: string): string | null {
  return PUNCTUATION_KEY_NAMES[code] ?? null;
}

export function formatKeyHintLabel(
  code: string,
  qwerty: string,
  modifier: 'none' | 'shift' | 'altGr' = 'none'
): string {
  const prefix =
    modifier === 'shift' ? 'Shift + ' : modifier === 'altGr' ? 'AltGr + ' : '';
  const sublabel = getKeyHintSublabel(code);
  return sublabel ? `${prefix}${qwerty} (${sublabel})` : `${prefix}${qwerty}`;
}


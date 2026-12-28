import React from 'react';
import { Settings } from 'lucide-react';
import {
  formatKeycapGlyph,
  isKhmerUnicodeChar,
  KHMER_KEYBOARD_ROWS,
} from '../data/khmerLayout';
import {
  FingerId,
  KeyboardLanguage,
  KeyboardSize,
  KeyCapMapping,
  KeystrokeHint,
  UiLanguage,
} from '../types/typing';
import { HeatmapLevel, KeyHeatmapCell } from '../utils/heatmap';
import { SideHandPanel } from './HandOverlay';

interface VirtualKeyboardProps {
  targetHint: KeystrokeHint | null;
  pressedCode: string | null;
  pressedOutcome: 'hit' | 'error' | null;
  activeLayer?: 'normal' | 'shift' | 'altGr';
  keyboardLang?: KeyboardLanguage;
  uiLang?: UiLanguage;
  size?: KeyboardSize;
  onSizeChange?: (size: KeyboardSize) => void;
  selectedKeyCode?: string | null;
  onKeyInspect?: (key: KeyCapMapping) => void;
  showHands?: boolean;
  showFingerZones?: boolean;
  heatmapData?: Record<string, KeyHeatmapCell> | null;
  tutorialFocusCodes?: string[];
  activeFingerOverride?: FingerId | null;
  secondaryFingerOverride?: FingerId | null;
  onToggleSettings?: () => void;
  settingsOpen?: boolean;
  settingsPopover?: React.ReactNode;
}

const HEATMAP_KEY_STYLES: Record<HeatmapLevel, { surface: string; badge: string }> = {
  0: {
    surface: 'bg-slate-50/90 border-slate-200/90 text-slate-500',
    badge: '',
  },
  1: {
    surface: 'bg-emerald-100/90 border-emerald-300 text-emerald-950 shadow-[0_1px_0_0_rgba(16,185,129,0.25)]',
    badge: 'bg-emerald-600 text-white',
  },
  2: {
    surface: 'bg-amber-100/95 border-amber-300 text-amber-950 shadow-[0_1px_0_0_rgba(245,158,11,0.3)]',
    badge: 'bg-amber-600 text-white',
  },
  3: {
    surface: 'bg-orange-200/95 border-orange-400 text-orange-950 shadow-[0_1px_0_0_rgba(249,115,22,0.35)]',
    badge: 'bg-orange-600 text-white',
  },
  4: {
    surface: 'bg-rose-500 border-rose-600 text-white shadow-[0_1px_0_0_rgba(225,29,72,0.45)]',
    badge: 'bg-white text-rose-700',
  },
};

const KEYBOARD_SIZE_PRESETS: Record<
  KeyboardSize,
  {
    maxWidth: string;
    maxWidthWithHands: string;
    chassisPad: string;
    gap: string;
    keyHeight: string;
    keyPad: string;
    modifierText: string;
    spaceText: string;
    topGlyph: string;
    compoundTopGlyph: string;
    bottomLeftEn: string;
    bottomLeftKm: string;
    primaryGlyph: string;
    compoundTargetGlyph: string;
  }
> = {
  sm: {
    maxWidth: 'max-w-[720px]',
    maxWidthWithHands: 'max-w-[960px]',
    chassisPad: 'p-1.5 sm:p-2',
    gap: 'gap-1',
    keyHeight: 'h-9 sm:h-10',
    keyPad: 'px-1 py-0.5',
    modifierText: 'text-[9px] sm:text-[9.5px]',
    spaceText: 'text-[10px]',
    topGlyph: 'text-[9px] sm:text-[9.5px]',
    compoundTopGlyph: 'text-[7.5px] sm:text-[8.5px]',
    bottomLeftEn: 'text-[8px]',
    bottomLeftKm: 'text-[7.5px] sm:text-[8px]',
    primaryGlyph: 'text-[12px] sm:text-[13px]',
    compoundTargetGlyph: 'text-[10px] sm:text-[11px]',
  },
  md: {
    maxWidth: 'max-w-[920px]',
    maxWidthWithHands: 'max-w-[1180px]',
    chassisPad: 'p-2 sm:p-2.5',
    gap: 'gap-1 sm:gap-1.5',
    keyHeight: 'h-12 sm:h-13',
    keyPad: 'px-1.5 py-1',
    modifierText: 'text-[10px] sm:text-[11px]',
    spaceText: 'text-[11px]',
    topGlyph: 'text-[10.5px] sm:text-[11.5px]',
    compoundTopGlyph: 'text-[9px] sm:text-[9.5px]',
    bottomLeftEn: 'text-[9.5px]',
    bottomLeftKm: 'text-[9px] sm:text-[9.5px]',
    primaryGlyph: 'text-[14.5px] sm:text-[16px]',
    compoundTargetGlyph: 'text-[12.5px] sm:text-[13.5px]',
  },
  lg: {
    maxWidth: 'max-w-[1140px]',
    maxWidthWithHands: 'max-w-[1400px]',
    chassisPad: 'p-2.5 sm:p-3.5',
    gap: 'gap-1.5 sm:gap-2',
    keyHeight: 'h-14 sm:h-16',
    keyPad: 'px-2 py-1.5',
    modifierText: 'text-[11px] sm:text-[12px]',
    spaceText: 'text-[12px]',
    topGlyph: 'text-[12px] sm:text-[13.5px]',
    compoundTopGlyph: 'text-[10.5px] sm:text-[11.5px]',
    bottomLeftEn: 'text-[10.5px]',
    bottomLeftKm: 'text-[10px] sm:text-[11px]',
    primaryGlyph: 'text-[18px] sm:text-[20px]',
    compoundTargetGlyph: 'text-[15px] sm:text-[16.5px]',
  },
};

const FINGER_KEYCAP_TINTS: Record<FingerId, { surface: string; bar: string }> = {
  'left-pinky': {
    surface: 'bg-rose-50/90 border-rose-300/80 text-slate-900',
    bar: 'bg-rose-500',
  },
  'left-ring': {
    surface: 'bg-amber-50/90 border-amber-300/80 text-slate-900',
    bar: 'bg-amber-500',
  },
  'left-middle': {
    surface: 'bg-emerald-50/90 border-emerald-300/80 text-slate-900',
    bar: 'bg-emerald-500',
  },
  'left-index': {
    surface: 'bg-sky-50/90 border-sky-300/80 text-slate-900',
    bar: 'bg-sky-500',
  },
  thumb: {
    surface: 'bg-slate-100 border-slate-300 text-slate-800',
    bar: 'bg-slate-500',
  },
  'right-index': {
    surface: 'bg-indigo-50/90 border-indigo-300/80 text-slate-900',
    bar: 'bg-indigo-500',
  },
  'right-middle': {
    surface: 'bg-emerald-50/90 border-emerald-300/80 text-slate-900',
    bar: 'bg-emerald-500',
  },
  'right-ring': {
    surface: 'bg-amber-50/90 border-amber-300/80 text-slate-900',
    bar: 'bg-amber-500',
  },
  'right-pinky': {
    surface: 'bg-rose-50/90 border-rose-300/80 text-slate-900',
    bar: 'bg-rose-500',
  },
};

const WIDTH_CLASS_MAP: Record<NonNullable<KeyCapMapping['width']>, string> = {
  '1': 'flex-1',
  '1.25': 'flex-[1.25]',
  '1.5': 'flex-[1.5]',
  '1.75': 'flex-[1.75]',
  '2': 'flex-[2]',
  '2.25': 'flex-[2.25]',
  '2.75': 'flex-[2.75]',
  space: 'flex-[9]',
};

function getRecommendedShiftCode(targetCode: string): 'ShiftLeft' | 'ShiftRight' {
  const leftSideCodes = new Set([
    'Backquote',
    'Digit1',
    'Digit2',
    'Digit3',
    'Digit4',
    'Digit5',
    'KeyQ',
    'KeyW',
    'KeyE',
    'KeyR',
    'KeyT',
    'KeyA',
    'KeyS',
    'KeyD',
    'KeyF',
    'KeyG',
    'KeyZ',
    'KeyX',
    'KeyC',
    'KeyV',
    'KeyB',
  ]);
  return leftSideCodes.has(targetCode) ? 'ShiftRight' : 'ShiftLeft';
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  targetHint,
  pressedCode,
  pressedOutcome,
  activeLayer = 'normal',
  keyboardLang = 'km',
  uiLang = 'km',
  size = 'md',
  onSizeChange,
  selectedKeyCode,
  onKeyInspect,
  showHands = false,
  showFingerZones = false,
  heatmapData = null,
  tutorialFocusCodes = [],
  activeFingerOverride = null,
  secondaryFingerOverride = null,
  onToggleSettings,
  settingsOpen = false,
  settingsPopover,
}) => {
  const sizeStyles = KEYBOARD_SIZE_PRESETS[size];
  const focusSet = new Set(tutorialFocusCodes);
  const recommendedShift =
    targetHint && targetHint.modifier === 'shift'
      ? getRecommendedShiftCode(targetHint.code)
      : null;
  const needsAltGr = keyboardLang === 'km' && targetHint?.modifier === 'altGr';

  const secondaryFinger: FingerId | null = recommendedShift
    ? recommendedShift === 'ShiftLeft'
      ? 'left-pinky'
      : 'right-pinky'
    : needsAltGr
    ? 'thumb'
    : secondaryFingerOverride;

  const sizeOptions: { id: KeyboardSize; labelKm: string; labelEn: string }[] = [
    { id: 'sm', labelKm: 'តូចល្មម', labelEn: 'Compact' },
    { id: 'md', labelKm: 'កណ្តាល', labelEn: 'Medium' },
    { id: 'lg', labelKm: 'ធំ', labelEn: 'Large' },
  ];

  const activeFinger = targetHint ? targetHint.finger : activeFingerOverride;

  return (
    <div
      className={`relative mx-auto w-full ${
        showHands ? sizeStyles.maxWidthWithHands : sizeStyles.maxWidth
      } select-none transition-[max-width] duration-200`}
    >
      {/* Top toolbar: Size Selector (តូចល្មម / កណ្តាល / ធំ) + Settings Gear Icon */}
      {(onSizeChange || onToggleSettings) && (
        <div className="relative mb-1.5 flex items-center justify-end gap-2">
          {onSizeChange && (
            <div
              onClick={(e) => e.stopPropagation()}
              role="group"
              aria-label={uiLang === 'km' ? 'ទំហំក្តាចុច' : 'Keyboard size'}
              className="font-khmer-ui inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-900"
            >
              {sizeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSizeChange(opt.id)}
                  aria-pressed={size === opt.id}
                  className={`rounded-md px-2 py-0.5 font-medium transition-colors whitespace-nowrap ${
                    size === opt.id
                      ? 'bg-white text-blue-700 shadow-xs font-semibold dark:bg-slate-800 dark:text-sky-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {uiLang === 'km' ? opt.labelKm : opt.labelEn}
                </button>
              ))}
            </div>
          )}

          {onToggleSettings && (
            <>
              <button
                type="button"
                onClick={onToggleSettings}
                aria-label={uiLang === 'km' ? 'ការកំណត់ការអនុវត្ត' : 'Practice settings'}
                aria-expanded={settingsOpen}
                className={`rounded-lg p-1.5 transition-colors ${
                  settingsOpen
                    ? 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Settings className="h-4 w-4" />
              </button>
              {settingsOpen && settingsPopover}
            </>
          )}
        </div>
      )}

      <div
        className={
          showHands
            ? 'flex flex-col items-center gap-3 md:flex-row md:items-center md:justify-center md:gap-3 lg:gap-4'
            : ''
        }
      >
        {/* Left Hand flanking the left side of the keyboard on desktop/tablet */}
        {showHands && (
          <div className="hidden md:flex shrink-0 items-center justify-center">
            <SideHandPanel
              side="left"
              activeFinger={activeFinger}
              secondaryFinger={secondaryFinger}
              isAltGrTarget={needsAltGr}
              uiLang={uiLang}
              size={size}
            />
          </div>
        )}

        {/* Aluminum-style Keyboard Chassis */}
        <div
          className={`relative w-full ${sizeStyles.maxWidth} min-w-0 flex-1 rounded-2xl border border-slate-300/90 bg-slate-200/85 ${sizeStyles.chassisPad} shadow-sm dark:border-slate-700/80 dark:bg-slate-900/95 dark:shadow-lg dark:shadow-black/30`}
        >
          <div className={`flex flex-col ${sizeStyles.gap}`}>
          {KHMER_KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className={`flex items-stretch ${sizeStyles.gap}`}>
              {row.map((key) => {
                const widthClass = WIDTH_CLASS_MAP[key.width || '1'];
                const isTargetKey = targetHint?.code === key.code;
                const isTargetShift = recommendedShift && key.code === recommendedShift;
                const isTargetAlt = needsAltGr && key.code === 'AltRight';
                const isTargetModifier = Boolean(isTargetShift || isTargetAlt);
                const isPressed = pressedCode === key.code;
                const isSelected = selectedKeyCode === key.code;
                const isTutorialFocus = focusSet.has(key.code);
                const zoneTint = FINGER_KEYCAP_TINTS[key.finger];
                const isHomeAnchor = key.code === 'KeyF' || key.code === 'KeyJ';
                const heatCell = heatmapData ? heatmapData[key.code] : undefined;
                const isHeatmapActive = Boolean(heatmapData);
                const heatStyle = isHeatmapActive
                  ? HEATMAP_KEY_STYLES[heatCell ? heatCell.level : 0]
                  : null;

                let keyStyle =
                  'bg-white text-slate-800 border-slate-300/80 shadow-[0_1px_0_0_rgba(148,163,184,0.4)] hover:border-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:shadow-[0_1px_0_0_rgba(0,0,0,0.55)] dark:hover:border-slate-500';

                if (isHeatmapActive && heatStyle) {
                  keyStyle = key.isModifier && !heatCell
                    ? 'bg-slate-100/80 text-slate-400 border-slate-200 dark:bg-slate-800/50 dark:text-slate-500 dark:border-slate-800'
                    : heatStyle.surface;
                } else if (key.isModifier) {
                  keyStyle = showFingerZones
                    ? `${zoneTint.surface} shadow-[0_1px_0_0_rgba(148,163,184,0.35)]`
                    : 'bg-slate-50/90 text-slate-600 border-slate-300/80 shadow-[0_1px_0_0_rgba(148,163,184,0.35)] dark:bg-slate-800/75 dark:text-slate-300 dark:border-slate-700/90 dark:shadow-[0_1px_0_0_rgba(0,0,0,0.45)]';
                } else if (showFingerZones) {
                  keyStyle = `${zoneTint.surface} shadow-[0_1px_0_0_rgba(148,163,184,0.35)] hover:brightness-95`;
                }

                if (isTutorialFocus && !isTargetKey && !isTargetModifier && !isHeatmapActive) {
                  keyStyle = `${zoneTint.surface} ring-2 ring-blue-500/80 border-blue-500 shadow-xs`;
                }

                if (isTargetKey || isTargetModifier) {
                  keyStyle = isTargetAlt
                    ? 'bg-rose-500 text-white border-rose-600 shadow-[0_1px_0_0_rgba(225,29,72,0.55)] ring-2 ring-rose-200 dark:ring-rose-500/40'
                    : 'bg-blue-500 text-white border-blue-600 shadow-[0_1px_0_0_rgba(37,99,235,0.65)] ring-2 ring-blue-200 dark:bg-blue-600 dark:border-sky-400 dark:ring-sky-500/35';
                }

                if (isSelected && !isTargetKey && !isTutorialFocus) {
                  keyStyle = isHeatmapActive && heatStyle
                    ? `${heatStyle.surface} ring-2 ring-blue-600 border-blue-600`
                    : 'bg-blue-50 text-blue-900 border-blue-500 ring-2 ring-blue-200 dark:bg-blue-950 dark:text-sky-200 dark:border-sky-500 dark:ring-sky-500/30';
                }

                if (isPressed && pressedOutcome === 'hit') {
                  keyStyle =
                    'bg-emerald-500 text-white border-emerald-600 translate-y-[1px] shadow-none';
                } else if (isPressed && pressedOutcome === 'error') {
                  keyStyle =
                    'bg-red-500 text-white border-red-600 translate-y-[1px] shadow-none';
                }

                const isHighlighted =
                  isTargetKey ||
                  isTargetModifier ||
                  (isPressed && pressedOutcome !== null) ||
                  Boolean(isHeatmapActive && heatCell && heatCell.level === 4);

                const isShiftTarget = isTargetKey && targetHint?.modifier === 'shift';
                const isAltTarget = isTargetKey && targetHint?.modifier === 'altGr';
                // When inspecting the Shift/AltGr layer directly, the target glyph sits in the
                // bottom-right primary slot rather than its corner hint slot.
                const isShiftTargetInTopRight = isShiftTarget && activeLayer !== 'shift';
                const isAltTargetInTopLeft = isAltTarget && activeLayer !== 'altGr';
                const isTargetInPrimarySlot =
                  (isShiftTarget && activeLayer === 'shift') ||
                  (isAltTarget && activeLayer === 'altGr');

                let topLeftGlyph = '';
                let topRightGlyph = '';
                let bottomLeftGlyph = '';
                let bottomRightGlyph = '—';
                let hasPrimary = true;

                if (keyboardLang === 'en') {
                  // Standard English US-QWERTY primary layout
                  const isLetterKey = /^Key[A-Z]$/.test(key.code);
                  const enNormal = isLetterKey
                    ? activeLayer === 'shift'
                      ? key.qwerty.toUpperCase()
                      : key.qwerty.toLowerCase()
                    : key.qwerty;
                  const enShifted = isLetterKey ? key.qwerty.toUpperCase() : key.enShift || '';

                  topRightGlyph =
                    activeLayer === 'shift'
                      ? isLetterKey
                        ? key.qwerty.toLowerCase()
                        : key.qwerty
                      : !isLetterKey || isShiftTargetInTopRight
                      ? enShifted
                      : '';
                  bottomRightGlyph =
                    activeLayer === 'shift' && !isLetterKey
                      ? enShifted || key.qwerty
                      : enNormal;
                  bottomLeftGlyph = isKhmerUnicodeChar(key.normal)
                    ? formatKeycapGlyph(key.normal)
                    : '';
                  hasPrimary = Boolean(bottomRightGlyph);
                } else {
                  // Standard NiDA 4-corner layout:
                  // - Bottom-right: Normal (ធម្មតា) — or active layer when inspecting Shift/AltGr
                  // - Top-right: Shift (ប្តូរ, blue)
                  // - Top-left: Khmer AltGr (ឆ្លាស់, red: ឯ ឫ ឦ ឱ ឰ ឩ ឳ × ◌៎ ៖ ◌ៈ)
                  // - Bottom-left: QWERTY label (grey)
                  const rawPrimary =
                    activeLayer === 'shift'
                      ? key.shift || ''
                      : activeLayer === 'altGr'
                      ? key.altGr || ''
                      : key.normal;

                  const showKhmerAlt = isKhmerUnicodeChar(key.altGr);
                  topLeftGlyph =
                    activeLayer === 'altGr'
                      ? formatKeycapGlyph(key.normal)
                      : (showKhmerAlt || isAltTarget) && key.altGr
                      ? formatKeycapGlyph(key.altGr)
                      : '';

                  topRightGlyph =
                    activeLayer === 'shift'
                      ? formatKeycapGlyph(key.normal)
                      : key.shift
                      ? formatKeycapGlyph(key.shift)
                      : '';

                  bottomLeftGlyph = key.qwerty;
                  bottomRightGlyph = rawPrimary ? formatKeycapGlyph(rawPrimary) : '—';
                  hasPrimary = Boolean(rawPrimary);
                }

                const modifierText =
                  keyboardLang === 'en'
                    ? key.code.startsWith('Shift')
                      ? '⇧ Shift'
                      : key.code.startsWith('Alt')
                      ? 'Alt'
                      : key.code === 'Space'
                      ? 'Space'
                      : key.modifierLabel || key.qwerty
                    : key.modifierLabel || key.qwerty;

                const isCompoundTopRight = Array.from(topRightGlyph).length >= 3;
                const isCompoundBottomRight = Array.from(bottomRightGlyph).length >= 3;

                return (
                  <button
                    key={key.code}
                    type="button"
                    onClick={() => onKeyInspect?.(key)}
                    tabIndex={-1}
                    aria-label={`${key.qwerty} ${keyboardLang === 'en' ? '' : key.normal}`.trim()}
                    className={`relative flex ${sizeStyles.keyHeight} flex-col justify-between rounded-md border ${sizeStyles.keyPad} transition-transform duration-75 overflow-hidden ${widthClass} ${keyStyle} ${
                      onKeyInspect ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {showFingerZones && !isHighlighted && !isHeatmapActive && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] ${zoneTint.bar}`}
                      />
                    )}
                    {isHeatmapActive && heatCell && heatCell.total > 0 && !key.isModifier && key.code !== 'Space' && (
                      <span
                        className={`pointer-events-none absolute right-0.5 top-0.5 rounded px-1 py-[1px] font-mono text-[8.5px] font-bold leading-none tabular-nums ${
                          heatStyle?.badge || ''
                        }`}
                      >
                        {heatCell.errorRate}%
                      </span>
                    )}
                    {isHomeAnchor && (
                      <span
                        aria-hidden="true"
                        title={uiLang === 'km' ? 'សញ្ញាចង្អុលជួរកណ្តាល' : 'Home row tactile bump'}
                        className={`pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                          isHighlighted ? 'bg-white/90' : 'bg-blue-600/70 dark:bg-sky-400/80'
                        }`}
                      />
                    )}
                    {key.isModifier ? (
                      <div className="flex h-full w-full items-center justify-center">
                        <span
                          className={`font-khmer-ui ${sizeStyles.modifierText} font-medium tracking-tight whitespace-nowrap truncate ${
                            !isHighlighted && key.code.startsWith('Shift')
                              ? 'text-blue-700 dark:text-sky-400'
                              : !isHighlighted && keyboardLang === 'km' && key.code.startsWith('Alt')
                              ? 'text-rose-600 dark:text-rose-400'
                              : ''
                          }`}
                        >
                          {modifierText}
                        </span>
                      </div>
                    ) : key.code === 'Space' ? (
                      <div className="flex h-full w-full items-center justify-center">
                        <span className={`font-khmer-ui ${sizeStyles.spaceText} font-medium whitespace-nowrap`}>
                          {modifierText}
                        </span>
                      </div>
                    ) : (
                      <>
                        {/* Top Row: AltGr/Shift hints (hidden when heatmap error badge is shown) */}
                        <div className="flex w-full items-start justify-between gap-0.5 leading-[1.2]">
                          {isHeatmapActive && heatCell && heatCell.total > 0 ? (
                            <span className="h-2.5" aria-hidden="true" />
                          ) : (
                            <>
                              <span
                                className={`font-khmer-ui shrink-0 leading-[1.2] ${
                                  isHighlighted && isAltTargetInTopLeft
                                    ? `${sizeStyles.primaryGlyph} font-bold text-white underline decoration-white/80`
                                    : isHighlighted && isShiftTargetInTopRight
                                    ? 'hidden'
                                    : `${sizeStyles.topGlyph} ${
                                        isHighlighted
                                          ? 'text-white/75'
                                          : activeLayer === 'altGr'
                                          ? 'text-slate-400 dark:text-slate-500'
                                          : 'font-medium text-rose-600 dark:text-rose-400'
                                      }`
                                }`}
                              >
                                {topLeftGlyph}
                              </span>
                              <span
                                className={`font-khmer-ui leading-[1.2] ${
                                  isHighlighted && isShiftTargetInTopRight
                                    ? isCompoundTopRight
                                      ? `${sizeStyles.compoundTargetGlyph} mx-auto whitespace-nowrap font-bold text-white underline decoration-white/80`
                                      : `${sizeStyles.primaryGlyph} ml-auto font-bold text-white underline decoration-white/80`
                                    : isHighlighted && isAltTargetInTopLeft
                                    ? 'hidden'
                                    : `${isCompoundTopRight ? `${sizeStyles.compoundTopGlyph} whitespace-nowrap` : sizeStyles.topGlyph} ${
                                        isHighlighted
                                          ? 'text-white/75'
                                          : activeLayer === 'shift'
                                          ? 'text-slate-400 dark:text-slate-500'
                                          : 'font-medium text-blue-600 dark:text-sky-400'
                                      }`
                                }`}
                              >
                                {topRightGlyph}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Bottom Row: Bottom-left Secondary/QWERTY + Bottom-right Primary */}
                        <div className="flex w-full items-end justify-between gap-0.5 leading-[1.2]">
                          <span
                            className={`${
                              keyboardLang === 'en'
                                ? `font-khmer-ui ${sizeStyles.bottomLeftEn}`
                                : `font-mono ${sizeStyles.bottomLeftKm}`
                            } shrink-0 leading-none ${
                              isHighlighted
                                ? isShiftTargetInTopRight || isAltTargetInTopLeft
                                  ? 'font-medium text-white/80'
                                  : 'font-semibold text-white'
                                : 'font-medium text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {bottomLeftGlyph}
                          </span>
                          <span
                            className={`${
                              keyboardLang === 'en'
                                ? `font-mono ${
                                    isHighlighted && isShiftTargetInTopRight
                                      ? sizeStyles.topGlyph
                                      : sizeStyles.primaryGlyph
                                  }`
                                : `font-khmer-ui ${
                                    isHighlighted && isShiftTargetInTopRight && isCompoundTopRight
                                      ? 'hidden'
                                      : isHighlighted && (isShiftTargetInTopRight || isAltTargetInTopLeft)
                                      ? sizeStyles.topGlyph
                                      : isCompoundBottomRight
                                      ? `${sizeStyles.compoundTargetGlyph} whitespace-nowrap`
                                      : sizeStyles.primaryGlyph
                                  }`
                            } font-semibold leading-[1.2] ${
                              isHighlighted
                                ? isShiftTargetInTopRight || isAltTargetInTopLeft
                                  ? 'text-white/45'
                                  : isTargetInPrimarySlot
                                  ? 'font-bold text-white underline decoration-white/80'
                                  : 'text-white'
                                : hasPrimary
                                ? 'text-slate-900 dark:text-slate-100'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          >
                            {bottomRightGlyph}
                          </span>
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
          </div>
        </div>

        {/* Right Hand flanking the right side of the keyboard on desktop/tablet */}
        {showHands && (
          <div className="hidden md:flex shrink-0 items-center justify-center">
            <SideHandPanel
              side="right"
              activeFinger={activeFinger}
              secondaryFinger={secondaryFinger}
              isAltGrTarget={needsAltGr}
              uiLang={uiLang}
              size={size}
            />
          </div>
        )}

        {/* Mobile view: show both left & right hands cleanly side-by-side underneath */}
        {showHands && (
          <div className="flex w-full items-center justify-center gap-4 md:hidden">
            <SideHandPanel
              side="left"
              activeFinger={activeFinger}
              secondaryFinger={secondaryFinger}
              isAltGrTarget={needsAltGr}
              uiLang={uiLang}
              size="sm"
            />
            <SideHandPanel
              side="right"
              activeFinger={activeFinger}
              secondaryFinger={secondaryFinger}
              isAltGrTarget={needsAltGr}
              uiLang={uiLang}
              size="sm"
            />
          </div>
        )}
      </div>
    </div>
  );
};

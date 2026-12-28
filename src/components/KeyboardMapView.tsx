import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Hand,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  FINGER_LABELS,
  FINGER_LABELS_KM,
  FINGER_ZONE_COLORS,
  formatKeycapGlyph,
  KEY_BY_CODE,
  KHMER_KEYBOARD_ROWS,
  resolveKhmerModifiers,
} from '../data/khmerLayout';
import {
  CharStat,
  FingerId,
  KeyboardLanguage,
  KeyboardSize,
  KeyCapMapping,
  KeystrokeHint,
  SoundProfile,
  UiLanguage,
} from '../types/typing';
import { computeKeyboardHeatmap } from '../utils/heatmap';
import { classifyKhmerChar, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';
import { VirtualKeyboard } from './VirtualKeyboard';

type GuideMode = 'tutorial' | 'explorer' | 'heatmap';

interface KeyboardMapViewProps {
  uiLang: UiLanguage;
  charStats?: Record<string, CharStat>;
  initialMode?: GuideMode;
  onPracticeWeakKeys?: (chars: string[]) => void;
  soundEnabled?: boolean;
  soundProfile?: SoundProfile;
  keyboardSize?: KeyboardSize;
  onUpdateKeyboardSize?: (size: KeyboardSize) => void;
}

interface PostureStep {
  id: string;
  stepNum: number;
  title: string;
  titleKm: string;
  postureTip: string;
  postureTipKm: string;
  focusFingers: FingerId[];
  highlightCodes: string[];
  drillSequence: { code: string; modifier?: 'none' | 'shift' | 'altGr' }[];
}

const POSTURE_STEPS_KM: PostureStep[] = [
  {
    id: 'home-row',
    stepNum: 1,
    title: 'Home Row Anchor & Tactile Bumps (F & J)',
    titleKm: '១. ទីតាំងដើមជួរកណ្តាល (F = ថ · J = ្)',
    postureTip:
      'Rest left fingers on A S D F (ា ស ដ ថ) and right fingers on J K L ; (្ ក ល ើ). Feel the raised tactile bumps under your two index fingers on F and J without looking down.',
    postureTipKm:
      'ដាក់ម្រាមដៃឆ្វេងលើ A S D F (ា ស ដ ថ) និងដៃស្តាំលើ J K L ; (្ ក ល ើ)។ ប្រើចង្អុលដៃស្ទាបសញ្ញាទ្រនុងលើ F និង J ជាទីតាំងគោលជានិច្ច។',
    focusFingers: [
      'left-pinky',
      'left-ring',
      'left-middle',
      'left-index',
      'right-index',
      'right-middle',
      'right-ring',
      'right-pinky',
    ],
    highlightCodes: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
    drillSequence: [
      { code: 'KeyA' },
      { code: 'KeyS' },
      { code: 'KeyD' },
      { code: 'KeyF' },
      { code: 'KeyJ' },
      { code: 'KeyK' },
      { code: 'KeyL' },
      { code: 'Semicolon' },
    ],
  },
  {
    id: 'index-reach',
    stepNum: 2,
    title: 'Index Finger Central Reach (រ ត ង វ ប · យ ុ ហ ន ម)',
    titleKm: '២. ការឈោងចង្អុលដៃឆ្វេង និងស្តាំ (ជួរកណ្តាល)',
    postureTip:
      'Each index finger covers two inner columns. Left Index reaches R, T, G, V, B (រ ត ង វ ប); Right Index reaches Y, U, H, N, M (យ ុ ហ ន ម), then snaps right back to F / J.',
    postureTipKm:
      'ចង្អុលដៃនីមួយៗគ្រប់គ្រង ២ ជួរឈរ៖ ចង្អុលដៃឆ្វេងឈោងទៅ R T G V B (រ ត ង វ ប) ចំណែកចង្អុលដៃស្តាំឈោងទៅ Y U H N M (យ ុ ហ ន ម) រួចត្រឡប់មក F / J វិញ។',
    focusFingers: ['left-index', 'right-index'],
    highlightCodes: [
      'KeyR',
      'KeyT',
      'KeyF',
      'KeyG',
      'KeyV',
      'KeyB',
      'KeyY',
      'KeyU',
      'KeyH',
      'KeyJ',
      'KeyN',
      'KeyM',
    ],
    drillSequence: [
      { code: 'KeyR' },
      { code: 'KeyT' },
      { code: 'KeyG' },
      { code: 'KeyV' },
      { code: 'KeyB' },
      { code: 'KeyY' },
      { code: 'KeyU' },
      { code: 'KeyH' },
      { code: 'KeyN' },
      { code: 'KeyM' },
    ],
  },
  {
    id: 'middle-ring',
    stepNum: 3,
    title: 'Middle & Ring Vertical Lanes (ឹ េ ច · ិ ោ ុំ ។)',
    titleKm: '៣. ម្រាមកណ្តាល និងម្រាមនាង (ជួរលើ និងជួរក្រោម)',
    postureTip:
      'Keep wrists floating straight. Move only the dedicated middle or ring finger up/down vertically—never twist your whole hand to reach vowels like េ (E), ឹ (W), ិ (I), or ោ (O).',
    postureTipKm:
      'រក្សាកដៃឱ្យត្រង់ស្មើ ហើយកម្រើកតែម្រាមកណ្តាល ឬម្រាមនាងឡើងចុះត្រង់ជួរដើម្បីវាយស្រៈ េ (E), ឹ (W), ិ (I), ោ (O), ុំ (,) និង ។ (.)។',
    focusFingers: ['left-ring', 'left-middle', 'right-middle', 'right-ring'],
    highlightCodes: [
      'KeyW',
      'KeyS',
      'KeyX',
      'KeyE',
      'KeyD',
      'KeyC',
      'KeyI',
      'KeyK',
      'Comma',
      'KeyO',
      'KeyL',
      'Period',
    ],
    drillSequence: [
      { code: 'KeyW' },
      { code: 'KeyE' },
      { code: 'KeyC' },
      { code: 'KeyI' },
      { code: 'KeyO' },
      { code: 'Comma' },
      { code: 'Period' },
    ],
  },
  {
    id: 'pinky-shift',
    stepNum: 4,
    title: 'Pinky Columns & Opposite-Hand Shift (ប្តូរ)',
    titleKm: '៤. កូនដៃ និងការប្រើគ្រាប់ចុច Shift (ប្តូរ) ដៃម្ខាងទៀត',
    postureTip:
      'Always hold Shift with the opposite hand’s pinky! Press Right Shift + D for ឌ or Left Shift + K for គ so one hand stays relaxed and accurate.',
    postureTipKm:
      'ត្រូវប្រើកូនដៃម្ខាងទៀតសង្កត់ Shift ជានិច្ច៖ ប្រើ Shift ស្តាំសម្រាប់អក្សរខាងឆ្វេង (ដូចជា Shift+A = ាំ) និង Shift ឆ្វេងសម្រាប់អក្សរខាងស្តាំ (ដូចជា Shift+K = គ)។',
    focusFingers: ['left-pinky', 'right-pinky'],
    highlightCodes: [
      'KeyQ',
      'KeyA',
      'KeyZ',
      'ShiftLeft',
      'KeyP',
      'Semicolon',
      'Slash',
      'ShiftRight',
    ],
    drillSequence: [
      { code: 'KeyQ' },
      { code: 'KeyA', modifier: 'shift' },
      { code: 'KeyZ' },
      { code: 'KeyP' },
      { code: 'KeyK', modifier: 'shift' },
      { code: 'KeyJ', modifier: 'shift' },
    ],
  },
  {
    id: 'thumbs-altgr',
    stepNum: 5,
    title: 'Thumbs on Space & AltGr (ឆ្លាស់) Red Glyphs',
    titleKm: '៥. មេដៃលើ Space និង AltGr (ឆ្លាស់) សម្រាប់អក្សរក្រហម',
    postureTip:
      'Rest either thumb lightly above the Spacebar. For rare independent vowels in red (ឯ ឫ ឦ ឱ), hold Right Alt (ឆ្លាស់) with your right thumb while tapping the key cleanly.',
    postureTipKm:
      'ដាក់មេដៃស្រាលៗលើគ្រាប់ចុច Spacebar សម្រាប់ដកឃ្លា។ សម្រាប់ស្រៈពេញតួពណ៌ក្រហម (ឯ ឫ ឦ ឱ) សូមប្រើមេដៃស្តាំចុច AltGr (ឆ្លាស់) ជាមួយម្រាមផ្សេងទៀត។',
    focusFingers: ['thumb', 'left-middle', 'left-index', 'right-middle', 'right-ring'],
    highlightCodes: ['Space', 'AltRight', 'KeyE', 'KeyR', 'KeyI', 'KeyO', 'KeyP'],
    drillSequence: [
      { code: 'Space' },
      { code: 'KeyE', modifier: 'altGr' },
      { code: 'KeyR', modifier: 'altGr' },
      { code: 'KeyI', modifier: 'altGr' },
      { code: 'KeyO', modifier: 'altGr' },
    ],
  },
];

const POSTURE_STEPS_EN: PostureStep[] = [
  {
    id: 'home-row',
    stepNum: 1,
    title: 'Home Row Anchor & Tactile Bumps (F & J)',
    titleKm: '១. ទីតាំងដើមជួរកណ្តាល English (A S D F · J K L ;)',
    postureTip:
      'Place left fingers on A S D F and right fingers on J K L ;. Keep thumbs hovering over Space and use the tactile ridges on F and J to re-center your hands by feel.',
    postureTipKm:
      'ដាក់ម្រាមដៃឆ្វេងលើ A S D F និងដៃស្តាំលើ J K L ;។ ប្រើសញ្ញាទ្រនុងលើ F និង J ដើម្បីរកទីតាំងដើមដោយមិនបាច់មើលក្តាចុច។',
    focusFingers: [
      'left-pinky',
      'left-ring',
      'left-middle',
      'left-index',
      'right-index',
      'right-middle',
      'right-ring',
      'right-pinky',
    ],
    highlightCodes: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
    drillSequence: [
      { code: 'KeyA' },
      { code: 'KeyS' },
      { code: 'KeyD' },
      { code: 'KeyF' },
      { code: 'KeyJ' },
      { code: 'KeyK' },
      { code: 'KeyL' },
      { code: 'Semicolon' },
    ],
  },
  {
    id: 'index-reach',
    stepNum: 2,
    title: 'Index Finger Central Reach (R T G V B · Y U H N M)',
    titleKm: '២. ការឈោងចង្អុលដៃឆ្វេង និងស្តាំ (R T G V B · Y U H N M)',
    postureTip:
      'Left Index handles F, G, R, T, V, B; Right Index handles J, H, Y, U, N, M. Return your index finger back to its home bump after every reach.',
    postureTipKm:
      'ចង្អុលដៃឆ្វេងវាយ F G R T V B ចំណែកចង្អុលដៃស្តាំវាយ J H Y U N M រួចត្រឡប់មកកាន់ F និង J វិញភ្លាម។',
    focusFingers: ['left-index', 'right-index'],
    highlightCodes: [
      'KeyR',
      'KeyT',
      'KeyF',
      'KeyG',
      'KeyV',
      'KeyB',
      'KeyY',
      'KeyU',
      'KeyH',
      'KeyJ',
      'KeyN',
      'KeyM',
    ],
    drillSequence: [
      { code: 'KeyR' },
      { code: 'KeyT' },
      { code: 'KeyG' },
      { code: 'KeyV' },
      { code: 'KeyB' },
      { code: 'KeyY' },
      { code: 'KeyU' },
      { code: 'KeyH' },
      { code: 'KeyN' },
      { code: 'KeyM' },
    ],
  },
  {
    id: 'middle-ring',
    stepNum: 3,
    title: 'Middle & Ring Finger Columns (W S X · E D C · I K , · O L .)',
    titleKm: '៣. ម្រាមកណ្តាល និងម្រាមនាង (E D C · W S X · I K , · O L .)',
    postureTip:
      'Keep your index fingers anchored lightly while extending only your middle or ring finger to reach vowels E, I, O and bottom-row punctuation.',
    postureTipKm:
      'កម្រើកតែម្រាមកណ្តាល ឬម្រាមនាងឡើងចុះត្រង់ជួរសម្រាប់អក្សរ E, I, O, W, C និងសញ្ញាក្បៀស (,) ខណ្ឌ (.)។',
    focusFingers: ['left-ring', 'left-middle', 'right-middle', 'right-ring'],
    highlightCodes: [
      'KeyW',
      'KeyS',
      'KeyX',
      'KeyE',
      'KeyD',
      'KeyC',
      'KeyI',
      'KeyK',
      'Comma',
      'KeyO',
      'KeyL',
      'Period',
    ],
    drillSequence: [
      { code: 'KeyW' },
      { code: 'KeyE' },
      { code: 'KeyC' },
      { code: 'KeyI' },
      { code: 'KeyO' },
      { code: 'Comma' },
      { code: 'Period' },
    ],
  },
  {
    id: 'pinky-shift',
    stepNum: 4,
    title: 'Pinky Reach & Opposite-Hand Shift Capitals',
    titleKm: '៤. កូនដៃ និងការចុច Shift អក្សរធំដោយដៃម្ខាងទៀត',
    postureTip:
      'To capitalize left-hand letters (Q, A, Z, S), hold Right Shift with your right pinky; for right-hand capitals (P, K, L), hold Left Shift with your left pinky.',
    postureTipKm:
      'ចុច Shift ស្តាំសម្រាប់អក្សរធំផ្នែកឆ្វេង (ដូចជា Shift+A) និងចុច Shift ឆ្វេងសម្រាប់អក្សរធំផ្នែកស្តាំ (ដូចជា Shift+K)។',
    focusFingers: ['left-pinky', 'right-pinky'],
    highlightCodes: [
      'KeyQ',
      'KeyA',
      'KeyZ',
      'ShiftLeft',
      'KeyP',
      'Semicolon',
      'Slash',
      'ShiftRight',
    ],
    drillSequence: [
      { code: 'KeyQ' },
      { code: 'KeyA', modifier: 'shift' },
      { code: 'KeyZ' },
      { code: 'KeyP' },
      { code: 'KeyK', modifier: 'shift' },
      { code: 'Slash' },
    ],
  },
  {
    id: 'thumbs-space',
    stepNum: 5,
    title: 'Thumb Spacebar Rhythm & Flow',
    titleKm: '៥. ចង្វាក់មេដៃលើ Spacebar និងការបញ្ចប់ជំហាន',
    postureTip:
      'Use your dominant thumb exclusively for Space without shifting your palms. Combine smooth word spacing with crisp returns to the home row.',
    postureTipKm:
      'ប្រើមេដៃចុច Spacebar ដោយរក្សាដៃទាំងពីរឱ្យនឹងលើជួរកណ្តាលជានិច្ច។',
    focusFingers: ['thumb', 'left-index', 'right-index'],
    highlightCodes: ['Space', 'KeyF', 'KeyJ', 'KeyD', 'KeyK'],
    drillSequence: [
      { code: 'KeyF' },
      { code: 'Space' },
      { code: 'KeyJ' },
      { code: 'Space' },
      { code: 'KeyD' },
      { code: 'KeyK' },
    ],
  },
];

const FINGER_LIST: FingerId[] = [
  'left-pinky',
  'left-ring',
  'left-middle',
  'left-index',
  'thumb',
  'right-index',
  'right-middle',
  'right-ring',
  'right-pinky',
];

export const KeyboardMapView: React.FC<KeyboardMapViewProps> = ({
  uiLang,
  charStats = {},
  initialMode = 'tutorial',
  onPracticeWeakKeys,
  soundEnabled = true,
  soundProfile = 'mechanical',
  keyboardSize = 'md',
  onUpdateKeyboardSize,
}) => {
  const km = uiLang === 'km';
  const [guideMode, setGuideMode] = useState<GuideMode>(initialMode);
  const [kbLang, setKbLang] = useState<KeyboardLanguage>('km');
  const [layer, setLayer] = useState<'normal' | 'shift' | 'altGr'>('normal');
  const [selectedKey, setSelectedKey] = useState<KeyCapMapping>(KEY_BY_CODE['KeyR']);

  useEffect(() => {
    setGuideMode(initialMode);
  }, [initialMode]);

  const heatmapSummary = useMemo(() => computeKeyboardHeatmap(charStats), [charStats]);
  const selectedHeatCell = heatmapSummary.byCode[selectedKey.code];

  // Finger placement overlay controls
  const [showFingerZones, setShowFingerZones] = useState<boolean>(true);
  const [showHandOverlay, setShowHandOverlay] = useState<boolean>(true);
  const [isolatedFinger, setIsolatedFinger] = useState<FingerId | null>(null);

  // Interactive Posture Tutorial state
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [drillCursor, setDrillCursor] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [pressedOutcome, setPressedOutcome] = useState<'hit' | 'error' | null>(null);
  const [drillFeedback, setDrillFeedback] = useState<string | null>(null);

  const steps = kbLang === 'km' ? POSTURE_STEPS_KM : POSTURE_STEPS_EN;
  const activeStep = steps[stepIndex] || steps[0];
  const activeDrillTarget = activeStep.drillSequence[drillCursor] || activeStep.drillSequence[0];

  const effectiveLayer = kbLang === 'en' && layer === 'altGr' ? 'normal' : layer;

  const isLetterKey = /^Key[A-Z]$/.test(selectedKey.code);
  const enNormal = isLetterKey ? selectedKey.qwerty.toLowerCase() : selectedKey.qwerty;
  const enShift = isLetterKey
    ? selectedKey.qwerty.toUpperCase()
    : selectedKey.enShift || selectedKey.qwerty;

  const activeChar =
    kbLang === 'en'
      ? effectiveLayer === 'shift'
        ? enShift
        : enNormal
      : effectiveLayer === 'shift'
      ? selectedKey.shift || ''
      : effectiveLayer === 'altGr'
      ? selectedKey.altGr || ''
      : selectedKey.normal;

  const charRole = activeChar ? classifyKhmerChar(activeChar, undefined, uiLang) : null;
  const codePoint = activeChar
    ? Array.from(activeChar)
        .map((c) => `U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
        .join(' + ')
    : '—';

  const fingerName = (km ? FINGER_LABELS_KM : FINGER_LABELS)[selectedKey.finger];

  // Build synthetic KeystrokeHint for the current tutorial target key
  const tutorialTargetHint = useMemo<KeystrokeHint | null>(() => {
    if (guideMode !== 'tutorial' || isolatedFinger || !activeDrillTarget) return null;
    const mapping = KEY_BY_CODE[activeDrillTarget.code];
    if (!mapping) return null;
    const modifier = activeDrillTarget.modifier || 'none';
    const fingerLabel = (km ? FINGER_LABELS_KM : FINGER_LABELS)[mapping.finger];

    let char = mapping.normal;
    if (kbLang === 'en') {
      const letter = /^Key[A-Z]$/.test(mapping.code);
      char =
        modifier === 'shift'
          ? letter
            ? mapping.qwerty.toUpperCase()
            : mapping.enShift || mapping.qwerty
          : letter
          ? mapping.qwerty.toLowerCase()
          : mapping.qwerty;
    } else if (modifier === 'shift') {
      char = mapping.shift || mapping.normal;
    } else if (modifier === 'altGr') {
      char = mapping.altGr || mapping.normal;
    }

    return {
      char,
      code: mapping.code,
      qwerty: mapping.qwerty,
      modifier,
      finger: mapping.finger,
      fingerLabel,
      role: 'other',
      roleLabel: fingerLabel,
      codePointHex: char
        ? Array.from(char)
            .map((c) => `U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
            .join('+')
        : '—',
    };
  }, [guideMode, isolatedFinger, activeDrillTarget, kbLang, km]);

  // All key codes belonging to an isolated finger (if selected) or current tutorial step zone
  const tutorialFocusCodes = useMemo(() => {
    if (isolatedFinger) {
      return KHMER_KEYBOARD_ROWS.flat()
        .filter((k) => k.finger === isolatedFinger)
        .map((k) => k.code);
    }
    if (guideMode === 'tutorial') {
      return activeStep.highlightCodes;
    }
    return [];
  }, [isolatedFinger, guideMode, activeStep]);

  const activeFingerOverride: FingerId | null = useMemo(() => {
    if (isolatedFinger) return isolatedFinger;
    if (guideMode === 'explorer') return selectedKey.finger;
    return null;
  }, [isolatedFinger, guideMode, selectedKey.finger]);

  const handleSelectStep = useCallback((idx: number) => {
    setStepIndex(idx);
    setDrillCursor(0);
    setIsolatedFinger(null);
    setDrillFeedback(null);
  }, []);

  const processTutorialInput = useCallback(
    (code: string, shiftHeld: boolean, altHeld: boolean, fromPhysical = false) => {
      if (guideMode !== 'tutorial' || !activeDrillTarget) return;
      const expectedCode = activeDrillTarget.code;
      const expectedMod = activeDrillTarget.modifier || 'none';

      // Clicking a keycap on-screen simulates pressing it with required modifier; physical presses verify modifiers strictly
      const modMatches =
        expectedMod === 'none'
          ? !fromPhysical || (!shiftHeld && !altHeld)
          : expectedMod === 'shift'
          ? shiftHeld && !altHeld
          : altHeld;

      if (code === expectedCode && modMatches) {
        playKeySound('hit', soundEnabled, { profile: soundProfile });
        setPressedCode(code);
        setPressedOutcome('hit');
        setDrillFeedback(null);
        if (KEY_BY_CODE[code] && !KEY_BY_CODE[code].isModifier) {
          setSelectedKey(KEY_BY_CODE[code]);
        }

        window.setTimeout(() => {
          setPressedCode(null);
          setPressedOutcome(null);
        }, 160);

        if (drillCursor + 1 >= activeStep.drillSequence.length) {
          setCompletedSteps((prev) => ({ ...prev, [`${kbLang}:${activeStep.id}`]: true }));
          setDrillFeedback(
            km
              ? `ល្អណាស់! បញ្ចប់ជំហានទី ${activeStep.stepNum} រួចរាល់`
              : `Great posture! Step ${activeStep.stepNum} complete`
          );
          if (stepIndex + 1 < steps.length) {
            window.setTimeout(() => {
              setStepIndex((s) => Math.min(steps.length - 1, s + 1));
              setDrillCursor(0);
              setDrillFeedback(null);
            }, 650);
          } else {
            setDrillCursor(0);
          }
        } else {
          setDrillCursor((c) => c + 1);
        }
      } else {
        playKeySound('error', soundEnabled, { profile: soundProfile });
        setPressedCode(code);
        setPressedOutcome('error');
        const expectedMapping = KEY_BY_CODE[expectedCode];
        const expectedModText =
          expectedMod === 'shift'
            ? 'Shift + '
            : expectedMod === 'altGr'
            ? 'AltGr + '
            : '';
        setDrillFeedback(
          km
            ? `សូមប្រើ ${(km ? FINGER_LABELS_KM : FINGER_LABELS)[expectedMapping?.finger || 'left-index']} ចុច ${expectedModText}${expectedMapping?.qwerty || expectedCode}`
            : `Use ${FINGER_LABELS[expectedMapping?.finger || 'left-index']} on ${expectedModText}${expectedMapping?.qwerty || expectedCode}`
        );
        window.setTimeout(() => {
          setPressedCode(null);
          setPressedOutcome(null);
        }, 190);
      }
    },
    [
      guideMode,
      activeDrillTarget,
      soundEnabled,
      soundProfile,
      drillCursor,
      activeStep,
      kbLang,
      km,
      stepIndex,
      steps.length,
    ]
  );

  // Listen to physical keyboard strokes when in Finger Placement Tutorial mode
  useEffect(() => {
    if (guideMode !== 'tutorial') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        e.key === 'Shift' ||
        e.key === 'Alt' ||
        e.key === 'AltGraph' ||
        e.key === 'Control' ||
        e.key === 'Meta'
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
      }
      if (KEY_BY_CODE[e.code]) {
        const { effectiveShift, effectiveAltGr: altGr } = resolveKhmerModifiers({
          code: e.code,
          key: e.key,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          shiftState: e.getModifierState('Shift'),
          altGraphState: e.getModifierState('AltGraph'),
          capsLockState: e.getModifierState('CapsLock'),
        });
        processTutorialInput(e.code, effectiveShift, altGr, true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideMode, processTutorialInput]);

  const effectiveDisplayLayer =
    guideMode === 'tutorial' && tutorialTargetHint && !isolatedFinger
      ? tutorialTargetHint.modifier === 'shift'
        ? 'shift'
        : tutorialTargetHint.modifier === 'altGr' && kbLang === 'km'
        ? 'altGr'
        : 'normal'
      : effectiveLayer;

  return (
    <div className="font-khmer-ui space-y-6">
      {/* Header & Layout / Mode Switchers */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {km
              ? 'ឯកសារយោងស្តង់ដារ NiDA និង US-QWERTY · ការបង្ហាត់ទីតាំងម្រាមដៃ'
              : 'Interactive NiDA Standard & US-QWERTY Reference · Touch-Typing Posture'}
          </div>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {km
              ? 'ផែនទីក្តាចុច និងមេរៀនដាក់ម្រាមដៃអន្តរកម្ម'
              : 'Keyboard Map & Interactive Finger-Placement Tutorial'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {km
              ? 'រៀនទីតាំងម្រាមដៃស្តង់ដារទាំង ១០ សម្រាប់ក្តាចុចខ្មែរ (NiDA) និងអង់គ្លេស (QWERTY) ដោយមានពណ៌សម្គាល់ម្រាមដៃ រូបភាពដៃ និងការអនុវត្តចុចផ្ទាល់។'
              : 'Learn proper 10-finger touch-typing posture for both Khmer NiDA and English QWERTY with color-coded finger zones, translucent hand overlay, and live keystroke practice.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Guide Mode Toggle: Finger Tutorial vs Explorer */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setGuideMode('tutorial');
                setIsolatedFinger(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                guideMode === 'tutorial'
                  ? 'bg-blue-700 text-white shadow-xs dark:bg-blue-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
              <span>{km ? 'មេរៀនដាក់ម្រាមដៃ' : 'Finger Tutorial'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setGuideMode('explorer');
                setIsolatedFinger(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                guideMode === 'explorer'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{km ? 'រុករកក្តាចុច' : 'Key Explorer'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setGuideMode('heatmap');
                setIsolatedFinger(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                guideMode === 'heatmap'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>{km ? 'ផែនទីកំហុស' : 'Error Heatmap'}</span>
            </button>
          </div>

          {/* Khmer / English Keyboard Switch */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setKbLang('km');
                setDrillCursor(0);
                setDrillFeedback(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                kbLang === 'km'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              ខ្មែរ (NiDA)
            </button>
            <button
              type="button"
              onClick={() => {
                setKbLang('en');
                if (layer === 'altGr') setLayer('normal');
                setDrillCursor(0);
                setDrillFeedback(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                kbLang === 'en'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              English (QWERTY)
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Finger-Placement Overlay Tutorial Panel OR Heatmap Panel OR Key Inspector */}
      {guideMode === 'heatmap' ? (
        <section
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900"
          aria-label={km ? 'ផែនទីកំហុសលើក្តាចុច' : 'Keyboard error heatmap diagnostics'}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {km ? 'ផែនទីកំហុសលើក្តាចុច (Error Heatmap)' : 'Keyboard Error Heatmap Overlay'}
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {km
                  ? 'គ្រាប់ចុចដែលមានអត្រាវាយខុសខ្ពស់បង្ហាញពណ៌ទឹកក្រូច ឬក្រហម។ ចុចលើគ្រាប់ចុចណាមួយដើម្បីមើលស្ថិតិលម្អិត។'
                  : 'Keys with higher miss rates glow orange to red. Click any key below to inspect exact hit/miss accuracy.'}
              </p>
            </div>

            {onPracticeWeakKeys && heatmapSummary.topProblemKeys.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const weakChars = heatmapSummary.topProblemKeys
                    .flatMap((k) => k.chars.filter((c) => c.misses > 0).map((c) => c.char))
                    .slice(0, 6);
                  if (weakChars.length > 0) onPracticeWeakKeys(weakChars);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap"
              >
                <span>{km ? 'ហ្វឹកហាត់គ្រាប់ចុចខ្សោយ' : 'Practice Weak Keys'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Summary Metrics */}
            <div className="grid grid-cols-3 gap-3 lg:col-span-5">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800/70">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {km ? 'គ្រាប់ចុចបានកត់ត្រា' : 'Tracked Keys'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {heatmapSummary.trackedKeysCount}
                </div>
              </div>
              <div className="rounded-lg border border-rose-200/80 bg-rose-50/60 px-3 py-2.5 dark:border-rose-800/70 dark:bg-rose-950/35">
                <div className="text-[11px] text-rose-700 dark:text-rose-300">
                  {km ? 'កំហុសខ្ពស់ (≥15%)' : 'Hotspots (≥15%)'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-rose-700 tabular-nums dark:text-rose-400">
                  {heatmapSummary.hotspotKeysCount}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800/70">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {km ? 'កំហុសសរុប' : 'Total Misses'}
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {heatmapSummary.totalMisses}
                </div>
              </div>
            </div>

            {/* Selected Key Detail */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-2.5 lg:col-span-7 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="flex h-12 min-w-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-2 font-khmer text-xl font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">
                  {selectedKey.code === 'Space' ? '␣' : selectedKey.qwerty}
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {km ? `គ្រាប់ចុច ${selectedKey.qwerty}` : `Key ${selectedKey.qwerty}`} ·{' '}
                    <span className="font-normal text-slate-600 dark:text-slate-400">{fingerName}</span>
                  </div>
                  {selectedHeatCell ? (
                    <div className="mt-0.5 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-400">
                      {km
                        ? `ត្រូវ ${selectedHeatCell.hits} / ខុស ${selectedHeatCell.misses} · ភាពត្រឹមត្រូវ ${selectedHeatCell.accuracy}%`
                        : `${selectedHeatCell.hits} hits / ${selectedHeatCell.misses} misses · ${selectedHeatCell.accuracy}% accuracy`}
                    </div>
                  ) : (
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {km ? 'មិនទាន់មានទិន្នន័យសម្រាប់គ្រាប់ចុចនេះទេ' : 'No keystroke data recorded for this key yet'}
                    </div>
                  )}
                </div>
              </div>

              {selectedHeatCell && selectedHeatCell.chars.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedHeatCell.chars.slice(0, 3).map((ch) => (
                    <span
                      key={ch.char}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <span className="font-khmer font-semibold text-slate-900 dark:text-slate-100">
                        {formatStandaloneGlyph(ch.char)}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-semibold tabular-nums ${
                          ch.errorRate >= 30
                            ? 'text-rose-600 dark:text-rose-400'
                            : ch.errorRate >= 15
                            ? 'text-orange-600 dark:text-orange-400'
                            : ch.errorRate >= 5
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {ch.errorRate}%
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Color Gradient Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {km ? 'កម្រិតពណ៌អត្រាកំហុស៖' : 'Error rate gradient:'}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800" aria-hidden="true" />
                <span>{km ? 'គ្មានទិន្នន័យ' : 'No Data'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-emerald-300 bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/70" aria-hidden="true" />
                <span>&lt;5%</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-amber-300 bg-amber-100 dark:border-amber-700 dark:bg-amber-950/70" aria-hidden="true" />
                <span>5–14%</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-orange-400 bg-orange-200 dark:border-orange-700 dark:bg-orange-950/70" aria-hidden="true" />
                <span>15–29%</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-rose-600 bg-rose-500" aria-hidden="true" />
                <span className="font-semibold text-rose-700 dark:text-rose-400">≥30% {km ? 'ខ្ពស់' : 'High'}</span>
              </span>
            </div>
          </div>
        </section>
      ) : guideMode === 'tutorial' ? (
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
          {/* Step Selector & Overlay Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {steps.map((step, idx) => {
                const isDone = Boolean(completedSteps[`${kbLang}:${step.id}`]);
                const isActive = idx === stepIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                        : isDone
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                    <span>
                      {km ? `ជំហាន ${step.stepNum}` : `Step ${step.stepNum}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showFingerZones}
                  onChange={(e) => setShowFingerZones(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{km ? 'បង្ហាញពណ៌តំបន់ម្រាម' : 'Finger Zone Colors'}</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showHandOverlay}
                  onChange={(e) => setShowHandOverlay(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{km ? 'បង្ហាញម្រាមដៃសងខាង' : 'Side Hand Guides'}</span>
              </label>
            </div>
          </div>

          {/* Active Step Instructions + Live Posture Practice Target */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="space-y-1.5 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-sky-400">
                <span>
                  {km
                    ? `មេរៀនទីតាំងម្រាមដៃ (${kbLang === 'km' ? 'ខ្មែរ NiDA' : 'English QWERTY'})`
                    : `Touch-Typing Posture Guide (${kbLang === 'km' ? 'Khmer NiDA' : 'English QWERTY'})`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {drillCursor + 1} / {activeStep.drillSequence.length}
                </span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {km ? activeStep.titleKm : activeStep.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {km ? activeStep.postureTipKm : activeStep.postureTip}
              </p>

              {/* Step Navigation */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => handleSelectStep(Math.max(0, stepIndex - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>{km ? 'ថយក្រោយ' : 'Previous'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrillCursor(0);
                    setDrillFeedback(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{km ? 'អនុវត្តម្តងទៀត' : 'Restart Step'}</span>
                </button>
                <button
                  type="button"
                  disabled={stepIndex >= steps.length - 1}
                  onClick={() => handleSelectStep(Math.min(steps.length - 1, stepIndex + 1))}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <span>{km ? 'ជំហានបន្ទាប់' : 'Next Step'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Live Keystroke Practice Box */}
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 lg:col-span-5 dark:border-blue-800/70 dark:bg-blue-950/30">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-blue-900 dark:text-sky-300">
                  {km ? 'សាកល្បងចុចតាមម្រាមដៃផ្ទាល់' : 'Live Posture Try-It Drill'}
                </span>
                <span className="font-mono text-[11px] text-blue-700 dark:text-sky-400">
                  {km ? 'ចុចលើក្តាចុចពិត ឬលើអេក្រង់' : 'Press physical key or click keycap'}
                </span>
              </div>

              {tutorialTargetHint ? (
                <div className="mt-3 flex items-center gap-3.5">
                  <div className="flex h-14 min-w-14 items-center justify-center rounded-xl border border-blue-300 bg-white px-3 font-khmer text-2xl font-bold text-blue-700 shadow-xs dark:border-blue-700 dark:bg-slate-900 dark:text-sky-300">
                    {tutorialTargetHint.code === 'Space'
                      ? '␣'
                      : formatKeycapGlyph(tutorialTargetHint.char)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {km ? 'ប្រើម្រាម៖ ' : 'Use Finger: '}
                      <span className="text-blue-700 dark:text-sky-400">{tutorialTargetHint.fingerLabel}</span>
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                      {tutorialTargetHint.modifier === 'shift'
                        ? `Shift + ${tutorialTargetHint.qwerty}`
                        : tutorialTargetHint.modifier === 'altGr'
                        ? `AltGr + ${tutorialTargetHint.qwerty}`
                        : tutorialTargetHint.code === 'Space'
                        ? 'Spacebar'
                        : `Key ${tutorialTargetHint.qwerty}`}
                    </div>
                    {/* Mini step progress dots */}
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {activeStep.drillSequence.map((item, idx) => (
                        <span
                          key={`${item.code}-${idx}`}
                          className={`h-1.5 w-4 rounded-full transition-colors ${
                            idx < drillCursor
                              ? 'bg-emerald-500'
                              : idx === drillCursor
                              ? 'bg-blue-600 dark:bg-sky-400'
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>
                    {km
                      ? `កំពុងបង្ហាញតំបន់ម្រាម៖ ${(km ? FINGER_LABELS_KM : FINGER_LABELS)[isolatedFinger || 'left-index']}`
                      : `Inspecting zone: ${FINGER_LABELS[isolatedFinger || 'left-index']}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsolatedFinger(null)}
                    className="font-semibold text-blue-700 hover:underline dark:text-sky-400"
                  >
                    {km ? 'ត្រឡប់ទៅលំហាត់' : 'Resume Drill'}
                  </button>
                </div>
              )}

              {drillFeedback && (
                <div
                  className={`mt-2.5 text-xs font-medium ${
                    pressedOutcome === 'error'
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {drillFeedback}
                </div>
              )}
            </div>
          </div>

          {/* 8-Finger Interactive Selector Strip */}
          <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {km
                  ? 'ចុចលើឈ្មោះម្រាមដៃណាមួយ ដើម្បីមើលតំបន់គ្រាប់ចុចរបស់ម្រាមដៃនោះ៖'
                  : 'Click any finger below to isolate its exact key zone on the keyboard:'}
              </span>
              {isolatedFinger && (
                <button
                  type="button"
                  onClick={() => setIsolatedFinger(null)}
                  className="font-medium text-blue-700 hover:underline dark:text-sky-400"
                >
                  {km ? 'បង្ហាញជំហានបច្ចុប្បន្នវិញ' : 'Show Current Step'}
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {FINGER_LIST.map((finger) => {
                const isSelectedFinger = isolatedFinger === finger;
                const isStepFinger =
                  !isolatedFinger && activeStep.focusFingers.includes(finger);
                return (
                  <button
                    key={finger}
                    type="button"
                    onClick={() =>
                      setIsolatedFinger((prev) => (prev === finger ? null : finger))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      isSelectedFinger
                        ? 'border-blue-600 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                        : isStepFinger
                        ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-xs ${FINGER_ZONE_COLORS[finger]}`}
                      aria-hidden="true"
                    />
                    <span>{(km ? FINGER_LABELS_KM : FINGER_LABELS)[finger]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* Classic Key Inspector Card + Layer Selector */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Layer Segmented Selector */}
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(
                kbLang === 'en'
                  ? ([
                      ['normal', km ? 'ធម្មតា · Lower' : 'Normal · Lower'],
                      ['shift', km ? 'ប្តូរ · Shift' : 'Shift · Upper'],
                    ] as const)
                  : ([
                      ['normal', 'ធម្មតា · Normal'],
                      ['shift', 'ប្តូរ · Shift'],
                      ['altGr', 'ឆ្លាស់ · AltGr'],
                    ] as const)
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLayer(id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    effectiveLayer === id
                      ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showFingerZones}
                  onChange={(e) => setShowFingerZones(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{km ? 'បង្ហាញពណ៌តំបន់ម្រាម' : 'Finger Zones'}</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showHandOverlay}
                  onChange={(e) => setShowHandOverlay(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <Eye className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                <span>{km ? 'បង្ហាញម្រាមដៃសងខាង' : 'Side Hand Guides'}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-12 md:items-center dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-4 md:col-span-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 font-khmer text-3xl font-semibold text-blue-900 shrink-0 dark:border-blue-800 dark:bg-blue-950/60 dark:text-sky-300">
                {activeChar ? formatKeycapGlyph(activeChar) : '—'}
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {km ? 'គ្រាប់ចុចរូបវន្ត' : 'Physical Key'}{' '}
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {selectedKey.qwerty}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{fingerName}</span>
                </div>
                <div className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {charRole
                    ? charRole.label
                    : km
                    ? 'គ្មានតួអក្សរលើស្រទាប់នេះ'
                    : 'Unassigned on this layer'}
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">{codePoint}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 md:col-span-7 md:border-l md:border-t-0 md:pl-6 md:pt-0 dark:border-slate-800">
              {kbLang === 'en' ? (
                <>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {km ? 'អក្សរតូច · Normal' : 'Normal'}
                    </div>
                    <div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-slate-100">
                      {enNormal}
                    </div>
                  </div>
                  <div className="rounded-lg border border-blue-200/70 bg-blue-50/40 px-3 py-2 dark:border-blue-800/70 dark:bg-blue-950/40">
                    <div className="text-[11px] text-blue-700 dark:text-sky-400">
                      {km ? 'អក្សរធំ · Shift' : 'Shift'}
                    </div>
                    <div className="mt-1 font-mono text-xl font-semibold text-blue-800 dark:text-sky-300">
                      {enShift}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {km ? 'ក្តាចុចខ្មែរ' : 'Khmer NiDA'}
                    </div>
                    <div className="mt-1 font-khmer text-xl font-semibold text-slate-700 dark:text-slate-200">
                      {selectedKey.normal ? formatKeycapGlyph(selectedKey.normal) : '—'}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/60">
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">ធម្មតា · Normal</div>
                    <div className="mt-1 font-khmer text-xl font-semibold text-slate-900 dark:text-slate-100">
                      {selectedKey.isModifier
                        ? selectedKey.qwerty
                        : selectedKey.normal
                        ? formatKeycapGlyph(selectedKey.normal)
                        : '—'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-blue-200/70 bg-blue-50/40 px-3 py-2 dark:border-blue-800/70 dark:bg-blue-950/40">
                    <div className="text-[11px] text-blue-700 dark:text-sky-400">ប្តូរ · Shift</div>
                    <div className="mt-1 font-khmer text-xl font-semibold text-blue-800 dark:text-sky-300">
                      {selectedKey.shift ? formatKeycapGlyph(selectedKey.shift) : '—'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-200/70 bg-rose-50/40 px-3 py-2 dark:border-rose-800/70 dark:bg-rose-950/40">
                    <div className="text-[11px] text-rose-700 dark:text-rose-400">ឆ្លាស់ · AltGr</div>
                    <div className="mt-1 font-khmer text-xl font-semibold text-rose-700 dark:text-rose-300">
                      {selectedKey.altGr ? formatKeycapGlyph(selectedKey.altGr) : '—'}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compact Keycap Corner Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-400">
        {kbLang === 'en' ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-900 dark:bg-slate-200" />
              <span>{km ? 'តួអក្សរគោល (បាតស្តាំ)' : 'Primary QWERTY (Bottom-Right)'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-600 dark:bg-sky-400" />
              <span className="text-blue-700 dark:text-sky-400">
                {km ? 'សញ្ញា Shift (កំពូលស្តាំ)' : 'Shift Symbol (Top-Right)'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" />
              <span>{km ? 'ជំនួយអក្សរខ្មែរ (បាតឆ្វេង)' : 'Khmer NiDA Hint (Bottom-Left)'}</span>
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-900 dark:bg-slate-200" />
              <span>{km ? 'ធម្មតា (Normal · បាតស្តាំ)' : 'ធម្មតា (Normal · Bottom-Right)'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-600 dark:bg-sky-400" />
              <span className="text-blue-700 dark:text-sky-400">
                {km ? 'ប្តូរ (Shift · កំពូលស្តាំ)' : 'ប្តូរ (Shift · Top-Right)'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-600 dark:bg-rose-400" />
              <span className="text-rose-700 dark:text-rose-400">
                {km ? 'ឆ្លាស់ (AltGr · កំពូលឆ្វេង)' : 'ឆ្លាស់ (AltGr · Top-Left)'}
              </span>
            </span>
          </>
        )}
      </div>

      {/* Interactive Virtual Keyboard with Finger Zones & Side Hand Guides */}
      <div className={showHandOverlay ? 'pb-4 sm:pb-6' : ''}>
        <VirtualKeyboard
          targetHint={guideMode === 'heatmap' ? null : tutorialTargetHint}
          pressedCode={pressedCode}
          pressedOutcome={pressedOutcome}
          activeLayer={guideMode === 'heatmap' ? 'normal' : effectiveDisplayLayer}
          keyboardLang={kbLang}
          uiLang={uiLang}
          size={keyboardSize}
          onSizeChange={onUpdateKeyboardSize}
          selectedKeyCode={guideMode === 'explorer' || guideMode === 'heatmap' ? selectedKey.code : null}
          showHands={guideMode === 'heatmap' ? false : showHandOverlay}
          showFingerZones={guideMode === 'heatmap' ? false : showFingerZones}
          heatmapData={guideMode === 'heatmap' ? heatmapSummary.byCode : null}
          tutorialFocusCodes={guideMode === 'heatmap' ? [] : tutorialFocusCodes}
          activeFingerOverride={guideMode === 'heatmap' ? null : activeFingerOverride}
          onKeyInspect={(key) => {
            if (!key.isModifier) {
              setSelectedKey(key);
            }
            if (guideMode === 'tutorial' && !isolatedFinger && activeDrillTarget) {
              const reqMod = activeDrillTarget.modifier || 'none';
              processTutorialInput(
                key.code,
                reqMod === 'shift',
                reqMod === 'altGr'
              );
            }
          }}
        />
      </div>

      {/* Quick Typing Rules Guide */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {km ? '១. ការផ្ញើជើងអក្សរ (Coeng ◌្)' : '1. Subscript Stacking (ជើងអក្សរ)'}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {km ? (
              <>
                ចុច <kbd className="font-mono font-semibold text-slate-800 dark:text-slate-200">J</kbd> (
                <span className="font-khmer">◌្</span>) បន្ទាប់ពីព្យញ្ជនៈគោល រួចចុចព្យញ្ជនៈជើង។ ឧទាហរណ៍៖{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">
                  ខ + ្ + ញ + ុំ (<kbd className="font-mono">,</kbd>) = ខ្ញុំ
                </span>
                ។
              </>
            ) : (
              <>
                Press <kbd className="font-mono font-semibold text-slate-800 dark:text-slate-200">J</kbd> (
                <span className="font-khmer">◌្</span> Coeng) after the base consonant, then type
                the subscript consonant. Example:{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">
                  ខ + ្ + ញ + ុំ (<kbd className="font-mono">,</kbd>) = ខ្ញុំ
                </span>
                .
              </>
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {km ? '២. គ្រាប់ចុចស្រៈផ្សំរហ័ស' : '2. Combined Vowel Keys (ស្រៈផ្សំ)'}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {km ? (
              <>
                ប្លង់ NiDA មានគ្រាប់ចុចវាយរហ័ស៖{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ុំ</span> (
                <kbd className="font-mono">,</kbd>),{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ុះ</span> (
                <kbd className="font-mono">⇧+,</kbd>),{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ោះ</span> (
                <kbd className="font-mono">⇧+;</kbd>),{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌េះ</span> (
                <kbd className="font-mono">⇧+V</kbd>) និង{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ាំ</span> (
                <kbd className="font-mono">⇧+A</kbd>)។
              </>
            ) : (
              <>
                NiDA includes single-key shortcuts for frequent combinations:{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ុំ</span> (
                <kbd className="font-mono">,</kbd>),{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ុះ</span> (
                <kbd className="font-mono">⇧+,</kbd>),{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ោះ</span> (
                <kbd className="font-mono">⇧+;</kbd>),{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌េះ</span> (
                <kbd className="font-mono">⇧+V</kbd>), and{' '}
                <span className="font-khmer font-medium text-slate-800 dark:text-slate-200">◌ាំ</span> (
                <kbd className="font-mono">⇧+A</kbd>).
              </>
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {km ? '៣. គ្រាប់ចុច ប្តូរ (Shift) & ឆ្លាស់ (AltGr)' : '3. Shift & AltGr (ប្តូរ & ឆ្លាស់) Rules'}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {km ? (
              <>
                ប្រើដៃម្ខាងទៀតចុច <kbd className="font-mono font-semibold text-blue-700 dark:text-sky-400">Shift</kbd>{' '}
                សម្រាប់អក្សរពណ៌ខៀវ និងចុច{' '}
                <kbd className="font-mono font-semibold text-rose-700 dark:text-rose-400">AltGr / ឆ្លាស់</kbd>{' '}
                សម្រាប់តួអក្សរពណ៌ក្រហមទាំង ១១៖{' '}
                <span className="font-khmer font-medium text-rose-700 dark:text-rose-400">
                  ឯ ឫ ឦ ឱ ឰ ឩ ឳ × ◌៎ ៖ ◌ៈ
                </span>
                ។
              </>
            ) : (
              <>
                Use opposite-hand Shift for blue glyphs (<span className="font-khmer">គ ញ ព ណ</span>)
                and hold <kbd className="font-mono font-semibold text-rose-700 dark:text-rose-400">Alt / AltGr</kbd> for
                all 11 red glyphs:{' '}
                <span className="font-khmer font-medium text-rose-700 dark:text-rose-400">
                  ឯ ឫ ឦ ឱ ឰ ឩ ឳ × ◌៎ ៖ ◌ៈ
                </span>
                .
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

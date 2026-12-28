import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FINGER_LABELS,
  KHMER_KEYBOARD_ROWS,
  formatKeyHintLabel,
  formatKeycapGlyph,
  getPhysicalKeyFromAsciiChar,
  isEnglishOnlyAsciiChar,
  isPureKhmerInput,
  mapPhysicalKeyToEnglish,
  mapPhysicalKeyToKhmer,
  resolveAutomapImeFallback,
  resolveAutomapKhmerChar,
  resolveKhmerModifiers,
  resolveTypingGameImeInput,
  resolveTypingGameKeyDown,
} from '../data/khmerLayout';
import {
  PRACTICE_CATEGORIES,
  PRACTICE_PARAGRAPH_POOLS,
  PRACTICE_WORD_POOLS,
  TIME_DURATION_OPTIONS,
  WORDS_COUNT_OPTIONS,
  buildParagraphPracticeText,
  buildTimedPracticeText,
  buildWordsPracticeText,
} from '../data/freePractice';
import { LESSONS } from '../data/lessons';
import { PRE_EXAM_SETS } from '../data/preExamSets';
import {
  buildClusterKeystrokeSteps,
  findNextKeystrokeHint,
  formatFeedbackGlyph,
  getAlternativeNiDAHint,
  MULTI_KEY_ALTERNATIVES,
  resolveActiveClusterSteps,
  segmentKhmerClusters,
} from './khmerSegmenter';

test('Lesson 9 (vowels-3) every character resolves to a valid physical key and round-trips', () => {
  const lesson9 = LESSONS.find((l) => l.id === 'vowels-3');
  assert.ok(lesson9, 'Lesson 9 (vowels-3) must exist');

  let i = 0;
  while (i < lesson9.text.length) {
    const rest = lesson9.text.slice(i);
    const prev = i > 0 ? lesson9.text[i - 1] : undefined;
    const hint = findNextKeystrokeHint(rest, prev, 'km', 'km');
    assert.ok(hint, `Missing hint at index ${i}`);
    assert.ok(hint.code.length > 0, `Unmapped key for "${hint.char}" (${hint.codePointHex}) at ${i}`);

    const mapped = mapPhysicalKeyToKhmer(
      hint.code,
      hint.modifier === 'shift',
      hint.modifier === 'altGr'
    );
    assert.equal(
      mapped,
      hint.char,
      `Round-trip mismatch for "${hint.char}" via ${hint.modifier}+${hint.code}`
    );
    i += hint.char.length;
  }
});

test('All 5 NiDA compound vowels map via both single key and 2-key sequential alternative', () => {
  const expectedSingle: Record<string, { code: string; shift: boolean }> = {
    'ាំ': { code: 'KeyA', shift: true },
    'ោះ': { code: 'Semicolon', shift: true },
    'េះ': { code: 'KeyV', shift: true },
    'ុំ': { code: 'Comma', shift: false },
    'ុះ': { code: 'Comma', shift: true },
  };

  for (const [token, single] of Object.entries(expectedSingle)) {
    const singleMapped = mapPhysicalKeyToKhmer(single.code, single.shift, false);
    assert.equal(singleMapped, token, `Single key failed for ${token}`);

    const alt = MULTI_KEY_ALTERNATIVES[token];
    assert.ok(alt, `Alternative mapping missing for ${token}`);
    assert.ok(getAlternativeNiDAHint(token)?.includes('Shift'), `Readable alt hint missing for ${token}`);

    const part1 = mapPhysicalKeyToKhmer(alt.codes[0], alt.shifts[0], false) ?? '';
    const part2 = mapPhysicalKeyToKhmer(alt.codes[1], alt.shifts[1], false) ?? '';
    assert.equal(part1 + part2, token, `Sequential 2-key mapping failed for ${token}`);
  }
});

test('Lesson 9 compound words segment into exact NiDA keystroke steps', () => {
  const kohSteps = buildClusterKeystrokeSteps('កោះ', 'km', 'km');
  assert.equal(kohSteps.length, 2);
  assert.equal(kohSteps[0].hint.code, 'KeyK');
  assert.equal(kohSteps[1].hint.char, 'ោះ');
  assert.equal(kohSteps[1].hint.code, 'Semicolon');
  assert.equal(kohSteps[1].hint.modifier, 'shift');

  const chehSteps = buildClusterKeystrokeSteps('ចេះ', 'km', 'km');
  assert.equal(chehSteps[1].hint.code, 'KeyV');
  assert.equal(chehSteps[1].hint.modifier, 'shift');

  const damSteps = buildClusterKeystrokeSteps('ដាំ', 'km', 'km');
  assert.equal(damSteps[1].hint.code, 'KeyA');
  assert.equal(damSteps[1].hint.modifier, 'shift');

  const chumSteps = buildClusterKeystrokeSteps('ជុំ', 'km', 'km');
  assert.equal(chumSteps[1].hint.code, 'Comma');
  assert.equal(chumSteps[1].hint.modifier, 'none');

  const chuhSteps = buildClusterKeystrokeSteps('ជុះ', 'km', 'km');
  assert.equal(chuhSteps[1].hint.code, 'Comma');
  assert.equal(chuhSteps[1].hint.modifier, 'shift');
});

test('All curriculum lessons (Khmer and English) have 100% mapped, round-tripping keystrokes', () => {
  for (const lesson of LESSONS) {
    const lang = lesson.keyboardLang || 'km';
    let i = 0;
    while (i < lesson.text.length) {
      const rest = lesson.text.slice(i);
      const prev = i > 0 ? lesson.text[i - 1] : undefined;
      const hint = findNextKeystrokeHint(rest, prev, lang, 'km');
      assert.ok(hint, `${lesson.id}: missing hint at ${i}`);
      assert.ok(hint.code.length > 0, `${lesson.id}: unmapped "${hint.char}" (${hint.codePointHex})`);

      const isLatin = /^[A-Za-z0-9]$/.test(hint.char);
      const effectiveLang = lang === 'en' || isLatin ? 'en' : 'km';
      const mapped =
        effectiveLang === 'en'
          ? mapPhysicalKeyToEnglish(hint.code, hint.modifier === 'shift')
          : mapPhysicalKeyToKhmer(hint.code, hint.modifier === 'shift', hint.modifier === 'altGr');
      assert.equal(
        mapped,
        hint.char,
        `${lesson.id}: round-trip mismatch for "${hint.char}" via ${hint.modifier}+${hint.code}`
      );
      i += hint.char.length;
    }

    // Confirm cluster segmentation preserves the exact source string
    const joined = segmentKhmerClusters(lesson.text)
      .map((c) => c.text)
      .join('');
    assert.equal(joined, lesson.text, `${lesson.id}: cluster segmentation altered text`);
  }
});

test('formatFeedbackGlyph uses readable Space label instead of tiny box glyph', () => {
  assert.equal(formatFeedbackGlyph(' '), 'Space');
  assert.equal(formatFeedbackGlyph('\u200B'), 'Space');
  assert.equal(formatFeedbackGlyph('ោះ'), '◌ោះ');
  assert.equal(formatFeedbackGlyph('ក'), 'ក');
});

test('KHMER_KEYBOARD_ROWS has unique codes, valid fingers, and zero duplicate Khmer glyphs', () => {
  const seenCodes = new Set<string>();
  const seenKhmer = new Map<string, string>();
  const validFingers = new Set(Object.keys(FINGER_LABELS));

  for (const row of KHMER_KEYBOARD_ROWS) {
    for (const key of row) {
      assert.equal(seenCodes.has(key.code), false, `Duplicate key code: ${key.code}`);
      seenCodes.add(key.code);
      assert.ok(validFingers.has(key.finger), `Invalid finger "${key.finger}" on ${key.code}`);

      if (key.isModifier || key.code === 'Space') continue;

      for (const layer of ['normal', 'shift', 'altGr'] as const) {
        const val = key[layer];
        if (!val) continue;
        // Skip ASCII digits/symbols that intentionally mirror QWERTY on AltGr or Shift
        if (/^[\x20-\x7E]$/.test(val)) continue;
        const prev = seenKhmer.get(val);
        assert.equal(
          prev,
          undefined,
          `Duplicate Khmer glyph "${val}" on ${key.code}.${layer} (already on ${prev})`
        );
        seenKhmer.set(val, `${key.code}.${layer}`);
      }
    }
  }
});

test('Period key maps strictly to Khmer Khan (។ U+17D4), Bariyoosan (៕ U+17D5), and ASCII period', () => {
  assert.equal(mapPhysicalKeyToKhmer('Period', false, false), '។');
  assert.equal('។'.codePointAt(0), 0x17d4);
  assert.equal(mapPhysicalKeyToKhmer('Period', true, false), '៕');
  assert.equal('៕'.codePointAt(0), 0x17d5);
  assert.equal(mapPhysicalKeyToKhmer('Period', false, true), '.');
  assert.equal(formatKeyHintLabel('Period', '.', 'none'), '. (Period)');
  assert.equal(formatKeyHintLabel('Period', '.', 'shift'), 'Shift + . (Period)');

  const periodHint = findNextKeystrokeHint('។', 'អ', 'km', 'km');
  assert.ok(periodHint);
  assert.equal(periodHint.code, 'Period');
  assert.equal(periodHint.modifier, 'none');
  assert.equal(periodHint.finger, 'right-ring');
});

test('AltGr returns exact glyph for all 11 special Khmer AltGr keys and null for unmapped keys', () => {
  const expectedAltGr: Record<string, string> = {
    KeyE: 'ឯ',
    KeyR: 'ឫ',
    KeyI: 'ឦ',
    KeyO: 'ឱ',
    KeyP: 'ឰ',
    BracketLeft: 'ឩ',
    BracketRight: 'ឳ',
    Backslash: '×',
    Equal: '៎',
    Semicolon: '៖',
    Quote: 'ៈ',
  };
  for (const [code, glyph] of Object.entries(expectedAltGr)) {
    assert.equal(mapPhysicalKeyToKhmer(code, false, true), glyph, `AltGr failed for ${code}`);
  }

  for (const unmapped of ['KeyQ', 'KeyA', 'KeyJ', 'KeyK', 'KeyW', 'KeyS', 'KeyD', 'KeyF']) {
    assert.equal(
      mapPhysicalKeyToKhmer(unmapped, false, true),
      null,
      `AltGr must return null (not fall through) for ${unmapped}`
    );
  }
});

test('Lesson 6 (consonants-3) includes Khmer Khan (។) at exact position and round-trips completely', () => {
  const lesson6 = LESSONS.find((l) => l.id === 'consonants-3');
  assert.ok(lesson6, 'Lesson 6 (consonants-3) must exist');
  assert.equal(lesson6.order, 6);
  const khanIdx = lesson6.text.indexOf('។');
  assert.ok(khanIdx >= 0, 'Lesson 6 must contain ។');
  assert.equal(lesson6.text[khanIdx - 1], 'អ', '។ should immediately follow អ in Lesson 6');

  let i = 0;
  while (i < lesson6.text.length) {
    const rest = lesson6.text.slice(i);
    const prev = i > 0 ? lesson6.text[i - 1] : undefined;
    const hint = findNextKeystrokeHint(rest, prev, 'km', 'km');
    assert.ok(hint, `Missing hint at ${i}`);
    const mapped = mapPhysicalKeyToKhmer(
      hint.code,
      hint.modifier === 'shift',
      hint.modifier === 'altGr'
    );
    assert.equal(mapped, hint.char, `Lesson 6 round-trip failed at ${i} (${hint.char})`);
    i += hint.char.length;
  }
});

test('All curriculum lessons have unique sequential order numbers (1..N) and valid focusKeys', () => {
  LESSONS.forEach((lesson, idx) => {
    assert.equal(
      lesson.order,
      idx + 1,
      `${lesson.id}: expected order ${idx + 1}, got ${lesson.order}`
    );
    const lowerText = lesson.text.toLowerCase();
    for (const key of lesson.focusKeys) {
      const found = /^[A-Za-z]+$/.test(key)
        ? lowerText.includes(key.toLowerCase())
        : lesson.text.includes(key);
      assert.ok(found, `${lesson.id}: focusKey "${key}" not found in lesson text`);
    }
  });
});

test('resolveActiveClusterSteps expands compound NiDA step when student types 2-key alternative (កោះ)', () => {
  // Before typing O: single-key Shift+; step
  const beforeO = resolveActiveClusterSteps('កោះ', 1, 'km', 'km');
  assert.equal(beforeO.length, 2);
  assert.equal(beforeO[0].status, 'done');
  assert.equal(beforeO[0].hint.code, 'KeyK');
  assert.equal(beforeO[1].status, 'current');
  assert.equal(beforeO[1].hint.char, 'ោះ');
  assert.equal(beforeO[1].hint.code, 'Semicolon');
  assert.equal(beforeO[1].hint.modifier, 'shift');

  // After typing O (localCursor === 2): splits ោះ into ◌ោ (done) + ◌ះ (current, Shift+H)
  const afterO = resolveActiveClusterSteps('កោះ', 2, 'km', 'km');
  assert.equal(afterO.length, 3);
  assert.equal(afterO[0].status, 'done');
  assert.equal(afterO[0].hint.code, 'KeyK');
  assert.equal(afterO[1].status, 'done');
  assert.equal(afterO[1].hint.char, 'ោ');
  assert.equal(afterO[1].hint.code, 'KeyO');
  assert.equal(afterO[2].status, 'current');
  assert.equal(afterO[2].hint.char, 'ះ');
  assert.equal(afterO[2].hint.code, 'KeyH');
  assert.equal(afterO[2].hint.modifier, 'shift');

  // Same split behavior verified for ចេះ (KeyE + Shift+KeyH) and ដាំ (KeyA + Shift+KeyM)
  const afterE = resolveActiveClusterSteps('ចេះ', 2, 'km', 'km');
  assert.equal(afterE.length, 3);
  assert.equal(afterE[1].hint.code, 'KeyE');
  assert.equal(afterE[2].hint.code, 'KeyH');
  assert.equal(afterE[2].hint.modifier, 'shift');

  const afterA = resolveActiveClusterSteps('ដាំ', 2, 'km', 'km');
  assert.equal(afterA.length, 3);
  assert.equal(afterA[1].hint.code, 'KeyA');
  assert.equal(afterA[2].hint.code, 'KeyM');
  assert.equal(afterA[2].hint.modifier, 'shift');
});

test('All 5 keyboard rows balance cleanly to 15.0 flex width units', () => {
  const WIDTH_NUM: Record<string, number> = {
    '1': 1,
    '1.25': 1.25,
    '1.5': 1.5,
    '1.75': 1.75,
    '2': 2,
    '2.25': 2.25,
    '2.75': 2.75,
    space: 9,
  };

  assert.equal(KHMER_KEYBOARD_ROWS.length, 5);
  KHMER_KEYBOARD_ROWS.forEach((row, idx) => {
    const sum = row.reduce((acc, k) => acc + WIDTH_NUM[k.width || '1'], 0);
    assert.equal(sum, 15, `Row ${idx + 1} width sum expected 15, got ${sum}`);
  });
});

test('All PRE_EXAM_SETS passages resolve 100% of characters and round-trip cleanly', () => {
  for (const exam of PRE_EXAM_SETS) {
    let i = 0;
    while (i < exam.text.length) {
      const rest = exam.text.slice(i);
      const prev = i > 0 ? exam.text[i - 1] : undefined;
      const hint = findNextKeystrokeHint(rest, prev, exam.keyboardLang, 'km');
      assert.ok(hint, `${exam.id}: missing hint at ${i}`);
      assert.ok(hint.code.length > 0, `${exam.id}: unmapped "${hint.char}" (${hint.codePointHex})`);

      const isLatin = /^[A-Za-z0-9]$/.test(hint.char);
      const effectiveLang = exam.keyboardLang === 'en' || isLatin ? 'en' : 'km';
      const mapped =
        effectiveLang === 'en'
          ? mapPhysicalKeyToEnglish(hint.code, hint.modifier === 'shift')
          : mapPhysicalKeyToKhmer(hint.code, hint.modifier === 'shift', hint.modifier === 'altGr');
      assert.equal(mapped, hint.char, `${exam.id}: round-trip mismatch for "${hint.char}"`);
      i += hint.char.length;
    }
  }
});

test('Expanded curriculum contains 100 lessons across Khmer and English', () => {
  assert.equal(LESSONS.length, 100, `Expected 100 lessons, found ${LESSONS.length}`);
  const kmCount = LESSONS.filter((l) => l.keyboardLang !== 'en').length;
  const enCount = LESSONS.filter((l) => l.keyboardLang === 'en').length;
  assert.ok(kmCount >= 55, `Expected plenty of Khmer lessons, got ${kmCount}`);
  assert.ok(enCount >= 35, `Expected plenty of English lessons, got ${enCount}`);
});

test('Lesson 10 (vowels-4) កោះ and resolveKhmerModifiers handle Shift+;, Shift+Alt+;, and dropped shiftKey :', () => {
  const lesson10 = LESSONS.find((l) => l.id === 'vowels-4');
  assert.ok(lesson10, 'Lesson 10 (vowels-4) must exist');
  assert.equal(lesson10.order, 10);
  assert.ok(lesson10.text.includes('កោះ'), 'Lesson 10 must contain កោះ');
  assert.equal(formatKeycapGlyph('ោះ'), '◌ោះ');
  assert.equal(Array.from(formatKeycapGlyph('ោះ')).length, 3);

  // Normal Shift+; -> ោះ
  const normalShift = resolveKhmerModifiers({
    code: 'Semicolon',
    key: ':',
    shiftKey: true,
    altKey: false,
  });
  assert.deepEqual(normalShift, { effectiveShift: true, effectiveAltGr: false });
  assert.equal(mapPhysicalKeyToKhmer('Semicolon', normalShift.effectiveShift, normalShift.effectiveAltGr), 'ោះ');

  // Windows Alt+Shift lingering while pressing Shift+; must still produce ោះ, not ៖
  const shiftWithAlt = resolveKhmerModifiers({
    code: 'Semicolon',
    key: ':',
    shiftKey: true,
    altKey: true,
  });
  assert.deepEqual(shiftWithAlt, { effectiveShift: true, effectiveAltGr: false });
  assert.equal(mapPhysicalKeyToKhmer('Semicolon', shiftWithAlt.effectiveShift, shiftWithAlt.effectiveAltGr), 'ោះ');

  // Virtual/remote keyboard emitting ":" on Semicolon without shiftKey must still produce ោះ
  const droppedShift = resolveKhmerModifiers({
    code: 'Semicolon',
    key: ':',
    shiftKey: false,
    altKey: false,
  });
  assert.deepEqual(droppedShift, { effectiveShift: true, effectiveAltGr: false });
  assert.equal(mapPhysicalKeyToKhmer('Semicolon', droppedShift.effectiveShift, droppedShift.effectiveAltGr), 'ោះ');

  // Real AltGr+; (without Shift) must still produce ៖
  const realAltGr = resolveKhmerModifiers({
    code: 'Semicolon',
    key: ';',
    shiftKey: false,
    altKey: true,
    altGraphState: true,
  });
  assert.deepEqual(realAltGr, { effectiveShift: false, effectiveAltGr: true });
  assert.equal(mapPhysicalKeyToKhmer('Semicolon', realAltGr.effectiveShift, realAltGr.effectiveAltGr), '៖');

  // Verify every single character of Lesson 10 round-trips cleanly
  let i = 0;
  while (i < lesson10.text.length) {
    const rest = lesson10.text.slice(i);
    const prev = i > 0 ? lesson10.text[i - 1] : undefined;
    const hint = findNextKeystrokeHint(rest, prev, 'km', 'km');
    assert.ok(hint, `Missing hint at index ${i}`);
    assert.equal(
      mapPhysicalKeyToKhmer(hint.code, hint.modifier === 'shift', hint.modifier === 'altGr'),
      hint.char,
      `Lesson 10 round-trip mismatch for "${hint.char}" at ${i}`
    );
    i += hint.char.length;
  }
});

test('Lessons 17, 18, 19, and 22 Khmer Khan (។) and resolveAutomapKhmerChar handle OS Khmer key, latched AltGr, and real AltGr cleanly', () => {
  for (const order of [17, 18, 19, 22]) {
    const lesson = LESSONS.find((l) => l.order === order);
    assert.ok(lesson, `Lesson ${order} must exist`);
    assert.ok(lesson.text.includes('។'), `Lesson ${order} must include ។`);
    const hint = findNextKeystrokeHint('។', lesson.text[lesson.text.indexOf('។') - 1], 'km', 'km');
    assert.ok(hint, `Lesson ${order}: missing hint for ។`);
    assert.equal(hint.code, 'Period');
    assert.equal(hint.modifier, 'none');
    assert.equal(hint.finger, 'right-ring');
  }

  assert.equal(isPureKhmerInput('។'), true);
  assert.equal(isPureKhmerInput('៕'), true);
  assert.equal(isPureKhmerInput('.'), false);

  // OS Khmer keyboard emits ។ even if Alt/AltGr is latched from switching layouts or typing ៈ / ឫ
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Period',
      key: '។',
      effectiveShift: false,
      altGrActive: true,
      altGraphState: true,
      expectedChar: '។',
    }),
    '។'
  );

  // Sticky non-AltGraph Alt on Period (.) while expecting ។ still resolves to ។
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Period',
      key: '.',
      effectiveShift: false,
      altGrActive: true,
      altGraphState: false,
      expectedChar: '។',
    }),
    '។'
  );

  // Even a latched AltGraph on Period (.) resolves to ។ when the Khmer prompt expects ។
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Period',
      key: '.',
      effectiveShift: false,
      altGrActive: true,
      altGraphState: true,
      expectedChar: '។',
    }),
    '។'
  );

  // Intentional real AltGr + . returns ASCII "." outside a ។ target (e.g. KeyboardMapView or ASCII ".")
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Period',
      key: '.',
      effectiveShift: false,
      altGrActive: true,
      altGraphState: true,
      expectedChar: '.',
    }),
    '.'
  );

  // Shift + Period still returns ៕ (not silently turned into ។)
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Period',
      key: '>',
      effectiveShift: true,
      altGrActive: false,
      altGraphState: false,
      expectedChar: '។',
    }),
    '៕'
  );
});

test('Lesson 20 (diacritics-4) ចេះ handles latched AltGraph after ៖, dropped shiftKey, truncated Shift+V ligature, and «/»', () => {
  const lesson20 = LESSONS.find((l) => l.id === 'diacritics-4');
  assert.ok(lesson20, 'Lesson 20 (diacritics-4) must exist');
  assert.equal(lesson20.order, 20);
  assert.ok(lesson20.text.includes('«ចេះ'), 'Lesson 20 must include «ចេះ');

  // Latched AltGraph after typing ៖ (AltGr+;) must NOT swallow Shift+V (េះ)
  const shiftVWithLatchedAltGr = resolveKhmerModifiers({
    code: 'KeyV',
    key: 'V',
    shiftKey: true,
    altKey: true,
    altGraphState: true,
    capsLockState: false,
  });
  assert.deepEqual(shiftVWithLatchedAltGr, { effectiveShift: true, effectiveAltGr: false });
  assert.equal(
    mapPhysicalKeyToKhmer('KeyV', shiftVWithLatchedAltGr.effectiveShift, shiftVWithLatchedAltGr.effectiveAltGr),
    'េះ'
  );

  // Virtual/remote keyboard emitting uppercase "V" without shiftKey (CapsLock OFF) -> Shift+V (េះ)
  const droppedShiftV = resolveKhmerModifiers({
    code: 'KeyV',
    key: 'V',
    shiftKey: false,
    altKey: false,
    capsLockState: false,
  });
  assert.deepEqual(droppedShiftV, { effectiveShift: true, effectiveAltGr: false });
  assert.equal(mapPhysicalKeyToKhmer('KeyV', droppedShiftV.effectiveShift, droppedShiftV.effectiveAltGr), 'េះ');

  // CapsLock ON with shiftKey false stays normal key (វ)
  const capsLockV = resolveKhmerModifiers({
    code: 'KeyV',
    key: 'V',
    shiftKey: false,
    altKey: false,
    capsLockState: true,
  });
  assert.deepEqual(capsLockV, { effectiveShift: false, effectiveAltGr: false });
  assert.equal(mapPhysicalKeyToKhmer('KeyV', capsLockV.effectiveShift, capsLockV.effectiveAltGr), 'វ');

  // Truncated OS ligature event on Shift+V emitting only "េ" while "េះ" is expected expands to "េះ"
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'KeyV',
      key: 'េ',
      effectiveShift: true,
      altGrActive: false,
      remainingTarget: 'េះមកពីរៀន',
    }),
    'េះ'
  );

  // Pressing KeyE (េ) for the 2-key E + Shift+H alternative stays single "េ"
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'KeyE',
      key: 'េ',
      effectiveShift: false,
      altGrActive: false,
      remainingTarget: 'េះមកពីរៀន',
    }),
    'េ'
  );

  // OS-emitted Khmer guillemets « and » are honored even if AltGr is latched after ៖
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Backquote',
      key: '«',
      effectiveShift: false,
      altGrActive: true,
      altGraphState: true,
      expectedChar: '«',
    }),
    '«'
  );
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Backquote',
      key: '»',
      effectiveShift: true,
      altGrActive: false,
      altGraphState: false,
      expectedChar: '»',
    }),
    '»'
  );
});

test('resolveAutomapImeFallback and non-US Period inputs map "." to Khmer Khan (។) across all lessons', () => {
  // Mobile / touch / composing IME delivering "." via onChange/compositionend resolves to "។"
  assert.equal(resolveAutomapImeFallback('.', '។', '។ '), '។');
  assert.equal(resolveAutomapImeFallback('.', 'ក', 'កោះ'), '។');
  assert.equal(resolveAutomapImeFallback('>', '៕', '៕'), '៕');
  assert.equal(resolveAutomapImeFallback('។', '។', '។ '), '។');

  // Non-US physical keyboards (e.g. AZERTY Shift+;) emitting "." while expecting "។" still resolve to "។"
  assert.equal(
    resolveAutomapKhmerChar({
      code: 'Semicolon',
      key: '.',
      effectiveShift: true,
      altGrActive: false,
      altGraphState: false,
      expectedChar: '។',
      remainingTarget: '។ សូមអរគុណ',
    }),
    '។'
  );

  // Every lesson containing ។ (all 47) resolves ។ to Period (.)
  const lessonsWithKhan = LESSONS.filter((l) => l.text.includes('។'));
  assert.ok(lessonsWithKhan.length >= 45, 'Expected all 45+ Khmer lessons with ។');
  for (const lesson of lessonsWithKhan) {
    const pos = lesson.text.indexOf('។');
    const hint = findNextKeystrokeHint(
      lesson.text.slice(pos),
      pos > 0 ? lesson.text[pos - 1] : undefined,
      lesson.keyboardLang || 'km',
      'km'
    );
    assert.ok(hint, `${lesson.id}: missing hint for ។`);
    assert.equal(hint.code, 'Period', `${lesson.id}: expected Period key for ។`);
    assert.equal(hint.modifier, 'none', `${lesson.id}: expected no modifier for ។`);
  }
});

test('All 95 printable ASCII characters and every Khmer NiDA keycap layer round-trip cleanly', () => {
  for (let codePoint = 0x20; codePoint <= 0x7e; codePoint++) {
    const ch = String.fromCharCode(codePoint);
    const lookup = getPhysicalKeyFromAsciiChar(ch);
    assert.ok(lookup, `Missing physical key lookup for ASCII ${JSON.stringify(ch)}`);
    const mapped = mapPhysicalKeyToEnglish(lookup.code, lookup.shift);
    assert.equal(mapped, ch, `ASCII round-trip failed for ${JSON.stringify(ch)}`);
  }

  for (const row of KHMER_KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.isModifier) continue;
      for (const [mod, glyph] of [
        ['none', key.normal],
        ['shift', key.shift],
        ['altGr', key.altGr],
      ] as const) {
        if (!glyph) continue;
        const resolved = mapPhysicalKeyToKhmer(
          key.code,
          mod === 'shift',
          mod === 'altGr'
        );
        assert.equal(
          resolved,
          glyph,
          `Khmer mapping mismatch on ${key.code} (${mod})`
        );
      }
    }
  }
});

test('isEnglishOnlyAsciiChar separates English-only ASCII symbols from shared Khmer NiDA symbols', () => {
  for (const ch of ['@', '#', '$', '^', '&', '*', '_', '+', '{', '}', '|', ';', ':', "'", '<', '>', '[', ']', '\\', '`']) {
    assert.equal(isEnglishOnlyAsciiChar(ch), true, `Expected ${ch} to route to English keyboard`);
  }
  for (const ch of ['!', '"', '%', '(', ')', '=', '?', '-', ',', '.', '/', '~']) {
    assert.equal(isEnglishOnlyAsciiChar(ch), false, `Expected ${ch} to stay valid on Khmer NiDA`);
  }
});

test('resolveKhmerModifiers infers Shift for unambiguous Khmer shifted glyphs without breaking unshifted Equal', () => {
  assert.deepEqual(
    resolveKhmerModifiers({
      code: 'KeyK',
      key: 'គ',
      shiftKey: false,
      altKey: false,
      capsLockState: true,
    }),
    { effectiveShift: true, effectiveAltGr: false }
  );
  assert.deepEqual(
    resolveKhmerModifiers({
      code: 'Semicolon',
      key: 'ោះ',
      shiftKey: false,
      altKey: false,
      capsLockState: false,
    }),
    { effectiveShift: true, effectiveAltGr: false }
  );
  // Plain US-QWERTY '=' on Equal key (without Shift) must stay unshifted -> 'ឲ', NOT '='
  assert.deepEqual(
    resolveKhmerModifiers({
      code: 'Equal',
      key: '=',
      shiftKey: false,
      altKey: false,
      capsLockState: false,
    }),
    { effectiveShift: false, effectiveAltGr: false }
  );
});

test('Shared Arcade keydown and IME resolvers handle compound Khmer vowels, Space, AltGr, and CapsLock', () => {
  // Compound vowel ោះ in "ហោះ" with latched AltGr and CapsLock ON
  const hitOah = resolveTypingGameKeyDown({
    code: 'Semicolon',
    key: ':',
    shiftKey: true,
    altKey: true,
    ctrlKey: false,
    metaKey: false,
    altGraphState: true,
    capsLockState: true,
    inputMode: 'automap',
    language: 'km',
    expectedChar: 'ោ',
    candidateTargets: ['ោះ'],
  });
  assert.equal(hitOah, 'ោះ');

  // Truncated OS event emitting 'េ' while 'េះ' is expected in automap
  const hitEh = resolveTypingGameKeyDown({
    code: 'KeyV',
    key: 'េ',
    shiftKey: true,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    inputMode: 'automap',
    language: 'km',
    expectedChar: 'េ',
    candidateTargets: ['េះ', 'កា'],
  });
  assert.equal(hitEh, 'េះ');

  // Space always normalizes to ' ' even if OS Khmer sends zero-width space \u200B
  const hitSpace = resolveTypingGameKeyDown({
    code: 'Space',
    key: '\u200B',
    shiftKey: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    inputMode: 'automap',
    language: 'km',
  });
  assert.equal(hitSpace, ' ');

  // Ctrl+R shortcut must be ignored (return null)
  assert.equal(
    resolveTypingGameKeyDown({
      code: 'KeyR',
      key: 'r',
      shiftKey: false,
      altKey: false,
      ctrlKey: true,
      metaKey: false,
      inputMode: 'automap',
      language: 'km',
    }),
    null
  );

  // Mobile/virtual IME fallback expands ASCII 'A' -> 'ាំ' when matching 'កម្លាំង'
  assert.equal(
    resolveTypingGameImeInput({
      value: 'A',
      inputMode: 'automap',
      language: 'km',
      expectedChar: 'ា',
      candidateTargets: ['ាំ'],
    }),
    'ាំ'
  );
});

test('Words, Paragraph, and Time free-practice pools map 100% cleanly across all categories', () => {
  for (const cat of PRACTICE_CATEGORIES) {
    const lang = cat.language;
    const allTexts = [
      ...PRACTICE_WORD_POOLS[cat.id],
      ...PRACTICE_PARAGRAPH_POOLS[cat.id],
    ];
    for (const sample of allTexts) {
      let i = 0;
      while (i < sample.length) {
        const prev = i > 0 ? sample[i - 1] : undefined;
        const hint = findNextKeystrokeHint(sample.slice(i), prev, lang, 'km');
        assert.ok(hint && hint.code, `Unmapped char in ${cat.id} sample "${sample}" at ${i}`);
        const produced =
          lang === 'en'
            ? mapPhysicalKeyToEnglish(hint.code, hint.modifier === 'shift')
            : mapPhysicalKeyToKhmer(hint.code, hint.modifier === 'shift', hint.modifier === 'altGr');
        assert.equal(produced, hint.char, `Round-trip mismatch in ${cat.id} "${sample}" at ${i}`);
        i += hint.char.length;
      }
    }

    for (const count of WORDS_COUNT_OPTIONS) {
      const builtWords = buildWordsPracticeText(cat.id, count);
      const tokens = builtWords.split(' ');
      assert.equal(tokens.length, count, `Expected ${count} words for ${cat.id}`);
      for (let idx = 1; idx < tokens.length; idx++) {
        assert.notEqual(tokens[idx], tokens[idx - 1], `Adjacent duplicate word in ${cat.id}`);
      }
    }

    const p1 = buildParagraphPracticeText(cat.id);
    const p2 = buildParagraphPracticeText(cat.id, p1);
    assert.ok(p1.length > 40);
    assert.notEqual(p2, p1);

    for (const sec of TIME_DURATION_OPTIONS) {
      const timedText = buildTimedPracticeText(cat.id, sec);
      assert.ok(timedText.split(' ').length >= 90);
    }
  }
});




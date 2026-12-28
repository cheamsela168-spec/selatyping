import assert from 'node:assert/strict';
import test from 'node:test';
import { mapPhysicalKeyToEnglish, mapPhysicalKeyToKhmer } from '../data/khmerLayout';
import { findNextKeystrokeHint } from './khmerSegmenter';
import {
  advanceAttackGauge,
  advanceToNextRound,
  applyWordStrike,
  applyWrongKeystroke,
  createInitialMatchState,
  getWordPool,
  KUN_KHMER_RIVALS,
  KUN_KHMER_ROUND1_CHARS_EN,
  KUN_KHMER_ROUND1_CHARS_KM,
  KUN_KHMER_WORDS_EN,
  KUN_KHMER_WORDS_KM,
  pickNextStrikeWord,
} from './kunKhmerEngine';

test('All 3 Kun Khmer rivals escalate in HP, attack speed, and damage', () => {
  assert.equal(KUN_KHMER_RIVALS.length, 3);
  for (let i = 1; i < KUN_KHMER_RIVALS.length; i++) {
    assert.ok(KUN_KHMER_RIVALS[i].maxHp > KUN_KHMER_RIVALS[i - 1].maxHp);
    assert.ok(KUN_KHMER_RIVALS[i].attackSec < KUN_KHMER_RIVALS[i - 1].attackSec);
    assert.ok(KUN_KHMER_RIVALS[i].attackDamage > KUN_KHMER_RIVALS[i - 1].attackDamage);
  }
});

test('Every Kun Khmer and English boxing word maps 100% to valid round-tripping keystrokes', () => {
  for (const item of KUN_KHMER_WORDS_KM) {
    let i = 0;
    while (i < item.word.length) {
      const rest = item.word.slice(i);
      const prev = i > 0 ? item.word[i - 1] : undefined;
      const hint = findNextKeystrokeHint(rest, prev, 'km', 'km');
      assert.ok(hint && hint.code, `Unmapped Khmer char in "${item.word}" at ${i}`);
      const mapped = mapPhysicalKeyToKhmer(
        hint.code,
        hint.modifier === 'shift',
        hint.modifier === 'altGr'
      );
      assert.equal(mapped, hint.char, `Round-trip mismatch in "${item.word}" at ${i}`);
      i += hint.char.length;
    }
  }

  for (const item of KUN_KHMER_WORDS_EN) {
    for (let i = 0; i < item.word.length; i++) {
      const hint = findNextKeystrokeHint(item.word.slice(i), i > 0 ? item.word[i - 1] : undefined, 'en', 'en');
      assert.ok(hint && hint.code, `Unmapped English char in "${item.word}" at ${i}`);
      const mapped = mapPhysicalKeyToEnglish(hint.code, hint.modifier === 'shift');
      assert.equal(mapped, hint.char);
    }
  }
});

test('applyWordStrike deals damage, staggers rival, builds spirit, and triggers Golden Special at 100%', () => {
  let state = createInitialMatchState('khmer', 'PLAYING');
  state.attackPct = 70;
  const word = { word: 'កែង', move: 'elbow' as const, baseDamage: 24, lang: 'km' as const };

  const strike1 = applyWordStrike(state, word);
  assert.equal(strike1.isSpecial, false);
  assert.equal(strike1.move, 'elbow');
  assert.ok(strike1.damage > 24);
  assert.ok(strike1.state.rivalHp < state.rivalHp);
  assert.ok(strike1.state.attackPct < 70, 'Strike should push back rival attack gauge');
  assert.ok(strike1.state.spiritPct > 0);
  assert.equal(strike1.state.combo, 1);

  // Ready Golden Special
  const charged = { ...strike1.state, spiritPct: 100, attackPct: 90 };
  const special = applyWordStrike(charged, word);
  assert.equal(special.isSpecial, true);
  assert.equal(special.move, 'special');
  assert.equal(special.state.spiritPct, 0);
  assert.ok(special.damage > strike1.damage);
  assert.ok(special.pointsEarned > strike1.pointsEarned);
});

test('KO progression advances through all 3 rounds and finishes with VICTORY', () => {
  let state = createInitialMatchState('khmer', 'PLAYING');
  const finisher = { word: 'គុនខ្មែរ', move: 'knee' as const, baseDamage: 500, lang: 'km' as const };

  // KO Round 1 -> ROUND_KO
  const ko1 = applyWordStrike(state, finisher);
  assert.equal(ko1.isKo, true);
  assert.equal(ko1.state.phase, 'ROUND_KO');
  assert.equal(ko1.state.knockouts, 1);

  // Advance to Round 2
  const r2 = advanceToNextRound(ko1.state);
  assert.equal(r2.phase, 'PLAYING');
  assert.equal(r2.rivalIndex, 1);
  assert.equal(r2.rivalHp, KUN_KHMER_RIVALS[1].maxHp);

  // KO Round 2 -> Round 3
  const ko2 = applyWordStrike(r2, finisher);
  assert.equal(ko2.state.phase, 'ROUND_KO');
  const r3 = advanceToNextRound(ko2.state);
  assert.equal(r3.rivalIndex, 2);

  // KO Round 3 Champion -> VICTORY
  const ko3 = applyWordStrike(r3, finisher);
  assert.equal(ko3.state.phase, 'VICTORY');
  assert.equal(ko3.state.knockouts, 3);
});

test('advanceAttackGauge triggers rival strike and DEFEAT when player HP hits 0', () => {
  let state = createInitialMatchState('english', 'PLAYING');
  state.attackPct = 95;
  state.playerHp = 12;

  const tick1 = advanceAttackGauge(state, 0.25, 1);
  assert.equal(tick1.rivalAttacked, false);
  const tick = advanceAttackGauge(tick1.state, 0.25, 1);
  assert.equal(tick.rivalAttacked, true);
  assert.equal(tick.damageTaken, KUN_KHMER_RIVALS[0].attackDamage);
  assert.equal(tick.state.playerHp, 0);
  assert.equal(tick.state.phase, 'DEFEAT');
  assert.equal(tick.state.combo, 0);
});

test('applyWrongKeystroke resets combo, increments misses, and advances rival gauge slightly', () => {
  const initial = { ...createInitialMatchState('khmer', 'PLAYING'), combo: 5, attackPct: 20 };
  const after = applyWrongKeystroke(initial);
  assert.equal(after.combo, 0);
  assert.equal(after.misses, 1);
  assert.ok(after.attackPct > 20);
});

test('pickNextStrikeWord avoids repeating the previous word when alternatives exist', () => {
  for (let i = 0; i < 20; i++) {
    const next = pickNextStrikeWord('khmer', 'កែង', Math.random, 1);
    assert.notEqual(next.word, 'កែង');
  }
  for (let i = 0; i < 20; i++) {
    const nextR1 = pickNextStrikeWord('khmer', 'ស', Math.random, 0);
    assert.notEqual(nextR1.word, 'ស');
    assert.equal(nextR1.word.length, 1);
  }
});

test('Round 1 Kun Khmer & English pools are 1-character drills including ស ដ ថ ង ្ ក ល and round-trip 100%', () => {
  const expectedHomeKeys = ['ស', 'ដ', 'ថ', 'ង', '្', 'ក', 'ល'];
  const r1KmWords = KUN_KHMER_ROUND1_CHARS_KM.map((item) => item.word);
  for (const ch of expectedHomeKeys) {
    assert.ok(r1KmWords.includes(ch), `Expected Round 1 Khmer pool to include "${ch}"`);
  }

  for (const item of KUN_KHMER_ROUND1_CHARS_KM) {
    assert.equal(item.word.length, 1, `Round 1 item "${item.word}" must be a single character`);
    const hint = findNextKeystrokeHint(item.word, undefined, 'km', 'km');
    assert.ok(hint && hint.code, `Unmapped Round 1 Khmer char "${item.word}"`);
    const mapped = mapPhysicalKeyToKhmer(
      hint.code,
      hint.modifier === 'shift',
      hint.modifier === 'altGr'
    );
    assert.equal(mapped, item.word, `Round-trip mismatch for Round 1 char "${item.word}"`);
  }

  for (const item of KUN_KHMER_ROUND1_CHARS_EN) {
    assert.equal(item.word.length, 1);
    const hint = findNextKeystrokeHint(item.word, undefined, 'en', 'en');
    assert.ok(hint && hint.code);
    assert.equal(mapPhysicalKeyToEnglish(hint.code, hint.modifier === 'shift'), item.word);
  }

  for (const mode of ['khmer', 'english', 'bilingual'] as const) {
    const r1 = getWordPool(mode, 0);
    const r2 = getWordPool(mode, 1);
    const r3 = getWordPool(mode, 2);
    assert.ok(r1.length > 0 && r1.every((item) => item.word.length === 1));
    assert.ok(r2.length > 0 && r2.every((item) => item.word.length >= 2));
    assert.ok(r3.length > 0 && r3.every((item) => item.word.length >= 5));
  }
});

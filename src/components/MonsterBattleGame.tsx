import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Heart, Keyboard, Play, RotateCcw, Swords, Trophy } from 'lucide-react';
import { resolveTypingGameImeInput, resolveTypingGameKeyDown } from '../data/khmerLayout';
import { InputMode, KhmerFontStyle, SessionResult, SoundProfile, UiLanguage } from '../types/typing';
import { fireDailyGoalConfetti } from '../utils/confetti';
import { findNextKeystrokeHint, formatStandaloneGlyph } from '../utils/khmerSegmenter';
import { playKeySound } from '../utils/sound';

type PoolMode = 'khmer' | 'english';

interface BossDef {
  id: string;
  emoji: string;
  nameKm: string;
  nameEn: string;
  maxHp: number;
  attackSec: number;
  gradient: string;
}

const BOSSES: BossDef[] = [
  {
    id: 'cyber-dragon',
    emoji: '🐲',
    nameKm: 'នាគបិសាចបច្ចេកវិទ្យា',
    nameEn: 'Cyber Dragon',
    maxHp: 120,
    attackSec: 6.5,
    gradient: 'from-rose-950 via-purple-950 to-slate-950',
  },
  {
    id: 'shadow-giant',
    emoji: '🗿',
    nameKm: 'យក្សស្រមោលអន្ធកាល',
    nameEn: 'Shadow Giant',
    maxHp: 160,
    attackSec: 5.5,
    gradient: 'from-slate-900 via-indigo-950 to-slate-950',
  },
  {
    id: 'mecha-commander',
    emoji: '🤖',
    nameKm: 'មេបញ្ជាការម៉ាស៊ីន',
    nameEn: 'Mecha Commander',
    maxHp: 200,
    attackSec: 4.8,
    gradient: 'from-cyan-950 via-slate-900 to-rose-950',
  },
];

const KHMER_SPELLS = [
  'ហនុមាន', 'គ្រុឌ', 'យក្ស', 'នាគ', 'មន្តអាគម', 'ដាវទិព្វ', 'រន្ទះ', 'ភ្លើង',
  'អង្គរ', 'កម្លាំង', 'ជ័យជំនះ', 'ក្លាហាន', 'ការពារ', 'ពន្លឺ', 'ថាមពល', 'ខ្យល់',
  'ព្រះខ័ន', 'វិរៈជន', 'ស្អាត', 'លឿន',
];

const ENGLISH_SPELLS = [
  'hanuman', 'garuda', 'yaksha', 'naga', 'thunder', 'blade', 'flame', 'strike',
  'shield', 'power', 'shadow', 'spirit', 'dragon', 'magic', 'crush', 'slash',
  'valor', 'storm', 'light', 'titan',
];

interface MonsterBattleGameProps {
  uiLang: UiLanguage;
  khmerFont: KhmerFontStyle;
  inputMode: InputMode;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  highScore: number;
  speedMultiplier?: number;
  onComplete: (
    session: SessionResult,
    charUpdates: Record<string, { hits: number; misses: number }>,
    score: number
  ) => void;
}

export const MonsterBattleGame: React.FC<MonsterBattleGameProps> = ({
  uiLang,
  khmerFont,
  inputMode,
  soundEnabled,
  soundProfile,
  highScore,
  speedMultiplier = 1,
  onComplete,
}) => {
  const km = uiLang === 'km';
  const khmerFontClass =
    khmerFont === 'kantumruy'
      ? 'font-khmer-ui'
      : khmerFont === 'serif'
      ? 'font-khmer-serif'
      : 'font-khmer';

  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'WIN' | 'LOSE'>('MENU');
  const [poolMode, setPoolMode] = useState<PoolMode>('khmer');
  const [bossIndex, setBossIndex] = useState(0);
  const [bossHp, setBossHp] = useState(BOSSES[0].maxHp);
  const [playerHp, setPlayerHp] = useState(100);
  const [attackPct, setAttackPct] = useState(0); // 0..100
  const [spellWord, setSpellWord] = useState('');
  const [typedCount, setTypedCount] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [hitFlash, setHitFlash] = useState<'boss' | 'player' | null>(null);
  const [dmgText, setDmgText] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bossIdxRef = useRef(0);
  const bossHpRef = useRef(BOSSES[0].maxHp);
  const playerHpRef = useRef(100);
  const attackPctRef = useRef(0);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const phaseRef = useRef<'MENU' | 'PLAYING' | 'WIN' | 'LOSE'>('MENU');
  const startedAtRef = useRef(0);
  const charStatsRef = useRef<Record<string, { hits: number; misses: number }>>({});
  const spellWordRef = useRef('');
  const typedCountRef = useRef(0);
  const isComposingRef = useRef(false);
  const compositionHandledRef = useRef(false);
  const lastProcessHandledRef = useRef<{ text: string; at: number } | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const pickSpell = useCallback(
    (avoid?: string) => {
      const list = poolMode === 'khmer' ? KHMER_SPELLS : ENGLISH_SPELLS;
      let next = list[Math.floor(Math.random() * list.length)];
      for (let i = 0; i < 6 && next === avoid; i++) {
        next = list[Math.floor(Math.random() * list.length)];
      }
      return next;
    },
    [poolMode]
  );

  const finishBattle = useCallback(
    (result: 'WIN' | 'LOSE') => {
      if (phaseRef.current !== 'PLAYING') return;
      phaseRef.current = result;
      setPhase(result);

      const now = Date.now();
      const secs = Math.max(1, Math.round((now - startedAtRef.current) / 1000));
      const mins = Math.max(secs / 60, 1 / 60);
      const total = hitsRef.current + missesRef.current;
      const accuracy = total === 0 ? 100 : Math.round((hitsRef.current / total) * 100);

      if (result === 'WIN') {
        scoreRef.current += 250;
        setScore(scoreRef.current);
        fireDailyGoalConfetti();
        playKeySound('goal', soundEnabled, { profile: soundProfile });
      } else {
        playKeySound('miss', soundEnabled, { profile: soundProfile });
      }

      const session: SessionResult = {
        id: `monster_battle_${now}`,
        lessonId: `arcade-monster-${poolMode}`,
        lessonTitle: `Arcade: Monster Battle (${poolMode})`,
        lessonTitleKm: 'ហ្គេមប្រយុទ្ធជាមួយបិសាច',
        mode: 'arcade',
        wpm: Math.round((hitsRef.current / 5) / mins),
        cpm: Math.round(hitsRef.current / mins),
        accuracy,
        elapsedSeconds: secs,
        totalKeystrokes: total,
        errorCount: missesRef.current,
        clustersCompleted: bossIdxRef.current + (result === 'WIN' ? 1 : 0),
        timestamp: now,
      };
      onComplete(session, charStatsRef.current, scoreRef.current);
    },
    [onComplete, poolMode, soundEnabled, soundProfile]
  );

  const startBattle = useCallback(() => {
    bossIdxRef.current = 0;
    bossHpRef.current = BOSSES[0].maxHp;
    playerHpRef.current = 100;
    attackPctRef.current = 0;
    scoreRef.current = 0;
    comboRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    charStatsRef.current = {};
    startedAtRef.current = Date.now();

    setBossIndex(0);
    setBossHp(BOSSES[0].maxHp);
    setPlayerHp(100);
    setAttackPct(0);
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    const initialSpell = pickSpell();
    spellWordRef.current = initialSpell;
    typedCountRef.current = 0;
    setTypedCount(0);
    setDmgText(null);
    setSpellWord(initialSpell);
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');

    window.setTimeout(() => inputRef.current?.focus(), 60);
  }, [pickSpell]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const boss = BOSSES[bossIdxRef.current];
      attackPctRef.current += (100 / boss.attackSec) * speedMultiplier * dt;
      if (attackPctRef.current >= 100) {
        attackPctRef.current = 0;
        const dmg = 15 + bossIdxRef.current * 5;
        playerHpRef.current = Math.max(0, playerHpRef.current - dmg);
        setPlayerHp(playerHpRef.current);
        comboRef.current = 0;
        setCombo(0);
        setHitFlash('player');
        setDmgText(`-${dmg} HP`);
        window.setTimeout(() => {
          setHitFlash(null);
          setDmgText(null);
        }, 380);
        playKeySound('miss', soundEnabled, { profile: soundProfile });

        if (playerHpRef.current <= 0) {
          finishBattle('LOSE');
          return;
        }
      }
      setAttackPct(attackPctRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishBattle, phase, soundEnabled, soundProfile, speedMultiplier]);

  const handleChar = useCallback(
    (input: string) => {
      const currentSpell = spellWordRef.current;
      const currentTyped = typedCountRef.current;
      if (phaseRef.current !== 'PLAYING' || !input || !currentSpell) return;
      const remaining = currentSpell.slice(currentTyped);
      const expected = remaining[0];
      if (!expected) return;

      if (!charStatsRef.current[expected]) {
        charStatsRef.current[expected] = { hits: 0, misses: 0 };
      }

      if (remaining.startsWith(input)) {
        hitsRef.current += 1;
        charStatsRef.current[expected].hits += 1;
        setHits(hitsRef.current);
        const nextTyped = currentTyped + input.length;

        if (nextTyped >= currentSpell.length) {
          // Cast spell attack!
          comboRef.current += 1;
          const dmg = 34 + comboRef.current * 6;
          scoreRef.current += dmg * 2;
          setCombo(comboRef.current);
          setScore(scoreRef.current);
          attackPctRef.current = Math.max(0, attackPctRef.current - 35);
          setAttackPct(attackPctRef.current);

          bossHpRef.current = Math.max(0, bossHpRef.current - dmg);
          setBossHp(bossHpRef.current);
          setHitFlash('boss');
          setDmgText(`⚡ -${dmg}`);
          window.setTimeout(() => {
            setHitFlash(null);
            setDmgText(null);
          }, 360);

          if (bossHpRef.current <= 0) {
            if (bossIdxRef.current + 1 >= BOSSES.length) {
              finishBattle('WIN');
              return;
            }
            bossIdxRef.current += 1;
            const nextBoss = BOSSES[bossIdxRef.current];
            bossHpRef.current = nextBoss.maxHp;
            playerHpRef.current = Math.min(100, playerHpRef.current + 25);
            attackPctRef.current = 0;
            setBossIndex(bossIdxRef.current);
            setBossHp(nextBoss.maxHp);
            setPlayerHp(playerHpRef.current);
            fireDailyGoalConfetti();
            playKeySound('goal', soundEnabled, { profile: soundProfile });
          } else {
            playKeySound('complete', soundEnabled, { profile: soundProfile });
          }

          const nextSpell = pickSpell(currentSpell);
          spellWordRef.current = nextSpell;
          typedCountRef.current = 0;
          setTypedCount(0);
          setSpellWord(nextSpell);
        } else {
          typedCountRef.current = nextTyped;
          setTypedCount(nextTyped);
          playKeySound('hit', soundEnabled, { profile: soundProfile });
        }
      } else {
        missesRef.current += 1;
        charStatsRef.current[expected].misses += 1;
        comboRef.current = 0;
        setMisses(missesRef.current);
        setCombo(0);
        playKeySound('miss', soundEnabled, { profile: soundProfile });
      }
    },
    [finishBattle, pickSpell, soundEnabled, soundProfile]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'PLAYING' || inputMode === 'ime' || isComposingRef.current || e.nativeEvent.isComposing) {
      return;
    }
    const remaining = spellWordRef.current.slice(typedCountRef.current);
    const mapped = resolveTypingGameKeyDown({
      code: e.code,
      key: e.key,
      shiftKey: e.shiftKey,
      altKey: e.altKey,
      ctrlKey: e.ctrlKey,
      metaKey: e.metaKey,
      shiftState: e.getModifierState('Shift'),
      altGraphState: e.getModifierState('AltGraph'),
      capsLockState: e.getModifierState('CapsLock'),
      inputMode: 'automap',
      language: poolMode === 'khmer' ? 'km' : 'en',
      expectedChar: remaining[0],
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (mapped) {
      e.preventDefault();
      lastProcessHandledRef.current = { text: mapped, at: Date.now() };
      handleChar(mapped);
    }
  };

  const commitImeValue = (rawVal: string) => {
    if (!rawVal || phase !== 'PLAYING') return;
    const remaining = spellWordRef.current.slice(typedCountRef.current);
    const resolved = resolveTypingGameImeInput({
      value: rawVal,
      inputMode: inputMode === 'ime' ? 'os' : 'automap',
      language: poolMode === 'khmer' ? 'km' : 'en',
      expectedChar: remaining[0],
      candidateTargets: remaining ? [remaining] : undefined,
    });
    if (!resolved) return;
    const dup = lastProcessHandledRef.current;
    if (dup && (rawVal === dup.text || resolved === dup.text) && Date.now() - dup.at < 150) {
      lastProcessHandledRef.current = null;
      return;
    }
    if (resolved.length === 1 || remaining.startsWith(resolved)) {
      handleChar(resolved);
    } else {
      for (const ch of resolved) handleChar(ch);
    }
  };

  const boss = BOSSES[bossIndex];
  const bossPct = Math.round((bossHp / boss.maxHp) * 100);
  const nextHint = useMemo(() => {
    const rem = spellWord.slice(typedCount);
    const prev = typedCount > 0 ? spellWord[typedCount - 1] : undefined;
    return rem ? findNextKeystrokeHint(rem, prev, poolMode === 'khmer' ? 'km' : 'en', uiLang) : null;
  }, [spellWord, typedCount, poolMode, uiLang]);
  const accuracy = useMemo(() => {
    const t = hits + misses;
    return t === 0 ? 100 : Math.round((hits / t) * 100);
  }, [hits, misses]);

  return (
    <div
      onClick={() => phase === 'PLAYING' && inputRef.current?.focus()}
      className={`relative overflow-hidden rounded-2xl border border-purple-500/40 bg-gradient-to-br ${boss.gradient} text-white transition-colors ${
        hitFlash === 'player' ? 'ring-8 ring-rose-500/80' : ''
      }`}
      style={{ minHeight: 460 }}
    >
      <input
        ref={inputRef}
        type="text"
        aria-label="Monster Battle typing input"
        className="sr-only"
        onKeyDown={handleKeyDown}
        onCompositionStart={() => {
          isComposingRef.current = true;
          compositionHandledRef.current = false;
        }}
        onCompositionEnd={(e) => {
          isComposingRef.current = false;
          const data = e.data;
          if (inputRef.current) inputRef.current.value = '';
          if (!data) return;
          compositionHandledRef.current = true;
          commitImeValue(data);
        }}
        onChange={(e) => {
          if (isComposingRef.current) return;
          if (compositionHandledRef.current) {
            compositionHandledRef.current = false;
            e.target.value = '';
            return;
          }
          const val = e.target.value;
          e.target.value = '';
          commitImeValue(val);
        }}
      />

      {phase === 'MENU' && (
        <div className="flex min-h-[460px] flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-lg rounded-2xl border border-purple-400/40 bg-slate-950/85 p-7 shadow-2xl">
            <div className="mb-3 flex justify-center gap-3 text-4xl">
              <span>🐲</span>
              <span>🗿</span>
              <span>🤖</span>
            </div>
            <h2 className="text-2xl font-bold text-amber-300">
              {km ? 'ប្រយុទ្ធជាមួយបិសាច' : 'Monster Battle'}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {km
                ? 'វាយពាក្យមន្តអាគមដើម្បីវាយប្រហារបិសាចបុរាណខ្មែរ (ហនុមាន, គ្រុឌ, យក្ស, នាគ) មុនពេលពួកវាវាយបក!'
                : 'Cast mythical spell words to defeat all 3 bosses before they strike back!'}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              {BOSSES.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-white/10 bg-white/5 px-2 py-2.5"
                >
                  <div className="text-2xl">{b.emoji}</div>
                  <div className="mt-1 font-semibold text-slate-100">
                    {km ? b.nameKm : b.nameEn}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-center gap-2 rounded-xl bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setPoolMode('khmer')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'khmer' ? 'bg-purple-600 text-white' : 'text-slate-300'
                }`}
              >
                {km ? 'ភាសាខ្មែរ (NiDA)' : 'Khmer (NiDA)'}
              </button>
              <button
                type="button"
                onClick={() => setPoolMode('english')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  poolMode === 'english' ? 'bg-purple-600 text-white' : 'text-slate-300'
                }`}
              >
                English (QWERTY)
              </button>
            </div>
            <button
              type="button"
              onClick={startBattle}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              <Play className="h-4 w-4" />
              <span>{km ? 'ចាប់ផ្តើមប្រយុទ្ធ!' : 'Enter the Arena'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="flex min-h-[460px] flex-col justify-between p-5">
          {/* Top HUD */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-slate-950/60 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-amber-300">
                <Trophy className="h-4 w-4" />
                {score}
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-orange-400">
                <Flame className="h-4 w-4" />
                {combo}x
              </span>
              <span className="font-semibold text-slate-300">
                Boss {bossIndex + 1}/{BOSSES.length} · {accuracy}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              <div className="h-3 w-28 overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{ width: `${playerHp}%` }}
                  className="h-full bg-gradient-to-r from-rose-500 to-emerald-400 transition-all"
                />
              </div>
              <span className="font-mono font-bold">{playerHp}</span>
            </div>
          </div>

          {/* Boss Arena */}
          <div className="relative flex flex-col items-center justify-center py-4 text-center">
            {dmgText && (
              <div className="absolute top-2 animate-bounce rounded-full bg-slate-950/80 px-3 py-1 font-mono text-sm font-extrabold text-amber-300">
                {dmgText}
              </div>
            )}
            <div
              className={`text-8xl leading-none transition-transform duration-150 ${
                hitFlash === 'boss' ? 'scale-90 brightness-150' : 'scale-100'
              }`}
            >
              {boss.emoji}
            </div>
            <div className="mt-2 text-lg font-bold text-white">
              {km ? boss.nameKm : boss.nameEn}
            </div>

            {/* Boss HP Bar */}
            <div className="mt-2 w-full max-w-sm">
              <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-300">
                <span>HP</span>
                <span className="font-mono">
                  {bossHp} / {boss.maxHp}
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full border border-white/15 bg-slate-950/80">
                <div
                  style={{ width: `${bossPct}%` }}
                  className="h-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-150"
                />
              </div>

              {/* Boss Counter-Attack Gauge */}
              <div className="mt-2 flex items-center gap-2 text-[11px] text-rose-300">
                <Swords className="h-3.5 w-3.5 shrink-0" />
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                  <div
                    style={{ width: `${attackPct}%` }}
                    className="h-full bg-rose-500 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Spell Casting Box */}
          <div className="mx-auto flex w-full max-w-md flex-col items-center rounded-2xl border border-amber-400/40 bg-slate-950/80 px-6 py-4 text-center shadow-xl">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              {km ? 'វាយពាក្យមន្តអាគមដើម្បីវាយប្រហារ' : 'Type Spell to Attack'}
            </div>
            <div className={`${khmerFontClass} mt-1.5 text-3xl font-bold tracking-wide`}>
              <span className="text-emerald-400 underline">{spellWord.slice(0, typedCount)}</span>
              <span className="text-white">{spellWord.slice(typedCount)}</span>
            </div>
            {nextHint && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Keyboard className="h-3.5 w-3.5 text-amber-300" />
                <span>
                  <strong className={khmerFontClass}>
                    {formatStandaloneGlyph(nextHint.char)}
                  </strong>{' '}
                  <span className="font-mono text-amber-300">
                    ({nextHint.modifier === 'shift'
                      ? `Shift+${nextHint.qwerty}`
                      : nextHint.modifier === 'altGr'
                      ? `AltGr+${nextHint.qwerty}`
                      : nextHint.qwerty})
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {(phase === 'WIN' || phase === 'LOSE') && (
        <div className="flex min-h-[460px] flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-sm rounded-2xl border border-amber-400/40 bg-slate-950/90 p-7 shadow-2xl">
            <div className="text-5xl">{phase === 'WIN' ? '🏆' : '⚔️'}</div>
            <h3 className="mt-2 text-2xl font-bold text-amber-300">
              {phase === 'WIN'
                ? km
                  ? 'ជ័យជំនះ! បំផ្លាញបិសាចទាំងអស់!'
                  : 'Victory! All Bosses Defeated!'
                : km
                ? 'ចាញ់ការប្រកួត!'
                : 'Defeated!'}
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-900 p-3 text-xs">
              <div>
                <div className="text-slate-400">{km ? 'ពិន្ទុ' : 'Score'}</div>
                <div className="font-mono text-lg font-bold text-amber-300">{score}</div>
              </div>
              <div>
                <div className="text-slate-400">Best</div>
                <div className="font-mono text-lg font-bold text-sky-300">
                  {Math.max(highScore, score)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">{km ? 'ត្រឹមត្រូវ' : 'Acc'}</div>
                <div className="font-mono text-lg font-bold text-emerald-400">{accuracy}%</div>
              </div>
            </div>
            <button
              type="button"
              onClick={startBattle}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{km ? 'ប្រយុទ្ធម្តងទៀត' : 'Fight Again'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

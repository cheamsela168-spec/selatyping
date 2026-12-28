import { KHMER_KEYBOARD_ROWS } from '../data/khmerLayout';
import { CharStat } from '../types/typing';

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export interface KeyHeatmapCell {
  code: string;
  hits: number;
  misses: number;
  total: number;
  errorRate: number; // 0-100
  accuracy: number; // 0-100
  level: HeatmapLevel;
  chars: { char: string; hits: number; misses: number; errorRate: number }[];
}

export interface KeyboardHeatmapSummary {
  byCode: Record<string, KeyHeatmapCell>;
  trackedKeysCount: number;
  hotspotKeysCount: number;
  totalHits: number;
  totalMisses: number;
  topProblemKeys: KeyHeatmapCell[];
}

function getCharToCodeMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const row of KHMER_KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.code === 'Space') {
        map.set(' ', 'Space');
        continue;
      }
      if (key.isModifier) continue;

      if (key.normal) map.set(key.normal, key.code);
      if (key.shift) map.set(key.shift, key.code);
      if (key.altGr) map.set(key.altGr, key.code);

      if (key.qwerty && key.qwerty.length === 1) {
        map.set(key.qwerty.toLowerCase(), key.code);
        map.set(key.qwerty.toUpperCase(), key.code);
      }
      if (key.enShift && key.enShift.length === 1) {
        map.set(key.enShift, key.code);
      }
    }
  }
  return map;
}

const CHAR_TO_CODE = getCharToCodeMap();

export function computeHeatmapLevel(total: number, errorRate: number): HeatmapLevel {
  if (total === 0) return 0;
  if (errorRate < 5) return 1;
  if (errorRate < 15) return 2;
  if (errorRate < 30) return 3;
  return 4;
}

export function computeKeyboardHeatmap(
  charStats: Record<string, CharStat>
): KeyboardHeatmapSummary {
  const buckets = new Map<
    string,
    {
      hits: number;
      misses: number;
      chars: { char: string; hits: number; misses: number; errorRate: number }[];
    }
  >();

  let totalHits = 0;
  let totalMisses = 0;

  for (const stat of Object.values(charStats)) {
    const ch = stat.char;
    const hits = Math.max(0, Number(stat.hits) || 0);
    const misses = Math.max(0, Number(stat.misses) || 0);
    const total = hits + misses;
    if (total === 0) continue;

    const code = CHAR_TO_CODE.get(ch);
    if (!code) continue;

    totalHits += hits;
    totalMisses += misses;

    const prev = buckets.get(code) || { hits: 0, misses: 0, chars: [] };
    prev.hits += hits;
    prev.misses += misses;
    prev.chars.push({
      char: ch,
      hits,
      misses,
      errorRate: Math.round((misses / total) * 100),
    });
    buckets.set(code, prev);
  }

  const byCode: Record<string, KeyHeatmapCell> = {};
  const allCells: KeyHeatmapCell[] = [];
  let hotspotKeysCount = 0;

  for (const [code, bucket] of buckets.entries()) {
    const total = bucket.hits + bucket.misses;
    const errorRate = total > 0 ? Math.round((bucket.misses / total) * 100) : 0;
    const accuracy = total > 0 ? Math.round((bucket.hits / total) * 100) : 100;
    const level = computeHeatmapLevel(total, errorRate);
    if (level >= 3) hotspotKeysCount++;

    const cell: KeyHeatmapCell = {
      code,
      hits: bucket.hits,
      misses: bucket.misses,
      total,
      errorRate,
      accuracy,
      level,
      chars: bucket.chars.sort((a, b) => b.misses - a.misses || b.errorRate - a.errorRate),
    };
    byCode[code] = cell;
    allCells.push(cell);
  }

  const topProblemKeys = allCells
    .filter((c) => c.misses > 0)
    .sort((a, b) => b.errorRate - a.errorRate || b.misses - a.misses)
    .slice(0, 6);

  return {
    byCode,
    trackedKeysCount: allCells.length,
    hotspotKeysCount,
    totalHits,
    totalMisses,
    topProblemKeys,
  };
}

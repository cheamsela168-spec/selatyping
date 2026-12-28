import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ClipboardCheck,
  Copy,
  FunctionSquare,
  Printer,
  Search,
  X,
} from 'lucide-react';
import {
  EXCEL_ERROR_DEFINITIONS,
  EXCEL_FORMULAS,
  EXCEL_FORMULA_CATEGORIES,
  ExcelFormulaCategory,
} from '../data/excelFormulas';
import { UiLanguage } from '../types/typing';
import { printElementById } from '../utils/printHelper';

interface ExcelFormulasSectionProps {
  uiLang: UiLanguage;
}

const LEVEL_STYLES = {
  basic:
    'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300',
  intermediate:
    'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300',
  advanced:
    'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300',
};

export const ExcelFormulasSection: React.FC<ExcelFormulasSectionProps> = ({
  uiLang,
}) => {
  const km = uiLang === 'km';
  const [category, setCategory] = useState<ExcelFormulaCategory | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'basic' | 'intermediate' | 'advanced'>('all');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXCEL_FORMULAS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.syntax.toLowerCase().includes(q) ||
        item.definitionKm.toLowerCase().includes(q) ||
        item.definitionEn.toLowerCase().includes(q) ||
        item.useCaseKm.toLowerCase().includes(q) ||
        item.useCaseEn.toLowerCase().includes(q) ||
        item.exampleFormula.toLowerCase().includes(q)
      );
    });
  }, [category, levelFilter, query]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const formatLevel = (lvl: 'basic' | 'intermediate' | 'advanced') => {
    if (!km) return lvl.charAt(0).toUpperCase() + lvl.slice(1);
    if (lvl === 'basic') return 'មូលដ្ឋាន';
    if (lvl === 'intermediate') return 'មធ្យម';
    return 'កម្រិតខ្ពស់';
  };

  return (
    <div id="printable-excel-formulas" className="font-khmer-ui space-y-6">
      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <FunctionSquare className="h-4 w-4" />
              <span>
                {km ? 'វចនានុក្រមរូបមន្ត Excel ផ្លូវការ' : 'Excel Formula Glossary'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                {filtered.length} / {EXCEL_FORMULAS.length}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
              {km
                ? 'និយមន័យរូបមន្ត Excel សំខាន់ៗ និងឧទាហរណ៍ការងារជាក់ស្តែង'
                : 'Essential Excel Formula Definitions & Examples'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {km
                ? 'ពន្យល់ទម្រង់ (Syntax) ប៉ារ៉ាម៉ែត្រ អត្ថន័យ និងឧទាហរណ៍ប្រើប្រាស់ប្រចាំថ្ងៃ ព្រមទាំងចុច Copy រូបមន្តទៅប្រើក្នុង Excel បានភ្លាមៗ។'
                : 'Clear bilingual definitions, syntax breakdowns, real-world examples, and one-click copy.'}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center print:hidden">
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  km ? 'ស្វែងរក SUM, VLOOKUP, PMT...' : 'Search SUM, VLOOKUP, PMT...'
                }
                aria-label={km ? 'ស្វែងរករូបមន្ត Excel' : 'Search Excel formulas'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-emerald-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={km ? 'លុប' : 'Clear'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                printElementById('printable-excel-formulas', {
                  title: km
                    ? 'វចនានុក្រមនិយមន័យរូបមន្ត Excel'
                    : 'Excel Formula Definitions Glossary',
                  landscape: false,
                  uiLang,
                })
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{km ? 'បោះពុម្ព' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Category Pills & Level Filter */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap items-center gap-1.5">
            {EXCEL_FORMULA_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  category === cat.id
                    ? 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {km ? cat.labelKm : cat.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto dark:bg-slate-800">
            {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {lvl === 'all' ? (km ? 'គ្រប់កម្រិត' : 'All') : formatLevel(lvl)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Formula Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          {km ? 'រកមិនឃើញរូបមន្តដែលត្រូវនឹងពាក្យស្វែងរកនេះទេ។' : 'No matching Excel formulas found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const copyId = `${item.name}-ex`;
            const isCopied = copiedKey === copyId;
            return (
              <article
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                        {item.name}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${LEVEL_STYLES[item.level]}`}
                      >
                        {formatLevel(item.level)}
                      </span>
                    </div>
                  </div>

                  {/* Syntax Bar */}
                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                    {item.syntax}
                  </div>

                  {/* Definition */}
                  <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {km ? item.definitionKm : item.definitionEn}
                  </p>

                  {/* Arguments */}
                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {km ? 'ប៉ារ៉ាម៉ែត្រ៖ ' : 'Arguments: '}
                    </span>
                    {km ? item.argsKm : item.argsEn}
                  </p>
                </div>

                {/* Copyable Real-World Example */}
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/55 p-3.5 dark:border-emerald-800/60 dark:bg-emerald-950/35">
                  <div className="flex items-center justify-between gap-2">
                    <code className="truncate font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      {item.exampleFormula}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.exampleFormula, copyId)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-200 print:hidden dark:bg-emerald-900/70 dark:text-emerald-200 dark:hover:bg-emerald-800"
                    >
                      {isCopied ? (
                        <>
                          <ClipboardCheck className="h-3 w-3" />
                          <span>{km ? 'បានចម្លង' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-400">
                      {km ? 'លទ្ធផល៖ ' : 'Result: '}
                    </span>
                    {km ? item.resultKm : item.resultEn}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="font-semibold">{km ? 'ប្រើក្នុង៖ ' : 'Use case: '}</span>
                    {km ? item.useCaseKm : item.useCaseEn}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Common Excel Error Definitions Reference */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-800/70 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span>
            {km ? 'និយមន័យកំហុស Excel ញឹកញាប់ និងវិធីដោះស្រាយ' : 'Common Excel Errors & Fixes'}
          </span>
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXCEL_ERROR_DEFINITIONS.map((err) => (
            <div
              key={err.code}
              className="rounded-xl border border-amber-200/80 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-800/70"
            >
              <div className="font-mono text-sm font-extrabold text-rose-600 dark:text-rose-400">
                {err.code}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {km ? err.meaningKm : err.meaningEn}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                {km ? 'ដំណោះស្រាយ៖ ' : 'Fix: '}
                {km ? err.fixKm : err.fixEn}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

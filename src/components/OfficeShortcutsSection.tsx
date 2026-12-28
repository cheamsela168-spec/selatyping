import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileSpreadsheet,
  FileText,
  Globe,
  Keyboard,
  Monitor,
  Presentation,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { OFFICE_SHORTCUTS, ShortcutAppId, filterShortcuts } from '../data/officeShortcuts';
import { UiLanguage } from '../types/typing';
import { printElementById } from '../utils/printHelper';

interface OfficeShortcutsSectionProps {
  uiLang: UiLanguage;
}

const APP_STYLES: Record<ShortcutAppId, { badge: string; labelKm: string; labelEn: string }> = {
  word: { badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70', labelKm: 'Word', labelEn: 'Word' },
  excel: { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70', labelKm: 'Excel', labelEn: 'Excel' },
  powerpoint: { badge: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70', labelKm: 'PowerPoint', labelEn: 'PowerPoint' },
  windows: { badge: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700', labelKm: 'Windows', labelEn: 'Windows' },
  khmer_browser: { badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70', labelKm: 'ខ្មែរ & Web', labelEn: 'Khmer & Web' },
};

function renderAppIcon(app: ShortcutAppId) {
  switch (app) {
    case 'word':
      return <FileText className="h-3.5 w-3.5" />;
    case 'excel':
      return <FileSpreadsheet className="h-3.5 w-3.5" />;
    case 'powerpoint':
      return <Presentation className="h-3.5 w-3.5" />;
    case 'windows':
      return <Monitor className="h-3.5 w-3.5" />;
    case 'khmer_browser':
      return <Globe className="h-3.5 w-3.5" />;
  }
}

export const OfficeShortcutsSection: React.FC<OfficeShortcutsSectionProps> = ({ uiLang }) => {
  const km = uiLang === 'km';
  const [appFilter, setAppFilter] = useState<'all' | ShortcutAppId>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const base = appFilter === 'all' ? OFFICE_SHORTCUTS : OFFICE_SHORTCUTS.filter((s) => s.app === appFilter);
    const seen = new Map<string, { km: string; en: string }>();
    for (const s of base) {
      if (!seen.has(s.categoryEn)) {
        seen.set(s.categoryEn, { km: s.categoryKm, en: s.categoryEn });
      }
    }
    return Array.from(seen.values());
  }, [appFilter]);

  const visible = useMemo(() => {
    const base = filterShortcuts(OFFICE_SHORTCUTS, appFilter, query);
    if (categoryFilter === 'all') return base;
    return base.filter((item) => item.categoryEn === categoryFilter);
  }, [appFilter, categoryFilter, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      all: OFFICE_SHORTCUTS.length,
      word: 0,
      excel: 0,
      powerpoint: 0,
      windows: 0,
      khmer_browser: 0,
    };
    for (const s of OFFICE_SHORTCUTS) map[s.app] += 1;
    return map;
  }, []);

  const handleCopy = async (id: string, keys: string) => {
    try {
      await navigator.clipboard.writeText(keys);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const tabs: { id: 'all' | ShortcutAppId; label: string }[] = [
    { id: 'all', label: km ? `ទាំងអស់ (${counts.all})` : `All (${counts.all})` },
    { id: 'word', label: `Word (${counts.word})` },
    { id: 'excel', label: `Excel (${counts.excel})` },
    { id: 'powerpoint', label: `PowerPoint (${counts.powerpoint})` },
    { id: 'windows', label: `Windows (${counts.windows})` },
    { id: 'khmer_browser', label: km ? `ខ្មែរ & Web (${counts.khmer_browser})` : `Khmer & Web (${counts.khmer_browser})` },
  ];

  return (
    <section id="printable-office-shortcuts" className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Keyboard className="h-5 w-5 text-blue-600 dark:text-sky-400" />
            <span>
              {km
                ? 'តារាងគ្រាប់ចុចកាត់ (Keyboard Shortcuts Cheat-Sheet)'
                : 'Keyboard Shortcuts Cheat-Sheet'}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {km
              ? 'គ្រាប់ចុចកាត់សំខាន់ៗសម្រាប់ Word, Excel, PowerPoint, Windows និងក្តាចុចខ្មែរ/Browser — ចុច Copy ឬបោះពុម្ពទុកមើល។'
              : 'Essential shortcuts for Word, Excel, PowerPoint, Windows, and Khmer/Web — copy or print for quick reference.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            printElementById('printable-office-shortcuts', {
              title: km
                ? 'តារាងគ្រាប់ចុចកាត់ Office & Windows'
                : 'Office & Windows Keyboard Shortcuts',
              landscape: false,
              uiLang,
            })
          }
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 print:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>{km ? 'បោះពុម្ពតារាង' : 'Print Sheet'}</span>
        </button>
      </div>

      {/* Filter Pills + Category + Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between print:hidden">
        <div
          role="tablist"
          aria-label={km ? 'ច្រោះគ្រាប់ចុចកាត់' : 'Filter shortcuts'}
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          {tabs.map((tab) => {
            const active = appFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setAppFilter(tab.id);
                  setCategoryFilter('all');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={km ? 'ច្រោះតាមក្រុម' : 'Filter by category'}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-sky-400"
          >
            <option value="all">{km ? 'គ្រប់ក្រុមមុខងារ' : 'All Categories'}</option>
            {availableCategories.map((cat) => (
              <option key={cat.en} value={cat.en}>
                {km ? cat.km : cat.en}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={km ? 'ស្វែងរក Ctrl+, Alt + =, F4...' : 'Filter Ctrl+, Alt + =, F4...'}
              aria-label={km ? 'ស្វែងរកគ្រាប់ចុចកាត់' : 'Search shortcuts'}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={km ? 'សម្អាត' : 'Clear'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Shortcuts Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {visible.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {km ? 'រកមិនឃើញគ្រាប់ចុចកាត់ដែលត្រូវនឹងពាក្យស្វែងរកនេះទេ។' : 'No shortcuts match your filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 w-36">{km ? 'កម្មវិធី' : 'App'}</th>
                  <th className="px-4 py-3 w-36">{km ? 'ក្រុម' : 'Category'}</th>
                  <th className="px-4 py-3 w-52">{km ? 'គ្រាប់ចុចកាត់' : 'Shortcut Keys'}</th>
                  <th className="px-4 py-3">{km ? 'មុខងារ' : 'Action'}</th>
                  <th className="px-4 py-3 w-20 text-right print:hidden">{km ? 'ចម្លង' : 'Copy'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {visible.map((item) => {
                  const st = APP_STYLES[item.app];
                  const isCopied = copiedId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.badge}`}>
                          {renderAppIcon(item.app)}
                          <span>{km ? st.labelKm : st.labelEn}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {km ? item.categoryKm : item.categoryEn}
                      </td>
                      <td className="px-4 py-2.5">
                        <kbd className="inline-block rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 shadow-[0_1px_0_0_rgba(148,163,184,0.45)] whitespace-nowrap dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_1px_0_0_rgba(15,23,42,0.75)]">
                          {item.keys}
                        </kbd>
                      </td>
                      <td className="px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        {km ? item.actionKm : item.actionEn}
                      </td>
                      <td className="px-4 py-2.5 text-right print:hidden">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.keys)}
                          aria-label={`${km ? 'ចម្លង' : 'Copy'} ${item.keys}`}
                          className={`inline-flex items-center justify-center rounded-md p-1.5 transition-colors ${
                            isCopied
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

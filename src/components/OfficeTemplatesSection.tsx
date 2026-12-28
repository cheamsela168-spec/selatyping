import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Presentation,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { OfficeBookId } from '../data/officeBooks';
import {
  OFFICE_TEMPLATES,
  OfficeTemplateDomain,
  OfficeTemplateItem,
} from '../data/officeTemplates';
import { UiLanguage } from '../types/typing';
import { downloadOfficeTemplate } from '../utils/officeGenerators';
import { CustomOfficeBuilder } from './CustomOfficeBuilder';

interface OfficeTemplatesSectionProps {
  uiLang: UiLanguage;
  initialFilter?: 'all' | OfficeBookId;
}

const ACCENT_MAP: Record<
  OfficeBookId,
  {
    iconBg: string;
    extBadge: string;
    button: string;
    borderHover: string;
    tag: string;
  }
> = {
  word: {
    iconBg: 'bg-blue-600 text-white dark:bg-blue-500',
    extBadge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    button: 'bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-500',
    borderHover: 'hover:border-blue-300 dark:hover:border-blue-700',
    tag: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  excel: {
    iconBg: 'bg-emerald-600 text-white dark:bg-emerald-500',
    extBadge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    button:
      'bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500',
    borderHover: 'hover:border-emerald-300 dark:hover:border-emerald-700',
    tag: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  powerpoint: {
    iconBg: 'bg-orange-600 text-white dark:bg-orange-500',
    extBadge:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
    button:
      'bg-orange-600 hover:bg-orange-700 text-white dark:bg-orange-600 dark:hover:bg-orange-500',
    borderHover: 'hover:border-orange-300 dark:hover:border-orange-700',
    tag: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
};

const DOMAIN_META: Record<OfficeTemplateDomain, { km: string; en: string }> = {
  admin: { km: 'រដ្ឋបាល & ច្បាប់', en: 'Admin & Legal' },
  finance: { km: 'ហិរញ្ញវត្ថុ & លក់', en: 'Finance & Sales' },
  hr: { km: 'ធនធានមនុស្ស & បុគ្គលិក', en: 'HR & Staff' },
  report: { km: 'របាយការណ៍ & បទបង្ហាញ', en: 'Reports & Decks' },
};

function renderIcon(bookId: OfficeBookId) {
  switch (bookId) {
    case 'word':
      return <FileText className="h-5 w-5" />;
    case 'excel':
      return <FileSpreadsheet className="h-5 w-5" />;
    case 'powerpoint':
      return <Presentation className="h-5 w-5" />;
  }
}

export const OfficeTemplatesSection: React.FC<OfficeTemplatesSectionProps> = ({
  uiLang,
  initialFilter = 'all',
}) => {
  const km = uiLang === 'km';
  const [appFilter, setAppFilter] = useState<'all' | OfficeBookId>(initialFilter);
  const [domainFilter, setDomainFilter] = useState<'all' | OfficeTemplateDomain>('all');
  const [query, setQuery] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const visibleTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICE_TEMPLATES.filter((t) => {
      if (appFilter !== 'all' && t.bookId !== appFilter) return false;
      if (domainFilter !== 'all' && t.domain !== domainFilter) return false;
      if (!q) return true;
      return [
        t.titleKm,
        t.titleEn,
        t.descriptionKm,
        t.descriptionEn,
        t.fileName,
        ...t.highlightsKm,
        ...t.highlightsEn,
      ].some((s) => s.toLowerCase().includes(q));
    });
  }, [appFilter, domainFilter, query]);

  const handleDownload = async (item: OfficeTemplateItem) => {
    setErrorMsg(null);
    setBusyId(item.id);
    try {
      await downloadOfficeTemplate(item.id, item.fileName);
      setDownloadedId(item.id);
      window.setTimeout(() => {
        setDownloadedId((curr) => (curr === item.id ? null : curr));
      }, 2400);
    } catch {
      setErrorMsg(
        km
          ? 'មិនអាចបង្កើតឯកសារបានទេ សូមសាកល្បងម្តងទៀត។'
          : 'Could not generate file. Please try again.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    const map = {
      all: OFFICE_TEMPLATES.length,
      word: 0,
      excel: 0,
      powerpoint: 0,
      admin: 0,
      finance: 0,
      hr: 0,
      report: 0,
    };
    for (const t of OFFICE_TEMPLATES) {
      map[t.bookId] += 1;
      map[t.domain] += 1;
    }
    return map;
  }, []);

  const appButtons: { id: 'all' | OfficeBookId; labelKm: string; labelEn: string }[] = [
    { id: 'all', labelKm: `ទាំងអស់ (${counts.all})`, labelEn: `All (${counts.all})` },
    { id: 'word', labelKm: `Word (${counts.word})`, labelEn: `Word (${counts.word})` },
    { id: 'excel', labelKm: `Excel (${counts.excel})`, labelEn: `Excel (${counts.excel})` },
    { id: 'powerpoint', labelKm: `PowerPoint (${counts.powerpoint})`, labelEn: `PowerPoint (${counts.powerpoint})` },
  ];

  const domainButtons: { id: 'all' | OfficeTemplateDomain; labelKm: string; labelEn: string }[] = [
    { id: 'all', labelKm: 'គ្រប់ផ្នែកការងារ', labelEn: 'All Departments' },
    { id: 'admin', labelKm: `${DOMAIN_META.admin.km} (${counts.admin})`, labelEn: `${DOMAIN_META.admin.en} (${counts.admin})` },
    { id: 'finance', labelKm: `${DOMAIN_META.finance.km} (${counts.finance})`, labelEn: `${DOMAIN_META.finance.en} (${counts.finance})` },
    { id: 'hr', labelKm: `${DOMAIN_META.hr.km} (${counts.hr})`, labelEn: `${DOMAIN_META.hr.en} (${counts.hr})` },
    { id: 'report', labelKm: `${DOMAIN_META.report.km} (${counts.report})`, labelEn: `${DOMAIN_META.report.en} (${counts.report})` },
  ];

  return (
    <section className="space-y-6">
      <CustomOfficeBuilder uiLang={uiLang} />

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {km
                  ? 'គំរូឯកសារផ្លូវការសម្រាប់ប្រើប្រាស់ការងារជាក់ស្តែង'
                  : 'Official Work-Ready Document Templates'}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                {km ? `${counts.all} ឯកសារផ្លូវការ` : `${counts.all} Official`}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {km
                ? 'គំរូទាំងអស់ត្រូវបានរៀបចំតាមស្តង់ដារក្រដាស A4 ហត្ថលេខា-ត្រា រូបមន្ត Excel ពិត និងស្លាយ 16:9 ត្រៀមប្រើប្រាស់ភ្លាមៗ។'
                : 'Every template is formatted to A4 official standards with signature blocks, live Excel formulas, and 16:9 executive slides.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={km ? 'ច្រោះតាមកម្មវិធី' : 'Filter by app'}
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800"
          >
            {appButtons.map((btn) => {
              const active = appFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAppFilter(btn.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  {km ? btn.labelKm : btn.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {domainButtons.map((btn) => {
              const active = domainFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setDomainFilter(btn.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  {km ? btn.labelKm : btn.labelEn}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={km ? 'ស្វែងរក (ឧ. កិច្ចសន្យា, វិក្កយបត្រ, CV)...' : 'Search templates...'}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-800"
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {visibleTemplates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          {km
            ? 'មិនមានគំរូឯកសារត្រូវនឹងពាក្យស្វែងរកនេះទេ។ សូមសាកល្បងពាក្យផ្សេងទៀត។'
            : 'No templates match your filter. Try clearing the search query.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTemplates.map((item) => {
            const st = ACCENT_MAP[item.bookId];
            const isBusy = busyId === item.id;
            const isDone = downloadedId === item.id;
            const tags = km ? item.highlightsKm : item.highlightsEn;
            const domainLabel = km ? DOMAIN_META[item.domain].km : DOMAIN_META[item.domain].en;

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900 ${st.borderHover}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs ${st.iconBg}`}>
                      {renderIcon(item.bookId)}
                    </div>
                    <div className="flex items-center gap-2 text-right">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {domainLabel} · {km ? item.levelKm : item.levelEn}
                      </span>
                      <span className={`rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-bold ${st.extBadge}`}>
                        {item.ext}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                    {km ? item.titleKm : item.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {km ? item.descriptionKm : item.descriptionEn}
                  </p>

                  {tags.length > 0 && (
                    <p className="mt-2.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {tags.slice(0, 3).join(' · ')}
                    </p>
                  )}

                  <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {km ? 'ការប្រើប្រាស់៖ ' : 'Usage Guide: '}
                    </span>
                    {km ? item.practiceTaskKm : item.practiceTaskEn}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDownload(item)}
                  className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : st.button
                  }`}
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>{km ? 'កំពុងរៀបចំឯកសារ...' : 'Generating...'}</span>
                    </>
                  ) : isDone ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>{km ? 'ទាញយករួចរាល់!' : 'Downloaded!'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        {km ? `ទាញយកឯកសារ ${item.ext}` : `Download ${item.ext}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Presentation,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { OfficeBookId } from '../data/officeBooks';
import { UiLanguage } from '../types/typing';
import {
  CustomDocLayoutStyle,
  downloadCustomOfficeTemplate,
} from '../utils/officeGenerators';

interface CustomOfficeBuilderProps {
  uiLang: UiLanguage;
}

const THEME_OPTIONS = [
  { id: '1D4ED8', labelKm: 'ខៀវ', labelEn: 'Blue', swatch: 'bg-blue-700' },
  { id: '059669', labelKm: 'បៃតង', labelEn: 'Emerald', swatch: 'bg-emerald-600' },
  { id: 'EA580C', labelKm: 'ទឹកក្រូច', labelEn: 'Orange', swatch: 'bg-orange-600' },
  { id: '4C1D95', labelKm: 'ស្វាយ', labelEn: 'Violet', swatch: 'bg-violet-900' },
];

interface BuilderPreset {
  id: string;
  labelKm: string;
  labelEn: string;
  titleKm: string;
  titleEn: string;
  itemsKm: string;
  itemsEn: string;
  style: CustomDocLayoutStyle;
}

const PRESETS: Record<OfficeBookId, BuilderPreset[]> = {
  word: [
    {
      id: 'w-official',
      labelKm: 'លិខិតរដ្ឋបាលផ្លូវការ',
      labelEn: 'Official Letterhead',
      titleKm: 'សេចក្តីជូនដំណឹងផ្លូវការ',
      titleEn: 'Official Administrative Notice',
      itemsKm: 'សូមជម្រាបជូន លោក លោកស្រី ប្រធានផ្នែក និងបុគ្គលិកទាំងអស់ មេត្តាជ្រាបថា ស្ថាប័ននឹងរៀបចំកិច្ចប្រជុំបូកសរុបការងារប្រចាំខែនៅថ្ងៃសុក្រ ម៉ោង 08:30 ព្រឹក។\nសូមប្រធានផ្នែកនីមួយៗរៀបចំរបាយការណ៍សមិទ្ធផល និងចូលរួមតាមកាលបរិច្ឆេទខាងលើឱ្យបានទាន់ពេលវេលា។',
      itemsEn: 'All department heads and staff are hereby notified that the monthly coordination meeting will take place on Friday at 08:30 AM.\nPlease ensure all quarterly reports are submitted prior to the session.',
      style: 'official_letter',
    },
    {
      id: 'w-report',
      labelKm: 'របាយការណ៍ការងារ',
      labelEn: 'Work Report',
      titleKm: 'របាយការណ៍លទ្ធផលការងារប្រចាំខែ',
      titleEn: 'Monthly Operations Report',
      itemsKm: '១. ស្ថានភាពអនុវត្តការងាររដ្ឋបាល និងសេវាអតិថិជនសម្រេចបាន 95% តាមផែនការ។\n២. ផ្នែកហិរញ្ញវត្ថុបានបិទបញ្ជីចំណូល-ចំណាយប្រចាំខែរួចរាល់ត្រឹមត្រូវ។\n៣. ទិសដៅខែបន្ទាប់៖ ពង្រឹងគុណភាពឯកសារ និងបណ្តុះបណ្តាលបុគ្គលិកថ្មី។',
      itemsEn: '1. Administrative and client service deliverables reached 95% of monthly target.\n2. Finance closed monthly income and disbursement ledgers on schedule.\n3. Next month focus: standardize templates and onboard new staff.',
      style: 'paragraph',
    },
    {
      id: 'w-minutes',
      labelKm: 'កំណត់ហេតុប្រជុំ',
      labelEn: 'Meeting Minutes',
      titleKm: 'កំណត់ហេតុអង្គប្រជុំផ្លូវការ',
      titleEn: 'Official Meeting Minutes',
      itemsKm: 'ពិនិត្យវឌ្ឍនភាពគម្រោង និងរបាយការណ៍ចំណាយប្រចាំសប្តាហ៍\nអនុម័តផែនការចាត់ចែងភារកិច្ចជូនផ្នែកពាក់ព័ន្ធនីមួយៗ\nកំណត់កិច្ចប្រជុំតាមដានបន្ទាប់៖ ថ្ងៃច័ន្ទ ម៉ោង 09:00 ព្រឹក',
      itemsEn: 'Review weekly project progress and expenditure report\nApprove action item owners across departments\nSchedule follow-up review: Monday 09:00 AM',
      style: 'bullets',
    },
    {
      id: 'w-table',
      labelKm: 'តារាងបែងចែកភារកិច្ច',
      labelEn: 'Action Table',
      titleKm: 'តារាងបែងចែកភារកិច្ចការិយាល័យប្រចាំសប្តាហ៍',
      titleEn: 'Weekly Office Action Plan',
      itemsKm: 'បិទបញ្ជីចំណូល-ចំណាយ និងរៀបចំវិក្កយបត្រពន្ធប្រចាំខែ\nផ្ញើសេចក្តីជូនដំណឹង និងរបៀបវារៈប្រជុំជូនថ្នាក់ដឹកនាំ\nផ្ទៀងផ្ទាត់សារពើភណ្ឌទ្រព្យសម្បត្តិ និងស្តុកសម្ភារៈឃ្លាំង\nបូកសរុបវត្តមាន និងបញ្ជីបើកប្រាក់បៀវត្សរ៍បុគ្គលិក',
      itemsEn: 'Finalize monthly ledger and tax invoice reconciliation\nDistribute meeting agenda and memo to leadership\nAudit fixed asset register and warehouse inventory balances\nConsolidate monthly attendance and payroll approvals',
      style: 'table',
    },
  ],
  excel: [
    {
      id: 'e-items',
      labelKm: 'សំណើទិញសម្ភារៈ (SUM/AVG)',
      labelEn: 'Procurement (SUM/AVG)',
      titleKm: 'តារាងសំណើថវិកាទិញសម្ភារៈការិយាល័យ',
      titleEn: 'Official Office Supplies Requisition',
      itemsKm: 'ក្រដាស A4 Double A (កេះ), 22.0\nទឹកថ្នាំម៉ាស៊ីនព្រីន Laser, 48.0\nក្តាចុច USB ខ្មែរ/EN, 12.5\nសៀវភៅកត់ត្រារដ្ឋបាល, 15.0',
      itemsEn: 'A4 Paper Case (Double A), 22.0\nLaser Printer Toner, 48.0\nUSB Keyboard KM/EN, 12.5\nOfficial Logbooks, 15.0',
      style: 'summary',
    },
    {
      id: 'e-budget',
      labelKm: 'ចំណូល-ចំណាយ (SUMIF)',
      labelEn: 'Cashbook (SUMIF)',
      titleKm: 'បញ្ជីចំណូល-ចំណាយប្រចាំខែផ្លូវការ',
      titleEn: 'Official Monthly Cashbook',
      itemsKm: 'ចំណូលសេវាកម្មប្រចាំខែ, ចំណូល, 1850\nចំណូលបណ្តុះបណ្តាល, ចំណូល, 620\nឈ្នួលការិយាល័យ, ចំណាយ, 450\nទឹកភ្លើង និងអ៊ីនធឺណិត, ចំណាយ, 135\nសម្ភារៈការិយាល័យ, ចំណាយ, 95',
      itemsEn: 'Monthly Service Revenue, ចំណូល, 1850\nTraining Revenue, ចំណូល, 620\nOffice Lease, ចំណាយ, 450\nUtilities & Internet, ចំណាយ, 135\nOffice Supplies, ចំណាយ, 95',
      style: 'budget',
    },
    {
      id: 'e-scores',
      labelKm: 'វាយតម្លៃសមត្ថភាពបុគ្គលិក',
      labelEn: 'Staff Evaluation',
      titleKm: 'តារាងវាយតម្លៃលទ្ធផលការងារប្រចាំត្រីមាស',
      titleEn: 'Quarterly Staff Performance Scores',
      itemsKm: 'សុខ វិបុល (រដ្ឋបាល), 88\nចាន់ ដារ៉ា (ហិរញ្ញវត្ថុ), 92\nកែវ ស្រីពៅ (បណ្តុះបណ្តាល), 95\nហេង ពិសិដ្ឋ (IT Support), 84\nរតនា កញ្ញា (ទីផ្សារ), 90',
      itemsEn: 'Sok Vibol (Admin), 88\nChan Dara (Finance), 92\nKeo Sreypov (Training), 95\nHeng Piseth (IT), 84\nRatana Kanya (Marketing), 90',
      style: 'summary',
    },
  ],
  powerpoint: [
    {
      id: 'p-project',
      labelKm: 'របាយការណ៍សង្ខេបថ្នាក់ដឹកនាំ',
      labelEn: 'Executive Summary',
      titleKm: 'របាយការណ៍វឌ្ឍនភាពការងារប្រចាំត្រីមាស',
      titleEn: 'Quarterly Operations Progress Report',
      itemsKm: 'សម្រេចផែនការប្រតិបត្តិការស្នូល 94% តាមគោលដៅប្រចាំត្រីមាស\nដាក់ឱ្យប្រើប្រាស់ទម្រង់ឯកសាររដ្ឋបាលឌីជីថលរួមគ្នាគ្រប់ផ្នែក\nពង្រីកប្រសិទ្ធភាពសេវា និងបណ្តុះបណ្តាលបុគ្គលិកប្រចាំឆ្នាំ',
      itemsEn: 'Achieved 94% of quarterly operational targets\nStandardized digital administrative templates across all departments\nExpanded client service capacity and annual staff training',
      style: 'single',
    },
    {
      id: 'p-pitch',
      labelKm: 'ស្លាយប្រជុំតាមប្រធានបទ',
      labelEn: 'Multi-Slide Briefing',
      titleKm: 'ផែនការយុទ្ធសាស្ត្រអភិវឌ្ឍន៍ស្ថាប័នឆ្នាំ ២០២៦',
      titleEn: '2026 Institutional Development Plan',
      itemsKm: 'បច្ចុប្បន្នភាព៖ ត្រូវការស្តង់ដារឯកសារ និងប្រព័ន្ធទិន្នន័យរួមគ្នា\nដំណោះស្រាយ៖ ប្រើប្រាស់គំរូ Word/Excel ផ្លូវការ និងតាមដាន KPI\nគោលដៅ៖ កាត់បន្ថយពេលវេលារៀបចំឯកសារ 40% ក្នុងត្រីមាសទី ១\nផែនការបន្ត៖ វាយតម្លៃសមិទ្ធផល និងបិទបញ្ជីប្រចាំឆ្នាំ',
      itemsEn: 'Current State: Need unified document standards and data workflow\nSolution: Deploy official Word/Excel templates and live KPI tracking\nGoal: Reduce administrative turnaround time by 40% in Q1\nNext Step: Quarterly evaluation and executive audit review',
      style: 'multi',
    },
  ],
};

const LAYOUT_STYLES: Record<
  OfficeBookId,
  { id: CustomDocLayoutStyle; labelKm: string; labelEn: string }[]
> = {
  word: [
    { id: 'official_letter', labelKm: 'ផ្លូវការ (បាវចនាជាតិ)', labelEn: 'Official Letterhead' },
    { id: 'paragraph', labelKm: 'របាយការណ៍កថាខណ្ឌ', labelEn: 'Formal Paragraphs' },
    { id: 'bullets', labelKm: 'ចំណុច Bullet', labelEn: 'Bullets' },
    { id: 'table', labelKm: 'តារាងផ្លូវការ', labelEn: 'Official Table' },
  ],
  excel: [
    { id: 'summary', labelKm: 'SUM & AVG', labelEn: 'SUM & AVG' },
    { id: 'budget', labelKm: 'ចំណូល-ចំណាយ (SUMIF)', labelEn: 'Budget (SUMIF)' },
  ],
  powerpoint: [
    { id: 'single', labelKm: '៣ ស្លាយសង្ខេប', labelEn: '3-Slide Summary' },
    { id: 'multi', labelKm: '១ បន្ទាត់ = ១ ស្លាយ', labelEn: '1 Line = 1 Slide' },
  ],
};

export const CustomOfficeBuilder: React.FC<CustomOfficeBuilderProps> = ({ uiLang }) => {
  const km = uiLang === 'km';
  const [bookId, setBookId] = useState<OfficeBookId>('word');
  const [title, setTitle] = useState<string>('');
  const [author, setAuthor] = useState<string>('');
  const [itemsText, setItemsText] = useState<string>('');
  const [themeColor, setThemeColor] = useState<string>('1D4ED8');
  const [layoutStyle, setLayoutStyle] = useState<CustomDocLayoutStyle>('official_letter');
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [done, setDone] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const presets = PRESETS[bookId];
  const defaultPreset = presets[0];
  const ext = bookId === 'word' ? '.docx' : bookId === 'excel' ? '.xlsx' : '.pptx';

  const effectiveLines = useMemo(() => {
    const raw = itemsText.trim() || (km ? defaultPreset.itemsKm : defaultPreset.itemsEn);
    return raw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }, [itemsText, km, defaultPreset]);

  const previewSummary = useMemo(() => {
    if (bookId === 'word') {
      const n = effectiveLines.length;
      if (layoutStyle === 'official_letter') return km ? `លិខិតរដ្ឋបាល A4 · ${n} កថាខណ្ឌ` : `Official Letterhead A4 · ${n} paragraphs`;
      if (layoutStyle === 'table') return km ? `តារាង A4 · ${n} ជួរដេក` : `A4 Table · ${n} rows`;
      if (layoutStyle === 'bullets') return km ? `បញ្ជី Bullet · ${n} ចំណុច` : `Bullet List · ${n} items`;
      return km ? `កថាខណ្ឌ · ${n} បន្ទាត់` : `Document · ${n} paragraphs`;
    }
    if (bookId === 'excel') {
      const n = effectiveLines.length;
      return layoutStyle === 'budget'
        ? km
          ? `${n} បន្ទាត់ · រូបមន្ត SUMIF ចំណូល/ចំណាយ`
          : `${n} rows · SUMIF Income/Expense`
        : km
        ? `${n} បន្ទាត់ · រូបមន្ត SUM & AVERAGE`
        : `${n} rows · SUM & AVERAGE`;
    }
    const slideCount = layoutStyle === 'multi' ? Math.min(8, effectiveLines.length) + 2 : 3;
    return km ? `ស្លាយ 16:9 · សរុប ${slideCount} ស្លាយ` : `16:9 Deck · ${slideCount} slides`;
  }, [bookId, layoutStyle, effectiveLines.length, km]);

  const applyPreset = (p: BuilderPreset) => {
    setTitle(km ? p.titleKm : p.titleEn);
    setItemsText(km ? p.itemsKm : p.itemsEn);
    setLayoutStyle(p.style);
  };

  const handleBookSwitch = (nextBook: OfficeBookId) => {
    setBookId(nextBook);
    setThemeColor(nextBook === 'word' ? '1D4ED8' : nextBook === 'excel' ? '059669' : 'EA580C');
    setLayoutStyle(nextBook === 'word' ? 'official_letter' : nextBook === 'excel' ? 'summary' : 'single');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsBusy(true);
    try {
      await downloadCustomOfficeTemplate({
        bookId,
        title: title.trim() || (km ? defaultPreset.titleKm : defaultPreset.titleEn),
        author: author.trim(),
        itemsText: itemsText.trim() || (km ? defaultPreset.itemsKm : defaultPreset.itemsEn),
        themeColor,
        layoutStyle,
      });
      setDone(true);
      window.setTimeout(() => setDone(false), 2400);
    } catch {
      setErrorMsg(
        km
          ? 'មិនអាចបង្កើតឯកសារបានទេ សូមសាកល្បងម្តងទៀត។'
          : 'Could not generate your custom file. Please try again.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const hintText =
    bookId === 'excel'
      ? layoutStyle === 'budget'
        ? km
          ? 'ទម្រង់៖ "បរិយាយ, ចំណូល/ចំណាយ, ទឹកប្រាក់" — ភ្ជាប់រូបមន្ត SUMIF ស្វ័យប្រវត្តិ'
          : 'Format: "Item, ចំណូល or ចំណាយ, Amount" — adds SUMIF automatically'
        : km
        ? 'ទម្រង់៖ "ឈ្មោះ, តម្លៃ" មួយបន្ទាត់មួយមុខ — ភ្ជាប់ SUM & AVERAGE ស្វ័យប្រវត្តិ'
        : 'Format: "Item, Number" per line — adds SUM & AVERAGE automatically'
      : bookId === 'powerpoint'
      ? layoutStyle === 'multi'
        ? km
          ? 'មួយបន្ទាត់ = មួយស្លាយដាច់ដោយឡែក (អតិបរមា 8 ស្លាយខ្លឹមសារ + គម្រប & អរគុណ)'
          : 'One line = one dedicated slide (up to 8 content slides + cover & closing)'
        : km
        ? 'មួយបន្ទាត់ = មួយចំណុច (Bullet) លើស្លាយទី ២ (.pptx)'
        : 'One line = one bullet point on Slide 2 (.pptx)'
      : km
      ? 'មួយបន្ទាត់ = មួយកថាខណ្ឌ ឬជួរតារាងក្នុង Word (.docx)'
      : 'One line = one paragraph, bullet, or table row in Word (.docx)';

  const docTypes: { id: OfficeBookId; label: string; icon: React.ReactNode; color: string }[] = [
    {
      id: 'word',
      label: 'Word (.docx)',
      icon: <FileText className="h-4 w-4" />,
      color:
        'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200',
    },
    {
      id: 'excel',
      label: 'Excel (.xlsx)',
      icon: <FileSpreadsheet className="h-4 w-4" />,
      color:
        'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200',
    },
    {
      id: 'powerpoint',
      label: 'PowerPoint (.pptx)',
      icon: <Presentation className="h-4 w-4" />,
      color:
        'border-orange-500 bg-orange-50 text-orange-800 dark:border-orange-400 dark:bg-orange-950/60 dark:text-orange-200',
    },
  ];

  return (
    <form
      onSubmit={handleCreate}
      className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 shadow-xs dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900/95"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-blue-600">
            <Wand2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {km
                ? 'បង្កើតឯកសារផ្លូវការផ្ទាល់ខ្លួន (.docx / .xlsx / .pptx)'
                : 'Create Custom Official Document'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {km
                ? 'ជ្រើសគំរូរហ័ស ឬបញ្ចូលទិន្នន័យការងាររបស់អ្នក រួចទាញយកជាឯកសារផ្លូវការសម្រាប់ប្រើភ្លាមៗ។'
                : 'Pick an official preset or enter your own content to download a work-ready Office file.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {docTypes.map((dt) => (
            <button
              key={dt.id}
              type="button"
              onClick={() => handleBookSwitch(dt.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                bookId === dt.id
                  ? dt.color
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {dt.icon}
              <span>{dt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Presets Row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
          {km ? 'គំរូរហ័សផ្លូវការ៖' : 'Official Presets:'}
        </span>
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-slate-700 dark:hover:text-sky-300"
          >
            {km ? p.labelKm : p.labelEn}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div>
            <label htmlFor="custom-office-title" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {km ? 'ចំណងជើងឯកសារ' : 'Document Title'}
            </label>
            <input
              id="custom-office-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={km ? defaultPreset.titleKm : defaultPreset.titleEn}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
            />
          </div>
          <div>
            <label htmlFor="custom-office-author" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {km ? 'ឈ្មោះស្ថាប័ន / ក្រុមហ៊ុន / អ្នករៀបចំ' : 'Organization / Department / Author'}
            </label>
            <input
              id="custom-office-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={km ? 'ឧ. នាយកដ្ឋានរដ្ឋបាល · ក្រុមហ៊ុន...' : 'e.g. Administration Department · ABC Co., Ltd.'}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {km ? 'ទម្រង់ឯកសារ' : 'Layout Style'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LAYOUT_STYLES[bookId].map((ls) => (
                  <button
                    key={ls.id}
                    type="button"
                    onClick={() => setLayoutStyle(ls.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      layoutStyle === ls.id
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {km ? ls.labelKm : ls.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {km ? 'ពណ៌ Theme' : 'Theme Color'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setThemeColor(opt.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                      themeColor === opt.id
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${opt.swatch}`} />
                    <span>{km ? opt.labelKm : opt.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <label htmlFor="custom-office-items" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {km ? 'ខ្លឹមសារ / ធាតុតារាង' : 'Content Lines / Table Rows'}
          </label>
          <textarea
            id="custom-office-items"
            rows={5}
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
            placeholder={km ? defaultPreset.itemsKm : defaultPreset.itemsEn}
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-sky-400"
          />
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{hintText}</p>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
        <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-[11.5px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              THEME_OPTIONS.find((t) => t.id === themeColor)?.swatch ?? 'bg-blue-700'
            }`}
          />
          <span>{previewSummary}</span>
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition-colors disabled:opacity-60 ${
            done
              ? 'bg-emerald-600'
              : 'bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500'
          }`}
        >
          {isBusy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{km ? 'កំពុងបង្កើត...' : 'Generating...'}</span>
            </>
          ) : done ? (
            <>
              <Check className="h-4 w-4" />
              <span>{km ? `បានទាញយក ${ext}!` : `Downloaded ${ext}!`}</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              <span>{km ? `បង្កើត & ទាញយក ${ext}` : `Generate & Download ${ext}`}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

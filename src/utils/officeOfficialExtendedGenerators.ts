import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import PptxGenJS from 'pptxgenjs';
import * as XLSX from 'xlsx';
import { addOfficialPptSlideFooter, getOfficialWordDocMeta } from './officeOfficialPolish';

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_TITLE_FONT = 'Khmer OS Muol Light';

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function royalMottoHeader(): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 30 },
      children: [new TextRun({ text: 'ព្រះរាជាណាចក្រកម្ពុជា', font: KHMER_TITLE_FONT, size: 28, bold: true, color: '0F172A' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [new TextRun({ text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ', font: KHMER_TITLE_FONT, size: 24, color: '0F172A' })],
    }),
  ];
}

function keyValueInfoTable(rows: [string, string][], keyWidth = 32): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      ([k, v]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: keyWidth, type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
              children: [
                new Paragraph({
                  spacing: { before: 65, after: 65 },
                  children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 100 - keyWidth, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { before: 65, after: 65, line: 290 },
                  children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 19 })],
                }),
              ],
            }),
          ],
        })
    ),
  });
}

function makeFooter(label: string): Footer {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: `${label} · ទំព័រ `, font: KHMER_BODY_FONT, size: 16, color: '64748B' }),
          new TextRun({ children: [PageNumber.CURRENT], font: KHMER_BODY_FONT, size: 16, color: '0F172A' }),
          new TextRun({ text: ' / ', font: KHMER_BODY_FONT, size: 16, color: '64748B' }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: KHMER_BODY_FONT, size: 16, color: '64748B' }),
        ],
      }),
    ],
  });
}

// ── Additional Official Cambodian Word Templates (.docx) ─────────────────────

export function buildExtendedOfficialWordDoc(templateId: string): Document | null {
  if (templateId === 'word-official-power-of-attorney') {
    return new Document({
      ...getOfficialWordDocMeta('លិខិតប្រគល់សិទ្ធិផ្លូវការ (Power of Attorney)', 'Official Cambodian Authorization'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 960, right: 1000, bottom: 960, left: 1060 } },
          },
          footers: { default: makeFooter('លិខិតប្រគល់សិទ្ធិផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 70 },
              children: [new TextRun({ text: 'លិខិតប្រគល់សិទ្ធិ', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [new TextRun({ text: 'ស្តីពីការប្រគល់សិទ្ធិជំនួសក្នុងការ [ចុះហត្ថលេខា / ដកឯកសារ / ចាត់ចែងកិច្ចការ]', font: KHMER_BODY_FONT, size: 20, bold: true, color: '334155' })],
            }),
            keyValueInfoTable([
              ['អ្នកប្រគល់សិទ្ធិ (ភាគី ក)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · ថ្ងៃកំណើត៖ [../../....] · អត្តសញ្ញាណប័ណ្ណលេខ៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
              ['អ្នកទទួលសិទ្ធិ (ភាគី ខ)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · ថ្ងៃកំណើត៖ [../../....] · អត្តសញ្ញាណប័ណ្ណលេខ៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
              ['វិសាលភាពនៃសិទ្ធិ', 'មានសិទ្ធិតំណាងឱ្យភាគី «ក» ក្នុងការដាក់ពាក្យ ទទួលឯកសារ និងបំពេញបែបបទរដ្ឋបាលនៅ [ឈ្មោះស្ថាប័ន / ធនាគារ]'],
              ['សុពលភាព', 'ចាប់ពីថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦ រហូតដល់ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦'],
            ]),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { before: 180, line: 330, after: 140 },
              indent: { firstLine: 560 },
              children: [
                new TextRun({
                  text: 'ខ្ញុំបាទ/នាងខ្ញុំជាអ្នកប្រគល់សិទ្ធិ សូមទទួលខុសត្រូវចំពោះមុខច្បាប់នូវរាល់សកម្មភាពស្របច្បាប់ដែលអ្នកទទួលសិទ្ធិបានអនុវត្តក្នុងក្របខណ្ឌនៃលិខិតប្រគល់សិទ្ធិនេះ។',
                  font: KHMER_BODY_FONT,
                  size: 20,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 140 },
              children: [new TextRun({ text: 'ធ្វើនៅ [រាជធានីភ្នំពេញ], ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19 })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ស្នាមមេដៃអ្នកទទួលសិទ្ធិ', 'សាក្សី (Witness)', 'ស្នាមមេដៃអ្នកប្រគល់សិទ្ធិ'].map(
                    (lbl) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 520 },
                            children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 18 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: '[ឈ្មោះពេញ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                          }),
                        ],
                      })
                  ),
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 280, after: 420 },
              children: [new TextRun({ text: 'បានឃើញ និងបញ្ជាក់ភាពត្រឹមត្រូវ (មេឃុំ / ចៅសង្កាត់ ឬប្រធានស្ថាប័ន)', font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-work-certificate') {
    return new Document({
      ...getOfficialWordDocMeta('លិខិតបញ្ជាក់ការងារ / ការសិក្សាផ្លូវការ', 'Official Employment or Study Verification'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 1040, right: 1040, bottom: 1000, left: 1080 } },
          },
          footers: { default: makeFooter('លិខិតបញ្ជាក់ផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: '[ឈ្មោះក្រសួង / ក្រុមហ៊ុន / គ្រឹះស្ថានសិក្សា]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 200 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ លបជ', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [new TextRun({ text: 'លិខិតបញ្ជាក់', font: KHMER_TITLE_FONT, size: 34, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 220 },
              children: [new TextRun({ text: 'ស្តីពីការបម្រើការងារ / ការសិក្សារបស់សាមីខ្លួន', font: KHMER_BODY_FONT, size: 21, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 340, after: 160 },
              indent: { firstLine: 560 },
              children: [
                new TextRun({
                  text: 'នាយក / ប្រធានធនធានមនុស្សនៃ [ឈ្មោះស្ថាប័ន / ក្រុមហ៊ុន] សូមបញ្ជាក់ជូនសាធារណជន និងស្ថាប័នពាក់ព័ន្ធមេត្តាជ្រាបថា សាមីខ្លួនដែលមានព័ត៌មានខាងក្រោមពិតជាកំពុងបម្រើការងារ/សិក្សានៅអង្គភាពយើងខ្ញុំប្រាកដមែន៖',
                  font: KHMER_BODY_FONT,
                  size: 20,
                }),
              ],
            }),
            keyValueInfoTable([
              ['គោត្តនាម និងនាម', '[ឈ្មោះពេញជាអក្សរខ្មែរ]  /  [FULL NAME IN LATIN]'],
              ['ភេទ & ថ្ងៃខែឆ្នាំកំណើត', '[ប្រុស / ស្រី] · ថ្ងៃទី [..] ខែ [..] ឆ្នាំ [....]'],
              ['តួនាទី / ថ្នាក់សិក្សា', '[មន្ត្រីរដ្ឋបាល / បុគ្គលិកគណនេយ្យ / សិស្សឆ្នាំទី ...]'],
              ['រយៈពេលបំពេញការងារ', 'ចាប់ពីថ្ងៃទី [..] ខែ [..] ឆ្នាំ [....] រហូតដល់បច្ចុប្បន្ន'],
              ['ប្រាក់បៀវត្សរ៍ប្រចាំខែ (បើមាន)', '[.........] USD (បំពេញសម្រាប់ស្នើសុំទិដ្ឋាការ ឬឥណទានធនាគារ)'],
              ['គោលបំណងប្រើប្រាស់', 'ប្រើប្រាស់សម្រាប់ [ស្នើសុំអាហារូបករណ៍ / ទិដ្ឋាការ / ភ្ជាប់សំណុំឯកសារផ្លូវការ]'],
            ], 36),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { before: 180, line: 340, after: 280 },
              indent: { firstLine: 560 },
              children: [
                new TextRun({
                  text: 'លិខិតបញ្ជាក់នេះត្រូវបានចេញជូនសាមីខ្លួនដើម្បីប្រើប្រាស់តាមផ្លូវការ និងមានសុពលភាពរយៈពេល ៩០ ថ្ងៃ គិតចាប់ពីថ្ងៃចុះហត្ថលេខានេះតទៅ។',
                  font: KHMER_BODY_FONT,
                  size: 20,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 40 },
              children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19 })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 520 },
              children: [new TextRun({ text: 'នាយក / ប្រធានធនធានមនុស្ស', font: KHMER_TITLE_FONT, size: 22, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({ text: '[ហត្ថលេខា ត្រា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-salary-certificate') {
    const payRows: [string, string, string, boolean][] = [
      ['ប្រាក់ខែគោលប្រចាំខែ (Basic Monthly Salary)', '$850.00', 'ប្រាក់បៀវត្សរ៍អចិន្ត្រៃយ៍', false],
      ['ប្រាក់ឧបត្ថម្ភតួនាទី (Position Allowance)', '$150.00', 'ប្រចាំខែ', false],
      ['ប្រាក់ឧបត្ថម្ភម្ហូបអាហារ និងដឹកជញ្ជូន (Meal & Transport)', '$80.00', 'ប្រចាំខែ', false],
      ['សរុបប្រាក់បៀវត្សរ៍ដុលប្រចាំខែ (Gross Monthly Salary)', '$1,080.00', 'មុនកាត់ពន្ធ', true],
      ['កាត់ទុកពន្ធលើប្រាក់បៀវត្សរ៍ និង ប.ស.ស (Tax & NSSF)', '-$45.00', 'តាមច្បាប់ពន្ធដារ', false],
      ['ប្រាក់បៀវត្សរ៍សុទ្ធទទួលបានប្រចាំខែ (Net Monthly Salary)', '$1,035.00', 'ផ្ទេរតាមធនាគាររៀងរាល់ថ្ងៃទី ២៥', true],
    ];

    return new Document({
      ...getOfficialWordDocMeta('លិខិតបញ្ជាក់ប្រាក់ខែផ្លូវការ (Salary Verification)', 'Official Salary Confirmation Certificate'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 880, right: 980, bottom: 900, left: 1020 } },
          },
          footers: { default: makeFooter('លិខិតបញ្ជាក់ប្រាក់ខែផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              spacing: { after: 25 },
              children: [new TextRun({ text: '[ឈ្មោះក្រុមហ៊ុន / ស្ថាប័ន / អង្គភាព]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 25 },
              children: [new TextRun({ text: 'អាសយដ្ឋាន៖ [ផ្ទះលេខ .. ផ្លូវ .. រាជធានីភ្នំពេញ] · លេខប៉ាតង់៖ [K00X-XXXXXXXXX]', font: KHMER_BODY_FONT, size: 17, color: '475569' })],
            }),
            new Paragraph({
              spacing: { after: 150 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ បបខ', font: KHMER_BODY_FONT, size: 19, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 50 },
              children: [new TextRun({ text: 'លិខិតបញ្ជាក់ប្រាក់ខែ', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 170 },
              children: [new TextRun({ text: 'CERTIFICATE OF EMPLOYMENT AND MONTHLY SALARY', font: KHMER_BODY_FONT, size: 18, bold: true, color: '334155' })],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 320, after: 140 },
              indent: { firstLine: 540 },
              children: [
                new TextRun({
                  text: 'នាយកគ្រប់គ្រង និងប្រធានផ្នែកធនធានមនុស្សនៃ [ឈ្មោះក្រុមហ៊ុន / ស្ថាប័ន] សូមបញ្ជាក់ជូនស្ថាប័នធនាគារ គ្រឹះស្ថានហិរញ្ញវត្ថុ ស្ថានទូត និងស្ថាប័នពាក់ព័ន្ធមេត្តាជ្រាបថា សាមីខ្លួនដែលមានឈ្មោះ និងព័ត៌មានខាងក្រោម ពិតជាកំពុងបម្រើការងារ និងទទួលបានប្រាក់បៀវត្សរ៍ប្រចាំខែនៅអង្គភាពយើងខ្ញុំប្រាកដមែន៖',
                  font: KHMER_BODY_FONT,
                  size: 19,
                }),
              ],
            }),
            keyValueInfoTable([
              ['គោត្តនាម និងនាម', '[ឈ្មោះពេញជាអក្សរខ្មែរ]  /  [FULL NAME IN LATIN]'],
              ['ភេទ & ថ្ងៃខែឆ្នាំកំណើត', '[ប្រុស / ស្រី] · ថ្ងៃទី [..] ខែ [..] ឆ្នាំ [....]'],
              ['លេខអត្តសញ្ញាណប័ណ្ណ / លិខិតឆ្លងដែន', '[XXXXXXXXX] · សញ្ជាតិ៖ ខ្មែរ'],
              ['អត្តលេខបុគ្គលិក & នាយកដ្ឋាន', 'ID: [EMP-0142] · ផ្នែក៖ [ហិរញ្ញវត្ថុ / ប្រតិបត្តិការ / IT]'],
              ['តួនាទី & ប្រភេទកិច្ចសន្យា', '[មន្ត្រីជំនាញ / ប្រធានផ្នែក] · កិច្ចសន្យាការងារអចិន្ត្រៃយ៍ (ពេញម៉ោង)'],
              ['ថ្ងៃចូលបម្រើការងារ', 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ [....] (អតីតភាពការងារ៖ [..] ឆ្នាំ [..] ខែ)'],
              ['គណនីធនាគារទទួលប្រាក់ខែ', '[ធនាគារ ABA / ACLEDA] · លេខគណនី៖ [000 XXX XXX]'],
            ], 36),
            new Paragraph({
              spacing: { before: 170, after: 80 },
              children: [new TextRun({ text: 'តារាងបំបែកប្រាក់បៀវត្សរ៍ប្រចាំខែ (Monthly Remuneration Breakdown)៖', font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    { t: 'បរិយាយចំណូល និងការកាត់ទុក', w: 50 },
                    { t: 'ទឹកប្រាក់ (USD)', w: 22 },
                    { t: 'សម្គាល់', w: 28 },
                  ].map(
                    (col) =>
                      new TableCell({
                        width: { size: col.w, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: '1E3A8A', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: col.w === 22 ? AlignmentType.RIGHT : AlignmentType.LEFT,
                            spacing: { before: 60, after: 60 },
                            children: [new TextRun({ text: col.t, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...payRows.map(([item, amount, note, highlight], idx) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        shading: {
                          type: ShadingType.CLEAR,
                          fill: highlight ? (idx === payRows.length - 1 ? 'DBEAFE' : 'EFF6FF') : idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF',
                          color: 'auto',
                        },
                        children: [
                          new Paragraph({
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: item, font: KHMER_BODY_FONT, size: 18, bold: highlight, color: idx === payRows.length - 1 ? '1E3A8A' : '0F172A' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        shading: {
                          type: ShadingType.CLEAR,
                          fill: highlight ? (idx === payRows.length - 1 ? 'DBEAFE' : 'EFF6FF') : idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF',
                          color: 'auto',
                        },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.RIGHT,
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: amount, font: KHMER_BODY_FONT, size: 18, bold: highlight, color: idx === payRows.length - 1 ? '1E3A8A' : '0F172A' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        shading: {
                          type: ShadingType.CLEAR,
                          fill: highlight ? (idx === payRows.length - 1 ? 'DBEAFE' : 'EFF6FF') : idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF',
                          color: 'auto',
                        },
                        children: [
                          new Paragraph({
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: note, font: KHMER_BODY_FONT, size: 17, color: '475569' })],
                          }),
                        ],
                      }),
                    ],
                  })
                ),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { before: 150, line: 320, after: 180 },
              indent: { firstLine: 540 },
              children: [
                new TextRun({
                  text: 'លិខិតបញ្ជាក់ប្រាក់ខែនេះត្រូវបានចេញជូនតាមសំណើរបស់សាមីខ្លួនដើម្បីប្រើប្រាស់សម្រាប់ [ស្នើសុំឥណទានធនាគារ / ទិដ្ឋាការ / គោលបំណងស្របច្បាប់] និងមានសុពលភាពរយៈពេល ៩០ ថ្ងៃ។ សម្រាប់ការផ្ទៀងផ្ទាត់បន្ថែម សូមទំនាក់ទំនងផ្នែកធនធានមនុស្ស ទូរស័ព្ទ៖ [0XX XXX XXX] ឬអ៊ីមែល៖ [hr@company.com.kh]។',
                  font: KHMER_BODY_FONT,
                  size: 19,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      borders: NO_BORDER,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 30 },
                          children: [new TextRun({ text: 'រៀបចំ និងត្រួតពិនិត្យដោយ', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 440 },
                          children: [new TextRun({ text: 'ប្រធានផ្នែកធនធានមនុស្ស (HR Manager)', font: KHMER_TITLE_FONT, size: 19, bold: true })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ហត្ថលេខា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      borders: NO_BORDER,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 30 },
                          children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 440 },
                          children: [new TextRun({ text: 'បានឃើញ និងអនុម័ត · នាយកស្ថាប័ន', font: KHMER_TITLE_FONT, size: 20, bold: true })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ហត្ថលេខា ត្រា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-mission-order') {
    return new Document({
      ...getOfficialWordDocMeta('លិខិតបញ្ជាបេសកកម្មផ្លូវការ (Mission Order)', 'Official Cambodian Mission Order'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 960, right: 980, bottom: 960, left: 1040 } },
          },
          footers: { default: makeFooter('លិខិតបញ្ជាបេសកកម្មផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: '[ឈ្មោះក្រសួង / ស្ថាប័ន / អង្គភាព]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 180 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ បបក', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [new TextRun({ text: 'លិខិតបញ្ជាបេសកកម្ម', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
            }),
            keyValueInfoTable([
              ['បញ្ជាឱ្យលោក / លោកស្រី', '១. [ឈ្មោះពេញ] · តួនាទី៖ [ប្រធានក្រុម]\n២. [ឈ្មោះពេញ] · តួនាទី៖ [សមាជិក]'],
              ['ទីកន្លែងបំពេញបេសកកម្ម', '[មន្ទីរ / ខេត្តសៀមរាប / បាត់ដំបង]'],
              ['កម្មវត្ថុនៃបេសកកម្ម', '[ចុះត្រួតពិនិត្យវឌ្ឍនភាពគម្រោង / ចូលរួមវគ្គបណ្តុះបណ្តាលផ្លូវការ]'],
              ['កាលបរិច្ឆេទចេញ-ត្រឡប់', 'ចេញដំណើរ៖ [../../2026] · ត្រឡប់មកវិញ៖ [../../2026] (រយៈពេល [..] ថ្ងៃ)'],
              ['មធ្យោបាយធ្វើដំណើរ', '[រថយន្តស្ថាប័ន ផ្លាកលេខ ....... / មធ្យោបាយផ្ទាល់ខ្លួន]'],
              ['ប្រាក់បេសកកម្ម & ស្នាក់នៅ', 'គិតតាមគោលការណ៍ហិរញ្ញវត្ថុរបស់ [ឈ្មោះស្ថាប័ន]'],
            ]),
            new Paragraph({
              spacing: { before: 200, after: 100 },
              children: [new TextRun({ text: 'កំណត់ត្រាបញ្ជាក់របស់អង្គភាពទទួលបេសកកម្ម (Arrival & Departure Endorsement)៖', font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ថ្ងៃមកដល់ (Arrival)', 'ថ្ងៃចេញដំណើរ (Departure)', 'ហត្ថលេខា & ត្រាអង្គភាពទទួល'].map(
                    (h) =>
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: '1E3A8A', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 65, after: 65 },
                            children: [new TextRun({ text: h, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                new TableRow({
                  children: ['ថ្ងៃទី ....../....../ ២០២៦', 'ថ្ងៃទី ....../....../ ២០២៦', '\n\n(ឈ្មោះ ហត្ថលេខា និងត្រា)'].map(
                    (v) =>
                      new TableCell({
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 140, after: 140 },
                            children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 18 })],
                          }),
                        ],
                      })
                  ),
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { before: 220, after: 40 },
              children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19 })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 480 },
              children: [new TextRun({ text: 'ប្រធានស្ថាប័ន / នាយក', font: KHMER_TITLE_FONT, size: 22, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({ text: '[ហត្ថលេខា និងត្រា]', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-rental-contract') {
    return new Document({
      ...getOfficialWordDocMeta('កិច្ចសន្យាជួលផ្ទះ / ការិយាល័យផ្លូវការ (Rental Contract)', 'Official Cambodian Lease Agreement'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 940, right: 980, bottom: 940, left: 1040 } },
          },
          footers: { default: makeFooter('កិច្ចសន្យាជួលអចលនទ្រព្យផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 60 },
              children: [new TextRun({ text: 'កិច្ចសន្យាជួលផ្ទះ / ទីតាំងការិយាល័យ', font: KHMER_TITLE_FONT, size: 30, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [new TextRun({ text: 'ធ្វើនៅ [រាជធានីភ្នំពេញ], ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
            keyValueInfoTable([
              ['ម្ចាស់ទីតាំង (ភាគី ក)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · អត្តសញ្ញាណប័ណ្ណ៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
              ['អ្នកជួល (ភាគី ខ)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · អត្តសញ្ញាណប័ណ្ណ/លិខិតឆ្លងដែន៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
              ['ទីតាំងជួល', 'ផ្ទះលេខ [..] ផ្លូវលេខ [..] សង្កាត់ [..] ខណ្ឌ [..] រាជធានីភ្នំពេញ'],
              ['រយៈពេលជួល & តម្លៃ', '[១២] ខែ (ពីថ្ងៃទី [../../2026] ដល់ [../../2027]) · ថ្លៃជួល៖ [......] USD/ខែ · ប្រាក់កក់៖ [......] USD'],
            ]),
            ...[
              { k: 'ប្រការ ១ (ការទូទាត់ឈ្នួល)៖ ', v: 'ភាគី «ខ» ត្រូវបង់ថ្លៃជួលជូនភាគី «ក» នៅរៀងរាល់ថ្ងៃទី ០១ ដល់ ០៥ នៃខែនីមួយៗ។' },
              { k: 'ប្រការ ២ (ទឹក ភ្លើង និងសំរាម)៖ ', v: 'ថ្លៃប្រើប្រាស់អគ្គិសនី ទឹកស្អាត អ៊ីនធឺណិត និងសេវាសំរាមជាបន្ទុករបស់ភាគី «ខ» តាមវិក្កយបត្រជាក់ស្តែង។' },
              { k: 'ប្រការ ៣ (ការថែទាំ និងហាមឃាត់)៖ ', v: 'ភាគី «ខ» ត្រូវថែរក្សាទីតាំងឱ្យបានស្អាត និងហាមប្រើប្រាស់សម្រាប់សកម្មភាពខុសច្បាប់ ឬជួលបន្តដោយគ្មានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ។' },
              { k: 'ប្រការ ៤ (ការបញ្ចប់កិច្ចសន្យាមុនកំណត់)៖ ', v: 'ភាគីដែលចង់បញ្ចប់កិច្ចសន្យាមុនកំណត់ ត្រូវជូនដំណឹងជាមុនយ៉ាងតិច ៣០ ថ្ងៃ និងទូទាត់កាតព្វកិច្ចទឹកភ្លើងឱ្យរួចរាល់។' },
            ].map((a) =>
              new Paragraph({
                alignment: AlignmentType.BOTH,
                spacing: { before: 110, line: 320, after: 70 },
                indent: { firstLine: 480 },
                children: [
                  new TextRun({ text: a.k, font: KHMER_BODY_FONT, bold: true, size: 19 }),
                  new TextRun({ text: a.v, font: KHMER_BODY_FONT, size: 19 }),
                ],
              })
            ),
            new Paragraph({ spacing: { before: 180 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ស្នាមមេដៃម្ចាស់ទីតាំង (ភាគី ក)', 'សាក្សី (Witness)', 'ស្នាមមេដៃអ្នកជួល (ភាគី ខ)'].map(
                    (lbl) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 520 },
                            children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 18 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: '[ឈ្មោះពេញ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                          }),
                        ],
                      })
                  ),
                }),
              ],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-handover') {
    const items = [
      ['1', 'កុំព្យូទ័រយួរដៃ (Laptop Dell Latitude)', '1 គ្រឿង', 'ល្អ 100%', 'រួមទាំងឆ្នាំងសាក'],
      ['2', 'សោទូឯកសារ និងសោការិយាល័យ', '2 ចង្កោម', 'គ្រប់ចំនួន', 'ប្រគល់ជូនរដ្ឋបាល'],
      ['3', 'សំណុំឯកសារកិច្ចសន្យាប្រចាំឆ្នាំ ២០២៦', '3 សំណុំ', 'ពេញលេញ', 'មានបញ្ជីឈ្មោះភ្ជាប់'],
      ['4', 'តួលេខគណនី & ពាក្យសម្ងាត់ប្រព័ន្ធការងារ', '1 ស្រោមសំបុត្រ', 'បិទជិត', 'ផ្ទៀងផ្ទាត់រួច'],
    ];

    return new Document({
      ...getOfficialWordDocMeta('កំណត់ហេតុប្រគល់-ទទួលផ្លូវការ (Handover Minutes)', 'Official Handover Minutes'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 960, right: 980, bottom: 960, left: 1020 } },
          },
          footers: { default: makeFooter('កំណត់ហេតុប្រគល់-ទទួលផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 60 },
              children: [new TextRun({ text: 'កំណត់ហេតុប្រគល់ - ទទួល', font: KHMER_TITLE_FONT, size: 30, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [new TextRun({ text: 'ស្តីពីការប្រគល់-ទទួល [តួនាទីការងារ / សម្ភារៈសារពើភណ្ឌ / ឯកសាររដ្ឋបាល]', font: KHMER_BODY_FONT, size: 20, bold: true })],
            }),
            keyValueInfoTable([
              ['អ្នកប្រគល់ (Handing Over)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · តួនាទី៖ [............] · ផ្នែក៖ [............]'],
              ['អ្នកទទួល (Receiving)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · តួនាទី៖ [............] · ផ្នែក៖ [............]'],
              ['សាក្សី / អ្នកត្រួតពិនិត្យ', 'ឈ្មោះ៖ [ឈ្មោះប្រធានផ្នែករដ្ឋបាល] · ថ្ងៃប្រគល់ទទួល៖ [../../2026]'],
            ]),
            new Paragraph({ spacing: { before: 160 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    { t: 'ល.រ', w: 8 },
                    { t: 'បរិយាយសម្ភារៈ / ឯកសារ', w: 38 },
                    { t: 'ចំនួន', w: 16 },
                    { t: 'ស្ថានភាព', w: 16 },
                    { t: 'កំណត់សម្គាល់', w: 22 },
                  ].map(
                    (c) =>
                      new TableCell({
                        width: { size: c.w, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: '1E3A8A', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: c.w === 38 ? AlignmentType.LEFT : AlignmentType.CENTER,
                            spacing: { before: 65, after: 65 },
                            children: [new TextRun({ text: c.t, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...items.map(
                  (row, idx) =>
                    new TableRow({
                      children: row.map(
                        (v, ci) =>
                          new TableCell({
                            shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                            children: [
                              new Paragraph({
                                alignment: ci === 1 || ci === 4 ? AlignmentType.LEFT : AlignmentType.CENTER,
                                spacing: { before: 60, after: 60 },
                                children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 18 })],
                              }),
                            ],
                          })
                      ),
                    })
                ),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { before: 160, line: 320, after: 220 },
              indent: { firstLine: 480 },
              children: [
                new TextRun({
                  text: 'កំណត់ហេតុនេះបានពិនិត្យផ្ទៀងផ្ទាត់ត្រឹមត្រូវចំពោះមុខភាគីទាំងពីរ និងសាក្សី ហើយត្រូវបានរក្សាទុកជាភស្តុតាងផ្លូវការ។',
                  font: KHMER_BODY_FONT,
                  size: 19,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ហត្ថលេខាអ្នកប្រគល់', 'បានឃើញ និងឯកភាព (ប្រធាន)', 'ហត្ថលេខាអ្នកទទួល'].map(
                    (lbl) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 520 },
                            children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 18 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: '[ឈ្មោះពេញ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                          }),
                        ],
                      })
                  ),
                }),
              ],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-proposal-request') {
    return new Document({
      ...getOfficialWordDocMeta('លិខិតស្នើសុំគោលការណ៍ផ្លូវការ (Request for Approval)', 'Official Administrative Proposal'),
      sections: [
        {
          properties: {
            page: { size: { width: 11906, height: 16838 }, margin: { top: 960, right: 1000, bottom: 960, left: 1060 } },
          },
          footers: { default: makeFooter('លិខិតស្នើសុំគោលការណ៍ផ្លូវការ') },
          children: [
            ...royalMottoHeader(),
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: '[ឈ្មោះស្ថាប័ន / នាយកដ្ឋាន / ផ្នែក]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 160 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ សណ', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [new TextRun({ text: 'គោរពជូន', font: KHMER_TITLE_FONT, size: 24, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [new TextRun({ text: 'លោក / លោកស្រី [អគ្គនាយក / នាយកសាលា / ប្រធានស្ថាប័ន]', font: KHMER_TITLE_FONT, size: 22, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              spacing: { after: 80 },
              children: [
                new TextRun({ text: 'កម្មវត្ថុ៖ ', font: KHMER_BODY_FONT, bold: true, size: 21 }),
                new TextRun({ text: 'សំណើសុំគោលការណ៍អនុញ្ញាត [រៀបចំវគ្គបណ្តុះបណ្តាល / ចំណាយថវិកាទិញសម្ភារៈការិយាល័យ]។', font: KHMER_BODY_FONT, size: 21 }),
              ],
            }),
            new Paragraph({
              spacing: { after: 160 },
              children: [
                new TextRun({ text: 'យោង៖ ', font: KHMER_BODY_FONT, bold: true, size: 21 }),
                new TextRun({ text: 'ផែនការសកម្មភាពប្រចាំត្រីមាស និងតម្រូវការជាក់ស្តែងរបស់ផ្នែក។', font: KHMER_BODY_FONT, size: 21 }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 330, after: 160 },
              indent: { firstLine: 560 },
              children: [
                new TextRun({
                  text: 'សេចក្តីដូចមានចែងក្នុងកម្មវត្ថុ និងយោងខាងលើ ខ្ញុំបាទ/នាងខ្ញុំសូមគោរពរាយការណ៍ និងស្នើសុំគោលការណ៍អនុញ្ញាតដ៏ខ្ពង់ខ្ពស់ពី លោក/លោកស្រីនាយក លើគម្រោងចំណាយដូចតារាងសង្ខេបខាងក្រោម៖',
                  font: KHMER_BODY_FONT,
                  size: 20,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ល.រ', 'បរិយាយការងារ / សម្ភារៈ', 'បរិមាណ', 'ថវិកាប៉ាន់ស្មាន ($)'].map(
                    (h) =>
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: '1E3A8A', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 60, after: 60 },
                            children: [new TextRun({ text: h, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...[
                  ['1', 'សម្ភារៈសិក្សា និងក្រដាសបោះពុម្ព A4', '15 កញ្ចប់', '$95.00'],
                  ['2', 'ទឹកថ្នាំម៉ាស៊ីនព្រីន និងថែទាំកុំព្យូទ័រ', '4 ប្រអប់', '$140.00'],
                  ['3', 'សរុបថវិកាស្នើសុំ', '', '$235.00'],
                ].map((r, i) =>
                  new TableRow({
                    children: r.map(
                      (v, ci) =>
                        new TableCell({
                          shading: { type: ShadingType.CLEAR, fill: i === 2 ? 'DBEAFE' : 'FFFFFF', color: 'auto' },
                          children: [
                            new Paragraph({
                              alignment: ci === 1 ? AlignmentType.LEFT : ci === 3 ? AlignmentType.RIGHT : AlignmentType.CENTER,
                              spacing: { before: 55, after: 55 },
                              children: [new TextRun({ text: v, font: KHMER_BODY_FONT, bold: i === 2, size: 18 })],
                            }),
                          ],
                        })
                    ),
                  })
                ),
              ],
            }),
            new Paragraph({ spacing: { before: 180 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 52, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 70, after: 50 },
                          children: [new TextRun({ text: 'មតិអនុញ្ញាតរបស់ថ្នាក់ដឹកនាំ', font: KHMER_TITLE_FONT, size: 20, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 360 },
                          children: [new TextRun({ text: '☐ ឯកភាព      ☐ មិនឯកភាព      ☐ ពិនិត្យបន្ថែម', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 70 },
                          children: [new TextRun({ text: 'ហត្ថលេខា & កាលបរិច្ឆេទ៖ ........../........../២០២៦', font: KHMER_BODY_FONT, size: 17, color: '64748B' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 48, type: WidthType.PERCENTAGE },
                      borders: NO_BORDER,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 70, after: 40 },
                          children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 420 },
                          children: [new TextRun({ text: 'អ្នកស្នើសុំ / ប្រធានផ្នែក', font: KHMER_BODY_FONT, bold: true, size: 19 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ឈ្មោះពេញ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });
  }

  return null;
}

// ── Additional Official Excel Registers (.xlsx) ──────────────────────────────

export function buildExtendedOfficialExcelWorkbook(templateId: string): XLSX.WorkBook | null {
  const wb = XLSX.utils.book_new();

  if (templateId === 'excel-official-procurement') {
    const reqRows: (string | number)[][] = [
      ['សំណើសុំថវិកា និងបញ្ជាទិញផ្លូវការ (Official Purchase Requisition — USD / KHR)'],
      ['លេខសំណើ', 'PR-2026-088', 'ផ្នែកស្នើសុំ', 'រដ្ឋបាល & IT', 'អត្រាប្តូរប្រាក់', 4100],
      [],
      ['ល.រ', 'បរិយាយទំនិញ / សេវាកម្ម', 'ឯកតា', 'បរិមាណ', 'តម្លៃរាយ ($)', 'សរុប ($)', 'ស្ថានភាពអនុម័ត'],
      [1, 'កុំព្យូទ័រលើតុសម្រាប់បន្ទប់សិក្សា', 'គ្រឿង', 5, 420, 0, 'អនុម័ត'],
      [2, 'ក្តាចុច USB ភាសាខ្មែរ/EN', 'គ្រឿង', 15, 11.5, 0, 'អនុម័ត'],
      [3, 'ក្រដាសបោះពុម្ព A4 Double A (80gsm)', 'កេះ', 12, 22, 0, 'អនុម័ត'],
      [4, 'ម៉ាស៊ីនព្រីន LaserJet Pro', 'គ្រឿង', 1, 285, 0, 'កំពុងពិនិត្យ'],
      [5, 'ទឹកថ្នាំម៉ាស៊ីនព្រីនដើម', 'ប្រអប់', 4, 48, 0, 'អនុម័ត'],
    ];
    const wsReq = XLSX.utils.aoa_to_sheet(reqRows);
    for (let r = 5; r <= 9; r++) {
      wsReq[`E${r}`].z = '$#,##0.00';
      wsReq[`F${r}`] = { t: 'n', f: `D${r}*E${r}`, z: '$#,##0.00' };
    }
    wsReq['E11'] = { t: 's', v: 'សរុបរងដែលអនុម័ត (SUMIF)' };
    wsReq['F11'] = { t: 'n', f: 'SUMIF(G5:G9,"អនុម័ត",F5:F9)', z: '$#,##0.00' };
    wsReq['E12'] = { t: 's', v: 'អាករលើតម្លៃបន្ថែម (VAT 10%)' };
    wsReq['F12'] = { t: 'n', f: 'ROUND(F11*0.1,2)', z: '$#,##0.00' };
    wsReq['E13'] = { t: 's', v: 'សរុបរួមជាដុល្លារ (USD)' };
    wsReq['F13'] = { t: 'n', f: 'F11+F12', z: '$#,##0.00' };
    wsReq['E14'] = { t: 's', v: 'សរុបរួមជាប្រាក់រៀល (KHR)' };
    wsReq['F14'] = { t: 'n', f: 'ROUND(F13*$F$2,0)', z: '#,##0" ៛"' };
    wsReq['!ref'] = 'A1:G14';
    wsReq['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
    wsReq['!cols'] = [{ wch: 7 }, { wch: 32 }, { wch: 10 }, { wch: 11 }, { wch: 15 }, { wch: 16 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsReq, 'សំណើបញ្ជាទិញ');

    const quoteRows: (string | number)[][] = [
      ['តារាងប្រៀបធៀបតម្លៃអ្នកផ្គត់ផ្គង់ ៣ ក្រុមហ៊ុន (MIN Quote Selection)'],
      ['មុខទំនិញ', 'ក្រុមហ៊ុន A ($)', 'ក្រុមហ៊ុន B ($)', 'ក្រុមហ៊ុន C ($)', 'តម្លៃទាបបំផុត (MIN)', 'អ្នកផ្គត់ផ្គង់ជ្រើសរើស'],
      ['កុំព្យូទ័រលើតុ 5 គ្រឿង', 2150, 2100, 2220, 0, ''],
      ['ក្តាចុច USB 15 គ្រឿង', 180, 172.5, 195, 0, ''],
      ['ក្រដាស A4 (12 កេះ)', 270, 264, 258, 0, ''],
    ];
    const wsQuote = XLSX.utils.aoa_to_sheet(quoteRows);
    for (let r = 3; r <= 5; r++) {
      ['B', 'C', 'D'].forEach((c) => {
        wsQuote[`${c}${r}`].z = '$#,##0.00';
      });
      wsQuote[`E${r}`] = { t: 'n', f: `MIN(B${r}:D${r})`, z: '$#,##0.00' };
      wsQuote[`F${r}`] = {
        t: 's',
        f: `IF(E${r}=B${r},"ក្រុមហ៊ុន A",IF(E${r}=C${r},"ក្រុមហ៊ុន B","ក្រុមហ៊ុន C"))`,
      };
    }
    wsQuote['!ref'] = 'A1:F5';
    wsQuote['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
    wsQuote['!cols'] = [{ wch: 26 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 20 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, wsQuote, 'ប្រៀបធៀបតម្លៃ');
    return wb;
  }

  if (templateId === 'excel-official-leave-register') {
    const staffRows: (string | number)[][] = [
      ['តារាងគ្រប់គ្រងច្បាប់ឈប់សម្រាកបុគ្គលិកផ្លូវការ (Staff Leave Balance — SUMIFS & IF)'],
      ['អត្តលេខ', 'ឈ្មោះបុគ្គលិក', 'ផ្នែក', 'សិទ្ធិប្រចាំឆ្នាំ', 'ឈប់ប្រចាំឆ្នាំ', 'ឈប់ឈឺ', 'ធុរៈផ្ទាល់ខ្លួន', 'សល់ប្រចាំឆ្នាំ', 'ស្ថានភាព'],
      ['EMP-01', 'សុខ វិបុល', 'រដ្ឋបាល', 18, 0, 0, 0, 0, ''],
      ['EMP-02', 'ចាន់ ដារ៉ា', 'ហិរញ្ញវត្ថុ', 18, 0, 0, 0, 0, ''],
      ['EMP-03', 'កែវ ស្រីពៅ', 'បណ្តុះបណ្តាល', 18, 0, 0, 0, 0, ''],
      ['EMP-04', 'ហេង ពិសិដ្ឋ', 'IT Support', 18, 0, 0, 0, 0, ''],
      ['EMP-05', 'ពេជ្រ នីតា', 'រដ្ឋបាល', 18, 0, 0, 0, 0, ''],
    ];
    const wsBal = XLSX.utils.aoa_to_sheet(staffRows);
    for (let r = 3; r <= 7; r++) {
      wsBal[`E${r}`] = { t: 'n', f: `SUMIFS('កំណត់ត្រាសុំច្បាប់'!$E$3:$E$20,'កំណត់ត្រាសុំច្បាប់'!$A$3:$A$20,A${r},'កំណត់ត្រាសុំច្បាប់'!$C$3:$C$20,"ប្រចាំឆ្នាំ")` };
      wsBal[`F${r}`] = { t: 'n', f: `SUMIFS('កំណត់ត្រាសុំច្បាប់'!$E$3:$E$20,'កំណត់ត្រាសុំច្បាប់'!$A$3:$A$20,A${r},'កំណត់ត្រាសុំច្បាប់'!$C$3:$C$20,"ឈឺ")` };
      wsBal[`G${r}`] = { t: 'n', f: `SUMIFS('កំណត់ត្រាសុំច្បាប់'!$E$3:$E$20,'កំណត់ត្រាសុំច្បាប់'!$A$3:$A$20,A${r},'កំណត់ត្រាសុំច្បាប់'!$C$3:$C$20,"ធុរៈ")` };
      wsBal[`H${r}`] = { t: 'n', f: `D${r}-E${r}` };
      wsBal[`I${r}`] = { t: 's', f: `IF(H${r}<0,"លើសកំណត់",IF(H${r}<=3,"ជិតអស់សិទ្ធិ","ធម្មតា"))` };
    }
    wsBal['C9'] = { t: 's', v: 'សរុបថ្ងៃឈប់ប្រចាំឆ្នាំ' };
    wsBal['E9'] = { t: 'n', f: 'SUM(E3:E7)' };
    wsBal['H9'] = { t: 'n', f: 'SUM(H3:H7)' };
    wsBal['!ref'] = 'A1:I9';
    wsBal['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
    wsBal['!cols'] = [{ wch: 11 }, { wch: 20 }, { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 11 }, { wch: 14 }, { wch: 14 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsBal, 'បញ្ជីច្បាប់ឈប់សម្រាក');

    const logRows: (string | number)[][] = [
      ['កំណត់ត្រាសំណើសុំច្បាប់ឈប់សម្រាកប្រចាំឆ្នាំ ២០២៦'],
      ['អត្តលេខ', 'ឈ្មោះបុគ្គលិក', 'ប្រភេទច្បាប់', 'ថ្ងៃចាប់ផ្តើម', 'ចំនួនថ្ងៃ', 'អ្នកអនុម័ត'],
      ['EMP-01', 'សុខ វិបុល', 'ប្រចាំឆ្នាំ', '2026-04-10', 3, 'នាយក'],
      ['EMP-02', 'ចាន់ ដារ៉ា', 'ឈឺ', '2026-05-14', 2, 'នាយក'],
      ['EMP-03', 'កែវ ស្រីពៅ', 'ប្រចាំឆ្នាំ', '2026-07-01', 5, 'នាយក'],
      ['EMP-04', 'ហេង ពិសិដ្ឋ', 'ធុរៈ', '2026-09-20', 2, 'ប្រធានផ្នែក'],
      ['EMP-01', 'សុខ វិបុល', 'ប្រចាំឆ្នាំ', '2026-11-12', 4, 'នាយក'],
      ['EMP-05', 'ពេជ្រ នីតា', 'ប្រចាំឆ្នាំ', '2026-12-04', 16, 'នាយក'],
    ];
    const wsLog = XLSX.utils.aoa_to_sheet(logRows);
    wsLog['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
    wsLog['!cols'] = [{ wch: 11 }, { wch: 20 }, { wch: 15 }, { wch: 14 }, { wch: 11 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsLog, 'កំណត់ត្រាសុំច្បាប់');
    return wb;
  }

  return null;
}

// ── Additional Official PowerPoint Decks (.pptx, 6 slides) ───────────────────

export function buildExtendedOfficialPowerPointDeck(templateId: string): PptxGenJS | null {
  if (templateId === 'ppt-official-policy-seminar') {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9';
    pptx.title = 'Official Policy Seminar Deck';
    const psf = 'សិក្ខាសាលាផ្សព្វផ្សាយគោលនយោបាយផ្លូវការ · ឆ្នាំ ២០២៦';

    const s1 = pptx.addSlide();
    s1.background = { color: '064E3B' };
    s1.addShape('rect', { x: 0, y: 0, w: 10, h: 0.16, fill: { color: 'F59E0B' } });
    s1.addShape('rect', { x: 0, y: 5.05, w: 10, h: 0.575, fill: { color: 'F59E0B' } });
    s1.addText('ព្រះរាជាណាចក្រកម្ពុជា · ជាតិ សាសនា ព្រះមហាក្សត្រ', { x: 0.8, y: 0.55, w: 8.4, h: 0.55, align: 'center', fontSize: 18, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
    s1.addText('សិក្ខាសាលាផ្សព្វផ្សាយគោលនយោបាយ និងបទដ្ឋានគតិយុត្ត', { x: 0.7, y: 1.75, w: 8.6, h: 1.15, align: 'center', fontSize: 32, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('រៀបចំដោយ៖ [ឈ្មោះក្រសួង / មន្ទីរ / ស្ថាប័ន]', { x: 0.8, y: 3.1, w: 8.4, h: 0.6, align: 'center', fontSize: 20, color: 'D1FAE5', fontFace: KHMER_BODY_FONT });
    s1.addText('រាជធានីភ្នំពេញ · ឆ្នាំ ២០២៦', { x: 0.8, y: 5.14, w: 8.4, h: 0.4, align: 'center', fontSize: 15, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s1.addNotes('ស្វាគមន៍គណៈអធិបតី និងសិក្ខាកាមទាំងអស់ចូលរួមក្នុងសិក្ខាសាលាផ្លូវការ។');
    addOfficialPptSlideFooter(s1, `${psf} · ទំព័រ 1/6`, true);

    const s2 = pptx.addSlide();
    s2.addText('១. គោលបំណងនៃសិក្ខាសាលា', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '064E3B', fontFace: KHMER_BODY_FONT });
    s2.addText('• ពន្យល់ពីខ្លឹមសារគោលនយោបាយ និងបទប្បញ្ញត្តិថ្មី\n• ពង្រឹងការអនុវត្តរួមគ្នាឱ្យមានតម្លាភាព និងប្រសិទ្ធភាព\n• ផ្លាស់ប្តូរមតិយោបល់ និងដោះស្រាយបញ្ហាប្រឈមជាក់ស្តែង', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.8, fontSize: 21, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s2, `${psf} · ទំព័រ 2/6`);

    const s3 = pptx.addSlide();
    s3.addText('២. សសរស្តម្ភសំខាន់ៗទាំង ៣', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '064E3B', fontFace: KHMER_BODY_FONT });
    ['នីតិវិធីរដ្ឋបាលរហ័ស', 'ស្តង់ដារឯកសារឌីជីថល', 'គណនេយ្យភាព & តាមដាន'].forEach((t, i) => {
      const x = 0.7 + i * 3.0;
      s3.addShape('roundRect', { x, y: 1.8, w: 2.65, h: 2.5, fill: { color: 'ECFDF5' }, line: { color: '059669', width: 1.5 } });
      s3.addText(`0${i + 1}`, { x, y: 2.05, w: 2.65, h: 0.5, align: 'center', fontSize: 22, bold: true, color: '059669' });
      s3.addText(t, { x: x + 0.15, y: 2.7, w: 2.35, h: 1.0, align: 'center', fontSize: 18, bold: true, color: '064E3B', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s3, `${psf} · ទំព័រ 3/6`);

    const s4 = pptx.addSlide();
    s4.addText('៣. កម្មវិធីលម្អិតនៃសិក្ខាសាលា', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '064E3B', fontFace: KHMER_BODY_FONT });
    s4.addTable(
      [
        [
          { text: 'ម៉ោង', options: { bold: true, fill: { color: '064E3B' }, color: 'FFFFFF' } },
          { text: 'ប្រធានបទ', options: { bold: true, fill: { color: '064E3B' }, color: 'FFFFFF' } },
          { text: 'វាគ្មិន', options: { bold: true, fill: { color: '064E3B' }, color: 'FFFFFF' } },
        ],
        [{ text: '08:00 – 08:30' }, { text: 'ចុះឈ្មោះ & ពិធីបើកកម្មវិធី' }, { text: 'គណៈអធិបតី' }],
        [{ text: '08:30 – 10:00' }, { text: 'បទបង្ហាញគោលនយោបាយថ្មី' }, { text: 'វាគ្មិនជំនាញ' }],
        [{ text: '10:15 – 11:30' }, { text: 'ពិភាក្សា និងសំណួរ-ចម្លើយ' }, { text: 'សិក្ខាកាមទាំងអស់' }],
      ],
      { x: 0.7, y: 1.5, w: 8.6, rowH: 0.72, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'CBD5E1' } }
    );
    addOfficialPptSlideFooter(s4, `${psf} · ទំព័រ 4/6`);

    const s5 = pptx.addSlide();
    s5.addText('៤. ផែនការផ្សព្វផ្សាយបន្ត', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '064E3B', fontFace: KHMER_BODY_FONT });
    s5.addText('• អនុវត្តទម្រង់ឯកសារស្តង់ដាររួមគ្នាគ្រប់អង្គភាពក្រោមឱវាទ\n• បញ្ជូនរបាយការណ៍លទ្ធផលរៀងរាល់ដំណាច់ខែ\n• បើកវគ្គបណ្តុះបណ្តាលបន្ថែមសម្រាប់បុគ្គលិកថ្មី', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.8, fontSize: 21, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s5, `${psf} · ទំព័រ 5/6`);

    const s6 = pptx.addSlide();
    s6.background = { color: '064E3B' };
    s6.addText('សូមថ្លែងអំណរគុណ & សំណួរ-ចម្លើយ!', { x: 0.8, y: 2.1, w: 8.4, h: 1.0, align: 'center', fontSize: 32, bold: true, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s6, `${psf} · ទំព័រ 6/6`, true);
    return pptx;
  }

  if (templateId === 'ppt-official-project-review') {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9';
    pptx.title = 'Official Project & Budget Review';
    const prf = 'របាយការណ៍វាយតម្លៃគម្រោង និងថវិកាផ្លូវការ · Q4 2026';

    const s1 = pptx.addSlide();
    s1.background = { color: '1E293B' };
    s1.addShape('rect', { x: 0, y: 0, w: 0.35, h: 5.625, fill: { color: '2563EB' } });
    s1.addText('ព្រះរាជាណាចក្រកម្ពុជា · ជាតិ សាសនា ព្រះមហាក្សត្រ', { x: 0.8, y: 0.65, w: 8.4, h: 0.5, fontSize: 16, color: '93C5FD', fontFace: KHMER_BODY_FONT });
    s1.addText('របាយការណ៍វាយតម្លៃគម្រោង និងថវិកាផ្លូវការ', { x: 0.8, y: 1.85, w: 8.4, h: 1.1, fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('គម្រោង៖ [ឈ្មោះគម្រោង] · ត្រីមាសទី ៤ ឆ្នាំ ២០២៦', { x: 0.8, y: 3.1, w: 8.4, h: 0.6, fontSize: 20, color: 'CBD5E1', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s1, `${prf} · ទំព័រ 1/6`, true);

    const s2 = pptx.addSlide();
    s2.addText('សង្ខេបលទ្ធផលអនុវត្តគម្រោង', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E293B', fontFace: KHMER_BODY_FONT });
    [
      { v: '92%', l: 'វឌ្ឍនភាពសរុប' },
      { v: '$46,200', l: 'ចំណាយជាក់ស្តែង' },
      { v: '4 / 4', l: 'ដំណាក់កាលសម្រេច' },
    ].forEach((k, i) => {
      const x = 0.7 + i * 3.0;
      s2.addShape('roundRect', { x, y: 1.85, w: 2.65, h: 2.2, fill: { color: 'EFF6FF' }, line: { color: '2563EB', width: 1.5 } });
      s2.addText(k.v, { x, y: 2.25, w: 2.65, h: 0.8, align: 'center', fontSize: 30, bold: true, color: '1D4ED8' });
      s2.addText(k.l, { x, y: 3.15, w: 2.65, h: 0.5, align: 'center', fontSize: 16, color: '1E293B', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s2, `${prf} · ទំព័រ 2/6`);

    const s3 = pptx.addSlide();
    s3.addText('ប្រៀបធៀបថវិកាផែនការ vs ចំណាយជាក់ស្តែង ($)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 24, bold: true, color: '1E293B', fontFace: KHMER_BODY_FONT });
    s3.addChart(
      pptx.ChartType.bar,
      [
        { name: 'ផែនការ ($)', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [12000, 14000, 13000, 11000] },
        { name: 'ចំណាយពិត ($)', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [11200, 13500, 12100, 9400] },
      ],
      { x: 0.8, y: 1.35, w: 8.4, h: 3.65, chartColors: ['94A3B8', '2563EB'], showLegend: true, showValue: true }
    );
    s3.addNotes('Right-click → Edit Data ដើម្បីកែប្រែតួលេខថវិកាផែនការ និងចំណាយពិត។');
    addOfficialPptSlideFooter(s3, `${prf} · ទំព័រ 3/6`);

    const s4 = pptx.addSlide();
    s4.addText('ហានិភ័យ និងដំណោះស្រាយ', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E293B', fontFace: KHMER_BODY_FONT });
    s4.addTable(
      [
        [
          { text: 'ហានិភ័យ', options: { bold: true, fill: { color: '1E293B' }, color: 'FFFFFF' } },
          { text: 'កម្រិត', options: { bold: true, fill: { color: '1E293B' }, color: 'FFFFFF' } },
          { text: 'វិធានការដោះស្រាយ', options: { bold: true, fill: { color: '1E293B' }, color: 'FFFFFF' } },
        ],
        [{ text: 'ការផ្គត់ផ្គង់សម្ភារៈយឺតយ៉ាវ' }, { text: 'មធ្យម' }, { text: 'បញ្ជាទិញទុកមុន ៣ សប្តាហ៍' }],
        [{ text: 'កំណើនថ្លៃដើមប្រតិបត្តិការ' }, { text: 'ទាប' }, { text: 'ប្រើថវិកាបម្រុង ៥%' }],
      ],
      { x: 0.7, y: 1.6, w: 8.6, rowH: 0.8, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'CBD5E1' } }
    );
    addOfficialPptSlideFooter(s4, `${prf} · ទំព័រ 4/6`);

    const s5 = pptx.addSlide();
    s5.addText('អនុសាសន៍សម្រាប់ដំណាក់កាលបន្ទាប់', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E293B', fontFace: KHMER_BODY_FONT });
    s5.addText('• បិទបញ្ជីចំណាយ និងផ្ទៀងផ្ទាត់វិក្កយបត្រមុនដំណាច់ខែ\n• រៀបចំកំណត់ហេតុប្រគល់-ទទួលសមិទ្ធផលផ្លូវការ\n• ត្រៀមផែនការថវិកាសម្រាប់ត្រីមាសបន្ទាប់', {
      x: 0.8, y: 1.7, w: 8.2, h: 2.8, fontSize: 21, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s5, `${prf} · ទំព័រ 5/6`);

    const s6 = pptx.addSlide();
    s6.background = { color: '1E293B' };
    s6.addText('សូមគោរពអរគុណ & អនុម័តគម្រោង!', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 32, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s6, `${prf} · ទំព័រ 6/6`, true);
    return pptx;
  }

  return null;
}

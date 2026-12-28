import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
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
import { addOfficialPptSlideFooter, getOfficialWordDocMeta, makeOfficialPageFooter } from './officeOfficialPolish';
import {
  buildExtendedOfficialExcelWorkbook,
  buildExtendedOfficialPowerPointDeck,
  buildExtendedOfficialWordDoc,
} from './officeOfficialExtendedGenerators';

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_TITLE_FONT = 'Khmer OS Muol Light';

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

// ── Official Cambodian Word Templates (.docx) ────────────────────────────────

export function buildOfficialWordDoc(templateId: string): Document {
  const extended = buildExtendedOfficialWordDoc(templateId);
  if (extended) return extended;
  if (templateId === 'word-official-memo') {
    return new Document({
      ...getOfficialWordDocMeta('កំណត់បង្ហាញផ្លូវការ (Official Memorandum)', 'Official Cambodian Memorandum'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1080, right: 1080, bottom: 1020, left: 1134 },
            },
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({ text: 'ទំព័រ ', font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                    new TextRun({ children: [PageNumber.CURRENT], font: KHMER_BODY_FONT, size: 17, color: '0F172A' }),
                  ],
                }),
              ],
            }),
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 40 },
              children: [new TextRun({ text: 'ព្រះរាជាណាចក្រកម្ពុជា', font: KHMER_TITLE_FONT, size: 28, bold: true, color: '0F172A' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [new TextRun({ text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ', font: KHMER_TITLE_FONT, size: 24, color: '0F172A' })],
            }),
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: '[ឈ្មោះក្រសួង / ស្ថាប័ន / សាលារៀន]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 240 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ [អក្សរកាត់]', font: KHMER_BODY_FONT, size: 20, color: '334155' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 120 },
              children: [new TextRun({ text: 'សេចក្តីជូនដំណឹង', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 240 },
              children: [new TextRun({ text: 'ស្តីពី៖ [ការកំណត់កាលវិភាគប្រឡង / កិច្ចប្រជុំផ្លូវការ]', font: KHMER_BODY_FONT, size: 22, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 340, after: 160 },
              indent: { firstLine: 680 },
              children: [
                new TextRun({
                  text: '[ឈ្មោះស្ថាប័ន] សូមជម្រាបជូន លោក លោកស្រី ប្រធានផ្នែក បុគ្គលិក និងសិស្សានុសិស្សទាំងអស់ មេត្តាជ្រាបថា យោងតាមសេចក្តីសម្រេចរបស់ថ្នាក់ដឹកនាំ យើងខ្ញុំនឹងរៀបចំ [ឈ្មោះកម្មវិធី] ដូចមានខ្លឹមសារលម្អិតខាងក្រោម៖',
                  font: KHMER_BODY_FONT,
                  size: 21,
                }),
              ],
            }),
            ...[
              '១. កាលបរិច្ឆេទ៖ ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦ ចាប់ពីម៉ោង 08:00 ព្រឹក។',
              '២. ទីកន្លែង៖ សាលប្រជុំធំ [ឈ្មោះអគារ] រាជធានីភ្នំពេញ។',
              '៣. សមាសភាពចូលរួម៖ ថ្នាក់ដឹកនាំ គ្រូបង្រៀន និងសិស្សានុសិស្សទាំងអស់។',
            ].map(
              (line) =>
                new Paragraph({
                  indent: { left: 480 },
                  spacing: { after: 90, line: 320 },
                  children: [new TextRun({ text: line, font: KHMER_BODY_FONT, size: 21 })],
                })
            ),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { before: 120, line: 340, after: 320 },
              indent: { firstLine: 680 },
              children: [
                new TextRun({
                  text: 'អាស្រ័យដូចបានជម្រាបជូនខាងលើ សូម លោក លោកស្រី និងអ្នកពាក់ព័ន្ធទាំងអស់ មេត្តាជ្រាប និងចូលរួមអនុវត្តឱ្យមានប្រសិទ្ធភាពខ្ពស់។',
                  font: KHMER_BODY_FONT,
                  size: 21,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 48, type: WidthType.PERCENTAGE },
                      borders: NO_BORDER,
                      children: [
                        new Paragraph({
                          spacing: { before: 140, after: 40 },
                          children: [new TextRun({ text: 'ចម្លងជូន៖', font: KHMER_BODY_FONT, bold: true, size: 19, underline: {} })],
                        }),
                        new Paragraph({ children: [new TextRun({ text: '- គ្រប់ផ្នែកពាក់ព័ន្ធ (ដើម្បីជ្រាប)', font: KHMER_BODY_FONT, size: 18 })] }),
                        new Paragraph({ children: [new TextRun({ text: '- ឯកសារ-កាលប្បវត្តិ', font: KHMER_BODY_FONT, size: 18 })] }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 52, type: WidthType.PERCENTAGE },
                      borders: NO_BORDER,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 40 },
                          children: [new TextRun({ text: 'ថ្ងៃ [..] ខែ [..] ឆ្នាំមមី ព.ស. ២៥៧០', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 60 },
                          children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 520 },
                          children: [new TextRun({ text: 'នាយក / ប្រធានស្ថាប័ន', font: KHMER_TITLE_FONT, size: 22, bold: true })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ឈ្មោះ និងហត្ថលេខា]', font: KHMER_BODY_FONT, size: 20, color: '475569' })],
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

  if (templateId === 'word-official-sale-contract') {
    return new Document({
      ...getOfficialWordDocMeta('កិច្ចសន្យាទិញ-លក់ (Sale & Purchase Contract)', 'Official Sale Contract'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 960, right: 1000, bottom: 960, left: 1080 },
            },
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({ text: 'កិច្ចសន្យាទិញ-លក់ · ទំព័រ ', font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                    new TextRun({ children: [PageNumber.CURRENT], font: KHMER_BODY_FONT, size: 17, color: '0F172A' }),
                    new TextRun({ text: ' / ', font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                    new TextRun({ children: [PageNumber.TOTAL_PAGES], font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                  ],
                }),
              ],
            }),
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 30 },
              children: [new TextRun({ text: 'ព្រះរាជាណាចក្រកម្ពុជា', font: KHMER_TITLE_FONT, size: 28, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [new TextRun({ text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ', font: KHMER_TITLE_FONT, size: 24 })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [new TextRun({ text: 'កិច្ចសន្យាទិញ - លក់', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [new TextRun({ text: 'ធ្វើនៅ [រាជធានីភ្នំពេញ / ខេត្ត], ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                ['ភាគី «ក» (អ្នកលក់)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · អត្តសញ្ញាណប័ណ្ណលេខ៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX] · អាសយដ្ឋាន៖ [................]'],
                ['ភាគី «ខ» (អ្នកទិញ)', 'ឈ្មោះ៖ [ឈ្មោះពេញ] · អត្តសញ្ញាណប័ណ្ណលេខ៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX] · អាសយដ្ឋាន៖ [................]'],
              ].map(
                ([k, v]) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 28, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                        children: [
                          new Paragraph({
                            spacing: { before: 70, after: 70 },
                            children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 72, type: WidthType.PERCENTAGE },
                        children: [
                          new Paragraph({
                            spacing: { before: 70, after: 70, line: 290 },
                            children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 19 })],
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            }),
            new Paragraph({
              spacing: { before: 180, after: 80 },
              children: [new TextRun({ text: 'ភាគីទាំងពីរបានឯកភាពព្រមព្រៀងគ្នាដូចខាងក្រោម៖', font: KHMER_BODY_FONT, bold: true, size: 20 })],
            }),
            ...[
              { k: 'ប្រការ ១ (កម្មវត្ថុទិញ-លក់)៖ ', v: 'ភាគី «ក» យល់ព្រមលក់ និងភាគី «ខ» យល់ព្រមទិញនូវ [បរិយាយទំនិញ / យានយន្ត / ដីធ្លី / ផ្ទះ លេខកូដ ឬប្លង់រឹង]។' },
              { k: 'ប្រការ ២ (តម្លៃ និងការទូទាត់)៖ ', v: 'តម្លៃសរុបចំនួន [.............] USD (ជាអក្សរ៖ [....................................] ដុល្លារអាមេរិក)។ ប្រាក់កក់៖ [...........] USD និងទូទាត់បង្គ្រប់នៅថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦។' },
              { k: 'ប្រការ ៣ (ការធានា និងប្រគល់ទទួល)៖ ', v: 'ភាគី «ក» ធានាថាទ្រព្យខាងលើជាកម្មសិទ្ធិស្របច្បាប់ គ្មានវិវាទ ឬបញ្ចាំជាមួយភាគីទី ៣ ឡើយ។' },
              { k: 'ប្រការ ៤ (អានុភាព)៖ ', v: 'កិច្ចសន្យានេះធ្វើឡើងជា ០២ ច្បាប់ (ឬ ០៣ ច្បាប់) មានតម្លៃស្មើគ្នាចំពោះមុខច្បាប់ ចាប់ពីថ្ងៃផ្តិតមេដៃ និងចុះហត្ថលេខានេះតទៅ។' },
            ].map((a) =>
              new Paragraph({
                alignment: AlignmentType.BOTH,
                spacing: { line: 320, after: 100 },
                indent: { firstLine: 480 },
                children: [
                  new TextRun({ text: a.k, font: KHMER_BODY_FONT, bold: true, size: 20, color: '0F172A' }),
                  new TextRun({ text: a.v, font: KHMER_BODY_FONT, size: 20 }),
                ],
              })
            ),
            new Paragraph({ spacing: { before: 180 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ស្នាមមេដៃអ្នកលក់ (ភាគី ក)', 'សាក្សី (Witnesses)', 'ស្នាមមេដៃអ្នកទិញ (ភាគី ខ)'].map(
                    (lbl) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 560 },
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

  if (templateId === 'word-official-loan-contract') {
    const loanSummaryRows: [string, string][] = [
      ['ភាគី «ក» ម្ចាស់បំណុល (អ្នកឱ្យខ្ចី)', 'គោត្តនាម-នាម៖ [ឈ្មោះពេញ] · ភេទ៖ [ប្រុស/ស្រី] · ថ្ងៃកំណើត៖ [../../....]\nអត្តសញ្ញាណប័ណ្ណ/លិខិតឆ្លងដែនលេខ៖ [...........] (ចេញថ្ងៃទី ../../....)\nអាសយដ្ឋាន៖ [ផ្ទះលេខ .. ផ្លូវ .. សង្កាត់ .. ខណ្ឌ .. រាជធានី-ខេត្ត] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
      ['ភាគី «ខ» កូនបំណុល (អ្នកខ្ចីប្រាក់)', 'គោត្តនាម-នាម៖ [ឈ្មោះពេញ] · ភេទ៖ [ប្រុស/ស្រី] · ថ្ងៃកំណើត៖ [../../....]\nអត្តសញ្ញាណប័ណ្ណ/លិខិតឆ្លងដែនលេខ៖ [...........] (ចេញថ្ងៃទី ../../....) · មុខរបរ៖ [..........]\nអាសយដ្ឋាន៖ [ផ្ទះលេខ .. ផ្លូវ .. សង្កាត់ .. ខណ្ឌ .. រាជធានី-ខេត្ត] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
      ['សហព័ទ្ធ / អ្នកធានាសងជំនួស', 'គោត្តនាម-នាម៖ [ឈ្មោះពេញ / ឬ គ្មាន] · ទំនាក់ទំនង៖ [ស្វាមី/ភរិយា/អ្នកធានា]\nអត្តសញ្ញាណប័ណ្ណលេខ៖ [...........] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
      ['ប្រាក់ដើមខ្ចី (ជាលេខ)', '[.............] ដុល្លារអាមេរិក (USD)  /  [.............] រៀល (KHR)'],
      ['ប្រាក់ដើមខ្ចី (ជាអក្សរខ្មែរ)', '[សរសេរចំនួនទឹកប្រាក់ជាអក្សរខ្មែរឱ្យបានច្បាស់លាស់ ឧ. ប្រាំពាន់ដុល្លារអាមេរិកគត់]'],
      ['គោលបំណង & ការប្រគល់ប្រាក់', 'គោលបំណង៖ [ពង្រីកអាជីវកម្ម / តម្រូវការផ្ទាល់ខ្លួន] · ប្រគល់តាម៖ [ផ្ទេរធនាគារ ....... / សាច់ប្រាក់ផ្ទាល់]'],
      ['អត្រាការប្រាក់ & រយៈពេល', '[....]% ក្នុង ១ ខែ ([....]% ក្នុង ១ ឆ្នាំ) · រយៈពេល [....] ខែ (ចាប់ពី ../../2026 ដល់ ../../2027)'],
      ['ទ្រព្យធានា / វត្ថុបញ្ចាំ (បើមាន)', '[វិញ្ញាបនបត្រសម្គាល់ម្ចាស់អចលនវត្ថុលេខ ........ / យានយន្ត / ឬ កិច្ចសន្យាគ្មានទ្រព្យធានា]'],
    ];

    const articles: { k: string; v: string }[] = [
      {
        k: 'ប្រការ ១ (ការទទួលស្គាល់បំណុល និងការប្រគល់ប្រាក់)៖ ',
        v: 'ភាគី «ខ» (កូនបំណុល) ទទួលស្គាល់ដោយស្ម័គ្រចិត្តថាបានទទួលប្រាក់ដើមគ្រប់ចំនួនពីភាគី «ក» (ម្ចាស់បំណុល) នៅថ្ងៃចុះហត្ថលេខា ឬតាមរយៈបង្កាន់ដៃផ្ទេរប្រាក់ធនាគារលេខ [..............] ចុះថ្ងៃទី [../../2026]។',
      },
      {
        k: 'ប្រការ ២ (លក្ខខណ្ឌការប្រាក់ និងការសងប្រាក់)៖ ',
        v: 'ភាគី «ខ» សន្យាសងប្រាក់ដើម និងការប្រាក់ជូនភាគី «ក» ជារៀងរាល់ថ្ងៃទី [..] នៃខែនីមួយៗតាមរយៈ [សាច់ប្រាក់ផ្ទាល់មានបង្កាន់ដៃទទួលប្រាក់ ឬផ្ទេរចូលគណនីធនាគារ៖ ............ លេខ៖ ................]។',
      },
      {
        k: 'ប្រការ ៣ (ការសងផ្តាច់មុនកាលកំណត់)៖ ',
        v: 'ភាគី «ខ» មានសិទ្ធិសងប្រាក់ដើមផ្តាច់មុនកាលកំណត់បាន ដោយគ្រាន់តែជូនដំណឹងជាមុនយ៉ាងតិច [០៧ / ១៥] ថ្ងៃ និងទូទាត់ការប្រាក់គិតត្រឹមថ្ងៃសងផ្តាច់ជាក់ស្តែង (ដោយគិតថ្លៃពិន័យសងមុន ឬលើកលែងតាមការព្រមព្រៀង៖ [........])។',
      },
      {
        k: 'ប្រការ ៤ (ការខកខានសង និងប្រាក់ពិន័យ)៖ ',
        v: 'ក្នុងករណីភាគី «ខ» យឺតយ៉ាវលើសពី [០៥] ថ្ងៃនៃថ្ងៃកំណត់បង់ប្រចាំខែ ត្រូវទទួលបន្ទុកប្រាក់ពិន័យយឺតយ៉ាវ [....]% ក្នុងមួយថ្ងៃលើទឹកប្រាក់ហួសកំណត់។ បើខកខានបង់លើសពី [៣០] ថ្ងៃ ម្ចាស់បំណុលមានសិទ្ធិទាមទារឱ្យសងប្រាក់ដើមនៅសល់ទាំងអស់ជាបន្ទាន់។',
      },
      {
        k: 'ប្រការ ៥ (កាតព្វកិច្ចអ្នកធានា និងទ្រព្យធានា)៖ ',
        v: 'សហព័ទ្ធ ឬអ្នកធានា (បើមាន) យល់ព្រមទទួលខុសត្រូវរួមដោយសាមគ្គីភាពចំពោះបំណុលនេះ។ ទ្រព្យធានា (បើមាន) មិនអាចត្រូវបានលក់ ផ្ទេរ ឬដាក់បញ្ចាំបន្តដល់តតិយជនដោយគ្មានការយល់ព្រមជាលាយលក្ខណ៍អក្សរពីភាគី «ក» ឡើយ។',
      },
      {
        k: 'ប្រការ ៦ (ការដោះស្រាយវិវាទ និងយុត្តាធិការ)៖ ',
        v: 'រាល់វិវាទដែលកើតឡើងពីកិច្ចសន្យានេះ ភាគីទាំងពីរត្រូវដោះស្រាយដោយសន្តិវិធី និងការចរចាជាមុន។ ករណីមិនអាចស្រុះស្រួលគ្នាបាន ភាគីមានសិទ្ធិប្តឹងទៅតុលាការមានសមត្ថកិច្ច ដោយអនុលោមតាមក្រមរដ្ឋប្បវេណីនៃព្រះរាជាណាចក្រកម្ពុជា។',
      },
      {
        k: 'ប្រការ ៧ (អានុភាព និងច្បាប់ចម្លង)៖ ',
        v: 'កិច្ចសន្យានេះមានអានុភាពអនុវត្តចាប់ពីថ្ងៃផ្តិតស្នាមមេដៃ និងចុះហត្ថលេខានេះតទៅ ហើយត្រូវបានធ្វើឡើងជាភាសាខ្មែរចំនួន ០២ (ពីរ) ច្បាប់ដើមដូចគ្នាបេះបិទ និងមានតម្លៃគតិយុត្តស្មើគ្នា ដោយរក្សាទុកមួយច្បាប់ម្នាក់។',
      },
    ];

    const scheduleRows = [
      ['១', '[../../2026]', '[..........]', '[..........]', '[..........]', ''],
      ['២', '[../../2026]', '[..........]', '[..........]', '[..........]', ''],
      ['៣', '[../../2026]', '[..........]', '[..........]', '[..........]', ''],
      ['សងផ្តាច់', '[../../2027]', '[..........]', '[..........]', '[..........]', ''],
    ];

    return new Document({
      ...getOfficialWordDocMeta('កិច្ចសន្យាខ្ចីប្រាក់ផ្លូវការ (Official Loan Agreement)', 'Official Cambodian Loan Agreement'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 860, right: 960, bottom: 880, left: 1020 },
            },
          },
          footers: { default: makeOfficialPageFooter('កិច្ចសន្យាខ្ចីប្រាក់ផ្លូវការ') },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 25 },
              children: [new TextRun({ text: 'ព្រះរាជាណាចក្រកម្ពុជា', font: KHMER_TITLE_FONT, size: 28, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 150 },
              children: [new TextRun({ text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ', font: KHMER_TITLE_FONT, size: 24 })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 55 },
              children: [new TextRun({ text: 'កិច្ចសន្យាខ្ចីប្រាក់', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 150 },
              children: [new TextRun({ text: 'លេខកិច្ចសន្យា៖ [........ / ២៦ កខប] · ធ្វើនៅ [រាជធានីភ្នំពេញ] ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: loanSummaryRows.map(
                ([k, v]) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 32, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                        children: [
                          new Paragraph({
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 68, type: WidthType.PERCENTAGE },
                        children: [
                          new Paragraph({
                            spacing: { before: 55, after: 55, line: 270 },
                            children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 18 })],
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            }),
            ...articles.map((a) =>
              new Paragraph({
                alignment: AlignmentType.BOTH,
                spacing: { before: 95, line: 300, after: 45 },
                indent: { firstLine: 440 },
                children: [
                  new TextRun({ text: a.k, font: KHMER_BODY_FONT, bold: true, size: 18, color: '0F172A' }),
                  new TextRun({ text: a.v, font: KHMER_BODY_FONT, size: 18 }),
                ],
              })
            ),
            new Paragraph({
              spacing: { before: 140, after: 70 },
              children: [new TextRun({ text: 'តារាងកាលវិភាគសងប្រាក់សង្ខេប (Repayment Installment Log)៖', font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    { t: 'លើកទី', w: 10 },
                    { t: 'ថ្ងៃត្រូវបង់', w: 18 },
                    { t: 'ប្រាក់ដើម', w: 18 },
                    { t: 'ការប្រាក់', w: 16 },
                    { t: 'សរុបត្រូវបង់', w: 19 },
                    { t: 'ហត្ថលេខាទទួល', w: 19 },
                  ].map(
                    (col) =>
                      new TableCell({
                        width: { size: col.w, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: '1E3A8A', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 45, after: 45 },
                            children: [new TextRun({ text: col.t, font: KHMER_BODY_FONT, bold: true, size: 17, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...scheduleRows.map(
                  (row, idx) =>
                    new TableRow({
                      children: row.map(
                        (val) =>
                          new TableCell({
                            shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 45, after: 45 },
                                children: [new TextRun({ text: val, font: KHMER_BODY_FONT, size: 17 })],
                              }),
                            ],
                          })
                      ),
                    })
                ),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { before: 150, after: 90 },
              children: [new TextRun({ text: 'ធ្វើនៅ [រាជធានីភ្នំពេញ], ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    ['ស្នាមមេដៃស្តាំម្ចាស់បំណុល (ភាគី ក)', 'ឈ្មោះ៖ [......................]\nលេខអត្តសញ្ញាណប័ណ្ណ៖ [..........]'],
                    ['ស្នាមមេដៃស្តាំកូនបំណុល (ភាគី ខ)', 'ឈ្មោះ៖ [......................]\nលេខអត្តសញ្ញាណប័ណ្ណ៖ [..........]'],
                    ['សហព័ទ្ធ / អ្នកធានាសងជំនួស', 'ឈ្មោះ៖ [......................]\nលេខអត្តសញ្ញាណប័ណ្ណ៖ [..........]'],
                  ].map(
                    ([lbl, sub]) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 480 },
                            children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 17 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: sub, font: KHMER_BODY_FONT, size: 16, color: '475569' })],
                          }),
                        ],
                      })
                  ),
                }),
              ],
            }),
            new Paragraph({ spacing: { before: 140 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    ['សាក្សីទី ១ (ហត្ថលេខា & មេដៃ)', 'ឈ្មោះ៖ [......................] · ID: [...........]'],
                    ['សាក្សីទី ២ (ហត្ថលេខា & មេដៃ)', 'ឈ្មោះ៖ [......................] · ID: [...........]'],
                    ['ការបញ្ជាក់របស់អាជ្ញាធរមូលដ្ឋាន (បើមាន)', 'បានឃើញ និងបញ្ជាក់ (ចៅសង្កាត់/មេឃុំ)'],
                  ].map(
                    ([lbl, sub]) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 420 },
                            children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 17, color: '1E3A8A' })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: sub, font: KHMER_BODY_FONT, size: 16, color: '475569' })],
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

  if (templateId === 'word-official-invitation') {
    return new Document({
      ...getOfficialWordDocMeta('លិខិតអញ្ជើញផ្លូវការ (Official Invitation)', 'Official Cambodian Invitation Letter'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1040, right: 1040, bottom: 980, left: 1100 },
            },
          },
          footers: { default: makeOfficialPageFooter('លិខិតអញ្ជើញផ្លូវការ') },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 30 },
              children: [new TextRun({ text: 'ព្រះរាជាណាចក្រកម្ពុជា', font: KHMER_TITLE_FONT, size: 28, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [new TextRun({ text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ', font: KHMER_TITLE_FONT, size: 24 })],
            }),
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: '[ឈ្មោះក្រសួង / ស្ថាប័ន / សាលារៀន]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 200 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ លអ', font: KHMER_BODY_FONT, size: 20, color: '334155' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [new TextRun({ text: 'លិខិតអញ្ជើញ', font: KHMER_TITLE_FONT, size: 36, bold: true, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 220 },
              children: [new TextRun({ text: 'សូមគោរពអញ្ជើញ៖ ឯកឧត្តម / លោកជំទាវ / លោក / លោកស្រី [ឈ្មោះ និងតួនាទី]', font: KHMER_BODY_FONT, size: 22, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 340, after: 200 },
              indent: { firstLine: 640 },
              children: [
                new TextRun({
                  text: '[ឈ្មោះស្ថាប័ន] មានកិត្តិយសដ៏ខ្ពង់ខ្ពស់សូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី មេត្តាអញ្ជើញចូលរួមជាអធិបតី និងភ្ញៀវកិត្តិយសក្នុងពិធី [ឈ្មោះពិធី / សន្និបាត / សិក្ខាសាលា] ដែលនឹងប្រព្រឹត្តទៅតាមកាលបរិច្ឆេទ និងទីកន្លែងដូចខាងក្រោម៖',
                  font: KHMER_BODY_FONT,
                  size: 21,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                ['កាលបរិច្ឆេទ', 'ថ្ងៃ [..] ទី [..] ខែ [..] ឆ្នាំ ២០២៦ (ត្រូវនឹងថ្ងៃ [..])'],
                ['ម៉ោងកម្មវិធី', 'ចាប់ពីម៉ោង 08:00 ព្រឹក ដល់ 11:30 ថ្ងៃត្រង់'],
                ['ទីកន្លែង', 'សាលប្រជុំ [ឈ្មោះសាលា / សណ្ឋាគារ] រាជធានីភ្នំពេញ'],
                ['សំលៀកបំពាក់', 'អាវធំ / សម្លៀកបំពាក់ផ្លូវការ'],
                ['បញ្ជាក់វត្តមាន (RSVP)', 'ទូរស័ព្ទ៖ 0XX XXX XXX · មុនថ្ងៃទី [..]'],
              ].map(
                ([k, v]) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 32, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                        borders: {
                          top: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                          bottom: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                          left: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                          right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                        },
                        children: [
                          new Paragraph({
                            spacing: { before: 70, after: 70 },
                            children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 20, color: '1E3A8A' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 68, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                        borders: {
                          top: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                          bottom: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                          left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                          right: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                        },
                        children: [
                          new Paragraph({
                            spacing: { before: 70, after: 70 },
                            children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 20 })],
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { before: 200, line: 340, after: 280 },
              indent: { firstLine: 640 },
              children: [
                new TextRun({
                  text: 'វត្តមានដ៏ខ្ពង់ខ្ពស់របស់ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី នឹងញ៉ាំងឱ្យកម្មវិធីនេះប្រព្រឹត្តទៅដោយភាពអធិកអធម និងជោគជ័យត្រចះត្រចង់។ សូម ឯកឧត្តម លោកជំទាវ លោក លោកស្រី ទទួលនូវការគោរពដ៏ខ្ពង់ខ្ពស់អំពីយើងខ្ញុំ។',
                  font: KHMER_BODY_FONT,
                  size: 21,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 50 },
              children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19 })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 500 },
              children: [new TextRun({ text: 'នាយក / ប្រធានគណៈកម្មការរៀបចំ', font: KHMER_TITLE_FONT, size: 22, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({ text: '[ហត្ថលេខា ត្រា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 20, color: '475569' })],
            }),
          ],
        },
      ],
    });
  }

  if (templateId === 'word-official-invoice') {
    const lineItems = [
      ['1', 'សៀវភៅគោល Microsoft Office (Word/Excel/PPT)', '20 ក្បាល', '$8.00', '$160.00'],
      ['2', 'សេវាបណ្តុះបណ្តាលវគ្គរដ្ឋបាលកម្រិតខ្ពស់', '1 វគ្គ', '$250.00', '$250.00'],
      ['3', 'ក្រដាសបោះពុម្ព A4 Double A (80gsm)', '10 កេះ', '$4.50', '$45.00'],
      ['4', 'សេវាដំឡើង Font Khmer Unicode & Template', '1 កញ្ចប់', '$45.00', '$45.00'],
    ];

    return new Document({
      ...getOfficialWordDocMeta('វិក្កយបត្រផ្លូវការ (Official Tax/Commercial Invoice)', 'Official Cambodian Invoice'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 880, right: 920, bottom: 900, left: 920 },
            },
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({ text: 'វិក្កយបត្រអាករផ្លូវការ (Official Tax Invoice) · ទំព័រ ', font: KHMER_BODY_FONT, size: 16, color: '64748B' }),
                    new TextRun({ children: [PageNumber.CURRENT], font: KHMER_BODY_FONT, size: 16, color: '0F172A' }),
                  ],
                }),
              ],
            }),
          },
          children: [
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 62, type: WidthType.PERCENTAGE },
                      borders: NO_BORDER,
                      children: [
                        new Paragraph({
                          spacing: { after: 30 },
                          children: [new TextRun({ text: '[ឈ្មោះក្រុមហ៊ុន / ស្ថាប័នផ្គត់ផ្គង់]', font: KHMER_TITLE_FONT, size: 26, bold: true, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          spacing: { after: 20 },
                          children: [new TextRun({ text: 'លេខអត្តសញ្ញាណកម្ម អតប (VAT TIN)៖ K00X-902600000', font: KHMER_BODY_FONT, size: 18, bold: true, color: '0F172A' })],
                        }),
                        new Paragraph({
                          spacing: { after: 20 },
                          children: [new TextRun({ text: 'អាសយដ្ឋាន៖ ផ្ទះលេខ [..] ផ្លូវ [..] រាជធានីភ្នំពេញ', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: 'ទូរស័ព្ទ៖ 0XX XXX XXX · អ៊ីមែល៖ billing@company.com.kh', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 38, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      borders: {
                        top: { style: BorderStyle.SINGLE, size: 8, color: '1D4ED8' },
                        bottom: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                        left: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                        right: { style: BorderStyle.SINGLE, size: 6, color: 'BFDBFE' },
                      },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 60, after: 20 },
                          children: [new TextRun({ text: 'វិក្កយបត្រអាករ', font: KHMER_TITLE_FONT, size: 26, bold: true, color: '1D4ED8' })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 40 },
                          children: [new TextRun({ text: 'OFFICIAL TAX INVOICE', font: KHMER_BODY_FONT, size: 16, bold: true, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          spacing: { after: 20 },
                          children: [new TextRun({ text: ' លេខរៀង៖ INV-2026-0042', font: KHMER_BODY_FONT, size: 17, bold: true })],
                        }),
                        new Paragraph({
                          spacing: { after: 40 },
                          children: [new TextRun({ text: ' កាលបរិច្ឆេទ៖ 22/12/2026', font: KHMER_BODY_FONT, size: 17 })],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            new Paragraph({ spacing: { before: 180, after: 60 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 50, after: 20 },
                          children: [new TextRun({ text: 'អតិថិជន (Bill To)៖ [ឈ្មោះក្រុមហ៊ុន / អតិថិជន]', font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          spacing: { after: 20 },
                          children: [new TextRun({ text: 'លេខ អតប (VAT TIN)៖ [K00X-XXXXXXXXX]', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          spacing: { after: 50 },
                          children: [new TextRun({ text: 'អាសយដ្ឋាន៖ [ខណ្ឌ / រាជធានី-ខេត្ត]', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 50, after: 20 },
                          children: [new TextRun({ text: 'លេខបញ្ជាទិញ (PO)៖ [PO-2026-018]', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          spacing: { after: 20 },
                          children: [new TextRun({ text: 'លក្ខខណ្ឌទូទាត់៖ Net 15 ថ្ងៃ (ធនាគារ / សាច់ប្រាក់)', font: KHMER_BODY_FONT, size: 18 })],
                        }),
                        new Paragraph({
                          spacing: { after: 50 },
                          children: [new TextRun({ text: 'អត្រាប្តូរប្រាក់ផ្លូវការ៖ 1 USD = 4,100 ៛', font: KHMER_BODY_FONT, bold: true, size: 18, color: '0F172A' })],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            new Paragraph({ spacing: { before: 160 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    { t: 'ល.រ', w: 8 },
                    { t: 'បរិយាយទំនិញ / សេវាកម្ម', w: 46 },
                    { t: 'បរិមាណ', w: 14 },
                    { t: 'តម្លៃរាយ', w: 15 },
                    { t: 'សរុប ($)', w: 17 },
                  ].map(
                    (col) =>
                      new TableCell({
                        width: { size: col.w, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: '1E3A8A', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: col.w === 46 ? AlignmentType.LEFT : AlignmentType.CENTER,
                            spacing: { before: 65, after: 65 },
                            children: [new TextRun({ text: col.t, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...lineItems.map(
                  (row, idx) =>
                    new TableRow({
                      children: row.map(
                        (val, cIdx) =>
                          new TableCell({
                            shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                            children: [
                              new Paragraph({
                                alignment: cIdx === 1 ? AlignmentType.LEFT : cIdx >= 3 ? AlignmentType.RIGHT : AlignmentType.CENTER,
                                spacing: { before: 60, after: 60 },
                                children: [new TextRun({ text: val, font: KHMER_BODY_FONT, size: 18, bold: cIdx === 4 })],
                              }),
                            ],
                          })
                      ),
                    })
                ),
                ...[
                  ['សរុបរង (Subtotal)', '$500.00'],
                  ['អាករលើតម្លៃបន្ថែម (VAT 10%)', '$50.00'],
                  ['សរុបរួមជាប្រាក់ដុល្លារ (Grand Total USD)', '$550.00'],
                  ['សរុបរួមជាប្រាក់រៀល (Grand Total KHR)', '2,255,000 ៛'],
                ].map(([label, total], idx) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        columnSpan: 4,
                        shading: { type: ShadingType.CLEAR, fill: idx >= 2 ? 'DBEAFE' : 'FFFFFF', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.RIGHT,
                            spacing: { before: 50, after: 50 },
                            children: [new TextRun({ text: label, font: KHMER_BODY_FONT, bold: idx >= 2, size: idx >= 2 ? 19 : 18, color: idx >= 2 ? '1E3A8A' : '334155' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: idx >= 2 ? 'DBEAFE' : 'FFFFFF', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.RIGHT,
                            spacing: { before: 50, after: 50 },
                            children: [new TextRun({ text: total, font: KHMER_BODY_FONT, bold: true, size: idx >= 2 ? 19 : 18, color: idx >= 2 ? '1E3A8A' : '0F172A' })],
                          }),
                        ],
                      }),
                    ],
                  })
                ),
              ],
            }),
            new Paragraph({
              spacing: { before: 140, after: 60 },
              children: [
                new TextRun({ text: 'ព័ត៌មានធនាគារសម្រាប់ផ្ទេរប្រាក់៖ ', font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' }),
                new TextRun({ text: 'ABA Bank · ឈ្មោះគណនី៖ [COMPANY NAME CO., LTD.] · លេខគណនី៖ 000 000 000 (USD) / 000 000 001 (KHR)', font: KHMER_BODY_FONT, size: 18 }),
              ],
            }),
            new Paragraph({ spacing: { before: 180 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    ['ហត្ថលេខា និងឈ្មោះអ្នកទិញ', "Customer's Signature & Name"],
                    ['ហត្ថលេខា និងត្រាអ្នកលក់', "Seller's Signature & Stamp"],
                  ].map(
                    ([km, en]) =>
                      new TableCell({
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        borders: NO_BORDER,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: km, font: KHMER_BODY_FONT, bold: true, size: 19 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 520 },
                            children: [new TextRun({ text: en, font: KHMER_BODY_FONT, size: 16, color: '64748B' })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: '...............................................', font: KHMER_BODY_FONT, size: 18, color: '94A3B8' })],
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

  // word-official-decision
  return new Document({
    ...getOfficialWordDocMeta('សេចក្តីសម្រេចផ្លូវការ (Official Decision)', 'Official Cambodian Decision'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1020, right: 1020, bottom: 960, left: 1080 },
          },
        },
        footers: { default: makeOfficialPageFooter('សេចក្តីសម្រេចផ្លូវការ') },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [new TextRun({ text: 'ព្រះរាជាណាចក្រកម្ពុជា', font: KHMER_TITLE_FONT, size: 28, bold: true })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [new TextRun({ text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ', font: KHMER_TITLE_FONT, size: 24 })],
          }),
          new Paragraph({
            spacing: { after: 40 },
            children: [new TextRun({ text: '[ឈ្មោះស្ថាប័ន / សាលារៀន]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [new TextRun({ text: 'លេខ៖ ............ សសរ', font: KHMER_BODY_FONT, size: 20 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [new TextRun({ text: 'សេចក្តីសម្រេច', font: KHMER_TITLE_FONT, size: 32, bold: true, color: '1D4ED8' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [new TextRun({ text: 'ស្តីពីការតែងតាំង / បង្កើតគណៈកម្មការ [ឈ្មោះភារកិច្ច]', font: KHMER_BODY_FONT, size: 22, bold: true })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 140 },
            children: [new TextRun({ text: '[ប្រធានស្ថាប័ន / នាយកសាលា]', font: KHMER_TITLE_FONT, size: 22 })],
          }),
          ...[
            '- បានឃើញរដ្ឋធម្មនុញ្ញនៃព្រះរាជាណាចក្រកម្ពុជា',
            '- បានឃើញលក្ខន្តិកៈ និងបទបញ្ជាផ្ទៃក្នុងរបស់ [ឈ្មោះស្ថាប័ន]',
            '- យោងតាមតម្រូវការចាំបាច់នៃការងាររដ្ឋបាល',
          ].map(
            (ref) =>
              new Paragraph({
                indent: { left: 420 },
                spacing: { after: 60 },
                children: [new TextRun({ text: ref, font: KHMER_BODY_FONT, size: 20 })],
              })
          ),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 160, after: 120 },
            children: [new TextRun({ text: 'សម្រេច', font: KHMER_TITLE_FONT, size: 26, bold: true, color: '1E3A8A' })],
          }),
          ...[
            { k: 'ប្រការ ១.- ', v: 'ត្រូវបានតែងតាំង លោក/លោកស្រី [ឈ្មោះពេញ] ឱ្យកាន់តួនាទីជា [តួនាទីថ្មី] ចាប់ពីថ្ងៃចុះហត្ថលេខានេះតទៅ។' },
            { k: 'ប្រការ ២.- ', v: 'សាមីខ្លួនត្រូវអនុវត្តតួនាទី និងភារកិច្ចតាមការណែនាំរបស់ថ្នាក់ដឹកនាំ និងលក្ខន្តិកៈស្ថាប័ន។' },
            { k: 'ប្រការ ៣.- ', v: 'ប្រធានផ្នែករដ្ឋបាល ហិរញ្ញវត្ថុ និងសាមីខ្លួនត្រូវអនុវត្តសេចក្តីសម្រេចនេះឱ្យមានប្រសិទ្ធភាព។' },
          ].map((a) =>
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 330, after: 110 },
              indent: { firstLine: 560 },
              children: [
                new TextRun({ text: a.k, font: KHMER_BODY_FONT, size: 21, bold: true, color: '0F172A' }),
                new TextRun({ text: a.v, font: KHMER_BODY_FONT, size: 21 }),
              ],
            })
          ),
          new Paragraph({ spacing: { before: 200 }, children: [] }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 48, type: WidthType.PERCENTAGE },
                    borders: NO_BORDER,
                    children: [
                      new Paragraph({
                        heading: HeadingLevel.HEADING_4,
                        children: [new TextRun({ text: 'កន្លែងទទួល៖', font: KHMER_BODY_FONT, bold: true, size: 19, underline: {} })],
                      }),
                      new Paragraph({ children: [new TextRun({ text: '- ដូចប្រការ ៣ (ដើម្បីអនុវត្ត)', font: KHMER_BODY_FONT, size: 18 })] }),
                      new Paragraph({ children: [new TextRun({ text: '- ឯកសារ-កាលប្បវត្តិ', font: KHMER_BODY_FONT, size: 18 })] }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 52, type: WidthType.PERCENTAGE },
                    borders: NO_BORDER,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 60 },
                        children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 520 },
                        children: [new TextRun({ text: 'ហត្ថលេខា និងត្រា', font: KHMER_TITLE_FONT, size: 22, bold: true })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '[ឈ្មោះប្រធានស្ថាប័ន]', font: KHMER_BODY_FONT, size: 20, color: '475569' })],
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

// ── Official Cambodian Excel Registers (.xlsx) ───────────────────────────────

export function buildOfficialExcelWorkbook(templateId: string): XLSX.WorkBook {
  const extended = buildExtendedOfficialExcelWorkbook(templateId);
  if (extended) return extended;
  const wb = XLSX.utils.book_new();

  if (templateId === 'excel-official-doc-log') {
    const incoming = [
      ['សៀវភៅកត់ត្រាលិខិតចូលផ្លូវការ (Incoming Correspondence Register)'],
      ['ល.រ', 'លេខលិខិត', 'កាលបរិច្ឆេទ', 'មកពីស្ថាប័ន', 'កម្មវត្ថុ', 'ផ្នែកទទួល', 'ស្ថានភាព'],
      [1, '014/26', '2026-12-01', 'មន្ទីរអប់រំ', 'សំណើបញ្ជូនរបាយការណ៍ប្រចាំឆ្នាំ', 'រដ្ឋបាល', 'បានដោះស្រាយ'],
      [2, '015/26', '2026-12-03', 'សាលាខេត្ត', 'ការអញ្ជើញចូលរួមសិក្ខាសាលា', 'នាយកដ្ឋាន', 'បានដោះស្រាយ'],
      [3, '016/26', '2026-12-08', 'នាយកដ្ឋាន IT', 'សំណើជួសជុលបណ្តាញអ៊ីនធឺណិត', 'IT Support', 'កំពុងពិនិត្យ'],
      [4, '017/26', '2026-12-14', 'ផ្នែកហិរញ្ញវត្ថុ', 'លិខិតស្នើថវិកាទិញសម្ភារៈ', 'ហិរញ្ញវត្ថុ', 'កំពុងពិនិត្យ'],
      [5, '018/26', '2026-12-19', 'ក្រុមហ៊ុនដៃគូ', 'កិច្ចសន្យាផ្គត់ផ្គង់ក្រដាស A4', 'ផ្គត់ផ្គង់', 'បានដោះស្រាយ'],
    ];
    const wsIn = XLSX.utils.aoa_to_sheet(incoming);
    wsIn['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
    wsIn['!cols'] = [{ wch: 6 }, { wch: 12 }, { wch: 14 }, { wch: 20 }, { wch: 34 }, { wch: 15 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, wsIn, 'លិខិតចូល');

    const outgoing = [
      ['សៀវភៅកត់ត្រាលិខិតចេញផ្លូវការ (Outgoing Correspondence Register)'],
      ['ល.រ', 'លេខលិខិត', 'កាលបរិច្ឆេទ', 'ផ្ញើទៅស្ថាប័ន', 'កម្មវត្ថុ', 'អ្នកចុះហត្ថលេខា', 'ស្ថានភាព'],
      [1, '009/26', '2026-12-02', 'មន្ទីរអប់រំ', 'បញ្ជូនរបាយការណ៍សមិទ្ធផល Q4', 'នាយក', 'បានផ្ញើ'],
      [2, '010/26', '2026-12-06', 'បុគ្គលិកទាំងអស់', 'សេចក្តីជូនដំណឹងឈប់សម្រាក', 'នាយក', 'បានផ្ញើ'],
      [3, '011/26', '2026-12-15', 'សាលាស្រុក', 'លិខិតអញ្ជើញចូលរួមសន្និបាត', 'ប្រធានរដ្ឋបាល', 'កំពុងរៀបចំ'],
    ];
    const wsOut = XLSX.utils.aoa_to_sheet(outgoing);
    wsOut['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
    wsOut['!cols'] = [{ wch: 6 }, { wch: 12 }, { wch: 14 }, { wch: 20 }, { wch: 34 }, { wch: 18 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, wsOut, 'លិខិតចេញ');

    const summary: (string | number)[][] = [
      ['សង្ខេបស្ថិតិលិខិតរដ្ឋបាល (COUNTA & COUNTIF)'],
      ['ប្រភេទស្ថិតិ', 'ចំនួន'],
      ['សរុបលិខិតចូល', 0],
      ['លិខិតចូល — បានដោះស្រាយ', 0],
      ['លិខិតចូល — កំពុងពិនិត្យ', 0],
      ['សរុបលិខិតចេញ', 0],
      ['លិខិតចេញ — បានផ្ញើ', 0],
    ];
    const wsSum = XLSX.utils.aoa_to_sheet(summary);
    wsSum['B3'] = { t: 'n', f: "COUNTA('លិខិតចូល'!B3:B50)" };
    wsSum['B4'] = { t: 'n', f: 'COUNTIF(\'លិខិតចូល\'!G3:G50,"បានដោះស្រាយ")' };
    wsSum['B5'] = { t: 'n', f: 'COUNTIF(\'លិខិតចូល\'!G3:G50,"កំពុងពិនិត្យ")' };
    wsSum['B6'] = { t: 'n', f: "COUNTA('លិខិតចេញ'!B3:B50)" };
    wsSum['B7'] = { t: 'n', f: 'COUNTIF(\'លិខិតចេញ\'!G3:G50,"បានផ្ញើ")' };
    wsSum['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
    wsSum['!cols'] = [{ wch: 32 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, wsSum, 'សង្ខេប');
    return wb;
  }

  if (templateId === 'excel-official-payment-schedule') {
    const schedule: (string | number)[][] = [
      ['តារាងកាលវិភាគបង់ប្រាក់ផ្លូវការ (Official Payment Schedule — PMT, IPMT, PPMT)'],
      ['ឈ្មោះអតិថិជន / កិច្ចសន្យា', '[ឈ្មោះពេញ] · LN-2026-001', '', 'សង្ខេបរហ័ស', 'ទឹកប្រាក់ ($)'],
      ['ប្រាក់ដើមកម្ចី ($)', 12000, '', 'ប្រាក់បង់ប្រចាំខែ (PMT)', 0],
      ['អត្រាការប្រាក់/ឆ្នាំ', 0.095, '', 'ការប្រាក់សរុប (Interest)', 0],
      ['រយៈពេលបង់ (ខែ)', 12, '', 'សរុបត្រូវបង់ (Total)', 0],
      ['ថ្ងៃចាប់ផ្តើមបង់', '2027-01-15', '', 'ស្ថានភាព', 'អាចកែប្រែបាន'],
      [],
      ['ល.រ', 'កាលបរិច្ឆេទបង់', 'សមតុល្យដើម', 'ប្រាក់ត្រូវបង់/ខែ', 'ប្រាក់ដើម (PPMT)', 'ការប្រាក់ (IPMT)', 'សមតុល្យចុង', 'ស្ថានភាព'],
    ];
    for (let i = 1; i <= 12; i++) {
      const mm = String(i).padStart(2, '0');
      schedule.push([i, `2027-${mm}-15`, 0, 0, 0, 0, 0, i <= 2 ? 'បានបង់' : 'មិនទាន់បង់']);
    }
    const wsPay = XLSX.utils.aoa_to_sheet(schedule);
    wsPay['B3'].z = '$#,##0.00';
    wsPay['B4'].z = '0.0%';
    wsPay['E3'] = { t: 'n', f: '-PMT(B4/12,B5,B3)', z: '$#,##0.00' };
    wsPay['E4'] = { t: 'n', f: 'SUM(F9:F20)', z: '$#,##0.00' };
    wsPay['E5'] = { t: 'n', f: 'SUM(D9:D20)', z: '$#,##0.00' };

    for (let r = 9; r <= 20; r++) {
      wsPay[`C${r}`] = { t: 'n', f: r === 9 ? 'B3' : `G${r - 1}`, z: '$#,##0.00' };
      wsPay[`D${r}`] = { t: 'n', f: '-PMT($B$4/12,$B$5,$B$3)', z: '$#,##0.00' };
      wsPay[`E${r}`] = { t: 'n', f: `-PPMT($B$4/12,A${r},$B$5,$B$3)`, z: '$#,##0.00' };
      wsPay[`F${r}`] = { t: 'n', f: `-IPMT($B$4/12,A${r},$B$5,$B$3)`, z: '$#,##0.00' };
      wsPay[`G${r}`] = { t: 'n', f: `ROUND(C${r}-E${r},2)`, z: '$#,##0.00' };
    }
    wsPay['C21'] = { t: 's', v: 'សរុបរួម' };
    wsPay['D21'] = { t: 'n', f: 'SUM(D9:D20)', z: '$#,##0.00' };
    wsPay['E21'] = { t: 'n', f: 'SUM(E9:E20)', z: '$#,##0.00' };
    wsPay['F21'] = { t: 'n', f: 'SUM(F9:F20)', z: '$#,##0.00' };

    wsPay['C23'] = { t: 's', v: 'សរុបបានបង់ (SUMIF)' };
    wsPay['D23'] = { t: 'n', f: 'SUMIF(H9:H20,"បានបង់",D9:D20)', z: '$#,##0.00' };
    wsPay['E23'] = { t: 's', v: 'ចំនួនលើកបានបង់' };
    wsPay['F23'] = { t: 'n', f: 'COUNTIF(H9:H20,"បានបង់")' };

    wsPay['C24'] = { t: 's', v: 'សរុបនៅសល់ត្រូវបង់' };
    wsPay['D24'] = { t: 'n', f: 'SUMIF(H9:H20,"មិនទាន់បង់",D9:D20)', z: '$#,##0.00' };
    wsPay['E24'] = { t: 's', v: 'ចំនួនលើកនៅសល់' };
    wsPay['F24'] = { t: 'n', f: 'COUNTIF(H9:H20,"មិនទាន់បង់")' };

    wsPay['!ref'] = 'A1:H24';
    wsPay['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }];
    wsPay['!cols'] = [
      { wch: 7 }, { wch: 24 }, { wch: 18 }, { wch: 19 }, { wch: 18 }, { wch: 17 }, { wch: 16 }, { wch: 16 },
    ];
    XLSX.utils.book_append_sheet(wb, wsPay, 'កាលវិភាគបង់ប្រាក់');

    const notes = [
      ['លក្ខខណ្ឌ និងព័ត៌មានទូទាត់ផ្លូវការ (Payment Instructions & Terms)'],
      ['ចំណុច', 'សេចក្តីណែនាំ'],
      ['១. វិធីសាស្ត្រទូទាត់', 'ផ្ទេរតាម ABA / ACLEDA ឬបង់សាច់ប្រាក់នៅការិយាល័យហិរញ្ញវត្ថុ។'],
      ['២. ការកែប្រែស្ថានភាព', 'នៅពេលទទួលប្រាក់រួច ប្តូរជួរឈរ H ពី "មិនទាន់បង់" ទៅ "បានបង់"។'],
      ['៣. ការបង់យឺត', 'គិតពិន័យយឺតយ៉ាវតាមលក្ខខណ្ឌក្នុងកិច្ចសន្យាប្រសិនបើហួសថ្ងៃកំណត់ ៥ ថ្ងៃ។'],
      ['៤. ការផ្ទៀងផ្ទាត់', 'សូមរក្សាទុកបង្កាន់ដៃធនាគារ ឬបង្កាន់ដៃទទួលប្រាក់ជាភស្តុតាងផ្លូវការ។'],
    ];
    const wsNotes = XLSX.utils.aoa_to_sheet(notes);
    wsNotes['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
    wsNotes['!cols'] = [{ wch: 26 }, { wch: 64 }];
    XLSX.utils.book_append_sheet(wb, wsNotes, 'កំណត់សម្គាល់');
    return wb;
  }

  if (templateId === 'excel-official-factory-payroll') {
    const workers: (string | number)[][] = [
      ['WK-001', 'សុខ ស្រីនាង', 'ដេរ-L1', 208, 26, 0, 24, 4, 0, 25, 0, 0, 0, 0, 0, 0],
      ['WK-002', 'ចាន់ វិចិត្រ', 'ដេរ-L1', 208, 26, 0, 20, 0, 0, 25, 0, 0, 0, 20, 0, 0],
      ['WK-003', 'កែវ សុផល', 'ដេរ-L2', 208, 25, 0, 16, 4, 0, 20, 0, 0, 0, 0, 0, 0],
      ['WK-004', 'ហេង ម៉ាលី', 'ដេរ-L2', 208, 26, 0, 28, 8, 0, 25, 0, 0, 0, 0, 0, 0],
      ['WK-005', 'លី ប៊ុនធឿន', 'កាត់', 235, 26, 0, 18, 4, 0, 30, 0, 0, 0, 30, 0, 0],
      ['WK-006', 'ម៉ៅ ស្រីពេជ្រ', 'កាត់', 220, 24, 0, 12, 0, 0, 20, 0, 0, 0, 0, 0, 0],
      ['WK-007', 'រតនា ចន្ថា', 'QC', 245, 26, 0, 22, 6, 0, 30, 0, 0, 0, 0, 0, 0],
      ['WK-008', 'ពេជ្រ ដារ៉ា', 'QC', 230, 26, 0, 15, 0, 0, 25, 0, 0, 0, 0, 0, 0],
      ['WK-009', 'គង់ សំណាង', 'វេចខ្ចប់', 208, 26, 0, 26, 4, 0, 20, 0, 0, 0, 15, 0, 0],
      ['WK-010', 'វ៉ាន់ សុខា', 'វេចខ្ចប់', 208, 26, 0, 18, 0, 0, 20, 0, 0, 0, 0, 0, 0],
    ];
    const sheetData: (string | number)[][] = [
      ['ប្រព័ន្ធបើកប្រាក់ខែកម្មកររោងចក្រផ្លូវការ (Official Factory Payroll System — USD / KHR)'],
      ['អត្រាប្តូរប្រាក់ (រៀល/$)', 4100, 'OT ធម្មតា (មេគុណ)', 1.5, 'OT បុណ្យ/អាទិត្យ', 2.0, 'ប្រាក់ទៀងទាត់ (≥26ថ្ងៃ)', 10],
      [],
      [
        'អត្តលេខ', 'ឈ្មោះកម្មករ', 'ផ្នែក/ខ្សែ', 'ប្រាក់គោល ($)', 'ថ្ងៃធ្វើការ', 'ប្រាក់ទៀងទាត់',
        'OT ធម្មតា (ម៉ោង)', 'OT បុណ្យ (ម៉ោង)', 'ប្រាក់ OT ($)', 'ឧបត្ថម្ភ ($)',
        'ចំណូលដុល ($)', 'ប.ស.ស (2%)', 'ពន្ធបៀវត្សរ៍ ($)', 'បុរេប្រទាន ($)', 'ប្រាក់សុទ្ធ ($)', 'ប្រាក់សុទ្ធ (រៀល)',
      ],
      ...workers,
    ];
    const wsPay = XLSX.utils.aoa_to_sheet(sheetData);
    for (let r = 5; r <= 14; r++) {
      wsPay[`D${r}`].z = '$#,##0.00';
      wsPay[`F${r}`] = { t: 'n', f: `IF(E${r}>=26,$H$2,0)`, z: '$#,##0.00' };
      wsPay[`I${r}`] = { t: 'n', f: `ROUND((D${r}/26/8)*G${r}*$D$2+(D${r}/26/8)*H${r}*$F$2,2)`, z: '$#,##0.00' };
      wsPay[`J${r}`].z = '$#,##0.00';
      wsPay[`K${r}`] = { t: 'n', f: `ROUND(D${r}+F${r}+I${r}+J${r},2)`, z: '$#,##0.00' };
      wsPay[`L${r}`] = { t: 'n', f: `ROUND(MIN(K${r},300)*0.02,2)`, z: '$#,##0.00' };
      wsPay[`M${r}`] = { t: 'n', f: `IF(K${r}>300,ROUND((K${r}-300)*0.05,2),0)`, z: '$#,##0.00' };
      wsPay[`N${r}`].z = '$#,##0.00';
      wsPay[`O${r}`] = { t: 'n', f: `ROUND(K${r}-L${r}-M${r}-N${r},2)`, z: '$#,##0.00' };
      wsPay[`P${r}`] = { t: 'n', f: `ROUND(O${r}*$B$2,0)`, z: '#,##0" ៛"' };
    }
    wsPay['C16'] = { t: 's', v: 'សរុបរួមទាំងអស់' };
    ['D', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'].forEach((col) => {
      wsPay[`${col}16`] = {
        t: 'n',
        f: `SUM(${col}5:${col}14)`,
        z: col === 'P' ? '#,##0" ៛"' : col === 'G' || col === 'H' ? '0' : '$#,##0.00',
      };
    });
    wsPay['!ref'] = 'A1:P16';
    wsPay['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 15 } }];
    wsPay['!cols'] = [
      { wch: 10 }, { wch: 18 }, { wch: 12 }, { wch: 14 }, { wch: 11 }, { wch: 13 },
      { wch: 15 }, { wch: 15 }, { wch: 13 }, { wch: 12 },
      { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 13 }, { wch: 14 }, { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsPay, 'បញ្ជីបើកប្រាក់ខែ');

    const depts = ['ដេរ-L1', 'ដេរ-L2', 'កាត់', 'QC', 'វេចខ្ចប់'];
    const deptRows: (string | number)[][] = [
      ['សង្ខេបប្រាក់បៀវត្សរ៍តាមផ្នែក / ខ្សែផលិតកម្ម (COUNTIF & SUMIF)'],
      ['ផ្នែក/ខ្សែ', 'ចំនួនកម្មករ', 'ចំណូលដុល ($)', 'ប្រាក់ OT ($)', 'ប្រាក់សុទ្ធ ($)', 'ប្រាក់សុទ្ធ (រៀល)'],
      ...depts.map((d) => [d, 0, 0, 0, 0, 0]),
    ];
    const wsDept = XLSX.utils.aoa_to_sheet(deptRows);
    for (let i = 0; i < depts.length; i++) {
      const r = i + 3;
      wsDept[`B${r}`] = { t: 'n', f: `COUNTIF('បញ្ជីបើកប្រាក់ខែ'!$C$5:$C$14,A${r})` };
      wsDept[`C${r}`] = { t: 'n', f: `SUMIF('បញ្ជីបើកប្រាក់ខែ'!$C$5:$C$14,A${r},'បញ្ជីបើកប្រាក់ខែ'!$K$5:$K$14)`, z: '$#,##0.00' };
      wsDept[`D${r}`] = { t: 'n', f: `SUMIF('បញ្ជីបើកប្រាក់ខែ'!$C$5:$C$14,A${r},'បញ្ជីបើកប្រាក់ខែ'!$I$5:$I$14)`, z: '$#,##0.00' };
      wsDept[`E${r}`] = { t: 'n', f: `SUMIF('បញ្ជីបើកប្រាក់ខែ'!$C$5:$C$14,A${r},'បញ្ជីបើកប្រាក់ខែ'!$O$5:$O$14)`, z: '$#,##0.00' };
      wsDept[`F${r}`] = { t: 'n', f: `SUMIF('បញ្ជីបើកប្រាក់ខែ'!$C$5:$C$14,A${r},'បញ្ជីបើកប្រាក់ខែ'!$P$5:$P$14)`, z: '#,##0" ៛"' };
    }
    wsDept['A9'] = { t: 's', v: 'សរុបរោងចក្រ' };
    wsDept['B9'] = { t: 'n', f: 'SUM(B3:B7)' };
    wsDept['C9'] = { t: 'n', f: 'SUM(C3:C7)', z: '$#,##0.00' };
    wsDept['D9'] = { t: 'n', f: 'SUM(D3:D7)', z: '$#,##0.00' };
    wsDept['E9'] = { t: 'n', f: 'SUM(E3:E7)', z: '$#,##0.00' };
    wsDept['F9'] = { t: 'n', f: 'SUM(F3:F7)', z: '#,##0" ៛"' };
    wsDept['!ref'] = 'A1:F9';
    wsDept['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
    wsDept['!cols'] = [{ wch: 16 }, { wch: 14 }, { wch: 16 }, { wch: 15 }, { wch: 16 }, { wch: 19 }];
    XLSX.utils.book_append_sheet(wb, wsDept, 'សង្ខេបតាមផ្នែក');

    const slip: (string | number)[][] = [
      ['ប័ណ្ណបើកប្រាក់ខែបុគ្គល (Auto Factory Payslip — VLOOKUP)'],
      ['បញ្ចូលអត្តលេខ (WK-001 ដល់ WK-010) នៅក្រឡា B3', ''],
      ['អត្តលេខកម្មករ (Worker ID)', 'WK-001'],
      ['ឈ្មោះកម្មករ', ''],
      ['ផ្នែក / ខ្សែ', ''],
      ['ប្រាក់ខែគោល ($)', 0],
      ['ប្រាក់ទៀងទាត់ ($)', 0],
      ['ប្រាក់ថែមម៉ោង OT ($)', 0],
      ['ប្រាក់ឧបត្ថម្ភ ($)', 0],
      ['ចំណូលដុល ($)', 0],
      ['កាត់ ប.ស.ស NSSF ($)', 0],
      ['កាត់ពន្ធបៀវត្សរ៍ ($)', 0],
      ['កាត់បុរេប្រទាន ($)', 0],
      ['ប្រាក់បើកសុទ្ធ ($)', 0],
      ['ប្រាក់បើកសុទ្ធ (រៀល)', 0],
    ];
    const wsSlip = XLSX.utils.aoa_to_sheet(slip);
    wsSlip['B4'] = { t: 's', f: "VLOOKUP(B3,'បញ្ជីបើកប្រាក់ខែ'!$A$5:$P$14,2,FALSE)" };
    wsSlip['B5'] = { t: 's', f: "VLOOKUP(B3,'បញ្ជីបើកប្រាក់ខែ'!$A$5:$P$14,3,FALSE)" };
    const colMap: [number, number][] = [
      [6, 4], [7, 6], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
    ];
    for (const [row, colIdx] of colMap) {
      wsSlip[`B${row}`] = {
        t: 'n',
        f: `VLOOKUP(B3,'បញ្ជីបើកប្រាក់ខែ'!$A$5:$P$14,${colIdx},FALSE)`,
        z: colIdx === 16 ? '#,##0" ៛"' : '$#,##0.00',
      };
    }
    wsSlip['!ref'] = 'A1:B15';
    wsSlip['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
    wsSlip['!cols'] = [{ wch: 34 }, { wch: 24 }];
    XLSX.utils.book_append_sheet(wb, wsSlip, 'ប័ណ្ណប្រាក់ខែ');
    return wb;
  }

  // excel-official-asset-register (SLN depreciation + SUMIF)
  const rows: (string | number)[][] = [
    ['បញ្ជីសារពើភណ្ឌទ្រព្យសម្បត្តិផ្លូវការ (Fixed Asset Register — SLN Depreciation)'],
    ['កូដ', 'ឈ្មោះទ្រព្យសម្បត្តិ', 'ប្រភេទ', 'តម្លៃដើម ($)', 'តម្លៃសំណល់ ($)', 'អាយុកាល (ឆ្នាំ)', 'រំលស់/ឆ្នាំ (SLN)', 'ស្ថានភាព'],
    ['AS-001', 'កុំព្យូទ័រលើតុ (20 គ្រឿង)', 'IT', 11000, 1000, 5, 0, 'ល្អ'],
    ['AS-002', 'ម៉ាស៊ីនបញ្ចាំង Projector', 'IT', 1200, 150, 5, 0, 'ល្អ'],
    ['AS-003', 'ម៉ាស៊ីនព្រីន LaserJet', 'IT', 650, 50, 4, 0, 'ត្រូវជួសជុល'],
    ['AS-004', 'តុ-កៅអីសិក្សា (15 ឈុត)', 'គ្រឿងសង្ហារិម', 2400, 300, 8, 0, 'ល្អ'],
    ['AS-005', 'ទូដាក់ឯកសារដែក', 'គ្រឿងសង្ហារិម', 480, 80, 10, 0, 'ល្អ'],
    ['AS-006', 'ម៉ាស៊ីនត្រជាក់ 2HP', 'អគ្គិសនី', 1350, 150, 6, 0, 'ល្អ'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  for (let r = 3; r <= 8; r++) {
    ws[`D${r}`].z = '$#,##0.00';
    ws[`E${r}`].z = '$#,##0.00';
    ws[`G${r}`] = { t: 'n', f: `SLN(D${r},E${r},F${r})`, z: '$#,##0.00' };
  }
  ws['C10'] = { t: 's', v: 'សរុបតម្លៃដើម & រំលស់/ឆ្នាំ' };
  ws['D10'] = { t: 'n', f: 'SUM(D3:D8)', z: '$#,##0.00' };
  ws['G10'] = { t: 'n', f: 'SUM(G3:G8)', z: '$#,##0.00' };
  ws['C11'] = { t: 's', v: 'សរុបផ្នែក IT (SUMIF)' };
  ws['D11'] = { t: 'n', f: 'SUMIF(C3:C8,"IT",D3:D8)', z: '$#,##0.00' };
  ws['C12'] = { t: 's', v: 'ចំនួនទ្រព្យត្រូវជួសជុល' };
  ws['D12'] = { t: 'n', f: 'COUNTIF(H3:H8,"ត្រូវជួសជុល")' };
  ws['!ref'] = 'A1:H12';
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }];
  ws['!cols'] = [{ wch: 10 }, { wch: 28 }, { wch: 16 }, { wch: 15 }, { wch: 16 }, { wch: 15 }, { wch: 18 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, ws, 'សារពើភណ្ឌ');
  return wb;
}

// ── Official Cambodian Institutional PowerPoint Decks (.pptx, 6 slides) ──────

export function buildOfficialPowerPointDeck(templateId: string): PptxGenJS {
  const extended = buildExtendedOfficialPowerPointDeck(templateId);
  if (extended) return extended;
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'RLC Training Center';

  if (templateId === 'ppt-official-ministry-briefing') {
    pptx.title = 'Official Institutional Briefing';
    const mf = 'បទបង្ហាញផ្លូវការថ្នាក់ស្ថាប័ន · ឆ្នាំ ២០២៦';
    const s1 = pptx.addSlide();
    s1.background = { color: '0C1E3C' };
    s1.addShape('rect', { x: 0, y: 0, w: 10, h: 0.16, fill: { color: 'D97706' } });
    s1.addShape('rect', { x: 0, y: 5.05, w: 10, h: 0.575, fill: { color: 'D97706' } });
    s1.addText('ព្រះរាជាណាចក្រកម្ពុជា · ជាតិ សាសនា ព្រះមហាក្សត្រ', { x: 0.8, y: 0.55, w: 8.4, h: 0.55, align: 'center', fontSize: 18, color: 'FDE68A', fontFace: KHMER_BODY_FONT });
    s1.addText('បទបង្ហាញផ្លូវការថ្នាក់ស្ថាប័ន', { x: 0.8, y: 1.85, w: 8.4, h: 1.0, align: 'center', fontSize: 38, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('[ឈ្មោះក្រសួង / អង្គភាព / សាលារៀន] · ឆ្នាំ ២០២៦', { x: 0.8, y: 3.05, w: 8.4, h: 0.6, align: 'center', fontSize: 20, color: 'DBEAFE', fontFace: KHMER_BODY_FONT });
    s1.addText('កិច្ចប្រជុំផ្លូវការ · រាជធានីភ្នំពេញ', { x: 0.8, y: 5.14, w: 8.4, h: 0.4, align: 'center', fontSize: 15, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s1, `${mf} · ទំព័រ 1/6`, true);

    const s2 = pptx.addSlide();
    s2.addText('១. របៀបវារៈនៃកិច្ចប្រជុំ', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '0C1E3C', fontFace: KHMER_BODY_FONT });
    s2.addText('• ស្វាគមន៍ និងបើកកិច្ចប្រជុំ\n• ក្របខណ្ឌគោលនយោបាយ និងគោលបំណង\n• លទ្ធផលអនុវត្តសំខាន់ៗប្រចាំឆ្នាំ\n• ផែនការជំហានបន្ទាប់ និងអនុសាសន៍', {
      x: 0.8, y: 1.65, w: 8.2, h: 3.0, fontSize: 21, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s2, `${mf} · ទំព័រ 2/6`);

    const s3 = pptx.addSlide();
    s3.addText('២. ក្របខណ្ឌគោលនយោបាយ & គោលដៅ', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '0C1E3C', fontFace: KHMER_BODY_FONT });
    s3.addShape('roundRect', { x: 0.7, y: 1.7, w: 8.6, h: 2.5, fill: { color: 'EFF6FF' }, line: { color: '1E3A8A', width: 1.5 } });
    s3.addText('លើកកម្ពស់ប្រសិទ្ធភាពការងាររដ្ឋបាល និងសេវាសាធារណៈតាមរយៈការប្រើប្រាស់បច្ចេកវិទ្យាឌីជីថល និងការបណ្តុះបណ្តាលធនធានមនុស្ស។', {
      x: 1.1, y: 2.35, w: 7.8, h: 1.3, align: 'center', fontSize: 22, color: '0C1E3C', fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s3, `${mf} · ទំព័រ 3/6`);

    const s4 = pptx.addSlide();
    s4.addText('៣. វឌ្ឍនភាពអនុវត្តតាមត្រីមាស (%)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0C1E3C', fontFace: KHMER_BODY_FONT });
    s4.addChart(
      pptx.ChartType.bar,
      [{ name: 'Completion %', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [42, 65, 81, 96] }],
      { x: 0.9, y: 1.35, w: 8.2, h: 3.65, chartColors: ['1E3A8A'], showLegend: false, showValue: true }
    );
    addOfficialPptSlideFooter(s4, `${mf} · ទំព័រ 4/6`);

    const s5 = pptx.addSlide();
    s5.addText('៤. តារាងសមិទ្ធផលគន្លឹះ', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0C1E3C', fontFace: KHMER_BODY_FONT });
    s5.addTable(
      [
        [
          { text: 'វិស័យ / សកម្មភាព', options: { bold: true, fill: { color: '0C1E3C' }, color: 'FFFFFF' } },
          { text: 'គោលដៅ', options: { bold: true, fill: { color: '0C1E3C' }, color: 'FFFFFF' } },
          { text: 'លទ្ធផល', options: { bold: true, fill: { color: '0C1E3C' }, color: 'FFFFFF' } },
        ],
        [{ text: 'រៀបចំឯកសារឌីជីថល' }, { text: '100%' }, { text: '96%' }],
        [{ text: 'បណ្តុះបណ្តាលបុគ្គលិក' }, { text: '200 នាក់' }, { text: '218 នាក់' }],
        [{ text: 'ការពេញចិត្តសេវាកម្ម' }, { text: '90%' }, { text: '94%' }],
      ],
      { x: 0.7, y: 1.5, w: 8.6, rowH: 0.72, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'CBD5E1' } }
    );
    addOfficialPptSlideFooter(s5, `${mf} · ទំព័រ 5/6`);

    const s6 = pptx.addSlide();
    s6.background = { color: '0C1E3C' };
    s6.addText('សូមគោរពថ្លែងអំណរគុណ!', { x: 0.8, y: 2.0, w: 8.4, h: 1.0, align: 'center', fontSize: 36, bold: true, color: 'FDE68A', fontFace: KHMER_BODY_FONT });
    s6.addText('សូមគោរពជូនពរ គណៈអធិបតី និងអង្គប្រជុំទាំងមូល', { x: 0.8, y: 3.15, w: 8.4, h: 0.6, align: 'center', fontSize: 20, color: 'DBEAFE', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s6, `${mf} · ទំព័រ 6/6`, true);
    return pptx;
  }

  // ppt-official-annual-congress (6 slides)
  pptx.title = 'Official Annual Congress Deck';
  const cf = 'សន្និបាតបូកសរុបការងារប្រចាំឆ្នាំ ២០២៦';
  const s1 = pptx.addSlide();
  s1.background = { color: '1E1B4B' };
  s1.addShape('rect', { x: 0, y: 4.95, w: 10, h: 0.675, fill: { color: 'B45309' } });
  s1.addText('សន្និបាតបូកសរុបការងារប្រចាំឆ្នាំ ២០២៦', { x: 0.7, y: 1.55, w: 8.6, h: 1.1, align: 'center', fontSize: 34, bold: true, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
  s1.addText('និងលើកទិសដៅអនុវត្តការងារឆ្នាំ ២០២៧', { x: 0.8, y: 2.8, w: 8.4, h: 0.7, align: 'center', fontSize: 24, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  s1.addText('ក្រោមអធិបតីភាព៖ [ឈ្មោះគណៈអធិបតី]', { x: 0.8, y: 5.08, w: 8.4, h: 0.42, align: 'center', fontSize: 15, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s1, `${cf} · ទំព័រ 1/6`, true);

  const s2 = pptx.addSlide();
  s2.addText('ទិន្នន័យសង្ខេបនៃសន្និបាត', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
  [
    { v: '350+', l: 'អ្នកចូលរួម' },
    { v: '18', l: 'កម្មវិធីសម្រេច' },
    { v: '95%', l: 'អត្រាជោគជ័យ' },
  ].forEach((k, i) => {
    const x = 0.7 + i * 3.0;
    s2.addShape('roundRect', { x, y: 1.85, w: 2.65, h: 2.25, fill: { color: 'FEF3C7' }, line: { color: 'B45309', width: 1.5 } });
    s2.addText(k.v, { x, y: 2.25, w: 2.65, h: 0.8, align: 'center', fontSize: 32, bold: true, color: '78350F' });
    s2.addText(k.l, { x, y: 3.15, w: 2.65, h: 0.5, align: 'center', fontSize: 17, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s2, `${cf} · ទំព័រ 2/6`);

  const s3 = pptx.addSlide();
  s3.addText('សមិទ្ធផលចម្បង ៣ វិស័យ', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
  ['រដ្ឋបាល & ហិរញ្ញវត្ថុ', 'បណ្តុះបណ្តាល & ជំនាញ', 'សហប្រតិបត្តិការ'].forEach((sec, i) => {
    const x = 0.7 + i * 3.0;
    s3.addShape('roundRect', { x, y: 1.8, w: 2.65, h: 2.5, fill: { color: '1E1B4B' } });
    s3.addText(sec, { x: x + 0.15, y: 2.6, w: 2.35, h: 0.8, align: 'center', fontSize: 19, bold: true, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s3, `${cf} · ទំព័រ 3/6`);

  const s4 = pptx.addSlide();
  s4.addText('ទិសដៅការងារឆ្នាំ ២០២៧', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
  s4.addTable(
    [
      [
        { text: 'ផែនការសកម្មភាព', options: { bold: true, fill: { color: '1E1B4B' }, color: 'FFFFFF' } },
        { text: 'អ្នកទទួលបន្ទុក', options: { bold: true, fill: { color: '1E1B4B' }, color: 'FFFFFF' } },
        { text: 'កាលកំណត់', options: { bold: true, fill: { color: '1E1B4B' }, color: 'FFFFFF' } },
      ],
      [{ text: 'ធ្វើទំនើបកម្មប្រព័ន្ធឯកសារ' }, { text: 'ផ្នែករដ្ឋបាល & IT' }, { text: 'Q2 2027' }],
      [{ text: 'ពង្រីកវគ្គបណ្តុះបណ្តាល Office' }, { text: 'ផ្នែកសិក្សា' }, { text: 'Q3 2027' }],
      [{ text: 'វាយតម្លៃសមិទ្ធផលប្រចាំឆ្នាំ' }, { text: 'គណៈគ្រប់គ្រង' }, { text: 'Q4 2027' }],
    ],
    { x: 0.7, y: 1.5, w: 8.6, rowH: 0.72, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'CBD5E1' } }
  );
  addOfficialPptSlideFooter(s4, `${cf} · ទំព័រ 4/6`);

  const s5 = pptx.addSlide();
  s5.addText('អនុសាសន៍ និងដំណោះស្រាយ', { x: 0.7, y: 0.5, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
  s5.addText('• បន្តពង្រឹងវិន័យការងារ និងស្មារតីទទួលខុសត្រូវ\n• ជំរុញការប្រើប្រាស់ទម្រង់ឯកសារផ្លូវការរួមគ្នា\n• តាមដានលទ្ធផល និងរាយការណ៍ទៀងទាត់ប្រចាំត្រីមាស', {
    x: 0.8, y: 1.7, w: 8.2, h: 2.8, fontSize: 21, color: '1E293B', lineSpacing: 40, fontFace: KHMER_BODY_FONT,
  });
  addOfficialPptSlideFooter(s5, `${cf} · ទំព័រ 5/6`);

  const s6 = pptx.addSlide();
  s6.background = { color: '1E1B4B' };
  s6.addText('សូមគោរពអរគុណ & បិទសន្និបាត!', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 34, bold: true, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s6, `${cf} · ទំព័រ 6/6`, true);
  return pptx;
}

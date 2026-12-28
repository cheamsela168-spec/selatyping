import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  PageOrientation,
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
import {
  addOfficialPptSlideFooter,
  getOfficialWordDocMeta,
  makeOfficialPageFooter,
  makeOfficialRoyalMotto,
} from './officeOfficialPolish';

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_TITLE_FONT = 'Khmer OS Muol Light';

// ── New Word Templates (.docx) ───────────────────────────────────────────────

export function buildMoreWordDoc(templateId: string): Document {
  if (templateId === 'word-invoice-receipt') {
    const noBorder = {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    };

    const items = [
      ['1', 'សៀវភៅគោល និងឯកសារបណ្តុះបណ្តាល A4', '10', '$4.50', '$45.00'],
      ['2', 'សម្ភារៈការិយាល័យ និងប៊ិក (ប្រអប់ 12 ដើម)', '4', '$3.00', '$12.00'],
      ['3', 'សេវាបោះពុម្ព និងចងក្រងឯកសារផ្លូវការ', '20', '$0.50', '$10.00'],
    ];

    return new Document({
      ...getOfficialWordDocMeta('វិក្កយបត្រ និងបង្កាន់ដៃទទួលប្រាក់ផ្លូវការ', 'Official Commercial Invoice & Receipt'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 920, right: 940, bottom: 920, left: 940 },
            },
          },
          footers: { default: makeOfficialPageFooter('វិក្កយបត្រ និងបង្កាន់ដៃទទួលប្រាក់ផ្លូវការ') },
          children: [
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 60, type: WidthType.PERCENTAGE },
                      borders: noBorder,
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: 'វិក្កយបត្រ & បង្កាន់ដៃទទួលប្រាក់',
                              font: KHMER_TITLE_FONT,
                              size: 30,
                              bold: true,
                              color: '1D4ED8',
                            }),
                          ],
                        }),
                        new Paragraph({
                          spacing: { before: 50 },
                          children: [
                            new TextRun({
                              text: '[ឈ្មោះក្រុមហ៊ុន / អង្គភាព] · អាសយដ្ឋាន៖ រាជធានីភ្នំពេញ · 0XX XXX XXX',
                              font: KHMER_BODY_FONT,
                              size: 18,
                              color: '475569',
                            }),
                          ],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 40, type: WidthType.PERCENTAGE },
                      borders: noBorder,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: 'លេខបង្កាន់ដៃ៖ RCP-2026-001', font: KHMER_BODY_FONT, bold: true, size: 19 }),
                          ],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: 'កាលបរិច្ឆេទ៖ 22/12/2026', font: KHMER_BODY_FONT, size: 18, color: '475569' }),
                          ],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.RIGHT,
                          children: [
                            new TextRun({ text: 'អត្រាផ្លូវការ៖ 1 USD = 4,100 ៛', font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            new Paragraph({
              spacing: { before: 180, after: 120 },
              border: { top: { style: BorderStyle.SINGLE, size: 12, color: '1D4ED8', space: 8 } },
              children: [
                new TextRun({ text: 'ទទួលប្រាក់ពី / អតិថិជន៖ ', font: KHMER_BODY_FONT, bold: true, size: 20 }),
                new TextRun({ text: '[ឈ្មោះអតិថិជន ឬស្ថាប័ន] · ទូរស័ព្ទ៖ [0XX XXX XXX]', font: KHMER_BODY_FONT, size: 20 }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ល.រ', 'បរិយាយទំនិញ / សេវាកម្ម', 'ចំនួន', 'តម្លៃរាយ', 'សរុប ($)'].map(
                    (h) =>
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: '1D4ED8', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 70, after: 70 },
                            children: [new TextRun({ text: h, font: KHMER_BODY_FONT, bold: true, size: 19, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...items.map(
                  (row, rIdx) =>
                    new TableRow({
                      children: row.map(
                        (v, cIdx) =>
                          new TableCell({
                            shading: { type: ShadingType.CLEAR, fill: rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                            children: [
                              new Paragraph({
                                alignment: cIdx === 1 ? AlignmentType.LEFT : AlignmentType.CENTER,
                                spacing: { before: 65, after: 65 },
                                children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 19 })],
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
              spacing: { before: 160, after: 40 },
              children: [new TextRun({ text: 'សរុបរង (Subtotal)៖ $67.00', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 40 },
              children: [new TextRun({ text: 'ពន្ធអាករ (VAT 10%)៖ $6.70', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 40 },
              children: [
                new TextRun({ text: 'ទឹកប្រាក់ត្រូវបង់សរុប (USD)៖ $73.70', font: KHMER_BODY_FONT, size: 23, bold: true, color: '1D4ED8' }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 180 },
              children: [
                new TextRun({ text: 'សមមូលជាប្រាក់រៀល (KHR)៖ 302,170 ៛', font: KHMER_BODY_FONT, size: 20, bold: true, color: '0F172A' }),
              ],
            }),
            new Paragraph({
              spacing: { after: 260 },
              children: [
                new TextRun({ text: 'វិធីសាស្ត្រទូទាត់៖  ', font: KHMER_BODY_FONT, bold: true, size: 19 }),
                new TextRun({
                  text: '☐ សាច់ប្រាក់ (Cash)   ☐ ផ្ទេរធនាគារ (ABA / ACLEDA / KHQR)   ☐ មូលប្បទានបត្រ',
                  font: KHMER_BODY_FONT,
                  size: 19,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['អ្នកប្រគល់ប្រាក់ / អ្នកទិញ', 'បេឡាករ / អ្នកទទួលប្រាក់', 'ប្រធានគណនេយ្យ / ត្រា'].map(
                    (label) =>
                      new TableCell({
                        width: { size: 33.3, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 480 },
                            children: [new TextRun({ text: label, font: KHMER_BODY_FONT, bold: true, size: 18 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: '[ហត្ថលេខា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 17, color: '64748B' })],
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

  if (templateId === 'word-certificate') {
    const borderSide = { style: BorderStyle.DOUBLE, size: 24, color: '1D4ED8' };
    const noBorder = {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    };
    return new Document({
      ...getOfficialWordDocMeta('វិញ្ញាបនបត្របញ្ជាក់ការសិក្សាផ្លូវការ', 'Official Certificate of Achievement'),
      sections: [
        {
          properties: {
            page: {
              size: {
                width: 11906,
                height: 16838,
                orientation: PageOrientation.LANDSCAPE,
              },
              margin: { top: 760, right: 820, bottom: 720, left: 820 },
              borders: {
                pageBorderTop: borderSide,
                pageBorderBottom: borderSide,
                pageBorderLeft: borderSide,
                pageBorderRight: borderSide,
              },
            },
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 240, after: 40 },
              children: [
                new TextRun({
                  text: 'ព្រះរាជាណាចក្រកម្ពុជា  ·  ជាតិ សាសនា ព្រះមហាក្សត្រ',
                  font: KHMER_TITLE_FONT,
                  size: 24,
                  color: '1E3A8A',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 140 },
              children: [
                new TextRun({
                  text: '[ឈ្មោះគ្រឹះស្ថានអប់រំ / មជ្ឈមណ្ឌលបណ្តុះបណ្តាល]  ·  លេខចុះបញ្ជី៖ CERT-2026-0001',
                  font: KHMER_BODY_FONT,
                  size: 19,
                  bold: true,
                  color: '475569',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 140, after: 80 },
              children: [
                new TextRun({
                  text: 'វិញ្ញាបនបត្របញ្ជាក់ការសិក្សា',
                  font: KHMER_TITLE_FONT,
                  size: 50,
                  bold: true,
                  color: '1D4ED8',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [
                new TextRun({
                  text: 'CERTIFICATE OF ACHIEVEMENT',
                  font: 'Arial',
                  size: 24,
                  bold: true,
                  color: 'D97706',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
              children: [
                new TextRun({
                  text: 'នាយកស្ថាប័នសូមបញ្ជាក់ថា លោក / លោកស្រី / កញ្ញា',
                  font: KHMER_BODY_FONT,
                  size: 23,
                  color: '475569',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 160 },
              border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: 'D97706', space: 8 } },
              children: [
                new TextRun({
                  text: '[ឈ្មោះពេញ / FULL NAME]  (ថ្ងៃខែឆ្នាំកំណើត៖ [../../....])',
                  font: KHMER_TITLE_FONT,
                  size: 34,
                  bold: true,
                  color: '0F172A',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 120, after: 80 },
              children: [
                new TextRun({
                  text: 'បានបញ្ចប់វគ្គបណ្តុះបណ្តាលផ្លូវការដោយជោគជ័យលើជំនាញ៖ Microsoft Word, Excel, PowerPoint & វាយអក្សរខ្មែរយូនីកូដ។',
                  font: KHMER_BODY_FONT,
                  size: 22,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 280 },
              children: [
                new TextRun({
                  text: 'និទ្ទេស៖ [ល្អប្រសើរ / Distinction]  ·  រយៈពេលសិក្សា៖ [១២០] ម៉ោង',
                  font: KHMER_BODY_FONT,
                  size: 21,
                  bold: true,
                  color: '1E3A8A',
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
                      borders: noBorder,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 40 },
                          children: [new TextRun({ text: 'ប្រធានផ្នែកបណ្តុះបណ្តាល', font: KHMER_BODY_FONT, bold: true, size: 21, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 360 },
                          children: [new TextRun({ text: 'Head of Academic Affairs', font: 'Arial', size: 17, color: '64748B' })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ហត្ថលេខា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      borders: noBorder,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 40 },
                          children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 360 },
                          children: [new TextRun({ text: 'នាយកស្ថាប័ន / Director', font: KHMER_TITLE_FONT, bold: true, size: 22, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ហត្ថលេខា និងត្រាស្ថាប័ន]', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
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

  // word-application-letter
  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  const attachments = [
    ['១', 'ប្រវត្តិរូបសង្ខេបផ្លូវការ (Curriculum Vitae ភ្ជាប់រូបថត ៤×៦)', '០១ ច្បាប់', 'មានភ្ជាប់'],
    ['២', 'ច្បាប់ចម្លងអត្តសញ្ញាណប័ណ្ណសញ្ជាតិខ្មែរ / លិខិតឆ្លងដែន', '០១ ច្បាប់', 'មានភ្ជាប់'],
    ['៣', 'ច្បាប់ចម្លងសញ្ញាបត្រ និងព្រឹត្តិបត្រពិន្ទុ', '០១ ច្បាប់', 'មានភ្ជាប់'],
    ['៤', 'វិញ្ញាបនបត្របញ្ជាក់ការងារ ឬលិខិតឧទ្ទេសនាម (ប្រសិនបើមាន)', '០១ ច្បាប់', 'តាមតម្រូវការ'],
  ];

  return new Document({
    ...getOfficialWordDocMeta('ពាក្យស្នើសុំចូលបម្រើការងារផ្លូវការ (Official Cover Letter)', 'Official Cambodian Job Application Letter'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 880, right: 980, bottom: 880, left: 1020 },
          },
        },
        footers: { default: makeOfficialPageFooter('ពាក្យស្នើសុំចូលបម្រើការងារផ្លូវការ (COVER LETTER)') },
        children: [
          ...makeOfficialRoyalMotto(110),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: 'ពាក្យស្នើសុំចូលបម្រើការងារ',
                font: KHMER_TITLE_FONT,
                size: 31,
                bold: true,
                color: '1D4ED8',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 150 },
            children: [
              new TextRun({
                text: 'OFFICIAL JOB APPLICATION & COVER LETTER',
                font: KHMER_BODY_FONT,
                size: 17,
                bold: true,
                color: '475569',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              [
                ['ឈ្មោះបេក្ខជន', '[ឈ្មោះពេញជាអក្សរខ្មែរ] / [FULL NAME IN LATIN]'],
                ['លេខអត្តសញ្ញាណប័ណ្ណ', '[...............] · ថ្ងៃកំណើត៖ [../../....]'],
                ['អាសយដ្ឋានបច្ចុប្បន្ន', 'ផ្ទះលេខ [..] ផ្លូវ [..] សង្កាត់ [..] ខណ្ឌ [..] រាជធានីភ្នំពេញ'],
                ['ទំនាក់ទំនងផ្លូវការ', 'ទូរស័ព្ទ៖ [0XX XXX XXX] · Telegram៖ [@username] · អ៊ីមែល៖ [fullname@domain.com.kh]'],
                ['ថ្ងៃអាចចូលធ្វើការ', '[អាចចូលបម្រើការងារភ្លាមៗ / ក្រោយជូនដំណឹង ១៥ ថ្ងៃ] · ប្រាក់ខែរំពឹងទុក៖ [ចរចា]'],
              ],
            ][0].map(
              ([k, v]) =>
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 28, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 45, after: 45 },
                          children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 72, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          spacing: { before: 45, after: 45 },
                          children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 18 })],
                        }),
                      ],
                    }),
                  ],
                })
            ),
          }),
          new Paragraph({ spacing: { before: 130 }, children: [] }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'គោរពជូន៖ ', font: KHMER_BODY_FONT, bold: true, size: 20, color: '1E3A8A' }),
              new TextRun({ text: 'លោក / លោកស្រី ប្រធាននាយកដ្ឋានធនធានមនុស្ស នៃ [ឈ្មោះក្រុមហ៊ុន / អង្គការ / ស្ថាប័ន]', font: KHMER_BODY_FONT, bold: true, size: 20 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: 'កម្មវត្ថុ៖ ', font: KHMER_BODY_FONT, bold: true, size: 20, color: '1E3A8A' }),
              new TextRun({ text: 'ការដាក់ពាក្យស្នើសុំចូលបម្រើការងារក្នុងតំណែង [ឈ្មោះតំណែងស្នើសុំ] (Ref: [JOB-2026-..])', font: KHMER_BODY_FONT, size: 20 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [
              new TextRun({ text: 'យោង៖ ', font: KHMER_BODY_FONT, bold: true, size: 20, color: '1E3A8A' }),
              new TextRun({ text: 'សេចក្តីជូនដំណឹងជ្រើសរើសបុគ្គលិកលេខ [........] ចុះថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { line: 310, after: 110 },
            indent: { firstLine: 560 },
            children: [
              new TextRun({
                text: 'សេចក្តីដូចមានចែងក្នុងកម្មវត្ថុ និងយោងខាងលើ ខ្ញុំបាទ/នាងខ្ញុំមានកិត្តិយសសូមគោរពដាក់ពាក្យស្នើសុំចូលបម្រើការងារក្នុងតំណែង [ឈ្មោះតំណែង] នៅក្នុង [ឈ្មោះក្រុមហ៊ុន / ស្ថាប័ន]។ បន្ទាប់ពីបានសិក្សាពីទស្សនវិស័យ និងតម្រូវការតួនាទី ខ្ញុំបាទ/នាងខ្ញុំជឿជាក់ថា បទពិសោធន៍ការងារ និងជំនាញឯកទេសរបស់ខ្ញុំនឹងអាចរួមចំណែកដល់ប្រសិទ្ធភាពការងាររបស់ស្ថាប័នបានយ៉ាងល្អប្រសើរ។',
                font: KHMER_BODY_FONT,
                size: 19,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { line: 310, after: 100 },
            indent: { firstLine: 560 },
            children: [
              new TextRun({
                text: 'ក្នុងរយៈពេលបំពេញការងារកន្លងមក ខ្ញុំបាទ/នាងខ្ញុំបានអនុវត្តផ្ទាល់លើការងាររដ្ឋបាល ការតាក់តែងលិខិតរដ្ឋបាល កិច្ចសន្យា ការគ្រប់គ្រងឯកសារប័ណ្ណសារ និងការរៀបចំរបាយការណ៍ហិរញ្ញវត្ថុ-ប្រតិបត្តិការតាមប្រព័ន្ធ Microsoft Office (Word, Excel, PowerPoint) កម្រិតវិជ្ជាជីវៈ ដោយប្រកាន់ខ្ជាប់នូវក្រមសីលធម៌ ភាពស្មោះត្រង់ និងការគោរពពេលវេលា។',
                font: KHMER_BODY_FONT,
                size: 19,
              }),
            ],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 70, after: 65 },
            children: [new TextRun({ text: 'បញ្ជីឯកសារភ្ជាប់សំណុំបែបបទដាក់ពាក្យ (Enclosed Documents)៖', font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  { t: 'ល.រ', w: 9 },
                  { t: 'ឈ្មោះឯកសារភ្ជាប់', w: 59 },
                  { t: 'បរិមាណ', w: 16 },
                  { t: 'ស្ថានភាព', w: 16 },
                ].map(
                  (col) =>
                    new TableCell({
                      width: { size: col.w, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: '1D4ED8', color: 'auto' },
                      children: [
                        new Paragraph({
                          alignment: col.w === 59 ? AlignmentType.LEFT : AlignmentType.CENTER,
                          spacing: { before: 45, after: 45 },
                          children: [new TextRun({ text: col.t, font: KHMER_BODY_FONT, bold: true, size: 17, color: 'FFFFFF' })],
                        }),
                      ],
                    })
                ),
              }),
              ...attachments.map(
                (row, idx) =>
                  new TableRow({
                    children: row.map(
                      (val, cIdx) =>
                        new TableCell({
                          shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                          children: [
                            new Paragraph({
                              alignment: cIdx === 1 ? AlignmentType.LEFT : AlignmentType.CENTER,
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
            alignment: AlignmentType.BOTH,
            spacing: { before: 120, line: 310, after: 180 },
            indent: { firstLine: 560 },
            children: [
              new TextRun({
                text: 'ខ្ញុំបាទ/នាងខ្ញុំសូមសន្យាថា រាល់ព័ត៌មាន និងឯកសារភ្ជាប់ទាំងអស់គឺជាការពិតប្រាកដ ហើយរង់ចាំដោយក្តីសង្ឃឹមនូវឱកាសចូលរួមសម្ភាសន៍ ដើម្បីបង្ហាញពីសមត្ថភាពជាក់ស្តែង។ សូម លោក/លោកស្រីប្រធាន មេត្តាទទួលនូវការគោរពដ៏ខ្ពង់ខ្ពស់អំពីខ្ញុំបាទ/នាងខ្ញុំ។',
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
                    width: { size: 48, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                    children: [new Paragraph({ children: [] })],
                  }),
                  new TableCell({
                    width: { size: 52, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 35 },
                        children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 390 },
                        children: [new TextRun({ text: 'ហត្ថលេខា និងឈ្មោះបេក្ខជន', font: KHMER_BODY_FONT, bold: true, size: 19 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '[ឈ្មោះពេញរបស់បេក្ខជន]', font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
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

// ── New Excel Templates (.xlsx with real formulas) ───────────────────────────

export function buildMoreExcelWorkbook(templateId: string): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  if (templateId === 'excel-loan-calculator') {
    const rows: (string | number)[][] = [
      ['តារាងកាលវិភាគបង់រំលស់កម្ចីផ្លូវការ (Loan Amortization — PMT, IPMT, PPMT)'],
      ['ទំហំប្រាក់កម្ចី ($)', 6000, '', 'អត្រាការប្រាក់ប្រចាំឆ្នាំ', 0.12],
      ['រយៈពេលសង (ខែ)', 12, '', 'ប្រាក់ត្រូវបង់ប្រចាំខែ (PMT)', 0],
      [],
      ['ខែទី', 'សមតុល្យដើម ($)', 'ប្រាក់បង់សរុប ($)', 'ប្រាក់ការ (IPMT)', 'ប្រាក់ដើម (PPMT)', 'សមតុល្យនៅសល់ ($)'],
    ];
    for (let m = 1; m <= 12; m++) {
      rows.push([m, 0, 0, 0, 0, 0]);
    }
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['B2'].z = '$#,##0.00';
    ws['E2'].z = '0.0%';
    ws['E3'] = { t: 'n', f: '-PMT($E$2/12,$B$3,$B$2)', z: '$#,##0.00' };

    for (let r = 6; r <= 17; r++) {
      const m = r - 5;
      ws[`B${r}`] = m === 1 ? { t: 'n', f: '$B$2', z: '$#,##0.00' } : { t: 'n', f: `F${r - 1}`, z: '$#,##0.00' };
      ws[`C${r}`] = { t: 'n', f: '$E$3', z: '$#,##0.00' };
      ws[`D${r}`] = { t: 'n', f: `-IPMT($E$2/12,A${r},$B$3,$B$2)`, z: '$#,##0.00' };
      ws[`E${r}`] = { t: 'n', f: `-PPMT($E$2/12,A${r},$B$3,$B$2)`, z: '$#,##0.00' };
      ws[`F${r}`] = { t: 'n', f: `MAX(0,B${r}-E${r})`, z: '$#,##0.00' };
    }
    ws['B18'] = { t: 's', v: 'សរុប 12 ខែ' };
    ws['C18'] = { t: 'n', f: 'SUM(C6:C17)', z: '$#,##0.00' };
    ws['D18'] = { t: 'n', f: 'SUM(D6:D17)', z: '$#,##0.00' };
    ws['E18'] = { t: 'n', f: 'SUM(E6:E17)', z: '$#,##0.00' };

    ws['B20'] = { t: 's', v: 'មន្ត្រីឥណទាន / គណនេយ្យ (Credit Officer)' };
    ws['E20'] = { t: 's', v: 'អ្នកខ្ចីប្រាក់យល់ព្រម (Borrower Sign-off)' };
    ws['B21'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    ws['E21'] = { t: 's', v: 'ហត្ថលេខា និងស្នាមមេដៃ' };

    ws['!ref'] = 'A1:F21';
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
    ws['!cols'] = [{ wch: 10 }, { wch: 22 }, { wch: 20 }, { wch: 18 }, { wch: 22 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, ws, 'បង់រំលស់កម្ចី');
    return wb;
  }

  if (templateId === 'excel-savings-goal') {
    const months = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
    const deposits = [80, 90, 100, 110, 85, 120, 95, 115, 100, 125, 110, 120];
    const rows: (string | number)[][] = [
      ['តារាងផែនការសន្សំ និងមូលនិធិបម្រុងប្រចាំឆ្នាំផ្លូវការ'],
      ['គោលដៅ៖ មូលនិធិបម្រុង និងឧបករណ៍ការិយាល័យ', '', 'ទឹកប្រាក់គោលដៅ ($)', 1200],
      [],
      ['ខែ', 'ប្រាក់សន្សំប្រចាំខែ ($)', 'សន្សំកើនឡើង ($)', 'នៅខ្វះ ($)', 'វឌ្ឍនភាព %', 'ស្ថានភាព (IF)'],
      ...months.map((m, i) => [m, deposits[i], 0, 0, 0, '']),
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['D2'].z = '$#,##0.00';
    for (let r = 5; r <= 16; r++) {
      ws[`B${r}`].z = '$#,##0.00';
      ws[`C${r}`] = { t: 'n', f: `SUM($B$5:B${r})`, z: '$#,##0.00' };
      ws[`D${r}`] = { t: 'n', f: `MAX(0,$D$2-C${r})`, z: '$#,##0.00' };
      ws[`E${r}`] = { t: 'n', f: `MIN(1,C${r}/$D$2)`, z: '0%' };
      ws[`F${r}`] = { t: 's', f: `IF(C${r}>=$D$2,"សម្រេចគោលដៅ","កំពុងសន្សំ")` };
    }
    ws['A17'] = { t: 's', v: 'សរុបប្រចាំឆ្នាំ' };
    ws['B17'] = { t: 'n', f: 'SUM(B5:B16)', z: '$#,##0.00' };

    ws['A19'] = { t: 's', v: 'រៀបចំដោយ (ហិរញ្ញិក)' };
    ws['E19'] = { t: 's', v: 'ត្រួតពិនិត្យ និងអនុម័ត (ប្រធានហិរញ្ញវត្ថុ)' };
    ws['A20'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    ws['E20'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };

    ws['!ref'] = 'A1:F20';
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
    ];
    ws['!cols'] = [{ wch: 18 }, { wch: 22 }, { wch: 20 }, { wch: 15 }, { wch: 14 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, ws, 'ផែនការសន្សំ');
    return wb;
  }

  // excel-kpi-dashboard
  const rows: (string | number)[][] = [
    ['តារាងវាយតម្លៃសូចនាករគន្លឹះ KPI ប្រចាំត្រីមាសផ្លូវការ'],
    ['ល.រ', 'សូចនាករ KPI', 'គោលដៅ (Target)', 'ជាក់ស្តែង (Actual)', 'គម្លាត (Variance)', 'សម្រេច %', 'ស្ថានភាព (IF)'],
    [1, 'កំណើនអតិថិជន / គម្រោងថ្មី', 120, 132],
    [2, 'អត្រាបំពេញការងារទាន់ពេល (%)', 90, 93],
    [3, 'ប្រសិទ្ធភាពប្រតិបត្តិការ (%)', 85, 76],
    [4, 'កម្រិតភាពត្រឹមត្រូវនៃឯកសារ (%)', 95, 96],
    [5, 'គម្រោងសម្រេចតាមផែនការ (%)', 80, 62],
    [6, 'ការពេញចិត្តរបស់អតិថិជន (%)', 92, 95],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  for (let r = 3; r <= 8; r++) {
    ws[`E${r}`] = { t: 'n', f: `D${r}-C${r}` };
    ws[`F${r}`] = { t: 'n', f: `ROUND(D${r}/C${r},3)`, z: '0.0%' };
    ws[`G${r}`] = { t: 's', f: `IF(F${r}>=1,"សម្រេចល្អ",IF(F${r}>=0.85,"តាមដាន","ត្រូវកែលម្អ"))` };
  }
  ws['B10'] = { t: 's', v: 'មធ្យមភាគសម្រេចសរុប' };
  ws['F10'] = { t: 'n', f: 'AVERAGE(F3:F8)', z: '0.0%' };
  ws['B11'] = { t: 's', v: 'ចំនួន KPI សម្រេចល្អ' };
  ws['F11'] = { t: 'n', f: 'COUNTIF(G3:G8,"សម្រេចល្អ")' };

  ws['B13'] = { t: 's', v: 'ប្រធានផ្នែកវាយតម្លៃ' };
  ws['F13'] = { t: 's', v: 'អនុម័តដោយ (ថ្នាក់ដឹកនាំ)' };
  ws['B14'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
  ws['F14'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };

  ws['!ref'] = 'A1:G14';
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
  ws['!cols'] = [{ wch: 7 }, { wch: 30 }, { wch: 16 }, { wch: 17 }, { wch: 17 }, { wch: 13 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws, 'KPI ត្រីមាស');
  return wb;
}

// ── New PowerPoint Templates (.pptx) ─────────────────────────────────────────

export function buildMorePowerPointDeck(templateId: string): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'RLC Training Center';

  if (templateId === 'ppt-student-portfolio') {
    const f = 'ផលប័ត្រស្នាដៃវិជ្ជាជីវៈផ្លូវការ';
    const s1 = pptx.addSlide();
    s1.background = { color: '0F172A' };
    s1.addShape('rect', { x: 0, y: 0, w: 0.35, h: 5.625, fill: { color: '3B82F6' } });
    s1.addText('ផលប័ត្រស្នាដៃ និងបទពិសោធន៍វិជ្ជាជីវៈ', { x: 0.9, y: 1.45, w: 8.2, h: 0.9, fontSize: 33, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('[ឈ្មោះពេញ] · ជំនាញរដ្ឋបាល គណនេយ្យ និងគ្រប់គ្រងការិយាល័យ', { x: 0.9, y: 2.55, w: 8.2, h: 0.7, fontSize: 20, color: '93C5FD', fontFace: KHMER_BODY_FONT });
    s1.addNotes('ប្តូរឈ្មោះ តួនាទី និងបន្ថែមរូបថតអត្តសញ្ញាណវិជ្ជាជីវៈ។');
    addOfficialPptSlideFooter(s1, `${f} · ទំព័រ 1/5`, true);

    const s2 = pptx.addSlide();
    s2.addText('១. សមត្ថភាព និងជំនាញស្នូល', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    ['រដ្ឋបាល & លិខិតផ្លូវការ', 'វិភាគទិន្នន័យ Excel', 'បទបង្ហាញថ្នាក់ដឹកនាំ'].forEach((sk, i) => {
      const x = 0.7 + i * 3.0;
      s2.addShape('roundRect', { x, y: 1.75, w: 2.65, h: 2.5, fill: { color: 'EFF6FF' }, line: { color: '93C5FD', width: 1.5 } });
      s2.addText(sk, { x: x + 0.15, y: 2.55, w: 2.35, h: 0.8, align: 'center', fontSize: 19, bold: true, color: '1D4ED8', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s2, `${f} · ទំព័រ 2/5`);

    const s3 = pptx.addSlide();
    s3.addText('២. សមិទ្ធផល និងគម្រោងការងារលេចធ្លោ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 27, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    [
      { t: 'គម្រោងទី ១', d: 'ប្រព័ន្ធគ្រប់គ្រងបញ្ជីប្រាក់បៀវត្សរ៍ Excel' },
      { t: 'គម្រោងទី ២', d: 'កញ្ចប់លិខិតរដ្ឋបាល និងកិច្ចសន្យា Word' },
      { t: 'គម្រោងទី ៣', d: 'របាយការណ៍យុទ្ធសាស្ត្រប្រចាំឆ្នាំ 16:9' },
    ].forEach((p, i) => {
      const x = 0.7 + i * 3.0;
      s3.addShape('roundRect', { x, y: 1.65, w: 2.65, h: 2.7, fill: { color: '0F172A' } });
      s3.addText(p.t, { x: x + 0.2, y: 2.1, w: 2.25, h: 0.6, align: 'center', fontSize: 20, bold: true, color: '60A5FA', fontFace: KHMER_BODY_FONT });
      s3.addText(p.d, { x: x + 0.2, y: 2.85, w: 2.25, h: 0.9, align: 'center', fontSize: 15, color: 'F8FAFC', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s3, `${f} · ទំព័រ 3/5`);

    const s4 = pptx.addSlide();
    s4.addText('៣. វិញ្ញាបនបត្រ និងបទពិសោធន៍ការងារ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s4.addText('• វិញ្ញាបនបត្រជំនាញវិជ្ជាជីវៈរដ្ឋបាល និង Microsoft Office\n• បទពិសោធន៍គ្រប់គ្រងឯកសារ និងរបាយការណ៍ប្រចាំត្រីមាស\n• ជំនាញវាយអក្សរខ្មែរយូនីកូដ និងអង់គ្លេសស្ទាត់ជំនាញ', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.6, fontSize: 20, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s4, `${f} · ទំព័រ 4/5`);

    const s5 = pptx.addSlide();
    s5.background = { color: '1D4ED8' };
    s5.addText('ព័ត៌មានទំនាក់ទំនងផ្លូវការ', { x: 0.8, y: 1.85, w: 8.4, h: 0.9, align: 'center', fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s5.addText('(+855) XX XXX XXX · professional@domain.com.kh · រាជធានីភ្នំពេញ', { x: 0.8, y: 2.95, w: 8.4, h: 0.6, align: 'center', fontSize: 19, color: 'DBEAFE', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s5, `${f} · ទំព័រ 5/5`, true);
    return pptx;
  }

  if (templateId === 'ppt-event-program') {
    const f = 'កម្មវិធីសន្និសីទ និងសិក្ខាសាលាផ្លូវការ';
    const s1 = pptx.addSlide();
    s1.background = { color: 'BE123C' };
    s1.addText('កម្មវិធីសិក្ខាសាលា និងសន្និសីទប្រចាំឆ្នាំ ២០២៦', { x: 0.8, y: 1.65, w: 8.4, h: 1.0, fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('កាលបរិច្ឆេទ៖ [ថ្ងៃទី ...] · សាលប្រជុំ [ឈ្មោះស្ថាប័ន / មជ្ឈមណ្ឌល]', { x: 0.8, y: 2.9, w: 8.4, h: 0.6, fontSize: 20, color: 'FFE4E6', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s1, `${f} · ទំព័រ 1/5`, true);

    const s2 = pptx.addSlide();
    s2.addText('១. គណៈអធិបតី និងវាគ្មិនកិត្តិយស', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '9F1239', fontFace: KHMER_BODY_FONT });
    ['លោក/លោកស្រី [ឈ្មោះ ១]\nនាយកប្រតិបត្តិ', 'លោក/លោកស្រី [ឈ្មោះ ២]\nប្រធានជំនាញ', 'លោក/លោកស្រី [ឈ្មោះ ៣]\nទីប្រឹក្សាជាន់ខ្ពស់'].forEach((sp, i) => {
      const x = 0.7 + i * 3.0;
      s2.addShape('roundRect', { x, y: 1.75, w: 2.65, h: 2.55, fill: { color: 'FFF1F2' }, line: { color: 'FDA4AF', width: 1.5 } });
      s2.addText(sp, { x: x + 0.15, y: 2.45, w: 2.35, h: 1.1, align: 'center', fontSize: 17, bold: true, color: '881337', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s2, `${f} · ទំព័រ 2/5`);

    const s3 = pptx.addSlide();
    s3.addText('២. កាលវិភាគកម្មវិធីលម្អិត (Timetable)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 28, bold: true, color: '9F1239', fontFace: KHMER_BODY_FONT });
    s3.addTable(
      [
        [
          { text: 'ម៉ោង', options: { bold: true, fill: { color: 'BE123C' }, color: 'FFFFFF' } },
          { text: 'សកម្មភាព', options: { bold: true, fill: { color: 'BE123C' }, color: 'FFFFFF' } },
          { text: 'អ្នកទទួលបន្ទុក', options: { bold: true, fill: { color: 'BE123C' }, color: 'FFFFFF' } },
        ],
        [{ text: '08:00 – 08:30' }, { text: 'ចុះឈ្មោះគណៈប្រតិភូ និងភ្ញៀវកិត្តិយស' }, { text: 'ក្រុមពិធីការ' }],
        [{ text: '08:30 – 09:30' }, { text: 'សុន្ទរកថាបើក និងបទបង្ហាញគន្លឹះ' }, { text: 'គណៈអធិបតី' }],
        [{ text: '09:30 – 10:00' }, { text: 'សម្រាកពិសាអាហារសម្រន់' }, { text: 'ភ្ញៀវទាំងអស់' }],
        [{ text: '10:00 – 11:30' }, { text: 'កិច្ចពិភាក្សា និងសំណួរ-ចម្លើយ' }, { text: 'អ្នកសម្របសម្រួល' }],
      ],
      { x: 0.7, y: 1.45, w: 8.6, rowH: 0.65, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'FECDD3' } }
    );
    addOfficialPptSlideFooter(s3, `${f} · ទំព័រ 3/5`);

    const s4 = pptx.addSlide();
    s4.addText('៣. ព័ត៌មានទីកន្លែង ចុះឈ្មោះ និងទំនាក់ទំនងពិធីការ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 25, bold: true, color: '9F1239', fontFace: KHMER_BODY_FONT });
    s4.addText('• ទីកន្លែង៖ សាលសន្និសីទជាន់ទី ២ [ឈ្មោះអគារ និងអាសយដ្ឋាន]\n• តុចុះឈ្មោះ និងឯកសារ៖ ច្រកចូលខាងមុខ ចាប់ពីម៉ោង ០៧:៣០ ព្រឹក\n• សម្លៀកបំពាក់ផ្លូវការ (Business Formal) · លេខទំនាក់ទំនងពិធីការ៖ (+855) XX XXX XXX', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.7, fontSize: 19, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s4, `${f} · ទំព័រ 4/5`);

    const s5 = pptx.addSlide();
    s5.background = { color: 'BE123C' };
    s5.addText('សូមគោរពថ្លែងអំណរគុណសម្រាប់ការចូលរួម!', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 32, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s5, `${f} · ទំព័រ 5/5`, true);
    return pptx;
  }

  // ppt-lesson-slides
  const lf = 'មេរៀនបណ្តុះបណ្តាលបុគ្គលិកផ្លូវការ';
  const s1 = pptx.addSlide();
  s1.background = { color: '0369A1' };
  s1.addText('មេរៀនបណ្តុះបណ្តាល៖ [ប្រធានបទជំនាញវិជ្ជាជីវៈ]', { x: 0.8, y: 1.65, w: 8.4, h: 1.0, fontSize: 33, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  s1.addText('វាគ្មិនបណ្តុះបណ្តាល៖ [ឈ្មោះ] · នាយកដ្ឋាន៖ [ផ្នែកជំនាញ]', { x: 0.8, y: 2.9, w: 8.4, h: 0.6, fontSize: 20, color: 'E0F2FE', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s1, `${lf} · ទំព័រ 1/5`, true);

  const s2 = pptx.addSlide();
  s2.addText('១. គោលបំណង និងគោលគំនិតស្នូល', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '0369A1', fontFace: KHMER_BODY_FONT });
  ['ស្តង់ដារឯកសារ', 'ការវិភាគទិន្នន័យ', 'ប្រសិទ្ធភាពការងារ'].forEach((c, i) => {
    const x = 0.7 + i * 3.0;
    s2.addShape('roundRect', { x, y: 1.75, w: 2.65, h: 2.5, fill: { color: 'F0F9FF' }, line: { color: '7DD3FC', width: 1.5 } });
    s2.addText(c, { x: x + 0.2, y: 2.55, w: 2.25, h: 0.75, align: 'center', fontSize: 20, bold: true, color: '0C4A6E', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s2, `${lf} · ទំព័រ 2/5`);

  const s3 = pptx.addSlide();
  s3.addText('២. ការប្រើប្រាស់កម្មវិធីការិយាល័យតាមមុខងារ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '0369A1', fontFace: KHMER_BODY_FONT });
  s3.addTable(
    [
      [
        { text: 'លក្ខណៈ', options: { bold: true, fill: { color: '0284C7' }, color: 'FFFFFF' } },
        { text: 'Microsoft Word', options: { bold: true, fill: { color: '0284C7' }, color: 'FFFFFF' } },
        { text: 'Microsoft Excel', options: { bold: true, fill: { color: '0284C7' }, color: 'FFFFFF' } },
      ],
      [{ text: 'គោលបំណង' }, { text: 'លិខិតរដ្ឋបាល & កិច្ចសន្យា' }, { text: 'តារាងហិរញ្ញវត្ថុ & KPI' }],
      [{ text: 'ប្រភេទឯកសារ' }, { text: '.docx / PDF' }, { text: '.xlsx' }],
      [{ text: 'លទ្ធផលការងារ' }, { text: 'សេចក្តីសម្រេច កំណត់ហេតុ' }, { text: 'ប្រាក់បៀវត្សរ៍ សារពើភណ្ឌ' }],
    ],
    { x: 0.7, y: 1.6, w: 8.6, rowH: 0.7, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'BAE6FD' } }
  );
  addOfficialPptSlideFooter(s3, `${lf} · ទំព័រ 3/5`);

  const s4 = pptx.addSlide();
  s4.addText('៣. ការវាយតម្លៃសមត្ថភាពអនុវត្ត (Competency Check)', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 25, bold: true, color: '0369A1', fontFace: KHMER_BODY_FONT });
  s4.addText('1. រៀបចំទម្រង់លិខិតរដ្ឋបាល A4 មានបាវចនាជាតិ និងហត្ថលេខាត្រឹមត្រូវ\n2. ប្រើប្រាស់រូបមន្ត SUMIF / VLOOKUP ដើម្បីផ្ទៀងផ្ទាត់តួលេខថវិកា\n3. បង្ហាញសង្ខេបលទ្ធផលតាមក្រាហ្វ និងតារាង ១៦:៩ ជូនថ្នាក់ដឹកនាំ', {
    x: 0.8, y: 1.65, w: 8.2, h: 2.8, fontSize: 19, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
  });
  addOfficialPptSlideFooter(s4, `${lf} · ទំព័រ 4/5`);

  const s5 = pptx.addSlide();
  s5.background = { color: '0369A1' };
  s5.addText('សង្ខេបគោលការណ៍អនុវត្តសំខាន់ៗ', { x: 0.8, y: 1.45, w: 8.4, h: 0.8, align: 'center', fontSize: 30, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  s5.addText('ស្តង់ដារតែមួយ   ·   ភាពត្រឹមត្រូវ ១០០%   ·   រហ័សទាន់ពេលវេលា', { x: 0.8, y: 2.65, w: 8.4, h: 0.8, align: 'center', fontSize: 22, color: 'BAE6FD', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s5, `${lf} · ទំព័រ 5/5`, true);
  return pptx;
}

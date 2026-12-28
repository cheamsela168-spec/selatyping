import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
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
  CustomOfficeDocInput,
  CustomDocLayoutStyle,
  buildCustomExcelWorkbook,
  buildCustomPowerPointDeck,
  buildCustomWordDoc,
  buildExtraExcelWorkbook,
  buildExtraPowerPointDeck,
  buildExtraWordDoc,
} from './officeExtraGenerators';
import {
  buildMoreExcelWorkbook,
  buildMorePowerPointDeck,
  buildMoreWordDoc,
} from './officeMoreGenerators';
import {
  buildAdvancedExcelWorkbook,
  buildAdvancedPowerPointDeck,
  buildAdvancedWordDoc,
} from './officeAdvancedGenerators';
import {
  buildOfficialExcelWorkbook,
  buildOfficialPowerPointDeck,
  buildOfficialWordDoc,
} from './officeOfficialGenerators';
import { OFFICE_TEMPLATES } from '../data/officeTemplates';
import {
  addOfficialPptSlideFooter,
  applyOfficialExcelPolish,
  applyOfficialPptPolish,
  getOfficialWordDocMeta,
  makeOfficialPageFooter,
  makeOfficialRoyalMotto,
} from './officeOfficialPolish';

export type { CustomOfficeDocInput, CustomDocLayoutStyle };

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_TITLE_FONT = 'Khmer OS Muol Light';

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ── Word Builders (.docx) ────────────────────────────────────────────────────

function buildOfficialLetterDoc(): Document {
  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  return new Document({
    ...getOfficialWordDocMeta('ពាក្យស្នើសុំច្បាប់ឈប់សម្រាកផ្លូវការ', 'Official Leave Request Letter'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: { top: 1020, right: 1040, bottom: 1000, left: 1080 },
          },
        },
        footers: { default: makeOfficialPageFooter('ពាក្យស្នើសុំច្បាប់ឈប់សម្រាកផ្លូវការ') },
        children: [
          ...makeOfficialRoyalMotto(180),
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: '[ឈ្មោះក្រសួង / ក្រុមហ៊ុន / អង្គភាព]',
                font: KHMER_TITLE_FONT,
                size: 22,
                color: '1E3A8A',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: 'លេខសំណើ៖ ............ / ២៦ លចឈ',
                font: KHMER_BODY_FONT,
                size: 19,
                color: '475569',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: 'ពាក្យស្នើសុំច្បាប់ឈប់សម្រាក',
                font: KHMER_TITLE_FONT,
                size: 28,
                bold: true,
                color: '1D4ED8',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              ['ឈ្មោះសាមីខ្លួន & អត្តលេខ', '[ឈ្មោះពេញ] · អត្តលេខ៖ [EMP-____]'],
              ['តួនាទី & នាយកដ្ឋាន', '[តួនាទីការងារ] · ផ្នែក [ឈ្មោះផ្នែក] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
              ['ប្រភេទច្បាប់ឈប់សម្រាក', '☐ ច្បាប់ប្រចាំឆ្នាំ (Annual)   ☐ ច្បាប់ឈឺ (Sick)   ☐ ធុរៈផ្ទាល់ខ្លួន / ពិសេស'],
              ['រយៈពេល និងកាលបរិច្ឆេទ', 'ចំនួន [០២] ថ្ងៃ · ពីថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦ ដល់ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦'],
              ['អ្នកទទួលបន្ទុកការងារជំនួស', 'ឈ្មោះ៖ [ឈ្មោះសហការីជំនួស] · តួនាទី៖ [............] · ទូរស័ព្ទ៖ [0XX XXX XXX]'],
            ].map(
              ([k, v]) =>
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 34, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 60, after: 60 },
                          children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 66, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          spacing: { before: 60, after: 60 },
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
            children: [
              new TextRun({ text: 'គោរពជូន៖ ', font: KHMER_BODY_FONT, size: 21, bold: true }),
              new TextRun({
                text: 'លោក/លោកស្រីនាយក ឬប្រធានផ្នែកធនធានមនុស្ស [ឈ្មោះអង្គភាព]',
                font: KHMER_BODY_FONT,
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({ text: 'កម្មវត្ថុ៖ ', font: KHMER_BODY_FONT, size: 21, bold: true }),
              new TextRun({
                text: 'សំណើសុំច្បាប់ឈប់សម្រាកចំនួន [០២] ថ្ងៃ ដោយមូលហេតុ [បញ្ជាក់មូលហេតុផ្លូវការ]។',
                font: KHMER_BODY_FONT,
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { line: 330, after: 140 },
            indent: { firstLine: 640 },
            children: [
              new TextRun({
                text: 'សេចក្តីដូចមានចែងក្នុងកម្មវត្ថុ និងតារាងព័ត៌មានខាងលើ ខ្ញុំបាទ/នាងខ្ញុំសូមគោរពជម្រាបជូន លោក/លោកស្រីប្រធាន មេត្តាជ្រាបថា ខ្ញុំបាទ/នាងខ្ញុំមានភាពចាំបាច់ផ្ទាល់ខ្លួន និងបានប្រគល់កិច្ចការបន្ទាន់ជូនអ្នកទទួលបន្ទុកជំនួសរួចរាល់ហើយ។ ខ្ញុំបាទ/នាងខ្ញុំនឹងត្រឡប់មកបំពេញការងារវិញនៅថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦ វេលាម៉ោង 08:00 ព្រឹក។',
                font: KHMER_BODY_FONT,
                size: 21,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { line: 330, after: 260 },
            indent: { firstLine: 640 },
            children: [
              new TextRun({
                text: 'អាស្រ័យហេតុនេះ សូម លោក/លោកស្រីប្រធាន មេត្តាពិនិត្យ និងអនុម័តដោយសេចក្តីអនុគ្រោះ។ សូម លោក/លោកស្រី មេត្តាទទួលនូវការគោរពដ៏ខ្ពង់ខ្ពស់អំពីខ្ញុំបាទ/នាងខ្ញុំ។',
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
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 60 },
                        children: [
                          new TextRun({ text: 'បានឃើញ និងអនុញ្ញាត', font: KHMER_BODY_FONT, size: 21, bold: true }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 460 },
                        children: [
                          new TextRun({ text: 'ប្រធានផ្នែក / ប្រធានធនធានមនុស្ស', font: KHMER_BODY_FONT, size: 19, color: '475569' }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: '[ហត្ថលេខា ត្រា និងកាលបរិច្ឆេទ]', font: KHMER_BODY_FONT, size: 18, color: '64748B' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 60 },
                        children: [
                          new TextRun({
                            text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦',
                            font: KHMER_BODY_FONT,
                            size: 19,
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 460 },
                        children: [
                          new TextRun({ text: 'ហត្ថលេខាសាមីខ្លួន', font: KHMER_BODY_FONT, size: 21, bold: true }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: '[ឈ្មោះពេញ]', font: KHMER_BODY_FONT, size: 20 }),
                        ],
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

function buildCvTemplateDoc(): Document {
  const sectionHeading = (text: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 170, after: 70 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: '1D4ED8', space: 4 },
      },
      children: [
        new TextRun({
          text,
          font: KHMER_BODY_FONT,
          size: 21,
          bold: true,
          color: '1D4ED8',
        }),
      ],
    });

  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  const photoBoxBorder = {
    top: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
    bottom: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
    left: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
    right: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
  };

  const personalRows: [string, string][] = [
    ['គោត្តនាម និងនាម', '[ឈ្មោះពេញជាអក្សរខ្មែរ]  /  [FULL NAME IN LATIN]'],
    ['ភេទ & ថ្ងៃខែឆ្នាំកំណើត', '[ប្រុស / ស្រី] · ថ្ងៃទី [..] ខែ [..] ឆ្នាំ [....] · ទីកន្លែងកំណើត៖ [ឃុំ/សង្កាត់ .. ស្រុក/ខណ្ឌ .. ខេត្ត/រាជធានី]'],
    ['សញ្ជាតិ & ស្ថានភាពគ្រួសារ', 'ខ្មែរ · ស្ថានភាព៖ [នៅលីវ / រៀបការ] · សុខភាព៖ [ល្អបរិបូរណ៍]'],
    ['អត្តសញ្ញាណប័ណ្ណ / លិខិតឆ្លងដែន', 'លេខ៖ [...............] · ចេញថ្ងៃទី [../../....] · សុពលភាពដល់ [../../....]'],
    ['អាសយដ្ឋានបច្ចុប្បន្ន', 'ផ្ទះលេខ [..] ផ្លូវ [..] ភូមិ [..] សង្កាត់ [..] ខណ្ឌ [..] រាជធានីភ្នំពេញ'],
    ['ទំនាក់ទំនងផ្លូវការ', 'ទូរស័ព្ទ៖ [0XX XXX XXX] · Telegram៖ [@username] · អ៊ីមែល៖ [fullname@domain.com.kh]'],
    ['តំណែងស្នើសុំ & ផ្នែក', '[មន្ត្រីរដ្ឋបាលជាន់ខ្ពស់ / គណនេយ្យករ / ជំនួយការនាយក] · ផ្នែក៖ [រដ្ឋបាល / ហិរញ្ញវត្ថុ]'],
    ['ប្រាក់ខែរំពឹងទុក & ថ្ងៃចូលធ្វើការ', '[ចរចា / ....... USD] · អាចចូលបម្រើការងារបាន៖ [ភ្លាមៗ / ក្រោយជូនដំណឹង ១៥ ថ្ងៃ]'],
  ];

  return new Document({
    ...getOfficialWordDocMeta('ប្រវត្តិរូបសង្ខេបផ្លូវការ (Official CV / Resume)', 'Official Cambodian Curriculum Vitae'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 820, right: 900, bottom: 840, left: 900 },
          },
        },
        footers: { default: makeOfficialPageFooter('ប្រវត្តិរូបសង្ខេបផ្លូវការ (CURRICULUM VITAE)') },
        children: [
          ...makeOfficialRoyalMotto(100),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 78, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        spacing: { before: 40, after: 30 },
                        children: [
                          new TextRun({
                            text: 'ប្រវត្តិរូបសង្ខេប (CURRICULUM VITAE)',
                            font: KHMER_TITLE_FONT,
                            size: 29,
                            bold: true,
                            color: '1D4ED8',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 35 },
                        children: [
                          new TextRun({
                            text: '[ឈ្មោះពេញ / FULL NAME IN LATIN]',
                            font: KHMER_BODY_FONT,
                            size: 22,
                            bold: true,
                            color: '0F172A',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 30 },
                        children: [
                          new TextRun({
                            text: 'តំណែងគោលដៅ៖ [មន្ត្រីរដ្ឋបាល / គណនេយ្យករ / អ្នកគ្រប់គ្រងប្រតិបត្តិការ]',
                            font: KHMER_BODY_FONT,
                            size: 18,
                            bold: true,
                            color: '1E3A8A',
                          }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: 'ទូរស័ព្ទ៖ 0XX XXX XXX · អ៊ីមែល៖ [fullname@domain.com.kh] · រាជធានីភ្នំពេញ',
                            font: KHMER_BODY_FONT,
                            size: 17,
                            color: '475569',
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 22, type: WidthType.PERCENTAGE },
                    borders: photoBoxBorder,
                    shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 280, after: 40 },
                        children: [
                          new TextRun({
                            text: 'រូបថត ៤×៦',
                            font: KHMER_BODY_FONT,
                            size: 18,
                            bold: true,
                            color: '1E3A8A',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 280 },
                        children: [
                          new TextRun({
                            text: '(4×6 Photo)',
                            font: KHMER_BODY_FONT,
                            size: 16,
                            color: '64748B',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          sectionHeading('១. ព័ត៌មានផ្ទាល់ខ្លួន (Personal Details)'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: personalRows.map(
              ([k, v]) =>
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 33, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 45, after: 45 },
                          children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 67, type: WidthType.PERCENTAGE },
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
          sectionHeading('២. សេចក្តីសង្ខេបវិជ្ជាជីវៈ (Career Profile)'),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { line: 290, after: 65 },
            children: [
              new TextRun({
                text: 'បុគ្គលិកមានបទពិសោធន៍ផ្នែករដ្ឋបាល គ្រប់គ្រងឯកសារផ្លូវការ គណនេយ្យ និងសម្របសម្រួលប្រតិបត្តិការការិយាល័យអស់រយៈពេល [..] ឆ្នាំ។ មានជំនាញច្បាស់លាស់ក្នុងការតាក់តែងលិខិតរដ្ឋបាល កិច្ចសន្យា របាយការណ៍ហិរញ្ញវត្ថុ និងការប្រើប្រាស់ប្រព័ន្ធ Microsoft Office (Word, Excel, PowerPoint) កម្រិតវិជ្ជាជីវៈ ដោយប្រកាន់ខ្ជាប់នូវក្រមសីលធម៌ ភាពទទួលខុសត្រូវ និងកាលវិភាគការងារ។',
                font: KHMER_BODY_FONT,
                size: 18,
              }),
            ],
          }),
          sectionHeading('៣. បទពិសោធន៍ការងារ (Work Experience)'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  { t: 'រយៈពេល', w: 18 },
                  { t: 'តួនាទី & ស្ថាប័ន', w: 30 },
                  { t: 'ភារកិច្ច និងស្នាដៃសំខាន់ៗ', w: 52 },
                ].map(
                  (col) =>
                    new TableCell({
                      width: { size: col.w, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: '1D4ED8', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 50, after: 50 },
                          children: [new TextRun({ text: col.t, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                        }),
                      ],
                    })
                ),
              }),
              ...[
                [
                  '2024 – បច្ចុប្បន្ន',
                  'មន្ត្រីរដ្ឋបាល និងធនធានមនុស្ស\n[ឈ្មោះក្រុមហ៊ុន / អង្គការ]',
                  '• តាក់តែងលិខិតរដ្ឋបាល កិច្ចសន្យាការងារ និងកំណត់ហេតុប្រជុំថ្នាក់ដឹកនាំ។\n• គ្រប់គ្រងបញ្ជីវត្តមាន ច្បាប់ឈប់សម្រាក និងឯកសារចេញ-ចូលជាប្រព័ន្ធ។\n• រៀបចំរបាយការណ៍ប្រចាំខែ-ត្រីមាស និងសម្របសម្រួលសវនកម្មផ្ទៃក្នុង។',
                ],
                [
                  '2022 – 2024',
                  'ជំនួយការការិយាល័យ & គណនេយ្យ\n[ឈ្មោះស្ថាប័ន / ក្រុមហ៊ុនមុន]',
                  '• រៀបចំវិក្កយបត្រអាករ បញ្ជីចំណូល-ចំណាយ និងតាមដានស្តុកសម្ភារៈក្នុង Excel។\n• ទំនាក់ទំនងដៃគូផ្គត់ផ្គង់ អតិថិជន និងរៀបចំកិច្ចប្រជុំផ្លូវការ។',
                ],
                [
                  '2021 – 2022',
                  'បុគ្គលិកកម្មសិក្សាផ្នែករដ្ឋបាល\n[ឈ្មោះស្ថាប័ន / មន្ទីរ]',
                  '• ជួយរៀបចំឯកសារប័ណ្ណសារ បញ្ចូលទិន្នន័យ និងគាំទ្រការងាររៀបចំសិក្ខាសាលា។',
                ],
              ].map((row, idx) =>
                new TableRow({
                  children: row.map(
                    (v) =>
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                        children: [
                          new Paragraph({ spacing: { before: 45, after: 45, line: 260 }, children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 17 })] }),
                        ],
                      })
                  ),
                })
              ),
            ],
          }),
          sectionHeading('៤. ប្រវត្តិការសិក្សា និងវិញ្ញាបនបត្រជំនាញ (Education & Certifications)'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  { t: 'ឆ្នាំសិក្សា', w: 18 },
                  { t: 'កម្រិតសិក្សា / ជំនាញឯកទេស', w: 42 },
                  { t: 'គ្រឹះស្ថានសិក្សា & លទ្ធផល', w: 40 },
                ].map(
                  (col) =>
                    new TableCell({
                      width: { size: col.w, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'DBEAFE', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 45, after: 45 },
                          children: [new TextRun({ text: col.t, font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
                        }),
                      ],
                    })
                ),
              }),
              ...[
                ['2019 – 2023', 'បរិញ្ញាបត្រ [រដ្ឋបាលសាធារណៈ / គ្រប់គ្រង / គណនេយ្យ]', '[ឈ្មោះសាកលវិទ្យាល័យ] · GPA: [3.65 / 4.00]'],
                ['2023', 'វិញ្ញាបនបត្រជំនាញរដ្ឋបាល និងកុំព្យូទ័រការិយាល័យ (Word, Excel, PPT)', '[ឈ្មោះវិទ្យាស្ថាន / មជ្ឈមណ្ឌលបណ្តុះបណ្តាល] · និទ្ទេស [ល្អ]'],
                ['2019', 'សញ្ញាបត្រមធ្យមសិក្សាទុតិយភូមិ (បាក់ឌុប)', '[ឈ្មោះវិទ្យាល័យ] · និទ្ទេស [B / C]'],
              ].map((row, idx) =>
                new TableRow({
                  children: row.map(
                    (v) =>
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                        children: [
                          new Paragraph({ spacing: { before: 40, after: 40 }, children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 17 })] }),
                        ],
                      })
                  ),
                })
              ),
            ],
          }),
          sectionHeading('៥. កម្រិតភាសា និងជំនាញបច្ចេកទេស (Languages & Technical Skills)'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: ['ភាសា', 'ការស្តាប់ (Listening)', 'ការនិយាយ (Speaking)', 'ការអាន និងសរសេរ (Reading/Writing)'].map(
                  (h) =>
                    new TableCell({
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 40, after: 40 },
                          children: [new TextRun({ text: h, font: KHMER_BODY_FONT, bold: true, size: 17, color: '1E3A8A' })],
                        }),
                      ],
                    })
                ),
              }),
              ...[
                ['ភាសាខ្មែរ (Khmer)', 'ភាសាកំណើត (Native)', 'ភាសាកំណើត (Native)', 'ល្អប្រសើរ (តាក់តែងលិខិតផ្លូវការ)'],
                ['ភាសាអង់គ្លេស (English)', 'ល្អ (Good)', 'ល្អ (Good)', 'ល្អ (សរសេររបាយការណ៍ & អ៊ីមែល)'],
              ].map((row) =>
                new TableRow({
                  children: row.map(
                    (v, cIdx) =>
                      new TableCell({
                        children: [
                          new Paragraph({
                            alignment: cIdx === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
                            spacing: { before: 40, after: 40 },
                            children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 17, bold: cIdx === 0 })],
                          }),
                        ],
                      })
                  ),
                })
              ),
            ],
          }),
          new Paragraph({ spacing: { before: 80 }, children: [] }),
          ...[
            'ជំនាញកុំព្យូទ័រ៖ Microsoft Word (លិខិតរដ្ឋបាល Mail Merge), Excel (SUMIF, VLOOKUP, PivotTable, បញ្ជីបើកប្រាក់ខែ), PowerPoint 16:9, Google Workspace។',
            'ជំនាញវិជ្ជាជីវៈ៖ ការគ្រប់គ្រងឯកសារប័ណ្ណសារ, រៀបចំកាលវិភាគប្រជុំ, ការទំនាក់ទំនងការងារជាក្រុម និងការដោះស្រាយបញ្ហា។',
          ].map(
            (s) =>
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [new TextRun({ text: s, font: KHMER_BODY_FONT, size: 18 })],
              })
          ),
          sectionHeading('៦. អ្នកធានាអះអាង (Professional References)'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  [
                    'អ្នកធានាទី ១ (Reference 1)',
                    'ឈ្មោះ៖ [លោក / លោកស្រី ......................]\nតួនាទី៖ [ប្រធានផ្នែករដ្ឋបាល] · ស្ថាប័ន៖ [............]\nទូរស័ព្ទ៖ [0XX XXX XXX] · អ៊ីមែល៖ [ref1@org.com.kh]',
                  ],
                  [
                    'អ្នកធានាទី ២ (Reference 2)',
                    'ឈ្មោះ៖ [លោក / លោកស្រី ......................]\nតួនាទី៖ [ប្រធានគម្រោង / សាស្ត្រាចារ្យ] · ស្ថាប័ន៖ [............]\nទូរស័ព្ទ៖ [0XX XXX XXX] · អ៊ីមែល៖ [ref2@org.com.kh]',
                  ],
                ].map(
                  ([lbl, info]) =>
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'F8FAFC', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 45, after: 25 },
                          children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 18, color: '1E3A8A' })],
                        }),
                        new Paragraph({
                          spacing: { after: 45, line: 260 },
                          children: [new TextRun({ text: info, font: KHMER_BODY_FONT, size: 17 })],
                        }),
                      ],
                    })
                ),
              }),
            ],
          }),
          sectionHeading('៧. សេចក្តីធានាអះអាង និងហត្ថលេខា (Declaration & Signature)'),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { line: 290, after: 140 },
            indent: { firstLine: 440 },
            children: [
              new TextRun({
                text: 'ខ្ញុំបាទ/នាងខ្ញុំសូមធានាអះអាងដោយស្មោះត្រង់ថា រាល់ព័ត៌មានដែលបានបំពេញក្នុងប្រវត្តិរូបសង្ខេបខាងលើនេះ គឺជាការពិតប្រាកដទាំងស្រុង។ ប្រសិនបើមានការក្លែងបន្លំ ឬព័ត៌មានមិនពិតណាមួយ ខ្ញុំបាទ/នាងខ្ញុំសូមទទួលខុសត្រូវចំពោះមុខស្ថាប័ន និងច្បាប់ជាធរមាន។',
                font: KHMER_BODY_FONT,
                size: 18,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 380 },
            children: [
              new TextRun({
                text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦\nហត្ថលេខា និងឈ្មោះសាមីខ្លួន',
                font: KHMER_BODY_FONT,
                size: 18,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: '[ឈ្មោះពេញរបស់បេក្ខជន]',
                font: KHMER_BODY_FONT,
                size: 18,
                color: '475569',
              }),
            ],
          }),
        ],
      },
    ],
  });
}

function buildScheduleTableDoc(): Document {
  const days = ['ម៉ោង', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
  const rows = [
    ['08:00 – 09:30', 'កិច្ចប្រជុំព្រឹក', 'លិខិតចូល-ចេញ', 'គណនេយ្យ & ថវិកា', 'ត្រួតពិនិត្យស្តុក', 'បណ្តុះបណ្តាលបុគ្គលិក', 'សរុបរបាយការណ៍'],
    ['09:45 – 11:30', 'ប្រតិបត្តិការរដ្ឋបាល', 'ឯកសារកិច្ចសន្យា', 'ទំនាក់ទំនងអតិថិជន', 'វិភាគទិន្នន័យ KPI', 'រៀបចំបទបង្ហាញ', 'ផ្ទៀងផ្ទាត់ឯកសារ'],
    ['13:30 – 15:30', 'អនុវត្តគម្រោងផ្នែក', 'បណ្តុះបណ្តាល Word', 'បណ្តុះបណ្តាល Excel', 'សវនកម្មផ្ទៃក្នុង', 'បូកសរុបសប្តាហ៍', 'រក្សាទុកឯកសារ'],
    ['15:45 – 17:00', 'ឆ្លើយតបអ៊ីមែលផ្លូវការ', 'តាមដានកិច្ចការ', 'អនុម័តការទូទាត់', 'ពិនិត្យគម្រោង', 'ផែនការសប្តាហ៍ក្រោយ', 'បិទបញ្ចប់ការិយាល័យ'],
  ];
  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  return new Document({
    ...getOfficialWordDocMeta('កាលវិភាគការងារ និងបណ្តុះបណ្តាលប្រចាំសប្តាហ៍', 'Official Weekly Operations & Training Schedule'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 880, right: 800, bottom: 880, left: 800 },
          },
        },
        footers: { default: makeOfficialPageFooter('កាលវិភាគការងារប្រចាំសប្តាហ៍ផ្លូវការ') },
        children: [
          ...makeOfficialRoyalMotto(140),
          new Paragraph({
            spacing: { after: 30 },
            children: [new TextRun({ text: '[ឈ្មោះស្ថាប័ន / ក្រុមហ៊ុន / មជ្ឈមណ្ឌល]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ កវភ   ·   សុពលភាព៖ ត្រីមាសទី [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18, color: '475569' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: 'កាលវិភាគការងារ និងបណ្តុះបណ្តាលប្រចាំសប្តាហ៍',
                font: KHMER_TITLE_FONT,
                size: 28,
                bold: true,
                color: '1D4ED8',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: days.map(
                  (day) =>
                    new TableCell({
                      shading: { type: ShadingType.CLEAR, fill: '1D4ED8', color: 'auto' },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 70, after: 70 },
                          children: [
                            new TextRun({
                              text: day,
                              font: KHMER_BODY_FONT,
                              bold: true,
                              size: 19,
                              color: 'FFFFFF',
                            }),
                          ],
                        }),
                      ],
                    })
                ),
              }),
              ...rows.map(
                (r, rIdx) =>
                  new TableRow({
                    children: r.map(
                      (cellText, cIdx) =>
                        new TableCell({
                          shading: {
                            type: ShadingType.CLEAR,
                            fill: cIdx === 0 ? 'EFF6FF' : rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF',
                            color: 'auto',
                          },
                          children: [
                            new Paragraph({
                              alignment: AlignmentType.CENTER,
                              spacing: { before: 80, after: 80 },
                              children: [
                                new TextRun({
                                  text: cellText,
                                  font: KHMER_BODY_FONT,
                                  size: 17,
                                  bold: cIdx === 0,
                                }),
                              ],
                            }),
                          ],
                        })
                    ),
                  })
              ),
            ],
          }),
          new Paragraph({
            spacing: { before: 180, after: 220 },
            children: [
              new TextRun({
                text: 'កំណត់សម្គាល់៖ គ្រប់ផ្នែកត្រូវអនុវត្តតាមកាលវិភាគផ្លូវការនេះឱ្យបានទៀងទាត់។ ការផ្លាស់ប្តូរម៉ោងការងារត្រូវមានការអនុម័តជាមុនពីប្រធានផ្នែក។',
                font: KHMER_BODY_FONT,
                size: 18,
                color: '334155',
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
                        spacing: { after: 440 },
                        children: [new TextRun({ text: 'រៀបចំដោយ៖ ប្រធានផ្នែករដ្ឋបាល', font: KHMER_BODY_FONT, bold: true, size: 19 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '[ហត្ថលេខា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 18, color: '64748B' })],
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
                        children: [new TextRun({ text: 'រាជធានីភ្នំពេញ, ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 18 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 400 },
                        children: [new TextRun({ text: 'បានឃើញ និងអនុម័ត · នាយកស្ថាប័ន', font: KHMER_TITLE_FONT, bold: true, size: 20 })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '[ហត្ថលេខា ត្រា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 18, color: '64748B' })],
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

// ── Excel Builders (.xlsx with real formulas) ────────────────────────────────

export function buildExcelWorkbook(templateId: string): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  if (templateId === 'excel-gradebook') {
    const data: (string | number | XLSX.CellObject)[][] = [
      ['តារាងវាយតម្លៃពិន្ទុ និងចំណាត់ថ្នាក់ផ្លូវការ (ថ្នាក់ / វគ្គបណ្តុះបណ្តាល៖ [..........] · ឆ្នាំសិក្សា ២០២៦)'],
      ['ល.រ', 'ឈ្មោះសិក្ខាកាម / បុគ្គលិក', 'គណិតវិទ្យា', 'ភាសាខ្មែរ', 'អង់គ្លេស', 'កុំព្យូទ័រ', 'ពិន្ទុសរុប', 'មធ្យមភាគ', 'លទ្ធផល', 'ចំណាត់ថ្នាក់', 'និទ្ទេស'],
      [1, 'សុខ វិបុល', 82, 76, 70, 90],
      [2, 'ចាន់ ដារ៉ា', 64, 72, 68, 75],
      [3, 'កែវ ស្រីពៅ', 91, 88, 85, 94],
      [4, 'លី ម៉េងហួរ', 45, 52, 40, 48],
      [5, 'ហេង ពិសិដ្ឋ', 73, 69, 77, 84],
      [6, 'វ៉ាន់ សុភា', 55, 61, 58, 66],
      [7, 'រតនា កញ្ញា', 88, 84, 79, 92],
      [8, 'ម៉ៅ សំណាង', 38, 44, 42, 49],
      [9, 'ពេជ្រ នីតា', 77, 81, 74, 86],
      [10, 'គង់ ប៊ុនថន', 60, 65, 59, 72],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    for (let r = 3; r <= 12; r++) {
      ws[`G${r}`] = { t: 'n', f: `SUM(C${r}:F${r})` };
      ws[`H${r}`] = { t: 'n', f: `ROUND(AVERAGE(C${r}:F${r}),1)` };
      ws[`I${r}`] = { t: 's', f: `IF(H${r}>=50,"ជាប់","ធ្លាក់")` };
      ws[`J${r}`] = { t: 'n', f: `RANK(H${r},$H$3:$H$12)` };
      ws[`K${r}`] = {
        t: 's',
        f: `IF(H${r}>=90,"A",IF(H${r}>=80,"B",IF(H${r}>=70,"C",IF(H${r}>=60,"D",IF(H${r}>=50,"E","F")))))`,
      };
    }
    ws['B14'] = { t: 's', v: 'សរុបបេក្ខជន (COUNTA)' };
    ws['C14'] = { t: 'n', f: 'COUNTA(B3:B12)' };
    ws['B15'] = { t: 's', v: 'មធ្យមភាគខ្ពស់បំផុត (MAX)' };
    ws['C15'] = { t: 'n', f: 'MAX(H3:H12)' };
    ws['B16'] = { t: 's', v: 'មធ្យមភាគទាបបំផុត (MIN)' };
    ws['C16'] = { t: 'n', f: 'MIN(H3:H12)' };
    ws['B17'] = { t: 's', v: 'ចំនួនអ្នកជាប់ (COUNTIF)' };
    ws['C17'] = { t: 'n', f: 'COUNTIF(I3:I12,"ជាប់")' };
    ws['B18'] = { t: 's', v: 'ចំនួនអ្នកធ្លាក់ (COUNTIF)' };
    ws['C18'] = { t: 'n', f: 'COUNTIF(I3:I12,"ធ្លាក់")' };

    ws['D14'] = { t: 's', v: 'អត្រាជាប់សរុប (%)' };
    ws['E14'] = { t: 'n', f: 'C17/C14', z: '0.0%' };
    ws['D15'] = { t: 's', v: 'មធ្យមភាគរួមនៃថ្នាក់' };
    ws['E15'] = { t: 'n', f: 'ROUND(AVERAGE(H3:H12),1)' };
    ws['D16'] = { t: 's', v: 'ចំនួននិទ្ទេស A' };
    ws['E16'] = { t: 'n', f: 'COUNTIF(K3:K12,"A")' };
    ws['D17'] = { t: 's', v: 'ចំនួននិទ្ទេស B' };
    ws['E17'] = { t: 'n', f: 'COUNTIF(K3:K12,"B")' };
    ws['D18'] = { t: 's', v: 'ចំនួននិទ្ទេស C' };
    ws['E18'] = { t: 'n', f: 'COUNTIF(K3:K12,"C")' };

    ws['G14'] = { t: 's', v: 'មធ្យមភាគគណិតវិទ្យា' };
    ws['H14'] = { t: 'n', f: 'ROUND(AVERAGE(C3:C12),1)' };
    ws['G15'] = { t: 's', v: 'មធ្យមភាគភាសាខ្មែរ' };
    ws['H15'] = { t: 'n', f: 'ROUND(AVERAGE(D3:D12),1)' };
    ws['G16'] = { t: 's', v: 'មធ្យមភាគអង់គ្លេស' };
    ws['H16'] = { t: 'n', f: 'ROUND(AVERAGE(E3:E12),1)' };
    ws['G17'] = { t: 's', v: 'មធ្យមភាគកុំព្យូទ័រ' };
    ws['H17'] = { t: 'n', f: 'ROUND(AVERAGE(F3:F12),1)' };
    ws['G18'] = { t: 's', v: 'ចំណាត់ថ្នាក់លេខ ១' };
    ws['H18'] = { t: 's', f: 'INDEX(B3:B12,MATCH(MAX(H3:H12),H3:H12,0))' };

    ws['B20'] = { t: 's', v: 'អ្នករៀបចំ / គ្រូបន្ទុកថ្នាក់' };
    ws['H20'] = { t: 's', v: 'បានពិនិត្យ និងឯកភាព / នាយក' };
    ws['B21'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    ws['H21'] = { t: 's', v: 'ហត្ថលេខា និងត្រាស្ថាប័ន' };

    ws['!ref'] = 'A1:K21';
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }];
    ws['!cols'] = [
      { wch: 7 }, { wch: 24 }, { wch: 13 }, { wch: 13 }, { wch: 12 }, { wch: 12 }, { wch: 13 }, { wch: 14 }, { wch: 12 }, { wch: 13 }, { wch: 11 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, 'ពិន្ទុសិស្ស');

    const transcriptRows: (string | number)[][] = [
      ['ព្រះរាជាណាចក្រកម្ពុជា · ជាតិ សាសនា ព្រះមហាក្សត្រ'],
      ['ព្រឹត្តិបត្រពិន្ទុ និងប័ណ្ណលទ្ធផលផ្លូវការ (OFFICIAL RESULT TRANSCRIPT — VLOOKUP)'],
      ['បញ្ចូលលេខរៀងបេក្ខជន (១–១០)៖', 3, 'ឈ្មោះស្ថាប័ន / សាលា៖', '[ឈ្មោះគ្រឹះស្ថាន / ស្ថាប័ន]'],
      ['គោត្តនាម និងនាម៖', '', 'ចំណាត់ថ្នាក់ក្នុងថ្នាក់៖', 0],
      ['លទ្ធផលសម្រេច (Pass/Fail)៖', '', 'និទ្ទេសរួម (Grade)៖', ''],
      [],
      ['ល.រ', 'មុខវិជ្ជា / វិញ្ញាសាវាយតម្លៃ', 'ពិន្ទុទទួលបាន', 'ពិន្ទុអតិបរមា'],
      [1, 'គណិតវិទ្យា (Mathematics)', 0, 100],
      [2, 'ភាសាខ្មែរ (Khmer Literature)', 0, 100],
      [3, 'ភាសាអង់គ្លេស (English)', 0, 100],
      [4, 'កុំព្យូទ័រ (ICT / Office)', 0, 100],
      ['', 'ពិន្ទុសរុប (Total Score)', 0, 400],
      ['', 'មធ្យមភាគសរុប (Average Score)', 0, 100],
      [],
      ['រៀបចំដោយ៖ ការិយាល័យសិក្សា', '', 'បានឃើញ និងអនុម័ត៖ នាយកស្ថាប័ន', '[ហត្ថលេខា និងត្រា]'],
    ];
    const wsCard = XLSX.utils.aoa_to_sheet(transcriptRows);
    wsCard['B4'] = { t: 's', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,2,FALSE)" };
    wsCard['D4'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,10,FALSE)" };
    wsCard['B5'] = { t: 's', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,9,FALSE)" };
    wsCard['D5'] = { t: 's', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,11,FALSE)" };
    wsCard['C8'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,3,FALSE)" };
    wsCard['C9'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,4,FALSE)" };
    wsCard['C10'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,5,FALSE)" };
    wsCard['C11'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,6,FALSE)" };
    wsCard['C12'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,7,FALSE)" };
    wsCard['C13'] = { t: 'n', f: "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,8,FALSE)" };
    wsCard['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
    ];
    wsCard['!cols'] = [{ wch: 30 }, { wch: 32 }, { wch: 24 }, { wch: 24 }];
    XLSX.utils.book_append_sheet(wb, wsCard, 'ប័ណ្ណលទ្ធផលបុគ្គល');
    return wb;
  }

  if (templateId === 'excel-budget') {
    const rows = [
      ['របាយការណ៍ថវិកា ចំណូល-ចំណាយប្រចាំខែផ្លូវការ'],
      [],
      ['សង្ខេបថវិកា', 'ទឹកប្រាក់ ($)', 'ទឹកប្រាក់ (រៀល)', 'កំណត់សម្គាល់', 'អនុបាត'],
      ['ចំណូលសរុប', 0, 0, 'ប្រើរូបមន្ត SUMIF ដោយស្វ័យប្រវត្តិ', ''],
      ['ចំណាយសរុប', 0, 0, 'ប្រើរូបមន្ត SUMIF ដោយស្វ័យប្រវត្តិ', ''],
      ['សមតុល្យនៅសល់', 0, 0, 'ចំណូល - ចំណាយ', ''],
      [],
      ['កាលបរិច្ឆេទ', 'បរិយាយប្រតិបត្តិការ', 'ប្រភេទ', 'ទឹកប្រាក់ ($)', 'លេខសក្ខីបត្រ / Voucher Ref'],
      ['2026-12-01', 'ចំណូលសេវាកម្មប្រចាំខែ', 'ចំណូល', 2450, 'RV-2026-001'],
      ['2026-12-02', 'បង់ថ្លៃជួលការិយាល័យ', 'ចំណាយ', 650, 'PV-2026-001'],
      ['2026-12-03', 'ទិញសម្ភារៈការិយាល័យ និងក្រដាស', 'ចំណាយ', 145, 'PV-2026-002'],
      ['2026-12-05', 'ចំណាយប្រេងឥន្ធនៈ និងបេសកកម្ម', 'ចំណាយ', 95, 'PV-2026-003'],
      ['2026-12-07', 'ចំណូលកិច្ចសន្យាប្រឹក្សាយោបល់', 'ចំណូល', 1200, 'RV-2026-002'],
      ['2026-12-10', 'ថ្លៃអគ្គិសនី និងទឹក', 'ចំណាយ', 120, 'PV-2026-004'],
      ['2026-12-12', 'ថ្លៃអ៊ីនធឺណិត និងទូរស័ព្ទការិយាល័យ', 'ចំណាយ', 75, 'PV-2026-005'],
      ['2026-12-15', 'បណ្តុះបណ្តាល និងប្រជុំអតិថិជន', 'ចំណាយ', 180, 'PV-2026-006'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['B4'] = { t: 'n', f: 'SUMIF(C9:C25,"ចំណូល",D9:D25)', z: '$#,##0.00' };
    ws['B5'] = { t: 'n', f: 'SUMIF(C9:C25,"ចំណាយ",D9:D25)', z: '$#,##0.00' };
    ws['B6'] = { t: 'n', f: 'B4-B5', z: '$#,##0.00' };
    ws['C4'] = { t: 'n', f: 'ROUND(B4*4100,0)', z: '#,##0" ៛"' };
    ws['C5'] = { t: 'n', f: 'ROUND(B5*4100,0)', z: '#,##0" ៛"' };
    ws['C6'] = { t: 'n', f: 'ROUND(B6*4100,0)', z: '#,##0" ៛"' };
    ws['E6'] = { t: 'n', f: 'IF(B4>0,B6/B4,0)', z: '0.0%' };
    for (let r = 9; r <= 16; r++) {
      if (ws[`D${r}`]) ws[`D${r}`].z = '$#,##0.00';
    }
    ws['A18'] = { t: 's', v: 'រៀបចំដោយ (គណនេយ្យ)' };
    ws['D18'] = { t: 's', v: 'ពិនិត្យ និងអនុម័តដោយ (នាយក)' };
    ws['A19'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    ws['D19'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };
    ws['!ref'] = 'A1:E19';
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];
    ws['!cols'] = [{ wch: 18 }, { wch: 32 }, { wch: 16 }, { wch: 18 }, { wch: 24 }];
    XLSX.utils.book_append_sheet(wb, ws, 'ថវិកាប្រចាំខែ');
    return wb;
  }

  // excel-sales (2 worksheets with real VLOOKUP + VAT 10% + KHR Total)
  const catalog = [
    ['កូដទំនិញ', 'ឈ្មោះទំនិញ / សេវាកម្ម', 'តម្លៃរាយ ($)', 'ស្តុក'],
    ['P001', 'ក្តាចុច USB ការិយាល័យ', 12.5, 25],
    ['P002', 'កណ្តុរឥតខ្សែ (Wireless Mouse)', 9.0, 40],
    ['P003', 'USB Flash 64GB', 8.5, 50],
    ['P004', 'កាសស្តាប់ត្រចៀកប្រជុំ', 18.0, 15],
    ['P005', 'ក្រដាស A4 80gsm (កេស)', 19.5, 100],
    ['P006', 'កាបូបកុំព្យូទ័រ', 24.0, 12],
  ];
  const wsCatalog = XLSX.utils.aoa_to_sheet(catalog);
  for (let r = 2; r <= 7; r++) wsCatalog[`C${r}`].z = '$#,##0.00';
  wsCatalog['!cols'] = [{ wch: 12 }, { wch: 30 }, { wch: 15 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsCatalog, 'តម្លៃទំនិញ');

  const invoice: (string | number)[][] = [
    ['វិក្កយបត្រលក់ទំនិញផ្លូវការ (Official Sales Invoice)'],
    ['កូដទំនិញ', 'ឈ្មោះទំនិញ (VLOOKUP)', 'តម្លៃរាយ (VLOOKUP)', 'បរិមាណ', 'សរុប ($)'],
    ['P001', '', 0, 2, 0],
    ['P002', '', 0, 3, 0],
    ['P004', '', 0, 1, 0],
    ['P003', '', 0, 4, 0],
    ['P006', '', 0, 1, 0],
  ];
  const wsInvoice = XLSX.utils.aoa_to_sheet(invoice);
  for (let r = 3; r <= 7; r++) {
    wsInvoice[`B${r}`] = { t: 's', f: `VLOOKUP(A${r},'តម្លៃទំនិញ'!$A$2:$C$7,2,FALSE)` };
    wsInvoice[`C${r}`] = { t: 'n', f: `VLOOKUP(A${r},'តម្លៃទំនិញ'!$A$2:$C$7,3,FALSE)`, z: '$#,##0.00' };
    wsInvoice[`E${r}`] = { t: 'n', f: `C${r}*D${r}`, z: '$#,##0.00' };
  }
  wsInvoice['D9'] = { t: 's', v: 'សរុបមុនអាករ (Subtotal)' };
  wsInvoice['E9'] = { t: 'n', f: 'SUM(E3:E7)', z: '$#,##0.00' };
  wsInvoice['D10'] = { t: 's', v: 'អាករ VAT (10%)' };
  wsInvoice['E10'] = { t: 'n', f: 'ROUND(E9*0.1,2)', z: '$#,##0.00' };
  wsInvoice['D11'] = { t: 's', v: 'សរុបរួមជាដុល្លារ ($)' };
  wsInvoice['E11'] = { t: 'n', f: 'E9+E10', z: '$#,##0.00' };
  wsInvoice['D12'] = { t: 's', v: 'សរុបរួមជារៀល (៤,១០០៛/$)' };
  wsInvoice['E12'] = { t: 'n', f: 'ROUND(E11*4100,0)', z: '#,##0" ៛"' };

  wsInvoice['A14'] = { t: 's', v: 'ហត្ថលេខាអ្នកទិញ (Buyer)' };
  wsInvoice['D14'] = { t: 's', v: 'ហត្ថលេខា និងត្រាអ្នកលក់ (Seller)' };
  wsInvoice['A15'] = { t: 's', v: 'ឈ្មោះ៖ ..............................' };
  wsInvoice['D15'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };

  wsInvoice['!ref'] = 'A1:E15';
  wsInvoice['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];
  wsInvoice['!cols'] = [{ wch: 13 }, { wch: 30 }, { wch: 19 }, { wch: 24 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsInvoice, 'វិក្កយបត្រលក់');
  return wb;
}

// ── PowerPoint Builders (.pptx) ──────────────────────────────────────────────

export function buildPowerPointDeck(templateId: string): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'RLC Training Center';

  if (templateId === 'ppt-school-project') {
    pptx.title = 'Official Project Proposal & Implementation Plan';
    const footerLabel = 'សំណើគម្រោងផ្លូវការ · ឆ្នាំ ២០២៦';

    // Slide 1: Cover
    const s1 = pptx.addSlide();
    s1.background = { color: '1E3A8A' };
    s1.addShape('rect', { x: 0, y: 4.8, w: 10, h: 0.825, fill: { color: 'F59E0B' } });
    s1.addText('សំណើគម្រោង និងផែនការអនុវត្តផ្លូវការ', {
      x: 0.8, y: 1.45, w: 8.4, h: 1.1,
      fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT,
    });
    s1.addText('ប្រធានបទគម្រោង៖ [ឈ្មោះគម្រោង / កម្មវិធីអភិវឌ្ឍន៍]', {
      x: 0.8, y: 2.75, w: 8.4, h: 0.7,
      fontSize: 21, color: 'DBEAFE', fontFace: KHMER_BODY_FONT,
    });
    s1.addText('រៀបចំដោយ៖ [នាយកដ្ឋាន / ក្រុមការងារគម្រោង]   ·   រាជធានីភ្នំពេញ ២០២៦', {
      x: 0.8, y: 4.92, w: 8.4, h: 0.45,
      fontSize: 15, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT,
    });
    s1.addNotes('បទបង្ហាញសង្ខេបអំពីសំណើគម្រោង វិសាលភាព ថវិកា និងសូចនាករលទ្ធផលរំពឹងទុក។');
    addOfficialPptSlideFooter(s1, `${footerLabel} · ទំព័រ 1/6`, true);

    // Slide 2: Objectives & Scope
    const s2 = pptx.addSlide();
    s2.background = { color: 'F8FAFC' };
    s2.addText('១. សេចក្តីផ្តើម គោលបំណង និងវិសាលភាពគម្រោង', {
      x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT,
    });
    s2.addText(
      [
        { text: 'ដោះស្រាយបញ្ហាប្រតិបត្តិការ និងបង្កើនប្រសិទ្ធភាពការងារស្ថាប័ន\n', options: { bullet: true } },
        { text: 'កំណត់គោលដៅជាក់លាក់ អាចវាស់វែងបាន និងមានកាលកំណត់ច្បាស់លាស់\n', options: { bullet: true } },
        { text: 'កំណត់អ្នកទទួលផល តួនាទីទទួលខុសត្រូវ និងយន្តការត្រួតពិនិត្យ', options: { bullet: true } },
      ],
      { x: 0.8, y: 1.55, w: 8.2, h: 3.1, fontSize: 20, color: '1E293B', lineSpacing: 36, fontFace: KHMER_BODY_FONT }
    );
    addOfficialPptSlideFooter(s2, `${footerLabel} · ទំព័រ 2/6`);

    // Slide 3: 3-Phase Methodology
    const s3 = pptx.addSlide();
    s3.background = { color: 'FFFFFF' };
    s3.addText('២. វិធីសាស្ត្រអនុវត្ត ៣ ដំណាក់កាល', {
      x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT,
    });
    const steps = [
      { n: '01', title: 'សិក្សា និងរៀបចំ', desc: 'ប្រមូលតម្រូវការ និងរៀបចំផែនការថវិកា' },
      { n: '02', title: 'ដាក់ឱ្យអនុវត្ត', desc: 'ប្រតិបត្តិការតាមផែនការ និងតាមដានប្រចាំសប្តាហ៍' },
      { n: '03', title: 'វាយតម្លៃ និងប្រគល់', desc: 'ផ្ទៀងផ្ទាត់ KPI និងរៀបចំរបាយការណ៍បិទគម្រោង' },
    ];
    steps.forEach((st, i) => {
      const x = 0.7 + i * 3.0;
      s3.addShape('roundRect', { x, y: 1.65, w: 2.65, h: 2.9, fill: { color: 'EFF6FF' }, line: { color: 'BFDBFE', width: 1.5 } });
      s3.addText(st.n, { x: x + 0.25, y: 1.95, w: 2.15, h: 0.6, fontSize: 28, bold: true, color: '2563EB' });
      s3.addText(st.title, { x: x + 0.25, y: 2.7, w: 2.15, h: 0.5, fontSize: 19, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
      s3.addText(st.desc, { x: x + 0.25, y: 3.3, w: 2.15, h: 0.95, fontSize: 15, color: '475569', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s3, `${footerLabel} · ទំព័រ 3/6`);

    // Slide 4: Timeline & Budget Allocation Table
    const s4 = pptx.addSlide();
    s4.background = { color: 'FFFFFF' };
    s4.addText('៣. កាលវិភាគសង្ខេប និងការបែងចែកថវិកា', {
      x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT,
    });
    s4.addTable(
      [
        [
          { text: 'ដំណាក់កាល', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
          { text: 'ផ្នែកទទួលបន្ទុក', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
          { text: 'រយៈពេល', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
          { text: 'ថវិកាប៉ាន់ស្មាន', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
        ],
        [{ text: 'ដំណាក់កាលទី ១៖ សិក្សា និងរៀបចំ' }, { text: 'ក្រុមការងារគម្រោង' }, { text: 'សប្តាហ៍ ១–២' }, { text: '$2,500' }],
        [{ text: 'ដំណាក់កាលទី ២៖ អនុវត្តសកម្មភាព' }, { text: 'ផ្នែកប្រតិបត្តិការ & IT' }, { text: 'សប្តាហ៍ ៣–៨' }, { text: '$8,500' }],
        [{ text: 'ដំណាក់កាលទី ៣៖ វាយតម្លៃ និងប្រគល់' }, { text: 'QA & គណៈគ្រប់គ្រង' }, { text: 'សប្តាហ៍ ៩–១២' }, { text: '$1,500' }],
      ],
      { x: 0.7, y: 1.5, w: 8.6, rowH: 0.7, fontSize: 15, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'BFDBFE' } }
    );
    addOfficialPptSlideFooter(s4, `${footerLabel} · ទំព័រ 4/6`);

    // Slide 5: Expected KPIs
    const s5 = pptx.addSlide();
    s5.background = { color: 'F8FAFC' };
    s5.addText('៤. សូចនាករលទ្ធផលរំពឹងទុក (Expected KPIs)', {
      x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT,
    });
    const metrics = [
      { value: '12 សប្តាហ៍', label: 'រយៈពេលអនុវត្តសរុប' },
      { value: '95%', label: 'អត្រាសម្រេចគោលដៅ' },
      { value: '$12,500', label: 'ថវិកាគ្រោងសរុប' },
    ];
    metrics.forEach((m, i) => {
      const x = 0.7 + i * 3.0;
      s5.addShape('roundRect', { x, y: 1.85, w: 2.65, h: 2.25, fill: { color: '1D4ED8' } });
      s5.addText(m.value, { x, y: 2.2, w: 2.65, h: 0.85, align: 'center', fontSize: 28, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
      s5.addText(m.label, { x, y: 3.15, w: 2.65, h: 0.55, align: 'center', fontSize: 15, color: 'DBEAFE', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s5, `${footerLabel} · ទំព័រ 5/6`);

    // Slide 6: Approval & Q&A
    const s6 = pptx.addSlide();
    s6.background = { color: '1E3A8A' };
    s6.addText('សូមគោរពថ្លែងអំណរគុណ & ការអនុម័តគម្រោង', {
      x: 0.8, y: 1.85, w: 8.4, h: 1.0, align: 'center', fontSize: 32, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT,
    });
    s6.addText('សូមអញ្ជើញថ្នាក់ដឹកនាំ និងសមាជិកអង្គប្រជុំផ្តល់មតិយោបល់ និងពិនិត្យអនុម័ត', {
      x: 0.8, y: 3.1, w: 8.4, h: 0.6, align: 'center', fontSize: 19, color: 'FDE68A', fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s6, `${footerLabel} · ទំព័រ 6/6`, true);
    return pptx;
  }

  if (templateId === 'ppt-company-intro') {
    pptx.title = 'Official Company Profile & Services Deck';
    const footerLabel = 'ប្រវត្តិក្រុមហ៊ុនផ្លូវការ · ឆ្នាំ ២០២៦';

    const s1 = pptx.addSlide();
    s1.background = { color: '065F46' };
    s1.addShape('rect', { x: 0, y: 4.95, w: 10, h: 0.675, fill: { color: '047857' } });
    s1.addText('[ឈ្មោះក្រុមហ៊ុន ឬស្ថាប័នផ្លូវការ]', { x: 0.8, y: 1.55, w: 8.4, h: 1.0, fontSize: 36, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('ផ្តល់សេវាកម្មប្រកបដោយគុណភាព វិជ្ជាជីវៈ និងទំនុកចិត្តខ្ពស់', { x: 0.8, y: 2.75, w: 8.4, h: 0.7, fontSize: 21, color: 'D1FAE5', fontFace: KHMER_BODY_FONT });
    s1.addText('អាជ្ញាប័ណ្ណពាណិជ្ជកម្មលេខ៖ [MOC-XXXX]   ·   អាសយដ្ឋាន៖ រាជធានីភ្នំពេញ', { x: 0.8, y: 5.08, w: 8.4, h: 0.4, fontSize: 14, color: 'ECFDF5', fontFace: KHMER_BODY_FONT });
    s1.addNotes('ប្តូរឈ្មោះក្រុមហ៊ុន លេខចុះបញ្ជី និងបន្ថែម Logo នៅ Slide Master។');
    addOfficialPptSlideFooter(s1, `${footerLabel} · ទំព័រ 1/6`, true);

    const s2 = pptx.addSlide();
    s2.addText('១. ទស្សនវិស័យ និងបេសកកម្ម', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '065F46', fontFace: KHMER_BODY_FONT });
    s2.addShape('roundRect', { x: 0.7, y: 1.65, w: 4.1, h: 2.9, fill: { color: 'ECFDF5' }, line: { color: '6EE7B7', width: 1.5 } });
    s2.addText('ទស្សនវិស័យ', { x: 1.0, y: 1.95, w: 3.5, h: 0.5, fontSize: 22, bold: true, color: '047857', fontFace: KHMER_BODY_FONT });
    s2.addText('ក្លាយជាដៃគូយុទ្ធសាស្ត្រឈានមុខគេដែលអតិថិជន និងដៃគូអាជីវកម្មជឿទុកចិត្តបំផុតនៅកម្ពុជា។', { x: 1.0, y: 2.6, w: 3.5, h: 1.6, fontSize: 17, color: '1E293B', fontFace: KHMER_BODY_FONT });
    s2.addShape('roundRect', { x: 5.2, y: 1.65, w: 4.1, h: 2.9, fill: { color: 'F0FDF4' }, line: { color: '6EE7B7', width: 1.5 } });
    s2.addText('បេសកកម្ម', { x: 5.5, y: 1.95, w: 3.5, h: 0.5, fontSize: 22, bold: true, color: '047857', fontFace: KHMER_BODY_FONT });
    s2.addText('ផ្តល់ដំណោះស្រាយ និងសេវាកម្មស្តង់ដារខ្ពស់ ទាន់ពេលវេលា និងមានតម្លាភាព។', { x: 5.5, y: 2.6, w: 3.5, h: 1.6, fontSize: 17, color: '1E293B', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s2, `${footerLabel} · ទំព័រ 2/6`);

    const s3 = pptx.addSlide();
    s3.addText('២. សេវាកម្មស្នូល ៣ ផ្នែក', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '065F46', fontFace: KHMER_BODY_FONT });
    [
      { t: 'ប្រឹក្សាយោបល់', d: 'ផ្តល់ដំណោះស្រាយអាជីវកម្ម & ហិរញ្ញវត្ថុ' },
      { t: 'អភិវឌ្ឍប្រព័ន្ធ', d: 'ឌីជីថលភាវូបនីយកម្ម និងការិយាល័យទំនើប' },
      { t: 'បណ្តុះបណ្តាល', d: 'បង្កើនសមត្ថភាពធនធានមនុស្សផ្លូវការ' },
    ].forEach((item, i) => {
      const x = 0.7 + i * 3.0;
      s3.addShape('roundRect', { x, y: 1.65, w: 2.65, h: 2.8, fill: { color: '059669' } });
      s3.addText(item.t, { x: x + 0.2, y: 2.15, w: 2.25, h: 0.65, align: 'center', fontSize: 20, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
      s3.addText(item.d, { x: x + 0.2, y: 2.95, w: 2.25, h: 1.1, align: 'center', fontSize: 15, color: 'D1FAE5', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s3, `${footerLabel} · ទំព័រ 3/6`);

    const s4 = pptx.addSlide();
    s4.addText('៣. សមិទ្ធផល និងដំណើរវិវត្តន៍សំខាន់ៗ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '065F46', fontFace: KHMER_BODY_FONT });
    s4.addText('• អតិថិជន និងដៃគូសហការជាង 500+ ស្ថាប័ន និងក្រុមហ៊ុន\n• បទពិសោធន៍ប្រតិបត្តិការជាង 5+ ឆ្នាំលើទីផ្សារកម្ពុជា\n• ក្រុមការងារជំនាញ ៣៥+ នាក់ និងការគាំទ្រតាម SLA', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.8, fontSize: 20, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s4, `${footerLabel} · ទំព័រ 4/6`);

    const s5 = pptx.addSlide();
    s5.addText('៤. ព័ត៌មានចុះបញ្ជី និងរចនាសម្ព័ន្ធស្ថាប័ន', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '065F46', fontFace: KHMER_BODY_FONT });
    s5.addTable(
      [
        [
          { text: 'ព័ត៌មានស្ថាប័ន', options: { bold: true, fill: { color: '065F46' }, color: 'FFFFFF' } },
          { text: 'បរិយាយផ្លូវការ', options: { bold: true, fill: { color: '065F46' }, color: 'FFFFFF' } },
        ],
        [{ text: 'នាមករណ៍ពេញលេញ' }, { text: '[ឈ្មោះក្រុមហ៊ុន / អង្គភាព Co., Ltd.]' }],
        [{ text: 'លេខអត្តសញ្ញាណពន្ធ (VATTIN)' }, { text: '[K00X-XXXXXXXXX]' }],
        [{ text: 'ទីស្នាក់ការកណ្តាល' }, { text: 'រាជធានីភ្នំពេញ និងសាខាតាមខេត្ត' }],
      ],
      { x: 0.7, y: 1.55, w: 8.6, rowH: 0.72, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'A7F3D0' } }
    );
    addOfficialPptSlideFooter(s5, `${footerLabel} · ទំព័រ 5/6`);

    const s6 = pptx.addSlide();
    s6.background = { color: '065F46' };
    s6.addText('ទំនាក់ទំនងយើងខ្ញុំ', { x: 0.8, y: 1.75, w: 8.4, h: 0.9, align: 'center', fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s6.addText('ទូរស័ព្ទ៖ (+855) XX XXX XXX   ·   អ៊ីមែល៖ info@company.com.kh', { x: 0.8, y: 2.9, w: 8.4, h: 0.6, align: 'center', fontSize: 20, color: 'D1FAE5', fontFace: KHMER_BODY_FONT });
    s6.addText('គេហទំព័រ៖ www.company.com.kh', { x: 0.8, y: 3.55, w: 8.4, h: 0.5, align: 'center', fontSize: 18, color: 'A7F3D0', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s6, `${footerLabel} · ទំព័រ 6/6`, true);
    return pptx;
  }

  // ppt-monthly-report with REAL editable Bar Chart!
  pptx.title = 'Official Monthly Operations Report Slides';
  const reportFooter = 'របាយការណ៍ប្រចាំខែផ្លូវការ · ឆ្នាំ ២០២៦';
  const s1 = pptx.addSlide();
  s1.background = { color: '9A3412' };
  s1.addText('របាយការណ៍លទ្ធផលប្រតិបត្តិការប្រចាំខែ', { x: 0.8, y: 1.75, w: 8.4, h: 1.0, fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  s1.addText('ខែធ្នូ ឆ្នាំ ២០២៦   ·   [នាយកដ្ឋាន / ផ្នែកប្រតិបត្តិការ]', { x: 0.8, y: 2.95, w: 8.4, h: 0.6, fontSize: 20, color: 'FFEDD5', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s1, `${reportFooter} · ទំព័រ 1/5`, true);

  const s2 = pptx.addSlide();
  s2.addText('១. សង្ខេបតួលេខ KPI ប្រចាំខែ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '9A3412', fontFace: KHMER_BODY_FONT });
  [
    { v: '$18,500', l: 'ចំណូលសរុប' },
    { v: '+14%', l: 'កំណើនធៀបខែមុន' },
    { v: '320', l: 'ប្រតិបត្តិការសម្រេច' },
  ].forEach((k, i) => {
    const x = 0.7 + i * 3.0;
    s2.addShape('roundRect', { x, y: 1.75, w: 2.65, h: 2.2, fill: { color: 'FFF7ED' }, line: { color: 'FDBA74', width: 1.5 } });
    s2.addText(k.v, { x, y: 2.15, w: 2.65, h: 0.8, align: 'center', fontSize: 30, bold: true, color: 'C2410C' });
    s2.addText(k.l, { x, y: 3.05, w: 2.65, h: 0.5, align: 'center', fontSize: 16, color: '431407', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s2, `${reportFooter} · ទំព័រ 2/5`);

  const s3 = pptx.addSlide();
  s3.addText('២. ក្រាហ្វប្រៀបធៀបលទ្ធផលការលក់ (Jan – Jun)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '9A3412', fontFace: KHMER_BODY_FONT });
  s3.addChart(
    pptx.ChartType.bar,
    [
      {
        name: 'Sales ($)',
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        values: [12500, 14200, 15800, 14900, 17300, 18500],
      },
    ],
    {
      x: 0.8, y: 1.35, w: 8.4, h: 3.65,
      chartColors: ['EA580C'],
      showLegend: false,
      showValue: true,
    }
  );
  s3.addNotes('Right-click → Edit Data លើក្រាហ្វនេះដើម្បីកែប្រែតួលេខជាក់ស្តែង។');
  addOfficialPptSlideFooter(s3, `${reportFooter} · ទំព័រ 3/5`);

  const s4 = pptx.addSlide();
  s4.addText('៣. ផែនការសកម្មភាពខែបន្ទាប់', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '9A3412', fontFace: KHMER_BODY_FONT });
  s4.addTable(
    [
      [
        { text: 'កិច្ចការ', options: { bold: true, fill: { color: 'EA580C' }, color: 'FFFFFF' } },
        { text: 'អ្នកទទួលខុសត្រូវ', options: { bold: true, fill: { color: 'EA580C' }, color: 'FFFFFF' } },
        { text: 'កាលកំណត់', options: { bold: true, fill: { color: 'EA580C' }, color: 'FFFFFF' } },
      ],
      [{ text: 'ពង្រីកការផ្សព្វផ្សាយ និងដៃគូ' }, { text: 'ផ្នែកទីផ្សារ' }, { text: '15 មករា' }],
      [{ text: 'បណ្តុះបណ្តាលបុគ្គលិកប្រចាំត្រីមាស' }, { text: 'ផ្នែកធនធានមនុស្ស' }, { text: '22 មករា' }],
      [{ text: 'សវនកម្មស្តុក និងបិទបញ្ជី' }, { text: 'ផ្នែកប្រតិបត្តិការ' }, { text: '28 មករា' }],
    ],
    {
      x: 0.7, y: 1.55, w: 8.6, rowH: 0.65,
      fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'FED7AA' },
    }
  );
  addOfficialPptSlideFooter(s4, `${reportFooter} · ទំព័រ 4/5`);

  const s5 = pptx.addSlide();
  s5.background = { color: '9A3412' };
  s5.addText('សូមគោរពថ្លែងអំណរគុណ & សំណួរ-ចម្លើយ (Q&A)', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 32, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s5, `${reportFooter} · ទំព័រ 5/5`, true);
  return pptx;
}

const EXTRA_WORD_IDS = new Set([
  'word-meeting-minutes',
  'word-invitation-letter',
  'word-report-cover',
]);
const EXTRA_EXCEL_IDS = new Set([
  'excel-attendance',
  'excel-payroll',
  'excel-inventory',
]);
const EXTRA_PPT_IDS = new Set([
  'ppt-khmer-culture',
  'ppt-training-workshop',
  'ppt-business-plan',
]);

const MORE_WORD_IDS = new Set([
  'word-invoice-receipt',
  'word-certificate',
  'word-application-letter',
]);
const MORE_EXCEL_IDS = new Set([
  'excel-loan-calculator',
  'excel-savings-goal',
  'excel-kpi-dashboard',
]);
const MORE_PPT_IDS = new Set([
  'ppt-student-portfolio',
  'ppt-event-program',
  'ppt-lesson-slides',
]);

const ADV_WORD_IDS = new Set([
  'word-thesis-report',
  'word-mail-merge-contract',
]);
const ADV_EXCEL_IDS = new Set([
  'excel-dashboard-pro',
  'excel-project-gantt',
]);
const ADV_PPT_IDS = new Set([
  'ppt-executive-board',
  'ppt-annual-strategy',
]);

const OFF_WORD_IDS = new Set([
  'word-official-memo',
  'word-official-decision',
  'word-official-sale-contract',
  'word-official-loan-contract',
  'word-official-invitation',
  'word-official-invoice',
  'word-official-power-of-attorney',
  'word-official-work-certificate',
  'word-official-salary-certificate',
  'word-official-mission-order',
  'word-official-rental-contract',
  'word-official-handover',
  'word-official-proposal-request',
]);
const OFF_EXCEL_IDS = new Set([
  'excel-official-doc-log',
  'excel-official-asset-register',
  'excel-official-payment-schedule',
  'excel-official-factory-payroll',
  'excel-official-procurement',
  'excel-official-leave-register',
]);
const OFF_PPT_IDS = new Set([
  'ppt-official-ministry-briefing',
  'ppt-official-annual-congress',
  'ppt-official-policy-seminar',
  'ppt-official-project-review',
]);

export function buildOfficeWordDoc(templateId: string): Document {
  return OFF_WORD_IDS.has(templateId)
    ? buildOfficialWordDoc(templateId)
    : ADV_WORD_IDS.has(templateId)
    ? buildAdvancedWordDoc(templateId)
    : MORE_WORD_IDS.has(templateId)
    ? buildMoreWordDoc(templateId)
    : EXTRA_WORD_IDS.has(templateId)
    ? buildExtraWordDoc(templateId)
    : templateId === 'word-official-letter'
    ? buildOfficialLetterDoc()
    : templateId === 'word-cv-template'
    ? buildCvTemplateDoc()
    : buildScheduleTableDoc();
}

export function buildOfficeExcelWorkbook(templateId: string): XLSX.WorkBook {
  return OFF_EXCEL_IDS.has(templateId)
    ? buildOfficialExcelWorkbook(templateId)
    : ADV_EXCEL_IDS.has(templateId)
    ? buildAdvancedExcelWorkbook(templateId)
    : MORE_EXCEL_IDS.has(templateId)
    ? buildMoreExcelWorkbook(templateId)
    : EXTRA_EXCEL_IDS.has(templateId)
    ? buildExtraExcelWorkbook(templateId)
    : buildExcelWorkbook(templateId);
}

export function buildOfficePowerPointDeck(templateId: string): PptxGenJS {
  return OFF_PPT_IDS.has(templateId)
    ? buildOfficialPowerPointDeck(templateId)
    : ADV_PPT_IDS.has(templateId)
    ? buildAdvancedPowerPointDeck(templateId)
    : MORE_PPT_IDS.has(templateId)
    ? buildMorePowerPointDeck(templateId)
    : EXTRA_PPT_IDS.has(templateId)
    ? buildExtraPowerPointDeck(templateId)
    : buildPowerPointDeck(templateId);
}

export async function downloadOfficeTemplate(templateId: string, fileName: string): Promise<void> {
  if (templateId.startsWith('word-')) {
    const doc = buildOfficeWordDoc(templateId);
    const blob = await Packer.toBlob(doc);
    triggerDownload(blob, fileName);
    return;
  }

  if (templateId.startsWith('excel-')) {
    const meta = OFFICE_TEMPLATES.find((t) => t.id === templateId);
    const wb = buildOfficeExcelWorkbook(templateId);
    applyOfficialExcelPolish(wb, meta?.titleKm || fileName, meta?.titleEn || 'Official Excel Workbook');
    XLSX.writeFile(wb, fileName);
    return;
  }

  if (templateId.startsWith('ppt-')) {
    const meta = OFFICE_TEMPLATES.find((t) => t.id === templateId);
    const deck = buildOfficePowerPointDeck(templateId);
    applyOfficialPptPolish(deck, meta?.titleEn || fileName, meta?.titleKm || 'Official Presentation Deck');
    await deck.writeFile({ fileName });
  }
}

export async function downloadCustomOfficeTemplate(input: CustomOfficeDocInput): Promise<void> {
  const safeBase =
    input.title
      .trim()
      .replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || `Custom_${input.bookId}`;

  if (input.bookId === 'word') {
    const doc = buildCustomWordDoc(input);
    const blob = await Packer.toBlob(doc);
    triggerDownload(blob, `${safeBase}.docx`);
    return;
  }
  if (input.bookId === 'excel') {
    const wb = buildCustomExcelWorkbook(input);
    applyOfficialExcelPolish(wb, input.title.trim() || safeBase, 'Custom Official Workbook');
    XLSX.writeFile(wb, `${safeBase}.xlsx`);
    return;
  }
  const deck = buildCustomPowerPointDeck(input);
  applyOfficialPptPolish(deck, input.title.trim() || safeBase, 'Custom Official Presentation');
  await deck.writeFile({ fileName: `${safeBase}.pptx` });
}

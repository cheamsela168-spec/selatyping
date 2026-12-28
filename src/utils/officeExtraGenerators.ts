import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  PageBreak,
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
import { OfficeBookId } from '../data/officeBooks';
import {
  addOfficialPptSlideFooter,
  getOfficialWordDocMeta,
  makeOfficialPageFooter,
  makeOfficialRoyalMotto,
} from './officeOfficialPolish';

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_TITLE_FONT = 'Khmer OS Muol Light';

export type CustomDocLayoutStyle =
  | 'paragraph'
  | 'bullets'
  | 'table'
  | 'official_letter'
  | 'summary'
  | 'budget'
  | 'single'
  | 'multi';

export interface CustomOfficeDocInput {
  bookId: OfficeBookId;
  title: string;
  author: string;
  itemsText: string;
  themeColor: string; // hex without '#'
  layoutStyle?: CustomDocLayoutStyle;
}

// ── Extra Word Templates (.docx) ─────────────────────────────────────────────

export function buildExtraWordDoc(templateId: string): Document {
  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  if (templateId === 'word-meeting-minutes') {
    return new Document({
      ...getOfficialWordDocMeta('កំណត់ហេតុប្រជុំផ្លូវការ (Meeting Minutes)', 'Official Meeting Minutes'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 920, right: 940, bottom: 920, left: 980 },
            },
          },
          footers: { default: makeOfficialPageFooter('កំណត់ហេតុប្រជុំផ្លូវការ') },
          children: [
            ...makeOfficialRoyalMotto(140),
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: '[ឈ្មោះក្រសួង / ក្រុមហ៊ុន / អង្គភាព]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 140 },
              children: [new TextRun({ text: 'លេខកំណត់ហេតុ៖ ............ / ២៦ កហប', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 160 },
              children: [
                new TextRun({
                  text: 'កំណត់ហេតុប្រជុំ (MEETING MINUTES)',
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
                ['កាលបរិច្ឆេទ និងម៉ោង', 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦ · 09:00 – 10:30 ព្រឹក'],
                ['ទីកន្លែងប្រជុំ', 'បន្ទប់ប្រជុំធំ [ជាន់ទី ..] អគាររដ្ឋបាល'],
                ['ប្រធានអង្គប្រជុំ & លេខាធិការ', 'អធិបតី៖ [ឈ្មោះ និងតួនាទី] · អ្នកកត់ត្រា៖ [ឈ្មោះ និងតួនាទី]'],
                ['សមាសភាពចូលរួម', '[សុខ វិបុល (ប្រធាន), ចាន់ ដារ៉ា (ហិរញ្ញវត្ថុ), កែវ ស្រីពៅ (រដ្ឋបាល)]'],
              ].map(
                ([k, v]) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 32, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                        children: [
                          new Paragraph({
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 68, type: WidthType.PERCENTAGE },
                        children: [
                          new Paragraph({
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 19 })],
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            }),
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 200, after: 80 },
              children: [new TextRun({ text: '១. របៀបវារៈប្រជុំ (Agenda)', font: KHMER_BODY_FONT, bold: true, size: 21, color: '1E3A8A' })],
            }),
            ...[
              'ពិនិត្យវឌ្ឍនភាពការងារប្រចាំខែ និងលទ្ធផលអនុវត្តសូចនាករ KPI។',
              'ពិនិត្យ និងអនុម័តផែនការថវិកា និងលទ្ធកម្មសម្ភារៈត្រីមាសថ្មី។',
              'ដំណោះស្រាយបញ្ហាប្រឈម និងការបែងចែកភារកិច្ចតាមផ្នែក។',
            ].map(
              (item) =>
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 50 },
                  children: [new TextRun({ text: item, font: KHMER_BODY_FONT, size: 19 })],
                })
            ),
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 160, after: 80 },
              children: [new TextRun({ text: '២. សេចក្តីសម្រេចរបស់អង្គប្រជុំ (Resolutions)', font: KHMER_BODY_FONT, bold: true, size: 21, color: '1E3A8A' })],
            }),
            ...[
              'អង្គប្រជុំឯកភាពអនុម័តលើផែនការថវិកាត្រីមាស និងការដាក់ឱ្យប្រើប្រាស់ទម្រង់ឯកសារផ្លូវការរួម។',
              'ប្រធានផ្នែកនីមួយៗត្រូវបញ្ជូនរបាយការណ៍វឌ្ឍនភាពរៀងរាល់ថ្ងៃសុក្រ ម៉ោង 16:00។',
            ].map(
              (res) =>
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 50 },
                  children: [new TextRun({ text: res, font: KHMER_BODY_FONT, size: 19 })],
                })
            ),
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 160, after: 80 },
              children: [new TextRun({ text: '៣. តារាងកិច្ចការតាមដាន (Action Items)', font: KHMER_BODY_FONT, bold: true, size: 21, color: '1E3A8A' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['ល.រ', 'កិច្ចការត្រូវអនុវត្ត', 'អ្នកទទួលខុសត្រូវ', 'កាលកំណត់', 'ស្ថានភាព'].map(
                    (h) =>
                      new TableCell({
                        shading: { type: ShadingType.CLEAR, fill: '1D4ED8', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 55, after: 55 },
                            children: [new TextRun({ text: h, font: KHMER_BODY_FONT, bold: true, size: 18, color: 'FFFFFF' })],
                          }),
                        ],
                      })
                  ),
                }),
                ...[
                  ['1', 'រៀបចំរបាយការណ៍ហិរញ្ញវត្ថុប្រចាំខែ', 'ផ្នែកហិរញ្ញវត្ថុ', '15 មករា', 'កំពុងអនុវត្ត'],
                  ['2', 'ផ្ញើស្លាយបទបង្ហាញជូនថ្នាក់ដឹកនាំ', 'ផ្នែករដ្ឋបាល', '20 មករា', 'រង់ចាំពិនិត្យ'],
                  ['3', 'បញ្ជាក់បញ្ជីវគ្គបណ្តុះបណ្តាលថ្មី', 'ធនធានមនុស្ស', '25 មករា', 'មិនទាន់ផ្តើម'],
                ].map(
                  (row) =>
                    new TableRow({
                      children: row.map(
                        (v, i) =>
                          new TableCell({
                            children: [
                              new Paragraph({
                                alignment: i === 0 || i >= 3 ? AlignmentType.CENTER : AlignmentType.LEFT,
                                spacing: { before: 55, after: 55 },
                                children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 18 })],
                              }),
                            ],
                          })
                      ),
                    })
                ),
              ],
            }),
            new Paragraph({ spacing: { before: 200 }, children: [] }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['លេខាធិការ / អ្នកកត់ត្រា', 'ប្រធានអង្គប្រជុំ (បានឃើញ និងឯកភាព)'].map(
                    (lbl) =>
                      new TableCell({
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 440 },
                            children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 19 })],
                          }),
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: '[ហត្ថលេខា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 18, color: '64748B' })],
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

  if (templateId === 'word-invitation-letter') {
    return new Document({
      ...getOfficialWordDocMeta('លិខិតអញ្ជើញចូលរួមកម្មវិធីផ្លូវការ', 'Official Institutional Event Invitation'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1020, right: 1040, bottom: 980, left: 1080 },
            },
          },
          footers: { default: makeOfficialPageFooter('លិខិតអញ្ជើញចូលរួមកម្មវិធីផ្លូវការ') },
          children: [
            ...makeOfficialRoyalMotto(160),
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: '[ឈ្មោះស្ថាប័ន / ក្រុមហ៊ុន / គ្រឹះស្ថាន]', font: KHMER_TITLE_FONT, size: 22, color: '1E3A8A' })],
            }),
            new Paragraph({
              spacing: { after: 180 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦ លអ', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [
                new TextRun({
                  text: 'លិខិតអញ្ជើញចូលរួមកម្មវិធី',
                  font: KHMER_TITLE_FONT,
                  size: 32,
                  bold: true,
                  color: '1D4ED8',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 220 },
              children: [
                new TextRun({
                  text: 'ស្តីពី៖ [សិក្ខាសាលា / ពិធីបើកវគ្គបណ្តុះបណ្តាល / កិច្ចប្រជុំដៃគូ]',
                  font: KHMER_BODY_FONT,
                  size: 22,
                  bold: true,
                  color: '0F172A',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 340, after: 200 },
              indent: { firstLine: 600 },
              children: [
                new TextRun({
                  text: 'តាងនាមគណៈគ្រប់គ្រងនៃ [ឈ្មោះស្ថាប័ន] យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ លោក លោកស្រី ប្រធានផ្នែក និងភ្ញៀវកិត្តិយសទាំងអស់ មេត្តាអញ្ជើញចូលរួមក្នុងកម្មវិធីខាងលើ ដែលនឹងប្រព្រឹត្តទៅតាមកាលបរិច្ឆេទ និងទីកន្លែងដូចខាងក្រោម៖',
                  font: KHMER_BODY_FONT,
                  size: 21,
                }),
              ],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                ['កាលបរិច្ឆេទ៖', 'ថ្ងៃសៅរ៍ ទី [..] ខែ [..] ឆ្នាំ ២០២៦'],
                ['ម៉ោងកម្មវិធី៖', '08:30 ព្រឹក – 11:30 ថ្ងៃត្រង់ (ចុះឈ្មោះម៉ោង 08:00)'],
                ['ទីកន្លែង៖', 'សាលប្រជុំ [ឈ្មោះអគារ / សណ្ឋាគារ] រាជធានីភ្នំពេញ'],
                ['សំលៀកបំពាក់៖', 'សម្លៀកបំពាក់ការិយាល័យផ្លូវការ'],
                ['បញ្ជាក់ការចូលរួម (RSVP)៖', 'ទូរស័ព្ទ៖ 0XX XXX XXX · អ៊ីមែល៖ admin@organization.org.kh'],
              ].map(
                ([k, v]) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 32, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                        borders: {
                          top: { style: BorderStyle.SINGLE, size: 4, color: 'BFDBFE' },
                          bottom: { style: BorderStyle.SINGLE, size: 4, color: 'BFDBFE' },
                          left: { style: BorderStyle.SINGLE, size: 4, color: 'BFDBFE' },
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
                          top: { style: BorderStyle.SINGLE, size: 4, color: 'BFDBFE' },
                          bottom: { style: BorderStyle.SINGLE, size: 4, color: 'BFDBFE' },
                          left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                          right: { style: BorderStyle.SINGLE, size: 4, color: 'BFDBFE' },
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
              spacing: { before: 200, line: 340, after: 240 },
              indent: { firstLine: 600 },
              children: [
                new TextRun({
                  text: 'វត្តមានដ៏ឧត្តុង្គឧត្តមរបស់ លោក លោកស្រី នឹងរួមចំណែកយ៉ាងសំខាន់ដល់ភាពជោគជ័យនៃកម្មវិធី។ សូម លោក លោកស្រី មេត្តាទទួលនូវការគោរពរាប់អានដ៏ជ្រាលជ្រៅអំពីយើងខ្ញុំ។',
                  font: KHMER_BODY_FONT,
                  size: 21,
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
              spacing: { after: 460 },
              children: [new TextRun({ text: 'នាយក / ប្រធានគណៈកម្មការរៀបចំ', font: KHMER_TITLE_FONT, bold: true, size: 21 })],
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

  // word-report-cover
  return new Document({
    ...getOfficialWordDocMeta('របាយការណ៍ប្រចាំឆ្នាំផ្លូវការ', 'Official Annual Report & Cover Page'),
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1100, right: 1080, bottom: 1050, left: 1100 },
          },
        },
        footers: { default: makeOfficialPageFooter('របាយការណ៍ប្រចាំឆ្នាំផ្លូវការ ២០២៦') },
        children: [
          ...makeOfficialRoyalMotto(320),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 120 },
            children: [
              new TextRun({
                text: '[ឈ្មោះក្រសួង / ក្រុមហ៊ុន / ស្ថាប័ន]',
                font: KHMER_TITLE_FONT,
                size: 28,
                color: '1D4ED8',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 900, after: 160 },
            children: [
              new TextRun({
                text: 'របាយការណ៍សមិទ្ធផលប្រចាំឆ្នាំ ២០២៦',
                font: KHMER_TITLE_FONT,
                size: 42,
                bold: true,
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 1400 },
            children: [
              new TextRun({
                text: 'ប្រធានបទ៖ [បូកសរុបលទ្ធផលប្រតិបត្តិការ ហិរញ្ញវត្ថុ និងទិសដៅឆ្នាំ ២០២៧]',
                font: KHMER_BODY_FONT,
                size: 22,
                color: '475569',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              ['លេខឯកសារ (Doc Code)', 'RPT-2026-001 · ចំណាត់ថ្នាក់៖ ផ្លូវការ'],
              ['រៀបរៀងដោយ', 'នាយកដ្ឋានផែនការ និងរដ្ឋបាល'],
              ['ពិនិត្យ និងអនុម័តដោយ', '[ឈ្មោះនាយក / គណៈគ្រប់គ្រង]'],
              ['កាលបរិច្ឆេទបោះពុម្ព', 'ខែធ្នូ ឆ្នាំ ២០២៦ · រាជធានីភ្នំពេញ'],
            ].map(
              ([k, v]) =>
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 36, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 55, after: 55 },
                          children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 64, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          spacing: { before: 55, after: 55 },
                          children: [new TextRun({ text: v, font: KHMER_BODY_FONT, size: 19 })],
                        }),
                      ],
                    }),
                  ],
                })
            ),
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 600 },
            children: [
              new TextRun({ text: 'រក្សាសិទ្ធិ © ២០២៦ [ឈ្មោះស្ថាប័ន]', font: KHMER_BODY_FONT, size: 18, color: '64748B' }),
              new PageBreak(),
            ],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 120 },
            children: [new TextRun({ text: 'ជំពូកទី ១៖ សេចក្តីផ្តើម និងសង្ខេបប្រតិបត្តិ', font: KHMER_TITLE_FONT, size: 26, color: '1D4ED8' })],
          }),
          new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { after: 160, line: 330 },
            indent: { firstLine: 560 },
            children: [
              new TextRun({
                text: 'របាយការណ៍ប្រចាំឆ្នាំ ២០២៦ នេះត្រូវបានរៀបចំឡើងដើម្បីបង្ហាញពីលទ្ធផលការងារស្នូល សូចនាករសមិទ្ធផល KPI ស្ថានភាពហិរញ្ញវត្ថុ និងអនុសាសន៍យុទ្ធសាស្ត្រសម្រាប់ឆ្នាំ ២០២៧ ជូនគណៈគ្រប់គ្រង និងដៃគូពាក់ព័ន្ធពិនិត្យ និងអនុម័ត។',
                font: KHMER_BODY_FONT,
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 80 },
            children: [new TextRun({ text: '១.១ គោលបំណង និងវិសាលភាពនៃរបាយការណ៍', font: KHMER_BODY_FONT, bold: true, size: 21 })],
          }),
          new Paragraph({
            spacing: { after: 180, line: 310 },
            children: [new TextRun({ text: 'គ្របដណ្តប់លើប្រតិបត្តិការពីខែមករា ដល់ខែធ្នូ ឆ្នាំ ២០២៦ នៅគ្រប់នាយកដ្ឋានចំណុះស្ថាប័ន។', font: KHMER_BODY_FONT, size: 20 })],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 160, after: 100 },
            children: [new TextRun({ text: 'ជំពូកទី ២៖ លទ្ធផលការងារ និងការវិភាគ KPI', font: KHMER_TITLE_FONT, size: 26, color: '1D4ED8' })],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 80 },
            children: [new TextRun({ text: '២.១ សមិទ្ធផលចម្បងប្រចាំឆ្នាំ', font: KHMER_BODY_FONT, bold: true, size: 21 })],
          }),
          new Paragraph({
            spacing: { after: 180, line: 310 },
            children: [new TextRun({ text: '[បញ្ចូលតារាងទិន្នន័យសមិទ្ធផល KPI ប្រៀបធៀបគោលដៅ និងលទ្ធផលជាក់ស្តែងនៅទីនេះ]', font: KHMER_BODY_FONT, size: 20 })],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 160, after: 100 },
            children: [new TextRun({ text: 'ជំពូកទី ៣៖ សេចក្តីសន្និដ្ឋាន និងអនុសាសន៍', font: KHMER_TITLE_FONT, size: 26, color: '1D4ED8' })],
          }),
          new Paragraph({
            spacing: { line: 310 },
            children: [new TextRun({ text: '[សរសេរអនុសាសន៍គន្លឹះ និងផែនការកែលម្អសម្រាប់ឆ្នាំ ២០២៧ នៅទីនេះ]', font: KHMER_BODY_FONT, size: 20 })],
          }),
        ],
      },
    ],
  });
}

// ── Extra Excel Templates (.xlsx with real formulas) ─────────────────────────

export function buildExtraExcelWorkbook(templateId: string): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  if (templateId === 'excel-attendance') {
    const header = ['ល.រ', 'ឈ្មោះបុគ្គលិក / សិក្ខាកាម', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'មក (P)', 'ឈប់ (A)', 'យឺត (L)', 'វត្តមាន %', 'ស្ថានភាព'];
    const sample = [
      [1, 'សុខ វិបុល', 'P', 'P', 'P', 'P', 'L', 'P', 'P', 'P', 'P', 'P'],
      [2, 'ចាន់ ដារ៉ា', 'P', 'A', 'P', 'P', 'P', 'P', 'P', 'A', 'P', 'P'],
      [3, 'កែវ ស្រីពៅ', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      [4, 'លី ម៉េងហួរ', 'P', 'L', 'P', 'A', 'P', 'P', 'L', 'P', 'P', 'P'],
      [5, 'ហេង ពិសិដ្ឋ', 'P', 'P', 'P', 'P', 'P', 'A', 'P', 'P', 'P', 'P'],
      [6, 'វ៉ាន់ សុភា', 'P', 'P', 'L', 'P', 'P', 'P', 'P', 'P', 'P', 'L'],
      [7, 'រតនា កញ្ញា', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
      [8, 'ម៉ៅ សំណាង', 'A', 'P', 'P', 'P', 'A', 'P', 'P', 'L', 'P', 'P'],
    ];
    const ws = XLSX.utils.aoa_to_sheet([
      ['តារាងតាមដានវត្តមានបុគ្គលិក/សិក្ខាកាមផ្លូវការ (P = មក, A = អវត្តមាន, L = យឺត)'],
      header,
      ...sample,
    ]);
    for (let r = 3; r <= 10; r++) {
      ws[`M${r}`] = { t: 'n', f: `COUNTIF(C${r}:L${r},"P")` };
      ws[`N${r}`] = { t: 'n', f: `COUNTIF(C${r}:L${r},"A")` };
      ws[`O${r}`] = { t: 'n', f: `COUNTIF(C${r}:L${r},"L")` };
      ws[`P${r}`] = { t: 'n', f: `(M${r}+O${r})/10`, z: '0%' };
      ws[`Q${r}`] = { t: 's', f: `IF(P${r}>=0.8,"គ្រប់គ្រាន់","ត្រូវតាមដាន")` };
    }
    ws['B12'] = { t: 's', v: 'រៀបចំដោយ (ផ្នែកធនធានមនុស្ស / HR)' };
    ws['M12'] = { t: 's', v: 'ត្រួតពិនិត្យ និងអនុម័ត (នាយក)' };
    ws['B13'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    ws['M13'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };

    ws['!ref'] = 'A1:Q13';
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 16 } }];
    ws['!cols'] = [{ wch: 6 }, { wch: 24 }, ...Array(10).fill({ wch: 5 }), { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 11 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, ws, 'វត្តមានសិស្ស');
    return wb;
  }

  if (templateId === 'excel-payroll') {
    const rows = [
      ['តារាងបើកប្រាក់បៀវត្សរ៍បុគ្គលិកប្រចាំខែផ្លូវការ'],
      ['ល.រ', 'ឈ្មោះបុគ្គលិក', 'តួនាទី', 'ប្រាក់ខែគោល ($)', 'OT ($)', 'ប្រាក់រង្វាន់ ($)', 'សរុបដុល ($)', 'ពន្ធកាត់ (IF)', 'ប្រាក់សុទ្ធ ($)', 'ប្រាក់សុទ្ធ (រៀល)'],
      [1, 'សុខ ចាន់ថា', 'ប្រធានផ្នែក', 650, 45, 80],
      [2, 'លី សុជាតា', 'គណនេយ្យករ', 480, 30, 50],
      [3, 'ហេង សុវណ្ណ', 'ផ្នែកលក់', 350, 60, 100],
      [4, 'កែវ ណារី', 'រដ្ឋបាល', 320, 20, 40],
      [5, 'ចាន់ វិសាល', 'IT Support', 520, 50, 60],
      [6, 'ពេជ្រ ស្រីនិច', 'ទីផ្សារ', 420, 25, 70],
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    for (let r = 3; r <= 8; r++) {
      ws[`D${r}`].z = '$#,##0.00';
      ws[`E${r}`].z = '$#,##0.00';
      ws[`F${r}`].z = '$#,##0.00';
      ws[`G${r}`] = { t: 'n', f: `SUM(D${r}:F${r})`, z: '$#,##0.00' };
      ws[`H${r}`] = { t: 'n', f: `IF(G${r}>500,ROUND(G${r}*0.05,2),0)`, z: '$#,##0.00' };
      ws[`I${r}`] = { t: 'n', f: `G${r}-H${r}`, z: '$#,##0.00' };
      ws[`J${r}`] = { t: 'n', f: `ROUND(I${r}*4100,0)`, z: '#,##0" ៛"' };
    }
    ws['C10'] = { t: 's', v: 'សរុបរួម' };
    ['D', 'E', 'F', 'G', 'H', 'I'].forEach((col) => {
      ws[`${col}10`] = { t: 'n', f: `SUM(${col}3:${col}8)`, z: '$#,##0.00' };
    });
    ws['J10'] = { t: 'n', f: 'SUM(J3:J8)', z: '#,##0" ៛"' };

    ws['B12'] = { t: 's', v: 'រៀបចំដោយ (HR / Payroll)' };
    ws['E12'] = { t: 's', v: 'ត្រួតពិនិត្យ (គណនេយ្យ)' };
    ws['H12'] = { t: 's', v: 'អនុម័តដោយ (នាយកប្រតិបត្តិ)' };
    ws['B13'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    ws['H13'] = { t: 's', v: 'ហត្ថលេខា និងត្រាស្ថាប័ន' };

    ws['!ref'] = 'A1:J13';
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }];
    ws['!cols'] = [{ wch: 6 }, { wch: 22 }, { wch: 16 }, { wch: 16 }, { wch: 11 }, { wch: 16 }, { wch: 15 }, { wch: 14 }, { wch: 15 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws, 'ប្រាក់បៀវត្សរ៍');
    return wb;
  }

  // excel-inventory
  const rows = [
    ['បញ្ជីគ្រប់គ្រងស្តុកសម្ភារៈ និងសញ្ញាបញ្ជាទិញផ្លូវការ'],
    ['កូដ', 'ឈ្មោះទំនិញ', 'តម្លៃដើម ($)', 'ស្តុកដើម', 'នាំចូល (+)', 'នាំចេញ (-)', 'នៅសល់', 'តម្លៃស្តុក ($)', 'ស្ថានភាព (IF)'],
    ['I01', 'ក្រដាស A4 (Ream)', 3.8, 30, 20, 44],
    ['I02', 'ប៊ិកខៀវ (ប្រអប់)', 2.5, 18, 10, 12],
    ['I03', 'ទឹកថ្នាំ Printer', 14.0, 12, 5, 10],
    ['I04', 'សៀវភៅកត់ត្រា', 1.5, 50, 25, 40],
    ['I05', 'Folder ដាក់ឯកសារ', 1.2, 20, 5, 19],
    ['I06', 'USB Flash 64GB', 6.5, 15, 10, 11],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  for (let r = 3; r <= 8; r++) {
    ws[`C${r}`].z = '$#,##0.00';
    ws[`G${r}`] = { t: 'n', f: `D${r}+E${r}-F${r}` };
    ws[`H${r}`] = { t: 'n', f: `G${r}*C${r}`, z: '$#,##0.00' };
    ws[`I${r}`] = { t: 's', f: `IF(G${r}<=10,"ត្រូវបញ្ជាទិញ","គ្រប់គ្រាន់")` };
  }
  ws['G10'] = { t: 's', v: 'តម្លៃស្តុកសរុប' };
  ws['H10'] = { t: 'n', f: 'SUM(H3:H8)', z: '$#,##0.00' };

  ws['B12'] = { t: 's', v: 'អ្នកគ្រប់គ្រងឃ្លាំង (Storekeeper)' };
  ws['G12'] = { t: 's', v: 'សវនករ / គណនេយ្យត្រួតពិនិត្យ' };
  ws['B13'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
  ws['G13'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };

  ws['!ref'] = 'A1:I13';
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
  ws['!cols'] = [{ wch: 8 }, { wch: 24 }, { wch: 14 }, { wch: 11 }, { wch: 12 }, { wch: 12 }, { wch: 11 }, { wch: 15 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws, 'ស្តុកទំនិញ');
  return wb;
}

// ── Extra PowerPoint Templates (.pptx) ───────────────────────────────────────

export function buildExtraPowerPointDeck(templateId: string): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'RLC Training Center';

  if (templateId === 'ppt-khmer-culture') {
    const f = 'បទបង្ហាញបេតិកភណ្ឌវប្បធម៌ និងទេសចរណ៍កម្ពុជា';
    const s1 = pptx.addSlide();
    s1.background = { color: '1E1B4B' };
    s1.addShape('rect', { x: 0, y: 4.9, w: 10, h: 0.725, fill: { color: 'D97706' } });
    s1.addText('បេតិកភណ្ឌវប្បធម៌ និងទេសចរណ៍កម្ពុជា', { x: 0.8, y: 1.55, w: 8.4, h: 1.0, fontSize: 36, bold: true, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
    s1.addText('អង្គរវត្ត · ប្រពៃណី · ពិធីបុណ្យជាតិ · អត្តសញ្ញាណម្ហូបអាហារខ្មែរ', { x: 0.8, y: 2.8, w: 8.4, h: 0.6, fontSize: 20, color: 'E0E7FF', fontFace: KHMER_BODY_FONT });
    s1.addText('បទបង្ហាញផ្លូវការសម្រាប់ភ្ញៀវជាតិ និងអន្តរជាតិ', { x: 0.8, y: 5.02, w: 8.4, h: 0.4, fontSize: 14, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s1, `${f} · ទំព័រ 1/5`, true);

    const s2 = pptx.addSlide();
    s2.background = { color: 'FFFBEB' };
    s2.addText('១. ប្រាសាទអង្គរវត្ត — បេតិកភណ្ឌពិភពលោក UNESCO', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
    s2.addText('• កសាងឡើងនៅសតវត្សទី ១២ ក្នុងខេត្តសៀមរាប ព្រះរាជាណាចក្រកម្ពុជា\n• ជានិមិត្តរូបជាតិដ៏រុងរឿងនៅលើទង់ជាតិកម្ពុជា\n• គោលដៅទេសចរណ៍វប្បធម៌លំដាប់ពិភពលោកទាក់ទាញភ្ញៀវរាប់លាននាក់', {
      x: 0.8, y: 1.65, w: 8.4, h: 2.6, fontSize: 20, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s2, `${f} · ទំព័រ 2/5`);

    const s3 = pptx.addSlide();
    s3.addText('២. ពិធីបុណ្យជាតិ និងប្រពៃណីសំខាន់ៗ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
    [
      { t: 'បុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ', d: 'ខែមេសា · ល្បែងប្រជាប្រិយ និងស្រង់ព្រះ' },
      { t: 'បុណ្យភ្ជុំបិណ្ឌ', d: 'ខែកញ្ញា–តុលា · កតញ្ញូតាធម៌ចំពោះបុព្វការីជន' },
      { t: 'បុណ្យអុំទូក អកអំបុក', d: 'ខែវិច្ឆិកា · ដឹងគុណទន្លេ និងទិន្នផលកសិកម្ម' },
    ].forEach((item, i) => {
      const x = 0.7 + i * 3.0;
      s3.addShape('roundRect', { x, y: 1.75, w: 2.65, h: 2.75, fill: { color: 'FEF3C7' }, line: { color: 'D97706', width: 1.5 } });
      s3.addText(item.t, { x: x + 0.15, y: 2.15, w: 2.35, h: 0.75, align: 'center', fontSize: 18, bold: true, color: '78350F', fontFace: KHMER_BODY_FONT });
      s3.addText(item.d, { x: x + 0.15, y: 3.1, w: 2.35, h: 0.95, align: 'center', fontSize: 15, color: '451A03', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s3, `${f} · ទំព័រ 3/5`);

    const s4 = pptx.addSlide();
    s4.background = { color: 'F8FAFC' };
    s4.addText('៣. អត្តសញ្ញាណម្ហូបអាហារខ្មែរដ៏ល្បីល្បាញ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 28, bold: true, color: '1E1B4B', fontFace: KHMER_BODY_FONT });
    s4.addText('• អាម៉ុកត្រី — មុខម្ហូបជាតិរសជាតិគ្រឿង និងខ្ទិះដូងឈ្ងុយ\n• នំបញ្ចុក — អាហារប្រពៃណីប្រជាជនខ្មែរដ៏សម្បូរបែប\n• សម្លកកូរ — មុខម្ហូបសុខភាពផ្សំពីបន្លែធម្មជាតិចម្រុះ', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.6, fontSize: 20, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s4, `${f} · ទំព័រ 4/5`);

    const s5 = pptx.addSlide();
    s5.background = { color: '1E1B4B' };
    s5.addText('សូមគោរពថ្លែងអំណរគុណ! កម្ពុជាស្វាគមន៍', { x: 0.8, y: 2.05, w: 8.4, h: 1.0, align: 'center', fontSize: 34, bold: true, color: 'FEF3C7', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s5, `${f} · ទំព័រ 5/5`, true);
    return pptx;
  }

  if (templateId === 'ppt-training-workshop') {
    const f = 'កម្មវិធីបណ្តុះបណ្តាលជំនាញវិជ្ជាជីវៈផ្លូវការ';
    const s1 = pptx.addSlide();
    s1.background = { color: '0F766E' };
    s1.addText('កម្មវិធីបណ្តុះបណ្តាលជំនាញវិជ្ជាជីវៈការិយាល័យ', { x: 0.8, y: 1.65, w: 8.4, h: 1.0, fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('វាគ្មិន / គ្រូបណ្តុះបណ្តាល៖ [ឈ្មោះ] · កាលបរិច្ឆេទ៖ [ថ្ងៃទី ...]', { x: 0.8, y: 2.9, w: 8.4, h: 0.6, fontSize: 20, color: 'CCFBF1', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s1, `${f} · ទំព័រ 1/5`, true);

    const s2 = pptx.addSlide();
    s2.addText('១. របៀបវារៈវគ្គបណ្តុះបណ្តាល (Agenda)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 27, bold: true, color: '0F766E', fontFace: KHMER_BODY_FONT });
    s2.addTable(
      [
        [
          { text: 'ម៉ោង', options: { bold: true, fill: { color: '0F766E' }, color: 'FFFFFF' } },
          { text: 'ខ្លឹមសារកម្មវិធី', options: { bold: true, fill: { color: '0F766E' }, color: 'FFFFFF' } },
          { text: 'ទម្រង់អនុវត្ត', options: { bold: true, fill: { color: '0F766E' }, color: 'FFFFFF' } },
        ],
        [{ text: '08:30 – 09:00' }, { text: 'បើកកម្មវិធី និងណែនាំគោលបំណង' }, { text: 'បទបង្ហាញ' }],
        [{ text: '09:00 – 10:15' }, { text: 'វិធីសាស្ត្ររៀបចំឯកសារស្តង់ដារ' }, { text: 'មេរៀន & ករណីសិក្សា' }],
        [{ text: '10:30 – 11:30' }, { text: 'សិក្ខាសាលាអនុវត្តផ្ទាល់តាមក្រុម' }, { text: 'Workshop & Q&A' }],
      ],
      { x: 0.7, y: 1.5, w: 8.6, rowH: 0.68, fontSize: 15, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: '99F6E4' } }
    );
    addOfficialPptSlideFooter(s2, `${f} · ទំព័រ 2/5`);

    const s3 = pptx.addSlide();
    s3.addText('២. គោលដៅសមត្ថភាពរំពឹងទុក (Competency Outcomes)', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '0F766E', fontFace: KHMER_BODY_FONT });
    s3.addShape('roundRect', { x: 0.7, y: 1.7, w: 8.6, h: 2.6, fill: { color: 'F0FDFA' }, line: { color: '5EEAD4', width: 1.5 } });
    s3.addText('បន្ទាប់ពីបញ្ចប់វគ្គបណ្តុះបណ្តាល សិក្ខាកាមមានសមត្ថភាពរៀបចំឯកសាររដ្ឋបាល ហិរញ្ញវត្ថុ និងបទបង្ហាញបានត្រឹមត្រូវ រហ័ស និងស្របតាមស្តង់ដារស្ថាប័ន។', {
      x: 1.1, y: 2.35, w: 7.8, h: 1.3, align: 'center', fontSize: 21, color: '134E4A', fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s3, `${f} · ទំព័រ 3/5`);

    const s4 = pptx.addSlide();
    s4.addText('៣. ករណីសិក្សា និងការអនុវត្តផ្ទាល់ (Practicum)', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 26, bold: true, color: '0F766E', fontFace: KHMER_BODY_FONT });
    s4.addText('• បែងចែកក្រុមការងារតាមផ្នែកជំនាញ (៣–៤ នាក់ក្នុង ១ ក្រុម)\n• រៀបចំកញ្ចប់ឯកសារផ្លូវការពេញលេញក្នុងរយៈពេល ៣០ នាទី\n• វាយតម្លៃសមត្ថភាពដើម្បីចេញវិញ្ញាបនបត្របញ្ជាក់ការសិក្សា', {
      x: 0.8, y: 1.65, w: 8.4, h: 2.6, fontSize: 20, color: '1E293B', lineSpacing: 38, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s4, `${f} · ទំព័រ 4/5`);

    const s5 = pptx.addSlide();
    s5.background = { color: '0F766E' };
    s5.addText('សូមអរគុណ & សំណួរ-ចម្លើយ (Q&A)', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s5, `${f} · ទំព័រ 5/5`, true);
    return pptx;
  }

  // ppt-business-plan
  const bpFooter = 'ផែនការអាជីវកម្ម និងវិនិយោគផ្លូវការ · ឆ្នាំ ២០២៦';
  const s1 = pptx.addSlide();
  s1.background = { color: '4C1D95' };
  s1.addText('ផែនការអាជីវកម្ម និងវិនិយោគផ្លូវការ', { x: 0.8, y: 1.7, w: 8.4, h: 1.0, fontSize: 35, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  s1.addText('[ឈ្មោះក្រុមហ៊ុន / គម្រោងវិនិយោគ] · ឆ្នាំ ២០២៦', { x: 0.8, y: 2.95, w: 8.4, h: 0.6, fontSize: 20, color: 'EDE9FE', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s1, `${bpFooter} · ទំព័រ 1/6`, true);

  const s2 = pptx.addSlide();
  s2.addText('១. តម្រូវការទីផ្សារ និងដំណោះស្រាយ', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 27, bold: true, color: '4C1D95', fontFace: KHMER_BODY_FONT });
  s2.addShape('roundRect', { x: 0.7, y: 1.65, w: 4.1, h: 2.8, fill: { color: 'FEF2F2' }, line: { color: 'FECACA', width: 1.5 } });
  s2.addText('បញ្ហាទីផ្សារ', { x: 1.0, y: 1.95, w: 3.5, h: 0.5, fontSize: 22, bold: true, color: 'B91C1C', fontFace: KHMER_BODY_FONT });
  s2.addText('ប្រតិបត្តិការរដ្ឋបាល និងទិន្នន័យយឺតយ៉ាវ ខ្វះស្តង់ដាររួម និងចំណាយខ្ពស់។', { x: 1.0, y: 2.65, w: 3.5, h: 1.3, fontSize: 17, color: '1E293B', fontFace: KHMER_BODY_FONT });
  s2.addShape('roundRect', { x: 5.2, y: 1.65, w: 4.1, h: 2.8, fill: { color: 'F5F3FF' }, line: { color: 'DDD6FE', width: 1.5 } });
  s2.addText('ដំណោះស្រាយរបស់យើង', { x: 5.5, y: 1.95, w: 3.5, h: 0.5, fontSize: 22, bold: true, color: '6D28D9', fontFace: KHMER_BODY_FONT });
  s2.addText('ផ្តល់សេវាកម្មរហ័ស តម្លៃសមរម្យ និងបច្ចេកវិទ្យាទំនើបឆ្លើយតបតម្រូវការស្ថាប័ន។', { x: 5.5, y: 2.65, w: 3.5, h: 1.3, fontSize: 17, color: '1E293B', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s2, `${bpFooter} · ទំព័រ 2/6`);

  const s3 = pptx.addSlide();
  s3.addText('២. គំរូប្រភពចំណូល (Revenue Model)', { x: 0.7, y: 0.45, w: 8.6, h: 0.7, fontSize: 27, bold: true, color: '4C1D95', fontFace: KHMER_BODY_FONT });
  s3.addTable(
    [
      [
        { text: 'កញ្ចប់សេវា', options: { bold: true, fill: { color: '6D28D9' }, color: 'FFFFFF' } },
        { text: 'តម្លៃប្រចាំខែ', options: { bold: true, fill: { color: '6D28D9' }, color: 'FFFFFF' } },
        { text: 'អតិថិជនគោលដៅ', options: { bold: true, fill: { color: '6D28D9' }, color: 'FFFFFF' } },
      ],
      [{ text: 'Standard' }, { text: '$35 / ខែ' }, { text: 'អាជីវកម្មខ្នាតតូច & ការិយាល័យ' }],
      [{ text: 'Business Pro' }, { text: '$95 / ខែ' }, { text: 'សហគ្រាសធុនមធ្យម' }],
      [{ text: 'Enterprise' }, { text: '$250 / ខែ' }, { text: 'ស្ថាប័ន & ក្រុមហ៊ុនធំ' }],
    ],
    { x: 0.7, y: 1.65, w: 8.6, rowH: 0.65, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'DDD6FE' } }
  );
  addOfficialPptSlideFooter(s3, `${bpFooter} · ទំព័រ 3/6`);

  const s4 = pptx.addSlide();
  s4.addText('៣. ការព្យាករណ៍កំណើនចំណូល (Q1 – Q4)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '4C1D95', fontFace: KHMER_BODY_FONT });
  s4.addChart(
    pptx.ChartType.bar,
    [{ name: 'Revenue ($)', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [4500, 7800, 12400, 18900] }],
    { x: 0.9, y: 1.35, w: 8.2, h: 3.6, chartColors: ['6D28D9'], showLegend: false, showValue: true }
  );
  addOfficialPptSlideFooter(s4, `${bpFooter} · ទំព័រ 4/6`);

  const s5 = pptx.addSlide();
  s5.addText('៤. សង្ខេបតម្រូវការដើមទុន និងការបែងចែក (Use of Funds)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 24, bold: true, color: '4C1D95', fontFace: KHMER_BODY_FONT });
  [
    { v: '$50,000', l: 'ទុនវិនិយោគស្នើសុំ' },
    { v: '18 ខែ', l: 'ចំណុចរួចដើម (Break-even)' },
    { v: '32%', l: 'អត្រាចំណេញរំពឹងទុក' },
  ].forEach((m, i) => {
    const x = 0.7 + i * 3.0;
    s5.addShape('roundRect', { x, y: 1.85, w: 2.65, h: 2.25, fill: { color: 'F5F3FF' }, line: { color: '7C3AED', width: 1.5 } });
    s5.addText(m.v, { x, y: 2.2, w: 2.65, h: 0.8, align: 'center', fontSize: 28, bold: true, color: '5B21B6' });
    s5.addText(m.l, { x, y: 3.1, w: 2.65, h: 0.55, align: 'center', fontSize: 15, color: '3B0764', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s5, `${bpFooter} · ទំព័រ 5/6`);

  const s6 = pptx.addSlide();
  s6.background = { color: '4C1D95' };
  s6.addText('សូមអរគុណ & ពិភាក្សាវិនិយោគ!', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s6, `${bpFooter} · ទំព័រ 6/6`, true);
  return pptx;
}

// ── Custom User-Built Template Generators ────────────────────────────────────

export function parseCustomLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function buildCustomWordDoc(input: CustomOfficeDocInput): Document {
  const lines = parseCustomLines(input.itemsText);
  const bodyLines = lines.length > 0 ? lines : ['សរសេរខ្លឹមសារ ឬកថាខណ្ឌរបស់អ្នកនៅទីនេះ។'];
  const style = input.layoutStyle || 'paragraph';

  if (style === 'official_letter') {
    return new Document({
      ...getOfficialWordDocMeta(input.title.trim() || 'លិខិតផ្លូវការ', 'Custom Official Cambodian Document'),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1020, right: 1020, bottom: 980, left: 1080 },
            },
          },
          footers: { default: makeOfficialPageFooter(input.title.trim() || 'លិខិតរដ្ឋបាលផ្លូវការ') },
          children: [
            ...makeOfficialRoyalMotto(180),
            new Paragraph({
              spacing: { after: 30 },
              children: [
                new TextRun({
                  text: input.author.trim() || '[ឈ្មោះស្ថាប័ន / សាលារៀន / អង្គភាព]',
                  font: KHMER_TITLE_FONT,
                  size: 22,
                  color: input.themeColor,
                }),
              ],
            }),
            new Paragraph({
              spacing: { after: 200 },
              children: [new TextRun({ text: 'លេខ៖ ............ / ២៦', font: KHMER_BODY_FONT, size: 20, color: '334155' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 220 },
              children: [
                new TextRun({
                  text: input.title.trim() || 'សេចក្តីជូនដំណឹងផ្លូវការ',
                  font: KHMER_TITLE_FONT,
                  size: 32,
                  bold: true,
                  color: input.themeColor,
                }),
              ],
            }),
            ...bodyLines.map(
              (line) =>
                new Paragraph({
                  alignment: AlignmentType.BOTH,
                  indent: { firstLine: 560 },
                  spacing: { line: 340, after: 140 },
                  children: [new TextRun({ text: line, font: KHMER_BODY_FONT, size: 21 })],
                })
            ),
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
              children: [new TextRun({ text: '[ហត្ថលេខា ត្រា និងឈ្មោះ]', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
            }),
          ],
        },
      ],
    });
  }

  const bodyChildren =
    style === 'table'
      ? [
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: ['ល.រ', 'បរិយាយ / ខ្លឹមសារ'].map(
                  (h, i) =>
                    new TableCell({
                      width: { size: i === 0 ? 12 : 88, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: input.themeColor, color: 'auto' },
                      children: [
                        new Paragraph({
                          alignment: i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT,
                          spacing: { before: 80, after: 80 },
                          children: [new TextRun({ text: h, font: KHMER_BODY_FONT, bold: true, size: 20, color: 'FFFFFF' })],
                        }),
                      ],
                    })
                ),
              }),
              ...bodyLines.map(
                (line, idx) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 12, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 70, after: 70 },
                            children: [new TextRun({ text: String(idx + 1), font: KHMER_BODY_FONT, size: 20 })],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 88, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.CLEAR, fill: idx % 2 === 1 ? 'F8FAFC' : 'FFFFFF', color: 'auto' },
                        children: [
                          new Paragraph({
                            spacing: { before: 70, after: 70 },
                            children: [new TextRun({ text: line, font: KHMER_BODY_FONT, size: 20 })],
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            ],
          }),
        ]
      : bodyLines.map(
          (line) =>
            new Paragraph({
              alignment: style === 'bullets' ? AlignmentType.LEFT : AlignmentType.BOTH,
              bullet: style === 'bullets' ? { level: 0 } : undefined,
              spacing: { line: 340, after: style === 'bullets' ? 90 : 140 },
              children: [new TextRun({ text: line, font: KHMER_BODY_FONT, size: 22 })],
            })
        );

  return new Document({
    ...getOfficialWordDocMeta(input.title.trim() || 'ឯកសារផ្លូវការ', 'Custom Official Word Document'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
          },
        },
        footers: { default: makeOfficialPageFooter(input.title.trim() || 'ឯកសារការិយាល័យផ្លូវការ') },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: input.title || 'ឯកសារការិយាល័យផ្លូវការ',
                font: KHMER_TITLE_FONT,
                size: 34,
                bold: true,
                color: input.themeColor,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 280 },
            border: {
              bottom: { style: BorderStyle.SINGLE, size: 12, color: input.themeColor, space: 8 },
            },
            children: [
              new TextRun({
                text: input.author ? `រៀបចំដោយ / ស្ថាប័ន៖ ${input.author}` : 'ឯកសារផ្លូវការ · រាជធានីភ្នំពេញ',
                font: KHMER_BODY_FONT,
                size: 20,
                color: '475569',
              }),
            ],
          }),
          ...bodyChildren,
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 320, after: 40 },
            children: [new TextRun({ text: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 19, color: '475569' })],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: `ហត្ថលេខាអ្នករៀបចំ៖ ${input.author || '[ឈ្មោះពេញ]'}`, font: KHMER_BODY_FONT, bold: true, size: 20 })],
          }),
        ],
      },
    ],
  });
}

export function buildCustomExcelWorkbook(input: CustomOfficeDocInput): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  const lines = parseCustomLines(input.itemsText);
  const style = input.layoutStyle || 'summary';

  if (style === 'budget') {
    const parsedRows = (
      lines.length > 0 ? lines : ['ប្រាក់ខែ, ចំណូល, 450', 'ថ្លៃផ្ទះ, ចំណាយ, 120', 'អាហារ, ចំណាយ, 80']
    ).map((line, i) => {
      const parts = line.split(',').map((p) => p.trim());
      const label = parts[0] || `ធាតុទី ${i + 1}`;
      const category = parts.length >= 3 ? parts[1] : 'ចំណាយ';
      const rawNum = parts.length >= 3 ? Number(parts[2]) : parts.length === 2 ? Number(parts[1]) : NaN;
      return [i + 1, label, category, Number.isFinite(rawNum) ? rawNum : 0];
    });
    const data: (string | number)[][] = [
      [input.title || 'តារាងចំណូល-ចំណាយប្រចាំខែផ្លូវការ'],
      [input.author ? `អ្នករៀបចំ៖ ${input.author}` : 'ឯកសារការិយាល័យផ្លូវការ'],
      ['ល.រ', 'បរិយាយ', 'ប្រភេទ', 'ទឹកប្រាក់ ($)'],
      ...parsedRows,
    ];
    const lastDataRow = 3 + parsedRows.length;
    const ws = XLSX.utils.aoa_to_sheet(data);
    for (let r = 4; r <= lastDataRow; r++) {
      if (ws[`D${r}`]) ws[`D${r}`].z = '$#,##0.00';
    }
    ws[`C${lastDataRow + 2}`] = { t: 's', v: 'ចំណូលសរុប' };
    ws[`D${lastDataRow + 2}`] = { t: 'n', f: `SUMIF(C4:C${lastDataRow},"ចំណូល",D4:D${lastDataRow})`, z: '$#,##0.00' };
    ws[`C${lastDataRow + 3}`] = { t: 's', v: 'ចំណាយសរុប' };
    ws[`D${lastDataRow + 3}`] = { t: 'n', f: `SUMIF(C4:C${lastDataRow},"ចំណាយ",D4:D${lastDataRow})`, z: '$#,##0.00' };
    ws[`C${lastDataRow + 4}`] = { t: 's', v: 'សមតុល្យនៅសល់' };
    ws[`D${lastDataRow + 4}`] = { t: 'n', f: `D${lastDataRow + 2}-D${lastDataRow + 3}`, z: '$#,##0.00' };
    ws[`A${lastDataRow + 6}`] = { t: 's', v: `រៀបចំដោយ៖ ${input.author || '[ឈ្មោះអ្នករៀបចំ]'}` };
    ws[`C${lastDataRow + 6}`] = { t: 's', v: 'អនុម័តដោយ៖ [ប្រធានស្ថាប័ន]' };
    ws['!ref'] = `A1:D${lastDataRow + 6}`;
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
    ];
    ws['!cols'] = [{ wch: 7 }, { wch: 28 }, { wch: 16 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws, 'ថវិកា');
    return wb;
  }

  const parsedRows = (lines.length > 0 ? lines : ['សៀវភៅ, 10', 'ប៊ិក, 5', 'ក្រដាស A4, 12']).map((line, i) => {
    const parts = line.split(',').map((p) => p.trim());
    const label = parts[0] || `ធាតុទី ${i + 1}`;
    const num = parts.length > 1 ? Number(parts[1]) : NaN;
    return [i + 1, label, Number.isFinite(num) ? num : 0];
  });

  const data: (string | number)[][] = [
    [input.title || 'តារាងទិន្នន័យការិយាល័យផ្លូវការ'],
    [input.author ? `អ្នករៀបចំ៖ ${input.author}` : 'ឯកសារការិយាល័យផ្លូវការ'],
    ['ល.រ', 'បរិយាយ / ឈ្មោះ', 'ចំនួន / តម្លៃ'],
    ...parsedRows,
  ];
  const lastDataRow = 3 + parsedRows.length;
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws[`B${lastDataRow + 2}`] = { t: 's', v: 'សរុប (SUM)' };
  ws[`C${lastDataRow + 2}`] = { t: 'n', f: `SUM(C4:C${lastDataRow})` };
  ws[`B${lastDataRow + 3}`] = { t: 's', v: 'មធ្យមភាគ (AVERAGE)' };
  ws[`C${lastDataRow + 3}`] = { t: 'n', f: `ROUND(AVERAGE(C4:C${lastDataRow}),2)` };
  ws[`A${lastDataRow + 5}`] = { t: 's', v: `រៀបចំដោយ៖ ${input.author || '[ឈ្មោះអ្នករៀបចំ]'}` };
  ws[`C${lastDataRow + 5}`] = { t: 's', v: 'អនុម័តដោយ៖ [ប្រធានផ្នែក]' };
  ws['!ref'] = `A1:C${lastDataRow + 5}`;
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
  ];
  ws['!cols'] = [{ wch: 8 }, { wch: 30 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  return wb;
}

export function buildCustomPowerPointDeck(input: CustomOfficeDocInput): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = input.author || 'RLC Training Center';
  const title = input.title || 'បទបង្ហាញផ្លូវការ';
  const bullets = parseCustomLines(input.itemsText);
  const points = bullets.length > 0 ? bullets : ['ចំណុចសំខាន់ទី ១', 'ចំណុចសំខាន់ទី ២', 'ចំណុចសំខាន់ទី ៣'];
  const style = input.layoutStyle || 'single';
  const totalSlides = style === 'multi' ? Math.min(points.length, 8) + 2 : 3;

  // Slide 1: Cover
  const s1 = pptx.addSlide();
  s1.background = { color: input.themeColor };
  s1.addText(title, {
    x: 0.8, y: 1.75, w: 8.4, h: 1.2,
    fontSize: 36, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT,
  });
  s1.addText(input.author ? `បទបង្ហាញដោយ៖ ${input.author}` : 'បទបង្ហាញផ្លូវការ · ស្តង់ដារការិយាល័យ', {
    x: 0.8, y: 3.15, w: 8.4, h: 0.65,
    fontSize: 20, color: 'F1F5F9', fontFace: KHMER_BODY_FONT,
  });
  addOfficialPptSlideFooter(s1, `${title} · ទំព័រ 1/${totalSlides}`, true);

  if (style === 'multi') {
    const sliced = points.slice(0, 8);
    sliced.forEach((p, idx) => {
      const slide = pptx.addSlide();
      slide.background = { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' };
      slide.addShape('rect', { x: 0, y: 0, w: 0.25, h: 5.625, fill: { color: input.themeColor } });
      slide.addText(`0${idx + 1}`, {
        x: 0.75, y: 0.55, w: 1.6, h: 0.6,
        fontSize: 22, bold: true, color: input.themeColor,
      });
      slide.addText(p, {
        x: 0.75, y: 1.65, w: 8.4, h: 2.8,
        fontSize: 28, bold: true, color: '0F172A', lineSpacing: 44, fontFace: KHMER_BODY_FONT,
      });
      addOfficialPptSlideFooter(slide, `${title} · ទំព័រ ${idx + 2}/${totalSlides}`);
    });
  } else {
    const s2 = pptx.addSlide();
    s2.background = { color: 'FFFFFF' };
    s2.addText('ខ្លឹមសារសំខាន់ៗ', {
      x: 0.7, y: 0.5, w: 8.6, h: 0.7,
      fontSize: 28, bold: true, color: input.themeColor, fontFace: KHMER_BODY_FONT,
    });
    s2.addText(
      points.map((p, idx) => ({
        text: `${p}${idx < points.length - 1 ? '\n' : ''}`,
        options: { bullet: true },
      })),
      { x: 0.8, y: 1.55, w: 8.4, h: 3.4, fontSize: 20, color: '1E293B', lineSpacing: 34, fontFace: KHMER_BODY_FONT }
    );
    addOfficialPptSlideFooter(s2, `${title} · ទំព័រ 2/3`);
  }

  // Final Slide: Thank You
  const sEnd = pptx.addSlide();
  sEnd.background = { color: input.themeColor };
  sEnd.addText('សូមគោរពថ្លែងអំណរគុណ!', {
    x: 0.8, y: 2.2, w: 8.4, h: 1.0,
    align: 'center', fontSize: 36, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT,
  });
  addOfficialPptSlideFooter(sEnd, `${title} · ទំព័រ ${totalSlides}/${totalSlides}`, true);
  return pptx;
}

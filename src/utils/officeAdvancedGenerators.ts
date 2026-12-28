import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  PageBreak,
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
import {
  addOfficialPptSlideFooter,
  getOfficialWordDocMeta,
  makeOfficialPageFooter,
  makeOfficialRoyalMotto,
} from './officeOfficialPolish';

const KHMER_BODY_FONT = 'Khmer OS Siemreap';
const KHMER_TITLE_FONT = 'Khmer OS Muol Light';

// ── Advanced Word Templates (.docx) ──────────────────────────────────────────

export function buildAdvancedWordDoc(templateId: string): Document {
  if (templateId === 'word-thesis-report') {
    return new Document({
      ...getOfficialWordDocMeta('សារណាស្រាវជ្រាវ និងរបាយការណ៍បច្ចេកទេស', 'Academic Thesis & Technical Report'),
      sections: [
        {
          properties: {
            titlePage: true,
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1200, right: 1080, bottom: 1120, left: 1200 },
            },
          },
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1', space: 4 } },
                  children: [
                    new TextRun({
                      text: 'សារណាស្រាវជ្រាវ · ឆ្នាំសិក្សា ២០២៦',
                      font: KHMER_BODY_FONT,
                      size: 17,
                      color: '64748B',
                    }),
                  ],
                }),
              ],
            }),
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  border: { top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1', space: 4 } },
                  children: [
                    new TextRun({ text: 'ទំព័រ ', font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                    new TextRun({ children: [PageNumber.CURRENT], font: KHMER_BODY_FONT, size: 17, color: '1E293B', bold: true }),
                    new TextRun({ text: ' / ', font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                    new TextRun({ children: [PageNumber.TOTAL_PAGES], font: KHMER_BODY_FONT, size: 17, color: '64748B' }),
                  ],
                }),
              ],
            }),
          },
          children: [
            ...makeOfficialRoyalMotto(280),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 400, after: 140 },
              children: [
                new TextRun({
                  text: '[ឈ្មោះក្រសួង / សាកលវិទ្យាល័យ / វិទ្យាស្ថានស្រាវជ្រាវ]',
                  font: KHMER_TITLE_FONT,
                  size: 28,
                  color: '1D4ED8',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 900 },
              children: [
                new TextRun({
                  text: 'នាយកដ្ឋាន / មហាវិទ្យាល័យ [ឈ្មោះផ្នែក] · ជំនាញ [ឈ្មោះជំនាញ]',
                  font: KHMER_BODY_FONT,
                  size: 22,
                  color: '475569',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 180 },
              children: [
                new TextRun({
                  text: 'របាយការណ៍ស្រាវជ្រាវ និងបច្ចេកទេសផ្លូវការ',
                  font: KHMER_TITLE_FONT,
                  size: 38,
                  bold: true,
                  color: '0F172A',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 1800 },
              children: [
                new TextRun({
                  text: 'ប្រធានបទ៖ «ការអភិវឌ្ឍជំនាញឌីជីថល និងប្រព័ន្ធការងារការិយាល័យទំនើបនៅកម្ពុជា»',
                  font: KHMER_BODY_FONT,
                  size: 23,
                  color: '1E3A8A',
                  bold: true,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [new TextRun({ text: 'រៀបរៀង និងស្រាវជ្រាវដោយ៖ [ឈ្មោះអ្នកនិពន្ធ / ក្រុមបច្ចេកទេស]', font: KHMER_BODY_FONT, size: 22, bold: true })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 80 },
              children: [new TextRun({ text: 'ត្រួតពិនិត្យដោយ៖ [ឈ្មោះប្រធានផ្នែក / សាស្ត្រាចារ្យណែនាំ]', font: KHMER_BODY_FONT, size: 21 })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: 'រាជធានីភ្នំពេញ · ឆ្នាំ ២០២៦', font: KHMER_BODY_FONT, size: 20, color: '64748B' }),
                new PageBreak(),
              ],
            }),
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { after: 120 },
              children: [new TextRun({ text: 'សេចក្តីសង្ខេបប្រតិបត្តិ (Executive Summary)', font: KHMER_TITLE_FONT, size: 26, color: '1D4ED8' })],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 340, after: 240 },
              indent: { firstLine: 640 },
              children: [
                new TextRun({
                  text: 'របាយការណ៍បច្ចេកទេសនេះសិក្សា និងវិភាគពីប្រសិទ្ធភាពនៃការប្រើប្រាស់ស្តង់ដារឯកសារខ្មែរយូនីកូដ និងកម្មវិធីការិយាល័យ (Word, Excel, PowerPoint) ក្នុងការបង្កើនផលិតភាពរដ្ឋបាល សុក្រឹតភាពហិរញ្ញវត្ថុ និងអភិបាលកិច្ចឌីជីថលនៅតាមស្ថាប័នសាធារណៈ និងក្រុមហ៊ុនឯកជននៅកម្ពុជា។',
                  font: KHMER_BODY_FONT,
                  size: 21,
                }),
              ],
            }),
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 200, after: 100 },
              children: [new TextRun({ text: 'ជំពូកទី ១៖ សេចក្តីផ្តើម', font: KHMER_TITLE_FONT, size: 26, color: '1D4ED8' })],
            }),
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 120, after: 60 },
              children: [new TextRun({ text: '១.១ លំនាំបញ្ហា', font: KHMER_BODY_FONT, bold: true, size: 22, color: '0F172A' })],
            }),
            new Paragraph({
              spacing: { line: 320, after: 120 },
              children: [new TextRun({ text: '[រៀបរាប់ពីស្ថានភាពបច្ចុប្បន្ន និងមូលហេតុដែលនាំឱ្យមានការស្រាវជ្រាវនេះ]', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              heading: HeadingLevel.HEADING_3,
              spacing: { before: 80, after: 60 },
              children: [new TextRun({ text: '១.១.១ វិសាលភាព និងដែនកំណត់', font: KHMER_BODY_FONT, bold: true, size: 20, color: '334155' })],
            }),
            new Paragraph({
              spacing: { line: 320, after: 200 },
              children: [new TextRun({ text: '[បញ្ជាក់ទីតាំង ពេលវេលា និងក្រុមគោលដៅនៃការប្រមូលទិន្នន័យ]', font: KHMER_BODY_FONT, size: 20 })],
            }),
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 220, after: 120 },
              children: [new TextRun({ text: 'ជំពូកទី ២៖ តារាងវិភាគឯកសារយោង (Literature Matrix)', font: KHMER_TITLE_FONT, size: 26, color: '1D4ED8' })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: ['អ្នកនិពន្ធ / ឆ្នាំ', 'វិធីសាស្ត្រ', 'រកឃើញសំខាន់ៗ'].map(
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
                ...[
                  ['[Sokha, 2024]', 'Survey (n=150)', 'ជំនាញ Excel កាត់បន្ថយពេលធ្វើរបាយការណ៍ 35%'],
                  ['[Dara, 2025]', 'Case Study', 'ការហ្វឹកហាត់ NiDA ជួយបង្កើនល្បឿនវាយអក្សរខ្មែរ 2×'],
                ].map(
                  (row) =>
                    new TableRow({
                      children: row.map(
                        (v) =>
                          new TableCell({
                            children: [
                              new Paragraph({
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
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 280, after: 100 },
              children: [new TextRun({ text: 'ឯកសារយោង (References — APA Style)', font: KHMER_TITLE_FONT, size: 24, color: '1D4ED8' })],
            }),
            ...[
              'Author, A. (2025). Digital Literacy in Cambodian Higher Education. Phnom Penh Press.',
              'Ministry of Education, Youth and Sport. (2026). ICT Competency Framework for Students.',
            ].map(
              (ref) =>
                new Paragraph({
                  indent: { left: 720, hanging: 360 },
                  spacing: { after: 80, line: 280 },
                  children: [new TextRun({ text: ref, font: 'Arial', size: 19 })],
                })
            ),
          ],
        },
      ],
    });
  }

  // word-mail-merge-contract
  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  };

  return new Document({
    ...getOfficialWordDocMeta('កិច្ចសន្យាការងារផ្លូវការ (Employment Contract)', 'Official Cambodian Labor Contract Template'),
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 940, right: 980, bottom: 940, left: 1020 },
          },
        },
        footers: { default: makeOfficialPageFooter('កិច្ចសន្យាការងារផ្លូវការ') },
        children: [
          ...makeOfficialRoyalMotto(140),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [new TextRun({ text: 'កិច្ចសន្យាការងារ (EMPLOYMENT CONTRACT)', font: KHMER_TITLE_FONT, size: 30, bold: true, color: '0F172A' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '1D4ED8', space: 8 } },
            children: [
              new TextRun({
                text: 'លេខកិច្ចសន្យា៖ «CONTRACT_ID»   ·   ថ្ងៃចុះហត្ថលេខា៖ «START_DATE»',
                font: KHMER_BODY_FONT,
                size: 19,
                color: '1D4ED8',
                bold: true,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              ['តំណាងនិយោជក (ភាគី ក)', '[ឈ្មោះក្រុមហ៊ុន / អង្គភាព] · តំណាងដោយ [ឈ្មោះនាយក]'],
              ['ឈ្មោះនិយោជិត (ភាគី ខ)', '«FULL_NAME» · អត្តសញ្ញាណប័ណ្ណ៖ «ID_NUMBER»'],
              ['តួនាទី & នាយកដ្ឋាន', '«POSITION» · ផ្នែក «DEPARTMENT»'],
              ['ប្រាក់បៀវត្សរ៍គោលប្រចាំខែ', '«SALARY» USD (បើកជូនរៀងរាល់ចុងខែ)'],
              ['ថ្ងៃចាប់ផ្តើម & កិច្ចសន្យា', 'ចាប់ពីថ្ងៃ «START_DATE» · រយៈពេលកំណត់ [១២] ខែ (សាកល្បង ៣ ខែ)'],
            ].map(
              ([k, v]) =>
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 38, type: WidthType.PERCENTAGE },
                      shading: { type: ShadingType.CLEAR, fill: 'EFF6FF', color: 'auto' },
                      children: [
                        new Paragraph({
                          spacing: { before: 55, after: 55 },
                          children: [new TextRun({ text: k, font: KHMER_BODY_FONT, bold: true, size: 19, color: '1E3A8A' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 62, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          spacing: { before: 55, after: 55 },
                          children: [new TextRun({ text: v, font: KHMER_BODY_FONT, bold: true, size: 19, color: '0F172A' })],
                        }),
                      ],
                    }),
                  ],
                })
            ),
          }),
          ...[
            { t: 'ប្រការ ១៖ តួនាទី និងទីកន្លែងបំពេញការងារ', b: 'និយោជិត «FULL_NAME» ព្រមព្រៀងបំពេញការងារជា «POSITION» នៅផ្នែក «DEPARTMENT» ដោយគោរពតាមបទបញ្ជាផ្ទៃក្នុង និងក្រមសីលធម៌វិជ្ជាជីវៈរបស់ស្ថាប័ន។' },
            { t: 'ប្រការ ២៖ ប្រាក់បៀវត្សរ៍ និងរបបសន្តិសុខសង្គម (ប.ស.ស)', b: 'និយោជកនឹងបើកប្រាក់បៀវត្សរ៍ចំនួន «SALARY» USD ប្រចាំខែ រួមទាំងអត្ថប្រយោជន៍ ប.ស.ស និងការកាត់ពន្ធលើប្រាក់បៀវត្សរ៍ស្របតាមច្បាប់ស្តីពីការងារនៃព្រះរាជាណាចក្រកម្ពុជា។' },
            { t: 'ប្រការ ៣៖ ម៉ោងធ្វើការ និងច្បាប់ឈប់សម្រាក', b: 'ម៉ោងធ្វើការផ្លូវការគឺ ០៨:០០ ព្រឹក – ១៧:០០ ល្ងាច (ច័ន្ទ – សៅរ៍ ឬ ៤៨ ម៉ោង/សប្តាហ៍) និងទទួលបានច្បាប់ឈប់សម្រាកប្រចាំឆ្នាំ ១៨ ថ្ងៃក្នុង ១ ឆ្នាំ។' },
            { t: 'ប្រការ ៤៖ ការរក្សាការសម្ងាត់វិជ្ជាជីវៈ', b: 'និយោជិតត្រូវរក្សាការសម្ងាត់ព័ត៌មានហិរញ្ញវត្ថុ អតិថិជន និងឯកសារផ្ទៃក្នុងរបស់ក្រុមហ៊ុនទាំងក្នុងអំឡុងពេលបម្រើការងារ និងក្រោយពេលបញ្ចប់កិច្ចសន្យា។' },
            { t: 'ប្រការ ៥៖ ការបញ្ចប់កិច្ចសន្យា និងអានុភាពច្បាប់', b: 'ភាគីណាមួយដែលមានបំណងបញ្ចប់កិច្ចសន្យាត្រូវជូនដំណឹងជាលាយលក្ខណ៍អក្សរតាមរយៈពេលកំណត់នៃច្បាប់ការងារ។ កិច្ចសន្យានេះធ្វើជា ០២ ច្បាប់មានតម្លៃស្មើគ្នា។' },
          ].map((c) => [
            new Paragraph({
              heading: HeadingLevel.HEADING_3,
              spacing: { before: 150, after: 40 },
              children: [new TextRun({ text: c.t, font: KHMER_BODY_FONT, bold: true, size: 20, color: '1E3A8A' })],
            }),
            new Paragraph({
              alignment: AlignmentType.BOTH,
              spacing: { line: 310, after: 50 },
              children: [new TextRun({ text: c.b, font: KHMER_BODY_FONT, size: 19 })],
            }),
          ]).flat(),
          new Paragraph({ spacing: { before: 200 }, children: [] }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: ['តំណាងនិយោជក (ហត្ថលេខា & ត្រា)', 'សាក្សី (HR Witness)', 'និយោជិត (ស្នាមមេដៃ & ហត្ថលេខា)'].map(
                  (lbl) =>
                    new TableCell({
                      width: { size: 33.3, type: WidthType.PERCENTAGE },
                      borders: noBorder,
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 480 },
                          children: [new TextRun({ text: lbl, font: KHMER_BODY_FONT, bold: true, size: 18 })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: '[ឈ្មោះពេញ]', font: KHMER_BODY_FONT, size: 18, color: '64748B' })],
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

// ── Advanced Excel Templates (.xlsx multi-sheet + advanced formulas) ─────────

export function buildAdvancedExcelWorkbook(templateId: string): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  if (templateId === 'excel-dashboard-pro') {
    // Sheet 1: Lookup table (cost & margin)
    const catalog: (string | number)[][] = [
      ['កូដ', 'ផលិតផល', 'តម្លៃលក់ ($)', 'ថ្លៃដើម ($)', 'ចំណេញរាយ ($)'],
      ['A1', 'កុំព្យូទ័រយួរដៃ', 650, 520, 0],
      ['A2', 'ម៉ូនីទ័រ 24"', 165, 120, 0],
      ['A3', 'ក្តាចុចមេកានិច', 48, 28, 0],
      ['A4', 'កណ្តុរ Wireless', 22, 11, 0],
      ['A5', 'ម៉ាស៊ីនព្រីន Laser', 210, 155, 0],
    ];
    const wsCat = XLSX.utils.aoa_to_sheet(catalog);
    for (let r = 2; r <= 6; r++) {
      wsCat[`C${r}`].z = '$#,##0.00';
      wsCat[`D${r}`].z = '$#,##0.00';
      wsCat[`E${r}`] = { t: 'n', f: `C${r}-D${r}`, z: '$#,##0.00' };
    }
    wsCat['!cols'] = [{ wch: 8 }, { wch: 24 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsCat, 'Lookup_Table');

    // Sheet 2: 18 Raw Sales Transactions
    const tx: (string | number)[][] = [
      ['កាលបរិច្ឆេទ', 'តំបន់', 'បណ្តាញលក់', 'កូដ', 'ផលិតផល', 'ចំនួន', 'ចំណូល ($)', 'ប្រាក់ចំណេញ ($)'],
      ['2026-10-02', 'ភ្នំពេញ', 'Online', 'A1', '', 3, 0, 0],
      ['2026-10-05', 'សៀមរាប', 'Store', 'A2', '', 4, 0, 0],
      ['2026-10-08', 'ភ្នំពេញ', 'Store', 'A3', '', 8, 0, 0],
      ['2026-10-12', 'បាត់ដំបង', 'Online', 'A4', '', 12, 0, 0],
      ['2026-10-15', 'ភ្នំពេញ', 'Online', 'A5', '', 2, 0, 0],
      ['2026-10-19', 'សៀមរាប', 'Online', 'A1', '', 2, 0, 0],
      ['2026-10-22', 'ភ្នំពេញ', 'Store', 'A2', '', 5, 0, 0],
      ['2026-10-26', 'បាត់ដំបង', 'Store', 'A3', '', 6, 0, 0],
      ['2026-11-01', 'ភ្នំពេញ', 'Online', 'A1', '', 4, 0, 0],
      ['2026-11-04', 'សៀមរាប', 'Store', 'A4', '', 15, 0, 0],
      ['2026-11-09', 'បាត់ដំបង', 'Online', 'A5', '', 3, 0, 0],
      ['2026-11-14', 'ភ្នំពេញ', 'Store', 'A3', '', 10, 0, 0],
      ['2026-11-18', 'សៀមរាប', 'Online', 'A2', '', 3, 0, 0],
      ['2026-11-23', 'ភ្នំពេញ', 'Online', 'A4', '', 20, 0, 0],
      ['2026-12-01', 'ភ្នំពេញ', 'Store', 'A1', '', 5, 0, 0],
      ['2026-12-05', 'បាត់ដំបង', 'Store', 'A2', '', 4, 0, 0],
      ['2026-12-10', 'សៀមរាប', 'Online', 'A5', '', 2, 0, 0],
      ['2026-12-15', 'ភ្នំពេញ', 'Online', 'A3', '', 11, 0, 0],
    ];
    const wsTx = XLSX.utils.aoa_to_sheet(tx);
    for (let r = 2; r <= 19; r++) {
      wsTx[`E${r}`] = { t: 's', f: `INDEX(Lookup_Table!$B$2:$B$6,MATCH(D${r},Lookup_Table!$A$2:$A$6,0))` };
      wsTx[`G${r}`] = { t: 'n', f: `F${r}*INDEX(Lookup_Table!$C$2:$C$6,MATCH(D${r},Lookup_Table!$A$2:$A$6,0))`, z: '$#,##0.00' };
      wsTx[`H${r}`] = { t: 'n', f: `F${r}*INDEX(Lookup_Table!$E$2:$E$6,MATCH(D${r},Lookup_Table!$A$2:$A$6,0))`, z: '$#,##0.00' };
    }
    wsTx['!cols'] = [{ wch: 13 }, { wch: 12 }, { wch: 12 }, { wch: 7 }, { wch: 22 }, { wch: 9 }, { wch: 14 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, wsTx, 'ទិន្នន័យលក់');

    // Sheet 3: Executive Dashboard (SUMIFS, COUNTIFS, AVERAGEIFS, INDEX/MATCH)
    const dash: (string | number)[][] = [
      ['Executive Sales Dashboard (SUMIFS, COUNTIFS, INDEX/MATCH)'],
      [],
      ['តំបន់', 'ចំណូល Online ($)', 'ចំណូល Store ($)', 'ចំនួនប្រតិបត្តិការ', 'មធ្យម/វិក្កយបត្រ', 'ប្រាក់ចំណេញសរុប ($)'],
      ['ភ្នំពេញ', 0, 0, 0, 0, 0],
      ['សៀមរាប', 0, 0, 0, 0, 0],
      ['បាត់ដំបង', 0, 0, 0, 0, 0],
      ['សរុបរួម', 0, 0, 0, 0, 0],
      [],
      ['សង្ខេប KPI ស្នូល', 'លទ្ធផល'],
      ['ចំណូលសរុបទាំងអស់ ($)', 0],
      ['ប្រាក់ចំណេញសុទ្ធ ($)', 0],
      ['អត្រាចំណេញមធ្យម (Margin %)', 0],
      ['ផលិតផលចំណូលខ្ពស់បំផុត (INDEX/MATCH)', ''],
    ];
    const wsDash = XLSX.utils.aoa_to_sheet(dash);
    for (let r = 4; r <= 6; r++) {
      wsDash[`B${r}`] = { t: 'n', f: `SUMIFS('ទិន្នន័យលក់'!$G$2:$G$19,'ទិន្នន័យលក់'!$B$2:$B$19,A${r},'ទិន្នន័យលក់'!$C$2:$C$19,"Online")`, z: '$#,##0.00' };
      wsDash[`C${r}`] = { t: 'n', f: `SUMIFS('ទិន្នន័យលក់'!$G$2:$G$19,'ទិន្នន័យលក់'!$B$2:$B$19,A${r},'ទិន្នន័យលក់'!$C$2:$C$19,"Store")`, z: '$#,##0.00' };
      wsDash[`D${r}`] = { t: 'n', f: `COUNTIFS('ទិន្នន័យលក់'!$B$2:$B$19,A${r})` };
      wsDash[`E${r}`] = { t: 'n', f: `AVERAGEIFS('ទិន្នន័យលក់'!$G$2:$G$19,'ទិន្នន័យលក់'!$B$2:$B$19,A${r})`, z: '$#,##0.00' };
      wsDash[`F${r}`] = { t: 'n', f: `SUMIFS('ទិន្នន័យលក់'!$H$2:$H$19,'ទិន្នន័យលក់'!$B$2:$B$19,A${r})`, z: '$#,##0.00' };
    }
    wsDash['B7'] = { t: 'n', f: 'SUM(B4:B6)', z: '$#,##0.00' };
    wsDash['C7'] = { t: 'n', f: 'SUM(C4:C6)', z: '$#,##0.00' };
    wsDash['D7'] = { t: 'n', f: 'SUM(D4:D6)' };
    wsDash['E7'] = { t: 'n', f: 'AVERAGE(E4:E6)', z: '$#,##0.00' };
    wsDash['F7'] = { t: 'n', f: 'SUM(F4:F6)', z: '$#,##0.00' };

    wsDash['B10'] = { t: 'n', f: 'B7+C7', z: '$#,##0.00' };
    wsDash['B11'] = { t: 'n', f: 'F7', z: '$#,##0.00' };
    wsDash['B12'] = { t: 'n', f: 'IF(B10>0,B11/B10,0)', z: '0.0%' };
    wsDash['B13'] = { t: 's', f: "INDEX('ទិន្នន័យលក់'!$E$2:$E$19,MATCH(MAX('ទិន្នន័យលក់'!$G$2:$G$19),'ទិន្នន័យលក់'!$G$2:$G$19,0))" };
    wsDash['A15'] = { t: 's', v: 'រៀបចំដោយ (អ្នកវិភាគទិន្នន័យ)' };
    wsDash['D15'] = { t: 's', v: 'អនុម័តដោយ (នាយកប្រតិបត្តិ / CFO)' };
    wsDash['A16'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
    wsDash['D16'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };
    wsDash['!ref'] = 'A1:F16';
    wsDash['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
    wsDash['!cols'] = [{ wch: 36 }, { wch: 20 }, { wch: 18 }, { wch: 19 }, { wch: 19 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, wsDash, 'Executive_Dashboard');
    return wb;
  }

  // excel-project-gantt (2 sheets: 12-Week Automated Gantt + 5-Year NPV/IRR)
  const ganttRows: (string | number)[][] = [
    ['ផែនការគម្រោង & ក្រាហ្វ Gantt ១២ សប្តាហ៍ (Auto Formula IF/AND)'],
    ['កិច្ចការ', 'អ្នកទទួលបន្ទុក', 'សប្តាហ៍ផ្តើម', 'រយៈពេល', 'បញ្ចប់', '% រួចរាល់', 'ស្ថានភាព', 'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
    ['1. សិក្សាតម្រូវការ', 'PM', 1, 2, 0, 1.0, ''],
    ['2. រៀបចំថវិកា', 'Finance', 2, 2, 0, 1.0, ''],
    ['3. រចនាគំរូ (Design)', 'Design', 3, 3, 0, 0.8, ''],
    ['4. អភិវឌ្ឍន៍ប្រព័ន្ធ', 'Tech', 5, 4, 0, 0.5, ''],
    ['5. សាកល្បង (QA)', 'QA', 8, 2, 0, 0.2, ''],
    ['6. បណ្តុះបណ្តាល', 'HR', 10, 2, 0, 0.0, ''],
    ['7. ដាក់ឱ្យប្រើប្រាស់', 'All', 12, 1, 0, 0.0, ''],
  ];
  const wsGantt = XLSX.utils.aoa_to_sheet(ganttRows);
  const weekCols = ['H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S'];
  for (let r = 3; r <= 9; r++) {
    wsGantt[`E${r}`] = { t: 'n', f: `C${r}+D${r}-1` };
    wsGantt[`F${r}`].z = '0%';
    wsGantt[`G${r}`] = { t: 's', f: `IF(F${r}>=1,"រួចរាល់",IF(F${r}>0,"កំពុងធ្វើ","មិនទាន់ផ្តើម"))` };
    weekCols.forEach((col, wIdx) => {
      const w = wIdx + 1;
      wsGantt[`${col}${r}`] = { t: 's', f: `IF(AND(${w}>=$C${r},${w}<=$E${r}),"■","")` };
    });
  }
  wsGantt['A11'] = { t: 's', v: 'ប្រធានគម្រោង (Project Manager)' };
  wsGantt['H11'] = { t: 's', v: 'អ្នកអនុម័តគម្រោង (Project Sponsor)' };
  wsGantt['A12'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
  wsGantt['H12'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };
  wsGantt['!ref'] = 'A1:S12';
  wsGantt['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 18 } }];
  wsGantt['!cols'] = [{ wch: 24 }, { wch: 13 }, { wch: 12 }, { wch: 10 }, { wch: 9 }, { wch: 10 }, { wch: 15 }, ...Array(12).fill({ wch: 4.5 })];
  XLSX.utils.book_append_sheet(wb, wsGantt, 'គម្រោង_Gantt');

  const finRows: (string | number)[][] = [
    ['គំរូហិរញ្ញវត្ថុវិនិយោគ ៥ ឆ្នាំ (NPV & IRR)'],
    ['អត្រា Discount Rate', 0.1],
    ['ឆ្នាំ', 'Year 0', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'],
    ['លំហូរសាច់ប្រាក់ ($)', -25000, 6500, 8200, 9800, 11500, 13000],
    ['សមតុល្យកើនឡើង ($)', 0, 0, 0, 0, 0, 0],
    [],
    ['សូចនាករវិភាគ', 'លទ្ធផល'],
    ['NPV (តម្លៃបច្ចុប្បន្នសុទ្ធ)', 0],
    ['IRR (អត្រាចំណេញផ្ទៃក្នុង)', 0],
    ['សរុបចំណេញសុទ្ធ ($)', 0],
  ];
  const wsFin = XLSX.utils.aoa_to_sheet(finRows);
  wsFin['B2'].z = '0.0%';
  ['B', 'C', 'D', 'E', 'F', 'G'].forEach((col, i) => {
    wsFin[`${col}4`].z = '$#,##0';
    wsFin[`${col}5`] =
      i === 0
        ? { t: 'n', f: 'B4', z: '$#,##0' }
        : { t: 'n', f: `${['B', 'C', 'D', 'E', 'F', 'G'][i - 1]}5+${col}4`, z: '$#,##0' };
  });
  wsFin['B8'] = { t: 'n', f: 'NPV(B2,C4:G4)+B4', z: '$#,##0.00' };
  wsFin['B9'] = { t: 'n', f: 'IRR(B4:G4)', z: '0.0%' };
  wsFin['B10'] = { t: 'n', f: 'SUM(B4:G4)', z: '$#,##0.00' };
  wsFin['A12'] = { t: 's', v: 'រៀបចំដោយ (អ្នកវិភាគហិរញ្ញវត្ថុ)' };
  wsFin['E12'] = { t: 's', v: 'អនុម័តដោយ (នាយកហិរញ្ញវត្ថុ)' };
  wsFin['A13'] = { t: 's', v: 'ថ្ងៃទី [..] ខែ [..] ឆ្នាំ ២០២៦' };
  wsFin['E13'] = { t: 's', v: 'ហត្ថលេខា និងត្រា' };
  wsFin['!ref'] = 'A1:G13';
  wsFin['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
  wsFin['!cols'] = [{ wch: 28 }, ...Array(6).fill({ wch: 15 })];
  XLSX.utils.book_append_sheet(wb, wsFin, 'ហិរញ្ញវត្ថុ_NPV_IRR');
  return wb;
}

// ── Advanced PowerPoint Decks (.pptx, 7 slides each) ─────────────────────────

export function buildAdvancedPowerPointDeck(templateId: string): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'RLC Training Center';

  if (templateId === 'ppt-executive-board') {
    pptx.title = 'Executive Board Review Deck';
    const bf = 'របាយការណ៍ប្រចាំឆ្នាំជូនក្រុមប្រឹក្សាភិបាល · Q4 2026';

    // Slide 1: Cover
    const s1 = pptx.addSlide();
    s1.background = { color: '0F172A' };
    s1.addShape('rect', { x: 0, y: 4.95, w: 10, h: 0.675, fill: { color: 'D97706' } });
    s1.addText('របាយការណ៍ប្រចាំឆ្នាំជូនថ្នាក់ដឹកនាំ', { x: 0.8, y: 1.5, w: 8.4, h: 1.0, fontSize: 36, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
    s1.addText('Executive Board Review · Q4 2026', { x: 0.8, y: 2.7, w: 8.4, h: 0.6, fontSize: 22, color: 'FDE68A' });
    s1.addText('សម្ងាត់ · សម្រាប់កិច្ចប្រជុំក្រុមប្រឹក្សាភិបាល', { x: 0.8, y: 5.05, w: 8.4, h: 0.45, fontSize: 15, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s1.addNotes('បើកកិច្ចប្រជុំដោយសង្ខេបលទ្ធផលធំៗទាំង ៣ ក្នុងឆ្នាំ ២០២៦។');
    addOfficialPptSlideFooter(s1, `${bf} · ទំព័រ 1/7`, true);

    // Slide 2: KPI Scorecard
    const s2 = pptx.addSlide();
    s2.background = { color: 'F8FAFC' };
    s2.addText('សូចនាករហិរញ្ញវត្ថុស្នូល (KPI Scorecard)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    [
      { v: '$2.4M', l: 'ចំណូលប្រចាំឆ្នាំ', c: '1D4ED8' },
      { v: '+22%', l: 'កំណើន YoY', c: '059669' },
      { v: '28.5%', l: 'អត្រាចំណេញសុទ្ធ', c: 'D97706' },
      { v: '94%', l: 'អតិថិជនពេញចិត្ត', c: '4C1D95' },
    ].forEach((k, i) => {
      const x = 0.5 + i * 2.3;
      s2.addShape('roundRect', { x, y: 1.75, w: 2.1, h: 2.35, fill: { color: 'FFFFFF' }, line: { color: k.c, width: 2 } });
      s2.addText(k.v, { x, y: 2.25, w: 2.1, h: 0.8, align: 'center', fontSize: 28, bold: true, color: k.c });
      s2.addText(k.l, { x: x + 0.1, y: 3.15, w: 1.9, h: 0.6, align: 'center', fontSize: 14, color: '334155', fontFace: KHMER_BODY_FONT });
    });
    addOfficialPptSlideFooter(s2, `${bf} · ទំព័រ 2/7`);

    // Slide 3: Line Chart Trend
    const s3 = pptx.addSlide();
    s3.addText('និន្នាការកំណើនចំណូល (Q1 – Q4)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s3.addChart(
      pptx.ChartType.line,
      [
        { name: '2026 Actual ($K)', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [480, 560, 620, 740] },
        { name: '2025 Actual ($K)', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [410, 460, 510, 585] },
      ],
      { x: 0.75, y: 1.3, w: 8.5, h: 3.75, chartColors: ['1D4ED8', '94A3B8'], showLegend: true, legendPos: 'b' }
    );
    addOfficialPptSlideFooter(s3, `${bf} · ទំព័រ 3/7`);

    // Slide 4: Regional Pie Chart
    const s4 = pptx.addSlide();
    s4.addText('ចំណែកទីផ្សារតាមតំបន់ (Regional Share)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s4.addChart(
      pptx.ChartType.pie,
      [{ name: 'Share', labels: ['ភ្នំពេញ', 'សៀមរាប', 'បាត់ដំបង', 'ខេត្តផ្សេងៗ'], values: [54, 21, 14, 11] }],
      { x: 1.6, y: 1.3, w: 6.8, h: 3.75, chartColors: ['1D4ED8', '059669', 'D97706', '64748B'], showPercent: true, showLegend: true, legendPos: 'r' }
    );
    addOfficialPptSlideFooter(s4, `${bf} · ទំព័រ 4/7`);

    // Slide 5: Risk Matrix Table
    const s5 = pptx.addSlide();
    s5.addText('តារាងគ្រប់គ្រងហានិភ័យ (Risk Matrix)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s5.addTable(
      [
        [
          { text: 'ហានិភ័យ', options: { bold: true, fill: { color: '0F172A' }, color: 'FFFFFF' } },
          { text: 'កម្រិត', options: { bold: true, fill: { color: '0F172A' }, color: 'FFFFFF' } },
          { text: 'វិធានការកាត់បន្ថយ', options: { bold: true, fill: { color: '0F172A' }, color: 'FFFFFF' } },
        ],
        [{ text: 'ការប្រកួតប្រជែងតម្លៃ' }, { text: 'ខ្ពស់' }, { text: 'ពង្រឹងគុណភាពសេវា និង Loyalty' }],
        [{ text: 'ការផ្គត់ផ្គង់យឺតយ៉ាវ' }, { text: 'មធ្យម' }, { text: 'បង្កើនដៃគូផ្គត់ផ្គង់បម្រុង ២ ក្រុមហ៊ុន' }],
        [{ text: 'សុវត្ថិភាពទិន្នន័យ' }, { text: 'មធ្យម' }, { text: 'Backup ស្វ័យប្រវត្តិ និងបណ្តុះបណ្តាលបុគ្គលិក' }],
      ],
      { x: 0.7, y: 1.5, w: 8.6, rowH: 0.72, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'CBD5E1' } }
    );
    addOfficialPptSlideFooter(s5, `${bf} · ទំព័រ 5/7`);

    // Slide 6: Strategic Roadmap
    const s6 = pptx.addSlide();
    s6.addText('ផែនទីយុទ្ធសាស្ត្រ ២០២៧', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '0F172A', fontFace: KHMER_BODY_FONT });
    s6.addText('1. ពង្រីកសាខាថ្មី ២ កន្លែងនៅតាមបណ្តាខេត្ត\n2. ដាក់ឱ្យប្រើប្រាស់ប្រព័ន្ធ CRM & Analytics ពេញលេញ\n3. បង្កើនការបណ្តុះបណ្តាលជំនាញឌីជីថលជូនបុគ្គលិក 100%', {
      x: 0.8, y: 1.65, w: 8.2, h: 2.8, fontSize: 21, color: '1E293B', lineSpacing: 40, fontFace: KHMER_BODY_FONT,
    });
    addOfficialPptSlideFooter(s6, `${bf} · ទំព័រ 6/7`);

    // Slide 7: Closing
    const s7 = pptx.addSlide();
    s7.background = { color: '0F172A' };
    s7.addText('សូមអរគុណ & ពិភាក្សា (Board Q&A)', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 34, bold: true, color: 'FDE68A', fontFace: KHMER_BODY_FONT });
    addOfficialPptSlideFooter(s7, `${bf} · ទំព័រ 7/7`, true);
    return pptx;
  }

  // ppt-annual-strategy (7 slides with SWOT 2x2 + OKR Table + Doughnut Chart)
  pptx.title = 'Annual Strategy & SWOT Plan';
  const sf = 'ផែនការយុទ្ធសាស្ត្រប្រចាំឆ្នាំ ២០២៧';
  const s1 = pptx.addSlide();
  s1.background = { color: '1E3A8A' };
  s1.addText('ផែនការយុទ្ធសាស្ត្រប្រចាំឆ្នាំ ២០២៧', { x: 0.8, y: 1.7, w: 8.4, h: 1.0, fontSize: 36, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  s1.addText('ទស្សនវិស័យ · SWOT · OKRs · ថវិកាវិនិយោគ', { x: 0.8, y: 2.95, w: 8.4, h: 0.6, fontSize: 21, color: 'BFDBFE', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s1, `${sf} · ទំព័រ 1/7`, true);

  const s2 = pptx.addSlide();
  s2.addText('សសរស្តម្ភយុទ្ធសាស្ត្រ ៣ (Strategic Pillars)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT });
  ['អតិថិជនជាស្នូល', 'ឌីជីថលភាវូបនីយកម្ម', 'ប្រសិទ្ធភាពក្រុម'].forEach((p, i) => {
    const x = 0.7 + i * 3.0;
    s2.addShape('roundRect', { x, y: 1.8, w: 2.65, h: 2.5, fill: { color: 'EFF6FF' }, line: { color: '2563EB', width: 1.5 } });
    s2.addText(p, { x: x + 0.15, y: 2.6, w: 2.35, h: 0.8, align: 'center', fontSize: 20, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s2, `${sf} · ទំព័រ 2/7`);

  // Slide 3: 2x2 SWOT Quadrant
  const s3 = pptx.addSlide();
  s3.addText('ការវិភាគ SWOT (2×2 Matrix)', { x: 0.7, y: 0.35, w: 8.6, h: 0.6, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT });
  const swot = [
    { x: 0.7, y: 1.15, bg: 'ECFDF5', c: '047857', t: 'S — ចំណុចខ្លាំង', b: 'ក្រុមមានបទពិសោធន៍ & អតិថិជនស្មោះត្រង់' },
    { x: 5.15, y: 1.15, bg: 'FEF2F2', c: 'B91C1C', t: 'W — ចំណុចខ្សោយ', b: 'ខ្វះធនធានបច្ចេកទេស និងទិន្នន័យរួម' },
    { x: 0.7, y: 3.15, bg: 'EFF6FF', c: '1D4ED8', t: 'O — ឱកាស', b: 'តម្រូវការទីផ្សារឌីជីថលកើនឡើងលឿន' },
    { x: 5.15, y: 3.15, bg: 'FFFBEB', c: 'B45309', t: 'T — ការគំរាមកំហែង', b: 'ដៃគូប្រកួតប្រជែងថ្មីៗចូលទីផ្សារ' },
  ];
  swot.forEach((q) => {
    s3.addShape('roundRect', { x: q.x, y: q.y, w: 4.15, h: 1.75, fill: { color: q.bg }, line: { color: q.c, width: 1.5 } });
    s3.addText(q.t, { x: q.x + 0.2, y: q.y + 0.22, w: 3.75, h: 0.45, fontSize: 18, bold: true, color: q.c, fontFace: KHMER_BODY_FONT });
    s3.addText(q.b, { x: q.x + 0.2, y: q.y + 0.78, w: 3.75, h: 0.75, fontSize: 16, color: '1E293B', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s3, `${sf} · ទំព័រ 3/7`);

  // Slide 4: OKR Table
  const s4 = pptx.addSlide();
  s4.addText('គោលដៅ OKRs ប្រចាំឆ្នាំ', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT });
  s4.addTable(
    [
      [
        { text: 'គោលដៅ (Objective)', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
        { text: 'លទ្ធផលគន្លឹះ (Key Result)', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
        { text: 'កាលកំណត់', options: { bold: true, fill: { color: '1E3A8A' }, color: 'FFFFFF' } },
      ],
      [{ text: 'ពង្រីកចំណូល' }, { text: 'កើនឡើង +25% ធៀបឆ្នាំ 2026' }, { text: 'Q4 2027' }],
      [{ text: 'គុណភាពសេវា' }, { text: 'NPS ឡើងដល់ 85+' }, { text: 'Q3 2027' }],
      [{ text: 'ប្រសិទ្ធភាពការងារ' }, { text: 'Automated Reporting 100%' }, { text: 'Q2 2027' }],
    ],
    { x: 0.7, y: 1.5, w: 8.6, rowH: 0.72, fontSize: 16, fontFace: KHMER_BODY_FONT, border: { type: 'solid', pt: 1, color: 'BFDBFE' } }
  );
  addOfficialPptSlideFooter(s4, `${sf} · ទំព័រ 4/7`);

  // Slide 5: Budget Allocation Doughnut Chart
  const s5 = pptx.addSlide();
  s5.addText('ការបែងចែកថវិកាយុទ្ធសាស្ត្រ (Budget Split)', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT });
  s5.addChart(
    pptx.ChartType.doughnut,
    [{ name: 'Budget %', labels: ['បច្ចេកវិទ្យា', 'ទីផ្សារ', 'បណ្តុះបណ្តាល', 'ប្រតិបត្តិការ'], values: [35, 28, 17, 20] }],
    { x: 1.6, y: 1.3, w: 6.8, h: 3.75, chartColors: ['1D4ED8', '059669', 'D97706', '64748B'], showPercent: true, showLegend: true, legendPos: 'r' }
  );
  addOfficialPptSlideFooter(s5, `${sf} · ទំព័រ 5/7`);

  // Slide 6: Quarterly Execution
  const s6 = pptx.addSlide();
  s6.addText('កាលវិភាគអនុវត្ត Q1 – Q4', { x: 0.7, y: 0.45, w: 8.6, h: 0.65, fontSize: 26, bold: true, color: '1E3A8A', fontFace: KHMER_BODY_FONT });
  ['Q1: រៀបចំ & ផែនការ', 'Q2: អនុវត្តដំណាក់កាលទី ១', 'Q3: ពង្រីក & កែលម្អ', 'Q4: វាយតម្លៃសរុប'].forEach((q, i) => {
    const x = 0.55 + i * 2.3;
    s6.addShape('roundRect', { x, y: 2.0, w: 2.08, h: 1.9, fill: { color: '1D4ED8' } });
    s6.addText(q, { x: x + 0.1, y: 2.55, w: 1.88, h: 0.8, align: 'center', fontSize: 16, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  });
  addOfficialPptSlideFooter(s6, `${sf} · ទំព័រ 6/7`);

  // Slide 7: Closing
  const s7 = pptx.addSlide();
  s7.background = { color: '1E3A8A' };
  s7.addText('សូមអរគុណ & អនុម័តផែនការ!', { x: 0.8, y: 2.15, w: 8.4, h: 1.0, align: 'center', fontSize: 34, bold: true, color: 'FFFFFF', fontFace: KHMER_BODY_FONT });
  addOfficialPptSlideFooter(s7, `${sf} · ទំព័រ 7/7`, true);
  return pptx;
}

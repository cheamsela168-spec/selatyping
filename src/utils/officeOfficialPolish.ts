import {
  AlignmentType,
  BorderStyle,
  Footer,
  PageNumber,
  Paragraph,
  TextRun,
  type IPropertiesOptions,
} from 'docx';
import type PptxGenJS from 'pptxgenjs';
import type * as XLSX from 'xlsx';

export const OFFICIAL_ORG_NAME = 'RLC Training Center';
export const OFFICIAL_KHMER_BODY_FONT = 'Khmer OS Siemreap';
export const OFFICIAL_KHMER_TITLE_FONT = 'Khmer OS Muol Light';

export function makeOfficialRoyalMotto(afterSpacing = 180): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 30 },
      children: [
        new TextRun({
          text: 'ព្រះរាជាណាចក្រកម្ពុជា',
          font: OFFICIAL_KHMER_TITLE_FONT,
          size: 28,
          bold: true,
          color: '0F172A',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: afterSpacing },
      children: [
        new TextRun({
          text: 'ជាតិ សាសនា ព្រះមហាក្សត្រ',
          font: OFFICIAL_KHMER_TITLE_FONT,
          size: 24,
          color: '0F172A',
        }),
      ],
    }),
  ];
}

export function makeOfficialPageFooter(docLabel: string): Footer {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0', space: 4 } },
        children: [
          new TextRun({
            text: `${docLabel} · ទំព័រ `,
            font: OFFICIAL_KHMER_BODY_FONT,
            size: 16,
            color: '64748B',
          }),
          new TextRun({
            children: [PageNumber.CURRENT],
            font: OFFICIAL_KHMER_BODY_FONT,
            size: 16,
            bold: true,
            color: '0F172A',
          }),
          new TextRun({
            text: ' / ',
            font: OFFICIAL_KHMER_BODY_FONT,
            size: 16,
            color: '64748B',
          }),
          new TextRun({
            children: [PageNumber.TOTAL_PAGES],
            font: OFFICIAL_KHMER_BODY_FONT,
            size: 16,
            color: '64748B',
          }),
        ],
      }),
    ],
  });
}

export function addOfficialPptSlideFooter(
  slide: PptxGenJS.Slide,
  text: string,
  darkBg = false
): void {
  slide.addText(text, {
    x: 0.6,
    y: 5.26,
    w: 8.8,
    h: 0.28,
    fontSize: 9,
    color: darkBg ? 'CBD5E1' : '64748B',
    fontFace: OFFICIAL_KHMER_BODY_FONT,
    align: 'right',
  });
}

export function getOfficialWordDocMeta(
  title: string,
  subject = 'Official Cambodian Office Template'
): Omit<IPropertiesOptions, 'sections'> {
  return {
    title,
    subject,
    description: `${title} — Ready-to-use official document template (${OFFICIAL_ORG_NAME})`,
    creator: OFFICIAL_ORG_NAME,
    lastModifiedBy: OFFICIAL_ORG_NAME,
    features: {
      updateFields: true,
    },
    styles: {
      default: {
        document: {
          run: {
            font: {
              ascii: OFFICIAL_KHMER_BODY_FONT,
              hAnsi: OFFICIAL_KHMER_BODY_FONT,
              cs: OFFICIAL_KHMER_BODY_FONT,
              eastAsia: OFFICIAL_KHMER_BODY_FONT,
            },
          },
        },
      },
    },
  };
}

type SheetWithPageSetup = XLSX.WorkSheet & {
  '!pageSetup'?: {
    paperSize?: number;
    orientation?: 'portrait' | 'landscape';
    fitToWidth?: number;
    fitToHeight?: number;
    scale?: number;
  };
  '!printHeader'?: string;
};

export function applyOfficialExcelPolish(
  wb: XLSX.WorkBook,
  title: string,
  subject = 'Official Office Workbook'
): XLSX.WorkBook {
  wb.Props = {
    Title: title,
    Subject: subject,
    Author: OFFICIAL_ORG_NAME,
    Company: OFFICIAL_ORG_NAME,
    Manager: OFFICIAL_ORG_NAME,
    Keywords: 'Excel, Official Template, Khmer Unicode, Cambodia',
    Comments: `${title} — Print-ready A4 workbook with live Excel formulas.`,
    CreatedDate: new Date(),
  };

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName] as SheetWithPageSetup | undefined;
    if (!ws) continue;

    // Balanced A4 margins in inches.
    ws['!margins'] = {
      left: 0.4,
      right: 0.4,
      top: 0.5,
      bottom: 0.5,
      header: 0.25,
      footer: 0.25,
    };

    // Determine column count from '!ref' or '!cols' to auto-pick portrait vs landscape.
    let colCount = ws['!cols']?.length ?? 0;
    const ref = ws['!ref'];
    if (ref) {
      const match = ref.match(/:([A-Z]+)\d+$/i);
      if (match) {
        let idx = 0;
        for (const ch of match[1].toUpperCase()) {
          idx = idx * 26 + (ch.charCodeAt(0) - 64);
        }
        colCount = Math.max(colCount, idx);
      }
    }

    // Ensure safe minimum column width so Khmer text and numbers do not collapse into ###.
    if (ws['!cols']) {
      ws['!cols'] = ws['!cols'].map((col) => {
        if (!col) return { wch: 14 };
        const wch = typeof col.wch === 'number' ? Math.max(col.wch, 8) : undefined;
        return wch !== undefined ? { ...col, wch } : col;
      });
    } else if (colCount > 0) {
      ws['!cols'] = Array.from({ length: colCount }, () => ({ wch: 15 }));
    }

    // paperSize: 9 corresponds to ISO A4 (210mm x 297mm).
    ws['!pageSetup'] = {
      paperSize: 9,
      orientation: colCount > 6 ? 'landscape' : 'portrait',
      fitToWidth: 1,
      fitToHeight: 0,
      scale: 100,
    };
  }

  return wb;
}

export function applyOfficialPptPolish(
  deck: PptxGenJS,
  title: string,
  subject = 'Official Presentation Deck'
): PptxGenJS {
  deck.layout = 'LAYOUT_16x9';
  deck.author = OFFICIAL_ORG_NAME;
  deck.company = OFFICIAL_ORG_NAME;
  deck.title = title;
  deck.subject = subject;
  return deck;
}

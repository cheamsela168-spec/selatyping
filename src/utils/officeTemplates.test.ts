import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import { Packer } from 'docx';
import { OFFICE_SHORTCUTS, filterShortcuts } from '../data/officeShortcuts';
import { OFFICE_TEMPLATES, OfficeTemplateDomain } from '../data/officeTemplates';
import {
  buildAdvancedExcelWorkbook,
  buildAdvancedPowerPointDeck,
} from './officeAdvancedGenerators';
import {
  buildCustomExcelWorkbook,
  buildCustomPowerPointDeck,
  buildCustomWordDoc,
  buildExtraExcelWorkbook,
} from './officeExtraGenerators';
import {
  buildExcelWorkbook,
  buildOfficeExcelWorkbook,
  buildOfficePowerPointDeck,
  buildOfficeWordDoc,
} from './officeGenerators';
import { buildMoreExcelWorkbook, buildMorePowerPointDeck } from './officeMoreGenerators';
import {
  buildOfficialExcelWorkbook,
  buildOfficialPowerPointDeck,
  buildOfficialWordDoc,
} from './officeOfficialGenerators';
import {
  applyOfficialExcelPolish,
  applyOfficialPptPolish,
} from './officeOfficialPolish';

const VALID_DOMAINS = new Set<OfficeTemplateDomain>(['admin', 'finance', 'hr', 'report']);

test('all 56 office templates use Official tier, workplace domains, and formal filenames', () => {
  const word = OFFICE_TEMPLATES.filter((t) => t.bookId === 'word');
  const excel = OFFICE_TEMPLATES.filter((t) => t.bookId === 'excel');
  const ppt = OFFICE_TEMPLATES.filter((t) => t.bookId === 'powerpoint');
  const official = OFFICE_TEMPLATES.filter((t) => t.levelEn === 'Official' && t.levelKm === 'ផ្លូវការ');

  assert.equal(OFFICE_TEMPLATES.length, 56);
  assert.equal(word.length, 24);
  assert.equal(excel.length, 17);
  assert.equal(ppt.length, 15);
  assert.equal(official.length, 56, 'every template must be Official / ផ្លូវការ');
  assert.ok(OFFICE_TEMPLATES.some((t) => t.id === 'word-official-salary-certificate'));

  const ids = new Set(OFFICE_TEMPLATES.map((t) => t.id));
  assert.equal(ids.size, OFFICE_TEMPLATES.length, 'template IDs must be unique');

  for (const t of OFFICE_TEMPLATES) {
    assert.ok(t.fileName.endsWith(t.ext), `${t.fileName} must end with ${t.ext}`);
    assert.ok(t.fileName.startsWith('Official_'), `${t.fileName} must use Official_ naming`);
    assert.ok(!t.fileName.includes('Practice') && !t.fileName.includes('Student_'), `${t.fileName} must avoid practice/student naming`);
    assert.ok(VALID_DOMAINS.has(t.domain), `${t.id} must define a valid workplace domain`);
  }
});

test('all 17 excel workbooks preserve core formulas and include official financial/standing upgrades', async () => {
  const gradebook = buildExcelWorkbook('excel-gradebook');
  assert.equal(gradebook.Sheets['ពិន្ទុសិស្ស']['G3'].f, 'SUM(C3:F3)');
  assert.equal(gradebook.Sheets['ពិន្ទុសិស្ស']['I3'].f, 'IF(H3>=50,"ជាប់","ធ្លាក់")');
  assert.equal(gradebook.Sheets['ពិន្ទុសិស្ស']['J3'].f, 'RANK(H3,$H$3:$H$12)');
  assert.ok(gradebook.Sheets['ពិន្ទុសិស្ស']['K3'].f?.includes('IF(H3>=90,"A"'));
  assert.equal(gradebook.Sheets['ពិន្ទុសិស្ស']['E14'].f, 'C17/C14');
  assert.equal(gradebook.Sheets['ពិន្ទុសិស្ស']['H18'].f, 'INDEX(B3:B12,MATCH(MAX(H3:H12),H3:H12,0))');
  assert.equal(gradebook.SheetNames.length, 2);
  assert.equal(gradebook.Sheets['ប័ណ្ណលទ្ធផលបុគ្គល']['B4'].f, "VLOOKUP($B$3,'ពិន្ទុសិស្ស'!$A$3:$K$12,2,FALSE)");

  const budget = buildExcelWorkbook('excel-budget');
  assert.equal(budget.Sheets['ថវិកាប្រចាំខែ']['B4'].f, 'SUMIF(C9:C25,"ចំណូល",D9:D25)');
  assert.equal(budget.Sheets['ថវិកាប្រចាំខែ']['C4'].f, 'ROUND(B4*4100,0)');

  const sales = buildExcelWorkbook('excel-sales');
  assert.equal(sales.Sheets['វិក្កយបត្រលក់']['B3'].f, "VLOOKUP(A3,'តម្លៃទំនិញ'!$A$2:$C$7,2,FALSE)");
  assert.equal(sales.Sheets['វិក្កយបត្រលក់']['E10'].f, 'ROUND(E9*0.1,2)');
  assert.equal(sales.Sheets['វិក្កយបត្រលក់']['E11'].f, 'E9+E10');
  assert.equal(sales.Sheets['វិក្កយបត្រលក់']['E12'].f, 'ROUND(E11*4100,0)');

  const attendance = buildExtraExcelWorkbook('excel-attendance');
  assert.equal(attendance.Sheets['វត្តមានសិស្ស']['M3'].f, 'COUNTIF(C3:L3,"P")');
  assert.ok(attendance.Sheets['វត្តមានសិស្ស']['Q3'].f?.includes('IF('));

  const payroll = buildExtraExcelWorkbook('excel-payroll');
  assert.equal(payroll.Sheets['ប្រាក់បៀវត្សរ៍']['G3'].f, 'SUM(D3:F3)');
  assert.equal(payroll.Sheets['ប្រាក់បៀវត្សរ៍']['H3'].f, 'IF(G3>500,ROUND(G3*0.05,2),0)');
  assert.equal(payroll.Sheets['ប្រាក់បៀវត្សរ៍']['J3'].f, 'ROUND(I3*4100,0)');

  const inventory = buildExtraExcelWorkbook('excel-inventory');
  assert.equal(inventory.Sheets['ស្តុកទំនិញ']['G3'].f, 'D3+E3-F3');
  assert.equal(inventory.Sheets['ស្តុកទំនិញ']['I3'].f, 'IF(G3<=10,"ត្រូវបញ្ជាទិញ","គ្រប់គ្រាន់")');

  const loan = buildMoreExcelWorkbook('excel-loan-calculator');
  assert.equal(loan.Sheets['បង់រំលស់កម្ចី']['E3'].f, '-PMT($E$2/12,$B$3,$B$2)');
  assert.equal(loan.Sheets['បង់រំលស់កម្ចី']['D6'].f, '-IPMT($E$2/12,A6,$B$3,$B$2)');

  const savings = buildMoreExcelWorkbook('excel-savings-goal');
  assert.equal(savings.Sheets['ផែនការសន្សំ']['C5'].f, 'SUM($B$5:B5)');
  assert.equal(savings.Sheets['ផែនការសន្សំ']['F5'].f, 'IF(C5>=$D$2,"សម្រេចគោលដៅ","កំពុងសន្សំ")');

  const kpi = buildMoreExcelWorkbook('excel-kpi-dashboard');
  assert.equal(kpi.Sheets['KPI ត្រីមាស']['E3'].f, 'D3-C3');
  assert.equal(kpi.Sheets['KPI ត្រីមាស']['F10'].f, 'AVERAGE(F3:F8)');

  const dash = buildAdvancedExcelWorkbook('excel-dashboard-pro');
  assert.equal(dash.SheetNames.length, 3);
  assert.ok(dash.Sheets['Executive_Dashboard']['B4'].f?.includes('SUMIFS('));
  assert.ok(dash.Sheets['Executive_Dashboard']['D4'].f?.includes('COUNTIFS('));
  assert.ok(dash.Sheets['Executive_Dashboard']['B13'].f?.includes('INDEX('));

  const gantt = buildAdvancedExcelWorkbook('excel-project-gantt');
  assert.equal(gantt.SheetNames.length, 2);
  assert.ok(gantt.Sheets['គម្រោង_Gantt']['H3'].f?.includes('IF(AND('));
  assert.equal(gantt.Sheets['ហិរញ្ញវត្ថុ_NPV_IRR']['B8'].f, 'NPV(B2,C4:G4)+B4');
  assert.equal(gantt.Sheets['ហិរញ្ញវត្ថុ_NPV_IRR']['B9'].f, 'IRR(B4:G4)');

  const docLog = buildOfficialExcelWorkbook('excel-official-doc-log');
  assert.equal(docLog.SheetNames.length, 3);
  assert.equal(docLog.Sheets['សង្ខេប']['B3'].f, "COUNTA('លិខិតចូល'!B3:B50)");

  const assets = buildOfficialExcelWorkbook('excel-official-asset-register');
  assert.equal(assets.Sheets['សារពើភណ្ឌ']['G3'].f, 'SLN(D3,E3,F3)');
  assert.equal(assets.Sheets['សារពើភណ្ឌ']['D11'].f, 'SUMIF(C3:C8,"IT",D3:D8)');

  const paySched = buildOfficialExcelWorkbook('excel-official-payment-schedule');
  assert.equal(paySched.SheetNames.length, 2);
  assert.equal(paySched.Sheets['កាលវិភាគបង់ប្រាក់']['D9'].f, '-PMT($B$4/12,$B$5,$B$3)');
  assert.equal(paySched.Sheets['កាលវិភាគបង់ប្រាក់']['E9'].f, '-PPMT($B$4/12,A9,$B$5,$B$3)');
  assert.equal(paySched.Sheets['កាលវិភាគបង់ប្រាក់']['F9'].f, '-IPMT($B$4/12,A9,$B$5,$B$3)');
  assert.equal(paySched.Sheets['កាលវិភាគបង់ប្រាក់']['D23'].f, 'SUMIF(H9:H20,"បានបង់",D9:D20)');

  const factory = buildOfficialExcelWorkbook('excel-official-factory-payroll');
  assert.equal(factory.SheetNames.length, 3);
  assert.equal(factory.Sheets['បញ្ជីបើកប្រាក់ខែ']['F5'].f, 'IF(E5>=26,$H$2,0)');
  assert.ok(factory.Sheets['បញ្ជីបើកប្រាក់ខែ']['I5'].f?.includes('$D$2'));
  assert.equal(factory.Sheets['ប័ណ្ណប្រាក់ខែ']['B4'].f, "VLOOKUP(B3,'បញ្ជីបើកប្រាក់ខែ'!$A$5:$P$14,2,FALSE)");
  assert.equal(factory.Sheets['សង្ខេបតាមផ្នែក']['E3'].f, "SUMIF('បញ្ជីបើកប្រាក់ខែ'!$C$5:$C$14,A3,'បញ្ជីបើកប្រាក់ខែ'!$O$5:$O$14)");

  const procurement = buildOfficialExcelWorkbook('excel-official-procurement');
  assert.equal(procurement.SheetNames.length, 2);
  assert.equal(procurement.Sheets['សំណើបញ្ជាទិញ']['F11'].f, 'SUMIF(G5:G9,"អនុម័ត",F5:F9)');
  assert.equal(procurement.Sheets['ប្រៀបធៀបតម្លៃ']['E3'].f, 'MIN(B3:D3)');

  const leaveReg = buildOfficialExcelWorkbook('excel-official-leave-register');
  assert.equal(leaveReg.SheetNames.length, 2);
  assert.ok(leaveReg.Sheets['បញ្ជីច្បាប់ឈប់សម្រាក']['E3'].f?.includes('SUMIFS('));
  assert.equal(leaveReg.Sheets['បញ្ជីច្បាប់ឈប់សម្រាក']['H3'].f, 'D3-E3');
});

test('all 56 templates (24 Word, 17 Excel, 15 PPT) serialize to valid Office files with Official polish', async () => {
  for (const tpl of OFFICE_TEMPLATES) {
    if (tpl.bookId === 'word') {
      const doc = buildOfficeWordDoc(tpl.id);
      const bytes = await Packer.toBuffer(doc);
      assert.ok(bytes.byteLength > 2000, `${tpl.id} docx serialization must succeed`);
    } else if (tpl.bookId === 'excel') {
      const wb = buildOfficeExcelWorkbook(tpl.id);
      applyOfficialExcelPolish(wb, tpl.titleKm, tpl.titleEn);
      assert.equal(wb.Props?.Author, 'RLC Training Center');
      for (const name of wb.SheetNames) {
        const ws = wb.Sheets[name] as XLSX.WorkSheet & {
          '!pageSetup'?: { paperSize?: number; fitToWidth?: number };
        };
        assert.ok(ws['!margins'], `${tpl.id} (${name}) must define A4 margins`);
        assert.equal(ws['!pageSetup']?.paperSize, 9, `${tpl.id} (${name}) must use ISO A4`);
        assert.equal(ws['!pageSetup']?.fitToWidth, 1);
      }
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      assert.ok(buf.length > 2000, `${tpl.id} xlsx serialization must succeed`);
    } else {
      const deck = buildOfficePowerPointDeck(tpl.id);
      applyOfficialPptPolish(deck, tpl.titleEn, tpl.titleKm);
      assert.equal(deck.layout, 'LAYOUT_16x9');
      assert.equal(deck.author, 'RLC Training Center');
      const bytes = await deck.write({ outputType: 'uint8array' });
      assert.ok(bytes instanceof Uint8Array && bytes.byteLength > 2000, `${tpl.id} pptx serialization must succeed`);
    }
  }
});

test('custom office builders generate official Word, Excel, and PowerPoint files cleanly', async () => {
  const wbSummary = buildCustomExcelWorkbook({
    bookId: 'excel',
    title: 'តារាងសាកល្បង',
    author: 'Tester',
    itemsText: 'សៀវភៅ, 10\nប៊ិក, 5\nកាបូប, 20',
    themeColor: '059669',
    layoutStyle: 'summary',
  });
  const ws = wbSummary.Sheets['Sheet1'];
  assert.equal(ws['C4'].v, 10);
  assert.equal(ws['C6'].v, 20);
  assert.equal(ws['C8'].f, 'SUM(C4:C6)');
  assert.equal(ws['C9'].f, 'ROUND(AVERAGE(C4:C6),2)');

  const wbBudget = buildCustomExcelWorkbook({
    bookId: 'excel',
    title: 'ថវិកា',
    author: 'Tester',
    itemsText: 'ប្រាក់ខែ, ចំណូល, 500\nអាហារ, ចំណាយ, 120',
    themeColor: '059669',
    layoutStyle: 'budget',
  });
  const wsB = wbBudget.Sheets['ថវិកា'];
  assert.equal(wsB['D7'].f, 'SUMIF(C4:C5,"ចំណូល",D4:D5)');
  assert.equal(wsB['D8'].f, 'SUMIF(C4:C5,"ចំណាយ",D4:D5)');

  const doc = buildCustomWordDoc({
    bookId: 'word',
    title: 'លិខិតស្នើសុំអនុញ្ញាតច្បាប់',
    author: 'ប្រធានផ្នែករដ្ឋបាល',
    itemsText: 'គោរពជូន នាយកស្ថាប័ន\nសំណើសុំអនុញ្ញាតរៀបចំវគ្គបណ្តុះបណ្តាល',
    themeColor: '1D4ED8',
    layoutStyle: 'official_letter',
  });
  const wordBytes = await Packer.toBuffer(doc);
  assert.ok(wordBytes.byteLength > 2500);

  for (const layoutStyle of ['single', 'multi'] as const) {
    const deck = buildCustomPowerPointDeck({
      bookId: 'powerpoint',
      title: 'របាយការណ៍ការងារផ្លូវការ',
      author: 'ប្រធាននាយកដ្ឋាន',
      itemsText: 'ចំណុចទី១\nចំណុចទី២\nចំណុចទី៣',
      themeColor: 'EA580C',
      layoutStyle,
    });
    const pptBytes = await deck.write({ outputType: 'uint8array' });
    assert.ok(pptBytes instanceof Uint8Array && pptBytes.byteLength > 1500, `custom ppt ${layoutStyle} must serialize`);
  }
});

test('office shortcuts catalog includes 160+ unique entries across all apps and filters cleanly', () => {
  assert.ok(OFFICE_SHORTCUTS.length >= 160);
  const ids = new Set(OFFICE_SHORTCUTS.map((s) => s.id));
  assert.equal(ids.size, OFFICE_SHORTCUTS.length, 'shortcut IDs must be unique');

  const excelOnly = filterShortcuts(OFFICE_SHORTCUTS, 'excel', '');
  assert.ok(excelOnly.length >= 40);
  assert.ok(excelOnly.every((s) => s.app === 'excel'));

  const khmerBrowserOnly = filterShortcuts(OFFICE_SHORTCUTS, 'khmer_browser', 'AltGr');
  assert.ok(khmerBrowserOnly.length >= 1);
  assert.ok(khmerBrowserOnly.every((s) => s.app === 'khmer_browser'));

  const searchPivot = filterShortcuts(OFFICE_SHORTCUTS, 'all', 'PivotTable');
  assert.equal(searchPivot.length, 1);

  const khmerSearch = filterShortcuts(OFFICE_SHORTCUTS, 'all', 'ចម្លង');
  assert.ok(khmerSearch.length >= 2);

  const wordMathShortcuts = OFFICE_SHORTCUTS.filter(
    (s) => s.app === 'word' && s.categoryEn === 'Math & Equations'
  );
  assert.ok(wordMathShortcuts.length >= 15, 'word math shortcuts should be populated');
  assert.ok(
    wordMathShortcuts.some((s) => s.keys === 'Alt + ='),
    'Word Equation Editor shortcut Alt + = must exist'
  );
  assert.ok(
    filterShortcuts(OFFICE_SHORTCUTS, 'word', 'គណិតវិទ្យា').length >= 15,
    'Khmer search for គណិតវិទ្យា should return Word Math shortcuts'
  );
  assert.ok(
    filterShortcuts(OFFICE_SHORTCUTS, 'word', '\\sqrt').length >= 2,
    'Searching \\sqrt in Word shortcuts should return root shortcuts'
  );
});

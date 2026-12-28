export type OfficeBookId = 'word' | 'excel' | 'powerpoint';

export interface BookShortcut {
  keys: string;
  actionKm: string;
  actionEn: string;
}

export interface BookFormula {
  labelKm: string;
  labelEn: string;
  formula: string;
  exampleKm: string;
  exampleEn: string;
  resultKm: string;
  resultEn: string;
}

export interface BookQuizQuestion {
  id: string;
  questionKm: string;
  questionEn: string;
  optionsKm: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationKm: string;
  explanationEn: string;
}

export interface BookSection {
  headingKm: string;
  headingEn: string;
  bodyKm: string;
  bodyEn: string;
  stepsKm?: string[];
  stepsEn?: string[];
  tipKm?: string;
  tipEn?: string;
}

export interface OfficeChapter {
  id: string;
  order: number;
  titleKm: string;
  titleEn: string;
  summaryKm: string;
  summaryEn: string;
  readMinutes: number;
  sections: BookSection[];
  shortcuts?: BookShortcut[];
  formulas?: BookFormula[];
  exerciseKm: string;
  exerciseEn: string;
  quiz: BookQuizQuestion[];
}

export interface OfficeBook {
  id: OfficeBookId;
  shortName: string;
  titleKm: string;
  titleEn: string;
  subtitleKm: string;
  subtitleEn: string;
  levelKm: string;
  levelEn: string;
  accent: 'blue' | 'emerald' | 'orange';
  chapters: OfficeChapter[];
}

export const OFFICE_BOOKS: OfficeBook[] = [
  {
    id: 'word',
    shortName: 'Word',
    titleKm: 'សៀវភៅ Microsoft Word',
    titleEn: 'Microsoft Word Handbook',
    subtitleKm: 'រៀនរៀបចំឯកសារ លិខិតរដ្ឋបាល តារាង មាតិកា និងការបោះពុម្ពឱ្យមានស្តង់ដារ',
    subtitleEn: 'Master document formatting, Khmer official letters, tables, TOC, and printing',
    levelKm: 'មូលដ្ឋាន → កម្រិតការងារ',
    levelEn: 'Beginner → Workplace',
    accent: 'blue',
    chapters: [
      {
        id: 'word-ch1',
        order: 1,
        titleKm: 'ស្វែងយល់ពីផ្ទាំងកម្មវិធី និងការរក្សាទុកឯកសារ',
        titleEn: 'Interface Basics & Saving Documents',
        summaryKm: 'យល់ពី Ribbon, Tabs, Quick Access Toolbar និងវិធី Save ជា .docx ឬ PDF',
        summaryEn: 'Learn the Ribbon, Tabs, Quick Access Toolbar, and saving as .docx or PDF',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'ផ្នែកសំខាន់ៗនៃផ្ទាំង Microsoft Word',
            headingEn: 'Key Parts of the Microsoft Word Window',
            bodyKm:
              'ផ្ទាំងការងារ Microsoft Word ត្រូវបានរៀបចំជាផ្នែកងាយស្រួលប្រើ៖ Title Bar (ឈ្មោះឯកសារ), Ribbon Tabs (Home, Insert, Layout, References, Review, View), Quick Access Toolbar (Save, Undo, Redo), ទំព័រក្រដាសកណ្តាល និង Status Bar (បង្ហាញចំនួនទំព័រ និងពាក្យ)។',
            bodyEn:
              'The Word workspace is organized into clear areas: Title Bar (file name), Ribbon Tabs (Home, Insert, Layout, References, Review, View), Quick Access Toolbar (Save, Undo, Redo), the central document page, and the Status Bar (page and word counts).',
            stepsKm: [
              'បើកកម្មវិធី Word ហើយជ្រើសរើស Blank document ដើម្បីបង្កើតឯកសារថ្មី។',
              'ចុច Save (Ctrl + S) ភ្លាមៗ ហើយដាក់ឈ្មោះឯកសារឱ្យច្បាស់លាស់ ឧ. របាយការណ៍ប្រចាំខែ_2026.docx។',
              'ជ្រើសរើស Folder រក្សាទុកឱ្យមានរបៀប ដូចជា Documents ឬ OneDrive។',
            ],
            stepsEn: [
              'Open Word and select Blank document to start a fresh file.',
              'Press Save (Ctrl + S) right away and give it a clear filename.',
              'Store it in an organized folder such as Documents or OneDrive.',
            ],
            tipKm: 'បើចង់ផ្ញើឯកសារឱ្យអ្នកដទៃអានដោយមិនខូចពុម្ពអក្សរខ្មែរ សូម Export ឬ Save As ជា PDF។',
            tipEn: 'Export or Save As PDF when sharing documents so Khmer fonts stay intact on every device.',
          },
          {
            headingKm: 'ការប្រើ Undo, Redo និង AutoSave',
            headingEn: 'Using Undo, Redo, and AutoSave',
            bodyKm:
              'កុំភ័យខ្លាចពេលលុបខុស! អ្នកអាចចុច Ctrl + Z ដើម្បីត្រឡប់ក្រោយមួយជំហាន (Undo) និង Ctrl + Y ដើម្បីទៅមុខវិញ (Redo)។ ប្រសិនបើប្រើ Word 365 ជាមួយ OneDrive អ្នកអាចបើក AutoSave ដើម្បីរក្សាទុកស្វ័យប្រវត្តិរាល់វិនាទី។',
            bodyEn:
              'Never worry about accidental deletions: press Ctrl + Z to undo a step and Ctrl + Y to redo it. On Microsoft 365 with OneDrive, enable AutoSave to preserve changes continuously.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + N', actionKm: 'បង្កើតឯកសារថ្មី', actionEn: 'Create new document' },
          { keys: 'Ctrl + O', actionKm: 'បើកឯកសារដែលមានស្រាប់', actionEn: 'Open existing document' },
          { keys: 'Ctrl + S', actionKm: 'រក្សាទុកឯកសារ', actionEn: 'Save document' },
          { keys: 'Ctrl + Z / Y', actionKm: 'ត្រឡប់ក្រោយ / ទៅមុខ', actionEn: 'Undo / Redo' },
        ],
        exerciseKm: 'បង្កើតឯកសារថ្មីមួយ វាយឈ្មោះ សាលា/អង្គភាព និងកាលបរិច្ឆេទថ្ងៃនេះ រួចរក្សាទុកទាំង .docx និង .pdf នៅលើ Desktop។',
        exerciseEn: 'Create a new document, type your name, school/company, and today’s date, then save it as both .docx and .pdf.',
        quiz: [
          {
            id: 'w1-q1',
            questionKm: 'តើគួររក្សាទុកឯកសារជាប្រភេទណា ដើម្បីកុំឱ្យខូចពុម្ពអក្សរខ្មែរពេលផ្ញើឱ្យអ្នកដទៃ?',
            questionEn: 'Which file format best preserves Khmer fonts when sharing with others?',
            optionsKm: ['PDF (.pdf)', 'Text (.txt)', 'Image (.bmp)'],
            optionsEn: ['PDF (.pdf)', 'Text (.txt)', 'Image (.bmp)'],
            correctIndex: 0,
            explanationKm: 'PDF ចាក់សោប្លង់ទំព័រ និងពុម្ពអក្សរឱ្យនៅដូចដើមគ្រប់កុំព្យូទ័រ និងទូរស័ព្ទ។',
            explanationEn: 'PDF locks layout and embedded fonts so documents look identical everywhere.',
          },
          {
            id: 'w1-q2',
            questionKm: 'តើគ្រាប់ចុចកាត់អ្វីប្រើសម្រាប់ត្រឡប់ក្រោយពេលលុបខុស?',
            questionEn: 'Which shortcut undoes an accidental deletion?',
            optionsKm: ['Ctrl + S', 'Ctrl + Z', 'Ctrl + P'],
            optionsEn: ['Ctrl + S', 'Ctrl + Z', 'Ctrl + P'],
            correctIndex: 1,
            explanationKm: 'Ctrl + Z ប្រើសម្រាប់ Undo (ត្រឡប់ក្រោយ)។',
            explanationEn: 'Ctrl + Z performs Undo.',
          },
        ],
      },
      {
        id: 'word-ch2',
        order: 2,
        titleKm: 'ការកំណត់ទម្រង់អក្សរខ្មែរ និងអង់គ្លេស (Formatting)',
        titleEn: 'Formatting Khmer & English Text',
        summaryKm: 'ជ្រើសរើស Font ខ្មែរឱ្យស្អាត តម្រឹមអត្ថបទ គម្លាតបន្ទាត់ និងបញ្ជីចំណុច',
        summaryEn: 'Pick clean Khmer fonts, adjust alignment, line spacing, and bullet lists',
        readMinutes: 8,
        sections: [
          {
            headingKm: 'ការជ្រើសរើសពុម្ពអក្សរខ្មែរ និងទំហំស្តង់ដារ',
            headingEn: 'Standard Khmer Fonts and Sizes',
            bodyKm:
              'សម្រាប់ឯកសារផ្លូវការនៅកម្ពុជា ចំណងជើងធំៗនិយមប្រើ Khmer OS Muol Light (ទំហំ 12–16pt) ចំណែកខ្លឹមសារអត្ថបទនិយមប្រើ Khmer OS Siemreap ឬ Khmer OS Battambang (ទំហំ 10–12pt)។ សម្រាប់អង់គ្លេស អាចផ្គូផ្គងជាមួយ Calibri, Arial ឬ Segoe UI។',
            bodyEn:
              'In formal Cambodian documents, titles commonly use Khmer OS Muol Light (12–16pt), while body text uses Khmer OS Siemreap or Khmer OS Battambang (10–12pt). Pair English text with Calibri, Arial, or Segoe UI.',
            tipKm: 'បើចង់កំណត់ទំហំអក្សរខ្មែរដាច់ដោយឡែកពីអង់គ្លេស សូមចុចព្រួញតូចនៅជ្រុង Font (Ctrl + D) ហើយកំណត់ក្នុងប្រអប់ Complex scripts។',
            tipEn: 'Press Ctrl + D to open the Font dialog and set Khmer font size separately under Complex scripts.',
          },
          {
            headingKm: 'ការតម្រឹមអត្ថបទ និងគម្លាតបន្ទាត់ (Paragraph)',
            headingEn: 'Alignment and Line Spacing',
            bodyKm:
              'ប្រើ Align Left សម្រាប់ចំណងជើងតូច/បញ្ជី, Center សម្រាប់ចំណងជើងកណ្តាល និង Justify សម្រាប់កថាខណ្ឌផ្លូវការឱ្យគែមទាំងសងខាងស្មើស្អាត។ កំណត់ Line Spacing 1.15 ឬ 1.3 ដើម្បីកុំឱ្យជើងអក្សរ និងស្រៈលើ-ក្រោមប៉ះគ្នា។',
            bodyEn:
              'Use Align Left for lists, Center for headings, and Justify for polished body paragraphs. Set Line Spacing to 1.15–1.3 so Khmer subscripts and upper vowels never collide.',
            stepsKm: [
              'ជ្រើសរើសអត្ថបទ (Ctrl + A ដើម្បីជ្រើសរើសទាំងអស់)។',
              'ចុច Home → Line and Paragraph Spacing → ជ្រើស 1.15 ឬ 1.5។',
              'ប្រើ Bullets ឬ Numbering ដើម្បីបំបែកចំណុចឱ្យងាយស្រួលអាន។',
            ],
            stepsEn: [
              'Select the text (press Ctrl + A to select the whole document).',
              'Go to Home → Line and Paragraph Spacing → choose 1.15 or 1.5.',
              'Use Bullets or Numbering to organize key points clearly.',
            ],
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + B / I / U', actionKm: 'អក្សរដិត / ទ្រេត / គូសបន្ទាត់ក្រោម', actionEn: 'Bold / Italic / Underline' },
          { keys: 'Ctrl + E / L / J', actionKm: 'តម្រឹមកណ្តាល / ឆ្វេង / ស្មើសងខាង', actionEn: 'Center / Left / Justify' },
          { keys: 'Ctrl + D', actionKm: 'បើកផ្ទាំងកំណត់ Font លម្អិត', actionEn: 'Open Font dialog' },
          { keys: 'Ctrl + ] / [', actionKm: 'បង្កើន / បន្ថយទំហំអក្សរ', actionEn: 'Increase / Decrease font size' },
        ],
        exerciseKm: 'វាយអត្ថបទ ២ កថាខណ្ឌអំពីគោលដៅសិក្សារបស់អ្នក។ ដាក់ចំណងជើងកណ្តាលជា Font Muol Light 14pt និងខ្លឹមសារជា Battambang 11pt តម្រឹម Justify គម្លាត 1.3។',
        exerciseEn: 'Type two paragraphs about your study goals. Center the title in bold 14pt, and justify the body in 11pt with 1.3 line spacing.',
        quiz: [
          {
            id: 'w2-q1',
            questionKm: 'តើ Line Spacing ប៉ុន្មានស័ក្តិសមសម្រាប់អត្ថបទខ្មែរដើម្បីកុំឱ្យជើងអក្សរ និងស្រៈប៉ះគ្នា?',
            questionEn: 'Which line spacing prevents Khmer vowels and subscripts from overlapping?',
            optionsKm: ['0.8', '1.15 ដល់ 1.3', '3.0'],
            optionsEn: ['0.8', '1.15 to 1.3', '3.0'],
            correctIndex: 1,
            explanationKm: 'គម្លាត 1.15 ដល់ 1.3 ផ្តល់ចន្លោះល្មមស្អាត និងងាយអាន។',
            explanationEn: '1.15–1.3 leaves comfortable vertical breathing room for Khmer clusters.',
          },
          {
            id: 'w2-q2',
            questionKm: 'តើគ្រាប់ចុចកាត់អ្វីប្រើសម្រាប់តម្រឹមអត្ថបទឱ្យស្មើសងខាង (Justify)?',
            questionEn: 'Which shortcut justifies a paragraph on both margins?',
            optionsKm: ['Ctrl + J', 'Ctrl + R', 'Ctrl + E'],
            optionsEn: ['Ctrl + J', 'Ctrl + R', 'Ctrl + E'],
            correctIndex: 0,
            explanationKm: 'Ctrl + J តម្រឹម Justify ស្មើសងខាង។',
            explanationEn: 'Ctrl + J applies Justify alignment.',
          },
        ],
      },
      {
        id: 'word-ch3',
        order: 3,
        titleKm: 'ការកំណត់ទំព័រ ក្បាលទំព័រ និងការបោះពុម្ព',
        titleEn: 'Page Setup, Headers & Printing',
        summaryKm: 'កំណត់ទំហំក្រដាស A4, Margins, បញ្ចូលលេខទំព័រ និង Print Preview',
        summaryEn: 'Set A4 paper size, margins, page numbers, and check Print Preview',
        readMinutes: 7,
        sections: [
          {
            headingKm: 'កំណត់ទំហំក្រដាស A4 និងគែមទំព័រ (Margins)',
            headingEn: 'A4 Paper Size and Margins',
            bodyKm:
              'ឯកសារការិយាល័យ និងសាលារៀននៅកម្ពុជាប្រើទំហំក្រដាស A4 (210 × 297 mm) ជានិច្ច។ មុននឹងចាប់ផ្តើមវាយឯកសារវែង សូមចូលទៅ Layout → Size → A4 ហើយជ្រើស Margins ជា Normal (1 inch) ឬ Narrow (0.5 inch)។',
            bodyEn:
              'Offices and schools in Cambodia almost always use A4 paper (210 × 297 mm). Before writing long documents, choose Layout → Size → A4 and pick Normal or Narrow margins.',
            stepsKm: [
              'ចុច Tab Layout → Size → ជ្រើស A4។',
              'ចុច Orientation ជ្រើស Portrait (បញ្ឈរ) ឬ Landscape (ផ្តេក សម្រាប់តារាងធំ)។',
              'ចុច Insert → Page Number → Bottom of Page ដើម្បីដាក់លេខទំព័រស្វ័យប្រវត្តិ។',
            ],
            stepsEn: [
              'Open Layout → Size → select A4.',
              'Choose Orientation: Portrait or Landscape (great for wide tables).',
              'Go to Insert → Page Number → Bottom of Page for automatic numbering.',
            ],
            tipKm: 'បើចង់ឱ្យទំព័រគម្រប (Cover Page) គ្មានលេខទំព័រ សូមធីក Different First Page ក្នុង Header & Footer។',
            tipEn: 'Check "Different First Page" inside Header & Footer to hide the page number on cover pages.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + Enter', actionKm: 'បំបែកទំព័រថ្មី (Page Break)', actionEn: 'Insert Page Break' },
          { keys: 'Ctrl + P', actionKm: 'បើកផ្ទាំងបោះពុម្ព & Preview', actionEn: 'Open Print & Preview' },
        ],
        exerciseKm: 'រៀបចំឯកសារ ២ ទំព័រ (A4) ដោយប្រើ Ctrl + Enter បំបែកទំព័រ ដាក់ Header ឈ្មោះឯកសារ និងដាក់លេខទំព័រនៅខាងក្រោម។',
        exerciseEn: 'Create a 2-page A4 document using Ctrl + Enter, add a Header title, and insert bottom page numbers.',
        quiz: [
          {
            id: 'w3-q1',
            questionKm: 'តើគួរប្រើគ្រាប់ចុចអ្វីដើម្បីចាប់ផ្តើមទំព័រថ្មីឱ្យមានរបៀប ជំនួសការចុច Enter ច្រើនដង?',
            questionEn: 'What should you use to start a new page cleanly instead of pressing Enter repeatedly?',
            optionsKm: ['Ctrl + Enter (Page Break)', 'Spacebar ច្រើនដង', 'Shift + Tab'],
            optionsEn: ['Ctrl + Enter (Page Break)', 'Multiple Spaces', 'Shift + Tab'],
            correctIndex: 0,
            explanationKm: 'Page Break (Ctrl + Enter) រក្សាទំព័រថ្មីមិនឱ្យរំកិលខូចនៅពេលបន្ថែមអត្ថបទខាងលើ។',
            explanationEn: 'Page Break keeps the next page aligned even when you edit earlier paragraphs.',
          },
        ],
      },
      {
        id: 'word-ch4',
        order: 4,
        titleKm: 'តារាង រូបភាព និងរាង (Tables & Visuals)',
        titleEn: 'Tables, Pictures & Shapes',
        summaryKm: 'បង្កើតតារាង Merge Cells បន្ថែមរូបភាព និងតម្រឹមអត្ថបទជុំវិញរូប',
        summaryEn: 'Build styled tables, merge cells, insert images, and wrap text cleanly',
        readMinutes: 7,
        sections: [
          {
            headingKm: 'ការបង្កើត និងកែតារាងឱ្យស្អាត',
            headingEn: 'Creating Clean Tables',
            bodyKm:
              'ចូលទៅ Insert → Table រួចអូសជ្រើសចំនួនជួរឈរ (Columns) និងជួរដេក (Rows)។ អ្នកអាចជ្រើសក្រឡាច្រើន ហើយ Right-Click → Merge Cells ដើម្បីបញ្ចូលគ្នាធ្វើជាក្បាលតារាង។ ប្រើ AutoFit to Window ដើម្បីឱ្យតារាងសមនឹងទទឹងក្រដាស។',
            bodyEn:
              'Use Insert → Table to pick columns and rows. Select cells and right-click → Merge Cells for table headers. Use AutoFit to Window to keep tables inside page margins.',
          },
          {
            headingKm: 'ការដាក់រូបភាពដោយមិនរញ៉េរញ៉ៃ',
            headingEn: 'Inserting & Positioning Pictures',
            bodyKm:
              'ក្រោយពេល Insert → Pictures សូមចុចរូបភាព → Wrap Text → ជ្រើស Square ឬ Tight ដើម្បីអាចអូសរូបភាពទៅដាក់ជ្រុងណាមួយនៃអត្ថបទបានងាយស្រួល។',
            bodyEn:
              'After Insert → Pictures, click the image → Wrap Text → choose Square or Tight so you can move it smoothly beside your text.',
          },
        ],
        shortcuts: [
          { keys: 'Tab (ក្នុងតារាង)', actionKm: 'ទៅក្រឡាបន្ទាប់ / បន្ថែមជួរថ្មីនៅចុងតារាង', actionEn: 'Next cell / Add row at end' },
          { keys: 'Shift + Tab', actionKm: 'ត្រឡប់ទៅក្រឡាមុន', actionEn: 'Move to previous cell' },
        ],
        exerciseKm: 'បង្កើតតារាងកាលវិភាគសិក្សា ៦ ជួរឈរ (ថ្ងៃច័ន្ទ-សៅរ៍) និង ៤ ជួរដេក ដាក់ពណ៌ផ្ទៃក្បាលតារាងឱ្យស្អាត។',
        exerciseEn: 'Build a weekly study schedule table (6 columns × 4 rows) with a shaded header row.',
        quiz: [
          {
            id: 'w4-q1',
            questionKm: 'តើមុខងារអ្វីប្រើសម្រាប់បញ្ចូលក្រឡាតារាង ២ ឬ ៣ ឱ្យទៅជាក្រឡាតែមួយ?',
            questionEn: 'Which command combines multiple table cells into one?',
            optionsKm: ['Split Cells', 'Merge Cells', 'Wrap Text'],
            optionsEn: ['Split Cells', 'Merge Cells', 'Wrap Text'],
            correctIndex: 1,
            explanationKm: 'Merge Cells បញ្ចូលក្រឡាដែលបានជ្រើសរើសឱ្យទៅជាក្រឡាតែមួយ។',
            explanationEn: 'Merge Cells joins selected cells into a single cell.',
          },
        ],
      },
      {
        id: 'word-ch5',
        order: 5,
        titleKm: 'Styles និងការបង្កើតមាតិកាស្វ័យប្រវត្តិ (TOC)',
        titleEn: 'Styles & Automatic Table of Contents',
        summaryKm: 'ប្រើ Heading 1/2/3 បង្កើតមាតិកាស្វ័យប្រវត្តិ និង Update បានមួយចុច',
        summaryEn: 'Apply Heading 1/2/3 styles to generate and update a Table of Contents',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'ហេតុអ្វីត្រូវប្រើ Heading Styles?',
            headingEn: 'Why Use Heading Styles?',
            bodyKm:
              'សម្រាប់សៀវភៅ ឬនិក្ខេបបទ អ្នកមិនចាំបាច់វាយលេខទំព័រមាតិកាដោយដៃទេ។ កំណត់ចំណងជើងជំពូកជា Heading 1 និងចំណងជើងរងជា Heading 2 ក្នុង Home → Styles។',
            bodyEn:
              'For reports or theses, never type TOC page numbers manually. Mark chapter titles as Heading 1 and subheadings as Heading 2 under Home → Styles.',
            stepsKm: [
              'ជ្រើសរើសចំណងជើងទាំងអស់ហើយដាក់ Heading 1 / Heading 2។',
              'ដាក់ Cursor នៅទំព័រមាតិកា រួចចុច References → Table of Contents → ជ្រើស Automatic Table 1។',
              'ពេលកែឯកសារហើយ ចុច Update Table → Update entire table ដើម្បីធ្វើបច្ចុប្បន្នភាពលេខទំព័រ។',
            ],
            stepsEn: [
              'Tag chapter and section titles with Heading 1 / Heading 2.',
              'Place the cursor on the TOC page and click References → Table of Contents.',
              'After edits, click Update Table → Update entire table.',
            ],
          },
        ],
        exerciseKm: 'បង្កើតឯកសារ ៣ ជំពូក (Heading 1) ដែលជំពូកនីមួយៗមានចំណងជើងរង ២ (Heading 2) រួចបង្កើត Table of Contents នៅទំព័រទី ១។',
        exerciseEn: 'Create a 3-chapter outline using Heading 1 and Heading 2, then insert an automatic Table of Contents on page 1.',
        quiz: [
          {
            id: 'w5-q1',
            questionKm: 'តើត្រូវកំណត់ចំណងជើងជាអ្វីជាមុន ទើប Word បង្កើតមាតិកាស្វ័យប្រវត្តិបាន?',
            questionEn: 'What must be applied to titles before Word can generate an automatic TOC?',
            optionsKm: ['Heading Styles (Heading 1, 2...)', 'Bold ធម្មតា', 'Highlight ពណ៌លឿង'],
            optionsEn: ['Heading Styles (Heading 1, 2...)', 'Bold text only', 'Yellow highlight'],
            correctIndex: 0,
            explanationKm: 'Word ស្គាល់ចំណងជើងមាតិកាតាមរយៈ Heading Styles។',
            explanationEn: 'Word reads Heading Styles to build the Table of Contents automatically.',
          },
        ],
      },
      {
        id: 'word-ch6',
        order: 6,
        titleKm: 'លិខិតរដ្ឋបាលខ្មែរ CV និងគ្រាប់ចុចកាត់សំខាន់ៗ',
        titleEn: 'Khmer Official Letters, CV & Cheat Sheet',
        summaryKm: 'រចនាសម្ព័ន្ធលិខិតស្នើសុំផ្លូវការ គន្លឹះធ្វើ CV និងតារាង Shortcut ពេញលេញ',
        summaryEn: 'Formal Khmer letter layout, CV tips, and complete Word shortcut sheet',
        readMinutes: 7,
        sections: [
          {
            headingKm: 'រចនាសម្ព័ន្ធលិខិតស្នើសុំផ្លូវការខ្មែរ',
            headingEn: 'Standard Khmer Formal Letter Structure',
            bodyKm:
              'លិខិតរដ្ឋបាលខ្មែរជាទូទៅរួមមាន៖ ព្រះរាជាណាចក្រកម្ពុជា / ជាតិ សាសនា ព្រះមហាក្សត្រ (កណ្តាលទំព័រ), ឈ្មោះអង្គភាព/សាមីខ្លួន (ខាងឆ្វេង), គោរពជូន..., កម្មវត្ថុ៖..., សេចក្តីដូចមានចែងក្នុងកម្មវត្ថុខាងលើ..., កាលបរិច្ឆេទ និងហត្ថលេខា (ខាងស្តាំ)។',
            bodyEn:
              'Standard Cambodian letters place the national motto at the top center, sender details on the top left, recipient ("គោរពជូន"), subject ("កម្មវត្ថុ"), clear body paragraphs, and date/signature aligned on the bottom right.',
            tipKm: 'ប្រើតារាងគ្មានស៊ុម (No Border Table ២ ជួរឈរ) ដើម្បីរៀបចំកាលបរិច្ឆេទ និងហត្ថលេខាឱ្យស្មើស្អាត ងាយស្រួលជាងប្រើ Space។',
            tipEn: 'Use a borderless 2-column table to align dates and signature blocks accurately instead of pressing Space.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + A', actionKm: 'ជ្រើសរើសអត្ថបទទាំងអស់', actionEn: 'Select all' },
          { keys: 'Ctrl + C / X / V', actionKm: 'ចម្លង / កាត់ / បិទភ្ជាប់', actionEn: 'Copy / Cut / Paste' },
          { keys: 'Ctrl + F', actionKm: 'ស្វែងរកពាក្យក្នុងឯកសារ', actionEn: 'Find text' },
          { keys: 'Ctrl + H', actionKm: 'ស្វែងរក និងជំនួសពាក្យ (Find & Replace)', actionEn: 'Find and Replace' },
          { keys: 'Ctrl + K', actionKm: 'បញ្ចូលតំណភ្ជាប់ (Hyperlink)', actionEn: 'Insert Hyperlink' },
          { keys: 'F12', actionKm: 'Save As (រក្សាទុកជាឈ្មោះថ្មី ឬ PDF)', actionEn: 'Open Save As dialog' },
        ],
        exerciseKm: 'រៀបចំ CV ១ ទំព័រ A4 ឬលិខិតស្នើសុំច្បាប់ឈប់សម្រាកផ្លូវការ រួច Export ជា PDF។',
        exerciseEn: 'Build a clean 1-page A4 resume (CV) or formal leave request letter and export it as PDF.',
        quiz: [
          {
            id: 'w6-q1',
            questionKm: 'តើគួរប្រើគ្រាប់ចុចកាត់អ្វីដើម្បីស្វែងរក និងជំនួសពាក្យដដែលៗទាំងអស់ក្នុងឯកសារ?',
            questionEn: 'Which shortcut opens Find and Replace?',
            optionsKm: ['Ctrl + H', 'Ctrl + K', 'Ctrl + B'],
            optionsEn: ['Ctrl + H', 'Ctrl + K', 'Ctrl + B'],
            correctIndex: 0,
            explanationKm: 'Ctrl + H បើក Find & Replace ដើម្បីកែពាក្យរួមគ្នាបានលឿន។',
            explanationEn: 'Ctrl + H opens Find & Replace for quick bulk text updates.',
          },
        ],
      },
    ],
  },
  {
    id: 'excel',
    shortName: 'Excel',
    titleKm: 'សៀវភៅ Microsoft Excel',
    titleEn: 'Microsoft Excel Handbook',
    subtitleKm: 'រៀនគណនាទិន្នន័យ រូបមន្ត SUM, AVERAGE, IF, VLOOKUP, ក្រាហ្វ និងការគ្រប់គ្រងតារាង',
    subtitleEn: 'Master spreadsheets, essential formulas, IF/VLOOKUP logic, charts, and printing',
    levelKm: 'មូលដ្ឋាន → វិភាគទិន្នន័យ',
    levelEn: 'Beginner → Data Skills',
    accent: 'emerald',
    chapters: [
      {
        id: 'excel-ch1',
        order: 1,
        titleKm: 'មូលដ្ឋាន Workbook, Cell និងការបញ្ចូលទិន្នន័យ',
        titleEn: 'Workbook, Cells & Data Entry',
        summaryKm: 'យល់ពីអាសយដ្ឋានក្រឡា (A1, B2), AutoFill និងការជ្រើសរើសជួរទិន្នន័យ',
        summaryEn: 'Understand cell references (A1, B2), AutoFill, and data entry best practices',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'Columns, Rows និង Cell Reference',
            headingEn: 'Columns, Rows, and Cell References',
            bodyKm:
              'Excel មានទម្រង់ជាតារាង៖ ជួរឈរ (Columns) ហៅតាមអក្សរ A, B, C... ជួរដេក (Rows) ហៅតាមលេខ 1, 2, 3...។ ចំណុចប្រសព្វគ្នាហៅថា Cell ឧ. B3 មានន័យថាជួរឈរ B ជួរដេក 3។ Range ដូចជា B2:B10 មានន័យថាពី B2 ដល់ B10។',
            bodyEn:
              'Excel organizes data in Columns (A, B, C...) and Rows (1, 2, 3...). Their intersection is a Cell (e.g., B3). A group of cells such as B2:B10 is called a Range.',
            stepsKm: [
              'វាយ 1 ក្នុង A2 និង 2 ក្នុង A3។',
              'ជ្រើសរើសទាំង A2 និង A3 រួចអូសជ្រុងខាងក្រោមស្តាំ (Fill Handle) ចុះក្រោម ដើម្បីបំពេញលេខ 1, 2, 3, 4... ស្វ័យប្រវត្តិ។',
              'ប្រើ Alt + Enter ដើម្បីចុះបន្ទាត់ថ្មីក្នុងក្រឡាតែមួយ។',
            ],
            stepsEn: [
              'Type 1 in A2 and 2 in A3.',
              'Select both cells and drag the bottom-right Fill Handle down to auto-number rows.',
              'Press Alt + Enter to start a new line inside a single cell.',
            ],
            tipKm: 'កុំវាយនិមិត្តសញ្ញា "$" ឬ "៛" ដោយដៃភ្ជាប់ជាមួយលេខ! វាយតែលេខសុទ្ធ រួចប្រើ Number Format ទើបគណនារូបមន្តបាន។',
            tipEn: 'Never type "$" or "៛" manually inside numbers; enter plain digits and apply Currency formatting so formulas calculate cleanly.',
          },
        ],
        shortcuts: [
          { keys: 'Alt + Enter', actionKm: 'ចុះបន្ទាត់ថ្មីក្នុងក្រឡាតែមួយ', actionEn: 'New line inside a cell' },
          { keys: 'Ctrl + Arrow', actionKm: 'លោតទៅចុងជួរទិន្នន័យភ្លាមៗ', actionEn: 'Jump to edge of data range' },
          { keys: 'F2', actionKm: 'កែប្រែទិន្នន័យក្នុងក្រឡាបច្ចុប្បន្ន', actionEn: 'Edit active cell' },
        ],
        exerciseKm: 'បង្កើតតារាងបញ្ជីសិស្ស ៥ នាក់ មាន៖ ល.រ (AutoFill), ឈ្មោះសិស្ស, អាយុ និងលេខទូរស័ព្ទ។',
        exerciseEn: 'Create a 5-row student roster with auto-filled IDs, names, ages, and phone numbers.',
        quiz: [
          {
            id: 'e1-q1',
            questionKm: 'តើនិមិត្តសញ្ញា A1:A10 មានន័យដូចម្តេចក្នុង Excel?',
            questionEn: 'What does A1:A10 represent in Excel?',
            optionsKm: ['ជួរក្រឡាចាប់ពី A1 ដល់ A10', 'A1 ចែកនឹង A10', 'តែ A1 និង A10'],
            optionsEn: ['All cells from A1 through A10', 'A1 divided by A10', 'Only A1 and A10'],
            correctIndex: 0,
            explanationKm: 'សញ្ញាចុចពីរ (:) តំណាងឱ្យ Range ពីក្រឡាដើមដល់ក្រឡាចុង។',
            explanationEn: 'The colon (:) defines a continuous range from A1 to A10.',
          },
        ],
      },
      {
        id: 'excel-ch2',
        order: 2,
        titleKm: 'ការតុបតែងតារាង លេខរៀង និង Conditional Formatting',
        titleEn: 'Formatting, Currency & Conditional Rules',
        summaryKm: 'Borders, Wrap Text, Currency ($ / ៛) និងបង្ហាញពណ៌ស្វ័យប្រវត្តិតាមលក្ខខណ្ឌ',
        summaryEn: 'Apply borders, Wrap Text, Currency formats, and Conditional Formatting rules',
        readMinutes: 7,
        sections: [
          {
            headingKm: 'ការកំណត់ Format លុយ ($ / ៛) និងភាគរយ',
            headingEn: 'Currency ($ / ៛) and Percentage Formatting',
            bodyKm:
              'ជ្រើសរើសក្រឡាចំនួនលុយ → Home → Number Format → Currency។ អ្នកអាចជ្រើស USD ($) ឬកំណត់ Custom Format ដូចជា #,##0" ៛"។ ចុចប៊ូតុង % ដើម្បីបង្ហាញជាភាគរយ។',
            bodyEn:
              'Select numeric cells → Home → Number Format → Currency for USD ($), or apply Custom Format #,##0" ៛" for Khmer Riel. Use % for percentages.',
          },
          {
            headingKm: 'Conditional Formatting (បន្លិចពណ៌ស្វ័យប្រវត្តិ)',
            headingEn: 'Conditional Formatting',
            bodyKm:
              'ចង់ឱ្យពិន្ទុក្រោម 50 ប្តូរជាពណ៌ក្រហមដោយស្វ័យប្រវត្តិមែនទេ? ជ្រើសជួរពិន្ទុ → Home → Conditional Formatting → Highlight Cells Rules → Less Than → វាយ 50 → Light Red Fill។',
            bodyEn:
              'Highlight scores below 50 automatically: select the score range → Home → Conditional Formatting → Highlight Cells Rules → Less Than → enter 50 → Light Red Fill.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + 1', actionKm: 'បើកផ្ទាំង Format Cells', actionEn: 'Open Format Cells dialog' },
          { keys: 'Ctrl + Shift + %', actionKm: 'កំណត់ទម្រង់ជាភាគរយ', actionEn: 'Apply Percentage format' },
          { keys: 'Ctrl + T', actionKm: 'បម្លែងជាតារាង Excel Table', actionEn: 'Convert range to Table' },
        ],
        exerciseKm: 'បញ្ចូលតម្លៃទំនិញ ៥ មុខជាលុយដុល្លារ ($) និងដាក់ Conditional Formatting ពណ៌បៃតងសម្រាប់ទំនិញថ្លៃជាង $20។',
        exerciseEn: 'Enter 5 product prices formatted as USD ($), then highlight prices above $20 in green.',
        quiz: [
          {
            id: 'e2-q1',
            questionKm: 'តើមុខងារអ្វីប្តូរពណ៌ក្រឡាដោយស្វ័យប្រវត្តិនៅពេលលេខតូចជាង 50?',
            questionEn: 'Which feature automatically colors cells when values drop below 50?',
            optionsKm: ['Merge & Center', 'Conditional Formatting', 'Wrap Text'],
            optionsEn: ['Merge & Center', 'Conditional Formatting', 'Wrap Text'],
            correctIndex: 1,
            explanationKm: 'Conditional Formatting ប្រែពណ៌តាមលក្ខខណ្ឌតម្លៃទិន្នន័យ។',
            explanationEn: 'Conditional Formatting styles cells dynamically based on rules.',
          },
        ],
      },
      {
        id: 'excel-ch3',
        order: 3,
        titleKm: 'រូបមន្តគណនាគ្រឹះ (SUM, AVERAGE, MIN, MAX, COUNT)',
        titleEn: 'Essential Math & Summary Formulas',
        summaryKm: 'រូបមន្តត្រូវចេះដំបូងគេសម្រាប់បូកសរុប មធ្យមភាគ និងរាប់ទិន្នន័យ',
        summaryEn: 'Core formulas for totals, averages, extremes, and item counts',
        readMinutes: 8,
        sections: [
          {
            headingKm: 'ច្បាប់មាសនៃរូបមន្ត Excel',
            headingEn: 'The Golden Rule of Excel Formulas',
            bodyKm:
              'រូបមន្ត Excel ទាំងអស់ត្រូវចាប់ផ្តើមដោយសញ្ញាស្មើ (=) ជានិច្ច! បន្ទាប់មកវាយឈ្មោះរូបមន្ត និងជ្រើសជួរក្រឡាក្នុងវង់ក្រចក ហើយចុច Enter។ អ្នកអាចចុច Copy រូបមន្តខាងក្រោមទៅសាកល្បងផ្ទាល់ក្នុង Excel។',
            bodyEn:
              'Every Excel formula begins with an equals sign (=). Type the function name, select your cell range inside parentheses, and press Enter. Copy any formula below to test in Excel.',
          },
        ],
        formulas: [
          {
            labelKm: 'បូកសរុប (Total)',
            labelEn: 'Total Sum',
            formula: '=SUM(B2:B10)',
            exampleKm: 'បូកពិន្ទុ ឬចំណាយពីក្រឡា B2 ដល់ B10',
            exampleEn: 'Adds all numbers from B2 through B10',
            resultKm: 'ផលបូកសរុប',
            resultEn: 'Total sum',
          },
          {
            labelKm: 'មធ្យមភាគ (Average)',
            labelEn: 'Average',
            formula: '=AVERAGE(B2:B10)',
            exampleKm: 'រកពិន្ទុមធ្យមរបស់សិស្ស',
            exampleEn: 'Calculates the mean score across B2:B10',
            resultKm: 'តម្លៃមធ្យម',
            resultEn: 'Mean value',
          },
          {
            labelKm: 'តម្លៃខ្ពស់បំផុត / ទាបបំផុត',
            labelEn: 'Highest / Lowest Value',
            formula: '=MAX(B2:B10)',
            exampleKm: 'ប្រើ MAX រកពិន្ទុខ្ពស់បំផុត ឬ =MIN(B2:B10) រកទាបបំផុត',
            exampleEn: 'Finds the highest score; swap MAX for MIN for lowest',
            resultKm: 'លេខខ្ពស់បំផុត',
            resultEn: 'Maximum',
          },
          {
            labelKm: 'រាប់ក្រឡាដែលមានទិន្នន័យ (COUNTA)',
            labelEn: 'Count Non-Empty Cells',
            formula: '=COUNTA(A2:A10)',
            exampleKm: 'រាប់ចំនួនឈ្មោះសិស្សសរុប (COUNT រាប់តែលេខ)',
            exampleEn: 'Counts text or numbers; use COUNT for numbers only',
            resultKm: 'ចំនួនសរុប',
            resultEn: 'Item count',
          },
        ],
        shortcuts: [
          { keys: 'Alt + =', actionKm: 'AutoSum បូកសរុបស្វ័យប្រវត្តិ', actionEn: 'Insert AutoSum automatically' },
        ],
        exerciseKm: 'បញ្ចូលចំណាយប្រចាំថ្ងៃ ៧ ថ្ងៃ រួចប្រើ =SUM, =AVERAGE, =MAX និង =MIN ដើម្បីវិភាគការចំណាយ។',
        exerciseEn: 'Enter 7 days of expenses, then calculate total, average, highest, and lowest spending.',
        quiz: [
          {
            id: 'e3-q1',
            questionKm: 'តើរូបមន្ត Excel ទាំងអស់ត្រូវចាប់ផ្តើមដោយសញ្ញាអ្វី?',
            questionEn: 'Which character must start every Excel formula?',
            optionsKm: ['=', '#', '@'],
            optionsEn: ['=', '#', '@'],
            correctIndex: 0,
            explanationKm: 'រូបមន្ត Excel គ្រប់យ៉ាងចាប់ផ្តើមដោយសញ្ញាស្មើ (=)។',
            explanationEn: 'Formulas always start with =.',
          },
          {
            id: 'e3-q2',
            questionKm: 'តើរូបមន្តណារាប់ចំនួនក្រឡាដែលមានឈ្មោះ (អក្សរ) និងលេខ?',
            questionEn: 'Which function counts cells containing text or numbers?',
            optionsKm: ['=COUNT()', '=COUNTA()', '=SUM()'],
            optionsEn: ['=COUNT()', '=COUNTA()', '=SUM()'],
            correctIndex: 1,
            explanationKm: 'COUNTA រាប់ក្រឡាទាំងអស់ដែលមិនទទេ រួមទាំងអក្សរ និងលេខ។',
            explanationEn: 'COUNTA counts all non-empty cells (both text and numbers).',
          },
        ],
      },
      {
        id: 'excel-ch4',
        order: 4,
        titleKm: 'រូបមន្តលក្ខខណ្ឌ និងស្វែងរក (IF, SUMIF, COUNTIF, VLOOKUP)',
        titleEn: 'Logic & Lookup Functions',
        summaryKm: 'ពិនិត្យជាប់/ធ្លាក់ បូកតាមប្រភេទ និងទាញទិន្នន័យពីតារាងផ្សេងដោយស្វ័យប្រវត្តិ',
        summaryEn: 'Check Pass/Fail, sum by category, and look up values across tables',
        readMinutes: 9,
        sections: [
          {
            headingKm: 'រូបមន្ត IF សម្រាប់សម្រេចលក្ខខណ្ឌ',
            headingEn: 'Using IF for Decisions',
            bodyKm:
              'រូបមន្ត IF ពិនិត្យលក្ខខណ្ឌមួយ ហើយផ្តល់លទ្ធផល ២ យ៉ាង៖ បើពិតបង្ហាញតម្លៃទី ១ បើមិនពិតបង្ហាញតម្លៃទី ២។ កុំភ្លេចដាក់អក្សរក្នុងសញ្ញាសម្រង់ ("...")។',
            bodyEn:
              'IF checks a condition and returns one value when true and another when false. Always wrap text outputs in double quotes ("...").',
            tipKm: 'ពេលអូសរូបមន្ត VLOOKUP ចុះក្រោម កុំភ្លេចចាក់សោតារាងយោងដោយចុច F4 (ឧ. $A$2:$C$20) ដើម្បីកុំឱ្យតារាងរំកិលខុស។',
            tipEn: 'Lock your VLOOKUP table array with F4 (e.g., $A$2:$C$20) before dragging the formula down.',
          },
        ],
        formulas: [
          {
            labelKm: 'ពិនិត្យលទ្ធផល ជាប់ / ធ្លាក់',
            labelEn: 'Pass / Fail Check',
            formula: '=IF(C2>=50,"ជាប់","ធ្លាក់")',
            exampleKm: 'បើពិន្ទុ C2 ចាប់ពី 50 ឡើងបង្ហាញ "ជាប់" បើក្រោម 50 "ធ្លាក់"',
            exampleEn: 'Returns "ជាប់" if C2 is 50+, otherwise "ធ្លាក់"',
            resultKm: 'ជាប់ / ធ្លាក់',
            resultEn: 'Pass / Fail',
          },
          {
            labelKm: 'រាប់តាមលក្ខខណ្ឌ (COUNTIF)',
            labelEn: 'Conditional Count',
            formula: '=COUNTIF(D2:D30,"ជាប់")',
            exampleKm: 'រាប់ចំនួនសិស្សដែលជាប់ក្នុងជួរ D2:D30',
            exampleEn: 'Counts how many rows equal "ជាប់"',
            resultKm: 'ចំនួនសិស្សជាប់',
            resultEn: 'Count matching criteria',
          },
          {
            labelKm: 'បូកតាមប្រភេទ (SUMIF)',
            labelEn: 'Conditional Sum',
            formula: '=SUMIF(A2:A20,"អាហារ",B2:B20)',
            exampleKm: 'បូកសរុបចំណាយតែប្រភេទ "អាហារ"',
            exampleEn: 'Sums column B where column A equals "អាហារ"',
            resultKm: 'ចំណាយអាហារសរុប',
            resultEn: 'Category total',
          },
          {
            labelKm: 'ទាញតម្លៃទំនិញ (VLOOKUP)',
            labelEn: 'Exact Lookup',
            formula: '=VLOOKUP(F2,$A$2:$C$20,2,FALSE)',
            exampleKm: 'ស្វែងរកកូដ F2 ក្នុងតារាង A2:C20 ហើយយកតម្លៃជួរឈរទី 2',
            exampleEn: 'Finds F2 in A2:C20 and returns the exact match from column 2',
            resultKm: 'ឈ្មោះ ឬតម្លៃទំនិញ',
            resultEn: 'Matched value',
          },
        ],
        exerciseKm: 'បង្កើតតារាងពិន្ទុសិស្ស ៨ នាក់ រួចប្រើ =IF សម្រាប់ "ជាប់/ធ្លាក់" និង =COUNTIF រាប់ចំនួនសិស្សជាប់សរុប។',
        exerciseEn: 'Build an 8-student gradebook using IF for Pass/Fail and COUNTIF to tally passing students.',
        quiz: [
          {
            id: 'e4-q1',
            questionKm: 'តើគ្រាប់ចុចអ្វីចាក់សោអាសយដ្ឋានក្រឡា ($A$2:$C$20) ក្នុងរូបមន្ត?',
            questionEn: 'Which key locks a cell range with $ signs (absolute reference)?',
            optionsKm: ['F2', 'F4', 'F5'],
            optionsEn: ['F2', 'F4', 'F5'],
            correctIndex: 1,
            explanationKm: 'F4 បន្ថែមសញ្ញា $ ដើម្បីចាក់សោតារាងពេលអូសរូបមន្ត។',
            explanationEn: 'Press F4 to toggle absolute references ($A$2:$C$20).',
          },
        ],
      },
      {
        id: 'excel-ch5',
        order: 5,
        titleKm: 'Filter, Sort, ក្រាហ្វ និងការបោះពុម្ពឱ្យសម ១ ទំព័រ',
        titleEn: 'Filter, Sort, Charts & Page Printing',
        summaryKm: 'តម្រៀបទិន្នន័យ បង្កើត Column/Pie Chart និងកំណត់ Fit Sheet on One Page',
        summaryEn: 'Filter tables, insert Column/Pie charts, and print neatly on one page',
        readMinutes: 7,
        sections: [
          {
            headingKm: 'Sort & Filter ដើម្បីស្វែងរកទិន្នន័យរហ័ស',
            headingEn: 'Sorting & Filtering Data',
            bodyKm:
              'ចុចក្រឡាណាមួយក្នុងតារាង → Data → Filter (Ctrl + Shift + L)។ អ្នកអាចតម្រៀបលេខពីធំទៅតូច (Largest to Smallest) ឬច្រោះយកតែខេត្ត/ប្រភេទទំនិញណាមួយបានភ្លាមៗ។',
            bodyEn:
              'Click inside your table and press Ctrl + Shift + L to toggle Filters. Sort numbers high-to-low or display only specific categories in seconds.',
          },
          {
            headingKm: 'ការបង្កើតក្រាហ្វ (Charts)',
            headingEn: 'Creating Clear Charts',
            bodyKm:
              'ជ្រើសជួរឈ្មោះ និងជួរលេខ → Insert → Recommended Charts។ ប្រើ Column Chart សម្រាប់ប្រៀបធៀបទិន្នន័យប្រចាំខែ និង Pie Chart សម្រាប់បង្ហាញសមាមាត្រភាគរយ។',
            bodyEn:
              'Select labels and values → Insert → Recommended Charts. Use Column charts for comparisons and Pie charts for percentage shares.',
          },
          {
            headingKm: 'បោះពុម្ពតារាងធំមិនឱ្យដាច់ជួរឈរ',
            headingEn: 'Printing Wide Sheets on One Page',
            bodyKm:
              'ចុច File → Print → ផ្លាស់ប្តូរ No Scaling ទៅជា Fit All Columns on One Page ហើយប្តូរជា Landscape ប្រសិនបើតារាងទូលាយ។',
            bodyEn:
              'Go to File → Print → change Scaling to Fit All Columns on One Page and switch to Landscape for wide spreadsheets.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + Shift + L', actionKm: 'បើក / បិទ Filter', actionEn: 'Toggle AutoFilter' },
          { keys: 'Alt + F1', actionKm: 'បង្កើតក្រាហ្វភ្លាមៗនៅទំព័រដដែល', actionEn: 'Insert quick chart on sheet' },
        ],
        exerciseKm: 'បង្កើតតារាងលក់ប្រចាំខែមករា-មិថុនា រួចបង្កើត Column Chart និងពិនិត្យ Print Preview ឱ្យចូលក្នុង ១ ទំព័រ Landscape។',
        exerciseEn: 'Create a Jan–Jun sales table, insert a Column chart, and fit it cleanly on one Landscape page.',
        quiz: [
          {
            id: 'e5-q1',
            questionKm: 'តើគួរជ្រើសជម្រើសអ្វីក្នុង Print ដើម្បីកុំឱ្យជួរឈរខាងស្តាំធ្លាក់ទៅទំព័រទី ២?',
            questionEn: 'Which Print Scaling option keeps wide columns from spilling onto page 2?',
            optionsKm: ['No Scaling', 'Fit All Columns on One Page', 'Double Margins'],
            optionsEn: ['No Scaling', 'Fit All Columns on One Page', 'Double Margins'],
            correctIndex: 1,
            explanationKm: 'Fit All Columns on One Page បង្រួមជួរឈរទាំងអស់ឱ្យចូលទទឹងក្រដាសតែមួយ។',
            explanationEn: 'Fit All Columns on One Page shrinks table width to fit cleanly.',
          },
        ],
      },
      {
        id: 'excel-ch6',
        order: 6,
        titleKm: 'តារាងគម្រោងថវិកា និងគ្រាប់ចុចកាត់ Excel',
        titleEn: 'Budget Practice & Excel Cheat Sheet',
        summaryKm: 'លំហាត់គ្រប់គ្រងចំណូល-ចំណាយប្រចាំខែ និងបញ្ជី Shortcut ចាំបាច់',
        summaryEn: 'Monthly budget mini-project and essential Excel shortcut reference',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'គំនិតគម្រោង៖ តារាងគ្រប់គ្រងចំណូល-ចំណាយប្រចាំខែ',
            headingEn: 'Mini-Project: Monthly Income & Expense Tracker',
            bodyKm:
              'បង្កើតតារាងមានជួរឈរ៖ កាលបរិច្ឆេទ, បរិយាយ, ប្រភេទ (ចំណូល/ចំណាយ), ទឹកប្រាក់ ($)។ បន្ថែមប្រអប់សង្ខេបខាងលើដោយប្រើ SUMIF គណនាចំណូលសរុប ចំណាយសរុប និងសមតុល្យនៅសល់ (=ចំណូល - ចំណាយ)។',
            bodyEn:
              'Create columns for Date, Description, Type (Income/Expense), and Amount ($). Add a summary box above using SUMIF for total income, total expenses, and remaining balance.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + ;', actionKm: 'បញ្ចូលកាលបរិច្ឆេទថ្ងៃនេះ', actionEn: 'Insert current date' },
          { keys: 'Ctrl + Space', actionKm: 'ជ្រើសរើសជួរឈរទាំងមូល', actionEn: 'Select entire column' },
          { keys: 'Shift + Space', actionKm: 'ជ្រើសរើសជួរដេកទាំងមូល', actionEn: 'Select entire row' },
          { keys: 'Ctrl + D', actionKm: 'Fill Down ចម្លងពីក្រឡាខាងលើ', actionEn: 'Fill Down from cell above' },
          { keys: 'Ctrl + ~', actionKm: 'បង្ហាញ/លាក់រូបមន្តទាំងអស់លើទំព័រ', actionEn: 'Show/Hide all formulas' },
        ],
        exerciseKm: 'បង្កើតតារាងថវិកាផ្ទាល់ខ្លួនយ៉ាងតិច ១០ បន្ទាត់ រួមជាមួយប្រអប់សង្ខេប ចំណូល, ចំណាយ និងប្រាក់សន្សំ។',
        exerciseEn: 'Build a personal budget sheet with at least 10 entries plus an Income, Expense, and Savings summary.',
        quiz: [
          {
            id: 'e6-q1',
            questionKm: 'តើគ្រាប់ចុចកាត់អ្វីបញ្ចូលកាលបរិច្ឆេទថ្ងៃនេះចូលក្រឡា Excel ភ្លាមៗ?',
            questionEn: 'Which shortcut inserts today’s date directly into a cell?',
            optionsKm: ['Ctrl + ;', 'Ctrl + T', 'Ctrl + D'],
            optionsEn: ['Ctrl + ;', 'Ctrl + T', 'Ctrl + D'],
            correctIndex: 0,
            explanationKm: 'Ctrl + ; (semicolon) បញ្ចូលកាលបរិច្ឆេទបច្ចុប្បន្ន។',
            explanationEn: 'Ctrl + ; stamps today’s date.',
          },
        ],
      },
    ],
  },
  {
    id: 'powerpoint',
    shortName: 'PowerPoint',
    titleKm: 'សៀវភៅ Microsoft PowerPoint',
    titleEn: 'Microsoft PowerPoint Handbook',
    subtitleKm: 'រៀនរចនាស្លាយទំនើប ស្អាត ច្បាស់ ចលនាស្រាលស្រួលមើល និងបទបង្ហាញប្រកបដោយទំនុកចិត្ត',
    subtitleEn: 'Design crisp modern slides, pair Khmer fonts, animate smoothly, and present confidently',
    levelKm: 'មូលដ្ឋាន → អ្នកធ្វើបទបង្ហាញ',
    levelEn: 'Beginner → Presenter',
    accent: 'orange',
    chapters: [
      {
        id: 'ppt-ch1',
        order: 1,
        titleKm: 'ប្លង់ស្លាយ 16:9, Themes និង Slide Master',
        titleEn: 'Widescreen 16:9 Slides, Themes & Master',
        summaryKm: 'រៀបចំទំហំស្លាយស្តង់ដារ ជ្រើស Theme និងកែ Logo/Font ទាំងអស់ក្នុង Slide Master',
        summaryEn: 'Set 16:9 slides, apply Themes, and update logos/fonts globally via Slide Master',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'កំណត់ស្លាយ Widescreen (16:9)',
            headingEn: 'Setting Widescreen (16:9)',
            bodyKm:
              'អេក្រង់ទូរទស្សន៍ និង Projector ទំនើបសុទ្ធតែប្រើសមាមាត្រ 16:9។ ពិនិត្យមើលនៅ Design → Slide Size → Widescreen (16:9) ដើម្បីកុំឱ្យស្លាយមានគែមខ្មៅសងខាងពេលបញ្ចាំង។',
            bodyEn:
              'Modern monitors and projectors use 16:9 widescreen. Verify under Design → Slide Size → Widescreen (16:9) to avoid black side bars.',
          },
          {
            headingKm: 'អាថ៌កំបាំងនៃ Slide Master',
            headingEn: 'The Power of Slide Master',
            bodyKm:
              'បើចង់ដាក់ Logo សាលា ឬកំណត់ Font ខ្មែរដូចគ្នាលើស្លាយទាំង ២០ ក្នុងពេលតែមួយ សូមចូល View → Slide Master ហើយកែនៅស្លាយមេខាងលើបំផុត រួចចុច Close Master View។',
            bodyEn:
              'To place a logo or unify Khmer fonts across 20+ slides instantly, open View → Slide Master, edit the top master slide, and click Close Master View.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + M', actionKm: 'បន្ថែមស្លាយថ្មី (New Slide)', actionEn: 'Insert New Slide' },
          { keys: 'Ctrl + D', actionKm: 'ចម្លងស្លាយ ឬរូបដែលបានជ្រើស (Duplicate)', actionEn: 'Duplicate slide or object' },
        ],
        exerciseKm: 'បង្កើតស្លាយ ៣ ទំព័រ 16:9 ហើយប្រើ Slide Master ដាក់ Footer ឈ្មោះរបស់អ្នកឱ្យលេចឡើងលើគ្រប់ស្លាយ។',
        exerciseEn: 'Create a 3-slide 16:9 deck and use Slide Master to show your name footer across all slides.',
        quiz: [
          {
            id: 'p1-q1',
            questionKm: 'តើគ្រាប់ចុចកាត់អ្វីប្រើសម្រាប់បន្ថែមស្លាយថ្មី?',
            questionEn: 'Which shortcut inserts a new slide?',
            optionsKm: ['Ctrl + N', 'Ctrl + M', 'Ctrl + S'],
            optionsEn: ['Ctrl + N', 'Ctrl + M', 'Ctrl + S'],
            correctIndex: 1,
            explanationKm: 'Ctrl + M បន្ថែមស្លាយថ្មី (Ctrl + N បង្កើត File ថ្មី)។',
            explanationEn: 'Ctrl + M inserts a new slide; Ctrl + N opens a new file.',
          },
        ],
      },
      {
        id: 'ppt-ch2',
        order: 2,
        titleKm: 'ក្បួនរចនាស្លាយឱ្យស្អាត និងងាយមើល',
        titleEn: 'Clean Slide Design Principles',
        summaryKm: 'ក្បួន 6×6, ទំហំអក្សរ, កម្រិតពណ៌ និងចន្លោះទំនេរ (Whitespace)',
        summaryEn: 'The 6×6 rule, readable font sizing, strong contrast, and clean whitespace',
        readMinutes: 7,
        sections: [
          {
            headingKm: 'ស្លាយមិនមែនជាសៀវភៅទេ!',
            headingEn: 'Slides Are Visuals, Not Documents',
            bodyKm:
              'កុំចម្លងកថាខណ្ឌវែងៗពី Word មកដាក់លើស្លាយ។ ប្រើក្បួន 6×6៖ មួយស្លាយមានប្រហែល ៥–៦ ចំណុច ហើយមួយចំណុចមានត្រឹម ៦ ពាក្យខ្លីៗ។ រក្សាពណ៌ចម្បងត្រឹម ២–៣ ពណ៌ និងទំហំអក្សរខ្លឹមសារយ៉ាងតិច 20–24pt ដើម្បីអ្នកអង្គុយជួរក្រោយមើលច្បាស់។',
            bodyEn:
              'Avoid pasting full paragraphs onto slides. Keep ~5–6 short bullet points per slide (~6 words each), limit your palette to 2–3 colors, and use at least 20–24pt text for back-row readability.',
            tipKm: 'ប្រើ Contrast ច្បាស់៖ អក្សរងងឹតលើផ្ទៃស ឬអក្សរសលើផ្ទៃខៀវ/ខ្មៅងងឹត។ កុំប្រើអក្សរពណ៌លឿងលើផ្ទៃស។',
            tipEn: 'Ensure strong contrast: dark text on light backgrounds or white text on dark colors.',
          },
        ],
        exerciseKm: 'យកកថាខណ្ឌវែង ១ មកសង្ខេបឱ្យនៅសល់ត្រឹម ៤ ចំណុចខ្លីៗលើស្លាយ ១ ទំព័រ ដោយប្រើអក្សរយ៉ាងតិច 24pt។',
        exerciseEn: 'Condense a long paragraph into 4 crisp bullets on a single slide using 24pt+ text.',
        quiz: [
          {
            id: 'p2-q1',
            questionKm: 'តើទំហំអក្សរខ្លឹមសារយ៉ាងតិចប៉ុន្មានដើម្បីអ្នកអង្គុយឆ្ងាយមើលឃើញច្បាស់?',
            questionEn: 'What is the minimum recommended body font size for presentation slides?',
            optionsKm: ['10–12pt', '20–24pt', '8pt'],
            optionsEn: ['10–12pt', '20–24pt', '8pt'],
            correctIndex: 1,
            explanationKm: 'ទំហំ 20–24pt ឡើងទៅជួយឱ្យអ្នកស្តាប់គ្រប់ជួរមើលឃើញច្បាស់លើអេក្រង់ធំ។',
            explanationEn: '20–24pt+ ensures readability from the back of a room.',
          },
        ],
      },
      {
        id: 'ppt-ch3',
        order: 3,
        titleKm: 'រូបភាព, Icons, SmartArt និងក្រាហ្វ',
        titleEn: 'Visuals, Icons, SmartArt & Charts',
        summaryKm: 'តម្រឹមវត្ថុឱ្យត្រង់ជួរ (Align), SmartArt ដំណាក់កាល និងកាត់ផ្ទៃក្រោយរូប',
        summaryEn: 'Align objects precisely, build process diagrams with SmartArt, and crop images cleanly',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'បម្លែងអត្ថបទជាដ្យាក្រាមដោយ SmartArt',
            headingEn: 'Turn Text into Visuals with SmartArt',
            bodyKm:
              'បើមានបញ្ជីដំណាក់កាល ១ → ២ → ៣ សូមចុច Insert → SmartArt → Process ឬ Right-Click លើប្រអប់អត្ថបទ → Convert to SmartArt ដើម្បីឱ្យមើលទៅវិជ្ជាជីវៈភ្លាមៗ។',
            bodyEn:
              'Turn sequential lists into sleek diagrams via Insert → SmartArt → Process, or right-click a text box → Convert to SmartArt.',
          },
          {
            headingKm: 'ការតម្រឹមវត្ថុឱ្យស្មើស្អាត (Align & Distribute)',
            headingEn: 'Align & Distribute Objects',
            bodyKm:
              'ជ្រើសរូប/កាតទាំង ៣ (Hold Shift + Click) → Shape Format → Align → Align Middle និង Distribute Horizontally ដើម្បីឱ្យគម្លាតស្មើគ្នាបេះបិទ។',
            bodyEn:
              'Select multiple cards (Shift + Click) → Shape Format → Align → Align Middle and Distribute Horizontally for pixel-even spacing.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + G', actionKm: 'បង្រួមវត្ថុច្រើនជាក្រុមតែមួយ (Group)', actionEn: 'Group selected objects' },
          { keys: 'Ctrl + Shift + G', actionKm: 'បំបែកក្រុមវិញ (Ungroup)', actionEn: 'Ungroup objects' },
        ],
        exerciseKm: 'បង្កើតស្លាយ ១ បង្ហាញជំហាន ៣ ដំណាក់កាលដោយប្រើកាត/Shape ៣ ហើយតម្រឹម Distribute Horizontally។',
        exerciseEn: 'Design a 3-step roadmap slide using aligned shapes spaced evenly with Distribute Horizontally.',
        quiz: [
          {
            id: 'p3-q1',
            questionKm: 'តើគ្រាប់ចុចកាត់អ្វីបង្រួមរូប និងអក្សរឱ្យទៅជាក្រុមតែមួយ (Group)?',
            questionEn: 'Which shortcut groups selected shapes and text together?',
            optionsKm: ['Ctrl + G', 'Ctrl + J', 'Ctrl + U'],
            optionsEn: ['Ctrl + G', 'Ctrl + J', 'Ctrl + U'],
            correctIndex: 0,
            explanationKm: 'Ctrl + G ចងភ្ជាប់វត្ថុច្រើនឱ្យផ្លាស់ទីជាមួយគ្នាបាន។',
            explanationEn: 'Ctrl + G groups objects so they move and resize together.',
          },
        ],
      },
      {
        id: 'ppt-ch4',
        order: 4,
        titleKm: 'Transitions និង Animations បែបទំនើប',
        titleEn: 'Smooth Transitions & Animations',
        summaryKm: 'ប្រើ Fade/Morph ស្រាលៗ និងគ្រប់គ្រងលំដាប់ចលនាតាម Animation Pane',
        summaryEn: 'Use subtle Fade/Morph transitions and sequence effects with Animation Pane',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'តិចតែស្អាត (Less Is More)',
            headingEn: 'Keep Motion Purposeful',
            bodyKm:
              'ជៀសវាងចលនាវិលឬលោតច្រើនពេកដែលធ្វើឱ្យអ្នកស្តាប់វិលមុខ។ ប្រើ Transition ប្រភេទ Fade ឬ Morph (រយៈពេល 0.5–0.8s) និង Entrance Animation បែប Fade ឬ Appear ដើម្បីឱ្យស្លាយមើលទៅទំនើប និងមានវិជ្ជាជីវៈ។',
            bodyEn:
              'Avoid distracting spins and bounces. Stick to clean Fade or Morph transitions (0.5–0.8s) and subtle Fade/Appear animations to keep focus on your message.',
            stepsKm: [
              'ចុច Transitions → ជ្រើស Fade → ដាក់ Duration 0.50។',
              'ចុច Animations → បើក Animation Pane ដើម្បីរៀបចំលំដាប់ចេញមុន-ក្រោយ។',
              'សាកល្បង Morph៖ Duplicate ស្លាយ ហើយពង្រីក/រំកិលរូបភាព នោះ PowerPoint នឹងធ្វើចលនារលូនដោយស្វ័យប្រវត្តិ។',
            ],
            stepsEn: [
              'Apply Transitions → Fade (0.50s) across slides.',
              'Open Animations → Animation Pane to adjust order and timing.',
              'Try Morph: duplicate a slide, move/resize an element, and watch smooth motion appear automatically.',
            ],
          },
        ],
        exerciseKm: 'បង្កើតស្លាយ ២ ទំព័រជាប់គ្នាដោយប្រើ Morph Transition ដើម្បីរំកិលចំណងជើង ឬរូបភាពពីកណ្តាលទៅជ្រុង។',
        exerciseEn: 'Create two consecutive slides using the Morph transition to animate an image or heading smoothly.',
        quiz: [
          {
            id: 'p4-q1',
            questionKm: 'តើ Transition មួយណាផ្តល់ចលនារំកិលវត្ថុរលូនបែបទំនើបរវាងស្លាយ ២?',
            questionEn: 'Which transition creates smooth automatic movement of matching objects between two slides?',
            optionsKm: ['Morph', 'Random Bars', 'Split'],
            optionsEn: ['Morph', 'Random Bars', 'Split'],
            correctIndex: 0,
            explanationKm: 'Morph តាមដានវត្ថុដូចគ្នាហើយរំកិល/ពង្រីកដោយរលូន។',
            explanationEn: 'Morph animates position, scale, and rotation seamlessly across slides.',
          },
        ],
      },
      {
        id: 'ppt-ch5',
        order: 5,
        titleKm: 'ការធ្វើបទបង្ហាញប្រកបដោយទំនុកចិត្ត (Presenter View)',
        titleEn: 'Presenting Like a Pro',
        summaryKm: 'ប្រើ Speaker Notes, Presenter View, F5 / Shift + F5 និង Export ជា Video/PDF',
        summaryEn: 'Use Speaker Notes, Presenter View, slideshow shortcuts, and Video/PDF export',
        readMinutes: 6,
        sections: [
          {
            headingKm: 'Speaker Notes & Presenter View',
            headingEn: 'Speaker Notes & Presenter View',
            bodyKm:
              'សរសេរចំណុចលម្អិតដែលអ្នកត្រូវនិយាយនៅក្នុងប្រអប់ Notes ខាងក្រោមស្លាយ។ ពេលភ្ជាប់ Projector សូមបើក Use Presenter View (Slide Show) — អ្នកនឹងឃើញ Notes និងនាឡិកាលើកុំព្យូទ័រ ចំណែកទស្សនិកជនឃើញតែស្លាយស្អាតប៉ុណ្ណោះ។',
            bodyEn:
              'Keep talking points in the Notes pane below each slide. With Presenter View active on a dual display, only you see your notes and timer while the audience sees clean slides.',
          },
        ],
        shortcuts: [
          { keys: 'F5', actionKm: 'ចាប់ផ្តើមបញ្ចាំងពីស្លាយទី ១', actionEn: 'Start slideshow from beginning' },
          { keys: 'Shift + F5', actionKm: 'ចាប់ផ្តើមបញ្ចាំងពីស្លាយបច្ចុប្បន្ន', actionEn: 'Start from current slide' },
          { keys: 'B / W', actionKm: 'ធ្វើអេក្រង់ខ្មៅ / ស ពេលកំពុងបង្ហាញ', actionEn: 'Blank screen black / white' },
          { keys: 'Ctrl + L', actionKm: 'ប្តូរ Cursor ជា Laser Pointer', actionEn: 'Switch to laser pointer' },
        ],
        exerciseKm: 'សរសេរ Speaker Notes ខ្លីៗសម្រាប់ស្លាយ ៣ ទំព័រ ហើយសាកល្បងចុច F5, B (បិទអេក្រង់ខ្មៅ) និង Esc។',
        exerciseEn: 'Add brief Speaker Notes to 3 slides, press F5 to present, test pressing B to pause, then press Esc.',
        quiz: [
          {
            id: 'p5-q1',
            questionKm: 'តើគ្រាប់ចុចអ្វីធ្វើឱ្យអេក្រង់ងងឹត (ខ្មៅ) ពេលកំពុងបញ្ចាំងស្លាយ ដើម្បីឱ្យអ្នកស្តាប់ផ្តោតមកលើអ្នកនិយាយ?',
            questionEn: 'Which key blacks out the screen during a presentation so focus returns to the speaker?',
            optionsKm: ['B', 'M', 'S'],
            optionsEn: ['B', 'M', 'S'],
            correctIndex: 0,
            explanationKm: 'ចុច B ដើម្បីបង្ហាញអេក្រង់ខ្មៅ និងចុច B ម្តងទៀតដើម្បីត្រឡប់មកស្លាយវិញ។',
            explanationEn: 'Press B to toggle a black screen (and W for white).',
          },
        ],
      },
      {
        id: 'ppt-ch6',
        order: 6,
        titleKm: 'រចនាសម្ព័ន្ធបទបង្ហាញ ៥ ស្លាយ និង Shortcut សំខាន់ៗ',
        titleEn: '5-Slide Pitch Structure & Cheat Sheet',
        summaryKm: 'គំរូស្លាយសម្រាប់សាលា ឬក្រុមហ៊ុន និងតារាងគ្រាប់ចុចកាត់ PowerPoint',
        summaryEn: 'A ready-to-use 5-slide presentation outline plus quick shortcuts',
        readMinutes: 5,
        sections: [
          {
            headingKm: 'គំរូបទបង្ហាញ ៥ ស្លាយខ្លីៗតែមានឥទ្ធិពល',
            headingEn: 'The 5-Slide Winning Structure',
            bodyKm:
              'រៀបចំលំដាប់ស្លាយឱ្យមានរឿងរ៉ាវច្បាស់លាស់៖ (1) គម្រប/ចំណងជើងទាក់ទាញ (2) បញ្ហា ឬគោលបំណង (3) ដំណោះស្រាយ / ចំណុចសំខាន់ ៣ (4) ទិន្នន័យ រូបភាព ឬឧទាហរណ៍ជាក់ស្តែង (5) សេចក្តីសន្និដ្ឋាន & អរគុណ។',
            bodyEn:
              'Follow a clear story arc: (1) Title Cover, (2) Problem or Goal, (3) 3 Key Points / Solution, (4) Visuals, Charts, or Examples, and (5) Summary & Thank You.',
          },
        ],
        shortcuts: [
          { keys: 'Ctrl + Shift + C / V', actionKm: 'ចម្លងទម្រង់ (Format Painter) ពណ៌/Font', actionEn: 'Copy / Paste formatting' },
          { keys: 'Alt + F5', actionKm: 'បើក Presenter View ភ្លាមៗ', actionEn: 'Start Presenter View' },
          { keys: 'Esc', actionKm: 'ចាកចេញពីការបញ្ចាំងស្លាយ', actionEn: 'Exit slideshow' },
        ],
        exerciseKm: 'បង្កើតបទបង្ហាញ ៥ ស្លាយណែនាំអំពីគម្រោងសិក្សា ឬអាជីវកម្មក្នុងក្តីស្រមៃរបស់អ្នក រួច Export ជា PDF។',
        exerciseEn: 'Create a 5-slide deck introducing a school project or dream business, then export it as PDF.',
        quiz: [
          {
            id: 'p6-q1',
            questionKm: 'តើគ្រាប់ចុចអ្វីចាប់ផ្តើមបញ្ចាំងពីស្លាយបច្ចុប្បន្នដែលកំពុងបើក (មិនចាប់ពីទំព័រ ១)?',
            questionEn: 'Which shortcut starts the slideshow from the current slide?',
            optionsKm: ['F5', 'Shift + F5', 'Ctrl + F5'],
            optionsEn: ['F5', 'Shift + F5', 'Ctrl + F5'],
            correctIndex: 1,
            explanationKm: 'Shift + F5 ចាប់ផ្តើមពីស្លាយដែលកំពុងជ្រើសរើសបច្ចុប្បន្ន។',
            explanationEn: 'Shift + F5 launches the slideshow right from the active slide.',
          },
        ],
      },
    ],
  },
];

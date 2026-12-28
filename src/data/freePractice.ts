import { KeyboardLanguage } from '../types/typing';

export type PracticeWordCategoryId = 'common' | 'education' | 'office' | 'english';
export type WordsCountOption = 15 | 30 | 50 | 100;
export type TimeDurationOption = 30 | 60 | 120;

export interface PracticeCategoryMeta {
  id: PracticeWordCategoryId;
  label: string;
  labelEn: string;
  labelKm: string;
  language: KeyboardLanguage;
}

export const PRACTICE_CATEGORIES: PracticeCategoryMeta[] = [
  {
    id: 'common',
    label: 'Common Words · ពាក្យទូទៅ',
    labelEn: 'Common Words',
    labelKm: 'ពាក្យទូទៅ',
    language: 'km',
  },
  {
    id: 'education',
    label: 'Education & Tech · ការសិក្សា និងបច្ចេកវិទ្យា',
    labelEn: 'Education & Tech',
    labelKm: 'ការសិក្សា និងបច្ចេកវិទ្យា',
    language: 'km',
  },
  {
    id: 'office',
    label: 'Office & Admin · ការិយាល័យ និងរដ្ឋបាល',
    labelEn: 'Office & Admin',
    labelKm: 'ការិយាល័យ និងរដ្ឋបាល',
    language: 'km',
  },
  {
    id: 'english',
    label: 'English Common · ពាក្យអង់គ្លេស',
    labelEn: 'English Common',
    labelKm: 'ពាក្យអង់គ្លេសទូទៅ',
    language: 'en',
  },
];

export const WORDS_COUNT_OPTIONS: WordsCountOption[] = [15, 30, 50, 100];
export const TIME_DURATION_OPTIONS: TimeDurationOption[] = [30, 60, 120];

export const PRACTICE_WORD_POOLS: Record<PracticeWordCategoryId, string[]> = {
  common: [
    'សង្គម',
    'ទន្លេ',
    'ការគោរព',
    'អ្នកនិពន្ធ',
    'កម្ពុជា',
    'រដូវប្រាំង',
    'កសិករ',
    'សេដ្ឋកិច្ច',
    'សុខភាព',
    'ការពិត',
    'ភ្នំពេញ',
    'ប្រាសាទ',
    'សាលារៀន',
    'សមត្ថភាព',
    'មិត្តភក្តិ',
    'បុរាណ',
    'ពេលវេលា',
    'ព្រះសីហនុ',
    'វិស្វករ',
    'បណ្ណាល័យ',
    'វប្បធម៌',
    'បាត់ដំបង',
    'ព័ត៌មាន',
    'សាកលវិទ្យាល័យ',
    'កម្មវិធី',
    'អ៊ីនធឺណិត',
    'អាកាសធាតុ',
    'ចំណេះដឹង',
    'កំពង់ចាម',
    'សន្តិភាព',
    'ការងារ',
    'វេជ្ជបណ្ឌិត',
    'ភាសាខ្មែរ',
    'បច្ចេកវិទ្យា',
    'ប្រជាជន',
    'ទូរស័ព្ទដៃ',
    'កុំព្យូទ័រ',
    'អរិយធម៌',
    'យុត្តិធម៌',
    'បទពិសោធន៍',
    'ទំនុកចិត្ត',
    'គ្រួសារ',
    'សាមគ្គីភាព',
    'ភ្នំ',
    'សៀមរាប',
    'កំពត',
    'ព្រៃឈើ',
    'ក្តារចុច',
    'សមាគម',
    'ពន្លឺ',
    'អនាគត',
    'សុភមង្គល',
  ],
  education: [
    'ការសិក្សា',
    'សៀវភៅ',
    'គ្រូបង្រៀន',
    'សិស្សានុសិស្ស',
    'វិទ្យាសាស្ត្រ',
    'គណិតវិទ្យា',
    'កុំព្យូទ័រ',
    'កម្មវិធី',
    'បច្ចេកវិទ្យា',
    'ទិន្នន័យ',
    'ការស្រាវជ្រាវ',
    'អក្សរសាស្ត្រ',
    'ការប្រឡង',
    'ចំណេះដឹង',
    'សាកលវិទ្យាល័យ',
    'បណ្ណាល័យ',
    'អ៊ីនធឺណិត',
    'ក្តារចុច',
    'ឯកសារ',
    'ជំនាញ',
    'បញ្ញាសិប្បនិម្មិត',
    'មេរៀន',
    'វគ្គសិក្សា',
    'ការអនុវត្ត',
    'ល្បឿន',
    'ភាពត្រឹមត្រូវ',
    'សញ្ញាបត្រ',
    'ថ្នាក់រៀន',
    'បទបង្ហាញ',
    'សំណួរ',
    'ចម្លើយ',
    'វិញ្ញាបនបត្រ',
    'ការអភិវឌ្ឍ',
    'គំនិតច្នៃប្រឌិត',
    'ប្រព័ន្ធ',
    'ការពិសោធន៍',
  ],
  office: [
    'ការិយាល័យ',
    'លិខិតរដ្ឋបាល',
    'របាយការណ៍',
    'កិច្ចប្រជុំ',
    'គម្រោង',
    'បុគ្គលិក',
    'ប្រធានក្រុម',
    'ឯកសារផ្លូវការ',
    'ហត្ថលេខា',
    'កាលបរិច្ឆេទ',
    'បញ្ជីឈ្មោះ',
    'ថវិកា',
    'វិក្កយបត្រ',
    'ផែនការ',
    'ទំនាក់ទំនង',
    'កិច្ចសន្យា',
    'ការងារ',
    'សំណើ',
    'សេចក្តីជូនដំណឹង',
    'កំណត់ហេតុ',
    'ពាក្យស្នើសុំ',
    'លទ្ធផល',
    'គុណភាព',
    'ប្រសិទ្ធភាព',
    'អគ្គនាយក',
    'នាយកដ្ឋាន',
    'សេវាកម្ម',
    'កិច្ចសហការ',
    'អតិថិជន',
    'ការគ្រប់គ្រង',
    'តារាងពេលវេលា',
    'សៀវភៅបញ្ជី',
  ],
  english: [
    'keyboard',
    'practice',
    'typing',
    'speed',
    'accuracy',
    'student',
    'library',
    'computer',
    'software',
    'project',
    'message',
    'science',
    'knowledge',
    'journey',
    'future',
    'focus',
    'rhythm',
    'morning',
    'network',
    'document',
    'meeting',
    'report',
    'schedule',
    'system',
    'quality',
    'memory',
    'learning',
    'garden',
    'mountain',
    'ocean',
    'window',
    'camera',
    'freedom',
    'balance',
    'courage',
    'success',
    'victory',
    'digital',
    'creative',
    'progress',
    'office',
    'energy',
    'harmony',
    'wisdom',
  ],
};

export const PRACTICE_PARAGRAPH_POOLS: Record<PracticeWordCategoryId, string[]> = {
  common: [
    'ការអានសៀវភៅ និងការសរសេរអត្ថបទជាប្រចាំ ជួយបង្កើនចំណេះដឹង ការគិតពិចារណា និងភាពច្បាស់លាស់ក្នុងការប្រើប្រាស់ពាក្យពេចន៍ភាសាខ្មែរ។ សូមព្យាយាមវាយអក្សរដោយប្រើម្រាមដៃទាំងដប់តាមទីតាំងត្រឹមត្រូវនៅលើក្តារចុច។',
    'ប្រទេសកម្ពុជាសម្បូរទៅដោយប្រាង្គប្រាសាទបុរាណ និងវប្បធម៌ដ៏រុងរឿង ដែលជាមរតកដ៏មានតម្លៃសម្រាប់កូនខ្មែរគ្រប់ជំនាន់។ ការថែរក្សាអក្សរសាស្ត្រជាតិគឺជាកាតព្វកិច្ចដ៏សំខាន់របស់យើងទាំងអស់គ្នា។',
    'សុខភាពល្អ និងទម្លាប់រស់នៅស្អាតស្អំ ជួយឱ្យយើងមានកម្លាំងមាំមួន និងស្មារតីភ្លឺស្វាងក្នុងការបំពេញការងារប្រចាំថ្ងៃ។ ការសម្រាកឱ្យបានគ្រប់គ្រាន់ និងការហាត់ប្រាណទៀងទាត់គឺជាគន្លឹះនៃសុភមង្គល។',
    'សាមគ្គីភាព និងការគោរពគ្នាទៅវិញទៅមកក្នុងសង្គម បង្កើតបានជាសន្តិភាព និងការអភិវឌ្ឍប្រកបដោយចីរភាព។ មិត្តភាពល្អ និងទំនុកចិត្តរវាងគ្នានឹងគ្នាជួយឱ្យក្រុមការងារសម្រេចបានជោគជ័យធំធេង។',
  ],
  education: [
    'ការហ្វឹកហាត់វាយអក្សរខ្មែរយូនីកូដជារៀងរាល់ថ្ងៃ ជួយឱ្យសិស្សានុសិស្សចងចាំទីតាំងគ្រាប់ចុចបានយ៉ាងស្ទាត់ជំនាញ និងបង្កើនល្បឿនការងារនៅលើកុំព្យូទ័រ។ ភាពត្រឹមត្រូវគឺជាមូលដ្ឋានគ្រឹះដ៏សំខាន់មុនពេលបង្កើនល្បឿន។',
    'បច្ចេកវិទ្យាឌីជីថល និងអ៊ីនធឺណិតបានផ្លាស់ប្តូររបៀបសិក្សាស្រាវជ្រាវរបស់សិស្ស និងនិស្សិតនៅសាកលវិទ្យាល័យ។ ការចេះប្រើប្រាស់កម្មវិធីការិយាល័យ និងក្តារចុចបានលឿនជួយសន្សំសំចៃពេលវេលាយ៉ាងច្រើន។',
    'បណ្ណាល័យគឺជាឃ្លាំងផ្ទុកចំណេះដឹងដ៏ធំទូលាយសម្រាប់អ្នកសិក្សាគ្រប់វ័យ។ ការស្រាវជ្រាវ និងការកត់ត្រាទិន្នន័យឱ្យបានត្រឹមត្រូវជួយអភិវឌ្ឍជំនាញវិទ្យាសាស្ត្រ និងគំនិតច្នៃប្រឌិត។',
  ],
  office: [
    'ការតាក់តែងលិខិតរដ្ឋបាល និងរបាយការណ៍ប្រចាំខែត្រូវការភាពច្បាស់លាស់ អក្ខរាវិរុទ្ធត្រឹមត្រូវ និងទម្រង់ឯកសារស្អាតបាត។ បុគ្គលិកការិយាល័យដែលវាយអត្ថបទបានលឿនអាចបំពេញភារកិច្ចបានទាន់ពេលវេលា។',
    'មុនពេលកិច្ចប្រជុំចាប់ផ្តើម ក្រុមការងារត្រូវរៀបចំរបៀបវារៈ ឯកសារផ្លូវការ និងបញ្ជីឈ្មោះអ្នកចូលរួមឱ្យបានរៀបរយ។ កំណត់ហេតុប្រជុំដែលច្បាស់លាស់ជួយឱ្យការអនុវត្តផែនការការងារមានប្រសិទ្ធភាពខ្ពស់។',
    'ការគ្រប់គ្រងថវិកា និងវិក្កយបត្រក្នុងស្ថាប័នត្រូវផ្អែកលើទិន្នន័យពិតប្រាកដ និងតម្លាភាព។ រាល់សំណើ និងកិច្ចសន្យាទាំងអស់ត្រូវត្រួតពិនិត្យកាលបរិច្ឆេទ និងហត្ថលេខាឱ្យបានហ្មត់ចត់។',
  ],
  english: [
    'Consistent daily typing practice builds strong muscle memory so your fingers move smoothly across the home row without looking down. Focus on accuracy first, and steady speed will naturally follow every single week.',
    'Clear communication in modern offices depends on fast, accurate writing and careful document organization. Keeping your posture upright and wrists relaxed helps you type longer with comfort and confidence.',
    'Digital tools and programming languages reward precision on every character and punctuation mark. By mastering touch typing on the QWERTY keyboard, you can turn ideas into finished work in half the time.',
  ],
};

function pickRandomWords(
  pool: string[],
  count: number,
  rng: () => number = Math.random
): string[] {
  if (pool.length === 0 || count <= 0) return [];
  const result: string[] = [];
  let prev = '';
  for (let i = 0; i < count; i++) {
    const candidates = pool.length > 1 ? pool.filter((w) => w !== prev) : pool;
    const chosen = candidates[Math.floor(rng() * candidates.length) % candidates.length];
    result.push(chosen);
    prev = chosen;
  }
  return result;
}

export function buildWordsPracticeText(
  category: PracticeWordCategoryId,
  count: WordsCountOption,
  rng: () => number = Math.random
): string {
  const pool = PRACTICE_WORD_POOLS[category] || PRACTICE_WORD_POOLS.common;
  return pickRandomWords(pool, count, rng).join(' ');
}

export function buildParagraphPracticeText(
  category: PracticeWordCategoryId,
  previousText?: string,
  rng: () => number = Math.random
): string {
  const pool = PRACTICE_PARAGRAPH_POOLS[category] || PRACTICE_PARAGRAPH_POOLS.common;
  const candidates =
    pool.length > 1 && previousText ? pool.filter((p) => p !== previousText) : pool;
  return candidates[Math.floor(rng() * candidates.length) % candidates.length];
}

export function buildTimedPracticeText(
  category: PracticeWordCategoryId,
  durationSec: TimeDurationOption,
  rng: () => number = Math.random
): string {
  const pool = PRACTICE_WORD_POOLS[category] || PRACTICE_WORD_POOLS.common;
  const wordBudget = durationSec <= 30 ? 90 : durationSec <= 60 ? 150 : 260;
  return pickRandomWords(pool, wordBudget, rng).join(' ');
}

export function getPracticeCategoryMeta(id: PracticeWordCategoryId): PracticeCategoryMeta {
  return PRACTICE_CATEGORIES.find((c) => c.id === id) || PRACTICE_CATEGORIES[0];
}

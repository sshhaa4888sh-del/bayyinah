import type { Category, LifeEvent, Procedure } from '../types/database';

export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // remove diacritics and tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[؟?!.,،؛:()\-_/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'ابغي',
  'ابي',
  'ابغا',
  'اريد',
  'كيف',
  'وش',
  'ايش',
  'ايه',
  'ما',
  'هي',
  'هو',
  'في',
  'من',
  'الي',
  'على',
  'عن',
  'هل',
  'عندي',
  'ابغ',
  'ممكن',
  'خطوات',
  'اجراءات',
  'ارفع',
  'افتح',
  'اسوي',
  'اعمل',
]);

// Colloquial Saudi expressions & intent synonyms mapped to normalized canonical phrases
const SAUDI_SYNONYM_MAP: { trigger: string[]; expand: string[] }[] = [
  {
    trigger: ['افتح محل', 'فتح محل', 'محل', 'بقاله', 'مقهي', 'كوفي', 'مطعم', 'مشروع'],
    expand: ['افتتاح محل تجاري', 'سجل تجاري', 'رخصه بلديه', 'تراخيص تجاريه', 'بلدي'],
  },
  {
    trigger: ['متجر الكتروني', 'متجر', 'سله', 'زد', 'اونلاين', 'بيع اونلاين'],
    expand: ['فتح متجر الكتروني', 'توثيق متجر', 'عمل حر', 'تجاره الكترونيه'],
  },
  {
    trigger: ['اشتريت بيت', 'شراء بيت', 'شراء شقه', 'شريت بيت', 'اشتري بيت', 'بيت جديد'],
    expand: ['شراء منزل', 'افراغ عقاري', 'نقل ملكيه عقار', 'ضريبه التصرفات العقاريه', 'كهرباء', 'عنوان وطني'],
  },
  {
    trigger: ['استاجر', 'ايجار شقه', 'شقه للايجار', 'مستاجر'],
    expand: ['استئجار منزل', 'عقد ايجار', 'ايجار', 'عنوان وطني'],
  },
  {
    trigger: ['اتزوج', 'زواج', 'بتزوج', 'ملكه', 'عقد قران', 'نكاح', 'ماذون'],
    expand: ['الزواج', 'الفحص الطبي قبل الزواج', 'توثيق عقد الزواج', 'سجل الاسره'],
  },
  {
    trigger: ['توفي والدي', 'توفيت والدتي', 'توفي', 'وفاه', 'مات', 'متوفي', 'ورث', 'ميراث'],
    expand: ['تسجيل الوفاه', 'اصدار شهاده الوفاه', 'حصر الورثه', 'حصر التركه', 'تقسيم التركه', 'الوفاه والميراث'],
  },
  {
    trigger: ['استقيل', 'بستقيل', 'استقاله', 'اترك الشغل', 'اترك الوظيفه'],
    expand: ['الاستقاله', 'مستحقات وظيفيه', 'قوي', 'تامينات اجتماعيه'],
  },
  {
    trigger: ['انفصلت', 'فصلوني', 'فصل تعسفي', 'انهاء خدمات'],
    expand: ['الفصل من العمل', 'مستحقات وظيفيه', 'شكوي عماليه', 'تامينات'],
  },
  {
    trigger: ['ارفع شكوي', 'شكوي', 'بلاغ', 'اشتكي', 'تظلم'],
    expand: ['الحقوق والشكاوي', 'تقديم شكوي ضد متجر', 'تقديم شكوي عماليه', 'الشكاوي المتعلقه بالخدمات', 'احتيال مالي'],
  },
  {
    trigger: ['نصب', 'احتيال', 'انسرقت', 'سحب من بطاقتي', 'نصبوا علي'],
    expand: ['التعرض للاحتيال المالي', 'احتيال مالي', 'البنك المركزي'],
  },
  {
    trigger: ['سياره', 'موتر', 'مبايعه', 'استماره', 'مركبه'],
    expand: ['شراء سياره مستعمله', 'شراء سياره جديده', 'بيع سياره', 'نقل ملكيه المركبه', 'تامين'],
  },
  {
    trigger: ['ساهر', 'مخالفه', 'مخالفات', 'رخصه'],
    expand: ['الاعتراض علي المخالفات', 'تجديد الرخصه', 'استخراج رخصه القياده'],
  },
  {
    trigger: ['مولود', 'ولاده', 'بيبي', 'طفل جديد', 'جاني ولد', 'جاتني بنت'],
    expand: ['تسجيل المواليد', 'الانجاب', 'شهاده ميلاد', 'سجل الاسره'],
  },
  {
    trigger: ['فريلانسر', 'عمل حر', 'وثيقه عمل حر'],
    expand: ['بدء العمل الحر', 'وثيقه العمل الحر'],
  },
  {
    trigger: ['ابتعاث', 'بعثه', 'معادله', 'شهاده جامعيه'],
    expand: ['الابتعاث', 'معادله الشهادات', 'التخرج من الجامعه'],
  },
];

function stripAlPrefix(token: string): string {
  if (token.length > 3 && token.startsWith('ال')) {
    return token.slice(2);
  }
  return token;
}

export interface SearchResults {
  categories: Category[];
  lifeEvents: LifeEvent[];
  procedures: Procedure[];
  normalizedQuery: string;
  expandedTerms: string[];
}

export function searchBayyinah(
  rawQuery: string,
  categories: Category[],
  lifeEvents: LifeEvent[],
  procedures: Procedure[]
): SearchResults {
  const normalizedQuery = normalizeArabic(rawQuery);
  if (!normalizedQuery) {
    return {
      categories: [],
      lifeEvents: [],
      procedures: [],
      normalizedQuery: '',
      expandedTerms: [],
    };
  }

  const expandedSet = new Set<string>();
  for (const entry of SAUDI_SYNONYM_MAP) {
    const matched = entry.trigger.some((t) => {
      const nt = normalizeArabic(t);
      return normalizedQuery.includes(nt) || nt.includes(normalizedQuery);
    });
    if (matched) {
      entry.expand.forEach((exp) => expandedSet.add(normalizeArabic(exp)));
    }
  }

  const rawTokens = normalizedQuery
    .split(' ')
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const queryTokens = rawTokens.length > 0 ? rawTokens : normalizedQuery.split(' ').filter(Boolean);
  const expandedTerms = Array.from(expandedSet);

  const scoreItem = (fields: { primary: string; secondary?: string; keywords?: string[] }): number => {
    const primaryNorm = normalizeArabic(fields.primary);
    const secondaryNorm = normalizeArabic(fields.secondary ?? '');
    const keywordsNorm = (fields.keywords ?? []).map(normalizeArabic);
    const combined = `${primaryNorm} ${secondaryNorm} ${keywordsNorm.join(' ')}`;

    let score = 0;

    // Exact phrase match
    if (primaryNorm === normalizedQuery) score += 120;
    else if (primaryNorm.includes(normalizedQuery)) score += 80;
    else if (keywordsNorm.some((k) => k === normalizedQuery || k.includes(normalizedQuery))) score += 65;
    else if (secondaryNorm.includes(normalizedQuery)) score += 40;

    // Synonym phrase expansion match
    for (const exp of expandedTerms) {
      if (primaryNorm.includes(exp)) score += 70;
      else if (keywordsNorm.some((k) => k.includes(exp) || exp.includes(k))) score += 45;
      else if (combined.includes(exp)) score += 25;
    }

    // Token-level match (with Arabic "ال" prefix resilience)
    let tokenMatches = 0;
    for (const token of queryTokens) {
      const bare = stripAlPrefix(token);
      if (primaryNorm.includes(token) || (bare.length >= 2 && primaryNorm.includes(bare))) {
        score += 24;
        tokenMatches++;
      } else if (
        keywordsNorm.some((k) => k.includes(token) || (bare.length >= 2 && k.includes(bare)))
      ) {
        score += 18;
        tokenMatches++;
      } else if (
        secondaryNorm.includes(token) ||
        (bare.length >= 2 && secondaryNorm.includes(bare))
      ) {
        score += 10;
        tokenMatches++;
      }
    }

    if (queryTokens.length > 1 && tokenMatches === queryTokens.length) {
      score += 25;
    }

    return score;
  };

  const matchedCategories = categories
    .map((item) => ({
      item,
      score: scoreItem({
        primary: item.title,
        secondary: item.shortDescription,
        keywords: item.searchKeywords,
      }),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const matchedLifeEvents = lifeEvents
    .map((item) => ({
      item,
      score: scoreItem({
        primary: item.title,
        secondary: `${item.subtitle} ${item.description}`,
        keywords: item.searchKeywords,
      }),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const matchedProcedures = procedures
    .map((item) => ({
      item,
      score: scoreItem({
        primary: item.title,
        secondary: `${item.summary} ${item.responsibleAuthority}`,
        keywords: item.searchKeywords,
      }),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  return {
    categories: matchedCategories,
    lifeEvents: matchedLifeEvents,
    procedures: matchedProcedures,
    normalizedQuery,
    expandedTerms,
  };
}

export const SUGGESTED_SAUDI_QUERIES = [
  'أبغى أفتح محل',
  'اشتريت بيت',
  'أبغى أتزوج',
  'توفي والدي',
  'أبغى أستقيل',
  'أبغى أفتح متجر إلكتروني',
  'كيف أرفع شكوى؟',
];

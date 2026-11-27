export const LEGAL_DISCLAIMER_AR =
  'بَيّنة منصة إرشادية مستقلة تهدف إلى تسهيل الوصول إلى المعلومات والإجراءات، ولا تمثل أي جهة حكومية. المعلومات المقدمة للتوعية والإرشاد ويُنصح بالرجوع للمنصة الرسمية المختصة للتحقق من آخر التحديثات.';

export const VARIABLE_FEES_NOTICE_AR =
  'تُحتسب حسب مساحة النشاط والمدينة عبر حاسبة المنصة الرسمية.';

export function formatSaudiDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function formatRelativeSaudiTime(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${formatArabicNumber(diffMin)} دقيقة`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `منذ ${formatArabicNumber(diffHours)} ساعة`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'أمس';
    if (diffDays < 7) return `منذ ${formatArabicNumber(diffDays)} أيام`;
    return formatSaudiDate(isoDate);
  } catch {
    return isoDate;
  }
}

export function formatArabicNumber(value: number): string {
  return new Intl.NumberFormat('ar-SA').format(value);
}

export function getRequirementLabel(type: 'required' | 'optional' | 'conditional'): string {
  switch (type) {
    case 'required':
      return 'إلزامي';
    case 'optional':
      return 'اختياري';
    case 'conditional':
      return 'مشروط';
  }
}

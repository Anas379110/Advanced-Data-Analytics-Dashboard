export type Lang = 'en' | 'ar';

export const STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Advanced Data Analytics Dashboard',
    subtitle: 'Interactive charts with real-time streaming',
    live: 'Live',
    disconnected: 'Reconnecting',
  },
  ar: {
    title: 'لوحة تحليلات البيانات المتقدمة',
    subtitle: 'مخططات تفاعلية مع بث لحظي',
    live: 'مباشر',
    disconnected: 'إعادة اتصال',
  },
};

export function dir(lang: Lang): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

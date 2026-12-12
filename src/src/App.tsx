import { useState } from 'react';
import { STRINGS, dir, type Lang } from './i18n';

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const t = STRINGS[lang];
  return (
    <div dir={dir(lang)} className="min-h-screen bg-slate-100 text-slate-900">
      <header className="flex items-center justify-between border-b border-slate-300 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-indigo-900">{t.title}</h1>
          <p className="text-sm text-slate-500">{t.subtitle}</p>
        </div>
        <button
          className="rounded-lg bg-indigo-900 px-4 py-2 text-white"
          onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
        >
          {lang === 'en' ? 'العربية' : 'English'}
        </button>
      </header>
    </div>
  );
}

import { useEffect, useId, useState } from 'react';
import { arc, area, curveStepAfter, line, pie, scaleBand, scaleLinear } from 'd3';
import { STRINGS, dir, type Lang } from './i18n';
import { useMetricStream } from './useMetricStream';

const rows = [
  { en: 'Monday', ar: 'الاثنين', value: 420 },
  { en: 'Tuesday', ar: 'الثلاثاء', value: 560 },
  { en: 'Wednesday', ar: 'الأربعاء', value: 510 },
  { en: 'Thursday', ar: 'الخميس', value: 680 },
  { en: 'Friday', ar: 'الجمعة', value: 730 },
  { en: 'Saturday', ar: 'السبت', value: 650 },
  { en: 'Sunday', ar: 'الأحد', value: 810 },
];
const modes = ['line', 'bar', 'area', 'donut', 'step', 'horizontal', 'lollipop', 'radar'] as const;
type Mode = (typeof modes)[number];
const copy = {
  en: { charts: 'Chart gallery', metric: 'Daily requests', sample: 'Sample data · Not live', badge: 'Sample data', data: 'Daily requests data table', day: 'Day', value: 'Requests', total: 'Total requests', peak: 'Busiest day', modes: ['Line', 'Bars', 'Area', 'Donut', 'Step', 'Horizontal bars', 'Lollipop', 'Radar'], intro: 'Compare eight views of the same seven days.' },
  ar: { charts: 'معرض المخططات', metric: 'الطلبات اليومية', sample: 'بيانات عينة وليست بثًا مباشرًا', badge: 'بيانات عينة', data: 'جدول بيانات الطلبات اليومية', day: 'اليوم', value: 'الطلبات', total: 'إجمالي الطلبات', peak: 'اليوم الأكثر نشاطًا', modes: ['خطي', 'أعمدة', 'مساحة', 'حلقي', 'درجي', 'أشرطة أفقية', 'نقاط بسيقان', 'رادار'], intro: 'قارن ثمانية عروض للبيانات نفسها على مدار سبعة أيام.' },
};
const ink = ['#4338ca', '#0e7490', '#15803d', '#a16207', '#be185d', '#6d28d9', '#334155'];

function Plot({ mode, lang }: { mode: Mode; lang: Lang }) {
  const id = useId();
  const n = new Intl.NumberFormat(lang);
  const x = scaleBand<number>().domain(rows.map((_, i) => i)).range(lang === 'ar' ? [548, 66] : [66, 548]).padding(.3);
  const y = scaleLinear().domain([0, 900]).range([213, 22]);
  const px = (i: number) => (x(i) ?? 0) + x.bandwidth() / 2;
  const path = line<(typeof rows)[number]>().x((_, i) => px(i)).y(r => y(r.value));
  const fill = area<(typeof rows)[number]>().x((_, i) => px(i)).y0(y(0)).y1(r => y(r.value));
  const wedges = pie<number>().sort(null)(rows.map(r => r.value));
  const ring = arc<(typeof wedges)[number]>().innerRadius(51).outerRadius(94).padAngle(.02);
  const loc = copy[lang];
  const label = (i: number) => lang === 'en' ? rows[i].en.slice(0, 3) : n.format(i + 1);
  const horizontalX = scaleLinear().domain([0, 900]).range([66, 548]);
  const horizontalY = scaleBand<number>().domain(rows.map((_, i) => i)).range([13, 208]).padding(.26);
  const radialPoint = (i: number, r: number) => {
    const a = (lang === 'ar' ? -1 : 1) * i / rows.length * 2 * Math.PI - Math.PI / 2;
    return [286 + Math.cos(a) * r, 118 + Math.sin(a) * r] as const;
  };
  const radialPolygon = (distance: (i: number) => number) => rows.map((_, i) => radialPoint(i, distance(i)).join(',')).join(' ');
  return <svg role="img" aria-labelledby={id} viewBox="0 0 572 248" className="chart-plot mx-auto block w-full max-w-3xl" style={{ direction: 'ltr' }}>
    <title id={id}>{loc.metric} / {loc.modes[modes.indexOf(mode)]}</title>
    {mode === 'horizontal' ? <>
      {[0, 300, 600, 900].map(tick => <g key={tick}>
        <line x1={horizontalX(tick)} x2={horizontalX(tick)} y1="12" y2="213" stroke="#cbd5e1" />
        <text x={horizontalX(tick)} y="237" textAnchor="middle" fill="#334155" className="chart-axis-label">{n.format(tick)}</text>
      </g>)}
      {rows.map((r, i) => <g key={r.en}>
        <rect x="66" y={horizontalY(i)} width={horizontalX(r.value) - 66} height={horizontalY.bandwidth()} rx="4" fill="#4338ca" />
        <text x="58" y={(horizontalY(i) ?? 0) + horizontalY.bandwidth() / 2} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{label(i)}</text>
      </g>)}
    </> : mode === 'radar' ? <>
      {[26, 55, 84].map(r => <polygon key={r} points={radialPolygon(() => r)} fill="none" stroke="#94a3b8" />)}
      {rows.map((row, i) => {const [x, y] = radialPoint(i, 84); const [lx, ly] = radialPoint(i, 103); return <g key={row.en}>
        <line x1="286" y1="118" x2={x} y2={y} stroke="#94a3b8" />
        <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{label(i)}</text>
      </g>;})}
      <polygon points={radialPolygon(i => rows[i].value / 900 * 84)} fill="#a5b4fc" fillOpacity=".65" stroke="#4338ca" strokeWidth="4" />
    </> : mode === 'donut' ? <g transform="translate(286 124)">{wedges.map((w, i) => <path key={i} d={ring(w) ?? undefined} fill={ink[i]} />)}</g> : <>
      {[0, 300, 600, 900].map(tick => <g key={tick}>
        <line x1="66" x2="548" y1={y(tick)} y2={y(tick)} stroke="#cbd5e1" />
        <text x="58" y={y(tick)} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{n.format(tick)}</text>
      </g>)}
      {mode === 'area' && <path d={fill(rows) ?? undefined} fill="#c7d2fe" />}
      {(mode === 'line' || mode === 'area' || mode === 'step') && <path d={(mode === 'step' ? path.curve(curveStepAfter)(rows) : path(rows)) ?? undefined} fill="none" stroke="#4338ca" strokeWidth="4" />}
      {rows.map((r, i) => <g key={r.en}>
        {mode === 'lollipop' && <line x1={px(i)} x2={px(i)} y1={y(0)} y2={y(r.value)} stroke="#4338ca" strokeWidth="3" />}
        {mode === 'bar' ? <rect x={x(i)} y={y(r.value)} width={x.bandwidth()} height={y(0) - y(r.value)} rx="4" fill="#4338ca" /> : <circle cx={px(i)} cy={y(r.value)} r="5" fill="#4338ca" />}
        <text x={px(i)} y="237" textAnchor="middle" fill="#334155" className="chart-axis-label">{label(i)}</text>
      </g>)}
    </>}
  </svg>;
}

const streamCopy = {
  en: { title: 'Updating sample metrics', note: 'Generated by the server, not customer activity.', connecting: 'Connecting', active: 'Receiving sample data', retrying: 'Reconnecting', requests: 'Requests per second', users: 'Active users', latency: 'Latency (ms)' },
  ar: { title: 'مقاييس عينة متجددة', note: 'يولّد الخادم هذه القيم ولا تمثل نشاط العملاء.', connecting: 'جارٍ الاتصال', active: 'يستقبل بيانات العينة', retrying: 'إعادة الاتصال', requests: 'الطلبات في الثانية', users: 'المستخدمون النشطون', latency: 'زمن الاستجابة (مللي ثانية)' },
};

function SampleStream({ lang }: { lang: Lang }) {
  const { status, sample } = useMetricStream();
  const c = streamCopy[lang];
  const n = new Intl.NumberFormat(lang);
  return <section aria-labelledby="stream-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 id="stream-title" className="text-xl font-bold text-indigo-950">{c.title}</h2><p className="text-sm text-slate-600">{c.note}</p></div>
      <p role="status" className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-900">{c[status]}</p>
    </div>
    <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {[[c.requests, sample?.requestsPerSec], [c.users, sample?.activeUsers], [c.latency, sample?.latencyMs]].map(([label, value]) =>
        <div key={label} className="rounded-lg bg-slate-100 p-3"><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-1 text-xl font-bold tabular-nums text-indigo-950">{typeof value === 'number' ? n.format(value) : '–'}</dd></div>)}
    </dl>
  </section>;
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [mode, setMode] = useState<Mode>('line');
  const t = STRINGS[lang];
  const c = copy[lang];
  const n = new Intl.NumberFormat(lang);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = dir(lang); }, [lang]);
  return (
    <div dir={dir(lang)} className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div><h1 className="text-xl font-bold text-indigo-950">{t.title}</h1><p className="text-sm text-slate-600">{c.charts}</p></div>
          <button type="button" lang={lang === 'en' ? 'ar' : 'en'} className="min-h-11 rounded-lg border border-indigo-200 px-4 text-sm font-semibold text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>
            {lang === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 p-5 md:py-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-indigo-950 p-5 text-white"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-indigo-100">{c.total}</p><span className="rounded-full border border-indigo-300 px-2 py-0.5 text-xs text-white">{c.badge}</span></div><p className="mt-1 text-3xl font-bold">{n.format(rows.reduce((sum, r) => sum + r.value, 0))}</p></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate-600">{c.peak}</p><span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-900">{c.badge}</span></div><p className="mt-1 text-3xl font-bold text-indigo-950">{rows.reduce((peak, row) => row.value > peak.value ? row : peak)[lang]}</p></div>
        </div>
        <section aria-labelledby="metric-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-900">{c.sample}</span>
          <h2 id="metric-title" className="mt-2 text-2xl font-bold text-indigo-950">{c.metric}</h2>
          <p className="text-sm text-slate-600">{c.intro}</p>
          <div role="group" aria-label={c.charts} className="my-4 flex flex-wrap gap-2">
            {modes.map((m, i) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={'min-h-11 rounded-lg border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ' + (mode === m ? 'border-indigo-900 bg-indigo-900 text-white' : 'border-slate-300 text-indigo-950')}>{c.modes[i]}</button>)}
          </div>
          <Plot mode={mode} lang={lang} />
          {mode === 'donut' && <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-700">{rows.map((r, i) => <li key={r.en} className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ background: ink[i] }} />{r[lang]} · {n.format(r.value)}</li>)}</ul>}
          <details className="mt-4 rounded-lg border border-slate-200">
            <summary className="cursor-pointer rounded-lg px-3 py-3 text-sm font-semibold text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700">{c.data}</summary>
            <table aria-label={c.data} className="w-full text-start text-sm"><thead className="bg-slate-100"><tr><th scope="col" className="p-2 text-start">{c.day}</th><th scope="col" className="p-2 text-start">{c.value}</th></tr></thead><tbody>{rows.map(r => <tr key={r.en} className="border-t border-slate-200"><th scope="row" className="p-2 text-start font-normal">{r[lang]}</th><td className="p-2">{n.format(r.value)}</td></tr>)}</tbody></table>
          </details>
        </section>
        <SampleStream lang={lang} />
      </main>
    </div>
  );
}

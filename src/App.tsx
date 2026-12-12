import { useEffect, useId, useState } from 'react';
import { arc, area, curveStepAfter, hierarchy, line, pie, quantileSorted, scaleBand, scaleLinear, treemap } from 'd3';
import { STRINGS, dir, type Lang } from './i18n';
import { useMetricStream } from './useMetricStream';
import { WidgetLayout } from './WidgetLayout';
import { MetricHistory } from './MetricHistory';

const rows = [
  { en: 'Monday', ar: 'الاثنين', value: 420 },
  { en: 'Tuesday', ar: 'الثلاثاء', value: 560 },
  { en: 'Wednesday', ar: 'الأربعاء', value: 510 },
  { en: 'Thursday', ar: 'الخميس', value: 680 },
  { en: 'Friday', ar: 'الجمعة', value: 730 },
  { en: 'Saturday', ar: 'السبت', value: 650 },
  { en: 'Sunday', ar: 'الأحد', value: 810 },
];
const sampleLatency = [91, 84, 102, 120, 111, 98, 132];
const modes = ['line', 'bar', 'area', 'donut', 'step', 'horizontal', 'lollipop', 'radar', 'histogram', 'waterfall', 'heatmap', 'rank', 'box', 'treemap', 'scatter', 'ecdf'] as const;
type Mode = (typeof modes)[number];
const copy = {
  en: { charts: 'Chart gallery', metric: 'Daily requests', sample: 'Sample data · Not live', badge: 'Sample data', data: 'Daily requests data table', day: 'Day', value: 'Requests', total: 'Total requests', peak: 'Busiest day', modes: ['Line', 'Bars', 'Area', 'Donut', 'Step', 'Horizontal bars', 'Lollipop', 'Radar', 'Histogram', 'Waterfall', 'Heatmap', 'Rank', 'Box plot', 'Treemap', 'Scatter', 'Cumulative share'], intro: 'Explore sixteen views of seven sample days.' },
  ar: { charts: 'معرض المخططات', metric: 'الطلبات اليومية', sample: 'بيانات عينة وليست بثًا مباشرًا', badge: 'بيانات عينة', data: 'جدول بيانات الطلبات اليومية', day: 'اليوم', value: 'الطلبات', total: 'إجمالي الطلبات', peak: 'اليوم الأكثر نشاطًا', modes: ['خطي', 'أعمدة', 'مساحة', 'حلقي', 'درجي', 'أشرطة أفقية', 'نقاط بسيقان', 'رادار', 'مدرّج تكراري', 'تراكمي', 'خريطة حرارية', 'ترتيب', 'مخطط صندوقي', 'خريطة شجرية', 'مخطط مبعثر', 'النسبة التراكمية'], intro: 'استكشف ستة عشر عرضًا لسبعة أيام من بيانات العينة.' },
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
  const unit = mode === 'histogram' ? (lang === 'ar' ? 'الأيام لكل نطاق من ١٠٠ طلب' : 'Days per 100-request bin') : mode === 'waterfall' ? (lang === 'ar' ? 'مجموع الطلبات حتى اليوم' : 'Running total of requests') : null;
  const label = (i: number) => lang === 'en' ? rows[i].en.slice(0, 3) : n.format(i + 1);
  const horizontalX = scaleLinear().domain([0, 900]).range([66, 548]);
  const horizontalY = scaleBand<number>().domain(rows.map((_, i) => i)).range([13, 208]).padding(.26);
  const radialPoint = (i: number, r: number) => {
    const a = (lang === 'ar' ? -1 : 1) * i / rows.length * 2 * Math.PI - Math.PI / 2;
    return [286 + Math.cos(a) * r, 118 + Math.sin(a) * r] as const;
  };
  const radialPolygon = (distance: (i: number) => number) => rows.map((_, i) => radialPoint(i, distance(i)).join(',')).join(' ');
  const ranked = rows.map((row, i) => ({ ...row, i })).sort((a, b) => b.value - a.value);
  const bins = [400, 500, 600, 700, 800].map(min => ({ min, count: rows.filter(r => r.value >= min && r.value < min + 100).length }));
  const totalY = scaleLinear().domain([0, 4500]).range([213, 24]);
  const binX = scaleBand<number>().domain(bins.map(b => b.min)).range([66, 548]).padding(.25);
  const binY = scaleLinear().domain([0, 3]).range([213, 24]);
  const sorted = ranked.map(r => r.value).reverse();
  const quartiles = [0, .25, .5, .75, 1].map(k => horizontalX(quantileSorted(sorted, k) ?? 0));
  type Tile = { children?: Tile[]; value?: number };
  const tree = mode === 'treemap' ? treemap<Tile>().size([476, 174]).paddingInner(4)(hierarchy<Tile>({children: rows.map(r => ({value: r.value}))}).sum(r => r.value ?? 0)).leaves() : [];
  const ratioY = scaleLinear().domain([0, 1]).range([213, 26]);
  const latencyY = scaleLinear().domain([0, 160]).range([213, 26]);
  return <svg role="img" aria-labelledby={id} viewBox="0 0 572 248" className="chart-plot mx-auto block w-full max-w-3xl" style={{ direction: 'ltr' }}>
    <title id={id}>{loc.metric} / {loc.modes[modes.indexOf(mode)]}</title>
    {unit && <desc>{unit}</desc>}
    {mode === 'box' || mode === 'scatter' || mode === 'ecdf' ? <>
      {[0, 300, 600, 900].map(k => <g key={k}><line x1={horizontalX(k)} x2={horizontalX(k)} y1="26" y2="213" stroke="#cbd5e1"/><text x={horizontalX(k)} y="237" textAnchor="middle" fill="#334155" className="chart-axis-label">{n.format(k)}</text></g>)}
      {mode === 'box' ? <>
        <line x1={quartiles[0]} x2={quartiles[4]} y1="118" y2="118" stroke="#4338ca" strokeWidth="4"/>
        <rect x={quartiles[1]} y="86" width={quartiles[3]-quartiles[1]} height="64" fill="#c7d2fe" stroke="#4338ca" strokeWidth="4"/>
        {[0, 2, 4].map(k => <line key={k} x1={quartiles[k]} x2={quartiles[k]} y1="86" y2="150" stroke="#4338ca" strokeWidth="4"/>)}
      </> : mode === 'scatter' ? <>
        {[0, 80, 160].map(k => <g key={k}><line x1="66" x2="548" y1={latencyY(k)} y2={latencyY(k)} stroke="#cbd5e1"/><text x="58" y={latencyY(k)} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{n.format(k)}</text></g>)}
        {rows.map((r,i) => <circle key={r.en} cx={horizontalX(r.value)} cy={latencyY(sampleLatency[i])} r="8" fill="#4338ca"/>)}
      </> : <>
        {[0, .5, 1].map(k => <g key={k}><line x1="66" x2="548" y1={ratioY(k)} y2={ratioY(k)} stroke="#cbd5e1"/><text x="58" y={ratioY(k)} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{n.format(k * 100)}</text></g>)}
        <path d={line<[number,number]>().curve(curveStepAfter)([[66,ratioY(0)],...sorted.map((v,i):[number,number]=>[horizontalX(v),ratioY((i+1)/sorted.length)]),[548,ratioY(1)]]) ?? undefined} fill="none" stroke="#4338ca" strokeWidth="4"/>
      </>}
    </> : mode === 'treemap' ? <>
      {tree.map((r,i)=> <g key={i}><rect x={r.x0+62} y={r.y0+34} width={r.x1-r.x0} height={r.y1-r.y0} rx="4" fill={ink[i]}/><text x={(r.x0+r.x1)/2+62} y={(r.y0+r.y1)/2+34} textAnchor="middle" dominantBaseline="middle" fill="white" className="chart-axis-label">{label(i)}</text></g>)}
    </> : mode === 'histogram' ? <>
      {[0, 1, 2, 3].map(tick => <g key={tick}><line x1="66" x2="548" y1={binY(tick)} y2={binY(tick)} stroke="#cbd5e1" /><text x="58" y={binY(tick)} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{n.format(tick)}</text></g>)}
      {bins.map(b => <g key={b.min}><rect x={binX(b.min)} y={binY(b.count)} width={binX.bandwidth()} height={binY(0) - binY(b.count)} fill="#4338ca"/><text x={(binX(b.min) ?? 0) + binX.bandwidth() / 2} y="237" textAnchor="middle" fill="#334155" className="chart-axis-label">{n.format(b.min)}+</text></g>)}
    </> : mode === 'waterfall' ? <>
      {[0, 1500, 3000, 4500].map(tick => <g key={tick}><line x1="66" x2="548" y1={totalY(tick)} y2={totalY(tick)} stroke="#cbd5e1" /><text x="58" style={{ fontSize: 14 }} y={totalY(tick)} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{n.format(tick / 1000)} {lang === 'ar' ? 'ألف' : 'k'}</text></g>)}
      {rows.map((r, i) => { const start = rows.slice(0, i).reduce((sum, row) => sum + row.value, 0); return <g key={r.en}><rect x={x(i)} y={totalY(start + r.value)} width={x.bandwidth()} height={totalY(start) - totalY(start + r.value)} rx="3" fill="#4338ca"/><text x={px(i)} y="237" textAnchor="middle" fill="#334155" className="chart-axis-label">{label(i)}</text></g>;})}
    </> : mode === 'heatmap' ? <>
      {rows.map((r, i) => <g key={r.en}><rect x={px(i)-29} y="64" width="58" height="94" rx="5" fill="#312e81" fillOpacity={.34 + (r.value-420)/800}/><text x={px(i)} y="112" dominantBaseline="middle" textAnchor="middle" fill={r.value >= 650 ? 'white' : '#111827'} className="chart-axis-label">{n.format(r.value)}</text><text x={px(i)} y="188" textAnchor="middle" fill="#334155" className="chart-axis-label">{label(i)}</text></g>)}
    </> : mode === 'rank' ? <>
      {ranked.map((row, i) => { const yy = 29 + i * 29; return <g key={row.en}><line x1="66" x2="548" y1={yy} y2={yy} stroke="#cbd5e1"/><text x="58" y={yy} dominantBaseline="middle" textAnchor="end" fill="#334155" className="chart-axis-label">{label(row.i)}</text><circle cx={horizontalX(row.value)} cy={yy} r="8" fill="#4338ca"/><text x={horizontalX(row.value)-13} y={yy} textAnchor="end" dominantBaseline="middle" fill="#334155" className="chart-axis-label">{n.format(row.value)}</text></g>;})}
    </> : mode === 'horizontal' ? <>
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
  const viewNotes = {
    en: {scatter: 'Horizontal: requests. Vertical: sample latency (ms).', ecdf: 'Horizontal: requests. Vertical: percentage of days at or below the value.', box: 'Minimum, quartiles, median and maximum requests.', treemap: 'Tile area shows each day’s proportion of total requests.'},
    ar: {scatter: 'الأفقي: الطلبات. الرأسي: زمن استجابة العينة بالمللي ثانية.', ecdf: 'الأفقي: الطلبات. الرأسي: نسبة الأيام التي لم تتجاوز القيمة.', box: 'أقل وأكبر عدد للطلبات مع الربيعات والوسيط.', treemap: 'مساحة كل مربّع تبيّن حصة اليوم من إجمالي الطلبات.'},
  };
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
        <WidgetLayout lang={lang} widgets={{ summary: <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-indigo-950 p-5 text-white"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-indigo-100">{c.total}</p><span className="rounded-full border border-indigo-300 px-2 py-0.5 text-xs text-white">{c.badge}</span></div><p className="mt-1 text-3xl font-bold">{n.format(rows.reduce((sum, r) => sum + r.value, 0))}</p></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate-600">{c.peak}</p><span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-900">{c.badge}</span></div><p className="mt-1 text-3xl font-bold text-indigo-950">{rows.reduce((peak, row) => row.value > peak.value ? row : peak)[lang]}</p></div>
        </div>,
        charts: <section aria-labelledby="metric-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-900">{c.sample}</span>
          <h2 id="metric-title" className="mt-2 text-2xl font-bold text-indigo-950">{c.metric}</h2>
          <p className="text-sm text-slate-600">{c.intro}</p>
          <div role="group" aria-label={c.charts} className="my-4 flex flex-wrap gap-2">
            {modes.map((m, i) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={'min-h-11 rounded-lg border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ' + (mode === m ? 'border-indigo-900 bg-indigo-900 text-white' : 'border-slate-300 text-indigo-950')}>{c.modes[i]}</button>)}
          </div>
          {(mode === 'histogram' || mode === 'waterfall') && <p className="text-sm text-slate-600">{mode === 'histogram' ? (lang === 'ar' ? 'عدد الأيام في كل نطاق من 100 طلب' : 'Number of days per 100-request range') : (lang === 'ar' ? 'مجموع الطلبات حتى كل يوم' : 'Running total of requests through each day')}</p>}
          {(mode === 'scatter' || mode === 'ecdf' || mode === 'box' || mode === 'treemap') && <p className="text-sm text-slate-600">{viewNotes[lang][mode]}</p>}
          <Plot mode={mode} lang={lang} />
          {mode === 'donut' && <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-700">{rows.map((r, i) => <li key={r.en} className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ background: ink[i] }} />{r[lang]} · {n.format(r.value)}</li>)}</ul>}
          <details className="mt-4 rounded-lg border border-slate-200">
            <summary className="cursor-pointer rounded-lg px-3 py-3 text-sm font-semibold text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700">{c.data}</summary>
            <table aria-label={c.data} className="w-full text-start text-sm"><thead className="bg-slate-100"><tr><th scope="col" className="p-2 text-start">{c.day}</th><th scope="col" className="p-2 text-start">{c.value}</th>{mode === 'scatter' && <th scope="col" className="p-2 text-start">{streamCopy[lang].latency}</th>}</tr></thead><tbody>{rows.map((r, i) => <tr key={r.en} className="border-t border-slate-200"><th scope="row" className="p-2 text-start font-normal">{r[lang]}</th><td className="p-2">{n.format(r.value)}</td>{mode === 'scatter' && <td className="p-2">{n.format(sampleLatency[i])}</td>}</tr>)}</tbody></table>
          </details>
        </section>,
        stream: <SampleStream lang={lang} /> }} />
        <MetricHistory lang={lang} />
      </main>
    </div>
  );
}

import { useState } from 'react';
import type { Lang } from './i18n';

const count = 1000;
const perPage = 20;
const rowHeight = 36;
const viewportHeight = 252;
const overscan = 3;
const copy = {
  en: { title: 'Sample request history', note: '1,000 generated records. Scroll the chart table or use the paged view.', index: 'Record', value: 'Requests', table: 'Scrollable sample records', accessible: 'Read records by page', prev: 'Previous page', next: 'Next page', page: 'Page' },
  ar: { title: 'سجل الطلبات للعينة', note: '١٠٠٠ سجل مولّد. مرّر الجدول أو اقرأ السجلات صفحةً صفحة.', index: 'السجل', value: 'الطلبات', table: 'سجلات العينة القابلة للتمرير', accessible: 'قراءة السجلات بالصفحات', prev: 'الصفحة السابقة', next: 'الصفحة التالية', page: 'الصفحة' },
};
const valueAt = (i: number) => 280 + (i * 97 + i % 17 * 13) % 580;

export function MetricHistory({ lang }: { lang: Lang }) {
  const [top, setTop] = useState(0);
  const [page, setPage] = useState(0);
  const t = copy[lang];
  const n = new Intl.NumberFormat(lang);
  const first = Math.max(0, Math.floor(top / rowHeight) - overscan);
  const last = Math.min(count, first + Math.ceil(viewportHeight / rowHeight) + 2 * overscan + 1);
  return <section aria-labelledby="history-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
    <h2 id="history-title" className="text-xl font-bold text-indigo-950">{t.title}</h2>
    <p className="text-sm text-slate-600">{t.note}</p>
    <div className="mt-4 rounded-lg border border-slate-200">
      <div aria-hidden="true" className="grid grid-cols-2 bg-slate-100 px-4 py-2 text-sm font-semibold"><span>{t.index}</span><span>{t.value}</span></div>
      <div role="region" aria-label={t.table} tabIndex={0} data-history-scroll style={{height:viewportHeight}} onScroll={e => setTop(e.currentTarget.scrollTop)} className="overflow-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700">
        <div aria-hidden="true" style={{height:count*rowHeight,position:'relative'}}>
          {Array.from({length:last-first},(_,j)=>first+j).map(i => <div key={i} data-history-row={i+1} style={{position:'absolute',insetInline:0,top:i*rowHeight,height:rowHeight}} className="grid grid-cols-2 items-center border-b border-slate-100 px-4 text-sm tabular-nums"><span>{n.format(i+1)}</span><span>{n.format(valueAt(i))}</span></div>)}
        </div>
      </div>
    </div>
    <details className="mt-4 rounded-lg border border-slate-200">
      <summary className="cursor-pointer px-3 py-3 text-sm font-semibold text-indigo-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700">{t.accessible}</summary>
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2">
        <button type="button" disabled={!page} onClick={()=>setPage(page-1)} className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm disabled:opacity-40">{t.prev}</button>
        <span aria-live="polite" className="text-sm">{t.page} {n.format(page+1)} / {n.format(count/perPage)}</span>
        <button type="button" disabled={page+1===count/perPage} onClick={()=>setPage(page+1)} className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm disabled:opacity-40">{t.next}</button>
      </div>
      <table aria-label={t.title} className="w-full text-sm"><thead className="bg-slate-100"><tr><th scope="col" className="p-2 text-start">{t.index}</th><th scope="col" className="p-2 text-start">{t.value}</th></tr></thead><tbody>
        {Array.from({length:perPage},(_,j)=>page*perPage+j).map(i=><tr key={i} className="border-t border-slate-100"><th scope="row" className="p-2 text-start font-normal">{n.format(i+1)}</th><td className="p-2">{n.format(valueAt(i))}</td></tr>)}
      </tbody></table>
    </details>
  </section>;
}

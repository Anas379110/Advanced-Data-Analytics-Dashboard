import { useState, type ReactNode } from 'react';
import type { Lang } from './i18n';

const defaults = ['summary', 'charts', 'stream'] as const;
type Widget = (typeof defaults)[number];
const storageKey = 'analytics-dashboard-widget-order-v1';
const copy = {
  en: { legend: 'Dashboard layout', hint: 'Drag widgets by their handles or use the move buttons.', reset: 'Reset layout', up: 'Move up', down: 'Move down', handle: 'Drag to reorder', moved: 'Widget order updated', names: { summary: 'Summary', charts: 'Charts', stream: 'Sample stream' } },
  ar: { legend: 'ترتيب اللوحة', hint: 'اسحب الأدوات من المقابض أو استخدم أزرار النقل.', reset: 'استعادة الترتيب', up: 'نقل لأعلى', down: 'نقل لأسفل', handle: 'اسحب لتغيير الترتيب', moved: 'تغيّر ترتيب الأدوات', names: { summary: 'الملخّص', charts: 'المخططات', stream: 'بث العينة' } },
};

function storedOrder(): Widget[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(parsed) && parsed.length === defaults.length && defaults.every(id => parsed.includes(id))) return parsed as Widget[];
  } catch { /* Storage can be unavailable. */ }
  return [...defaults];
}

export function WidgetLayout({ lang, widgets }: { lang: Lang; widgets: Record<Widget, ReactNode> }) {
  const [order, setOrder] = useState(storedOrder);
  const [dragging, setDragging] = useState<Widget | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const t = copy[lang];
  function update(next: Widget[]) {
    setOrder(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* The layout still works in memory. */ }
    setAnnouncement(t.moved + ': ' + next.map(k => t.names[k]).join(' · '));
  }
  function move(id: Widget, at: number) {
    if (at < 0 || at >= order.length || order[at] === id) return;
    const next = order.filter(k => k !== id);
    next.splice(at, 0, id);
    update(next);
  }
  return <section aria-label={t.legend} className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2">
      <div><h2 className="font-semibold text-indigo-950">{t.legend}</h2><p className="text-sm text-slate-600">{t.hint}</p></div>
      <button type="button" onClick={() => update([...defaults])} className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-indigo-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700">{t.reset}</button>
    </div>
    <p role="status" className="sr-only">{announcement}</p>
    {order.map((id, i) => <div key={id} data-widget={id} className="space-y-1" onDragOver={e => { if (dragging) e.preventDefault(); }} onDrop={e => { if (dragging) { e.preventDefault(); move(dragging, i); setDragging(null); } }}>
      <div className="flex items-center gap-2 px-1 text-sm text-slate-700">
        <span draggable title={t.handle} aria-hidden="true" onDragStart={e => { setDragging(id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); }} onDragEnd={() => setDragging(null)} className="cursor-grab select-none rounded p-2 text-lg">⠿</span>
        <span className="me-auto font-medium">{t.names[id]}</span>
        <button type="button" aria-label={t.up + ': ' + t.names[id]} disabled={i === 0} onClick={() => move(id, i - 1)} className="min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white text-indigo-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700 disabled:opacity-40">↑</button>
        <button type="button" aria-label={t.down + ': ' + t.names[id]} disabled={i === order.length - 1} onClick={() => move(id, i + 1)} className="min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white text-indigo-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700 disabled:opacity-40">↓</button>
      </div>
      {widgets[id]}
    </div>)}
  </section>;
}

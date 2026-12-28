// AMANA — Evidence Map screen (F2, UC-04).
// Desktop: category → record → evidence → people columns with a MiniMap
// and a Gaps-only filter. Phone: vertical tree. Tapping a record node
// opens it; records the user may not see never appear here.

import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel } from '../lib/i18n';
import EvidenceMapGraph, { MapData } from '../components/EvidenceMapGraph';
import { Record } from '../lib/types';

export default function EvidenceMap() {
  const { api, lang, navigate, toast } = useApp();
  const [data, setData] = useState<MapData | null>(null);
  const [gapsOnly, setGapsOnly] = useState(false);
  const [category, setCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      api.listRecords(),
      api.listDocuments(),
      api.listPermissions(),
      api.listFamily(),
    ])
      .then(([records, documents, permissions, members]) => {
        if (alive) setData({ records, documents, permissions, members });
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const filtered = useMemo(() => {
    if (!data) return null;
    if (category === 'ALL') return data;
    return {
      ...data,
      records: data.records.filter((r) => r.category === category),
    };
  }, [data, category]);

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;
  if (!filtered) return null;

  const gapCount = filtered.records.filter(
    (r: Record) => !filtered.documents.some((d) => d.recordId === r.id),
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'navMap')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'সম্পদ → প্রমাণ → মানুষ। শুধু আপনার দেখার অনুমতি আছে এমন রেকর্ডই এখানে আসে।'
              : 'Asset → evidence → people. Only records you are allowed to see appear here.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="input !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="ALL">{lang === 'bn' ? 'সব ক্যাটাগরি' : 'All categories'}</option>
            {Array.from(new Set(filtered.records.map((r) => r.category))).map((c) => (
              <option key={c} value={c}>
                {categoryLabel(lang, c)}
              </option>
            ))}
          </select>
          <button
            onClick={() => setGapsOnly((v) => !v)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              gapsOnly ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            ⚠ {t(lang, 'gapsOnly')} ({gapCount})
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="card p-4 lg:col-span-3">
          <EvidenceMapGraph
            data={filtered}
            gapsOnly={gapsOnly}
            lang={lang}
            onSelect={(id) => navigate('record', { recordId: id })}
          />
        </div>

        {/* MiniMap + legend */}
        <div className="space-y-4">
          <div className="card p-4">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">MiniMap</p>
            <div className="relative mt-3 h-32 overflow-hidden rounded-xl bg-slate-100 dark:bg-navy-800">
              {filtered.records.map((r, i) => {
                const hasEvidence = filtered.documents.some((d) => d.recordId === r.id);
                return (
                  <button
                    key={r.id}
                    onClick={() => navigate('record', { recordId: r.id })}
                    className={`absolute h-3 w-3 rounded-full ${
                      hasEvidence ? 'bg-green-500' : 'bg-amber-500'
                    }`}
                    style={{
                      left: `${8 + ((i * 37) % 84)}%`,
                      top: `${12 + ((i * 53) % 68)}%`,
                    }}
                    title={r.title}
                  />
                );
              })}
              <span className="absolute bottom-2 right-2 rounded bg-white/80 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-navy-950/80 dark:text-slate-300">
                {filtered.records.length} records
              </span>
            </div>
            <div className="mt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <p><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-green-500" /> {lang === 'bn' ? 'প্রমাণ আছে' : 'Has evidence'}</p>
              <p><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-amber-500" /> {lang === 'bn' ? 'প্রমাণ বাকি (ফাঁক)' : 'Missing evidence (gap)'}</p>
              <p><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-slate-400" /> {lang === 'bn' ? 'ক্যাটাগরি / মানুষ' : 'Category / person'}</p>
            </div>
          </div>
          <div className="card p-4">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'কীভাবে পড়বেন' : 'How to read it'}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              <li>{lang === 'bn' ? 'বাম থেকে ডানে: ক্যাটাগরি → রেকর্ড → প্রমাণ → মানুষ।' : 'Left to right: category → record → evidence → people.'}</li>
              <li>{lang === 'bn' ? 'ছেদযুক্ত সীমানা মানে প্রমাণ বাকি।' : 'A dashed outline means evidence is missing.'}</li>
              <li>{lang === 'bn' ? 'নোডে ট্যাপ করলে রেকর্ডটি খুলবে।' : 'Tap a node to open the record.'}</li>
              <li>{lang === 'bn' ? 'অনুমতি নেই এমন রেকর্ড এখানে দেখায় না।' : 'Records without your permission never appear here.'}</li>
            </ul>
          </div>
          <button onClick={() => navigate('record-new')} className="btn-primary w-full">
            + {t(lang, 'addRecord')}
          </button>
        </div>
      </div>
    </div>
  );
}

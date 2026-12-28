// AMANA — Evidence Map screen.
// Intro, filters (All + 7 category pills + "Gaps only" checkbox), actor
// name at right, React Flow graph (desktop) / vertical tree (phone),
// empty states, footer hint. Tapping a record opens it; a locked node
// triggers the server denial modal.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel } from '../lib/i18n';
import { Spinner, EmptyState } from '../components/bits';
import EvidenceMapGraph from '../components/EvidenceMapGraph';
import type { MapData } from '../components/EvidenceMapGraph';
import type { Record } from '../lib/types';
import { ApiError } from '../lib/types';
import { RECORD_CATEGORIES } from '../lib/types';

export default function EvidenceMap() {
  const { api, lang, navigate, toast, user, openDenial } = useApp();
  const [data, setData] = useState<MapData | null>(null);
  const [gapsOnly, setGapsOnly] = useState(false);
  const [category, setCategory] = useState<string | undefined>(undefined);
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

  if (loading) return <Spinner />;
  if (!data) return null;

  const gapCount = data.records.filter(
    (r: Record) =>
      !r.locked &&
      (data.documents.filter((d) => d.recordId === r.id).length === 0 || r.status !== 'COMPLETE'),
  ).length;

  const onSelect = (rec: Record) => {
    navigate('records', { recordId: rec.id });
  };

  const onLocked = async (rec: Record) => {
    try {
      await api.getRecord(rec.id);
      navigate('records', { recordId: rec.id });
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) {
        openDenial({ recordId: rec.id, recordTitle: 'Locked record', message: e.message });
      } else {
        toast(e instanceof Error ? e.message : 'Load failed.', 'error');
      }
    }
  };

  const visibleFiltered = (category ? data.records.filter((r) => r.category === category) : data.records).filter(
    (r) => !gapsOnly || (!r.locked && (data.documents.filter((d) => d.recordId === r.id).length === 0 || r.status !== 'COMPLETE')),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t(lang, 'navMap')}</h1>
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'ক্যাটাগরি → রেকর্ড → প্রমাণ → মানুষ। ঝাপসা হলুদ নোড মানেই ফাঁক। লক করা নোডে চাপ দিলে সার্ভার নিজেই আটকে দেবে — লাইভ চেষ্টা করে দেখুন।'
              : 'Category → record → evidence → people. Pulsing amber = a gap. Tap a locked node and the server itself will block you — try it live.'}
          </p>
        </div>
        <span className="text-sm font-medium text-[#52627a] dark:text-[#a8b3c7]">{user?.name}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory(undefined)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            category === undefined ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]' : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
          }`}
        >
          {t(lang, 'allRecords')}
        </button>
        {RECORD_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(category === c ? undefined : c)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              category === c ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]' : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
            }`}
          >
            {categoryLabel(lang, c)}
          </button>
        ))}
        <label className="ml-1 flex cursor-pointer items-center gap-1.5 text-sm font-medium">
          <input type="checkbox" checked={gapsOnly} onChange={(e) => setGapsOnly(e.target.checked)} />
          {t(lang, 'gapsOnly')} ({gapCount})
        </label>
      </div>

      {data.records.length === 0 ? (
        <EmptyState>
          {lang === 'bn'
            ? 'এখনো কোনো রেকর্ড নেই। প্রথম রেকর্ড যোগ করলেই মানচিত্র নিজে থেকে তৈরি হবে।'
            : 'No records yet. Add your first record and the map builds itself.'}
          <br />
          <button type="button" onClick={() => navigate('records')} className="btn-primary mt-3">
            {t(lang, 'addRecord')}
          </button>
        </EmptyState>
      ) : gapsOnly && visibleFiltered.length === 0 ? (
        <EmptyState>
          {lang === 'bn'
            ? 'এই ফিল্টারে কোনো ফাঁক নেই — এখানকার প্রতিটি রেকর্ডে প্রমাণ আছে।'
            : 'No gaps under this filter — every record here has evidence.'}
          <br />
          <button type="button" onClick={() => setGapsOnly(false)} className="btn-ghost mt-3">
            {lang === 'bn' ? 'সব রেকর্ড দেখান' : 'Show all records'}
          </button>
        </EmptyState>
      ) : (
        <EvidenceMapGraph data={data} category={category} gapsOnly={gapsOnly} onSelect={onSelect} onLocked={(r) => void onLocked(r)} />
      )}

      <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
        {lang === 'bn'
          ? 'টেনে সরান, পিঞ্চ করে জুম করুন। রেকর্ডে চাপ দিলে সেটি খোলে — অনুমতি না থাকলে সার্ভার খোলা আটকে দেয় এবং অডিট ট্রেইলে লেখে।'
          : 'Drag to pan, pinch to zoom. Tapping a record opens it — without a grant, the server denies the open and writes it to the audit trail.'}
      </p>
    </div>
  );
}

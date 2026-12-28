// AMANA — Records list (UC-02, UC-12).
// Search + category filter. Only records the user may VIEW are returned
// by the API — the list never leaks a denied record's title.

import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel } from '../lib/i18n';
import RecordCard from '../components/RecordCard';
import { Record } from '../lib/types';

export default function Records() {
  const { api, lang, navigate, toast, user } = useApp();
  const [records, setRecords] = useState<Record[]>([]);
  const [documents, setDocuments] = useState<Awaited<ReturnType<typeof api.listDocuments>>>([]);
  const [permissions, setPermissions] = useState<Awaited<ReturnType<typeof api.listPermissions>>>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([api.listRecords(), api.listDocuments(), api.listPermissions()])
      .then(([recs, docs, perms]) => {
        if (!alive) return;
        setRecords(recs);
        setDocuments(docs);
        setPermissions(perms);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter(
      (r) =>
        (category === 'ALL' || r.category === category) &&
        (q === '' ||
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          (r.reference ?? '').toLowerCase().includes(q)),
    );
  }, [records, query, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'records')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {records.length} {lang === 'bn' ? 'টি রেকর্ড আপনি দেখতে পারেন' : 'record(s) you are allowed to see'}
          </p>
        </div>
        {user?.role === 'OWNER' && (
          <button onClick={() => navigate('record-new')} className="btn-primary">
            + {t(lang, 'addRecord')}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          className="input !w-64"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(lang, 'search')}
        />
        <select className="input !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="ALL">{t(lang, 'allRecords')}</option>
          {Array.from(new Set(records.map((r) => r.category))).map((c) => (
            <option key={c} value={c}>
              {categoryLabel(lang, c)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-sm text-slate-500">
            {lang === 'bn' ? 'কোনো রেকর্ড পাওয়া যায়নি।' : 'No records found.'}
          </p>
          {user?.role === 'OWNER' && (
            <button onClick={() => navigate('record-new')} className="btn-primary mt-4">
              + {t(lang, 'addRecord')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((r) => (
            <RecordCard
              key={r.id}
              record={r}
              documents={documents}
              permissions={permissions}
              lang={lang}
              onOpen={(id) => navigate('record', { recordId: id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

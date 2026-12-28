// AMANA — Activity / Audit trail (F10, UC-10).
// Who viewed / downloaded / changed / was denied — with timestamp and
// outcome. Denied attempts are shown too; that is the point.

import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { AuditEntry } from '../lib/types';

export default function Activity() {
  const { api, lang, toast } = useApp();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [outcome, setOutcome] = useState<'ALL' | 'ALLOWED' | 'DENIED' | 'INFO'>('ALL');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .listAudit({ limit: 200 })
      .then((list) => alive && setEntries(list))
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (outcome === 'ALL' || e.outcome === outcome) &&
        (q === '' ||
          e.actorName.toLowerCase().includes(q) ||
          e.action.toLowerCase().includes(q) ||
          (e.resourceTitle ?? '').toLowerCase().includes(q)),
    );
  }, [entries, outcome, query]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'activity')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'কে কখন কী দেখল, ডাউনলোড করল, অনুমতি বদলাল — এমনকি কাকে আটকানো হলো, সব লেখা থাকে।'
            : 'Who viewed, downloaded or changed what — and who was denied. Everything is logged.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          className="input !w-64"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'bn' ? 'খুঁজুন (নাম, অ্যাকশন, রেকর্ড)…' : 'Search (name, action, record)…'}
        />
        {(['ALL', 'ALLOWED', 'DENIED', 'INFO'] as const).map((o) => (
          <button
            key={o}
            onClick={() => setOutcome(o)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              outcome === o
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {o}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center text-sm text-slate-500">
          {lang === 'bn' ? 'কোনো কার্যকলাপ পাওয়া যায়নি।' : 'No activity found.'}
        </div>
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-sm text-slate-800 dark:text-slate-100">
                  <b>{e.actorName}</b> · {e.action}
                  {e.resourceTitle ? ` · ${e.resourceTitle}` : ''}
                </p>
                {e.detail && <p className="text-xs text-slate-500">{e.detail}</p>}
                <p className="text-xs text-slate-400">{new Date(e.timestamp).toLocaleString()}</p>
              </div>
              <span
                className={`chip shrink-0 ${
                  e.outcome === 'DENIED'
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200'
                    : e.outcome === 'ALLOWED'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-200'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {e.outcome}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

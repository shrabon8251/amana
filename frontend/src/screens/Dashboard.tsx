// AMANA — Dashboard (UC-04/UC-07 preview).
// Readiness summary, Evidence Map preview, pending actions, check-in,
// recent activity. Everything comes from the API (Demo or Live).

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { ApiError, AuditEntry, Checklist, ReadinessResult, Record } from '../lib/types';
import ReadinessRing from '../components/ReadinessRing';
import RecordCard from '../components/RecordCard';

export default function Dashboard() {
  const { api, lang, navigate, user, mode, toast } = useApp();
  const [readiness, setReadiness] = useState<ReadinessResult | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [documents, setDocuments] = useState<Awaited<ReturnType<typeof api.listDocuments>>>([]);
  const [permissions, setPermissions] = useState<Awaited<ReturnType<typeof api.listPermissions>>>([]);
  const [activity, setActivity] = useState<AuditEntry[]>([]);
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [checkInNote, setCheckInNote] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      api.getReadiness(),
      api.listRecords(),
      api.listDocuments(),
      api.listPermissions(),
      api.listAudit({ limit: 5 }),
      api.getChecklist('UNAVAILABLE'),
      api.getCheckInStatus(),
    ])
      .then(([r, recs, docs, perms, audit, cl, ci]) => {
        if (!alive) return;
        setReadiness(r);
        setRecords(recs);
        setDocuments(docs);
        setPermissions(perms);
        setActivity(audit);
        setChecklist(cl);
        setCheckInNote(lang === 'bn' ? ci.noteBn : ci.noteEn);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 403) {
          toast(lang === 'bn' ? 'অ্যাক্সেস নেই।' : 'Access denied.', 'error');
        } else {
          toast(e instanceof Error ? e.message : 'Load failed.', 'error');
        }
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, lang]);

  const doCheckIn = async () => {
    try {
      const ci = await api.checkIn();
      setCheckInNote(lang === 'bn' ? ci.noteBn : ci.noteEn);
      toast(lang === 'bn' ? 'চেক-ইন সম্পন্ন।' : 'Checked in.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Check-in failed.', 'error');
    }
  };

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;

  const gaps = records.filter((r) => !documents.some((d) => d.recordId === r.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? `স্বাগতম, ${user?.name.split(' ')[0]}` : `Welcome back, ${user?.name.split(' ')[0]}`}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {mode === 'demo'
            ? lang === 'bn'
              ? 'ডেমো পরিবার — কৃত্রিম ডেটা, আসল কিছু নয়।'
              : 'Demo family — synthetic data, nothing real.'
            : lang === 'bn'
              ? 'আপনার পরিবারের আসল রেকর্ড।'
              : 'Your family’s real records.'}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Readiness */}
        <button onClick={() => navigate('readiness')} className="card flex items-center gap-4 p-5 text-left transition hover:shadow-md">
          <ReadinessRing score={readiness?.score ?? 0} />
          <span>
            <span className="block text-sm font-semibold text-slate-900 dark:text-white">
              {t(lang, 'readiness')}
            </span>
            <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">
              {readiness && readiness.reasons.length > 0
                ? lang === 'bn'
                  ? readiness.reasons[0].messageBn
                  : readiness.reasons[0].messageEn
                : lang === 'bn'
                  ? 'সব ঠিক আছে — কোনো ফাঁক নেই।'
                  : 'All good — no gaps found.'}
            </span>
            <span className="mt-2 block text-sm font-medium text-brand-600 dark:text-brand-300">
              {lang === 'bn' ? 'বিস্তারিত দেখুন →' : 'See details →'}
            </span>
          </span>
        </button>

        {/* Check-in */}
        <div className="card p-5">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'চেক-ইন' : 'Check-in'}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{checkInNote}</p>
          <button onClick={doCheckIn} className="btn-primary mt-3 !py-2">
            ✓ {t(lang, 'checkIn')}
          </button>
        </div>

        {/* Pending actions */}
        <button onClick={() => navigate('actions')} className="card p-5 text-left transition hover:shadow-md">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {t(lang, 'actionCenter')}
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            {checklist ? `${checklist.tasks.filter((x) => x.status === 'DONE').length}/${checklist.tasks.length}` : '—'}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'অস্থায়ী অনুপস্থিতির চেকলিস্ট সম্পন্ন' : 'tasks done — temporarily unavailable'}
          </p>
        </button>
      </div>

      {/* Gaps */}
      {gaps.length > 0 && (
        <div className="card border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/40">
          <p className="font-semibold text-amber-800 dark:text-amber-200">
            ⚠ {gaps.length} {lang === 'bn' ? 'টি রেকর্ডে প্রমাণ নেই' : 'record(s) missing evidence'}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {gaps.map((g) => (
              <button
                key={g.id}
                onClick={() => navigate('record', { recordId: g.id })}
                className="chip bg-white text-amber-800 dark:bg-navy-900 dark:text-amber-200"
              >
                {g.title} →
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent records */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t(lang, 'records')}</h2>
          <button onClick={() => navigate('records')} className="text-sm font-medium text-brand-600 dark:text-brand-300">
            {lang === 'bn' ? 'সব দেখুন →' : 'View all →'}
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {records.slice(0, 4).map((r) => (
            <RecordCard
              key={r.id}
              record={r}
              documents={documents}
              permissions={permissions}
              lang={lang}
              onOpen={(id) => navigate('record', { recordId: id })}
            />
          ))}
          {records.length === 0 && (
            <p className="text-sm text-slate-500">
              {lang === 'bn' ? 'এখনো কোনো রেকর্ড নেই। প্রথম রেকর্ডটি যোগ করুন।' : 'No records yet. Add your first record.'}
            </p>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t(lang, 'activity')}</h2>
          <button onClick={() => navigate('activity')} className="text-sm font-medium text-brand-600 dark:text-brand-300">
            {lang === 'bn' ? 'সব দেখুন →' : 'View all →'}
          </button>
        </div>
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {activity.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="text-slate-700 dark:text-slate-200">
                <b>{a.actorName}</b> — {a.action}
                {a.resourceTitle ? ` · ${a.resourceTitle}` : ''}
              </span>
              <span
                className={`chip shrink-0 ${
                  a.outcome === 'DENIED'
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200'
                    : 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-200'
                }`}
              >
                {a.outcome}
              </span>
            </div>
          ))}
          {activity.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-500">
              {lang === 'bn' ? 'এখনো কোনো কার্যকলাপ নেই।' : 'No activity yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

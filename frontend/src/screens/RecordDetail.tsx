// AMANA — Record detail (UC-02, UC-12, UC-13, UC-14).
// Shows the record, its linked evidence, and who may see it.
// If the backend denies access (403), the private data is NOT shown —
// instead the user gets a "Request access" path (Flow D).

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel, statusLabel } from '../lib/i18n';
import { ApiError, EvidenceDocument, Permission, Record } from '../lib/types';

export default function RecordDetail() {
  const { api, lang, navigate, params, toast, user } = useApp();
  const recordId = params.recordId ?? '';
  const [record, setRecord] = useState<Record | null>(null);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setDenied(false);
    Promise.all([
      api.getRecord(recordId),
      api.listDocuments(recordId),
      api.listPermissions(recordId),
    ])
      .then(([rec, docs, perms]) => {
        if (!alive) return;
        setRecord(rec);
        setDocuments(docs);
        setPermissions(perms);
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 403) setDenied(true);
        else toast(e instanceof Error ? e.message : 'Load failed.', 'error');
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, recordId]);

  const download = async (doc: EvidenceDocument) => {
    try {
      const blob = await api.downloadDocument(doc.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Download denied.', 'error');
    }
  };

  const sendRequest = async () => {
    try {
      await api.requestAccess(recordId, reason || 'I need this record for family work.');
      setRequestSent(true);
      toast(lang === 'bn' ? 'অ্যাক্সেসের অনুরোধ পাঠানো হয়েছে।' : 'Access request sent.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Request failed.', 'error');
    }
  };

  const deleteRecord = async () => {
    if (!record) return;
    if (!window.confirm(lang === 'bn' ? 'রেকর্ডটি মুছে ফেলবেন?' : 'Delete this record?')) return;
    try {
      await api.deleteRecord(record.id);
      toast(lang === 'bn' ? 'রেকর্ড মোছা হয়েছে।' : 'Record deleted.');
      navigate('records');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed.', 'error');
    }
  };

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;

  if (denied) {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <p className="text-4xl">🔒</p>
        <h1 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'এই রেকর্ডটি আপনার জন্য নয়' : 'This record is not shared with you'}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'মালিক এই রেকর্ডটি আপনার সঙ্গে শেয়ার করেননি। এর ভেতরের কিছুই দেখানো হচ্ছে না — এমনকি শিরোনামও না। আপনি অ্যাক্সেস চাইতে পারেন; মালিক পর্যালোচনা করে সিদ্ধান্ত নেবেন।'
            : 'The owner has not shared this record with you. Nothing inside it is shown — not even its title. You can request access; the owner will review it.'}
        </p>
        {requestSent ? (
          <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800 dark:bg-green-900/40 dark:text-green-200">
            ✓ {lang === 'bn' ? 'অনুরোধ পাঠানো হয়েছে। মালিকের সিদ্ধান্তের অপেক্ষা করুন।' : 'Request sent. Wait for the owner’s decision.'}
          </p>
        ) : (
          <div className="mt-4 space-y-3 text-left">
            <div>
              <label className="label">{lang === 'bn' ? 'কেন দরকার? (ঐচ্ছিক)' : 'Why do you need it? (optional)'}</label>
              <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={lang === 'bn' ? 'যেমন: বীমা ক্লেইমের জন্য' : 'e.g. for the insurance claim'} />
            </div>
            <button onClick={sendRequest} className="btn-primary w-full">
              {t(lang, 'requestAccess')}
            </button>
          </div>
        )}
        <button onClick={() => navigate('records')} className="mt-4 text-sm text-slate-500 hover:underline">
          ← {t(lang, 'records')}
        </button>
      </div>
    );
  }

  if (!record) return null;
  const isOwner = user?.role === 'OWNER';

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('records')} className="text-sm text-slate-500 hover:underline">
        ← {t(lang, 'records')}
      </button>
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
              {categoryLabel(lang, record.category)}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{record.title}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {statusLabel(lang, record.status)}
              {record.reference ? ` · ${record.reference}` : ''}
            </p>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <button onClick={() => navigate('record-edit', { recordId: record.id })} className="btn-ghost">
                {t(lang, 'edit')}
              </button>
              <button onClick={deleteRecord} className="btn-ghost !text-red-600">
                {t(lang, 'delete')}
              </button>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{record.description}</p>
        {record.locationHint && (
          <p className="mt-3 text-sm text-slate-500">
            📍 {lang === 'bn' ? 'আসল কাগজ কোথায়: ' : 'Physical original: '}
            {record.locationHint}
          </p>
        )}
        {record.notes && <p className="mt-2 text-sm text-slate-500">📝 {record.notes}</p>}
        <p className="mt-3 text-xs text-slate-400">
          {lang === 'bn' ? 'আপডেট: ' : 'Updated: '}
          {new Date(record.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'সহায়ক প্রমাণ' : 'Supporting evidence'}
          </h2>
          <button onClick={() => navigate('vault', { recordId: record.id })} className="btn-primary !py-2">
            + {t(lang, 'upload')}
          </button>
        </div>
        {documents.length === 0 ? (
          <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">
            ⚠ {lang === 'bn' ? 'এখনো কোনো প্রমাণ সংযুক্ত হয়নি — এটাই প্রস্তুতি স্কোর কমার কারণ।' : 'No evidence attached yet — this is why the readiness score is lower.'}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {documents.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">📄 {d.filename}</span>
                  <span className="block text-xs text-slate-500">
                    {d.reviewStatus}
                    {d.expiryDate ? ` · expires ${d.expiryDate}` : ''}
                    {` · ${(d.sizeBytes / 1024).toFixed(0)} KB`}
                  </span>
                </span>
                <button onClick={() => void download(d)} className="btn-ghost !py-1.5">
                  ⬇ {t(lang, 'download')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'কে দেখতে পারে' : 'Who can see this'}
        </h2>
        {permissions.filter((p) => !p.revokedAt).length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            {lang === 'bn' ? 'শুধু মালিক দেখতে পারেন।' : 'Only the owner can see this record.'}
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {permissions
              .filter((p) => !p.revokedAt)
              .map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-slate-700 dark:text-slate-200">
                    <b>{p.memberName}</b> — {p.actions.join(' · ')}
                  </span>
                  <span className="text-xs text-slate-500">
                    {p.expiresAt ? `expires ${p.expiresAt}` : 'no expiry'}
                  </span>
                </li>
              ))}
          </ul>
        )}
        {isOwner && (
          <button onClick={() => navigate('permissions')} className="btn-primary mt-4 !py-2">
            {t(lang, 'permissions')} →
          </button>
        )}
      </div>
    </div>
  );
}

// AMANA — Document Vault (F4, UC-03).
// Upload, metadata, expiry/renewal date, link file to a record.
// Files live in private storage on the backend; the frontend never
// builds a public URL. Download goes through an authorized endpoint.

import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { EvidenceDocument, Record } from '../lib/types';

export default function Vault() {
  const { api, lang, navigate, params, toast, user } = useApp();
  const [records, setRecords] = useState<Record[]>([]);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [recordFilter, setRecordFilter] = useState(params.recordId ?? 'ALL');
  const [selectedRecord, setSelectedRecord] = useState(params.recordId ?? '');
  const [expiryDate, setExpiryDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.listRecords(), api.listDocuments()])
      .then(([recs, docs]) => {
        setRecords(recs);
        setDocuments(docs);
        if (!selectedRecord && recs.length > 0) setSelectedRecord(recs[0].id);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = recordFilter === 'ALL' ? documents : documents.filter((d) => d.recordId === recordFilter);

  const upload = async (file: File) => {
    if (!selectedRecord) {
      toast(lang === 'bn' ? 'প্রথমে একটি রেকর্ড বাছুন।' : 'Pick a record first.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast(lang === 'bn' ? 'ফাইল ১০ MB-এর বেশি হতে পারবে না।' : 'Files must be under 10 MB.', 'error');
      return;
    }
    setUploading(true);
    try {
      await api.uploadDocument(selectedRecord, file, {
        filename: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        expiryDate: expiryDate || undefined,
      });
      toast(lang === 'bn' ? 'আপলোড সম্পন্ন।' : 'Upload complete.');
      setExpiryDate('');
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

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

  const remove = async (doc: EvidenceDocument) => {
    if (!window.confirm(lang === 'bn' ? 'ডকুমেন্টটি মুছে ফেলবেন?' : 'Delete this document?')) return;
    try {
      await api.deleteDocument(doc.id);
      toast(lang === 'bn' ? 'মোছা হয়েছে।' : 'Deleted.');
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed.', 'error');
    }
  };

  const canUpload = user?.role === 'OWNER';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'vault')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'প্রমাণ, শুধু নোট নয়। ফাইল ব্যক্তিগত স্টোরেজে থাকে — অনুমতি যাচাই ছাড়া কেউ ডাউনলোড করতে পারে না।'
            : 'Evidence, not just notes. Files live in private storage — nobody downloads without an authorization check.'}
        </p>
      </div>

      {canUpload && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'প্রমাণ আপলোড করুন' : 'Upload evidence'}
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">{lang === 'bn' ? 'রেকর্ড' : 'Record'}</label>
              <select className="input" value={selectedRecord} onChange={(e) => setSelectedRecord(e.target.value)}>
                {records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'মেয়াদ / নবায়ন তারিখ (ঐচ্ছিক)' : 'Expiry / renewal date (optional)'}</label>
              <input type="date" className="input" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
            <div className="flex items-end">
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void upload(f);
                  e.target.value = '';
                }}
              />
              <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary w-full">
                {uploading ? t(lang, 'loading') : `📎 ${t(lang, 'upload')}`}
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {lang === 'bn'
              ? 'সর্বোচ্চ ১০ MB। শুধু আপনার অনুমতি আছে এমন রেকর্ডে আপলোড করা যায়।'
              : 'Max 10 MB. You can only upload to records you have UPLOAD permission for.'}
          </p>
        </div>
      )}

      <div className="flex items-center gap-2">
        <select className="input !w-auto" value={recordFilter} onChange={(e) => setRecordFilter(e.target.value)}>
          <option value="ALL">{t(lang, 'allRecords')}</option>
          {records.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>
        <span className="text-sm text-slate-500">{visible.length} file(s)</span>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>
      ) : visible.length === 0 ? (
        <div className="card p-8 text-center text-sm text-slate-500">
          {lang === 'bn' ? 'কোনো ডকুমেন্ট নেই।' : 'No documents yet.'}
        </div>
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {visible.map((d) => {
            const rec = records.find((r) => r.id === d.recordId);
            return (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <button onClick={() => navigate('record', { recordId: d.recordId })} className="min-w-0 text-left">
                  <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">
                    📄 {d.filename}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {rec?.title ?? ''} · {d.reviewStatus}
                    {d.expiryDate ? ` · expires ${d.expiryDate}` : ''}
                    {` · ${(d.sizeBytes / 1024).toFixed(0)} KB`}
                  </span>
                </button>
                <span className="flex gap-2">
                  <button onClick={() => void download(d)} className="btn-ghost !py-1.5">
                    ⬇ {t(lang, 'download')}
                  </button>
                  {canUpload && (
                    <button onClick={() => void remove(d)} className="btn-ghost !py-1.5 !text-red-600">
                      {t(lang, 'delete')}
                    </button>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

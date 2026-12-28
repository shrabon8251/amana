// AMANA — Document Vault.
// Cards (2-col): file icon, title, "fileName · size · demo metadata /
// metadata only", status chip, "Linked to: {record}" or "Not linked to
// a record yet", expiry "Expires {date}" / "Expired {date}" in red.
// Download is server-checked; URL only when real bytes exist. Unlinked
// docs + EDIT-able records → record select + Link button (Demo-only
// until the contract gains the endpoint). Upload via the shared modal.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { EmptyState, Spinner, fmtDate } from '../components/bits';
import UploadEvidenceModal from '../components/UploadEvidenceModal';
import type { EvidenceDocument, Permission, Record } from '../lib/types';
import { ApiError } from '../lib/types';

export default function Vault() {
  const { api, lang, navigate, toast, user, openDenial } = useApp();
  const [records, setRecords] = useState<Record[]>([]);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadRecordId, setUploadRecordId] = useState('');
  const [linkTargets, setLinkTargets] = useState<{ [docId: string]: string }>({});

  const load = () => {
    setLoading(true);
    Promise.all([api.listRecords(), api.listDocuments(), api.listPermissions()])
      .then(([recs, docs, perms]) => {
        setRecords(recs);
        setDocuments(docs);
        setPermissions(perms);
        const first = recs.filter((r) => !r.locked)[0];
        if (first) setUploadRecordId(first.id);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  const isOwner = user?.role === 'OWNER';
  const editableRecords = records.filter((r) => {
    if (r.locked) return false;
    if (isOwner) return true;
    return permissions.some((p) => p.recordId === r.id && p.actions.includes('EDIT') && !p.revokedAt);
  });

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
      if (e instanceof ApiError && e.status === 403) {
        openDenial({ recordId: doc.recordId ?? '', recordTitle: doc.title ?? doc.filename, message: e.message });
      } else {
        toast(e instanceof Error ? e.message : 'Download denied.', 'error');
      }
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

  const link = async (doc: EvidenceDocument) => {
    const target = linkTargets[doc.id];
    if (!target) return;
    try {
      await api.linkDocument(doc.id, target);
      toast(lang === 'bn' ? 'রেকর্ডের সঙ্গে যুক্ত হয়েছে।' : 'Linked to the record.');
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Link failed.', 'error');
    }
  };

  if (loading) return <Spinner />;

  const uploadRecord = records.find((r) => r.id === uploadRecordId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t(lang, 'vault')}</h1>
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'প্রমাণ, শুধু নোট নয়। প্রতিটি ফাইল একটি রেকর্ডের সঙ্গে যুক্ত থাকে, মেয়াদ নজরদারিসহ। ডাউনলোডের অনুমতি সার্ভারে যাচাই হয়।'
              : 'Evidence, not just notes. Every file links to a record with an expiry watch. Download permission is checked on the server.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUpload(true)}
          disabled={!uploadRecord}
          className="btn-primary"
        >
          + {lang === 'bn' ? 'প্রমাণ আপলোড করুন' : 'Upload evidence'}
        </button>
      </div>

      {documents.length === 0 ? (
        <EmptyState>
          {lang === 'bn' ? 'ভল্ট খালি। প্রথম প্রমাণটি আপলোড করুন।' : 'The vault is empty. Upload the first evidence.'}
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {documents.map((d) => {
            const rec = d.recordId ? records.find((r) => r.id === d.recordId) : undefined;
            const expired = d.expiryDate ? new Date(d.expiryDate) < new Date() : false;
            const canDelete =
              isOwner ||
              (d.recordId !== null &&
                permissions.some((p) => p.recordId === d.recordId && p.actions.includes('EDIT') && !p.revokedAt));
            return (
              <div key={d.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-start gap-2.5">
                    <span className="text-2xl" aria-hidden>📄</span>
                    <span>
                      <span className="block text-sm font-semibold">{d.title ?? d.filename}</span>
                      <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                        {d.filename} · {(d.sizeBytes / 1024).toFixed(0)} KB ·{' '}
                        {lang === 'bn' ? 'শুধু মেটাডেটা' : 'metadata only'}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`chip shrink-0 ${
                      d.reviewStatus === 'EXPIRED'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                        : d.reviewStatus === 'REVIEWED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                    }`}
                  >
                    {d.reviewStatus}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
                  {rec
                    ? `${lang === 'bn' ? 'যুক্ত: ' : 'Linked to: '}${rec.locked ? (lang === 'bn' ? 'লক করা রেকর্ড' : 'Locked record') : rec.title}`
                    : lang === 'bn'
                      ? 'এখনো কোনো রেকর্ডের সঙ্গে যুক্ত নয়'
                      : 'Not linked to a record yet'}
                </p>
                {d.expiryDate && (
                  <p className={`mt-1 text-xs font-medium ${expired ? 'text-red-600 dark:text-red-400' : 'text-[#52627a] dark:text-[#a8b3c7]'}`}>
                    {expired ? (lang === 'bn' ? 'মেয়াদ শেষ: ' : 'Expired ') : lang === 'bn' ? 'মেয়াদ: ' : 'Expires '}
                    {fmtDate(d.expiryDate, lang)}
                  </p>
                )}
                {d.recordId === null && editableRecords.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    <select
                      className="input flex-1 !py-1.5 text-xs"
                      value={linkTargets[d.id] ?? ''}
                      onChange={(e) => setLinkTargets((prev) => ({ ...prev, [d.id]: e.target.value }))}
                    >
                      <option value="">{lang === 'bn' ? 'রেকর্ড বাছুন…' : 'Choose a record…'}</option>
                      {editableRecords.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => void link(d)}
                      disabled={!linkTargets[d.id]}
                      className="btn-ghost !py-1.5 text-xs"
                    >
                      {lang === 'bn' ? 'যুক্ত করুন' : 'Link'}
                    </button>
                  </div>
                )}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void download(d)}
                    className="btn-ghost !py-1.5 text-xs"
                  >
                    ⬇ {t(lang, 'download')}
                  </button>
                  {rec && !rec.locked && (
                    <button
                      type="button"
                      onClick={() => navigate('records', { recordId: rec.id })}
                      className="btn-ghost !py-1.5 text-xs"
                    >
                      {lang === 'bn' ? 'রেকর্ড খুলুন' : 'Open record'}
                    </button>
                  )}
                  {canDelete && (
                    <button type="button" onClick={() => void remove(d)} className="btn-ghost !py-1.5 text-xs !text-red-600">
                      {t(lang, 'delete')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showUpload && uploadRecord && (
        <UploadEvidenceModal
          recordId={uploadRecord.id}
          recordTitle={uploadRecord.title}
          onClose={() => setShowUpload(false)}
          onUploaded={load}
        />
      )}
    </div>
  );
}

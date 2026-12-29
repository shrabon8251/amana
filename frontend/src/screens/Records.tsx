// AMANA — Records list + record detail (same screen, selectedId).
// List: search over title/reference/institution, All + 7 category pills,
// locked cards mask the title ("Try to open →" → server denial modal).
// Detail: chips (category/status/my-actions), owner/updated line, Edit
// if EDIT + Delete (owner only), description, Reference / Institution /
// Original-kept-at grid, Notes, Evidence card + Upload if UPLOAD, doc
// rows with permission-checked Download, Shared with card + Manage
// access → Family, family comments.

import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel, statusLabel } from '../lib/i18n';
import { Avatar, CategoryChip, EmptyState, Modal, Spinner, StatusChip, ActionChips, fmtDate } from '../components/bits';
import RecordCard from '../components/RecordCard';
import UploadEvidenceModal from '../components/UploadEvidenceModal';
import type {
  EvidenceDocument,
  FamilyMember,
  Permission,
  PermissionAction,
  Record,
  RecordComment,
} from '../lib/types';
import { ApiError, RECORD_CATEGORIES } from '../lib/types';

export default function Records() {
  const { api, lang, params, toast, user, openDenial } = useApp();
  const [records, setRecords] = useState<Record[]>([]);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [selectedId, setSelectedId] = useState<string | undefined>(params.recordId);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([api.listRecords(), api.listDocuments(), api.listPermissions()])
      .then(([recs, docs, perms]) => {
        setRecords(recs);
        setDocuments(docs);
        setPermissions(perms);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow navigation params (Dashboard / Map / Readiness Fix links).
  useEffect(() => {
    setSelectedId(params.recordId);
  }, [params.recordId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter(
      (r) =>
        (category === undefined || r.category === category) &&
        (q === '' ||
          (r.title || '').toLowerCase().includes(q) ||
          (r.reference ?? '').toLowerCase().includes(q) ||
          (r.institution ?? '').toLowerCase().includes(q)),
    );
  }, [records, query, category]);

  const openRecord = async (id: string) => {
    const rec = records.find((r) => r.id === id);
    if (rec?.locked) {
      try {
        await api.getRecord(id);
      } catch (e) {
        if (e instanceof ApiError && e.status === 403) {
          openDenial({ recordId: id, recordTitle: 'Locked record', message: e.message });
          return;
        }
        toast(e instanceof Error ? e.message : 'Load failed.', 'error');
        return;
      }
    }
    setSelectedId(id);
  };

  const isOwner = user?.role === 'OWNER';

  if (selectedId) {
    return (
      <RecordDetailView
        recordId={selectedId}
        onBack={() => {
          setSelectedId(undefined);
          load();
        }}
        onEdit={(id) => {
          setEditId(id);
          setShowForm(true);
        }}
        onDeleted={() => {
          setSelectedId(undefined);
          load();
        }}
        onRefreshed={load}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t(lang, 'records')}</h1>
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'বাংলাদেশের আসল রেকর্ড — খতিয়ান, ডিপিএস, জীবন বীমা, এনআইডি। লক করা রেকর্ড মালিক অনুমতি না দেওয়া পর্যন্ত শিরোনামও লুকিয়ে রাখে।'
              : 'Bangladesh-real records — khatian, DPS, Jiban Bima, NID. Locked records hide even their title until the owner grants access.'}
          </p>
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={() => {
              setEditId(undefined);
              setShowForm(true);
            }}
            className="btn-primary"
          >
            + {t(lang, 'addRecord')}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          className="input !w-64"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(lang, 'search')}
        />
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
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState>
          {lang === 'bn' ? 'কোনো রেকর্ড পাওয়া যায়নি।' : 'No records found.'}
          {isOwner && (
            <>
              <br />
              <button
                type="button"
                onClick={() => {
                  setEditId(undefined);
                  setShowForm(true);
                }}
                className="btn-primary mt-3"
              >
                + {t(lang, 'addRecord')}
              </button>
            </>
          )}
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((r) => (
            <RecordCard
              key={r.id}
              record={r}
              documents={documents}
              permissions={permissions}
              onOpen={(id) => void openRecord(id)}
            />
          ))}
        </div>
      )}

      {showForm && (
        <RecordFormModal
          recordId={editId}
          onClose={() => setShowForm(false)}
          onSaved={(id) => {
            setShowForm(false);
            load();
            if (id) setSelectedId(id);
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Record detail (same screen as the list).
// ---------------------------------------------------------------------------

function RecordDetailView({
  recordId,
  onBack,
  onEdit,
  onDeleted,
  onRefreshed,
}: {
  recordId: string;
  onBack: () => void;
  onEdit: (id: string) => void;
  onDeleted: () => void;
  onRefreshed: () => void;
}) {
  const { api, lang, navigate, toast, user, openDenial } = useApp();
  const [record, setRecord] = useState<Record | null>(null);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [comments, setComments] = useState<RecordComment[] | null>(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const loadDetail = () => {
    setLoading(true);
    Promise.all([
      api.getRecord(recordId),
      api.listDocuments(recordId),
      api.listPermissions(recordId),
      api.listComments(recordId).catch(() => null),
      api.listFamily().catch(() => [] as FamilyMember[]),
    ])
      .then(([rec, docs, perms, cmts, mems]) => {
        setRecord(rec);
        setDocuments(docs);
        setPermissions(perms);
        setComments(cmts);
        setMembers(mems);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 403) {
          openDenial({ recordId, recordTitle: 'Locked record', message: e.message });
          onBack();
        } else {
          toast(e instanceof Error ? e.message : 'Load failed.', 'error');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadDetail, [api, recordId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Spinner />;
  if (!record) return null;

  const isOwner = user?.role === 'OWNER';
  const myActions: PermissionAction[] = isOwner
    ? ['VIEW', 'UPLOAD', 'EDIT', 'DOWNLOAD', 'MANAGE_ACCESS']
    : Array.from(
        new Set(
          permissions
            .filter((p) => !p.revokedAt)
            .flatMap((p) => p.actions),
        ),
      );
  const can = (a: PermissionAction) => myActions.includes(a);
  const ownerName =
    members.find((m) => m.userId === record.createdBy)?.name ??
    (record.createdBy === user?.id ? user.name : '');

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
        openDenial({ recordId: record.id, recordTitle: record.title, message: e.message });
      } else {
        toast(e instanceof Error ? e.message : 'Download denied.', 'error');
      }
    }
  };

  const deleteRecord = async () => {
    if (!window.confirm(lang === 'bn' ? 'রেকর্ডটি মুছে ফেলবেন?' : 'Delete this record?')) return;
    try {
      await api.deleteRecord(record.id);
      toast(lang === 'bn' ? 'রেকর্ড মোছা হয়েছে।' : 'Record deleted.');
      onDeleted();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed.', 'error');
    }
  };

  const sendComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    try {
      const c = await api.addComment(record.id, text);
      setComments((prev) => (prev ? [...prev, c] : [c]));
      setCommentText('');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Comment failed.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="text-sm text-[#52627a] hover:underline dark:text-[#a8b3c7]">
        ← {t(lang, 'allRecords')}
      </button>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="flex flex-wrap items-center gap-1.5">
              <CategoryChip category={record.category} />
              <StatusChip status={record.status} />
              <ActionChips actions={myActions} />
            </span>
            <h1 className="mt-2 text-2xl font-bold">{record.title}</h1>
            <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'মালিক: ' : 'Owner: '}
              {ownerName || (lang === 'bn' ? 'পরিবারের মালিক' : 'Family owner')}
              {' · '}
              {lang === 'bn' ? 'আপডেট: ' : 'Updated '}
              {fmtDate(record.updatedAt, lang)}
            </p>
          </div>
          <div className="flex gap-2">
            {can('EDIT') && (
              <button type="button" onClick={() => onEdit(record.id)} className="btn-ghost">
                {t(lang, 'edit')}
              </button>
            )}
            {isOwner && (
              <button type="button" onClick={() => void deleteRecord()} className="btn-ghost !text-red-600">
                {t(lang, 'delete')}
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed">{record.description}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#f5f7fb] p-3 dark:bg-[#16233f]">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'রেফারেন্স' : 'Reference'}
            </p>
            <p className="mt-0.5 text-sm">{record.reference ?? '—'}</p>
          </div>
          <div className="rounded-xl bg-[#f5f7fb] p-3 dark:bg-[#16233f]">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'প্রতিষ্ঠান' : 'Institution'}
            </p>
            <p className="mt-0.5 text-sm">{record.institution ?? '—'}</p>
          </div>
          <div className="rounded-xl bg-[#f5f7fb] p-3 dark:bg-[#16233f]">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'আসল কাগজ কোথায়' : 'Original kept at'}
            </p>
            <p className="mt-0.5 text-sm">{record.locationHint ?? '—'}</p>
          </div>
        </div>
        {record.privateByChoice && <p className="text-sm font-semibold">{lang === 'bn' ? 'ইচ্ছাকৃতভাবে ব্যক্তিগত' : 'Private by choice'}</p>}
        {record.notes && (
          <p className="mt-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">📝 {record.notes}</p>
        )}
      </div>

      {/* Evidence */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {lang === 'bn' ? `প্রমাণ (${documents.length})` : `Evidence (${documents.length})`}
          </h2>
          {can('UPLOAD') && (
            <button type="button" onClick={() => setShowUpload(true)} className="btn-primary !py-2">
              + {t(lang, 'upload')}
            </button>
          )}
        </div>
        {documents.length === 0 ? (
          <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">
            {lang === 'bn'
              ? 'কোনো প্রমাণ সংযুক্ত হয়নি — এটাই তালিকার পূর্ণতার স্কোর কমার কারণ।'
              : 'No evidence attached — this is exactly what lowers inventory completeness.'}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#d7deea] dark:divide-slate-700/60">
            {documents.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  <span className="block text-sm font-medium">📄 {d.title ?? d.filename}</span>
                  <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                    {d.filename} · {(d.sizeBytes / 1024).toFixed(0)} KB · {d.reviewStatus}
                    {d.expiryDate ? ` · ${lang === 'bn' ? 'মেয়াদ: ' : 'expires '}${fmtDate(d.expiryDate, lang)}` : ''}
                  </span>
                </span>
                <button type="button" onClick={() => void download(d)} className="btn-ghost !py-1.5">
                  ⬇ {t(lang, 'download')}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Shared with */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold">{lang === 'bn' ? 'যাদের সঙ্গে শেয়ার করা' : 'Shared with'}</h2>
        {permissions.filter((p) => !p.revokedAt).length === 0 ? (
          <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn' ? 'শুধু মালিক দেখতে পারেন।' : 'Only the owner can see this record.'}
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {permissions
              .filter((p) => !p.revokedAt)
              .map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-[#f5f7fb] px-3 py-2 dark:bg-[#16233f]">
                  <Avatar name={p.memberName} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{p.memberName}</span>
                    <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                      {p.expiresAt
                        ? lang === 'bn'
                          ? `${p.expiresAt} পর্যন্ত`
                          : `until ${p.expiresAt}`
                        : lang === 'bn'
                          ? 'মেয়াদ নেই'
                          : 'no expiry'}
                    </span>
                  </span>
                  <ActionChips actions={p.actions} />
                </li>
              ))}
          </ul>
        )}
        {can('MANAGE_ACCESS') && (
          <button type="button" onClick={() => navigate('family', { tab: 'permissions' })} className="btn-primary mt-4 !py-2">
            {lang === 'bn' ? 'অ্যাক্সেস পরিচালনা করুন' : 'Manage access'} →
          </button>
        )}
      </div>

      {/* Family comments (Demo-only until the contract gains the endpoint) */}
      {comments !== null && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold">{lang === 'bn' ? 'পরিবারের মন্তব্য' : 'Family comments'}</h2>
          {comments.length === 0 ? (
            <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'এখনো কোনো মন্তব্য নেই।' : 'No comments yet.'}
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-2.5 rounded-xl bg-[#f5f7fb] px-3 py-2.5 dark:bg-[#16233f]">
                  <Avatar name={c.authorName} size={28} />
                  <span>
                    <span className="block text-sm">
                      <b>{c.authorName}</b> <span className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{fmtDate(c.createdAt, lang)}</span>
                    </span>
                    <span className="block text-sm">{c.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex gap-2">
            <input
              className="input flex-1"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void sendComment();
              }}
              placeholder={lang === 'bn' ? 'মন্তব্য লিখুন…' : 'Write a comment…'}
            />
            <button type="button" onClick={() => void sendComment()} disabled={!commentText.trim()} className="btn-primary">
              {lang === 'bn' ? 'পাঠান' : 'Send'}
            </button>
          </div>
        </div>
      )}

      {showUpload && (
        <UploadEvidenceModal
          recordId={record.id}
          recordTitle={record.title}
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            loadDetail();
            onRefreshed();
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Record form — wide modal, Add / Edit.
// ---------------------------------------------------------------------------

function RecordFormModal({
  recordId,
  onClose,
  onSaved,
}: {
  recordId?: string;
  onClose: () => void;
  onSaved: (id?: string) => void;
}) {
  const { api, lang, toast, user } = useApp();
  const [category, setCategory] = useState('LAND');
  const [status, setStatus] = useState('NEEDS_EVIDENCE');
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [institution, setInstitution] = useState('');
  const [locationHint, setLocationHint] = useState('');
  const [privateByChoice, setPrivateByChoice] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!recordId);

  useEffect(() => {
    if (!recordId) return;
    api
      .getRecord(recordId)
      .then((r) => {
        setCategory(r.category);
        setStatus(r.status);
        setTitle(r.title);
        setDescription(r.description);
        setReference(r.reference ?? '');
        setInstitution(r.institution ?? '');
        setLocationHint(r.locationHint ?? '');
        setPrivateByChoice(r.privateByChoice ?? false);
        setNotes(r.notes ?? '');
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, recordId]);

  const save = async () => {
    if (!title.trim()) {
      setTitleError(lang === 'bn' ? 'শিরোনাম দিতে হবে।' : 'A title is required.');
      return;
    }
    setSaving(true);
    try {
      const input = {
        category: category as never,
        title: title.trim(),
        description: description.trim(),
        reference: reference.trim() || undefined,
        institution: institution.trim() || undefined,
        locationHint: locationHint.trim() || undefined,
        ...(user?.role === 'OWNER' ? { privateByChoice } : {}),
        notes: notes.trim() || undefined,
      };
      if (recordId) {
        await api.updateRecord(recordId, { ...input, status: status as never });
        toast(lang === 'bn' ? 'রেকর্ড আপডেট হয়েছে।' : 'Record updated.');
        onSaved(recordId);
      } else {
        const rec = await api.createRecord(input);
        toast(lang === 'bn' ? 'রেকর্ড তৈরি হয়েছে।' : 'Record created.');
        onSaved(rec.id);
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== 'OWNER') {
    return (
      <Modal title={lang === 'bn' ? 'রেকর্ড' : 'Record'} onClose={onClose}>
        <p className="text-sm">
          {lang === 'bn' ? 'শুধু মালিক রেকর্ড তৈরি বা সম্পাদনা করতে পারেন।' : 'Only the owner can create or edit records.'}
        </p>
      </Modal>
    );
  }

  return (
    <Modal
      title={recordId ? (lang === 'bn' ? 'রেকর্ড সম্পাদনা' : 'Edit record') : lang === 'bn' ? 'নতুন রেকর্ড' : 'Add record'}
      onClose={onClose}
      wide
    >
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {RECORD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(lang, c)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'অবস্থা' : 'Status'}</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                {(['NEEDS_EVIDENCE', 'COMPLETE', 'REVIEW_NEEDED', 'OUTDATED'] as const).map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(lang, s)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'শিরোনাম' : 'Title'}</label>
            <input
              className="input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setTitleError('');
              }}
              placeholder={lang === 'bn' ? 'যেমন: সাভার প্লট — ৮.৫ শতাংশ' : 'e.g. Savar plot — 8.5 decimal'}
            />
            {titleError && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{titleError}</p>}
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'বিবরণ' : 'Description'}</label>
            <textarea
              className="input min-h-24"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === 'bn' ? 'এই রেকর্ডটি কী, কেন গুরুত্বপূর্ণ?' : 'What is this record, and why does it matter?'}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{lang === 'bn' ? 'রেফারেন্স (খতিয়ান/পলিসি/অ্যাকাউন্ট)' : 'Reference (khatian/policy/account)'}</label>
              <input className="input" value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'প্রতিষ্ঠান' : 'Institution'}</label>
              <input
                className="input"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: সাভার সাব-রেজিস্ট্রি' : 'e.g. Savar Sub-Registry'}
              />
            </div>
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'আসল কাগজ কোথায় আছে' : 'Where the original is kept'}</label>
            <input
              className="input"
              value={locationHint}
              onChange={(e) => setLocationHint(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: স্টিলের আলমারি, উপরের তাক' : 'e.g. Steel almirah, top drawer'}
            />
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'নোট (ঐচ্ছিক)' : 'Notes (optional)'}</label>
            <textarea className="input min-h-16" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          {user?.role === 'OWNER' && (
            <label className="block text-sm">
              <input type="checkbox" checked={privateByChoice} onChange={(e) => setPrivateByChoice(e.target.checked)} className="mr-2" />
              {lang === 'bn' ? 'ইচ্ছাকৃতভাবে ব্যক্তিগত' : 'Private by choice'}
              <span className="block text-xs">{lang === 'bn' ? 'শুধু পছন্দটি নথিভুক্ত হয়। শেয়ারিং বদলাতে অনুমতি সম্পাদনা করুন।' : 'Records your preference. Manage existing access in Family permissions.'}</span>
            </label>
          )}
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
            {lang === 'bn'
              ? 'কখনো পাসওয়ার্ড, পিন বা OTP লিখবেন না — শুধু রেফারেন্স ও নিরাপদ অবস্থানের ইঙ্গিত।'
              : 'Never write passwords, PINs or OTPs — references and safe location hints only.'}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => void save()} disabled={saving} className="btn-primary flex-1">
              {saving ? t(lang, 'loading') : t(lang, 'save')}
            </button>
            <button type="button" onClick={onClose} className="btn-ghost">
              {t(lang, 'cancel')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

// AMANA — Add / Edit record form (UC-02).
// Category-specific fields are the same for every category in the MVP:
// title, description, reference, location hint, notes (+ status on edit).

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel } from '../lib/i18n';
import { CreateRecordInput, RecordCategory, RecordStatus, RECORD_CATEGORIES } from '../lib/types';

export default function RecordForm({ mode }: { mode: 'create' | 'edit' }) {
  const { api, lang, navigate, params, toast, user } = useApp();
  const [category, setCategory] = useState<RecordCategory>('LAND');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [locationHint, setLocationHint] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<RecordStatus>('NEEDS_EVIDENCE');
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode !== 'edit' || !params.recordId) return;
    api
      .getRecord(params.recordId)
      .then((r) => {
        setCategory(r.category);
        setTitle(r.title);
        setDescription(r.description);
        setReference(r.reference ?? '');
        setLocationHint(r.locationHint ?? '');
        setNotes(r.notes ?? '');
        setStatus(r.status);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, mode, params.recordId]);

  if (user?.role !== 'OWNER') {
    return (
      <div className="card p-6">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {lang === 'bn'
            ? 'শুধু মালিক রেকর্ড তৈরি বা সম্পাদনা করতে পারেন।'
            : 'Only the owner can create or edit records.'}
        </p>
        <button onClick={() => navigate('records')} className="btn-primary mt-4">
          ← {t(lang, 'records')}
        </button>
      </div>
    );
  }

  const save = async () => {
    if (!title.trim() || !description.trim()) {
      toast(lang === 'bn' ? 'শিরোনাম ও বিবরণ দিন।' : 'Title and description are required.', 'error');
      return;
    }
    const input: CreateRecordInput = {
      category,
      title: title.trim(),
      description: description.trim(),
      reference: reference.trim() || undefined,
      locationHint: locationHint.trim() || undefined,
      notes: notes.trim() || undefined,
    };
    setSaving(true);
    try {
      if (mode === 'edit' && params.recordId) {
        await api.updateRecord(params.recordId, { ...input, status });
        toast(lang === 'bn' ? 'রেকর্ড আপডেট হয়েছে।' : 'Record updated.');
        navigate('record', { recordId: params.recordId });
      } else {
        const rec = await api.createRecord(input);
        toast(lang === 'bn' ? 'রেকর্ড তৈরি হয়েছে।' : 'Record created.');
        navigate('record', { recordId: rec.id });
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="card p-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          {mode === 'edit'
            ? lang === 'bn'
              ? 'রেকর্ড সম্পাদনা'
              : 'Edit record'
            : lang === 'bn'
              ? 'নতুন রেকর্ড'
              : 'New record'}
        </h1>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</label>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value as RecordCategory)}>
              {RECORD_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(lang, c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'শিরোনাম' : 'Title'}</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: সাভার প্লট — ৮.৫ শতাংশ' : 'e.g. Savar plot — 8.5 decimal'}
            />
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
              <label className="label">{lang === 'bn' ? 'রেফারেন্স (ঐচ্ছিক)' : 'Reference (optional)'}</label>
              <input
                className="input"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: খতিয়ান নং, পলিসি নং' : 'e.g. Khatian No., Policy No.'}
              />
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'আসল কাগজ কোথায় (ঐচ্ছিক)' : 'Physical location hint (optional)'}</label>
              <input
                className="input"
                value={locationHint}
                onChange={(e) => setLocationHint(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: স্টিলের আলমারি, উপরের তাক' : 'e.g. Steel almirah, top shelf'}
              />
            </div>
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'নোট (ঐচ্ছিক)' : 'Notes (optional)'}</label>
            <textarea className="input min-h-16" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          {mode === 'edit' && (
            <div>
              <label className="label">{lang === 'bn' ? 'অবস্থা' : 'Status'}</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value as RecordStatus)}>
                {(['COMPLETE', 'NEEDS_EVIDENCE', 'REVIEW_NEEDED', 'OUTDATED', 'MISSING'] as RecordStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'মনে রাখবেন: AMANA মালিকানা যাচাই করে না। আপলোড করা ফাইলকে কখনো “আইনত যাচাইকৃত” বলা হয় না।'
              : 'Remember: AMANA does not verify ownership. An uploaded file is never labelled “legally verified”.'}
          </p>
          <div className="flex gap-2">
            <button onClick={save} disabled={saving} className="btn-primary flex-1">
              {saving ? t(lang, 'loading') : t(lang, 'save')}
            </button>
            <button onClick={() => navigate('records')} className="btn-ghost">
              {t(lang, 'cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

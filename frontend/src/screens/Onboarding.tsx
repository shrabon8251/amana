// AMANA — Onboarding (first sign-in).
// Profile, language, and a short privacy explanation. Nothing here
// collects passwords, PINs or secrets.

import { useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';

export default function Onboarding() {
  const { user, lang, api, navigate, toast } = useApp();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [language, setLanguage] = useState(lang);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ name, phone, language });
      toast(lang === 'bn' ? 'প্রোফাইল সংরক্ষিত হয়েছে।' : 'Profile saved.');
      navigate('dashboard');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10">
      <div className="card p-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'আপনার পরিবার সম্পর্কে বলুন' : 'Tell us about your family'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'এই তথ্য শুধু আপনার পরিবারের রেকর্ড সাজাতে ব্যবহার হবে।'
            : 'This is only used to organise your family’s records.'}
        </p>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label">{lang === 'bn' ? 'আপনার নাম' : 'Your name'}</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'ফোন (ঐচ্ছিক)' : 'Phone (optional)'}</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" />
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'পছন্দের ভাষা' : 'Preferred language'}</label>
            <div className="flex gap-2">
              {(['en', 'bn'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                    language === l
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {l === 'en' ? 'English' : 'বাংলা'}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
            🔒{' '}
            {lang === 'bn'
              ? 'AMANA কখনো ব্যাংক পাসওয়ার্ড, কার্ডের পিন বা OTP সংরক্ষণ করে না — শুধু রেফারেন্স ও নিরাপদ অবস্থানের ইঙ্গিত রাখে।'
              : 'AMANA never stores bank passwords, card PINs or OTPs — only references and safe location hints.'}
          </div>
          <button onClick={save} disabled={saving || !name.trim()} className="btn-primary w-full">
            {saving ? t(lang, 'loading') : lang === 'bn' ? 'শুরু করুন' : 'Get started'}
          </button>
        </div>
      </div>
    </div>
  );
}

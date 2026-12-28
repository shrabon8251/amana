// AMANA — Settings.
// Profile, language, theme, check-in status, demo reset (Demo mode),
// session controls. Passwords are never shown or stored here.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { CheckInStatus } from '../lib/types';
import { getApiBaseUrl } from '../lib/api';

export default function Settings() {
  const { api, lang, mode, theme, toggleTheme, toggleLang, user, signOut, resetDemo, toast, navigate } = useApp();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [checkIn, setCheckIn] = useState<CheckInStatus | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .getCheckInStatus()
      .then(setCheckIn)
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ name, phone });
      toast(lang === 'bn' ? 'প্রোফাইল সংরক্ষিত হয়েছে।' : 'Profile saved.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const doCheckIn = async () => {
    try {
      const ci = await api.checkIn();
      setCheckIn(ci);
      toast(lang === 'bn' ? 'চেক-ইন সম্পন্ন।' : 'Checked in.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Check-in failed.', 'error');
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'settings')}</h1>

      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'প্রোফাইল' : 'Profile'}
        </h2>
        <div className="mt-3 space-y-3">
          <div>
            <label className="label">{lang === 'bn' ? 'নাম' : 'Name'}</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" value={user?.email ?? ''} disabled />
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'ফোন' : 'Phone'}</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <p className="text-xs text-slate-500">
            {lang === 'bn' ? `ভূমিকা: ${user?.role} · মোড: ${mode === 'demo' ? 'ডেমো' : 'লাইভ'}` : `Role: ${user?.role} · Mode: ${mode === 'demo' ? 'Demo' : 'Live'}`}
          </p>
          <button onClick={saveProfile} disabled={saving} className="btn-primary">
            {saving ? t(lang, 'loading') : t(lang, 'save')}
          </button>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'চেহারা ও ভাষা' : 'Appearance & language'}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={toggleTheme} className="btn-ghost">
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
          <button onClick={toggleLang} className="btn-ghost">
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {lang === 'bn'
            ? 'প্রথমবার ব্রাউজারের থিম ও ভাষা থেকে নেওয়া হয়; তারপর আপনার পছন্দ সংরক্ষিত থাকে।'
            : 'First visit follows the browser theme and language; afterwards your choice is saved.'}
        </p>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'চেক-ইন' : 'Check-in'}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {checkIn ? (lang === 'bn' ? checkIn.noteBn : checkIn.noteEn) : '…'}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {checkIn?.lastCheckInAt
            ? `${lang === 'bn' ? 'শেষ চেক-ইন: ' : 'Last check-in: '}${new Date(checkIn.lastCheckInAt).toLocaleString()}`
            : ''}
        </p>
        <button onClick={doCheckIn} className="btn-primary mt-3 !py-2">
          ✓ {t(lang, 'checkIn')}
        </button>
      </div>

      {mode === 'demo' && (
        <div className="card border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/40">
          <h2 className="font-semibold text-amber-800 dark:text-amber-200">
            {lang === 'bn' ? 'ডেমো নিয়ন্ত্রণ' : 'Demo controls'}
          </h2>
          <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
            {lang === 'bn'
              ? 'ডেমো ডেটা রিসেট করলে কৃত্রিম রহমান পরিবার আবার শুরুর অবস্থায় ফিরে যাবে। লাইভ ডেটায় এর কোনো প্রভাব নেই।'
              : 'Resetting demo data restores the synthetic Rahman family to its seeded state. Live data is never touched.'}
          </p>
          <button
            onClick={() => {
              resetDemo();
              toast(lang === 'bn' ? 'ডেমো ডেটা রিসেট হয়েছে।' : 'Demo data reset.');
            }}
            className="btn-ghost mt-3"
          >
            {t(lang, 'resetDemo')}
          </button>
        </div>
      )}

      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'ব্যাকএন্ড সংযোগ' : 'Backend connection'}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {mode === 'demo' ? (
            lang === 'bn' ? (
              <>ডেমো মোড — কোনো ব্যাকএন্ড ব্যবহার হচ্ছে না। লাইভ মোডে <code>VITE_API_URL</code> থেকে সংযোগ নেওয়া হয়।</>
            ) : (
              <>Demo mode — no backend is used. Live mode connects through <code>VITE_API_URL</code>.</>
            )
          ) : (
            <>
              Live mode · <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">{getApiBaseUrl()}</code>
            </>
          )}
        </p>
        <p className="mt-2 text-xs text-slate-400">AMANA frontend v1.0.0 · React + Vite + TypeScript + Tailwind</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => navigate('dashboard')} className="btn-ghost flex-1">
          ← {t(lang, 'dashboard')}
        </button>
        <button onClick={signOut} className="flex-1 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700">
          {t(lang, 'signOut')}
        </button>
      </div>
    </div>
  );
}

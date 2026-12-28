// AMANA — Settings.
// Order: mode banner, Appearance (Light/Dark with labels), Profile
// (name, language, check-in interval days, Save), Check-in & escalation
// (owner last-check-in, numbered steps, "No step auto-releases data.
// Inactivity is a signal, never proof.", "Check in" + Demo-only
// "Simulate missed check-in (demo)"), Demo-only Reset demo data
// (two-step confirm), footnote about the mobile-data hotspot.
// Sign-out lives in the header menu.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { fmtDateTime, Spinner } from '../components/bits';
import type { CheckInStatus } from '../lib/types';

export default function Settings() {
  const { api, lang, mode, resetDemo, setLang, setMode, theme, toggleTheme, toast, user } = useApp();
  const [name, setName] = useState(user?.name ?? '');
  const [profileLang, setProfileLang] = useState<'en' | 'bn'>(lang);
  const [intervalDays, setIntervalDays] = useState(user?.checkInIntervalDays ?? 7);
  const [checkIn, setCheckIn] = useState<CheckInStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .getCheckInStatus()
      .then((c) => alive && setCheckIn(c))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  if (loading) return <Spinner />;

  const saveProfile = async () => {
    if (!name.trim()) {
      toast(lang === 'bn' ? 'নাম দিন।' : 'Enter a name.', 'error');
      return;
    }
    try {
      await api.updateProfile({ name: name.trim(), language: profileLang, checkInIntervalDays: intervalDays });
      setLang(profileLang);
      toast(lang === 'bn' ? 'প্রোফাইল সংরক্ষিত হয়েছে।' : 'Profile saved.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Save failed.', 'error');
    }
  };

  const doCheckIn = async () => {
    try {
      const c = await api.checkIn();
      setCheckIn(c);
      toast(lang === 'bn' ? 'চেক-ইন সম্পন্ন।' : 'Checked in.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Check-in failed.', 'error');
    }
  };

  const simulate = async () => {
    try {
      const c = await api.simulateMissedCheckin();
      setCheckIn(c);
      toast(lang === 'bn' ? 'মিস করা চেক-ইন অনুকরণ করা হয়েছে।' : 'Missed check-in simulated.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Not available in Live mode yet.', 'error');
    }
  };

  const steps = [
    { en: 'Reminder sent', bn: 'মনে করিয়ে দেওয়া হয়' },
    { en: 'Grace period — wait', bn: 'অনুগ্রহের সময় — অপেক্ষা' },
    { en: 'Emergency contact notified', bn: 'জরুরি যোগাযোগকে জানানো হয়' },
    { en: 'Human review — a person decides', bn: 'মানব পর্যালোচনা — একজন মানুষ সিদ্ধান্ত নেন' },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t(lang, 'settings')}</h1>

      {/* Mode banner */}
      <div className="card flex flex-wrap items-center justify-between gap-3 border-[#2457d6]/30 bg-[#e8efff] p-5 dark:border-[#60a5fa]/30 dark:bg-[#0d1730]">
        <div>
          <p className="font-semibold">
            {mode === 'demo'
              ? lang === 'bn'
                ? 'ডেমো মোড'
                : 'Demo Mode'
              : lang === 'bn'
                ? 'লাইভ মোড'
                : 'Live Mode'}
          </p>
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {mode === 'demo'
              ? lang === 'bn'
                ? 'সিনথেটিক পরিবার — উপস্থাপনা ও বিচারকদের জন্য।'
                : 'Synthetic family — for presentation and judges.'
              : lang === 'bn'
                ? 'আপনার পরিবারের আসল রেকর্ড — ডেমো থেকে সম্পূর্ণ আলাদা।'
                : "Your own family's real records — fully separate from the demo."}
          </p>
        </div>
        <button type="button" onClick={() => setMode(mode === 'demo' ? 'live' : 'demo')} className="btn-primary">
          {mode === 'demo'
            ? lang === 'bn'
              ? 'লাইভ মোডে যান'
              : 'Go to Live Mode'
            : lang === 'bn'
              ? 'ডেমো মোডে যান'
              : 'Go to Demo Mode'}
        </button>
      </div>

      {/* Appearance */}
      <div className="card p-5">
        <h2 className="font-semibold">{lang === 'bn' ? 'দৃশ্য' : 'Appearance'}</h2>
        <p className="mb-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'আলো বা অন্ধকার বেছে নিন — আপনার পছন্দ সংরক্ষিত হয়। একই টগল প্রতিটি স্ক্রিনের উপরে, ভাষা টগলের পাশে আছে — ল্যান্ডিংসহ।'
            : 'Choose Light or Dark — your choice is saved. The same toggle sits at the top of every screen, landing included, beside the language toggle.'}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (theme !== 'light') toggleTheme();
            }}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              theme === 'light'
                ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
            }`}
          >
            ☀️ {lang === 'bn' ? 'আলো' : 'Light'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (theme !== 'dark') toggleTheme();
            }}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              theme === 'dark'
                ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
            }`}
          >
            🌙 {lang === 'bn' ? 'অন্ধকার' : 'Dark'}
          </button>
        </div>
      </div>

      {/* Profile */}
      <div className="card p-5">
        <h2 className="mb-3 font-semibold">
          {lang === 'bn' ? `প্রোফাইল — ${user?.name ?? ''}` : `Profile — ${user?.name ?? ''}`}
        </h2>
        <div className="space-y-4">
          <div>
            <label className="label">{lang === 'bn' ? 'নাম' : 'Name'}</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'ভাষা' : 'Language'}</label>
            <select className="input" value={profileLang} onChange={(e) => setProfileLang(e.target.value as 'en' | 'bn')}>
              <option value="en">English</option>
              <option value="bn">বাংলা</option>
            </select>
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'চেক-ইন ব্যবধান (দিন)' : 'Check-in interval (days)'}</label>
            <input
              type="number"
              min={1}
              max={365}
              className="input"
              value={intervalDays}
              onChange={(e) => setIntervalDays(Math.max(1, Number(e.target.value) || 7))}
            />
          </div>
          <button type="button" onClick={() => void saveProfile()} className="btn-primary">
            {t(lang, 'save')}
          </button>
        </div>
      </div>

      {/* Check-in & escalation */}
      <div className="card p-5">
        <h2 className="mb-3 font-semibold">{lang === 'bn' ? 'চেক-ইন ও এসকেলেশন' : 'Check-in & escalation'}</h2>
        {checkIn && (
          <p className="mb-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? `শেষ চেক-ইন: ${checkIn.lastCheckInAt ? fmtDateTime(checkIn.lastCheckInAt, lang) : '—'} · পরের অনুস্মারক: ${checkIn.nextReminderAt ? fmtDateTime(checkIn.nextReminderAt, lang) : '—'}`
              : `Last check-in: ${checkIn.lastCheckInAt ? fmtDateTime(checkIn.lastCheckInAt, lang) : '—'} · Next reminder: ${checkIn.nextReminderAt ? fmtDateTime(checkIn.nextReminderAt, lang) : '—'}`}
          </p>
        )}
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {steps.map((s) => (
            <li key={s.en}>{lang === 'bn' ? s.bn : s.en}</li>
          ))}
        </ol>
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
          {lang === 'bn'
            ? 'কোনো ধাপই ডেটা নিজে থেকে ছাড়ে না। নিষ্ক্রিয়তা একটা সংকেত, প্রমাণ নয়।'
            : 'No step auto-releases data. Inactivity is a signal, never proof.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => void doCheckIn()} className="btn-primary">
            {lang === 'bn' ? 'চেক ইন করুন' : 'Check in'}
          </button>
          {mode === 'demo' && (
            <button type="button" onClick={() => void simulate()} className="btn-ghost">
              {lang === 'bn' ? 'মিস করা চেক-ইন অনুকরণ (ডেমো)' : 'Simulate missed check-in (demo)'}
            </button>
          )}
        </div>
      </div>

      {/* Demo reset */}
      {mode === 'demo' && (
        <div className="card border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-900/10">
          <h2 className="font-semibold">{lang === 'bn' ? 'ডেমো ডেটা রিসেট' : 'Reset demo data'}</h2>
          <p className="mb-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'একটি সিনথেটিক পরিবার দিয়ে (আরিফ, শারমিন, তানভীর, নাসরিন) সাজানো, যাতে ৫ মিনিটের ডেমো বারবার করা যায়। রিসেট সব পরিবর্তন মুছে শুরুর অবস্থায় ফেরায়।'
              : 'Seeded with a synthetic family (Arif, Sharmin, Tanvir, Nasrin) so the 5-minute demo is repeatable. Reset wipes every change and restores the starting state.'}
          </p>
          {!resetConfirm ? (
            <button type="button" onClick={() => setResetConfirm(true)} className="btn-highlight">
              {lang === 'bn' ? 'ডেমো ডেটা রিসেট করুন' : 'Reset demo data'}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">
                {lang === 'bn' ? 'নিশ্চিত? ডেমোর সব পরিবর্তন মুছে যাবে।' : 'Sure? All demo changes will be wiped.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  resetDemo();
                  toast(lang === 'bn' ? 'ডেমো রিসেট হয়েছে।' : 'Demo reset.');
                }}
                className="btn-highlight"
              >
                {lang === 'bn' ? 'হ্যাঁ, রিসেট করুন' : 'Yes, reset'}
              </button>
              <button type="button" onClick={() => setResetConfirm(false)} className="btn-ghost">
                {t(lang, 'cancel')}
              </button>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
        {lang === 'bn'
          ? 'ভেন্যুতে মোবাইল-ডেটা হটস্পটের উপর চলে — আলাদা অফলাইন মোড দরকার নেই। রিসেট শুধু ডেমো ওয়ার্কস্পেসে প্রভাব ফেলে; লাইভ ডেটা অক্ষত থাকে।'
          : 'Runs over a mobile-data hotspot at the venue — no separate offline mode needed. Reset affects the demo workspace only; live data stays intact.'}
      </p>
    </div>
  );
}

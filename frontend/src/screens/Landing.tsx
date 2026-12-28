// AMANA — Landing page (public).
//
// Hero copy is kept exactly as the team approved it:
// "If you are unavailable, can your family find everything?"
// Positioning: "The Family Operating System".
//
// The product previews below the hero show the DEMO family's data ONLY
// while the mode switch is on Demo. In Live mode they show a neutral
// placeholder — Live mode never renders hardcoded demo data.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t, categoryLabel } from '../lib/i18n';
import Header from '../components/Header';
import EvidenceMapGraph, { MapData } from '../components/EvidenceMapGraph';
import ReadinessRing from '../components/ReadinessRing';
import { DEMO_DOCUMENTS, DEMO_PERMISSIONS, DEMO_RECORDS, DEMO_MEMBERS } from '../lib/demo-data';
import { computeReadiness } from '../lib/readiness';
import { RECORD_CATEGORIES } from '../lib/types';

const DEMO_MAP: MapData = {
  records: DEMO_RECORDS,
  documents: DEMO_DOCUMENTS,
  permissions: DEMO_PERMISSIONS,
  members: DEMO_MEMBERS,
};

const FAQS = [
  {
    qEn: 'Does AMANA verify land ownership?',
    qBn: 'AMANA কি জমির মালিকানা যাচাই করে?',
    aEn: 'No. AMANA organises records you provide and shows what evidence is missing. Legal ownership must be verified by the proper authorities.',
    aBn: 'না। AMANA আপনার দেওয়া রেকর্ড সাজায় এবং কোন প্রমাণ বাকি তা দেখায়। আইনি মালিকানা সংশ্লিষ্ট কর্তৃপক্ষকেই যাচাই করতে হবে।',
  },
  {
    qEn: 'What happens if the owner misses a check-in?',
    qBn: 'মালিক চেক-ইন মিস করলে কী হয়?',
    aEn: 'Nothing is released automatically. AMANA sends reminders, waits a grace period, and asks a human to review. Inactivity is never treated as proof of death.',
    aBn: 'কিছুই নিজে থেকে ছেড়ে দেওয়া হয় না। AMANA রিমাইন্ডার পাঠায়, কিছু সময় অপেক্ষা করে, তারপর একজন মানুষ পর্যালোচনা করেন। নিষ্ক্রিয়তাকে কখনো মৃত্যুর প্রমাণ ধরা হয় না।',
  },
  {
    qEn: 'Can the AI assistant see every document?',
    qBn: 'এআই সহকারী কি সব ডকুমেন্ট দেখতে পারে?',
    aEn: 'No. The backend filters records by your permissions before the AI sees anything. Answers always name their source, or honestly say “not found”.',
    aBn: 'না। এআই কিছু দেখার আগেই ব্যাকএন্ড আপনার অনুমতি অনুযায়ী রেকর্ড ছেঁকে নেয়। উত্তরে সবসময় উৎসের নাম থাকে, না পেলে সত্যি করে “পাইনি” বলে।',
  },
  {
    qEn: 'Is my data shared with everyone in the family?',
    qBn: 'আমার ডেটা কি পরিবারের সবাই দেখতে পাবে?',
    aEn: 'No. Every record has its own permission. You decide who may view, upload, edit or download each record — and you can revoke it any time.',
    aBn: 'না। প্রতিটি রেকর্ডের আলাদা অনুমতি থাকে। কে কোন রেকর্ড দেখবে, আপলোড করবে, সম্পাদনা করবে বা ডাউনলোড করবে — আপনি ঠিক করবেন, যেকোনো সময় বাতিলও করতে পারবেন।',
  },
];

export default function Landing() {
  const { mode, lang, navigate } = useApp();
  const [gapsOnly, setGapsOnly] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [readinessScore, setReadinessScore] = useState<number | null>(null);

  useEffect(() => {
    if (mode !== 'demo') {
      setReadinessScore(null);
      return;
    }
    const r = computeReadiness({
      records: DEMO_RECORDS,
      documents: DEMO_DOCUMENTS,
      members: DEMO_MEMBERS,
      permissions: DEMO_PERMISSIONS,
    });
    setReadinessScore(r.score);
  }, [mode]);

  const demo = mode === 'demo';

  return (
    <div className="min-h-screen">
      <Header minimal />

      {/* Hero */}
      <section className="bg-navy-950 text-white dark:bg-navy-950">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="chip bg-white/10 text-brand-200">🛡️ {t(lang, 'tagline')}</span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              {lang === 'bn' ? (
                <>
                  আপনি অনুপস্থিত থাকলে,
                  <br />
                  আপনার পরিবার কি <span className="text-gold-400">সবকিছু খুঁজে পাবে?</span>
                </>
              ) : (
                <>
                  If you are unavailable,
                  <br />
                  can your family <span className="text-gold-400">find everything?</span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              {t(lang, 'heroSub')}
            </p>
            <p className="mt-4 text-sm text-slate-400">
              {lang === 'bn'
                ? 'AMANA হলো আপনার পরিবারের অপারেটিং সিস্টেম — রেকর্ড, প্রমাণ, অনুমতি আর পরের ধাপ, এক জায়গায়।'
                : "AMANA is your family's operating system — records, evidence, permissions and next steps, in one place."}
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button onClick={() => navigate('signin')} className="rounded-2xl bg-gold-400 p-5 text-left text-navy-950 transition hover:bg-gold-500">
                <span className="block text-base font-bold">● {t(lang, 'demoMode')}</span>
                <span className="mt-1 block text-sm">
                  {lang === 'bn'
                    ? 'কৃত্রিম পরিবার দিয়ে এখনই ঘুরে দেখুন — বিচারক ও উপস্থাপকদের জন্য বানানো।'
                    : 'Explore the synthetic family now — built for judges & presenters.'}
                </span>
                <span className="mt-3 block text-sm font-bold">{t(lang, 'enterDemo')} →</span>
              </button>
              <button
                onClick={() => navigate('signin')}
                className="rounded-2xl border border-white/25 bg-white/5 p-5 text-left transition hover:bg-white/10"
              >
                <span className="block text-base font-bold">● {t(lang, 'liveMode')}</span>
                <span className="mt-1 block text-sm text-slate-300">
                  {lang === 'bn'
                    ? 'আপনার পরিবারের আসল রেকর্ড — ডেমো থেকে সম্পূর্ণ আলাদা।'
                    : "Your own family's real records — fully separate from the demo."}
                </span>
                <span className="mt-3 block text-sm font-bold">{t(lang, 'startLive')} →</span>
              </button>
            </div>
            <button
              onClick={() => navigate('signin')}
              className="mt-5 rounded-full border border-white/25 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
            >
              ✨ {t(lang, 'guidedTour')}
            </button>
            <p className="mt-5 text-xs text-slate-400">
              🔒{' '}
              {lang === 'bn'
                ? 'পাসওয়ার্ড ও পিন কখনো সংরক্ষণ করা হয় না। ডেমো মোডে হাইলাইট করা ব্যাজ সবসময় কোণায় থাকে।'
                : 'Passwords and PINs are never stored. In Demo Mode a highlighted badge stays in the corner.'}
            </p>
          </div>

          {/* Hero preview card */}
          <div className="card !bg-white/95 p-5 text-slate-800 dark:!bg-navy-900 dark:text-slate-100">
            <div className="flex items-center justify-between">
              <span className="font-bold tracking-wide">AMANA</span>
              <span className="chip bg-gold-400/20 text-xs font-semibold text-gold-500">
                {demo ? (lang === 'bn' ? 'ডেমো পরিবার' : 'Demo family') : lang === 'bn' ? 'প্রিভিউ' : 'Preview'}
              </span>
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-navy-800">
              <ReadinessRing score={readinessScore ?? 0} size={96} />
              <div>
                <p className="font-semibold">{t(lang, 'readiness')}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {demo
                    ? lang === 'bn'
                      ? 'মিউটেশনের প্রমাণ যোগ করলেই স্কোর বাড়বে — প্রতিটি ফাঁকের সমাধান দেখানো হয়।'
                      : 'Add the mutation evidence and the score moves — every gap shows its fix.'
                    : lang === 'bn'
                      ? 'সাইন ইন করলে আপনার পরিবারের প্রস্তুতি এখানে দেখাবে।'
                      : 'Sign in to see your family’s readiness here.'}
                </p>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {demo
                ? [
                    { title: 'Savar plot — 8.5 decimal', sub: 'Deed attached · mutation pending', chip: 'Needs evidence', tone: 'bg-amber-100 text-amber-800' },
                    { title: 'Jiban Bima life policy', sub: 'Sharmin: VIEW + DOWNLOAD', chip: 'Complete', tone: 'bg-green-100 text-green-800' },
                    { title: 'Locked record', sub: 'No grant for Tanvir — server blocks', chip: 'Locked', tone: 'bg-red-100 text-red-800' },
                  ].map((row) => (
                    <div key={row.title} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 dark:border-slate-700">
                      <span>
                        <span className="block text-sm font-medium">{row.title}</span>
                        <span className="block text-xs text-slate-500">{row.sub}</span>
                      </span>
                      <span className={`chip shrink-0 ${row.tone}`}>{row.chip}</span>
                    </div>
                  ))
                : [
                    { title: lang === 'bn' ? 'আপনার রেকর্ড এখানে আসবে' : 'Your records will appear here', sub: lang === 'bn' ? 'লাইভ মোডে সবকিছু ব্যাকএন্ড থেকে আসে' : 'In Live mode everything comes from the backend' },
                  ].map((row) => (
                    <div key={row.title} className="rounded-xl border border-dashed border-slate-300 px-3 py-2.5 dark:border-slate-600">
                      <span className="block text-sm font-medium">{row.title}</span>
                      <span className="block text-xs text-slate-500">{row.sub}</span>
                    </div>
                  ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              🗺️ {lang === 'bn' ? 'এভিডেন্স ম্যাপ: সম্পদ → প্রমাণ → মানুষ' : 'Evidence Map: asset → evidence → people'}
            </p>
          </div>
        </div>
      </section>

      {/* Inside AMANA strip */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'AMANA-র ভেতরে যা আছে' : 'Inside AMANA'}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: '🗺️', en: 'Evidence Map', bn: 'এভিডেন্স ম্যাপ', dEn: 'Asset → evidence → people, in one visual graph.', dBn: 'সম্পদ → প্রমাণ → মানুষ, একটিই ভিজ্যুয়াল গ্রাফে।' },
            { icon: '📊', en: 'Readiness Score', bn: 'প্রস্তুতি স্কোর', dEn: 'See exactly what is missing — and how to fix it.', dBn: 'ঠিক কী বাকি আছে দেখুন — আর কীভাবে ঠিক করবেন।' },
            { icon: '🔐', en: 'Per-record permission', bn: 'প্রতি রেকর্ডের অনুমতি', dEn: 'VIEW, UPLOAD, EDIT, DOWNLOAD — per record, with expiry.', dBn: 'VIEW, UPLOAD, EDIT, DOWNLOAD — প্রতি রেকর্ডে, মেয়াদসহ।' },
            { icon: '✅', en: 'Action Center', bn: 'অ্যাকশন সেন্টার', dEn: 'Scenario checklists for when the owner is unavailable.', dBn: 'মালিক অনুপস্থিত থাকলে কী করবেন — ধাপে ধাপে তালিকা।' },
          ].map((f) => (
            <div key={f.en} className="card p-5">
              <span className="text-2xl">{f.icon}</span>
              <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">{lang === 'bn' ? f.bn : f.en}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{lang === 'bn' ? f.dBn : f.dEn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Evidence Map preview */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'এভিডেন্স ম্যাপ — স্বাক্ষর বৈশিষ্ট্য' : 'Evidence Map — the signature feature'}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'ফোল্ডার নয়, মানচিত্র। প্রতিটি সম্পদ তার প্রমাণ ও অনুমোদিত মানুষের সঙ্গে যুক্ত।'
                  : 'Not a folder — a map. Every asset links to its evidence and its authorised people.'}
              </p>
            </div>
            <button
              onClick={() => setGapsOnly((v) => !v)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                gapsOnly ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              ⚠ {t(lang, 'gapsOnly')}
            </button>
          </div>
          <div className="mt-5">
            {demo ? (
              <EvidenceMapGraph data={DEMO_MAP} gapsOnly={gapsOnly} lang={lang} />
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-600">
                {lang === 'bn'
                  ? 'লাইভ মোডে আপনার পরিবারের মানচিত্র এখানে দেখাবে — সাইন ইন করে রেকর্ড যোগ করুন। ডেমো দেখতে উপরে Demo বেছে নিন।'
                  : 'In Live mode your family’s map appears here — sign in and add records. Switch to Demo above to preview it.'}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'বাংলাদেশের জন্য বানানো রেকর্ড' : 'Records built for Bangladesh'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {RECORD_CATEGORIES.map((c) => (
            <span key={c} className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200 !px-3 !py-1.5">
              {categoryLabel(lang, c)}
            </span>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <div className="card overflow-hidden">
          <h2 className="px-5 pt-5 text-xl font-bold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'অন্যদের সঙ্গে পার্থক্য' : 'How AMANA is different'}
          </h2>
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-slate-500 dark:text-slate-400">
                  <th className="pb-2 font-medium"></th>
                  <th className="pb-2 font-semibold text-slate-900 dark:text-white">AMANA</th>
                  <th className="pb-2 font-medium">Apple / Google</th>
                  <th className="pb-2 font-medium">Vaults (Everplans etc.)</th>
                </tr>
              </thead>
              <tbody className="text-slate-600 dark:text-slate-300">
                {[
                  ['Evidence Map', '✓', '—', '—'],
                  ['Readiness score + reasons', '✓', '—', '—'],
                  ['Per-record permission', '✓', 'All-or-nothing / per-service', 'Per-section only'],
                  ['Action checklist', '✓', '—', '—'],
                  ['Permission-aware AI', '✓', '—', '—'],
                  ['Bangladesh records + Bangla UI', '✓', '—', '—'],
                ].map(([label, a, b, c]) => (
                  <tr key={label} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-2.5 pr-2 font-medium text-slate-800 dark:text-slate-100">{label}</td>
                    <td className="py-2.5 font-semibold text-brand-700 dark:text-brand-300">{a}</td>
                    <td className="py-2.5">{b}</td>
                    <td className="py-2.5">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 pb-5 text-xs text-slate-500">
            {lang === 'bn'
              ? 'আমরা দাবি করি না যে এই ক্যাটাগরিতে আগে কেউ কাজ করেনি। AMANA-র অবদান হলো এই সংমিশ্রণ — মানচিত্র + প্রস্তুতি + প্রতি রেকর্ডের অনুমতি + পরের ধাপ + বাংলাদেশ প্রসঙ্গ, এক কর্মপ্রবাহে।'
              : 'We do not claim no one worked in this category before. AMANA’s contribution is the combination — map + readiness + per-record permission + next steps + Bangladesh context, in one workflow.'}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'সাধারণ প্রশ্ন' : 'Frequently asked questions'}
        </h2>
        <div className="mt-4 space-y-3">
          {FAQS.map((f, i) => (
            <div key={i} className="card overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white"
              >
                {lang === 'bn' ? f.qBn : f.qEn}
                <span>{openFaq === i ? '−' : '+'}</span>
              </button>
              {openFaq === i && (
                <p className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {lang === 'bn' ? f.aBn : f.aEn}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold">
            {lang === 'bn' ? 'আপনার পরিবার কি প্রস্তুত?' : 'Is your family ready?'}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            {lang === 'bn'
              ? 'ডেমোতে ঘুরে দেখুন, অথবা আপনার পরিবারের আসল রেকর্ড দিয়ে শুরু করুন।'
              : 'Take the demo tour, or start with your own family’s real records.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => navigate('signin')} className="btn-gold">
              {t(lang, 'enterDemo')} →
            </button>
            <button
              onClick={() => navigate('signin')}
              className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {t(lang, 'startLive')} →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

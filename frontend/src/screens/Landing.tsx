// AMANA — Landing page (public).
// Order and copy follow the live app: hero (family map) → "Inside
// AMANA" anchor strip → Evidence Map preview → Readiness + Permission →
// Action Center + AI Assistant → Vault/Family/Records/Audit + How it
// works → categories → comparison → FAQ → final CTA + footer.
// The previews are hardcoded illustrations (see LandingPreviews.tsx);
// the in-app screens always read live data.

import { useApp } from '../lib/store';
import { t, categoryHint, categoryLabel } from '../lib/i18n';
import { ModeSwitch, TopControls } from '../components/bits';
import HeroFamilyMap from '../components/HeroFamilyMap';
import ReadinessRing from '../components/ReadinessRing';
import {
  ActionPreview,
  AiPreview,
  MapPreview,
  PermissionPreview,
  ReadinessPreview,
} from '../components/LandingPreviews';
import { RECORD_CATEGORIES } from '../lib/types';

const ANCHORS = [
  { id: 'map', en: 'Evidence Map', bn: 'এভিডেন্স ম্যাপ' },
  { id: 'readiness', en: 'Readiness', bn: 'প্রস্তুতি' },
  { id: 'permission', en: 'Permission', bn: 'অনুমতি' },
  { id: 'actions', en: 'Action Center', bn: 'অ্যাকশন সেন্টার' },
  { id: 'ai', en: 'AI Assistant', bn: 'এআই সহকারী' },
  { id: 'vault', en: 'Vault & Family', bn: 'ভল্ট ও পরিবার' },
  { id: 'compare', en: 'Compare', bn: 'তুলনা' },
];

const COMPARE_ROWS: { labelEn: string; labelBn: string; othersEn: string; othersBn: string; amanaEn: string; amanaBn: string }[] = [
  {
    labelEn: 'Data after death', labelBn: 'মৃত্যুর পর ডেটা',
    othersEn: 'Built-in legacy tools give everything at once', othersBn: 'বিল্ট-ইন টুল একসঙ্গে সব দিয়ে দেয়',
    amanaEn: 'A separate decision per record', amanaBn: 'প্রতিটি রেকর্ডে আলাদা সিদ্ধান্ত',
  },
  {
    labelEn: 'Inactivity', labelBn: 'নিষ্ক্রিয়তা',
    othersEn: 'Account tools send on a timer', othersBn: 'অ্যাকাউন্ট টুল টাইমার ধরে পাঠিয়ে দেয়',
    amanaEn: 'Signal only, human review, never auto-release', amanaBn: 'শুধু সংকেত, মানুষের পর্যালোচনা, কখনো নিজে থেকে ছাড়ে না',
  },
  {
    labelEn: 'What is missing', labelBn: 'কী বাকি আছে',
    othersEn: 'Vaults stay silent', othersBn: 'ভল্টগুলো নীরব থাকে',
    amanaEn: 'Score + reason + Fix', amanaBn: 'স্কোর + কারণ + Fix',
  },
  {
    labelEn: 'What to do next', labelBn: 'এরপর কী করবেন',
    othersEn: 'Nobody says', othersBn: 'কেউ বলে না',
    amanaEn: 'Action Center', amanaBn: 'অ্যাকশন সেন্টার',
  },
  {
    labelEn: 'Bangladesh reality', labelBn: 'বাংলাদেশের বাস্তবতা',
    othersEn: 'No khatian / mutation', othersBn: 'খতিয়ান/মিউটেশন নেই',
    amanaEn: 'Khatian, mutation, DPS, Jiban Bima, Bangla', amanaBn: 'খতিয়ান, মিউটেশন, ডিপিএস, জীবন বীমা, বাংলা',
  },
];

const FAQS = [
  {
    qEn: 'What is the difference between Demo and Live?',
    qBn: 'ডেমো আর লাইভের পার্থক্য কী?',
    aEn: 'Demo uses a synthetic family (Arif, Sharmin, Tanvir, Nasrin) for presentation and judges — change anything, reset in one click. Live holds your own family’s real records, fully separate from the demo; a demo reset never touches live data.',
    aBn: 'ডেমোতে সিনথেটিক পরিবার (আরিফ, শারমিন, তানভীর, নাসরিন) থাকে — উপস্থাপনা ও বিচারকদের জন্য; যা খুশি বদলান, এক ক্লিকে রিসেট করুন। লাইভে আপনার নিজের পরিবারের আসল রেকর্ড থাকে, ডেমো থেকে সম্পূর্ণ আলাদা; ডেমো রিসেট কখনো লাইভ ডেটা ছোঁয় না।',
  },
  {
    qEn: 'Are passwords or PINs stored?',
    qBn: 'পাসওয়ার্ড বা পিন কি সংরক্ষণ করা হয়?',
    aEn: 'Never. AMANA stores references and safe location hints only — no passwords, PINs or OTPs, ever.',
    aBn: 'কখনো না। AMANA শুধু রেফারেন্স ও নিরাপদ অবস্থানের ইঙ্গিত রাখে — পাসওয়ার্ড, পিন বা OTP কখনো নয়।',
  },
  {
    qEn: 'If I miss a check-in, is data released automatically?',
    qBn: 'চেক-ইন মিস করলে কি ডেটা নিজে থেকে ছেড়ে দেওয়া হয়?',
    aEn: 'No — Reminder → grace period → emergency contact notified → human review. No step auto-releases data. Inactivity is a signal, never proof.',
    aBn: 'না — রিমাইন্ডার → গ্রেস পিরিয়ড → জরুরি যোগাযোগকে জানানো → মানুষের পর্যালোচনা। কোনো ধাপেই ডেটা নিজে থেকে ছাড়া হয় না। নিষ্ক্রিয়তা সংকেত মাত্র, প্রমাণ নয়।',
  },
  {
    qEn: 'Is an uploaded file “legally verified”?',
    qBn: 'আপলোড করা ফাইল কি “আইনত যাচাইকৃত”?',
    aEn: 'No. AMANA is not a bank, land registry or legal authority. An uploaded file is never claimed to be “legally verified”.',
    aBn: 'না। AMANA ব্যাংক, ভূমি অফিস বা আইনি কর্তৃপক্ষ নয়। আপলোড করা ফাইলকে কখনো “আইনত যাচাইকৃত” বলা হয় না।',
  },
];

export default function Landing() {
  const { lang, navigate, setMode, startTour, enterDemoAsOwner } = useApp();
  const enterDemo = () => {
    setMode('demo');
    navigate('signin');
  };
  const enterLive = () => {
    setMode('live');
    navigate('signin');
  };

  return (
    <div className="min-h-screen">
      {/* Landing header — hero-tinted, toggles on landing too */}
      <header className="sticky top-0 z-40 border-b border-[#d7deea] bg-[#e8efff]/90 backdrop-blur dark:border-slate-700/60 dark:bg-[#0d1730]/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <span className="font-display text-lg font-bold tracking-[0.2em]">AMANA</span>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">
              <ModeSwitch compact />
            </span>
            <TopControls />
          </div>
        </div>
      </header>

      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-[#e8efff] dark:bg-[#0d1730]">
        {/* Radial glow, top right — matches the artifact hero. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.5),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(96,165,250,0.14),transparent_65%)]" aria-hidden />
        <HeroFamilyMap />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="chip bg-white/70 px-3 py-1 text-[#2457d6] dark:bg-white/10 dark:text-[#93c5fd]">
              {t(lang, 'tagline')}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              {lang === 'bn' ? (
                <>
                  আপনি না থাকলে, পরিবার কি{' '}
                  <span className="text-[#f59e0b]">সব খুঁজে পাবে?</span>
                </>
              ) : (
                <>
                  If you are unavailable, can your family{' '}
                  <span className="text-[#f59e0b]">find everything?</span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52627a] dark:text-[#a8b3c7]">
              {t(lang, 'heroSub')}
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={enterDemo}
                className="rounded-[20px] bg-[#fef3c7] p-5 text-left text-[#92400e] ring-1 ring-[#f59e0b]/50 transition hover:bg-[#fde68a]"
              >
                <span className="flex items-center gap-2 text-base font-bold">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#f59e0b]" aria-hidden />
                  {t(lang, 'demoMode')}
                </span>
                <span className="mt-1 block text-sm">
                  {lang === 'bn'
                    ? 'কৃত্রিম পরিবার দিয়ে এখনই ঘুরে দেখুন — বিচারক ও উপস্থাপকদের জন্য বানানো।'
                    : 'Explore the synthetic family now — built for judges & presenters.'}
                </span>
                <span className="mt-3 block text-sm font-bold">{t(lang, 'enterDemo')} →</span>
              </button>
              <button
                type="button"
                onClick={enterLive}
                className="rounded-[20px] bg-white p-5 text-left ring-1 ring-[#d7deea] transition hover:bg-[#f5f7fb] dark:bg-[#121c31] dark:ring-slate-600"
              >
                <span className="flex items-center gap-2 text-base font-bold">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2457d6]" aria-hidden />
                  {t(lang, 'liveMode')}
                </span>
                <span className="mt-1 block text-sm text-[#52627a] dark:text-[#a8b3c7]">
                  {lang === 'bn'
                    ? 'আপনার পরিবারের আসল রেকর্ড — ডেমো থেকে সম্পূর্ণ আলাদা।'
                    : "Your own family's real records — fully separate from the demo."}
                </span>
                <span className="mt-3 block text-sm font-bold">{t(lang, 'startLive')} →</span>
              </button>
            </div>
            <button
              type="button"
              onClick={startTour}
              className="mt-5 rounded-full border border-[#d7deea] bg-white/70 px-4 py-2 text-sm font-medium transition hover:bg-white dark:border-slate-600 dark:bg-white/10"
            >
              {t(lang, 'guidedTour')}
            </button>
            <p className="mt-5 text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'পাসওয়ার্ড ও পিন কখনো সংরক্ষণ করা হয় না। ডেমো মোডে হাইলাইট করা ব্যাজ সবসময় কোণায় থাকে।'
                : 'Passwords and PINs are never stored. In Demo Mode a highlighted badge stays in the corner.'}
            </p>
          </div>

          {/* Product preview card */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold tracking-[0.2em]">AMANA</span>
              <span className="chip bg-[#fef3c7] text-[#92400e]">
                {lang === 'bn' ? 'ডেমো পরিবার' : 'Demo family'}
              </span>
            </div>
            <p className="mt-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'উদাহরণমূলক প্রিভিউ — নমুনা পরিবার' : 'Illustrative preview — sample family'}
            </p>
            <div className="mt-4 flex items-center gap-4 rounded-[20px] bg-[#f5f7fb] p-4 dark:bg-[#16233f]">
              <ReadinessRing score={72} size={96} />
              <div>
                <p className="font-semibold">{lang === 'bn' ? 'পারিবারিক প্রস্তুতি' : 'Family Readiness'}</p>
                <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
                  {lang === 'bn'
                    ? 'মিউটেশনের প্রমাণ যোগ করলেই স্কোর বাড়বে।'
                    : 'Add the mutation evidence and the score moves'}
                </p>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { title: 'Savar plot — 8.5 decimal', sub: 'Deed attached · mutation pending', chip: 'Needs evidence', tone: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
                { title: 'Jiban Bima life policy', sub: 'Sharmin: VIEW + DOWNLOAD', chip: 'Complete', tone: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
                { title: 'Locked record', sub: 'No grant for Tanvir — server blocks', chip: 'Locked', tone: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' },
              ].map((row) => (
                <div key={row.title} className="flex items-center justify-between gap-2 rounded-xl border border-[#d7deea] px-3 py-2.5 dark:border-slate-600">
                  <span>
                    <span className="block text-sm font-medium">{row.title}</span>
                    <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">{row.sub}</span>
                  </span>
                  <span className={`chip shrink-0 ${row.tone}`}>{row.chip}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'এভিডেন্স ম্যাপ: সম্পদ → প্রমাণ → মানুষ' : 'Evidence Map: asset → evidence → people'}
            </p>
          </div>
        </div>

      </section>

      {/* 2. Anchor strip */}
      <nav className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6" aria-label="Inside AMANA">
        <p className="text-sm font-semibold">
          {lang === 'bn' ? 'AMANA-র ভেতরে:' : 'Inside AMANA:'}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ANCHORS.map((a) => (
            <a
              key={a.id}
              href={`#${a.id}`}
              className="rounded-full border border-[#d7deea] bg-white px-3 py-1.5 text-xs font-medium transition hover:bg-[#e8efff] dark:border-slate-600 dark:bg-[#121c31] dark:hover:bg-[#16233f]"
            >
              {lang === 'bn' ? a.bn : a.en}
            </a>
          ))}
        </div>
      </nav>

      {/* 3. Evidence Map preview — the hub card is itself the dark navy
          card, so no white .card wrapper around it. */}
      <section id="map" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-12 sm:px-6">
        <MapPreview onOpenLiveMap={() => enterDemoAsOwner('map')} />
      </section>

      {/* 4. Readiness + Permission — min-w-0 on the grid items so a
          wide child (e.g. the permission table) cannot force the track
          wider than a 390px viewport; the table scrolls/wraps inside. */}
      <section className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-12 sm:px-6 lg:grid-cols-2">
        <div id="readiness" className="card min-w-0 scroll-mt-20 p-5 sm:p-6">
          <ReadinessPreview onFix={() => enterDemoAsOwner('readiness')} />
        </div>
        <div id="permission" className="card min-w-0 scroll-mt-20 p-5 sm:p-6">
          <PermissionPreview />
        </div>
      </section>

      {/* 5. Action Center + AI Assistant */}
      <section className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-12 sm:px-6 lg:grid-cols-2">
        <div id="actions" className="card scroll-mt-20 p-5 sm:p-6">
          <ActionPreview />
        </div>
        <div id="ai" className="card scroll-mt-20 p-5 sm:p-6">
          <AiPreview
            onOpenSource={(recordId) => enterDemoAsOwner('records', { recordId })}
            onAsk={() => enterDemoAsOwner('ai')}
          />
        </div>
      </section>

      {/* 6. Vault / Family / Records / Audit + How it works */}
      <section id="vault" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card p-5">
            <h3 className="font-semibold">{lang === 'bn' ? 'ডকুমেন্ট ভল্ট' : 'Document Vault'}</h3>
            <ul className="mt-2 space-y-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              <li>Deed.pdf — Reviewed</li>
              <li>Policy.pdf — Expiry tracked</li>
              <li>NID scan — Linked to record</li>
            </ul>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">{lang === 'bn' ? 'পরিবার ও অ্যাক্সেস' : 'Family & Access'}</h3>
            <ul className="mt-2 space-y-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              <li>Arif — Owner</li>
              <li>Sharmin — Family</li>
              <li>Nasrin — Emergency</li>
            </ul>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">{lang === 'bn' ? 'বাংলাদেশের রেকর্ড' : 'Bangladesh records'}</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['Khatian', 'Mutation', 'Deed', 'DPS', 'Jiban Bima', 'NID', 'Loan/EMI', 'Contacts'].map((c) => (
                <span key={c} className="chip bg-[#dfe9ff] text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]">{c}</span>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold">{lang === 'bn' ? 'কার্যকলাপ ও অডিট' : 'Activity & audit'}</h3>
            <ul className="mt-2 space-y-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              <li>Sharmin viewed the deed</li>
              <li>Tanvir&apos;s attempt was blocked</li>
              <li>Check-in completed</li>
            </ul>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="text-lg font-semibold">{lang === 'bn' ? 'কীভাবে কাজ করে' : 'How it works'}</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {[
              { n: 1, en: 'Add your records', bn: 'আপনার রেকর্ড যোগ করুন' },
              { n: 2, en: 'Grant people access', bn: 'মানুষকে অ্যাক্সেস দিন' },
              { n: 3, en: 'Raise readiness', bn: 'প্রস্তুতি বাড়ান' },
            ].map((s) => (
              <div key={s.n} className="card flex items-center gap-3 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dfe9ff] font-bold text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]">
                  {s.n}
                </span>
                <span className="text-sm font-medium">{lang === 'bn' ? s.bn : s.en}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6">
        <h2 className="text-2xl font-semibold">
          {lang === 'bn' ? 'আপনার জগতের সব টুকরো, এক Family OS-এ' : 'All the pieces of your world, in one Family OS'}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RECORD_CATEGORIES.map((c) => (
            <div key={c} className="card p-5">
              <h3 className="font-semibold">{categoryLabel(lang, c)}</h3>
              <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">{categoryHint(lang, c)}</p>
            </div>
          ))}
          <button
            type="button"
            onClick={() => enterDemoAsOwner('family', { tab: 'permissions' })}
            className="card p-5 text-left ring-1 ring-[#f59e0b]/50 transition hover:shadow-md"
          >
            <h3 className="font-semibold">{lang === 'bn' ? 'কে কী দেখতে পারে' : 'Who may see what'}</h3>
            <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn' ? 'প্রতিটি রেকর্ডে আলাদা অনুমতি — ডেমোতে দেখুন।' : 'Permission per record — see it in the demo.'}
            </p>
          </button>
        </div>
      </section>

      {/* 8. Comparison */}
      <section id="compare" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-12 sm:px-6">
        <div className="card p-5 sm:p-6">
          <h2 className="text-2xl font-semibold">
            {lang === 'bn' ? 'অন্যরা যা করে — আর AMANA যা আলাদা করে' : 'What others do — and what AMANA does differently'}
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
                  <th className="pb-2 pr-2 font-semibold" />
                  <th className="pb-2 pr-2 font-semibold">{lang === 'bn' ? 'অন্যরা' : 'Others'}</th>
                  <th className="pb-2 font-semibold">AMANA</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((r) => (
                  <tr key={r.labelEn} className="border-t border-[#d7deea] dark:border-slate-700/60">
                    <td className="py-2.5 pr-2 font-medium">{lang === 'bn' ? r.labelBn : r.labelEn}</td>
                    <td className="py-2.5 pr-2 text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? r.othersBn : r.othersEn}</td>
                    <td className="py-2.5 font-medium text-[#2457d6] dark:text-[#93c5fd]">{lang === 'bn' ? r.amanaBn : r.amanaEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => enterDemoAsOwner('dashboard')} className="btn-gold">
              {lang === 'bn' ? 'ডেমোতে দেখুন' : 'See it in Demo Mode'}
            </button>
            <button type="button" onClick={enterLive} className="btn-primary">
              {lang === 'bn' ? 'আমার পরিবার লাইভ মোডে' : 'My family in Live Mode'}
            </button>
          </div>
          <p className="mt-4 text-xs text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'AMANA ব্যাংক, ভূমি রেজিস্ট্রি বা আইনি কর্তৃপক্ষ নয়। আপলোড করা ফাইলকে কখনো “আইনত যাচাইকৃত” বলা হয় না।'
              : 'AMANA is not a bank, land registry or legal authority. An uploaded file is never claimed to be “legally verified”.'}
          </p>
        </div>
      </section>

      {/* 9. FAQ */}
      <section id="faq" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-12 sm:px-6">
        <h2 className="text-2xl font-semibold">{lang === 'bn' ? 'সাধারণ প্রশ্ন' : 'Frequently asked questions'}</h2>
        <div className="mt-4 space-y-3">
          {FAQS.map((f) => (
            <details key={f.qEn} className="card px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold">{lang === 'bn' ? f.qBn : f.qEn}</summary>
              <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? f.aBn : f.aEn}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 10. Final CTA + footer */}
      <section className="bg-[#e8efff] py-14 dark:bg-[#0d1730]">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold">
            {lang === 'bn'
              ? 'আপনি না থাকলে, পরিবার যেন তবু সব খুঁজে পায়।'
              : 'If you are unavailable, your family should still find everything.'}
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={enterDemo} className="btn-gold">
              {t(lang, 'enterDemo')}
            </button>
            <button type="button" onClick={enterLive} className="btn-primary">
              {t(lang, 'startLive')}
            </button>
            <button type="button" onClick={startTour} className="btn-ghost">
              {t(lang, 'guidedTour')}
            </button>
          </div>
          <footer className="mt-10 border-t border-[#d7deea] pt-6 text-xs text-[#52627a] dark:border-slate-700/60 dark:text-[#a8b3c7]">
            <p className="font-display text-sm font-bold tracking-[0.2em] text-[#172033] dark:text-[#f1f5f9]">AMANA</p>
            <p className="mt-1">{t(lang, 'tagline')}</p>
            <p className="mt-1">
              {lang === 'bn' ? 'পাসওয়ার্ড/পিন কখনো সংরক্ষণ করা হয় না · বাংলা ও ইংরেজি' : 'Passwords/PINs never stored · Bangla & English'}
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}


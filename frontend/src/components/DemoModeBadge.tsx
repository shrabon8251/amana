// AMANA — Demo Mode badge / Live Mode pill, fixed in a corner on every
// screen. Tapping opens the "Choose a mode" modal. Switching modes
// clears the session and goes to SignIn (see store.setMode).

import { useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Modal, ModeSwitch } from './bits';

export default function DemoModeBadge() {
  const { mode, lang, setMode, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const isDemo = mode === 'demo';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed z-40 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold shadow-lg transition ${
          isDemo
            ? 'bottom-20 right-4 bg-[#fef3c7] text-[#92400e] ring-1 ring-[#f59e0b]/50 lg:bottom-6 lg:left-4 lg:right-auto'
            : 'bottom-20 right-4 bg-[#dfe9ff] text-[#2457d6] ring-1 ring-[#2457d6]/30 lg:bottom-6 lg:left-4 lg:right-auto'
        }`}
        aria-label={isDemo ? 'Demo mode — tap to switch' : 'Live mode — tap to switch'}
      >
        <span
          className={`h-2 w-2 rounded-full ${isDemo ? 'animate-pulse bg-[#f59e0b]' : 'bg-[#2457d6]'}`}
          aria-hidden
        />
        {isDemo ? t(lang, 'demoMode') : t(lang, 'liveMode')}
        <span className="hidden font-normal sm:inline">
          {isDemo
            ? t(lang, 'demoBadgeHint')
            : lang === 'bn'
              ? 'আপনার পরিবার · বদলাতে চাপ দিন'
              : 'Your family · tap to switch'}
        </span>
      </button>

      {open && (
        <Modal title={lang === 'bn' ? 'একটি মোড বেছে নিন' : 'Choose a mode'} onClose={() => setOpen(false)}>
          <div className="flex flex-col gap-3">
            <div className="card !rounded-2xl border-[#f59e0b]/60 p-4">
              <p className="flex items-center gap-2 font-semibold">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#f59e0b]" aria-hidden />
                {lang === 'bn' ? 'ডেমো মোড' : 'Demo Mode'}
              </p>
              <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
                {lang === 'bn'
                  ? 'সিনথেটিক পরিবার (আরিফ, শারমিন, তানভীর, নাসরিন) — উপস্থাপনা ও বিচারকদের জন্য। যেকোনো কিছু বদলান, এক ক্লিকে রিসেট করুন। কোণায় হাইলাইট করা DEMO MODE ব্যাজ সবসময় থাকবে।'
                  : 'Synthetic family (Arif, Sharmin, Tanvir, Nasrin) — for presentation and judges. Change anything, reset in one click. A highlighted DEMO MODE badge stays in the corner.'}
              </p>
              <button
                type="button"
                className="btn-gold mt-3 w-full"
                onClick={() => {
                  setOpen(false);
                  if (!isDemo) setMode('demo');
                  else navigate('signin');
                }}
              >
                {lang === 'bn' ? 'ডেমোতে ঢুকুন' : 'Enter Demo Mode'}
              </button>
            </div>
            <div className="card !rounded-2xl p-4">
              <p className="flex items-center gap-2 font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#2457d6]" aria-hidden />
                {lang === 'bn' ? 'লাইভ মোড' : 'Live Mode'}
              </p>
              <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
                {lang === 'bn'
                  ? 'আপনার নিজের পরিবারের আসল রেকর্ড। ডেমো থেকে সম্পূর্ণ আলাদা — ডেমো রিসেট কখনো লাইভ ডেটা ছোঁয় না।'
                  : "Your own family's real records. Fully separate from the demo — a demo reset never touches live data."}
              </p>
              <button
                type="button"
                className="btn-primary mt-3 w-full"
                onClick={() => {
                  setOpen(false);
                  if (isDemo) setMode('live');
                  else navigate('signin');
                }}
              >
                {lang === 'bn' ? 'লাইভে যান' : 'Go to Live Mode'}
              </button>
            </div>
            <div className="flex justify-center pt-1">
              <ModeSwitch />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

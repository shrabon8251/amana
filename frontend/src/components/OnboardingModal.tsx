// AMANA — Demo welcome modal, shown once after a Demo OTP sign-in.
// 3 numbered steps. "Start exploring" closes it; "Guided demo tour"
// closes it and starts the tour.

import { useApp } from '../lib/store';

const STEPS_EN = [
  'Evidence Map gaps pulse amber — the map shows what is missing at a glance.',
  'Permission is per record — try a locked one, the server blocks it.',
  'Ask AI in Bangla or English — every answer carries its source.',
];

const STEPS_BN = [
  'এভিডেন্স ম্যাপে ফাঁকগুলো হলুদ হয়ে জ্বলে — কোথায় কী বাকি এক নজরে দেখা যায়।',
  'অনুমতি প্রতিটি রেকর্ডে আলাদা — লক করা একটায় চাপ দিন, সার্ভার আটকে দেবে।',
  'বাংলায় বা ইংরেজিতে এআইকে জিজ্ঞেস করুন — প্রতিটি উত্তরের সঙ্গে উৎস থাকে।',
];

export default function OnboardingModal() {
  const { lang, user, setShowOnboarding, startTour } = useApp();
  const steps = lang === 'bn' ? STEPS_BN : STEPS_EN;
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome"
    >
      <div className="card w-full max-w-lg p-5 sm:p-6">
        <h2 className="text-xl font-semibold">
          {lang === 'bn' ? `স্বাগতম, ${firstName}` : `Welcome, ${firstName}`}
        </h2>
        <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'এটা ডেমো পরিবার — সিনথেটিক ডেটা। তিনটি জিনিস আগে দেখুন:'
            : 'This is the demo family — synthetic data. Three things to see first:'}
        </p>
        <ol className="mt-4 flex flex-col gap-3">
          {steps.map((text, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#dfe9ff] text-sm font-bold text-[#2457d6] dark:bg-[#1b3268] dark:text-[#93c5fd]">
                {i + 1}
              </span>
              <span className="text-sm">{text}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => setShowOnboarding(false)} className="btn-primary flex-1">
            {lang === 'bn' ? 'ঘুরে দেখা শুরু করুন' : 'Start exploring'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowOnboarding(false);
              startTour();
            }}
            className="btn-gold flex-1"
          >
            {lang === 'bn' ? 'গাইডেড ডেমো ট্যুর' : 'Guided demo tour'}
          </button>
        </div>
      </div>
    </div>
  );
}

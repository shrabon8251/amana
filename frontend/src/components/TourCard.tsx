// AMANA — guided 5-minute demo tour card (6 steps).
// Bottom-right on desktop, above the bottom bar on phones.
// Back / Next / Finish + close, "N / 6".

import { TOUR_STEPS } from '../lib/i18n';
import { useApp } from '../lib/store';

export default function TourCard() {
  const { lang, tourStep, nextTourStep, prevTourStep, endTour } = useApp();
  const step = TOUR_STEPS[tourStep];
  const isLast = tourStep === TOUR_STEPS.length - 1;
  if (!step) return null;

  return (
    <div className="card fixed bottom-24 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm p-4 shadow-xl lg:bottom-6 lg:right-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold">{lang === 'bn' ? step.titleBn : step.titleEn}</h3>
        <button
          type="button"
          onClick={endTour}
          className="rounded-full px-2 py-0.5 text-lg leading-none text-[#52627a] hover:bg-slate-100 dark:text-[#a8b3c7] dark:hover:bg-slate-700/50"
          aria-label="Close tour"
        >
          ×
        </button>
      </div>
      <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
        {lang === 'bn' ? step.textBn : step.textEn}
      </p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#52627a] dark:text-[#a8b3c7]">
          {tourStep + 1} / {TOUR_STEPS.length}
        </span>
        <span className="flex gap-2">
          <button
            type="button"
            onClick={prevTourStep}
            disabled={tourStep === 0}
            className="btn-ghost !px-3 !py-1.5 text-xs disabled:opacity-40"
          >
            {lang === 'bn' ? 'পেছনে' : 'Back'}
          </button>
          <button type="button" onClick={nextTourStep} className="btn-primary !px-3 !py-1.5 text-xs">
            {isLast ? (lang === 'bn' ? 'শেষ' : 'Finish') : lang === 'bn' ? 'পরের ধাপ' : 'Next'}
          </button>
        </span>
      </div>
    </div>
  );
}

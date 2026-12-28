// AMANA — Readiness details (F7, UC-07).
// Score breakdown by dimension + every reason with its fix action.
// The score measures information completeness — never wealth, legal
// ownership, or how safe a family is.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import ReadinessRing from '../components/ReadinessRing';
import { ReadinessResult } from '../lib/types';
import { Screen } from '../lib/store';

const DIMENSIONS: { key: 'coverage' | 'evidence' | 'contacts' | 'accessFreshness'; en: string; bn: string; weight: string }[] = [
  { key: 'coverage', en: 'Record coverage', bn: 'রেকর্ডের পরিধি', weight: '40%' },
  { key: 'evidence', en: 'Evidence coverage', bn: 'প্রমাণের পরিধি', weight: '30%' },
  { key: 'contacts', en: 'Trusted contacts', bn: 'বিশ্বস্ত যোগাযোগ', weight: '15%' },
  { key: 'accessFreshness', en: 'Access & freshness', bn: 'অ্যাক্সেস ও সতেজতা', weight: '15%' },
];

export default function Readiness() {
  const { api, lang, navigate, toast } = useApp();
  const [result, setResult] = useState<ReadinessResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .getReadiness()
      .then((r) => alive && setResult(r))
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;
  if (!result) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'readiness')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'এই স্কোর তথ্যের সম্পূর্ণতা মাপে — সম্পদ, আইনি মালিকানা বা পরিবার কতটা নিরাপদ, তা নয়।'
            : 'This score measures information completeness — never wealth, legal ownership, or how safe a family is.'}
        </p>
      </div>

      <div className="card flex flex-wrap items-center gap-6 p-6">
        <ReadinessRing score={result.score} size={140} />
        <div className="min-w-64 flex-1 space-y-3">
          {DIMENSIONS.map((d) => (
            <div key={d.key}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-700 dark:text-slate-200">
                  {lang === 'bn' ? d.bn : d.en} <span className="text-xs text-slate-400">({d.weight})</span>
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">{result[d.key]}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-brand-500"
                  style={{ width: `${result[d.key]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'কী বাকি আছে — আর কী করলে স্কোর বাড়বে' : 'What is missing — and what raises the score'}
        </h2>
        {result.reasons.length === 0 ? (
          <div className="card border-green-300 bg-green-50 p-5 dark:border-green-800 dark:bg-green-950/40">
            <p className="font-semibold text-green-800 dark:text-green-200">
              ✓ {lang === 'bn' ? 'সব ঠিক আছে — কোনো ফাঁক পাওয়া যায়নি।' : 'All good — no gaps found.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {result.reasons.map((r, i) => (
              <div key={`${r.code}-${i}`} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <p className="text-sm text-slate-700 dark:text-slate-200">
                  {lang === 'bn' ? r.messageBn : r.messageEn}
                </p>
                <button
                  onClick={() => navigate(r.fixTarget as Screen)}
                  className="btn-primary shrink-0 !py-2"
                >
                  {lang === 'bn' ? r.fixLabelBn : r.fixLabelEn} →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

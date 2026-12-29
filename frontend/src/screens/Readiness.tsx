// AMANA — Inventory completeness Score.
// "The score measures information completeness — not wealth, not legal
// ownership. Every point has a reason and a fix below." Left: ScoreRing
// 168px + 4 part bars + footnote "Weights (40/30/15/15) are illustrative
// and will be tuned after user testing." Right: "What is missing — and
// the fix" with Fix → opens the record (or the target screen).

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Spinner } from '../components/bits';
import ReadinessRing from '../components/ReadinessRing';
import type { ReadinessResult } from '../lib/types';

const DIMENSIONS: { key: 'coverage' | 'evidence' | 'contacts' | 'accessFreshness'; en: string; bn: string; weight: string; total: number }[] = [
  { key: 'coverage', en: 'Categories covered', bn: 'নথিভুক্ত বিভাগ', weight: '40', total: 40 },
  { key: 'evidence', en: 'Evidence attached', bn: 'প্রমাণ সংযুক্ত', weight: '30', total: 30 },
  { key: 'contacts', en: 'Active family member', bn: 'সক্রিয় পরিবারের সদস্য', weight: '15', total: 15 },
  { key: 'accessFreshness', en: 'Access and freshness', bn: 'অনুমতি ও হালনাগাদ', weight: '15', total: 15 },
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

  if (loading) return <Spinner />;
  if (!result) return null;

  const fixReason = (reason: ReadinessResult['reasons'][number]) => {
    if (reason.fixRecordId) {
      navigate('records', { recordId: reason.fixRecordId });
      return;
    }
    if (reason.fixTarget === 'permissions') navigate('family', { tab: 'permissions' });
    else if (reason.fixTarget === 'vault') navigate('vault');
    else if (reason.fixTarget === 'family') navigate('family');
    else navigate('records');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t(lang, 'readiness')}</h1>
        <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'এই স্কোর পরিবারের তথ্য কতটা নথিভুক্ত হয়েছে তা দেখায়। ১০০/১০০ হলেও ফাইল ডাউনলোডের জন্য সহায়তাকারীর আলাদা অনুমতি লাগে।'
            : 'This score tracks how much your family has documented. A helper needs separate permission to download a file, even at 100/100.'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card flex flex-col items-center gap-4 p-6 sm:flex-row">
          <ReadinessRing score={result.score} size={168} />
          <div className="w-full flex-1 space-y-3">
            {DIMENSIONS.map((d) => {
              const value = result[d.key];
              const points = Math.round((value / 100) * d.total);
              return (
                <div key={d.key}>
                  <div className="flex justify-between text-sm">
                    <span>
                      {lang === 'bn' ? d.bn : d.en}{' '}
                      <span className="text-xs text-[#52627a] dark:text-[#a8b3c7]">({d.weight})</span>
                    </span>
                    <span className="font-semibold">
                      {points}/{d.total}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-[#2457d6] dark:bg-[#60a5fa]"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'সাতটি বিভাগের কতটিতে রেকর্ড আছে এবং কতটি রেকর্ডে ফাইল আছে তা গণনা করা হয়। একজন সক্রিয় সদস্য থাকলে সদস্যের পুরো নম্বর মেলে। শেষ অংশে প্রত্যাহার করা হয়নি এমন অনুমতি (৭০%) ও ১৮০ দিনের মধ্যে হালনাগাদ রেকর্ড (৩০%) ধরা হয়।'
                : 'Coverage counts the seven categories represented. Evidence counts records with a file. One active family member earns the contact points. The last component combines records with a non-revoked grant (70%) and records updated within 180 days (30%).'}
            </p>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold">
            {lang === 'bn' ? 'কী বাকি আছে — আর সমাধান কী' : 'What is missing — and the fix'}
          </h2>
          {result.reasons.length === 0 ? (
            <div className="card border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-900/20">
              <p className="font-semibold text-emerald-800 dark:text-emerald-200">
                ✓ {lang === 'bn' ? 'তালিকার সব যাচাই সম্পন্ন।' : 'All inventory checks are complete.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {result.reasons.map((r, i) => (
                <div key={`${r.code}-${i}`} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <p className="text-sm">{lang === 'bn' ? r.messageBn : r.messageEn}</p>
                  <button
                    type="button"
                    onClick={() => fixReason(r)}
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
    </div>
  );
}

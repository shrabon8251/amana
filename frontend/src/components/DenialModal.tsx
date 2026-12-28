// AMANA — "Blocked by the server" denial modal.
// Shown when a locked record is opened: the server checked the grant,
// blocked the open, and logged it. The user can request access with a
// reason; approval gives a time-limited VIEW (reviewed in Activity).

import { useState } from 'react';
import { useApp } from '../lib/store';
import { ApiError } from '../lib/types';

export default function DenialModal() {
  const { lang, denial, closeDenial, api, toast, navigate } = useApp();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  if (!denial) return null;

  const submit = async () => {
    if (!reason.trim()) return;
    setBusy(true);
    try {
      await api.requestAccess(denial.recordId, reason.trim());
      setDone(true);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Request failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Blocked by the server"
    >
      <div className="card w-full max-w-lg p-5 sm:p-6">
        {done ? (
          <>
            <h2 className="text-xl font-semibold">
              {lang === 'bn' ? 'অনুরোধ পাঠানো হয়েছে' : 'Request sent'}
            </h2>
            <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'মালিক Activity-তে আপনার অনুরোধ পর্যালোচনা করবেন। অনুমোদন হলে সময়-সীমিত VIEW পাবেন।'
                : 'The owner will review your request in Activity. If approved, you get a time-limited VIEW.'}
            </p>
            <button
              type="button"
              className="btn-primary mt-5 w-full"
              onClick={() => {
                closeDenial();
                navigate('activity');
              }}
            >
              {lang === 'bn' ? 'Activity দেখুন' : 'Go to Activity'}
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-red-700 dark:text-red-400">
              {lang === 'bn' ? 'সার্ভার আটকে দিয়েছে' : 'Blocked by the server'}
            </h2>
            <p className="mt-2 text-sm">{denial.message}</p>
            <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'এটা লুকানো বোতাম নয় — সার্ভার অনুমতি যাচাই করে খোলা আটকে দিয়েছে এবং চেষ্টাটি লগ করেছে। দরকার হলে কারণসহ অ্যাক্সেস চান; অনুমোদন হলে সময়-সীমিত VIEW পাবেন।'
                : 'This is not a hidden button — the server checked the grant, blocked the open, and logged it. If you need it, request access with a reason; approval gives a time-limited VIEW.'}
            </p>
            <label className="label mt-4" htmlFor="denial-reason">
              {lang === 'bn' ? 'কেন দরকার?' : 'Why do you need it?'}
            </label>
            <input
              id="denial-reason"
              className="input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: হাসপাতালে বীমার কাগজ লাগবে' : 'e.g. Hospital needs the insurance papers'}
            />
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                className="btn-primary flex-1"
                disabled={busy || !reason.trim()}
                onClick={() => void submit()}
              >
                {lang === 'bn' ? 'অ্যাক্সেস চান' : 'Request access'}
              </button>
              <button type="button" className="btn-ghost" onClick={closeDenial}>
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

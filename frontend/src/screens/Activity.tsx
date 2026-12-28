// AMANA — Activity.
// "Notifications, access-request review, and an audit trail of every
// view, download and denial."
// 1) Access requests: "Grant length (hours)" input (default 72); pending
// amber card "{requester} → '{record}'", reason + date-time; owner sees
// "Approve {hours}h VIEW" + Reject; requester sees "Waiting for the
// owner's review." Decided rows Approved ({hours}h) / Rejected. Empty:
// "No requests. When someone asks for a locked record it is reviewed
// here — a human decides, the system never auto-releases."
// 2) Notifications: bell, unread chip, "Mark all read"; unread blue
// border/accent-soft, read muted. 3) Audit trail: owner sees all,
// non-owner own only; coloured dot denied red, allowed blue, other
// amber; denied detail bold; "action · date, time"; scrollable
// max-h-[560px]; empty "Nothing yet."

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Avatar, fmtDateTime, Spinner } from '../components/bits';
import type { AccessRequest, AppNotification, AuditEntry } from '../lib/types';

export default function Activity() {
  const { api, lang, navigate, toast, user } = useApp();
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [grantHours, setGrantHours] = useState(72);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.listAccessRequests(),
      api.listNotifications(),
      api.listAudit({ limit: 50 }),
    ])
      .then(([r, n, a]) => {
        setRequests(r);
        setNotifications(n);
        setAudit(a);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  const isOwner = user?.role === 'OWNER';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const decide = async (id: string, approve: boolean) => {
    try {
      await api.reviewAccessRequest(id, approve ? 'APPROVED' : 'DENIED', approve ? grantHours : undefined);
      toast(
        approve
          ? lang === 'bn'
            ? `অনুমোদিত — ${grantHours} ঘণ্টার জন্য VIEW।`
            : `Approved — VIEW for ${grantHours}h.`
          : lang === 'bn'
            ? 'অনুরোধ প্রত্যাখ্যান করা হয়েছে।'
            : 'Request rejected.',
      );
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Failed.', 'error');
    }
  };

  const openNotification = async (n: AppNotification) => {
    try {
      if (!n.read) {
        await api.markNotificationRead(n.id);
        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      }
    } catch {
      // Notification navigation still works if marking read fails.
    }
    if (n.linkScreen === 'permissions') navigate('family', { tab: 'permissions' });
    else if (n.linkScreen === 'records') navigate('records');
    else if (n.linkScreen === 'family') navigate('family');
    else if (n.linkScreen === 'activity') navigate('activity');
    else if (n.linkScreen === 'dashboard') navigate('dashboard');
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t(lang, 'activity')}</h1>
        <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'বিজ্ঞপ্তি, অ্যাক্সেস অনুরোধ পর্যালোচনা, এবং প্রতিটি দেখা, ডাউনলোড ও বাধার অডিট ট্রেইল।'
            : 'Notifications, access-request review, and an audit trail of every view, download and denial.'}
        </p>
      </div>

      {/* Access requests */}
      <section className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{lang === 'bn' ? 'অ্যাক্সেস অনুরোধ' : 'Access requests'}</h2>
          <label className="flex items-center gap-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn' ? 'অনুমতির মেয়াদ (ঘণ্টা)' : 'Grant length (hours)'}
            <input
              type="number"
              min={1}
              max={720}
              className="w-20 rounded-xl border border-[#d7deea] bg-white px-2 py-1 text-sm dark:border-slate-600 dark:bg-[#121c31]"
              value={grantHours}
              onChange={(e) => setGrantHours(Math.max(1, Number(e.target.value) || 72))}
            />
          </label>
        </div>
        {requests.length === 0 ? (
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'কোনো অনুরোধ নেই। কেউ লক করা রেকর্ড চাইলে এখানেই পর্যালোচনা হয় — মানুষ সিদ্ধান্ত নেয়, সিস্টেম কখনো নিজে থেকে ছাড়ে না।'
              : 'No requests. When someone asks for a locked record it is reviewed here — a human decides, the system never auto-releases.'}
          </p>
        ) : (
          <ul className="space-y-3">
            {requests.map((r) => (
              <li
                key={r.id}
                className={`rounded-2xl border p-3 ${
                  r.status === 'PENDING'
                    ? 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20'
                    : 'border-[#d7deea] dark:border-slate-700'
                }`}
              >
                <p className="text-sm font-semibold">
                  {r.requesterName} → ‘{r.recordTitle}’
                </p>
                {r.reason && <p className="mt-0.5 text-xs text-[#52627a] dark:text-[#a8b3c7]">{r.reason}</p>}
                <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{fmtDateTime(r.createdAt, lang)}</p>
                {r.status === 'PENDING' ? (
                  isOwner ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" onClick={() => void decide(r.id, true)} className="btn-primary !py-1.5 text-xs">
                        {lang === 'bn' ? `অনুমোদন ${grantHours}ঘণ্টা VIEW` : `Approve ${grantHours}h VIEW`}
                      </button>
                      <button type="button" onClick={() => void decide(r.id, false)} className="btn-ghost !py-1.5 text-xs">
                        {lang === 'bn' ? 'প্রত্যাখ্যান' : 'Reject'}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                      {lang === 'bn' ? 'মালিকের পর্যালোচনার অপেক্ষায়।' : 'Waiting for the owner’s review.'}
                    </p>
                  )
                ) : (
                  <p className="mt-2 text-xs font-semibold">
                    {r.status === 'APPROVED'
                      ? lang === 'bn'
                        ? `অনুমোদিত (${r.grantHours ?? grantHours}ঘণ্টা)`
                        : `Approved (${r.grantHours ?? grantHours}h)`
                      : lang === 'bn'
                        ? 'প্রত্যাখ্যাত'
                        : 'Rejected'}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Notifications */}
      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            🔔 {lang === 'bn' ? 'বিজ্ঞপ্তি' : 'Notifications'}
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#2457d6] px-2 py-0.5 text-xs text-white dark:bg-[#60a5fa] dark:text-[#0b1120]">
                {unreadCount} {lang === 'bn' ? 'অপঠিত' : 'unread'}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={async () => {
              try {
                await api.markAllNotificationsRead();
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              } catch (e) {
                toast(e instanceof Error ? e.message : 'Failed.', 'error');
              }
            }}
            className="text-sm text-[#2457d6] hover:underline dark:text-[#93c5fd]"
          >
            {lang === 'bn' ? 'সব পড়া হয়েছে চিহ্নিত করুন' : 'Mark all read'}
          </button>
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? 'কোনো বিজ্ঞপ্তি নেই।' : 'No notifications yet.'}</p>
        ) : (
          <ul className="space-y-2">
            {notifications.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => void openNotification(n)}
                  className={`flex w-full gap-3 rounded-2xl border p-3 text-left ${
                    !n.read
                      ? 'border-[#2457d6] bg-[#dfe9ff] dark:border-[#60a5fa] dark:bg-[#1b3268]'
                      : 'border-[#d7deea] bg-slate-50 dark:border-slate-700 dark:bg-slate-700/30'
                  }`}
                >
                  <span className="mt-0.5 text-lg">🔔</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{lang === 'bn' ? n.titleBn : n.titleEn}</span>
                    <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? n.bodyBn : n.bodyEn}</span>
                    <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">{fmtDateTime(n.createdAt, lang)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Audit trail */}
      <section className="card p-5">
        <h2 className="mb-1 text-lg font-semibold">{lang === 'bn' ? 'অডিট ট্রেইল' : 'Audit trail'}</h2>
        <p className="mb-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'কে কী দেখল, ডাউনলোড করল বা বদলাল — আর কাকে বাধা দেওয়া হলো।'
            : 'Who viewed, downloaded or changed what — and who was blocked.'}
        </p>
        {audit.length === 0 ? (
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">{lang === 'bn' ? 'এখনো কিছু নেই।' : 'Nothing yet.'}</p>
        ) : (
          <ul className="max-h-[560px] space-y-2 overflow-y-auto">
            {audit.map((e) => (
              <li key={e.id} className="flex items-start gap-3 rounded-2xl border border-[#d7deea] p-3 dark:border-slate-700">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    e.outcome === 'DENIED' ? 'bg-red-500' : e.outcome === 'ALLOWED' ? 'bg-blue-500' : 'bg-amber-500'
                  }`}
                />
                <Avatar name={e.actorName} size={28} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${e.outcome === 'DENIED' ? 'font-bold' : ''}`}>
                    {e.outcome === 'DENIED' ? '🛡️ ' : ''}
                    {e.detail}
                  </span>
                  <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                    {e.action} · {fmtDateTime(e.timestamp, lang)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

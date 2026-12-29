// AMANA — Dashboard.
// Hero banner with role line + buttons, live-empty card, overdue
// check-in banner, readiness card with part bars + "Why this score?",
// "What is missing — and the fix" (top 4), 4 stat cards, expiry &
// renewal watch, records at a glance (6), notifications link.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { fmtDate } from '../components/bits';
import ReadinessRing from '../components/ReadinessRing';
import RecordCard from '../components/RecordCard';
import type {
  AppNotification,
  AuditEntry,
  CheckInStatus,
  EvidenceDocument,
  Permission,
  ReadinessResult,
  Record,
} from '../lib/types';
import { ApiError } from '../lib/types';

const PARTS: { key: 'coverage' | 'evidence' | 'contacts' | 'accessFreshness'; en: string; bn: string; total: number }[] = [
  { key: 'coverage', en: 'Categories covered', bn: 'নথিভুক্ত বিভাগ', total: 40 },
  { key: 'evidence', en: 'Evidence attached', bn: 'প্রমাণ সংযুক্ত', total: 30 },
  { key: 'contacts', en: 'Active family member', bn: 'সক্রিয় পরিবারের সদস্য', total: 15 },
  { key: 'accessFreshness', en: 'Access and freshness', bn: 'অনুমতি ও হালনাগাদ', total: 15 },
];

export default function Dashboard() {
  const { api, lang, navigate, user, mode, toast, openDenial } = useApp();
  const [readiness, setReadiness] = useState<ReadinessResult | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [checkIn, setCheckIn] = useState<CheckInStatus | null>(null);
  const [openTasks, setOpenTasks] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      api.getReadiness(),
      api.listRecords(),
      api.listDocuments(),
      api.listPermissions(),
      api.listAudit({ limit: 5 }),
      api.listNotifications(),
      api.getCheckInStatus(),
      api.listAccessRequests(),
      api.getChecklist('UNAVAILABLE'),
      api.getChecklist('HOSPITAL'),
      api.getChecklist('DEATH'),
    ])
      .then(([r, recs, docs, perms, aud, notes, ci, reqs, clU, clH, clD]) => {
        if (!alive) return;
        setReadiness(r);
        setRecords(recs);
        setDocuments(docs);
        setPermissions(perms);
        setAudit(aud);
        setNotifications(notes);
        setCheckIn(ci);
        setPendingRequests(reqs.filter((x) => x.status === 'PENDING').length);
        setOpenTasks(
          [clU, clH, clD].reduce((n, c) => n + c.tasks.filter((t) => t.status !== 'DONE').length, 0),
        );
      })
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 403)) {
          toast(e instanceof Error ? e.message : 'Load failed.', 'error');
        }
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  if (loading) return <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">{t(lang, 'loading')}</p>;

  const firstName = user?.name.split(' ')[0] ?? '';
  const isOwner = user?.role === 'OWNER';
  const visible = records.filter((r) => !r.locked);
  const lockedCount = records.filter((r) => r.locked).length;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const roleLine = isOwner
    ? lang === 'bn'
      ? 'আপনিই পরিবারের মালিক — প্রতিটি রেকর্ডের অনুমতি আপনার হাতে।'
      : 'You are the family owner — every record’s permission is yours to grant.'
    : user?.role === 'EMERGENCY'
      ? lang === 'bn'
        ? 'জরুরি যোগাযোগ — আপনি খবর পান, ডকুমেন্ট নয়।'
        : 'Emergency contact — you get notified, not documents.'
      : lang === 'bn'
        ? 'আপনি শুধু আপনার সঙ্গে শেয়ার করা রেকর্ড দেখতে পারেন — সার্ভার যাচাই করে।'
        : 'You see only records shared with you — checked on the server.';

  const openRecord = async (id: string) => {
    const rec = records.find((r) => r.id === id);
    if (rec?.locked) {
      try {
        await api.getRecord(id);
      } catch (e) {
        if (e instanceof ApiError && e.status === 403) {
          openDenial({ recordId: id, recordTitle: 'Locked record', message: e.message });
          return;
        }
      }
    }
    navigate('records', { recordId: id });
  };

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

  const soon = new Date();
  soon.setDate(soon.getDate() + 90);
  const expiring = documents.filter((d) => d.expiryDate && new Date(d.expiryDate) <= soon);

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="card !rounded-[20px] bg-[#e8efff] p-5 dark:bg-[#0d1730] sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#52627a] dark:text-[#a8b3c7]">
          {mode === 'demo'
            ? lang === 'bn'
              ? 'ডেমো মোড · সিনথেটিক পরিবার'
              : 'Demo Mode · synthetic family'
            : lang === 'bn'
              ? 'লাইভ মোড · আপনার পরিবার'
              : 'Live Mode · your family'}
        </p>
        <h1 className="mt-1 text-2xl font-bold">
          {lang === 'bn' ? `আসসালামু আলাইকুম, ${firstName}` : `Welcome back, ${firstName}`}
        </h1>
        <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">{roleLine}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate('map')} className="btn-gold">
            {lang === 'bn' ? 'এভিডেন্স ম্যাপ খুলুন' : 'Open Evidence Map'}
          </button>
          <button type="button" onClick={() => navigate('ai')} className="btn-primary">
            {lang === 'bn' ? 'সহকারীকে জিজ্ঞেস করুন' : 'Ask the assistant'}
          </button>
        </div>
      </div>

      {/* Overdue check-in banner */}
      {isOwner && checkIn && checkIn.state !== 'OK' && (
        <div className="card border-red-300 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-sm font-semibold text-red-700 dark:text-red-300">
            {lang === 'bn' ? 'চেক-ইন মিস হয়েছে' : 'Check-in overdue'}
          </p>
          <p className="mt-1 text-sm text-red-600 dark:text-red-200">
            {lang === 'bn' ? checkIn.noteBn : checkIn.noteEn}
          </p>
          <button type="button" onClick={() => navigate('settings')} className="btn-primary mt-3 !py-1.5 text-xs">
            {t(lang, 'checkIn')}
          </button>
        </div>
      )}

      {/* Live empty state */}
      {mode === 'live' && records.length === 0 && (
        <div className="card p-6 text-center">
          <h2 className="text-lg font-semibold">
            {lang === 'bn' ? 'আপনার প্রথম রেকর্ড যোগ করুন' : 'Add your first record'}
          </h2>
          <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'লাইভ মোড খালি থেকে শুরু হয়। প্রথম রেকর্ড যোগ করলেই মানচিত্র তৈরি হতে শুরু করবে।'
              : 'Live Mode starts empty. Add your first record and the map starts building itself.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => navigate('records')} className="btn-primary">
              {t(lang, 'addRecord')}
            </button>
            <button type="button" onClick={() => navigate('family')} className="btn-ghost">
              {lang === 'bn' ? 'পরিবারকে আমন্ত্রণ জানান' : 'Invite family'}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Readiness card */}
        <button
          type="button"
          onClick={() => navigate('readiness')}
          className="card flex items-center gap-4 p-5 text-left transition hover:shadow-md lg:col-span-2"
        >
          <ReadinessRing score={readiness?.score ?? 0} size={120} />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{t(lang, 'readiness')}</span>
            <span className="mt-2 block space-y-1.5">
              {PARTS.map((p) => {
                const value = readiness ? readiness[p.key] : 0;
                const points = Math.round((value / 100) * p.total);
                return (
                  <span key={p.key} className="block">
                    <span className="flex justify-between text-xs">
                      <span>{lang === 'bn' ? p.bn : p.en}</span>
                      <span className="font-semibold">
                        {points}/{p.total}
                      </span>
                    </span>
                    <span className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <span
                        className="block h-full rounded-full bg-[#2457d6] dark:bg-[#60a5fa]"
                        style={{ width: `${value}%` }}
                      />
                    </span>
                  </span>
                );
              })}
            </span>
            <span className="mt-2 block text-sm font-medium text-[#2457d6] dark:text-[#93c5fd]">
              {lang === 'bn' ? 'এই স্কোর কেন? →' : 'Why this score? →'}
            </span>
          </span>
        </button>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { labelEn: 'Records you can see', labelBn: 'যে রেকর্ড দেখতে পারেন', value: visible.length, screen: 'records' as const },
            { labelEn: 'Locked for you', labelBn: 'আপনার জন্য লক করা', value: lockedCount, screen: 'records' as const },
            { labelEn: 'Open tasks', labelBn: 'খোলা কাজ', value: openTasks, screen: 'actions' as const },
            { labelEn: 'Requests to review', labelBn: 'পর্যালোচনার অনুরোধ', value: pendingRequests, screen: 'activity' as const },
          ].map((s) => (
            <button
              key={s.labelEn}
              type="button"
              onClick={() => navigate(s.screen)}
              className="card p-4 text-left transition hover:shadow-md"
            >
              <span className="block text-2xl font-bold">{s.value}</span>
              <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                {lang === 'bn' ? s.labelBn : s.labelEn}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* What is missing — and the fix */}
      {readiness && readiness.reasons.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold">
            {lang === 'bn' ? 'কী বাকি আছে — আর সমাধান কী' : 'What is missing — and the fix'}
          </h2>
          <div className="mt-3 space-y-2">
            {readiness.reasons.slice(0, 4).map((r, i) => (
              <div key={`${r.code}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f5f7fb] px-3 py-2.5 dark:bg-[#16233f]">
                <p className="text-sm">{lang === 'bn' ? r.messageBn : r.messageEn}</p>
                <button
                  type="button"
                  onClick={() => fixReason(r)}
                  className="shrink-0 text-sm font-semibold text-[#2457d6] hover:underline dark:text-[#93c5fd]"
                >
                  {lang === 'bn' ? r.fixLabelBn : r.fixLabelEn} →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expiry & renewal watch */}
      {expiring.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold">
            {lang === 'bn' ? 'মেয়াদ ও নবায়ন নজরদারি' : 'Expiry & renewal watch'}
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {expiring.map((d) => (
              <li key={d.id} className="flex justify-between gap-2">
                <span>{d.title ?? d.filename}</span>
                <span className={new Date(d.expiryDate ?? '') < new Date() ? 'font-semibold text-red-600 dark:text-red-400' : 'text-[#52627a] dark:text-[#a8b3c7]'}>
                  {lang === 'bn' ? 'মেয়াদ: ' : 'Expires '}
                  {fmtDate(d.expiryDate, lang)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Records at a glance */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {lang === 'bn' ? 'এক নজরে আপনার রেকর্ড' : 'Your records at a glance'}
          </h2>
          <button
            type="button"
            onClick={() => navigate('records')}
            className="text-sm font-medium text-[#2457d6] dark:text-[#93c5fd]"
          >
            {lang === 'bn' ? 'সব দেখুন →' : 'View all →'}
          </button>
        </div>
        {visible.length === 0 ? (
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn' ? 'এখনো কোনো রেকর্ড নেই।' : 'No records yet.'}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.slice(0, 6).map((r) => (
              <RecordCard
                key={r.id}
                record={r}
                documents={documents}
                permissions={permissions}
                onOpen={(id) => void openRecord(id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Notifications link */}
      <button type="button" onClick={() => navigate('activity')} className="card flex w-full items-center justify-between p-4 text-left transition hover:shadow-md">
        <span className="text-sm font-medium">
          {lang === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}
          {unreadCount > 0 && (
            <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
              {unreadCount} {lang === 'bn' ? 'অপঠিত' : 'unread'}
            </span>
          )}
        </span>
        <span className="text-sm text-[#2457d6] dark:text-[#93c5fd]">→</span>
      </button>

      {/* Recent activity preview */}
      {audit.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t(lang, 'activity')}</h2>
            <button
              type="button"
              onClick={() => navigate('activity')}
              className="text-sm font-medium text-[#2457d6] dark:text-[#93c5fd]"
            >
              {lang === 'bn' ? 'সব দেখুন →' : 'View all →'}
            </button>
          </div>
          <div className="card divide-y divide-[#d7deea] dark:divide-slate-700/60">
            {audit.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span>
                  <b>{a.actorName}</b> — {a.action}
                  {a.resourceTitle ? ` · ${a.resourceTitle}` : ''}
                </span>
                <span
                  className={`chip shrink-0 ${
                    a.outcome === 'DENIED'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200'
                  }`}
                >
                  {a.outcome}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

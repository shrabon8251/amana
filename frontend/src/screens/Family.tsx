// AMANA — Family & Access (F6, F8, UC-06, UC-11, UC-14, UC-16).
// Members, invitations, emergency contacts (notification only —
// never record access), and access requests awaiting the owner's review.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import {
  AccessRequest,
  EmergencyContact,
  FamilyMember,
  Invitation,
} from '../lib/types';

export default function Family() {
  const { api, lang, toast, user } = useApp();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [invite, setInvite] = useState({ name: '', email: '', relationship: '', role: 'FAMILY' as 'FAMILY' | 'EMERGENCY' });
  const [contact, setContact] = useState({ name: '', phone: '', relationship: '' });
  const isOwner = user?.role === 'OWNER';

  const load = () => {
    setLoading(true);
    Promise.all([
      api.listFamily(),
      api.listInvitations(),
      api.listEmergencyContacts(),
      api.listAccessRequests(),
    ])
      .then(([m, inv, ec, ar]) => {
        setMembers(m);
        setInvitations(inv);
        setContacts(ec);
        setRequests(ar);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendInvite = async () => {
    if (!invite.name.trim() || !invite.email.trim()) {
      toast(lang === 'bn' ? 'নাম ও ইমেইল দিন।' : 'Name and email are required.', 'error');
      return;
    }
    try {
      await api.inviteMember(invite);
      toast(lang === 'bn' ? 'আমন্ত্রণ পাঠানো হয়েছে।' : 'Invitation sent.');
      setInvite({ name: '', email: '', relationship: '', role: 'FAMILY' });
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Invite failed.', 'error');
    }
  };

  const addContact = async () => {
    if (!contact.name.trim() || !contact.phone.trim()) {
      toast(lang === 'bn' ? 'নাম ও ফোন দিন।' : 'Name and phone are required.', 'error');
      return;
    }
    try {
      await api.addEmergencyContact(contact);
      toast(lang === 'bn' ? 'জরুরি যোগাযোগ যোগ হয়েছে।' : 'Emergency contact added.');
      setContact({ name: '', phone: '', relationship: '' });
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Add failed.', 'error');
    }
  };

  const review = async (id: string, decision: 'APPROVED' | 'DENIED') => {
    try {
      await api.reviewAccessRequest(id, decision);
      toast(
        decision === 'APPROVED'
          ? lang === 'bn'
            ? 'অনুমোদন দেওয়া হয়েছে — ৭ দিনের সীমিত VIEW অনুমতি।'
            : 'Approved — time-limited 7-day VIEW grant.'
          : lang === 'bn'
            ? 'অনুরোধ বাতিল করা হয়েছে।'
            : 'Request denied.',
      );
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Review failed.', 'error');
    }
  };

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'family')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'নোটিফিকেশন আর ডেটা অ্যাক্সেস আলাদা অনুমতি। জরুরি যোগাযোগ শুধু খবর পান — রেকর্ড দেখতে পান না।'
            : 'Notification and data access are separate permissions. An emergency contact only gets alerts — never record access.'}
        </p>
      </div>

      {/* Members */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'পরিবারের সদস্য' : 'Family members'}
        </h2>
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <span>
                <b className="text-slate-900 dark:text-white">{m.name}</b>
                <span className="text-slate-500"> · {m.relationship} · {m.role}</span>
              </span>
              <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{m.status}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Invite */}
      {isOwner && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'সদস্য আমন্ত্রণ জানান' : 'Invite a member'}
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            <input className="input" placeholder={lang === 'bn' ? 'নাম' : 'Name'} value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} />
            <input className="input" placeholder="Email" type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} />
            <input className="input" placeholder={lang === 'bn' ? 'সম্পর্ক (যেমন: ভাই)' : 'Relationship (e.g. Brother)'} value={invite.relationship} onChange={(e) => setInvite({ ...invite, relationship: e.target.value })} />
            <select className="input" value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as 'FAMILY' | 'EMERGENCY' })}>
              <option value="FAMILY">{lang === 'bn' ? 'পরিবারের সদস্য' : 'Family member'}</option>
              <option value="EMERGENCY">{lang === 'bn' ? 'জরুরি যোগাযোগ' : 'Emergency contact'}</option>
            </select>
          </div>
          <button onClick={sendInvite} className="btn-primary mt-3">
            {lang === 'bn' ? 'আমন্ত্রণ পাঠান' : 'Send invitation'}
          </button>
          {invitations.filter((i) => i.status === 'PENDING').length > 0 && (
            <ul className="mt-4 space-y-1 text-sm text-slate-500">
              {invitations.filter((i) => i.status === 'PENDING').map((i) => (
                <li key={i.id}>
                  ⏳ {i.name} ({i.email}) — {lang === 'bn' ? 'অপেক্ষমাণ' : 'pending'}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Emergency contacts */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'জরুরি যোগাযোগ' : 'Emergency contacts'}
        </h2>
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {contacts.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <span>
                <b className="text-slate-900 dark:text-white">{c.name}</b>
                <span className="text-slate-500"> · {c.relationship} · {c.phone}</span>
              </span>
              <span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                {lang === 'bn' ? 'শুধু নোটিফিকেশন' : 'Notifications only'}
              </span>
            </li>
          ))}
        </ul>
        {isOwner && (
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            <input className="input" placeholder={lang === 'bn' ? 'নাম' : 'Name'} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
            <input className="input" placeholder={lang === 'bn' ? 'ফোন' : 'Phone'} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
            <input className="input" placeholder={lang === 'bn' ? 'সম্পর্ক' : 'Relationship'} value={contact.relationship} onChange={(e) => setContact({ ...contact, relationship: e.target.value })} />
            <button onClick={addContact} className="btn-primary">
              {lang === 'bn' ? 'যোগ করুন' : 'Add'}
            </button>
          </div>
        )}
      </div>

      {/* Access requests */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'অ্যাক্সেসের অনুরোধ' : 'Access requests'}
        </h2>
        {requests.filter((r) => r.status === 'PENDING').length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            {lang === 'bn' ? 'কোনো অপেক্ষমাণ অনুরোধ নেই।' : 'No pending requests.'}
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {requests.filter((r) => r.status === 'PENDING').map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <span className="text-sm">
                  <b>{r.requesterName}</b> {lang === 'bn' ? 'চেয়েছেন: ' : 'requested: '}
                  {r.recordTitle}
                  <span className="block text-xs text-slate-500">{r.reason}</span>
                </span>
                {isOwner ? (
                  <span className="flex gap-2">
                    <button onClick={() => void review(r.id, 'APPROVED')} className="btn-primary !py-1.5">
                      {lang === 'bn' ? 'অনুমোদন' : 'Approve'}
                    </button>
                    <button onClick={() => void review(r.id, 'DENIED')} className="btn-ghost !py-1.5 !text-red-600">
                      {lang === 'bn' ? 'বাতিল' : 'Deny'}
                    </button>
                  </span>
                ) : (
                  <span className="chip bg-amber-100 text-amber-800">⏳ {lang === 'bn' ? 'অপেক্ষমাণ' : 'Pending'}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-slate-500">
          {lang === 'bn'
            ? 'অনুমোদন মানে ৭ দিনের সীমিত VIEW অনুমতি — মানুষের পর্যালোচনা ছাড়া কিছুই খোলে না।'
            : 'Approval means a time-limited 7-day VIEW grant — nothing opens without human review.'}
        </p>
      </div>
    </div>
  );
}

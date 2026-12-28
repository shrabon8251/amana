// AMANA — Family & Access, one screen, two tabs.
// Title: "Family & Access". Sub: "Built-in legacy tools give
// everything at once; AMANA grants per record. An emergency contact
// gets notified — not documents." Members tab: cards (avatar, name (+ "(you)"), relation ·
// role, Active/Invited chip, email · phone, grants count or emergency
// line), pending invitation Accept (demo: "Accept (demo)") / Reject,
// "+ Invite member" modal. Permissions tab: PermissionMatrix (grant
// form + current grants grouped by record, manager-only revoke).

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Avatar, EmptyState, Modal, Spinner } from '../components/bits';
import PermissionMatrix from '../components/PermissionMatrix';
import type { FamilyMember, Invitation, Permission, PermissionAction, Record } from '../lib/types';

export default function Family() {
  const { api, lang, params, toast, user } = useApp();
  const [tab, setTab] = useState<'members' | 'permissions'>(params.tab ?? 'members');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [records, setRecords] = useState<Record[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [invite, setInvite] = useState({ name: '', email: '', relationship: '', role: 'FAMILY' as 'FAMILY' | 'EMERGENCY', phone: '' });
  const [inviteSent, setInviteSent] = useState(false);

  useEffect(() => {
    setTab(params.tab ?? 'members');
  }, [params.tab]);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.listFamily(),
      api.listInvitations(),
      api.listRecords(),
      api.listPermissions(),
    ])
      .then(([m, inv, recs, perms]) => {
        setMembers(m);
        setInvitations(inv);
        setRecords(recs);
        setPermissions(perms);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  const isOwner = user?.role === 'OWNER';
  const myMemberId = members.find((m) => m.userId === user?.id)?.id;
  const manageableRecords = records.filter((r) => {
    if (r.locked) return false;
    if (isOwner) return true;
    return permissions.some(
      (p) => p.recordId === r.id && p.memberId === myMemberId && p.actions.includes('MANAGE_ACCESS') && !p.revokedAt,
    );
  });
  const canManage = isOwner || manageableRecords.length > 0;

  const grantCount = (memberId: string) =>
    permissions.filter((p) => p.memberId === memberId && !p.revokedAt).length;

  const sendInvite = async () => {
    if (!invite.name.trim() || !invite.email.trim()) {
      toast(lang === 'bn' ? 'নাম ও ইমেইল দিন।' : 'Name and email are required.', 'error');
      return;
    }
    try {
      await api.inviteMember({
        name: invite.name.trim(),
        email: invite.email.trim(),
        relationship: invite.relationship.trim() || 'Family',
        role: invite.role,
      });
      setInviteSent(true);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Invite failed.', 'error');
    }
  };

  const respond = async (id: string, accept: boolean) => {
    try {
      await api.respondInvitation(id, accept);
      toast(
        accept
          ? lang === 'bn'
            ? 'আমন্ত্রণ গ্রহণ করা হয়েছে।'
            : 'Invitation accepted.'
          : lang === 'bn'
            ? 'আমন্ত্রণ প্রত্যাখ্যান করা হয়েছে।'
            : 'Invitation rejected.',
      );
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Failed.', 'error');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t(lang, 'family')}</h1>
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'বিল্ট-ইন টুল একসঙ্গে সব দিয়ে দেয়; AMANA প্রতিটি রেকর্ডে আলাদা অনুমতি দেয়। জরুরি যোগাযোগ শুধু খবর পান — ডকুমেন্ট নয়।'
              : 'Built-in legacy tools give everything at once; AMANA grants per record. An emergency contact gets notified — not documents.'}
          </p>
        </div>
        {isOwner && (
          <button type="button" onClick={() => { setShowInvite(true); setInviteSent(false); }} className="btn-primary">
            + {lang === 'bn' ? 'সদস্য আমন্ত্রণ জানান' : 'Invite member'}
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {(['members', 'permissions'] as const).map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => setTab(x)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === x ? 'bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]' : 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200'
            }`}
          >
            {x === 'members'
              ? lang === 'bn'
                ? 'সদস্য'
                : 'Members'
              : lang === 'bn'
                ? 'অনুমতি'
                : 'Permissions'}
          </button>
        ))}
      </div>

      {tab === 'members' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {members.map((m) => {
            const pending = invitations.find((i) => i.email === m.email && i.status === 'PENDING');
            return (
              <div key={m.id} className="card p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {m.name}
                      {m.userId === user?.id ? ` (${lang === 'bn' ? 'আপনি' : 'you'})` : ''}
                    </p>
                    <p className="truncate text-xs text-[#52627a] dark:text-[#a8b3c7]">
                      {m.relationship} ·{' '}
                      {m.role === 'OWNER'
                        ? lang === 'bn'
                          ? 'মালিক'
                          : 'Owner'
                        : m.role === 'EMERGENCY'
                          ? lang === 'bn'
                            ? 'জরুরি যোগাযোগ'
                            : 'Emergency contact'
                          : lang === 'bn'
                            ? 'পরিবারের সদস্য'
                            : 'Family member'}
                    </p>
                  </div>
                  <span
                    className={`chip shrink-0 ${
                      m.status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                    }`}
                  >
                    {m.status === 'ACTIVE' ? (lang === 'bn' ? 'সক্রিয়' : 'Active') : lang === 'bn' ? 'আমন্ত্রিত' : 'Invited'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                  {m.email}
                  {m.userId && user?.role === 'OWNER' ? '' : ''}
                </p>
                <p className="mt-1 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                  {m.role === 'EMERGENCY'
                    ? lang === 'bn'
                      ? 'জরুরি যোগাযোগ — খবর পান, ডকুমেন্ট নয়।'
                      : 'Emergency contact — gets notified, not documents.'
                    : grantCount(m.id) > 0
                      ? lang === 'bn'
                        ? `${grantCount(m.id)}টি রেকর্ডে অনুমতি আছে`
                        : `Holds grants on ${grantCount(m.id)} records`
                      : lang === 'bn'
                        ? 'কোনো রেকর্ডে অনুমতি নেই'
                        : 'Holds grants on 0 records'}
                </p>
                {pending && m.userId === user?.id && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => void respond(pending.id, true)} className="btn-primary !py-1.5 text-xs">
                      {lang === 'bn' ? 'গ্রহণ করুন (ডেমো)' : 'Accept (demo)'}
                    </button>
                    <button type="button" onClick={() => void respond(pending.id, false)} className="btn-ghost !py-1.5 text-xs">
                      {lang === 'bn' ? 'প্রত্যাখ্যান' : 'Reject'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {members.length === 0 && (
            <EmptyState>{lang === 'bn' ? 'এখনো কোনো সদস্য নেই।' : 'No members yet.'}</EmptyState>
          )}
        </div>
      ) : (
        <PermissionMatrix
          records={manageableRecords}
          members={members}
          permissions={permissions}
          canManage={canManage}
          onGrant={async (input: { recordId: string; memberId: string; actions: PermissionAction[]; expiresAt?: string }) => {
            await api.grantPermission(input);
            load();
          }}
          onRevoke={async (id: string) => {
            await api.revokePermission(id);
            toast(lang === 'bn' ? 'অনুমতি বাতিল হয়েছে।' : 'Permission revoked.');
            load();
          }}
        />
      )}

      {showInvite && (
        <Modal title={lang === 'bn' ? 'সদস্য আমন্ত্রণ জানান' : 'Invite member'} onClose={() => setShowInvite(false)}>
          {inviteSent ? (
            <div>
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
                {lang === 'bn'
                  ? 'আমন্ত্রণ পাঠানো হয়েছে। শুধু আমন্ত্রণে কোনো রেকর্ডের অ্যাক্সেস মেলে না — অনুমতি প্রতিটি রেকর্ডে আলাদা দিতে হয়।'
                  : 'Invitation sent. An invitation alone grants no record access — permission is given per record.'}
              </p>
              <button type="button" onClick={() => setShowInvite(false)} className="btn-primary mt-4 w-full">
                {lang === 'bn' ? 'ঠিক আছে' : 'Done'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="label">{lang === 'bn' ? 'নাম' : 'Name'}</label>
                <input className="input" value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} />
              </div>
              <div>
                <label className="label">{lang === 'bn' ? 'সম্পর্ক (যেমন: মেয়ে)' : 'Relation (e.g. Daughter)'}</label>
                <input className="input" value={invite.relationship} onChange={(e) => setInvite({ ...invite, relationship: e.target.value })} />
              </div>
              <div>
                <label className="label">{lang === 'bn' ? 'ভূমিকা' : 'Role'}</label>
                <select className="input" value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as 'FAMILY' | 'EMERGENCY' })}>
                  <option value="FAMILY">{lang === 'bn' ? 'পরিবারের সদস্য' : 'Family member'}</option>
                  <option value="EMERGENCY">{lang === 'bn' ? 'জরুরি যোগাযোগ' : 'Emergency contact'}</option>
                </select>
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} />
              </div>
              <div>
                <label className="label">{lang === 'bn' ? 'ফোন' : 'Phone'}</label>
                <input className="input" value={invite.phone} onChange={(e) => setInvite({ ...invite, phone: e.target.value })} placeholder="+880…" />
              </div>
              <button type="button" onClick={() => void sendInvite()} className="btn-primary w-full">
                {lang === 'bn' ? 'আমন্ত্রণ পাঠান' : 'Send invitation'}
              </button>
              <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
                {lang === 'bn'
                  ? 'শুধু আমন্ত্রণে কোনো রেকর্ডের অ্যাক্সেস মেলে না — অনুমতি প্রতিটি রেকর্ডে আলাদা দিতে হয়।'
                  : 'An invitation alone grants no record access — permission is given per record.'}
              </p>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

// AMANA — Permissions screen (F5, UC-05).
// Grant / revoke per record, plus the access-request review queue.

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import PermissionMatrix from '../components/PermissionMatrix';
import { FamilyMember, Permission, PermissionAction, Record } from '../lib/types';

export default function Permissions() {
  const { api, lang, navigate, params, toast, user } = useApp();
  const [records, setRecords] = useState<Record[]>([]);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([api.listRecords(), api.listFamily(), api.listPermissions()])
      .then(([recs, mem, perms]) => {
        setRecords(recs);
        setMembers(mem);
        setPermissions(perms);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  if (user?.role !== 'OWNER') {
    return (
      <div className="card p-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">{t(lang, 'permissions')}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {lang === 'bn'
            ? 'শুধু মালিক অনুমতি দিতে বা বাতিল করতে পারেন। আপনার নিজের অনুমতি নিচে দেখুন।'
            : 'Only the owner can grant or revoke permissions. Your own grants are listed below.'}
        </p>
        <ul className="mt-4 space-y-2">
          {permissions.map((p) => {
            const rec = records.find((r) => r.id === p.recordId);
            return (
              <li key={p.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <b>{rec?.title ?? p.recordId}</b> — {p.actions.join(' · ')}
                {p.expiresAt ? ` · expires ${p.expiresAt}` : ''}
              </li>
            );
          })}
          {permissions.length === 0 && (
            <li className="text-sm text-slate-500">
              {lang === 'bn' ? 'আপনার কোনো অনুমতি নেই।' : 'You have no grants.'}
            </li>
          )}
        </ul>
        <button onClick={() => navigate('family')} className="btn-primary mt-4">
          {lang === 'bn' ? 'অ্যাক্সেস চান' : 'Request access'} →
        </button>
      </div>
    );
  }

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t(lang, 'permissions')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'প্রতিটি রেকর্ডের আলাদা অনুমতি। Apple-এর মতো সব-বা-কিছুই নয় — প্রতিটি রেকর্ডে কে কী করতে পারবে, আপনি ঠিক করেন।'
            : 'Per-record permission. Not Apple-style all-or-nothing — you decide who may do what on each record.'}
        </p>
      </div>
      <PermissionMatrix
        records={records}
        members={members}
        permissions={permissions}
        preselectedRecordId={params.recordId}
        onGrant={async (input: {
          recordId: string;
          memberId: string;
          actions: PermissionAction[];
          expiresAt?: string;
        }) => {
          await api.grantPermission(input);
          load();
        }}
        onRevoke={async (id: string) => {
          await api.revokePermission(id);
          toast(lang === 'bn' ? 'অনুমতি বাতিল হয়েছে।' : 'Permission revoked.');
          load();
        }}
      />
    </div>
  );
}

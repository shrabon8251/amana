// AMANA — permission grant form + grant list (F5).
// The owner picks a person + a record, ticks actions, optionally sets an
// expiry, and saves. Grants can be revoked at any time.

import { useState } from 'react';
import { FamilyMember, Permission, PermissionAction, Record } from '../lib/types';
import { PERMISSION_ACTIONS } from '../lib/types';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';

export default function PermissionMatrix({
  records,
  members,
  permissions,
  onGrant,
  onRevoke,
  preselectedRecordId,
}: {
  records: Record[];
  members: FamilyMember[];
  permissions: Permission[];
  onGrant: (input: {
    recordId: string;
    memberId: string;
    actions: PermissionAction[];
    expiresAt?: string;
  }) => Promise<void>;
  onRevoke: (id: string) => Promise<void>;
  preselectedRecordId?: string;
}) {
  const { lang, toast, user } = useApp();
  const [recordId, setRecordId] = useState(preselectedRecordId ?? records[0]?.id ?? '');
  const [memberId, setMemberId] = useState('');
  const [actions, setActions] = useState<PermissionAction[]>(['VIEW']);
  const [expiresAt, setExpiresAt] = useState('');
  const [saving, setSaving] = useState(false);

  const familyMembers = members.filter(
    (m) => m.role === 'FAMILY' && m.status === 'ACTIVE' && m.userId !== user?.id,
  );

  const toggleAction = (action: PermissionAction) => {
    setActions((prev) =>
      prev.includes(action) ? prev.filter((a) => a !== action) : [...prev, action],
    );
  };

  const submit = async () => {
    if (!recordId || !memberId || actions.length === 0) {
      toast(lang === 'bn' ? 'রেকর্ড, সদস্য ও অন্তত একটি অ্যাকশন বাছুন।' : 'Pick a record, a member and at least one action.', 'error');
      return;
    }
    setSaving(true);
    try {
      await onGrant({ recordId, memberId, actions, expiresAt: expiresAt || undefined });
      toast(lang === 'bn' ? 'অনুমতি দেওয়া হয়েছে।' : 'Permission granted.');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Grant failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="card p-5 lg:col-span-2">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          {t(lang, 'grant')}
        </h3>
        <div className="mt-4 space-y-4">
          <div>
            <label className="label">{lang === 'bn' ? 'রেকর্ড' : 'Record'}</label>
            <select className="input" value={recordId} onChange={(e) => setRecordId(e.target.value)}>
              {records.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{lang === 'bn' ? 'সদস্য' : 'Family member'}</label>
            <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">{lang === 'bn' ? 'বাছুন…' : 'Choose…'}</option>
              {familyMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.relationship})
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className="label">{lang === 'bn' ? 'যা করতে পারবে' : 'Allowed actions'}</span>
            <div className="flex flex-wrap gap-2">
              {PERMISSION_ACTIONS.map((a) => (
                <button
                  key={a}
                  onClick={() => toggleAction(a)}
                  className={`chip !px-3 !py-1.5 transition ${
                    actions.includes(a)
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">
              {lang === 'bn' ? 'মেয়াদ (ঐচ্ছিক)' : 'Expires on (optional)'}
            </label>
            <input
              type="date"
              className="input"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>
          <button onClick={submit} disabled={saving} className="btn-primary w-full">
            {saving ? t(lang, 'loading') : t(lang, 'grant')}
          </button>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'অনুমতি শুধু এই রেকর্ডের জন্য। বাটন লুকানো নিরাপত্তা নয় — ব্যাকএন্ড প্রতিটি অনুরোধ যাচাই করে।'
              : 'This grant covers only this record. Hiding a button is not security — the backend checks every request.'}
          </p>
        </div>
      </div>

      <div className="lg:col-span-3">
        <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
          {lang === 'bn' ? 'চালু অনুমতি' : 'Active grants'}
        </h3>
        <div className="space-y-3">
          {permissions.filter((p) => !p.revokedAt).length === 0 && (
            <p className="text-sm text-slate-500">
              {lang === 'bn' ? 'কোনো অনুমতি দেওয়া হয়নি।' : 'No permissions granted yet.'}
            </p>
          )}
          {permissions
            .filter((p) => !p.revokedAt)
            .map((p) => {
              const rec = records.find((r) => r.id === p.recordId);
              return (
                <div key={p.id} className="card flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {p.memberName} → {rec?.title ?? p.recordId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.actions.join(' · ')}
                      {p.expiresAt ? ` · expires ${p.expiresAt}` : ' · no expiry'}
                    </p>
                  </div>
                  <button
                    onClick={() => void onRevoke(p.id)}
                    className="btn-ghost !py-1.5 text-red-600"
                  >
                    {t(lang, 'revoke')}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

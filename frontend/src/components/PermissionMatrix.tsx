// AMANA — permission grant form + grant list, grouped by record (F5).
// Used by the Family screen's Permissions tab. Revoke is shown only
// when the signed-in user may manage access (owner or MANAGE_ACCESS).

import { useState } from 'react';
import type { FamilyMember, Permission, PermissionAction, Record } from '../lib/types';
import { PERMISSION_ACTIONS } from '../lib/types';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';

export default function PermissionMatrix({
  records,
  members,
  permissions,
  onGrant,
  onRevoke,
  canManage,
}: {
  /** Only records the actor may manage access on. */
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
  canManage: boolean;
}) {
  const { lang, toast, user } = useApp();
  const [recordId, setRecordId] = useState(records[0]?.id ?? '');
  const [memberId, setMemberId] = useState('');
  const [actions, setActions] = useState<PermissionAction[]>(['VIEW']);
  const [expiresAt, setExpiresAt] = useState('');
  const [saving, setSaving] = useState(false);

  const familyMembers = members.filter(
    (m) => m.status === 'ACTIVE' && m.userId !== user?.id,
  );

  const toggleAction = (action: PermissionAction) => {
    setActions((prev) =>
      prev.includes(action) ? prev.filter((a) => a !== action) : [...prev, action],
    );
  };

  const submit = async () => {
    if (!recordId || !memberId || actions.length === 0) {
      toast(
        lang === 'bn' ? 'রেকর্ড, সদস্য ও অন্তত একটি অ্যাকশন বাছুন।' : 'Pick a record, a member and at least one action.',
        'error',
      );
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

  const active = permissions.filter((p) => !p.revokedAt);
  const grouped = new Map<string, Permission[]>();
  active.forEach((p) => {
    const list = grouped.get(p.recordId) ?? [];
    list.push(p);
    grouped.set(p.recordId, list);
  });

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="card p-5 lg:col-span-2">
        <h3 className="text-base font-semibold">{t(lang, 'grant')}</h3>
        {!canManage || records.length === 0 ? (
          <p className="mt-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn'
              ? 'আপনি কোনো রেকর্ডের অ্যাক্সেস পরিচালনা করতে পারবেন না — শুধু মালিক বা MANAGE_ACCESS ধারক পারবেন।'
              : 'You cannot manage access on any record — only the owner or a MANAGE_ACCESS holder can.'}
          </p>
        ) : (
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
              <label className="label">{lang === 'bn' ? 'সদস্য' : 'Person'}</label>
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
                    type="button"
                    onClick={() => toggleAction(a)}
                    className={`chip !px-3 !py-1.5 transition ${
                      actions.includes(a)
                        ? 'bg-[#2457d6] text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-200'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">{lang === 'bn' ? 'মেয়াদ (ঐচ্ছিক)' : 'Expires on (optional)'}</label>
              <input type="date" className="input" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>
            <button type="button" onClick={() => void submit()} disabled={saving} className="btn-primary w-full">
              {saving ? t(lang, 'loading') : t(lang, 'grant')}
            </button>
            <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'অনুমতি শুধু এই রেকর্ডের জন্য। বাটন লুকানো নিরাপত্তা নয় — ব্যাকএন্ড প্রতিটি অনুরোধ যাচাই করে।'
                : 'This grant covers only this record. Hiding a button is not security — the backend checks every request.'}
            </p>
          </div>
        )}
      </div>

      <div className="lg:col-span-3">
        <h3 className="mb-3 text-base font-semibold">
          {lang === 'bn' ? 'চালু অনুমতি' : 'Current grants'}
        </h3>
        {active.length === 0 && (
          <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
            {lang === 'bn' ? 'কোনো অনুমতি দেওয়া হয়নি।' : 'No permissions granted yet.'}
          </p>
        )}
        <div className="space-y-3">
          {Array.from(grouped.entries()).map(([recId, grants]) => {
            const rec = records.find((r) => r.id === recId);
            return (
              <div key={recId} className="card p-4">
                <p className="text-sm font-semibold">{rec?.title ?? (lang === 'bn' ? 'লক করা রেকর্ড' : 'Locked record')}</p>
                <div className="mt-2 space-y-2">
                  {grants.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-[#f5f7fb] px-3 py-2 dark:bg-[#16233f]">
                      <span className="min-w-0 flex-1 text-sm">
                        {p.memberName} — {p.actions.join(' · ')}
                        <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                          {p.expiresAt
                            ? lang === 'bn'
                              ? `${p.expiresAt} পর্যন্ত`
                              : `until ${p.expiresAt}`
                            : lang === 'bn'
                              ? 'মেয়াদ নেই'
                              : 'no expiry'}
                        </span>
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => void onRevoke(p.id)}
                          className="btn-ghost !py-1 text-xs text-red-600"
                        >
                          {t(lang, 'revoke')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'অ্যাক্সেস বাতিল করলে সঙ্গে সঙ্গে বন্ধ হয় — সরাসরি API কলও তখন সার্ভার আটকে দেয়।'
            : 'Access revoked immediately — even a direct API call is now blocked by the server.'}
        </p>
      </div>
    </div>
  );
}

// AMANA — record summary card used on Dashboard and Records screens.
// Locked records never reveal their title — only the locked shell, a
// note, and a "Try to open" affordance (the server checks + logs it).

import type { EvidenceDocument, Permission, Record as AmanaRecord } from '../lib/types';
import { useApp } from '../lib/store';
import { CategoryChip, StatusChip } from './bits';

export default function RecordCard({
  record,
  documents,
  permissions,
  onOpen,
}: {
  record: AmanaRecord;
  documents: EvidenceDocument[];
  permissions: Permission[];
  onOpen: (id: string) => void;
}) {
  const { lang } = useApp();

  if (record.locked) {
    return (
      <div className="card p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span aria-hidden>🔒</span>
            {lang === 'bn' ? 'লক করা রেকর্ড' : 'Locked record'}
          </span>
          <StatusChip status="LOCKED" />
        </div>
        <p className="mt-2 text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'মালিক অনুমতি না দেওয়া পর্যন্ত শিরোনাম লুকানো থাকে। খোলার চেষ্টা সার্ভার যাচাই করে এবং লগ করে।'
            : 'Title hidden until the owner grants you access. Trying to open it is checked by the server and logged.'}
        </p>
        <button
          type="button"
          onClick={() => onOpen(record.id)}
          className="mt-3 text-sm font-semibold text-red-600 hover:underline dark:text-red-400"
        >
          {lang === 'bn' ? 'খোলার চেষ্টা করুন →' : 'Try to open →'}
        </button>
      </div>
    );
  }

  const docs = documents.filter((d) => d.recordId === record.id);
  const people = permissions.filter((p) => p.recordId === record.id && !p.revokedAt);
  const gap = docs.length === 0;

  return (
    <button
      type="button"
      onClick={() => onOpen(record.id)}
      className="card block w-full p-4 text-left transition hover:shadow-md"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold">{record.title}</span>
        <StatusChip status={record.status} />
      </span>
      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <CategoryChip category={record.category} />
        {record.reference && (
          <span className="text-xs text-[#52627a] dark:text-[#a8b3c7]">{record.reference}</span>
        )}
      </span>
      <span className="mt-2 block text-sm text-[#52627a] dark:text-[#a8b3c7]">{record.description}</span>
      <span className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
        <span>
          {docs.length} {lang === 'bn' ? 'প্রমাণ' : 'evidence'}
        </span>
        <span>
          {people.length > 0
            ? people.map((p) => p.memberName).join(', ')
            : lang === 'bn'
              ? 'শুধু মালিক'
              : 'owner only'}
        </span>
        {gap && (
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            {lang === 'bn' ? '⚠ প্রমাণ নেই' : '⚠ No evidence yet'}
          </span>
        )}
      </span>
    </button>
  );
}

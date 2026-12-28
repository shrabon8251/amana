// AMANA — record summary card used on Dashboard and Records screens.

import { EvidenceDocument, Permission, Record as AmanaRecord } from '../lib/types';
import { categoryLabel, statusLabel } from '../lib/i18n';
import { Lang } from '../lib/types';

const STATUS_CHIP: Record<string, string> = {
  COMPLETE: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
  NEEDS_EVIDENCE: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  REVIEW_NEEDED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
  OUTDATED: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200',
  MISSING: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200',
};

export default function RecordCard({
  record,
  documents,
  permissions,
  lang,
  onOpen,
}: {
  record: AmanaRecord;
  documents: EvidenceDocument[];
  permissions: Permission[];
  lang: Lang;
  onOpen: (id: string) => void;
}) {
  const docs = documents.filter((d) => d.recordId === record.id);
  const people = permissions.filter((p) => p.recordId === record.id && !p.revokedAt);
  return (
    <button onClick={() => onOpen(record.id)} className="card block w-full p-4 text-left transition hover:shadow-md">
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          {record.title}
        </span>
        <span className={`chip shrink-0 ${STATUS_CHIP[record.status] ?? STATUS_CHIP.MISSING}`}>
          {statusLabel(lang, record.status)}
        </span>
      </span>
      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
        {categoryLabel(lang, record.category)}
        {record.reference ? ` · ${record.reference}` : ''}
      </span>
      <span className="mt-2 block text-sm text-slate-600 dark:text-slate-300">
        {record.description}
      </span>
      <span className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>📄 {docs.length} evidence</span>
        <span>👥 {people.length > 0 ? people.map((p) => p.memberName).join(', ') : lang === 'bn' ? 'শুধু মালিক' : 'owner only'}</span>
        {docs.length === 0 && (
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            ⚠ {lang === 'bn' ? 'প্রমাণ নেই' : 'No evidence yet'}
          </span>
        )}
      </span>
    </button>
  );
}

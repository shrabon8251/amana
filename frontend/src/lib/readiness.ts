// AMANA — Readiness score (F7).
//
// Weights (illustrative, from the project plan — tune after user testing):
//   Record coverage   40% — important categories have been added.
//   Evidence coverage 30% — records have supporting files.
//   Trusted contacts  15% — at least one family member / contact.
//   Access & freshness 15% — permissions set, records not stale.
//
// The backend computes this for Live mode (GET /api/readiness). The Demo
// service uses the same function so both modes score identically.

import {
  EvidenceDocument,
  FamilyMember,
  Permission,
  ReadinessReason,
  ReadinessResult,
  Record,
  RECORD_CATEGORIES,
} from './types';

export interface ReadinessInputs {
  records: Record[];
  documents: EvidenceDocument[];
  members: FamilyMember[];
  permissions: Permission[];
  now?: Date;
}

export function computeReadiness(input: ReadinessInputs): ReadinessResult {
  const { records, documents, members, permissions } = input;
  const now = input.now ?? new Date();
  const reasons: ReadinessReason[] = [];

  // 1. Record coverage — how many of the 7 categories have >= 1 record.
  const presentCategories = new Set(records.map((r) => r.category));
  const coverage = Math.round((presentCategories.size / RECORD_CATEGORIES.length) * 100);
  const missingCategories = RECORD_CATEGORIES.filter((c) => !presentCategories.has(c));
  if (missingCategories.length > 0) {
    reasons.push({
      code: 'MISSING_CATEGORIES',
      messageEn: `${missingCategories.length} record categor${missingCategories.length === 1 ? 'y is' : 'ies are'} missing: ${missingCategories.join(', ')}.`,
      messageBn: `${missingCategories.length}টি ক্যাটাগরির রেকর্ড নেই: ${missingCategories.join(', ')}।`,
      fixTarget: 'records',
      fixLabelEn: 'Add a record',
      fixLabelBn: 'রেকর্ড যোগ করুন',
    });
  }

  // 2. Evidence coverage — share of records with at least one document.
  const withEvidence = records.filter((r) =>
    documents.some((d) => d.recordId === r.id),
  ).length;
  const evidence = records.length === 0 ? 0 : Math.round((withEvidence / records.length) * 100);
  const noEvidence = records.filter(
    (r) => !documents.some((d) => d.recordId === r.id),
  );
  for (const rec of noEvidence) {
    reasons.push({
      code: 'NO_EVIDENCE',
      messageEn: `“${rec.title}” has no supporting evidence attached.`,
      messageBn: `“${rec.title}”-এর কোনো সহায়ক প্রমাণ সংযুক্ত নেই।`,
      fixTarget: 'vault',
      fixRecordId: rec.id,
      fixLabelEn: 'Upload evidence',
      fixLabelBn: 'প্রমাণ আপলোড করুন',
    });
  }

  // 3. Trusted contacts — at least one ACTIVE family member besides owner.
  const activeFamily = members.filter(
    (m) => m.role === 'FAMILY' && m.status === 'ACTIVE',
  ).length;
  const contacts = activeFamily > 0 ? 100 : 0;
  if (activeFamily === 0) {
    reasons.push({
      code: 'NO_FAMILY',
      messageEn: 'No family member has joined yet. Invite someone you trust.',
      messageBn: 'এখনো কোনো পরিবারের সদস্য যোগ দেননি। বিশ্বস্ত কাউকে আমন্ত্রণ জানান।',
      fixTarget: 'family',
      fixLabelEn: 'Invite family',
      fixLabelBn: 'পরিবারকে আমন্ত্রণ জানান',
    });
  }

  // 4. Access & freshness — records with a permission grant, and no record
  // untouched for more than 180 days.
  const staleCutoff = new Date(now);
  staleCutoff.setDate(staleCutoff.getDate() - 180);
  const stale = records.filter((r) => new Date(r.updatedAt) < staleCutoff);
  const withPermission = records.filter((r) =>
    permissions.some((p) => p.recordId === r.id && !p.revokedAt),
  ).length;
  const accessFreshness =
    records.length === 0
      ? 0
      : Math.round(
          ((withPermission / records.length) * 0.7 +
            ((records.length - stale.length) / records.length) * 0.3) *
            100,
        );
  if (withPermission < records.length) {
    reasons.push({
      code: 'NO_PERMISSION',
      messageEn: `${records.length - withPermission} record(s) have no family permission set. Decide who may see each one.`,
      messageBn: `${records.length - withPermission}টি রেকর্ডে পরিবারের অনুমতি দেওয়া হয়নি। কে কী দেখতে পারবে ঠিক করুন।`,
      fixTarget: 'permissions',
      fixLabelEn: 'Set permissions',
      fixLabelBn: 'অনুমতি ঠিক করুন',
    });
  }
  for (const rec of stale) {
    reasons.push({
      code: 'STALE_RECORD',
      messageEn: `“${rec.title}” has not been reviewed in over 6 months.`,
      messageBn: `“${rec.title}” ৬ মাসের বেশি সময় ধরে পর্যালোচনা করা হয়নি।`,
      fixTarget: 'records',
      fixRecordId: rec.id,
      fixLabelEn: 'Review record',
      fixLabelBn: 'রেকর্ড পর্যালোচনা করুন',
    });
  }

  const score = Math.round(
    coverage * 0.4 + evidence * 0.3 + contacts * 0.15 + accessFreshness * 0.15,
  );

  return { score, coverage, evidence, contacts, accessFreshness, reasons };
}

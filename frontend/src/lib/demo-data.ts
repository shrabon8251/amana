// AMANA — Demo data (DEMO MODE ONLY).
//
// This file holds the seeded synthetic Rahman family used ONLY in Demo mode.
// Live mode never imports this file and never sees this data — everything in
// Live mode comes from the backend through src/lib/api.ts.
//
// Seed matches the live AMANA app (the design Md chose): 3 members, 6
// records, 6 documents, 9 permissions, 13 tasks. Trimmed 2026-12-30 for
// the video pitch — only 3 users (Arif, Sharmin, Tanvir) and the 6 core
// records, so the friend recording the video can follow the demo easily.
// All names, references and numbers here are fictional. Never put real NID
// numbers, real deeds, real bank statements or real policy documents in
// this file.

import {
  AccessRequest,
  ActionTask,
  AppNotification,
  AuditEntry,
  CheckInStatus,
  EmergencyContact,
  EvidenceDocument,
  FamilyMember,
  Invitation,
  Permission,
  Record,
  Scenario,
} from './types';

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export const DEMO_OWNER_ID = 'u-arif';
export const DEMO_FAMILY_ID = 'fam-rahman';

/** Demo OTP — accepted ONLY in Demo mode, never in Live mode. */
export const DEMO_OTP = '1234';

export const DEMO_USERS = [
  {
    id: DEMO_OWNER_ID,
    name: 'Arif Rahman',
    email: 'arif.rahman@demo.amana',
    phone: '+880 1712-000001',
    role: 'OWNER' as const,
    language: 'bn' as const,
  },
  {
    id: 'u-sharmin',
    name: 'Sharmin Rahman',
    email: 'sharmin.rahman@demo.amana',
    phone: '+880 1712-000002',
    role: 'FAMILY' as const,
    language: 'bn' as const,
  },
  {
    id: 'u-tanvir',
    name: 'Tanvir Rahman',
    email: 'tanvir.rahman@demo.amana',
    phone: '+880 1712-000003',
    role: 'FAMILY' as const,
    language: 'en' as const,
  },
];

export const DEMO_MEMBERS: FamilyMember[] = [
  {
    id: 'm-arif',
    userId: DEMO_OWNER_ID,
    name: 'Arif Rahman',
    email: 'arif.rahman@demo.amana',
    relationship: 'Self',
    role: 'OWNER',
    status: 'ACTIVE',
    language: 'bn',
    invitedAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'm-sharmin',
    userId: 'u-sharmin',
    name: 'Sharmin Rahman',
    email: 'sharmin.rahman@demo.amana',
    relationship: 'Wife',
    role: 'FAMILY',
    status: 'ACTIVE',
    language: 'bn',
    invitedAt: '2026-12-02T09:00:00Z',
  },
  {
    id: 'm-tanvir',
    userId: 'u-tanvir',
    name: 'Tanvir Rahman',
    email: 'tanvir.rahman@demo.amana',
    relationship: 'Son',
    role: 'FAMILY',
    status: 'ACTIVE',
    language: 'en',
    invitedAt: '2026-12-03T09:00:00Z',
  },
];

export const DEMO_EMERGENCY_CONTACTS: EmergencyContact[] = [];

export const DEMO_INVITATIONS: Invitation[] = [];

// ---------------------------------------------------------------------------
// Records (Bangladesh types — F3)
// ---------------------------------------------------------------------------

export const DEMO_RECORDS: Record[] = [
  {
    id: 'rec-savar-plot',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'LAND',
    title: 'Savar plot — 8.5 decimal',
    description:
      'Residential plot in Savar, bought 2019. The deed is attached; mutation evidence is still missing.',
    reference: 'RS Khatian 4217 · Dag 1183 · Deed 8841/2019',
    institution: 'Savar Sub-Registry',
    locationHint: 'Original deed: steel almirah, top drawer',
    notes: 'Mutation application submitted in November 2026.',
    status: 'NEEDS_EVIDENCE',
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-15T10:00:00Z',
  },
  {
    id: 'rec-dps',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'FINANCIAL',
    title: 'DPS — BRAC Bank',
    description:
      'Deposit Pension Scheme with BRAC Bank. Monthly instalment of ৳10,000.',
    reference: 'DPS ••••77 · ৳10,000/month',
    institution: 'BRAC Bank',
    locationHint: 'DPS certificate in the green folder',
    status: 'NEEDS_EVIDENCE',
    createdAt: '2026-12-02T11:30:00Z',
    updatedAt: '2026-12-12T11:30:00Z',
  },
  {
    id: 'rec-jiban',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'INSURANCE',
    title: 'Jiban Bima life policy',
    description:
      'Term life insurance with Jiban Bima Corporation. Nominee: Sharmin Rahman.',
    reference: 'Policy ••••5562 · Sum assured ৳10,00,000',
    institution: 'Jiban Bima Corporation',
    locationHint: 'Policy bond in the blue folder',
    status: 'REVIEW_NEEDED',
    createdAt: '2026-12-03T11:30:00Z',
    updatedAt: '2026-12-14T11:30:00Z',
  },
  {
    id: 'rec-nid-passport',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'IDENTITY',
    title: 'NID & passport copies',
    description:
      'National ID and passport copies for Arif and Sharmin. Needed for land, bank and insurance work.',
    reference: 'NID + Passport',
    institution: 'Election Commission / Passport Office',
    locationHint: 'Scanned copies in the vault',
    status: 'COMPLETE',
    createdAt: '2026-12-04T11:00:00Z',
    updatedAt: '2026-12-14T11:00:00Z',
  },
  {
    id: 'rec-contacts',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'CONTACTS',
    title: 'Key contacts',
    description:
      'Lawyer: Adv. Kamal Hossain. Bank RM: Rashed (DBBL Mirpur). Doctor: Dr. Shirin (Square Hospital).',
    reference: '4 contacts',
    locationHint: 'Contact card in the wallet',
    status: 'COMPLETE',
    createdAt: '2026-12-04T11:30:00Z',
    updatedAt: '2026-12-14T11:30:00Z',
  },
  {
    id: 'rec-first-steps',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'INSTRUCTIONS',
    title: 'If I am unavailable — first steps',
    description:
      'First steps for the family: who to call, where the keys are, and what to do in the first 24 hours.',
    reference: 'Private instructions',
    locationHint: 'Sealed envelope in the steel almirah',
    status: 'COMPLETE',
    createdAt: '2026-12-05T12:00:00Z',
    updatedAt: '2026-12-15T12:00:00Z',
  },
];

// ---------------------------------------------------------------------------
// Evidence documents (F4)
// ---------------------------------------------------------------------------

export const DEMO_DOCUMENTS: EvidenceDocument[] = [
  {
    id: 'doc-deed',
    recordId: 'rec-savar-plot',
    title: 'Registered deed scan (8841/2019)',
    filename: 'savar-deed.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 2527068,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-05T09:00:00Z',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-jiban',
    recordId: 'rec-jiban',
    title: 'Jiban Bima policy bond',
    filename: 'jiban-bima-policy.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1153434,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-07T09:00:00Z',
    expiryDate: '2027-01-15',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-nid',
    recordId: 'rec-nid-passport',
    title: 'NID scan — Arif & Sharmin',
    filename: 'nid-scan-arif-sharmin.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1003520,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-07T09:30:00Z',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-passport',
    recordId: 'rec-nid-passport',
    title: 'Passport scan — Arif',
    filename: 'passport-scan-arif.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1468006,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-07T10:00:00Z',
    expiryDate: '2029-08-20',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-contact-card',
    recordId: 'rec-contacts',
    title: 'Contact card photo',
    filename: 'contact-card.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 430080,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-08T09:00:00Z',
    reviewStatus: 'UPLOADED',
  },
  {
    id: 'doc-instruction',
    recordId: 'rec-first-steps',
    title: 'Instruction letter (signed)',
    filename: 'instruction-letter.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 317440,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-08T09:30:00Z',
    reviewStatus: 'REVIEWED',
  },
];

// ---------------------------------------------------------------------------
// Permissions (F5) — 9 rows.
// Sharmin: VIEW+DOWNLOAD on records 1,3,4,5,6; VIEW on 2 (DPS).
// Tanvir: VIEW on record 1 (with expiry), VIEW on 5, VIEW+UPLOAD on 6.
// Jiban Bima has NO grant for Tanvir — it stays locked for him.
// ---------------------------------------------------------------------------

function perm(
  id: string,
  recordId: string,
  memberId: string,
  memberName: string,
  actions: ('VIEW' | 'UPLOAD' | 'EDIT' | 'DOWNLOAD' | 'MANAGE_ACCESS')[],
  expiresAt?: string,
): Permission {
  return {
    id,
    recordId,
    memberId,
    memberName,
    actions,
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-10T09:00:00Z',
    expiresAt,
  };
}

export const DEMO_PERMISSIONS: Permission[] = [
  perm('perm-s1', 'rec-savar-plot', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s2', 'rec-jiban', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s3', 'rec-nid-passport', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s4', 'rec-contacts', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s5', 'rec-first-steps', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s6', 'rec-dps', 'm-sharmin', 'Sharmin Rahman', ['VIEW']),
  perm('perm-t1', 'rec-savar-plot', 'm-tanvir', 'Tanvir Rahman', ['VIEW'], '2027-01-31'),
  perm('perm-t2', 'rec-contacts', 'm-tanvir', 'Tanvir Rahman', ['VIEW']),
  perm('perm-t3', 'rec-first-steps', 'm-tanvir', 'Tanvir Rahman', ['VIEW', 'UPLOAD']),
];

export const DEMO_ACCESS_REQUESTS: AccessRequest[] = [];

// ---------------------------------------------------------------------------
// Action Center scenarios & tasks (F8)
// ---------------------------------------------------------------------------

export const DEMO_SCENARIOS: Scenario[] = [
  {
    id: 'UNAVAILABLE',
    titleEn: 'Owner unavailable',
    titleBn: 'মালিক অনুপস্থিত',
    descriptionEn: 'The owner is travelling or unreachable. The family needs to find records and keep things running.',
    descriptionBn: 'মালিক ভ্রমণে বা যোগাযোগের বাইরে। পরিবারকে রেকর্ড খুঁজে কাজ চালিয়ে নিতে হবে।',
  },
  {
    id: 'HOSPITAL',
    titleEn: 'Hospitalisation',
    titleBn: 'হাসপাতালে ভর্তি',
    descriptionEn: 'The owner is in hospital. Insurance, identity and contact information matter first.',
    descriptionBn: 'মালিক হাসপাতালে। প্রথমে বীমা, পরিচয়পত্র ও যোগাযোগের তথ্য দরকার।',
  },
  {
    id: 'DEATH',
    titleEn: 'Family-reported death',
    titleBn: 'পরিবারের জানানো মৃত্যু',
    descriptionEn: 'The hardest scenario. Work through it slowly, in order, with the people the owner trusted.',
    descriptionBn: 'সবচেয়ে কঠিন পরিস্থিতি। ধীরে ধীরে, ক্রমানুসারে, মালিকের বিশ্বস্ত মানুষদের সঙ্গে এগোন।',
  },
];

function task(
  id: string,
  scenarioId: 'UNAVAILABLE' | 'HOSPITAL' | 'DEATH',
  titleEn: string,
  titleBn: string,
  detailEn: string,
  detailBn: string,
  assigneeId: string | undefined,
  assigneeName: string | undefined,
  status: 'TODO' | 'DOING' | 'DONE',
  dueDate?: string,
): ActionTask {
  return { id, scenarioId, titleEn, titleBn, detailEn, detailBn, assigneeId, assigneeName, status, dueDate };
}

export const DEMO_TASKS: ActionTask[] = [
  // Hospitalisation (4)
  task('task-h1', 'HOSPITAL', 'Call the emergency contact', 'জরুরি যোগাযোগে কল করুন',
    'Let the family know which hospital and ward.', 'পরিবারকে হাসপাতাল ও ওয়ার্ড জানান।',
    'm-sharmin', 'Sharmin Rahman', 'DONE'),
  task('task-h2', 'HOSPITAL', 'Locate the Jiban Bima policy', 'জীবন বীমার পলিসি খুঁজুন',
    'Open the Jiban Bima record — check the sum assured and the nominee.', 'জীবন বীমার রেকর্ড খুলুন — বিমার অঙ্ক ও নমিনি দেখুন।',
    'm-tanvir', 'Tanvir Rahman', 'DOING'),
  task('task-h3', 'HOSPITAL', 'Gather NID copy and medical papers', 'এনআইডির কপি ও মেডিকেল কাগজ জোগাড় করুন',
    'Admission needs an identity document and any prescriptions.', 'ভর্তির সময় পরিচয়পত্র ও প্রেসক্রিপশন লাগে।',
    'm-sharmin', 'Sharmin Rahman', 'TODO'),
  task('task-h4', 'HOSPITAL', 'Inform bank/employer if needed', 'দরকার হলে ব্যাংক/কর্মস্থলকে জানান',
    'Salary credit and the DPS instalment may need a heads-up.', 'বেতন ও ডিপিএস কিস্তির বিষয়ে জানানো লাগতে পারে।',
    'm-tanvir', 'Tanvir Rahman', 'TODO'),
  // Owner unavailable (4, unassigned)
  task('task-u2', 'UNAVAILABLE', 'Open the Evidence Map together', 'একসঙ্গে এভিডেন্স ম্যাপ খুলুন',
    'See what the family owns, where the evidence is, and what is missing.', 'পরিবারের কী আছে, প্রমাণ কোথায়, কী বাকি — একসঙ্গে দেখুন।',
    undefined, undefined, 'TODO'),
  task('task-u3', 'UNAVAILABLE', 'Contact the designated person', 'নির্ধারিত ব্যক্তির সঙ্গে যোগাযোগ করুন',
    'Call the person the owner named for such situations.', 'মালিক যাকে এমন পরিস্থিতির জন্য নাম দিয়েছেন, তাকে কল করুন।',
    undefined, undefined, 'TODO'),
  task('task-u4', 'UNAVAILABLE', 'Check upcoming payments', 'আসন্ন পেমেন্টগুলো দেখুন',
    'DPS instalment, EMI and insurance premium dates matter now.', 'ডিপিএস কিস্তি, ইএমআই ও বীমার প্রিমিয়ামের তারিখ এখন জরুরি।',
    undefined, undefined, 'TODO'),
  task('task-u5', 'UNAVAILABLE', 'Request access only where needed', 'শুধু যেখানে দরকার সেখানে অ্যাক্সেস চান',
    'Locked records stay locked until the owner grants access.', 'লক করা রেকর্ড মালিকের অনুমতি ছাড়া খোলে না।',
    undefined, undefined, 'TODO'),
  // Family-reported death
  task('task-d1', 'DEATH', 'Obtain death certificate copies', 'মৃত্যু সনদের কপি সংগ্রহ করুন',
    'Needed for insurance claims and land office work.', 'বীমা ক্লেইম ও ভূমি অফিসের কাজে লাগবে।',
    'm-sharmin', 'Sharmin Rahman', 'DOING'),
  task('task-d2', 'DEATH', 'Notify bank and insurer', 'ব্যাংক ও বীমা কোম্পানিকে জানান',
    'BRAC Bank and Jiban Bima need to be informed.', 'ব্র্যাক ব্যাংক ও জীবন বীমাকে জানাতে হবে।',
    'm-sharmin', 'Sharmin Rahman', 'DONE'),
  task('task-d3', 'DEATH', 'Locate land documents', 'জমির কাগজপত্র খুঁজুন',
    'Deed and khatian for the Savar plot.', 'সাভার প্লটের দলিল ও খতিয়ান।',
    'm-tanvir', 'Tanvir Rahman', 'TODO'),
  task('task-d4', 'DEATH', 'Consult a lawyer about succession', 'উত্তরাধিকার নিয়ে আইনজীবীর পরামর্শ নিন',
    'Adv. Kamal Hossain — see the Key contacts record.', 'অ্যাডভোকেট কামাল হোসেন — Key contacts রেকর্ড দেখুন।',
    'm-sharmin', 'Sharmin Rahman', 'TODO'),
  task('task-d5', 'DEATH', 'Secure the home and documents', 'বাড়ি ও কাগজপত্র নিরাপদ করুন',
    'Lock the almirah and keep the originals together.', 'আলমারি তালা দিন, আসল কাগজ একসঙ্গে রাখুন।',
    'm-tanvir', 'Tanvir Rahman', 'TODO'),
];

// ---------------------------------------------------------------------------
// Audit trail seed + notifications (F10, F18)
// ---------------------------------------------------------------------------

export const DEMO_AUDIT: AuditEntry[] = [
  {
    id: 'audit-1',
    actorId: 'u-sharmin',
    actorName: 'Sharmin Rahman',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-savar-plot',
    resourceTitle: 'Savar plot — 8.5 decimal',
    outcome: 'ALLOWED',
    detail: 'Sharmin viewed the deed',
    timestamp: '2026-12-26T10:15:00Z',
  },
  {
    id: 'audit-2',
    actorId: 'u-tanvir',
    actorName: 'Tanvir Rahman',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-jiban',
    resourceTitle: 'Jiban Bima life policy',
    outcome: 'DENIED',
    detail: 'No VIEW grant for this record — Tanvir’s attempt was blocked',
    timestamp: '2026-12-26T10:18:00Z',
  },
  {
    id: 'audit-3',
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'GRANT_PERMISSION',
    resourceType: 'record',
    resourceId: 'rec-jiban',
    resourceTitle: 'Jiban Bima life policy',
    outcome: 'ALLOWED',
    detail: 'VIEW + DOWNLOAD granted to Sharmin Rahman',
    timestamp: '2026-12-10T09:00:00Z',
  },
  {
    id: 'audit-4',
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'CHECK_IN',
    resourceType: 'session',
    outcome: 'ALLOWED',
    detail: 'Check-in completed',
    timestamp: '2026-12-27T08:00:00Z',
  },
  {
    id: 'audit-5',
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'UPLOAD_DOCUMENT',
    resourceType: 'document',
    resourceId: 'doc-deed',
    resourceTitle: 'savar-deed.pdf',
    outcome: 'ALLOWED',
    detail: 'Registered deed scan uploaded',
    timestamp: '2026-12-05T09:00:00Z',
  },
  {
    id: 'audit-6',
    actorId: 'u-sharmin',
    actorName: 'Sharmin Rahman',
    action: 'DOWNLOAD_DOCUMENT',
    resourceType: 'document',
    resourceId: 'doc-jiban',
    resourceTitle: 'jiban-bima-policy.pdf',
    outcome: 'ALLOWED',
    detail: 'Sharmin downloaded the policy bond',
    timestamp: '2026-12-20T11:30:00Z',
  },
  {
    id: 'audit-7',
    actorId: 'u-tanvir',
    actorName: 'Tanvir Rahman',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-savar-plot',
    resourceTitle: 'Savar plot — 8.5 decimal',
    outcome: 'ALLOWED',
    timestamp: '2026-12-24T15:20:00Z',
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    kind: 'EXPIRY_REMINDER',
    titleEn: 'Jiban Bima premium due soon',
    titleBn: 'জীবন বীমার প্রিমিয়াম শীঘ্রই দিতে হবে',
    bodyEn: 'Policy ••••5562 premium due 15 January.',
    bodyBn: 'পলিসি ••••৫৫৬২-এর প্রিমিয়াম ১৫ জানুয়ারি দিতে হবে।',
    read: false,
    createdAt: '2026-12-26T09:00:00Z',
    linkScreen: 'records',
  },
];

export const DEMO_CHECKIN: CheckInStatus = {
  lastCheckInAt: '2026-12-27T08:00:00Z',
  nextReminderAt: '2027-01-03T08:00:00Z',
  state: 'OK',
  noteEn:
    'You checked in on 27 Dec. If you miss a check-in, AMANA only sends reminders — it never releases your data automatically.',
  noteBn:
    'আপনি ২৭ ডিসেম্বর চেক-ইন করেছেন। চেক-ইন মিস করলে AMANA শুধু রিমাইন্ডার পাঠায় — আপনার ডেটা কখনো নিজে থেকে ছেড়ে দেয় না।',
};


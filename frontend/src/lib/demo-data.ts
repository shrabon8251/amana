// AMANA — Demo data (DEMO MODE ONLY).
//
// This file holds the seeded synthetic Rahman family used ONLY in Demo mode.
// Live mode never imports this file and never sees this data — everything in
// Live mode comes from the backend through src/lib/api.ts.
//
// Seed matches the live AMANA app (the design Md chose): 5 members, 11
// records, 11 documents, 14 permissions, 16 tasks. All names, references
// and numbers here are fictional. Never put real NID numbers, real deeds,
// real bank statements or real policy documents in this file.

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
  {
    id: 'u-nasrin',
    name: 'Nasrin Akter',
    email: 'nasrin.akter@demo.amana',
    phone: '+880 1712-000005',
    role: 'EMERGENCY' as const,
    language: 'bn' as const,
  },
  {
    id: 'u-farhana',
    name: 'Farhana Rahman',
    email: 'farhana.rahman@demo.amana',
    phone: '+880 1712-000006',
    role: 'FAMILY' as const,
    language: 'bn' as const,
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
  {
    id: 'm-nasrin',
    userId: 'u-nasrin',
    name: 'Nasrin Akter',
    email: 'nasrin.akter@demo.amana',
    relationship: 'Sister',
    role: 'EMERGENCY',
    status: 'ACTIVE',
    language: 'bn',
    invitedAt: '2026-12-04T09:00:00Z',
  },
  {
    id: 'm-farhana',
    userId: 'u-farhana',
    name: 'Farhana Rahman',
    email: 'farhana.rahman@demo.amana',
    relationship: 'Daughter',
    role: 'FAMILY',
    status: 'INVITED',
    language: 'bn',
    invitedAt: '2026-12-20T09:00:00Z',
  },
];

export const DEMO_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'ec-nasrin',
    name: 'Nasrin Akter',
    phone: '+880 1712-000005',
    email: 'nasrin.akter@demo.amana',
    relationship: 'Sister',
    // Notification only — Nasrin gets alerts, but no record access
    // unless explicitly granted.
    notifyConsent: true,
  },
];

export const DEMO_INVITATIONS: Invitation[] = [
  {
    id: 'inv-farhana',
    email: 'farhana.rahman@demo.amana',
    name: 'Farhana Rahman',
    relationship: 'Daughter',
    role: 'FAMILY',
    status: 'PENDING',
    invitedBy: DEMO_OWNER_ID,
    invitedAt: '2026-12-20T09:00:00Z',
  },
];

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
    id: 'rec-homestead',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'LAND',
    title: 'Village homestead — Cumilla',
    description:
      'Family homestead in Cumilla village. BS khatian copy is attached.',
    reference: 'BS Khatian · Cumilla',
    institution: 'Cumilla Land Office',
    locationHint: 'Original khatian: steel almirah, middle drawer',
    status: 'COMPLETE',
    createdAt: '2026-12-01T10:30:00Z',
    updatedAt: '2026-12-10T10:30:00Z',
  },
  {
    id: 'rec-dbbl',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'FINANCIAL',
    title: 'Dutch-Bangla Bank savings account',
    description:
      'Main savings account. Statements are kept as reference only — no passwords are ever stored.',
    reference: 'A/C ••••4821',
    institution: 'Dutch-Bangla Bank',
    locationHint: 'Bank app on the owner’s phone',
    status: 'COMPLETE',
    createdAt: '2026-12-02T11:00:00Z',
    updatedAt: '2026-12-12T11:00:00Z',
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
    id: 'rec-homeloan',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'DEBT',
    title: 'Home loan — IDLC Finance',
    description:
      'Home loan with IDLC Finance. EMI is auto-debited every month.',
    reference: 'EMI ৳18,450',
    institution: 'IDLC Finance',
    locationHint: 'Sanction letter in the green folder',
    status: 'COMPLETE',
    createdAt: '2026-12-03T11:00:00Z',
    updatedAt: '2026-12-13T11:00:00Z',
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
      'Lawyer: Adv. Kamal Hossain. Bank RM: Rashed (DBBL Mirpur). Doctor: Dr. Shirin (Square Hospital). Emergency: Nasrin.',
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
  {
    id: 'rec-sharmin-savings',
    familyId: DEMO_FAMILY_ID,
    createdBy: 'u-sharmin',
    category: 'FINANCIAL',
    title: 'Sharmin’s savings reference',
    description:
      'Sharmin’s personal savings reference. Created by Sharmin — locked for others by default.',
    reference: 'City Bank A/C ••••9034',
    institution: 'City Bank',
    locationHint: 'Passbook with Sharmin',
    status: 'COMPLETE',
    createdAt: '2026-12-06T12:00:00Z',
    updatedAt: '2026-12-16T12:00:00Z',
  },
  {
    id: 'rec-green-delta',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'INSURANCE',
    title: 'Health insurance — Green Delta',
    description:
      'Health insurance policy with Green Delta. Expired June 2025 — renewal is pending.',
    reference: 'Policy expired June 2025',
    institution: 'Green Delta Insurance',
    locationHint: 'Old policy bond in the blue folder',
    status: 'OUTDATED',
    createdAt: '2026-12-06T12:30:00Z',
    updatedAt: '2026-12-16T12:30:00Z',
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
    id: 'doc-khatian',
    recordId: 'rec-homestead',
    title: 'BS khatian copy — Cumilla',
    filename: 'bs-khatian-cumilla.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1258291,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-05T09:30:00Z',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-dbbl',
    recordId: 'rec-dbbl',
    title: 'DBBL statement — Q3',
    filename: 'dbbl-statement-q3.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 911360,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-06T09:00:00Z',
    reviewStatus: 'UPLOADED',
  },
  {
    id: 'doc-idlc',
    recordId: 'rec-homeloan',
    title: 'IDLC loan sanction letter',
    filename: 'idlc-loan-sanction.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 655360,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-06T09:30:00Z',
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
  {
    id: 'doc-green-delta',
    recordId: 'rec-green-delta',
    title: 'Green Delta policy',
    filename: 'green-delta-policy.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1048576,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-09T09:00:00Z',
    expiryDate: '2025-06-30',
    reviewStatus: 'EXPIRED',
  },
  {
    id: 'doc-electricity',
    recordId: null,
    title: 'Electricity bill — December',
    filename: 'electricity-bill-dec.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 215040,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-10T09:00:00Z',
    reviewStatus: 'UPLOADED',
  },
];

// ---------------------------------------------------------------------------
// Permissions (F5) — 14 rows.
// Sharmin: VIEW+DOWNLOAD on records 1,2,3,5,6,7,8,9; VIEW on 4,11.
// Tanvir: VIEW on record 1 (with expiry), VIEW on 8, VIEW+UPLOAD on 9.
// Nasrin: VIEW on record 8 only.
// Record 10 (Sharmin's savings) has no grants — locked for others.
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
  perm('perm-s2', 'rec-homestead', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s3', 'rec-dbbl', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s4', 'rec-homeloan', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s5', 'rec-jiban', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s6', 'rec-nid-passport', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s7', 'rec-contacts', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s8', 'rec-first-steps', 'm-sharmin', 'Sharmin Rahman', ['VIEW', 'DOWNLOAD']),
  perm('perm-s9', 'rec-dps', 'm-sharmin', 'Sharmin Rahman', ['VIEW']),
  perm('perm-s10', 'rec-green-delta', 'm-sharmin', 'Sharmin Rahman', ['VIEW']),
  perm('perm-t1', 'rec-savar-plot', 'm-tanvir', 'Tanvir Rahman', ['VIEW'], '2027-01-31'),
  perm('perm-t2', 'rec-contacts', 'm-tanvir', 'Tanvir Rahman', ['VIEW']),
  perm('perm-t3', 'rec-first-steps', 'm-tanvir', 'Tanvir Rahman', ['VIEW', 'UPLOAD']),
  perm('perm-n1', 'rec-contacts', 'm-nasrin', 'Nasrin Akter', ['VIEW']),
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
  // Hospitalisation (5)
  task('task-h1', 'HOSPITAL', 'Call the emergency contact', 'জরুরি যোগাযোগে কল করুন',
    'Let Nasrin know which hospital and ward.', 'নাসরিনকে হাসপাতাল ও ওয়ার্ড জানান।',
    'm-sharmin', 'Sharmin Rahman', 'DONE'),
  task('task-h2', 'HOSPITAL', 'Locate health insurance record', 'স্বাস্থ্য বীমার রেকর্ড খুঁজুন',
    'Open the Green Delta record — check whether the policy is still valid.', 'গ্রিন ডেল্টার রেকর্ড খুলুন — পলিসি এখনো বৈধ কি না দেখুন।',
    'm-tanvir', 'Tanvir Rahman', 'DOING'),
  task('task-h3', 'HOSPITAL', 'Gather NID copy and medical papers', 'এনআইডির কপি ও মেডিকেল কাগজ জোগাড় করুন',
    'Admission needs an identity document and any prescriptions.', 'ভর্তির সময় পরিচয়পত্র ও প্রেসক্রিপশন লাগে।',
    'm-sharmin', 'Sharmin Rahman', 'TODO'),
  task('task-h4', 'HOSPITAL', 'Inform bank/employer if needed', 'দরকার হলে ব্যাংক/কর্মস্থলকে জানান',
    'Salary credit and EMI debit may need a heads-up.', 'বেতন ও ইএমআইয়ের বিষয়ে জানানো লাগতে পারে।',
    'm-tanvir', 'Tanvir Rahman', 'TODO'),
  task('task-h5', 'HOSPITAL', 'Assign bill and medicine runs', 'বিল ও ওষুধের দায়িত্ব ভাগ করুন',
    'Decide who handles hospital bills and who brings medicines.', 'কে হাসপাতালের বিল দেখবে আর কে ওষুধ আনবে — ঠিক করুন।',
    'm-sharmin', 'Sharmin Rahman', 'TODO'),
  // Owner unavailable (5, unassigned)
  task('task-u1', 'UNAVAILABLE', 'Confirm who is coordinating', 'কে সমন্বয় করছে তা নিশ্চিত করুন',
    'One person should coordinate until the owner is back.', 'মালিক ফেরা পর্যন্ত একজন সমন্বয় করবেন।',
    undefined, undefined, 'TODO'),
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
  // Family-reported death (5 + 1 stray row — see note below)
  task('task-d1', 'DEATH', 'Obtain death certificate copies', 'মৃত্যু সনদের কপি সংগ্রহ করুন',
    'Needed for insurance claims and land office work.', 'বীমা ক্লেইম ও ভূমি অফিসের কাজে লাগবে।',
    'm-sharmin', 'Sharmin Rahman', 'DOING'),
  task('task-d2', 'DEATH', 'Notify bank and insurer', 'ব্যাংক ও বীমা কোম্পানিকে জানান',
    'DBBL, BRAC Bank and Jiban Bima need to be informed.', 'ডাচ-বাংলা, ব্র্যাক ব্যাংক ও জীবন বীমাকে জানাতে হবে।',
    'm-sharmin', 'Sharmin Rahman', 'DONE'),
  task('task-d3', 'DEATH', 'Locate land documents', 'জমির কাগজপত্র খুঁজুন',
    'Deed and khatian for the Savar plot and the Cumilla homestead.', 'সাভার প্লট ও কুমিল্লার বাড়ির দলিল ও খতিয়ান।',
    'm-tanvir', 'Tanvir Rahman', 'TODO'),
  task('task-d4', 'DEATH', 'Consult a lawyer about succession', 'উত্তরাধিকার নিয়ে আইনজীবীর পরামর্শ নিন',
    'Adv. Kamal Hossain — see the Key contacts record.', 'অ্যাডভোকেট কামাল হোসেন — Key contacts রেকর্ড দেখুন।',
    'm-sharmin', 'Sharmin Rahman', 'TODO'),
  task('task-d5', 'DEATH', 'Secure the home and documents', 'বাড়ি ও কাগজপত্র নিরাপদ করুন',
    'Lock the almirah and keep the originals together.', 'আলমারি তালা দিন, আসল কাগজ একসঙ্গে রাখুন।',
    'm-tanvir', 'Tanvir Rahman', 'TODO'),
  // NOTE — stray demo row: a task titled "u7hyh" exists in the live app's
  // demo workspace (death scenario, assignee Arif, due 2027-01-02). It looks
  // like probe/test typing left behind, not seeded content. It is reproduced
  // here verbatim so the code matches the app; Md should decide whether to
  // keep it or wipe it (a demo reset removes it).
  task('task-d6', 'DEATH', 'u7hyh', 'u7hyh',
    'Stray demo row — see the note in demo-data.ts.', 'ডেমোর বাড়তি লাইন — demo-data.ts-এর নোট দেখুন।',
    'm-arif', 'Arif Rahman', 'TODO', '2027-01-02'),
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
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'INVITE_MEMBER',
    resourceType: 'invitation',
    resourceId: 'inv-farhana',
    resourceTitle: 'Farhana Rahman',
    outcome: 'ALLOWED',
    detail: 'Invitation sent to Farhana Rahman',
    timestamp: '2026-12-20T09:00:00Z',
  },
  {
    id: 'audit-8',
    actorId: 'u-tanvir',
    actorName: 'Tanvir Rahman',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-savar-plot',
    resourceTitle: 'Savar plot — 8.5 decimal',
    outcome: 'ALLOWED',
    timestamp: '2026-12-24T15:20:00Z',
  },
  {
    id: 'audit-9',
    actorId: 'u-nasrin',
    actorName: 'Nasrin Akter',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-contacts',
    resourceTitle: 'Key contacts',
    outcome: 'ALLOWED',
    detail: 'Nasrin viewed the contacts record',
    timestamp: '2026-12-25T09:40:00Z',
  },
  {
    id: 'audit-10',
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'CREATE_RECORD',
    resourceType: 'record',
    resourceId: 'rec-green-delta',
    resourceTitle: 'Health insurance — Green Delta',
    outcome: 'ALLOWED',
    detail: 'Record created — policy expired June 2025',
    timestamp: '2026-12-06T12:30:00Z',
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
  {
    id: 'notif-2',
    kind: 'INVITATION',
    titleEn: 'Invitation pending',
    titleBn: 'আমন্ত্রণ অপেক্ষমাণ',
    bodyEn: 'Farhana Rahman has not accepted yet.',
    bodyBn: 'ফারহানা রহমান এখনো গ্রহণ করেননি।',
    read: false,
    createdAt: '2026-12-20T09:00:00Z',
    linkScreen: 'family',
  },
  {
    id: 'notif-3',
    kind: 'INVITATION',
    titleEn: 'You are an emergency contact',
    titleBn: 'আপনি জরুরি যোগাযোগ',
    bodyEn: 'Nasrin Akter gets alerts — not documents.',
    bodyBn: 'নাসরিন আক্তার খবর পান — ডকুমেন্ট নয়।',
    read: true,
    createdAt: '2026-12-04T09:00:00Z',
    linkScreen: 'family',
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

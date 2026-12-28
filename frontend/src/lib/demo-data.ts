// AMANA — Demo data (DEMO MODE ONLY).
//
// This file holds the seeded synthetic Rahman family used ONLY in Demo mode
// (F11). Live mode never imports this file and never sees this data —
// everything in Live mode comes from the backend through src/lib/api.ts.
//
// All names, references and numbers here are fictional. Never put real
// NID numbers, real deeds, real bank statements or real policy documents
// in this file.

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
    language: 'en' as const,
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
    relationship: 'Owner',
    role: 'OWNER',
    status: 'ACTIVE',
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
    invitedAt: '2026-12-03T09:00:00Z',
  },
];

export const DEMO_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'ec-karim',
    name: 'Karim Uddin',
    phone: '+880 1812-000004',
    email: 'karim.uddin@demo.amana',
    relationship: 'Brother',
    // Notification only — Karim gets alerts, but no record access.
    notifyConsent: true,
  },
];

export const DEMO_INVITATIONS: Invitation[] = [
  {
    id: 'inv-1',
    email: 'karim.uddin@demo.amana',
    name: 'Karim Uddin',
    relationship: 'Brother',
    role: 'EMERGENCY',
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
      'Residential plot in Savar, bought 2019. Khatian is attached; mutation is still pending at the land office.',
    reference: 'Khatian No. 1234, Mouza Savar',
    locationHint: 'Steel almirah, top shelf — green folder',
    notes: 'Mutation application submitted in November 2026.',
    status: 'NEEDS_EVIDENCE',
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-15T10:00:00Z',
  },
  {
    id: 'rec-jiban-bima',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'INSURANCE',
    title: 'Jiban Bima life policy',
    description:
      'Term life insurance policy with Jiban Bima Corporation. Premium paid yearly; nominee is Sharmin Rahman.',
    reference: 'Policy No. JB-2021-88412',
    locationHint: 'Steel almirah, middle shelf — blue folder',
    status: 'COMPLETE',
    createdAt: '2026-12-01T10:30:00Z',
    updatedAt: '2026-12-10T10:30:00Z',
  },
  {
    id: 'rec-dps',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'FINANCIAL',
    title: 'DPS account — monthly savings',
    description:
      '10-year DPS (Deposit Pension Scheme) with a scheduled bank. Monthly instalment auto-debited.',
    reference: 'DPS A/C 0099-4412',
    locationHint: 'Bank app on owner phone; paper slip in green folder',
    status: 'COMPLETE',
    createdAt: '2026-12-02T11:00:00Z',
    updatedAt: '2026-12-12T11:00:00Z',
  },
  {
    id: 'rec-nid',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'IDENTITY',
    title: 'National ID (NID) — Arif Rahman',
    description: 'National identity card. Copy kept for land, bank and insurance work.',
    reference: 'NID (copy on file)',
    locationHint: 'Wallet + scanned copy in vault',
    status: 'COMPLETE',
    createdAt: '2026-12-02T11:30:00Z',
    updatedAt: '2026-12-12T11:30:00Z',
  },
  {
    id: 'rec-bank-current',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'FINANCIAL',
    title: 'Current account — salary & bills',
    description:
      'Main current account used for salary credit and monthly bills. Cheque book in the almirah.',
    reference: 'A/C 1102-7788',
    locationHint: 'Cheque book in steel almirah',
    status: 'REVIEW_NEEDED',
    createdAt: '2026-12-05T12:00:00Z',
    updatedAt: '2026-12-20T12:00:00Z',
  },
  {
    id: 'rec-will-note',
    familyId: DEMO_FAMILY_ID,
    createdBy: DEMO_OWNER_ID,
    category: 'INSTRUCTIONS',
    title: 'Family instructions — private note',
    description:
      'Private instructions for the family: who to call first, where the keys are, and what to do in the first 24 hours. Only the owner can open this record in the demo.',
    reference: 'Private',
    locationHint: 'Sealed envelope in steel almirah',
    status: 'COMPLETE',
    createdAt: '2026-12-06T12:00:00Z',
    updatedAt: '2026-12-06T12:00:00Z',
  },
];

// ---------------------------------------------------------------------------
// Evidence documents (F4)
// ---------------------------------------------------------------------------

export const DEMO_DOCUMENTS: EvidenceDocument[] = [
  {
    id: 'doc-khatian',
    recordId: 'rec-savar-plot',
    filename: 'Khatian_Savar_Plot.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 184320,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-05T09:00:00Z',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-jiban-policy',
    recordId: 'rec-jiban-bima',
    filename: 'Jiban_Bima_Policy_JB-2021-88412.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 241664,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-06T09:00:00Z',
    expiryDate: '2027-06-30',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-dps-slip',
    recordId: 'rec-dps',
    filename: 'DPS_Statement_Dec2026.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 98304,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-12T09:00:00Z',
    reviewStatus: 'UPLOADED',
  },
  {
    id: 'doc-nid-copy',
    recordId: 'rec-nid',
    filename: 'NID_Copy_Arif.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 122880,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-12T09:30:00Z',
    reviewStatus: 'REVIEWED',
  },
  {
    id: 'doc-bank-statement',
    recordId: 'rec-bank-current',
    filename: 'Bank_Statement_Nov2026.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 155648,
    uploadedBy: DEMO_OWNER_ID,
    uploadedAt: '2026-12-20T09:00:00Z',
    reviewStatus: 'NEEDS_REVIEW',
  },
];

// ---------------------------------------------------------------------------
// Permissions (F5) — Tanvir deliberately has NO grant on Jiban Bima or the
// private instructions record, so the live permission-denial demo works.
// ---------------------------------------------------------------------------

export const DEMO_PERMISSIONS: Permission[] = [
  {
    id: 'perm-1',
    recordId: 'rec-savar-plot',
    memberId: 'm-tanvir',
    memberName: 'Tanvir Rahman',
    actions: ['VIEW'],
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'perm-2',
    recordId: 'rec-savar-plot',
    memberId: 'm-sharmin',
    memberName: 'Sharmin Rahman',
    actions: ['VIEW', 'UPLOAD'],
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'perm-3',
    recordId: 'rec-jiban-bima',
    memberId: 'm-sharmin',
    memberName: 'Sharmin Rahman',
    actions: ['VIEW', 'DOWNLOAD'],
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-10T09:00:00Z',
    expiresAt: '2027-12-31',
  },
  {
    id: 'perm-4',
    recordId: 'rec-dps',
    memberId: 'm-tanvir',
    memberName: 'Tanvir Rahman',
    actions: ['VIEW'],
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-11T09:00:00Z',
  },
  {
    id: 'perm-5',
    recordId: 'rec-nid',
    memberId: 'm-tanvir',
    memberName: 'Tanvir Rahman',
    actions: ['VIEW'],
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-11T09:00:00Z',
  },
  {
    id: 'perm-6',
    recordId: 'rec-bank-current',
    memberId: 'm-sharmin',
    memberName: 'Sharmin Rahman',
    actions: ['VIEW'],
    grantedBy: DEMO_OWNER_ID,
    grantedAt: '2026-12-12T09:00:00Z',
  },
];

export const DEMO_ACCESS_REQUESTS: AccessRequest[] = [];

// ---------------------------------------------------------------------------
// Action Center scenarios & tasks (F8)
// ---------------------------------------------------------------------------

export const DEMO_SCENARIOS: Scenario[] = [
  {
    id: 'UNAVAILABLE',
    titleEn: 'Owner temporarily unavailable',
    titleBn: 'মালিক সাময়িক অনুপস্থিত',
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
    titleEn: 'Death of the owner',
    titleBn: 'মালিকের মৃত্যু',
    descriptionEn: 'The hardest scenario. Work through it slowly, in order, with the people the owner trusted.',
    descriptionBn: 'সবচেয়ে কঠিন পরিস্থিতি। ধীরে ধীরে, ক্রমানুসারে, মালিকের বিশ্বস্ত মানুষদের সঙ্গে এগোন।',
  },
];

export const DEMO_TASKS: ActionTask[] = [
  {
    id: 'task-u1',
    scenarioId: 'UNAVAILABLE',
    titleEn: 'Call the emergency contact',
    titleBn: 'জরুরি যোগাযোগের নম্বরে কল করুন',
    detailEn: 'Let Karim Uddin know the owner is unreachable.',
    detailBn: 'করিম উদ্দিনকে জানান মালিকের সঙ্গে যোগাযোগ হচ্ছে না।',
    assigneeId: 'm-tanvir',
    assigneeName: 'Tanvir Rahman',
    status: 'DONE',
  },
  {
    id: 'task-u2',
    scenarioId: 'UNAVAILABLE',
    titleEn: 'Find the Savar plot khatian',
    titleBn: 'সাভার প্লটের খতিয়ান খুঁজুন',
    detailEn: 'Open the land record on the Evidence Map and check the attached khatian.',
    detailBn: 'এভিডেন্স ম্যাপে জমির রেকর্ড খুলে খতিয়ান দেখুন।',
    assigneeId: 'm-sharmin',
    assigneeName: 'Sharmin Rahman',
    status: 'DOING',
  },
  {
    id: 'task-u3',
    scenarioId: 'UNAVAILABLE',
    titleEn: 'Check the DPS instalment date',
    titleBn: 'ডিপিএস কিস্তির তারিখ দেখুন',
    detailEn: 'Confirm the next DPS debit date so no instalment is missed.',
    detailBn: 'পরের ডিপিএস কিস্তির তারিখ নিশ্চিত করুন।',
    assigneeId: 'm-tanvir',
    assigneeName: 'Tanvir Rahman',
    status: 'TODO',
  },
  {
    id: 'task-h1',
    scenarioId: 'HOSPITAL',
    titleEn: 'Take the NID copy to the hospital',
    titleBn: 'এনআইডির কপি হাসপাতালে নিন',
    detailEn: 'Admission usually needs an identity document.',
    detailBn: 'ভর্তির সময় পরিচয়পত্র লাগে।',
    assigneeId: 'm-sharmin',
    assigneeName: 'Sharmin Rahman',
    status: 'TODO',
  },
  {
    id: 'task-h2',
    scenarioId: 'HOSPITAL',
    titleEn: 'Call Jiban Bima for the claim process',
    titleBn: 'ক্লেইমের জন্য জীবন বীমায় কল করুন',
    detailEn: 'Ask which documents the hospital needs for the claim.',
    detailBn: 'ক্লেইমের জন্য হাসপাতালের কোন কাগজ লাগবে জিজ্ঞেস করুন।',
    assigneeId: 'm-tanvir',
    assigneeName: 'Tanvir Rahman',
    status: 'TODO',
  },
  {
    id: 'task-h3',
    scenarioId: 'HOSPITAL',
    titleEn: 'Inform the emergency contact',
    titleBn: 'জরুরি যোগাযোগকে জানান',
    detailEn: 'Karim Uddin should know which hospital and ward.',
    detailBn: 'করিম উদ্দিনকে হাসপাতাল ও ওয়ার্ড জানান।',
    assigneeId: 'm-sharmin',
    assigneeName: 'Sharmin Rahman',
    status: 'TODO',
  },
  {
    id: 'task-d1',
    scenarioId: 'DEATH',
    titleEn: 'Collect the death certificate',
    titleBn: 'মৃত্যু সনদ সংগ্রহ করুন',
    detailEn: 'Needed for insurance claims and land office work.',
    detailBn: 'বীমা ক্লেইম ও ভূমি অফিসের কাজে লাগবে।',
    assigneeId: 'm-sharmin',
    assigneeName: 'Sharmin Rahman',
    status: 'TODO',
  },
  {
    id: 'task-d2',
    scenarioId: 'DEATH',
    titleEn: 'Open the Jiban Bima policy record',
    titleBn: 'জীবন বীমা পলিসির রেকর্ড খুলুন',
    detailEn: 'Sharmin is the nominee. The policy number is on the record.',
    detailBn: 'শারমিন নমিনি। পলিসি নম্বর রেকর্ডে আছে।',
    assigneeId: 'm-sharmin',
    assigneeName: 'Sharmin Rahman',
    status: 'TODO',
  },
  {
    id: 'task-d3',
    scenarioId: 'DEATH',
    titleEn: 'Complete the mutation for the Savar plot',
    titleBn: 'সাভার প্লটের মিউটেশন শেষ করুন',
    detailEn: 'Mutation is still pending — the khatian is attached to the record.',
    detailBn: 'মিউটেশন এখনো বাকি — খতিয়ান রেকর্ডে সংযুক্ত আছে।',
    assigneeId: 'm-tanvir',
    assigneeName: 'Tanvir Rahman',
    status: 'TODO',
  },
  {
    id: 'task-d4',
    scenarioId: 'DEATH',
    titleEn: 'Read the private family instructions',
    titleBn: 'পারিবারিক নির্দেশনা পড়ুন',
    detailEn: 'Only the owner can open this record. Request access if needed.',
    detailBn: 'এই রেকর্ড শুধু মালিক খুলতে পারেন। দরকার হলে অ্যাক্সেস চান।',
    assigneeId: 'm-tanvir',
    assigneeName: 'Tanvir Rahman',
    status: 'TODO',
  },
];

// ---------------------------------------------------------------------------
// Audit trail seed + notifications (F10, F18)
// ---------------------------------------------------------------------------

export const DEMO_AUDIT: AuditEntry[] = [
  {
    id: 'audit-1',
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'GRANT_PERMISSION',
    resourceType: 'record',
    resourceId: 'rec-jiban-bima',
    resourceTitle: 'Jiban Bima life policy',
    outcome: 'ALLOWED',
    detail: 'VIEW + DOWNLOAD granted to Sharmin Rahman',
    timestamp: '2026-12-10T09:00:00Z',
  },
  {
    id: 'audit-2',
    actorId: 'u-tanvir',
    actorName: 'Tanvir Rahman',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-savar-plot',
    resourceTitle: 'Savar plot — 8.5 decimal',
    outcome: 'ALLOWED',
    timestamp: '2026-12-14T15:20:00Z',
  },
  {
    id: 'audit-3',
    actorId: 'u-tanvir',
    actorName: 'Tanvir Rahman',
    action: 'VIEW_RECORD',
    resourceType: 'record',
    resourceId: 'rec-jiban-bima',
    resourceTitle: 'Jiban Bima life policy',
    outcome: 'DENIED',
    detail: 'No VIEW grant for this record',
    timestamp: '2026-12-14T15:22:00Z',
  },
  {
    id: 'audit-4',
    actorId: DEMO_OWNER_ID,
    actorName: 'Arif Rahman',
    action: 'UPLOAD_DOCUMENT',
    resourceType: 'document',
    resourceId: 'doc-bank-statement',
    resourceTitle: 'Bank_Statement_Nov2026.pdf',
    outcome: 'ALLOWED',
    timestamp: '2026-12-20T09:00:00Z',
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    kind: 'PERMISSION_CHANGE',
    titleEn: 'Sharmin can now download the Jiban Bima policy',
    titleBn: 'শারমিন এখন জীবন বীমা পলিসি ডাউনলোড করতে পারবেন',
    bodyEn: 'Arif granted VIEW + DOWNLOAD on the Jiban Bima life policy.',
    bodyBn: 'আরিফ জীবন বীমা পলিসিতে VIEW + DOWNLOAD অনুমতি দিয়েছেন।',
    read: false,
    createdAt: '2026-12-10T09:00:00Z',
    linkScreen: 'permissions',
  },
  {
    id: 'notif-2',
    kind: 'EXPIRY_REMINDER',
    titleEn: 'Bank statement needs review',
    titleBn: 'ব্যাংক স্টেটমেন্ট পর্যালোচনা দরকার',
    bodyEn: 'The November statement was uploaded but not reviewed yet.',
    bodyBn: 'নভেম্বরের স্টেটমেন্ট আপলোড হয়েছে, পর্যালোচনা হয়নি।',
    read: false,
    createdAt: '2026-12-20T09:00:00Z',
    linkScreen: 'vault',
  },
  {
    id: 'notif-3',
    kind: 'INVITATION',
    titleEn: 'Karim Uddin was invited as emergency contact',
    titleBn: 'করিম উদ্দিনকে জরুরি যোগাযোগ হিসেবে আমন্ত্রণ জানানো হয়েছে',
    bodyEn: 'He will receive notifications only — no record access.',
    bodyBn: 'তিনি শুধু নোটিফিকেশন পাবেন — রেকর্ডে অ্যাক্সেস পাবেন না।',
    read: true,
    createdAt: '2026-12-20T09:00:00Z',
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

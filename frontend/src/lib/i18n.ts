// AMANA — UI strings, English + Bangla.
// Record content (titles, descriptions) is data and stays as stored;
// this file covers chrome, labels and guidance text only.
// Copy follows the live AMANA app (the design Md chose).

import { Lang } from './types';

export type DictKey =
  | 'tagline'
  | 'heroTitle'
  | 'heroSub'
  | 'enterDemo'
  | 'startLive'
  | 'guidedTour'
  | 'navMap'
  | 'navRecords'
  | 'navVault'
  | 'navFamily'
  | 'navReadiness'
  | 'navActions'
  | 'navAi'
  | 'navActivity'
  | 'navSettings'
  | 'navDashboard'
  | 'dashboard'
  | 'readiness'
  | 'records'
  | 'vault'
  | 'family'
  | 'permissions'
  | 'actionCenter'
  | 'aiAssistant'
  | 'activity'
  | 'settings'
  | 'signIn'
  | 'signOut'
  | 'demoMode'
  | 'liveMode'
  | 'demoBadgeHint'
  | 'search'
  | 'addRecord'
  | 'upload'
  | 'download'
  | 'revoke'
  | 'grant'
  | 'requestAccess'
  | 'askAi'
  | 'aiPlaceholder'
  | 'notFound'
  | 'loading'
  | 'save'
  | 'cancel'
  | 'delete'
  | 'edit'
  | 'view'
  | 'gapsOnly'
  | 'allRecords'
  | 'checkIn'
  | 'resetDemo';

const EN: Record<DictKey, string> = {
  tagline: 'The Family Operating System',
  heroTitle: 'If you are unavailable, can your family find everything?',
  heroSub:
    "AMANA is your family's operating system — it does not just store documents. It shows what a family owns, where the evidence is, who may see each record, what is still missing, and what to do next — from land khatian to Jiban Bima, in Bangla and English.",
  enterDemo: 'Enter the demo',
  startLive: 'Start my family',
  guidedTour: '5-minute guided tour',
  navMap: 'Evidence Map',
  navRecords: 'Records',
  navVault: 'Document Vault',
  navFamily: 'Family & Access',
  navReadiness: 'Inventory completeness',
  navActions: 'Action Center',
  navAi: 'AI Assistant',
  navActivity: 'Activity',
  navSettings: 'Settings',
  navDashboard: 'Dashboard',
  dashboard: 'Dashboard',
  readiness: 'Inventory completeness',
  records: 'Records',
  vault: 'Document Vault',
  family: 'Family & Access',
  permissions: 'Permissions',
  actionCenter: 'Action Center',
  aiAssistant: 'AI Assistant',
  activity: 'Activity',
  settings: 'Settings',
  signIn: 'Sign in',
  signOut: 'Sign out',
  demoMode: 'DEMO MODE',
  liveMode: 'LIVE',
  demoBadgeHint: 'Synthetic family · tap to switch',
  search: 'Search records…',
  addRecord: 'Add record',
  upload: 'Upload',
  download: 'Download',
  revoke: 'Revoke',
  grant: 'Grant access',
  requestAccess: 'Request access',
  askAi: 'Ask AMANA',
  aiPlaceholder: 'Ask about your records… e.g. Where is the land document?',
  notFound: 'I could not find that in the records you are allowed to see.',
  loading: 'Loading…',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  view: 'View',
  gapsOnly: 'Gaps only',
  allRecords: 'All records',
  checkIn: 'Check in',
  resetDemo: 'Reset demo data',
};

const BN: Record<DictKey, string> = {
  tagline: 'ফ্যামিলি অপারেটিং সিস্টেম',
  heroTitle: 'আপনি না থাকলে, পরিবার কি সব খুঁজে পাবে?',
  heroSub:
    'AMANA শুধু কাগজপত্র জমা রাখে না। পরিবারের কী আছে, প্রমাণ কোথায়, প্রতিটি রেকর্ড কে দেখতে পারবে, কী এখনো বাকি, আর এরপর কী করতে হবে — জমির খতিয়ান থেকে জীবন বীমা পর্যন্ত, বাংলায় ও ইংরেজিতে।',
  enterDemo: 'ডেমোতে ঢুকুন',
  startLive: 'আমার পরিবার শুরু করুন',
  guidedTour: '৫ মিনিটের গাইডেড ট্যুর',
  navMap: 'এভিডেন্স ম্যাপ',
  navRecords: 'রেকর্ড',
  navVault: 'ডকুমেন্ট ভল্ট',
  navFamily: 'পরিবার ও অ্যাক্সেস',
  navReadiness: 'তালিকার পূর্ণতা',
  navActions: 'অ্যাকশন সেন্টার',
  navAi: 'এআই সহকারী',
  navActivity: 'কার্যকলাপ',
  navSettings: 'সেটিংস',
  navDashboard: 'ড্যাশবোর্ড',
  dashboard: 'ড্যাশবোর্ড',
  readiness: 'তালিকার পূর্ণতা',
  records: 'রেকর্ড',
  vault: 'ডকুমেন্ট ভল্ট',
  family: 'পরিবার ও অ্যাক্সেস',
  permissions: 'অনুমতি',
  actionCenter: 'অ্যাকশন সেন্টার',
  aiAssistant: 'এআই সহকারী',
  activity: 'কার্যকলাপ',
  settings: 'সেটিংস',
  signIn: 'সাইন ইন',
  signOut: 'সাইন আউট',
  demoMode: 'ডেমো মোড',
  liveMode: 'লাইভ',
  demoBadgeHint: 'সিনথেটিক পরিবার · বদলাতে চাপ দিন',
  search: 'রেকর্ড খুঁজুন…',
  addRecord: 'রেকর্ড যোগ করুন',
  upload: 'আপলোড',
  download: 'ডাউনলোড',
  revoke: 'বাতিল',
  grant: 'অ্যাক্সেস দিন',
  requestAccess: 'অ্যাক্সেস চান',
  askAi: 'AMANA-কে জিজ্ঞেস করুন',
  aiPlaceholder: 'আপনার রেকর্ড সম্পর্কে জিজ্ঞেস করুন… যেমন: জমির কাগজ কোথায়?',
  notFound: 'আপনাকে দেখার অনুমতি দেওয়া রেকর্ডে এটা খুঁজে পাইনি।',
  loading: 'লোড হচ্ছে…',
  save: 'সংরক্ষণ',
  cancel: 'বাতিল',
  delete: 'মুছুন',
  edit: 'সম্পাদনা',
  view: 'দেখুন',
  gapsOnly: 'শুধু ফাঁক',
  allRecords: 'সব রেকর্ড',
  checkIn: 'চেক-ইন',
  resetDemo: 'ডেমো ডেটা রিসেট',
};

export function t(lang: Lang, key: DictKey): string {
  return (lang === 'bn' ? BN : EN)[key];
}

export const CATEGORY_LABELS: Record<string, { en: string; bn: string; hintEn: string; hintBn: string }> = {
  LAND: { en: 'Land & Property', bn: 'জমি ও সম্পত্তি', hintEn: 'Khatian, mutation, deed', hintBn: 'খতিয়ান, মিউটেশন, দলিল' },
  FINANCIAL: { en: 'Financial References', bn: 'আর্থিক তথ্য', hintEn: 'Bank, DPS — reference only, never passwords', hintBn: 'ব্যাংক, ডিপিএস — শুধু রেফারেন্স, কখনো পাসওয়ার্ড নয়' },
  DEBT: { en: 'Debts & Loans', bn: 'ঋণ', hintEn: 'Home loan, EMI, receivables', hintBn: 'বাড়ির লোন, ইএমআই, পাওনা' },
  INSURANCE: { en: 'Insurance', bn: 'বিমা', hintEn: 'Jiban Bima, health cover', hintBn: 'জীবন বিমা, স্বাস্থ্য বীমা' },
  IDENTITY: { en: 'Identity & Legal', bn: 'পরিচয় ও আইনি', hintEn: 'NID, passport, certificates', hintBn: 'এনআইডি, পাসপোর্ট, সনদ' },
  CONTACTS: { en: 'Important Contacts', bn: 'গুরুত্বপূর্ণ যোগাযোগ', hintEn: 'Lawyer, bank RM, doctor', hintBn: 'আইনজীবী, ব্যাংক আরএম, ডাক্তার' },
  INSTRUCTIONS: { en: 'Personal Instructions', bn: 'ব্যক্তিগত নির্দেশনা', hintEn: 'First steps if you are unavailable', hintBn: 'আপনি অনুপস্থিত থাকলে প্রথম ধাপ' },
};

export const STATUS_LABELS: Record<string, { en: string; bn: string }> = {
  COMPLETE: { en: 'Complete', bn: 'সম্পূর্ণ' },
  NEEDS_EVIDENCE: { en: 'Needs evidence', bn: 'প্রমাণ দরকার' },
  REVIEW_NEEDED: { en: 'Needs review', bn: 'রিভিউ দরকার' },
  OUTDATED: { en: 'Outdated', bn: 'মেয়াদ শেষ' },
  MISSING: { en: 'Missing', bn: 'নেই' },
  LOCKED: { en: 'Locked', bn: 'লক করা' },
};

export function categoryLabel(lang: Lang, category: string): string {
  const entry = CATEGORY_LABELS[category];
  return entry ? (lang === 'bn' ? entry.bn : entry.en) : category;
}

export function categoryHint(lang: Lang, category: string): string {
  const entry = CATEGORY_LABELS[category];
  return entry ? (lang === 'bn' ? entry.hintBn : entry.hintEn) : '';
}

export function statusLabel(lang: Lang, status: string): string {
  const entry = STATUS_LABELS[status];
  return entry ? (lang === 'bn' ? entry.bn : entry.en) : status;
}

// ---------------------------------------------------------------------------
// Guided demo tour — 6 steps, EN + BN (copy from the live app).
// ---------------------------------------------------------------------------

export interface TourStep {
  screen: 'dashboard' | 'map' | 'records' | 'readiness' | 'actions' | 'ai';
  titleEn: string;
  titleBn: string;
  textEn: string;
  textBn: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    screen: 'dashboard',
    titleEn: '1 · The problem in one number',
    titleBn: '১ · সমস্যাটা একটা সংখ্যায়',
    textEn: 'Inventory completeness 0–100 with reasons. Judges see the gap before any feature tour.',
    textBn: 'তালিকার পূর্ণতা ০–১০০, কারণসহ। বিচারকরা ফিচার দেখার আগেই ফাঁকটা দেখতে পান।',
  },
  {
    screen: 'map',
    titleEn: '2 · Evidence Map (60s)',
    titleBn: '২ · এভিডেন্স ম্যাপ (৬০ সেকেন্ড)',
    textEn: 'Category → record → evidence → people. Pulsing amber nodes are gaps. This is the signature.',
    textBn: 'ক্যাটাগরি → রেকর্ড → প্রমাণ → মানুষ। ঝাপসা হলুদ নোড মানেই ফাঁক। এটাই স্বাক্ষর বৈশিষ্ট্য।',
  },
  {
    screen: 'records',
    titleEn: '3 · Permission denial, live (45s)',
    titleBn: '৩ · অনুমতি না থাকলে আটকে যায়, লাইভ (৪৫ সেকেন্ড)',
    textEn: 'Switch person to Tanvir (son), then tap a locked record — the server blocks it and logs the attempt.',
    textBn: 'তানভীর (ছেলে) হয়ে সাইন ইন করুন, তারপর লক করা রেকর্ডে চাপ দিন — সার্ভার আটকে দেবে আর লগ করবে।',
  },
  {
    screen: 'readiness',
    titleEn: '4 · Fix a gap (45s)',
    titleBn: '৪ · একটা ফাঁক ঠিক করুন (৪৫ সেকেন্ড)',
    textEn: 'Every reason has a Fix button. Upload the missing mutation evidence and watch the score move.',
    textBn: 'প্রতিটি কারণের সঙ্গে Fix বোতাম আছে। বাকি মিউটেশনের প্রমাণ আপলোড করুন, স্কোর বাড়তে দেখুন।',
  },
  {
    screen: 'actions',
    titleEn: '5 · Action Center (45s)',
    titleBn: '৫ · অ্যাকশন সেন্টার (৪৫ সেকেন্ড)',
    textEn: "Hospitalisation checklist with assignees — the 'what next' no vault gives.",
    textBn: 'হাসপাতালে ভর্তির চেকলিস্ট, দায়িত্বপ্রাপ্তসহ — “এরপর কী” যা কোনো ভল্ট দেয় না।',
  },
  {
    screen: 'ai',
    titleEn: '6 · AI with sources (45s)',
    titleBn: '৬ · উৎসসহ এআই (৪৫ সেকেন্ড)',
    textEn: "Ask 'Where is the land document?' — answer plus source link, only from permitted records. Try Bangla voice.",
    textBn: 'জিজ্ঞেস করুন “জমির দলিল কোথায় আছে?” — উত্তর আর উৎসের লিঙ্ক, শুধু অনুমোদিত রেকর্ড থেকে। বাংলা কণ্ঠে চেষ্টা করুন।',
  },
];

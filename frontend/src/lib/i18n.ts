// AMANA — UI strings, English + Bangla.
// Record content (titles, descriptions) is data and stays as stored;
// this file covers chrome, labels and guidance text only.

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
    'AMANA does not just store documents. It shows what a family owns, where the evidence is, who may see each record, what is still missing, and what to do next — from land khatian to Jiban Bima, in Bangla and English.',
  enterDemo: 'Enter the demo',
  startLive: 'Start my family',
  guidedTour: '5-minute guided tour',
  navMap: 'Evidence Map',
  navRecords: 'Records',
  navVault: 'Document Vault',
  navFamily: 'Family & Access',
  navReadiness: 'Readiness',
  navActions: 'Action Center',
  navAi: 'AI Assistant',
  navActivity: 'Activity',
  navSettings: 'Settings',
  navDashboard: 'Dashboard',
  dashboard: 'Dashboard',
  readiness: 'Family Readiness',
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
  heroTitle: 'আপনি অনুপস্থিত থাকলে, আপনার পরিবার কি সবকিছু খুঁজে পাবে?',
  heroSub:
    'AMANA শুধু কাগজপত্র জমা রাখে না। পরিবারের কী আছে, প্রমাণ কোথায়, প্রতিটি রেকর্ড কে দেখতে পারবে, কী এখনো বাকি, আর এরপর কী করতে হবে — জমির খতিয়ান থেকে জীবন বীমা পর্যন্ত, বাংলায় ও ইংরেজিতে।',
  enterDemo: 'ডেমোতে ঢুকুন',
  startLive: 'আমার পরিবার শুরু করুন',
  guidedTour: '৫ মিনিটের গাইডেড ট্যুর',
  navMap: 'এভিডেন্স ম্যাপ',
  navRecords: 'রেকর্ড',
  navVault: 'ডকুমেন্ট ভল্ট',
  navFamily: 'পরিবার ও অ্যাক্সেস',
  navReadiness: 'প্রস্তুতি',
  navActions: 'অ্যাকশন সেন্টার',
  navAi: 'এআই সহকারী',
  navActivity: 'কার্যকলাপ',
  navSettings: 'সেটিংস',
  navDashboard: 'ড্যাশবোর্ড',
  dashboard: 'ড্যাশবোর্ড',
  readiness: 'পারিবারিক প্রস্তুতি',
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
  demoBadgeHint: 'কৃত্রিম পরিবার · বদলাতে ট্যাপ করুন',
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

export const CATEGORY_LABELS: Record<string, { en: string; bn: string }> = {
  LAND: { en: 'Land & Property', bn: 'জমি ও সম্পত্তি' },
  FINANCIAL: { en: 'Financial', bn: 'আর্থিক' },
  DEBT: { en: 'Debts & Receivables', bn: 'ঋণ ও পাওনা' },
  INSURANCE: { en: 'Insurance', bn: 'বীমা' },
  IDENTITY: { en: 'Identity & Legal', bn: 'পরিচয় ও আইনি' },
  CONTACTS: { en: 'Important Contacts', bn: 'গুরুত্বপূর্ণ যোগাযোগ' },
  INSTRUCTIONS: { en: 'Personal Instructions', bn: 'ব্যক্তিগত নির্দেশনা' },
};

export const STATUS_LABELS: Record<string, { en: string; bn: string }> = {
  COMPLETE: { en: 'Complete', bn: 'সম্পূর্ণ' },
  NEEDS_EVIDENCE: { en: 'Needs evidence', bn: 'প্রমাণ দরকার' },
  REVIEW_NEEDED: { en: 'Review needed', bn: 'পর্যালোচনা দরকার' },
  OUTDATED: { en: 'Outdated', bn: 'পুরনো' },
  MISSING: { en: 'Missing', bn: 'নেই' },
};

export function categoryLabel(lang: Lang, category: string): string {
  const entry = CATEGORY_LABELS[category];
  return entry ? (lang === 'bn' ? entry.bn : entry.en) : category;
}

export function statusLabel(lang: Lang, status: string): string {
  const entry = STATUS_LABELS[status];
  return entry ? (lang === 'bn' ? entry.bn : entry.en) : status;
}

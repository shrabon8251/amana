// AMANA — shared domain types.
// These types are the contract between the frontend and the Spring Boot
// backend. Every method in src/lib/api.ts uses exactly these shapes, and
// API_CONTRACT.md documents the matching HTTP endpoints.
//
// Two frontend-only additions exist because the live app shows them and
// the contract does not (yet) define them:
//   - Record.locked / EvidenceDocument.title / RecordComment — the app
//     masks locked records (title hidden) and shows document titles and
//     family comments; the backend contract has no endpoints for comments
//     yet, so those calls are Demo-only until the contract gains them.
//   - Record.institution — sent on create/update; a contract backend
//     ignores the unknown field until it adopts it.

export type AppMode = 'demo' | 'live';
export type Theme = 'light' | 'dark';
export type Lang = 'en' | 'bn';

// ---------------------------------------------------------------------------
// Users, family, invitations
// ---------------------------------------------------------------------------

export type MemberRole = 'OWNER' | 'FAMILY' | 'EMERGENCY' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: MemberRole;
  language: Lang;
  /** Check-in interval in days (default 7). */
  checkInIntervalDays?: number;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  relationship: string; // e.g. "Wife", "Son", "Sister"
  role: MemberRole;
  status: 'ACTIVE' | 'INVITED' | 'REMOVED';
  language?: Lang;
  invitedAt: string;
}

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Invitation {
  id: string;
  email: string;
  name: string;
  relationship: string;
  role: MemberRole;
  status: InvitationStatus;
  invitedBy: string;
  invitedAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  /** Notification consent only — never implies record access. */
  notifyConsent: boolean;
}

// ---------------------------------------------------------------------------
// Records & evidence
// ---------------------------------------------------------------------------

export type RecordCategory =
  | 'LAND'
  | 'FINANCIAL'
  | 'DEBT'
  | 'INSURANCE'
  | 'IDENTITY'
  | 'CONTACTS'
  | 'INSTRUCTIONS';

export const RECORD_CATEGORIES: RecordCategory[] = [
  'LAND',
  'FINANCIAL',
  'DEBT',
  'INSURANCE',
  'IDENTITY',
  'CONTACTS',
  'INSTRUCTIONS',
];

export type RecordStatus =
  | 'COMPLETE'
  | 'NEEDS_EVIDENCE'
  | 'REVIEW_NEEDED'
  | 'OUTDATED'
  | 'MISSING';

export interface Record {
  id: string;
  familyId: string;
  createdBy: string;
  category: RecordCategory;
  title: string;
  description: string;
  /** Institution / reference, e.g. bank name, insurer, land office. */
  reference?: string;
  /** Institution name, e.g. "Dutch-Bangla Bank", "Savar Sub-Registry". */
  institution?: string;
  /** Where the physical original lives, e.g. "Steel almirah, top shelf". */
  locationHint?: string;
  privateByChoice?: boolean;
  notes?: string;
  status: RecordStatus;
  /**
   * True when this record exists but the signed-in user has no VIEW grant.
   * The title and description are hidden — only the locked shell is shown.
   * Set by the Demo service (masked rows); a contract backend never sends it.
   */
  locked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRecordInput {
  category: RecordCategory;
  title: string;
  description: string;
  reference?: string;
  institution?: string;
  locationHint?: string;
  privateByChoice?: boolean;
  notes?: string;
}

export type UpdateRecordInput = Partial<CreateRecordInput> & {
  status?: RecordStatus;
};

export type DocumentStatus = 'UPLOADED' | 'REVIEWED' | 'NEEDS_REVIEW' | 'EXPIRED';

export interface EvidenceDocument {
  id: string;
  /** Null when the file is in the vault but not linked to a record yet. */
  recordId: string | null;
  /** Display title, e.g. "Registered deed scan (8841/2019)". */
  title?: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
  /** Renewal / expiry date when relevant (insurance, passport, NID). */
  expiryDate?: string;
  reviewStatus: DocumentStatus;
  /** In Live mode the backend serves the file after an authorization check. */
  downloadUrl?: string;
}

export interface UploadDocumentInput {
  title?: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  expiryDate?: string;
}

/** Family comment on a record (Demo-only until the backend contract gains it). */
export interface RecordComment {
  id: string;
  recordId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Permissions (F5 — record-level, backend-enforced)
// ---------------------------------------------------------------------------

export type PermissionAction =
  | 'VIEW'
  | 'UPLOAD'
  | 'EDIT'
  | 'DOWNLOAD'
  | 'MANAGE_ACCESS';

export const PERMISSION_ACTIONS: PermissionAction[] = [
  'VIEW',
  'UPLOAD',
  'EDIT',
  'DOWNLOAD',
  'MANAGE_ACCESS',
];

export interface Permission {
  id: string;
  recordId: string;
  memberId: string;
  memberName: string;
  actions: PermissionAction[];
  grantedBy: string;
  grantedAt: string;
  /** Optional expiry — after this date the grant stops working. */
  expiresAt?: string;
  revokedAt?: string;
}

export interface GrantPermissionInput {
  recordId: string;
  memberId: string;
  actions: PermissionAction[];
  expiresAt?: string;
}

// ---------------------------------------------------------------------------
// Access requests (Flow D — human review, never auto-release)
// ---------------------------------------------------------------------------

export type AccessRequestStatus = 'PENDING' | 'APPROVED' | 'DENIED';

export interface AccessRequest {
  id: string;
  recordId: string;
  recordTitle: string;
  requesterId: string;
  requesterName: string;
  reason: string;
  status: AccessRequestStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  /** Time-limited grant created when approved. */
  grantExpiresAt?: string;
  /** Grant length the owner chose when approving (hours). */
  grantHours?: number;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Readiness (F7 — 40% coverage + 30% evidence + 15% contacts + 15% access)
// ---------------------------------------------------------------------------

export interface ReadinessReason {
  code: string;
  messageEn: string;
  messageBn: string;
  /** What to do to fix it, as a screen key the UI can link to. */
  fixTarget: 'records' | 'vault' | 'family' | 'permissions' | 'readiness';
  /** When set, the Fix button opens this record instead of the screen. */
  fixRecordId?: string;
  fixLabelEn: string;
  fixLabelBn: string;
}

export interface ReadinessResult {
  score: number; // 0–100
  coverage: number;
  evidence: number;
  contacts: number;
  accessFreshness: number;
  reasons: ReadinessReason[];
}

// ---------------------------------------------------------------------------
// Action Center (F8)
// ---------------------------------------------------------------------------

export type ScenarioId = 'UNAVAILABLE' | 'HOSPITAL' | 'DEATH';

export interface Scenario {
  id: ScenarioId;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
}

export type TaskStatus = 'TODO' | 'DOING' | 'DONE';

export interface ActionTask {
  id: string;
  scenarioId: ScenarioId;
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
  assigneeId?: string;
  assigneeName?: string;
  status: TaskStatus;
  dueDate?: string;
  notes?: string;
}

export interface Checklist {
  scenario: Scenario;
  tasks: ActionTask[];
  progress: number; // 0–100
}

// ---------------------------------------------------------------------------
// AI Assistant (F9 — permission-aware, source-grounded)
// ---------------------------------------------------------------------------

export interface AiSource {
  recordId: string;
  recordTitle: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: AiSource[];
  createdAt: string;
}

export interface AiConversation {
  id: string;
  title: string;
  messages: AiMessage[];
  updatedAt: string;
}

export interface AiAnswer {
  conversationId: string;
  answer: string;
  sources: AiSource[];
  /** True when the assistant found nothing it may show. */
  notFound: boolean;
  /** How many permitted records were searched (shown as "Searched N …"). */
  searchedCount?: number;
}

// ---------------------------------------------------------------------------
// Audit trail (F10) & notifications (F18)
// ---------------------------------------------------------------------------

export type AuditOutcome = 'ALLOWED' | 'DENIED' | 'INFO';

export interface AuditEntry {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  resourceTitle?: string;
  outcome: AuditOutcome;
  detail?: string;
  timestamp: string;
}

export type NotificationKind =
  | 'INVITATION'
  | 'ACCESS_REQUEST'
  | 'PERMISSION_CHANGE'
  | 'EXPIRY_REMINDER'
  | 'CHECKIN_REMINDER';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  read: boolean;
  createdAt: string;
  linkScreen?: string;
}

// ---------------------------------------------------------------------------
// Check-in (F17 — reminder + grace period + human review, never auto-release)
// ---------------------------------------------------------------------------

export interface CheckInStatus {
  lastCheckInAt?: string;
  nextReminderAt?: string;
  state: 'OK' | 'REMINDER_SENT' | 'GRACE_PERIOD' | 'HUMAN_REVIEW';
  noteEn: string;
  noteBn: string;
}

// ---------------------------------------------------------------------------
// Auth payloads
// ---------------------------------------------------------------------------

export interface AuthSession {
  token: string;
  user: User;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// ---------------------------------------------------------------------------
// API error shape — the backend returns { message } on failure.
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

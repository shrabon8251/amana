// AMANA — Demo-mode service (DEMO MODE ONLY).
//
// Implements the exact same `AmanaApi` interface as the HTTP client, but
// keeps state in memory, seeded from src/lib/demo-data.ts. AI can also
// use the local backend when both the browser and API are on localhost.
// The frontend never knows which implementation it is talking to — the
// store picks this one in Demo mode and HttpAmanaApi in Live mode.
//
// Rules this file enforces (the same rules the Spring Boot backend must
// enforce — see API_CONTRACT.md):
//   - A family member sees ONLY records with a live VIEW grant (owner sees all).
//   - Locked records are listed MASKED (title hidden) so the user can see
//     that something exists and request access — never the real title.
//   - The record's creator may always view their own record.
//   - Download needs DOWNLOAD, upload needs UPLOAD, edit needs EDIT.
//   - Every denied attempt is written to the audit trail.
//   - The AI assistant only searches records the current user may VIEW.
//   - Emergency contacts get notifications, never record access.
//   - Demo OTP is 1234 — accepted here only, never in Live mode.
//   - reset() restores the seed (one-click demo reset).
//
// Extra operations the live app has but the backend contract does not (yet)
// define — comments, add/delete task, load-scenario template, link document,
// simulate missed check-in — are implemented here for Demo mode. The HTTP
// client throws a clear 501 for them until the contract gains endpoints.

import { AmanaApi, getApiBaseUrl } from './api';
import { computeReadiness } from './readiness';
import {
  AccessRequest,
  AccessRequestStatus,
  AiAnswer,
  AiConversation,
  AiMessage,
  ApiError,
  AppNotification,
  AuditEntry,
  CheckInStatus,
  Checklist,
  CreateRecordInput,
  EmergencyContact,
  EvidenceDocument,
  FamilyMember,
  GrantPermissionInput,
  Invitation,
  Permission,
  PermissionAction,
  ReadinessResult,
  Record,
  RecordComment,
  Scenario,
  ScenarioId,
  TaskStatus,
  UpdateRecordInput,
  UploadDocumentInput,
  User,
} from './types';
import {
  DEMO_ACCESS_REQUESTS,
  DEMO_AUDIT,
  DEMO_CHECKIN,
  DEMO_DOCUMENTS,
  DEMO_EMERGENCY_CONTACTS,
  DEMO_FAMILY_ID,
  DEMO_INVITATIONS,
  DEMO_MEMBERS,
  DEMO_NOTIFICATIONS,
  DEMO_OTP,
  DEMO_PERMISSIONS,
  DEMO_RECORDS,
  DEMO_SCENARIOS,
  DEMO_TASKS,
  DEMO_USERS,
} from './demo-data';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

const HAS_BANGLA = /[\u0980-\u09FF]/;

function maskLocked(rec: Record): Record {
  return {
    ...rec,
    title: '',
    description: '',
    reference: undefined,
    institution: undefined,
    locationHint: undefined,
    notes: undefined,
    privateByChoice: undefined,
    locked: true,
  };
}

export class DemoAmanaApi implements AmanaApi {
  private actorId: string;
  private records: Record[];
  private documents: EvidenceDocument[];
  private members: FamilyMember[];
  private permissions: Permission[];
  private invitations: Invitation[];
  private emergencyContacts: EmergencyContact[];
  private accessRequests: AccessRequest[];
  private tasks: Checklist['tasks'];
  private audit: AuditEntry[];
  private notifications: AppNotification[];
  private checkInState: CheckInStatus;
  private conversations: AiConversation[];
  private comments: RecordComment[];
  private profilePatch: Partial<User>;

  constructor(actorId: string) {
    this.actorId = actorId;
    this.records = clone(DEMO_RECORDS);
    this.documents = clone(DEMO_DOCUMENTS);
    this.members = clone(DEMO_MEMBERS);
    this.permissions = clone(DEMO_PERMISSIONS);
    this.invitations = clone(DEMO_INVITATIONS);
    this.emergencyContacts = clone(DEMO_EMERGENCY_CONTACTS);
    this.accessRequests = clone(DEMO_ACCESS_REQUESTS);
    this.tasks = clone(DEMO_TASKS);
    this.audit = clone(DEMO_AUDIT);
    this.notifications = clone(DEMO_NOTIFICATIONS);
    this.checkInState = clone(DEMO_CHECKIN);
    this.conversations = [];
    this.comments = [];
    this.profilePatch = {};
  }

  /** One-click demo reset — restores the seeded family. */
  reset(): void {
    const fresh = new DemoAmanaApi(this.actorId);
    Object.assign(this, fresh);
  }

  /** Switch the signed-in persona (owner / family member). */
  setActor(actorId: string): void {
    this.actorId = actorId;
  }

  getActorId(): string {
    return this.actorId;
  }

  // -- helpers ---------------------------------------------------------------

  private get actor(): User {
    const found = DEMO_USERS.find((u) => u.id === this.actorId);
    if (!found) throw new ApiError(401, 'No demo persona selected.');
    return { ...found, createdAt: '2026-12-01T09:00:00Z', ...this.profilePatch };
  }

  private get isOwner(): boolean {
    return this.actor.role === 'OWNER';
  }

  private memberIdFor(userId: string): string | undefined {
    return this.members.find((m) => m.userId === userId)?.id;
  }

  private livePermission(recordId: string, action: PermissionAction): boolean {
    if (this.isOwner) return true;
    const rec = this.records.find((r) => r.id === recordId);
    // The creator may always view (and manage) their own record.
    if (rec && rec.createdBy === this.actorId) return true;
    const memberId = this.memberIdFor(this.actorId);
    if (!memberId) return false;
    const now = nowIso();
    return this.permissions.some(
      (p) =>
        p.recordId === recordId &&
        p.memberId === memberId &&
        p.actions.includes(action) &&
        !p.revokedAt &&
        (!p.expiresAt || p.expiresAt >= now.slice(0, 10)),
    );
  }

  private log(
    action: string,
    resourceType: string,
    outcome: 'ALLOWED' | 'DENIED' | 'INFO',
    resourceId?: string,
    resourceTitle?: string,
    detail?: string,
  ): void {
    this.audit.unshift({
      id: uid('audit'),
      actorId: this.actorId,
      actorName: this.actor.name,
      action,
      resourceType,
      resourceId,
      resourceTitle,
      outcome,
      detail,
      timestamp: nowIso(),
    });
  }

  private deny(
    action: string,
    resourceType: string,
    resourceId: string,
    resourceTitle: string,
    detail: string,
  ): never {
    this.log(action, resourceType, 'DENIED', resourceId, resourceTitle, detail);
    throw new ApiError(403, detail);
  }

  private visibleRecords(): Record[] {
    if (this.isOwner) return this.records;
    return this.records.filter((r) => this.livePermission(r.id, 'VIEW'));
  }

  /** Visible records plus locked ones, masked — the list never hides that
   *  a locked record exists, but never reveals its title either. */
  private listedRecords(): Record[] {
    if (this.isOwner) return this.records;
    return this.records.map((r) =>
      this.livePermission(r.id, 'VIEW') ? r : maskLocked(r),
    );
  }

  // -- Auth (demo only) -------------------------------------------------------

  async register(): Promise<{ user: User; token: string }> {
    throw new ApiError(400, 'Registration is disabled in Demo mode. Use Live mode to create a real account.');
  }

  async login(): Promise<{ user: User; token: string }> {
    throw new ApiError(400, 'Password login is disabled in Demo mode. Pick a persona and enter the demo OTP (1234).');
  }

  async requestOtp(identifier: string): Promise<{ sentTo: string }> {
    // Demo mode has no SMS/email — the OTP is shown on the sign-in screen.
    return { sentTo: identifier };
  }

  async verifyOtp(identifier: string, otp: string): Promise<{ user: User; token: string }> {
    if (otp !== DEMO_OTP) {
      throw new ApiError(401, 'Wrong code. Use the demo code 1234.');
    }
    const user = DEMO_USERS.find((u) => u.email === identifier || u.id === identifier);
    if (!user) throw new ApiError(404, 'Unknown demo persona.');
    this.actorId = user.id;
    this.log('SIGN_IN', 'session', 'ALLOWED', undefined, user.name, 'Demo sign-in with OTP');
    return { user: { ...user, createdAt: '2026-12-01T09:00:00Z' }, token: `demo-${user.id}` };
  }

  async getProfile(): Promise<User> {
    return this.actor;
  }

  async updateProfile(patch: Partial<User>): Promise<User> {
    this.profilePatch = { ...this.profilePatch, ...patch };
    return this.actor;
  }

  async logout(): Promise<void> {
    return;
  }

  // -- Family & invitations -----------------------------------------------------

  async listFamily(): Promise<FamilyMember[]> {
    return clone(this.members);
  }

  async inviteMember(input: {
    email: string;
    name: string;
    relationship: string;
    role: 'FAMILY' | 'EMERGENCY';
  }): Promise<Invitation> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can invite family.');
    const inv: Invitation = {
      id: uid('inv'),
      ...input,
      status: 'PENDING',
      invitedBy: this.actorId,
      invitedAt: nowIso(),
    };
    this.invitations.unshift(inv);
    this.log('INVITE_MEMBER', 'invitation', 'ALLOWED', inv.id, inv.name);
    return clone(inv);
  }

  async listInvitations(): Promise<Invitation[]> {
    return clone(this.invitations);
  }

  async respondInvitation(id: string, accept: boolean): Promise<Invitation> {
    const inv = this.invitations.find((i) => i.id === id);
    if (!inv) throw new ApiError(404, 'Invitation not found.');
    inv.status = accept ? 'ACCEPTED' : 'REJECTED';
    if (accept) {
      const member = this.members.find((m) => m.email === inv.email);
      if (member) {
        member.status = 'ACTIVE';
      } else {
        this.members.push({
          id: uid('m'),
          userId: uid('u'),
          name: inv.name,
          email: inv.email,
          relationship: inv.relationship,
          role: inv.role,
          status: 'ACTIVE',
          invitedAt: inv.invitedAt,
        });
      }
    }
    this.log('RESPOND_INVITATION', 'invitation', 'ALLOWED', id, inv.name, accept ? 'Accepted' : 'Rejected');
    return clone(inv);
  }

  async removeMember(id: string): Promise<void> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can remove members.');
    const member = this.members.find((m) => m.id === id);
    if (!member) throw new ApiError(404, 'Member not found.');
    member.status = 'REMOVED';
    this.log('REMOVE_MEMBER', 'member', 'ALLOWED', id, member.name);
  }

  async listEmergencyContacts(): Promise<EmergencyContact[]> {
    return clone(this.emergencyContacts);
  }

  async addEmergencyContact(input: {
    name: string;
    phone: string;
    email?: string;
    relationship: string;
  }): Promise<EmergencyContact> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can add emergency contacts.');
    const contact: EmergencyContact = {
      id: uid('ec'),
      ...input,
      notifyConsent: true,
    };
    this.emergencyContacts.push(contact);
    this.log('ADD_EMERGENCY_CONTACT', 'contact', 'ALLOWED', contact.id, contact.name);
    return clone(contact);
  }

  // -- Records --------------------------------------------------------------------

  async listRecords(params?: { category?: string; status?: string }): Promise<Record[]> {
    let list = this.listedRecords();
    if (params?.category) list = list.filter((r) => r.category === params.category);
    if (params?.status) list = list.filter((r) => r.status === params.status);
    return clone(list);
  }

  async getRecord(id: string): Promise<Record> {
    const rec = this.records.find((r) => r.id === id);
    if (!rec) throw new ApiError(404, 'Record not found.');
    if (!this.livePermission(id, 'VIEW')) {
      return this.deny('VIEW_RECORD', 'record', id, rec.title, 'No VIEW grant for this record.');
    }
    this.log('VIEW_RECORD', 'record', 'ALLOWED', id, rec.title);
    return clone(rec);
  }

  async createRecord(input: CreateRecordInput): Promise<Record> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can create records.');
    const rec: Record = {
      id: uid('rec'),
      familyId: DEMO_FAMILY_ID,
      createdBy: this.actorId,
      ...input,
      status: 'NEEDS_EVIDENCE',
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    this.records.push(rec);
    this.log('CREATE_RECORD', 'record', 'ALLOWED', rec.id, rec.title);
    return clone(rec);
  }

  async updateRecord(id: string, patch: UpdateRecordInput): Promise<Record> {
    const rec = this.records.find((r) => r.id === id);
    if (!rec) throw new ApiError(404, 'Record not found.');
    if (!this.livePermission(id, 'EDIT')) {
      return this.deny('EDIT_RECORD', 'record', id, rec.title, 'No EDIT grant for this record.');
    }
    if (patch.privateByChoice !== undefined && !this.isOwner) {
      throw new ApiError(403, 'Only the owner can set the privacy preference.');
    }
    Object.assign(rec, patch, { updatedAt: nowIso() });
    this.log('EDIT_RECORD', 'record', 'ALLOWED', id, rec.title);
    return clone(rec);
  }

  async deleteRecord(id: string): Promise<void> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can delete records.');
    const idx = this.records.findIndex((r) => r.id === id);
    if (idx === -1) throw new ApiError(404, 'Record not found.');
    const [removed] = this.records.splice(idx, 1);
    this.documents = this.documents.filter((d) => d.recordId !== id);
    this.permissions = this.permissions.filter((p) => p.recordId !== id);
    this.log('DELETE_RECORD', 'record', 'ALLOWED', id, removed.title);
  }

  async listComments(recordId: string): Promise<RecordComment[]> {
    if (!this.livePermission(recordId, 'VIEW')) {
      throw new ApiError(403, 'No VIEW grant for this record.');
    }
    return clone(this.comments.filter((c) => c.recordId === recordId));
  }

  async addComment(recordId: string, text: string): Promise<RecordComment> {
    if (!this.livePermission(recordId, 'VIEW')) {
      throw new ApiError(403, 'No VIEW grant for this record.');
    }
    const comment: RecordComment = {
      id: uid('cmt'),
      recordId,
      authorId: this.actorId,
      authorName: this.actor.name,
      text: text.trim(),
      createdAt: nowIso(),
    };
    this.comments.push(comment);
    this.log('ADD_COMMENT', 'record', 'ALLOWED', recordId, undefined, text.slice(0, 60));
    return clone(comment);
  }

  // -- Evidence / Vault --------------------------------------------------------------

  async listDocuments(recordId?: string): Promise<EvidenceDocument[]> {
    const docs = recordId
      ? this.documents.filter((d) => d.recordId === recordId)
      : this.documents;
    // A member only sees documents of records they may VIEW. Unlinked
    // documents (recordId null) are visible to the owner only.
    const visible = docs.filter(
      (d) => this.isOwner || (d.recordId !== null && this.livePermission(d.recordId, 'VIEW')),
    );
    return clone(visible);
  }

  async uploadDocument(
    recordId: string,
    file: File,
    meta: UploadDocumentInput,
  ): Promise<EvidenceDocument> {
    const rec = this.records.find((r) => r.id === recordId);
    if (!rec) throw new ApiError(404, 'Record not found.');
    if (!this.livePermission(recordId, 'UPLOAD')) {
      return this.deny('UPLOAD_DOCUMENT', 'record', recordId, rec.title, 'No UPLOAD grant for this record.');
    }
    const doc: EvidenceDocument = {
      id: uid('doc'),
      recordId,
      title: meta.title || meta.filename || file.name,
      filename: meta.filename || file.name,
      mimeType: meta.mimeType || file.type || 'application/octet-stream',
      sizeBytes: meta.sizeBytes || file.size,
      uploadedBy: this.actorId,
      uploadedAt: nowIso(),
      expiryDate: meta.expiryDate,
      reviewStatus: 'UPLOADED',
    };
    this.documents.push(doc);
    rec.status = rec.status === 'NEEDS_EVIDENCE' ? 'REVIEW_NEEDED' : rec.status;
    rec.updatedAt = nowIso();
    this.log('UPLOAD_DOCUMENT', 'document', 'ALLOWED', doc.id, doc.filename);
    return clone(doc);
  }

  async getDocument(id: string): Promise<EvidenceDocument> {
    const doc = this.documents.find((d) => d.id === id);
    if (!doc) throw new ApiError(404, 'Document not found.');
    if (doc.recordId !== null && !this.livePermission(doc.recordId, 'VIEW')) {
      return this.deny('VIEW_DOCUMENT', 'document', id, doc.filename, 'No VIEW grant for this document.');
    }
    if (doc.recordId === null && !this.isOwner) {
      return this.deny('VIEW_DOCUMENT', 'document', id, doc.filename, 'Only the owner sees unlinked documents.');
    }
    return clone(doc);
  }

  async downloadDocument(id: string): Promise<Blob> {
    const doc = this.documents.find((d) => d.id === id);
    if (!doc) throw new ApiError(404, 'Document not found.');
    if (doc.recordId === null) {
      if (!this.isOwner) {
        return this.deny('DOWNLOAD_DOCUMENT', 'document', id, doc.filename, 'Only the owner may download unlinked documents.');
      }
    } else if (!this.livePermission(doc.recordId, 'DOWNLOAD')) {
      return this.deny('DOWNLOAD_DOCUMENT', 'document', id, doc.filename, 'No DOWNLOAD grant for this document.');
    }
    this.log('DOWNLOAD_DOCUMENT', 'document', 'ALLOWED', id, doc.filename);
    // Demo files are metadata only — return a clearly-labelled stand-in.
    const text = `AMANA demo document (synthetic data — not a real file)\n\nFile: ${doc.filename}\nRecord: ${doc.recordId ?? 'not linked'}\nUploaded: ${doc.uploadedAt}\n\nIn Live mode the backend streams the real file after an authorization check.`;
    return new Blob([text], { type: 'text/plain' });
  }

  async deleteDocument(id: string): Promise<void> {
    const doc = this.documents.find((d) => d.id === id);
    if (!doc) throw new ApiError(404, 'Document not found.');
    if (doc.recordId !== null && !this.livePermission(doc.recordId, 'EDIT')) {
      return this.deny('DELETE_DOCUMENT', 'document', id, doc.filename, 'No EDIT grant for this document.');
    }
    if (doc.recordId === null && !this.isOwner) {
      return this.deny('DELETE_DOCUMENT', 'document', id, doc.filename, 'Only the owner may delete unlinked documents.');
    }
    this.documents = this.documents.filter((d) => d.id !== id);
    this.log('DELETE_DOCUMENT', 'document', 'ALLOWED', id, doc.filename);
  }

  async linkDocument(id: string, recordId: string): Promise<EvidenceDocument> {
    const doc = this.documents.find((d) => d.id === id);
    if (!doc) throw new ApiError(404, 'Document not found.');
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can link documents.');
    const rec = this.records.find((r) => r.id === recordId);
    if (!rec) throw new ApiError(404, 'Record not found.');
    doc.recordId = recordId;
    this.log('LINK_DOCUMENT', 'document', 'ALLOWED', id, doc.filename, `Linked to ${rec.title}`);
    return clone(doc);
  }

  // -- Permissions -----------------------------------------------------------------------

  async listPermissions(recordId?: string): Promise<Permission[]> {
    if (!this.isOwner) {
      // A member sees only their own grants.
      const memberId = this.memberIdFor(this.actorId);
      return clone(
        this.permissions.filter(
          (p) => p.memberId === memberId && (!recordId || p.recordId === recordId),
        ),
      );
    }
    return clone(
      this.permissions.filter((p) => !recordId || p.recordId === recordId),
    );
  }

  async grantPermission(input: GrantPermissionInput): Promise<Permission> {
    const canManage = this.isOwner || this.livePermission(input.recordId, 'MANAGE_ACCESS');
    if (!canManage) throw new ApiError(403, 'Only the owner or a MANAGE_ACCESS holder can grant permissions.');
    const member = this.members.find((m) => m.id === input.memberId);
    if (!member) throw new ApiError(404, 'Member not found.');
    const rec = this.records.find((r) => r.id === input.recordId);
    if (!rec) throw new ApiError(404, 'Record not found.');
    // Replace any existing live grant for this member+record.
    this.permissions = this.permissions.filter(
      (p) => !(p.recordId === input.recordId && p.memberId === input.memberId && !p.revokedAt),
    );
    const perm: Permission = {
      id: uid('perm'),
      recordId: input.recordId,
      memberId: input.memberId,
      memberName: member.name,
      actions: input.actions,
      grantedBy: this.actorId,
      grantedAt: nowIso(),
      expiresAt: input.expiresAt,
    };
    this.permissions.push(perm);
    this.log('GRANT_PERMISSION', 'record', 'ALLOWED', rec.id, rec.title, `${input.actions.join('+')} → ${member.name}`);
    return clone(perm);
  }

  async revokePermission(id: string): Promise<Permission> {
    const perm = this.permissions.find((p) => p.id === id);
    if (!perm) throw new ApiError(404, 'Permission not found.');
    if (!this.isOwner && !this.livePermission(perm.recordId, 'MANAGE_ACCESS')) {
      throw new ApiError(403, 'Only the owner or a MANAGE_ACCESS holder can revoke permissions.');
    }
    perm.revokedAt = nowIso();
    this.log('REVOKE_PERMISSION', 'permission', 'ALLOWED', id, perm.memberName);
    return clone(perm);
  }

  // -- Access requests ----------------------------------------------------------------------

  async listAccessRequests(): Promise<AccessRequest[]> {
    if (this.isOwner) return clone(this.accessRequests);
    return clone(this.accessRequests.filter((r) => r.requesterId === this.actorId));
  }

  async requestAccess(recordId: string, reason: string): Promise<AccessRequest> {
    const rec = this.records.find((r) => r.id === recordId);
    if (!rec) throw new ApiError(404, 'Record not found.');
    const req: AccessRequest = {
      id: uid('ar'),
      recordId,
      recordTitle: rec.title,
      requesterId: this.actorId,
      requesterName: this.actor.name,
      reason,
      status: 'PENDING',
      createdAt: nowIso(),
    };
    this.accessRequests.unshift(req);
    this.log('REQUEST_ACCESS', 'record', 'INFO', recordId, rec.title, reason);
    return clone(req);
  }

  async reviewAccessRequest(
    id: string,
    decision: AccessRequestStatus,
    grantHours = 72,
  ): Promise<AccessRequest> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can review access requests.');
    const req = this.accessRequests.find((r) => r.id === id);
    if (!req) throw new ApiError(404, 'Access request not found.');
    req.status = decision;
    req.reviewedBy = this.actorId;
    req.reviewedAt = nowIso();
    if (decision === 'APPROVED') {
      // Time-limited VIEW grant — human review, never automatic.
      req.grantHours = grantHours;
      const until = new Date(Date.now() + grantHours * 60 * 60 * 1000);
      req.grantExpiresAt = until.toISOString().slice(0, 10);
      const requesterMember = this.members.find((m) => m.userId === req.requesterId);
      if (requesterMember) {
        this.permissions.push({
          id: uid('perm'),
          recordId: req.recordId,
          memberId: requesterMember.id,
          memberName: requesterMember.name,
          actions: ['VIEW'],
          grantedBy: this.actorId,
          grantedAt: nowIso(),
          expiresAt: req.grantExpiresAt,
        });
      }
    }
    this.log('REVIEW_ACCESS_REQUEST', 'record', 'ALLOWED', req.recordId, req.recordTitle, decision);
    return clone(req);
  }

  // -- Readiness --------------------------------------------------------------------------------

  async getReadiness(): Promise<ReadinessResult> {
    return computeReadiness({
      records: this.records,
      documents: this.documents,
      members: this.members,
      permissions: this.permissions,
    });
  }

  // -- Action Center -------------------------------------------------------------------------------

  async listScenarios(): Promise<Scenario[]> {
    return clone(DEMO_SCENARIOS);
  }

  async getChecklist(scenarioId: string): Promise<Checklist> {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) throw new ApiError(404, 'Scenario not found.');
    const tasks = this.tasks.filter((t) => t.scenarioId === scenarioId);
    const done = tasks.filter((t) => t.status === 'DONE').length;
    return {
      scenario: clone(scenario),
      tasks: clone(tasks),
      progress: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
    };
  }

  async updateTask(
    scenarioId: string,
    taskId: string,
    patch: { status?: TaskStatus; assigneeId?: string; notes?: string },
  ): Promise<Checklist> {
    const task = this.tasks.find((t) => t.id === taskId && t.scenarioId === scenarioId);
    if (!task) throw new ApiError(404, 'Task not found.');
    Object.assign(task, patch);
    if (patch.assigneeId) {
      const member = this.members.find((m) => m.id === patch.assigneeId);
      task.assigneeName = member?.name;
    }
    this.log('COMPLETE_TASK', 'task', 'ALLOWED', taskId, task.titleEn, patch.status ?? '');
    return this.getChecklist(scenarioId);
  }

  async createTask(
    scenarioId: ScenarioId,
    input: { titleEn: string; titleBn?: string; detailEn?: string; detailBn?: string; assigneeId?: string; dueDate?: string },
  ): Promise<Checklist> {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) throw new ApiError(404, 'Scenario not found.');
    const member = input.assigneeId
      ? this.members.find((m) => m.id === input.assigneeId)
      : undefined;
    this.tasks.push({
      id: uid('task'),
      scenarioId,
      titleEn: input.titleEn,
      titleBn: input.titleBn ?? input.titleEn,
      detailEn: input.detailEn ?? '',
      detailBn: input.detailBn ?? input.detailEn ?? '',
      assigneeId: input.assigneeId,
      assigneeName: member?.name,
      status: 'TODO',
      dueDate: input.dueDate,
    });
    this.log('CREATE_TASK', 'task', 'ALLOWED', scenarioId, input.titleEn);
    return this.getChecklist(scenarioId);
  }

  async deleteTask(scenarioId: string, taskId: string): Promise<Checklist> {
    const idx = this.tasks.findIndex((t) => t.id === taskId && t.scenarioId === scenarioId);
    if (idx === -1) throw new ApiError(404, 'Task not found.');
    const [removed] = this.tasks.splice(idx, 1);
    this.log('DELETE_TASK', 'task', 'ALLOWED', taskId, removed.titleEn);
    return this.getChecklist(scenarioId);
  }

  async loadScenarioTemplate(scenarioId: string): Promise<Checklist> {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) throw new ApiError(404, 'Scenario not found.');
    if (this.tasks.some((t) => t.scenarioId === scenarioId)) {
      return this.getChecklist(scenarioId);
    }
    const fresh = new DemoAmanaApi(this.actorId);
    const template = fresh.tasks.filter((t) => t.scenarioId === scenarioId);
    this.tasks.push(...template);
    this.log('LOAD_SCENARIO', 'task', 'ALLOWED', scenarioId, scenario.titleEn);
    return this.getChecklist(scenarioId);
  }

  // -- AI Assistant -------------------------------------------------------------------------------

  private async askLocalGroq(question: string, visible: Record[]) {
    const localHosts = ['localhost', '127.0.0.1'];
    try {
      const backend = new URL(getApiBaseUrl());
      if (window.location.protocol !== 'http:' || !localHosts.includes(window.location.hostname)
          || backend.protocol !== 'http:' || !localHosts.includes(backend.hostname)) return null;

      // Use only the built-in synthetic fixture for cloud context. Local edits,
      // uploads and newly created records stay in the browser.
      const visibleIds = new Set(visible.map((record) => record.id));
      const isDefinition = /^\s*what (?:is|are) (?:an?\s+)/i.test(question)
        || /(?:কাকে বলে|কী\s*[?।]?$)/.test(question);
      const commonWords = new Set(['what', 'the', 'for', 'and', 'about', 'my', 'our', 'is', 'reference', 'number']);
      const tokens = (question.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
        .filter((word) => word.length > 2 && !commonWords.has(word));
      const matches = isDefinition ? [] : DEMO_RECORDS.filter((record) => visibleIds.has(record.id))
        .map((record) => {
          const hay = [record.title, record.description, record.category, record.reference, record.institution]
            .join(' ').toLowerCase();
          return { record, hits: tokens.filter((word) => hay.includes(word)).length };
        })
        .filter(({ hits }) => hits > 0)
        .sort((a, b) => b.hits - a.hits);
      const top = matches.filter(({ hits }) => hits === matches[0]?.hits).slice(0, 3);
      const response = await fetch(new URL('/api/ai/demo-chat', backend), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        signal: AbortSignal.timeout(7000),
        body: JSON.stringify({
          question,
          records: top.map(({ record }) => {
            const files = DEMO_DOCUMENTS.filter((doc) => doc.recordId === record.id).map((doc) => doc.title ?? doc.filename);
            return [record.title, record.description, record.reference && `Reference: ${record.reference}`,
              files.length > 0 && `Evidence: ${files.join(', ')}`].filter(Boolean).join('\n');
          }),
        }),
      });
      if (!response.ok) return null;
      const result = await response.json();
      if (typeof result?.answer !== 'string' || !result.answer.trim() || typeof result.notFound !== 'boolean') return null;
      return {
        answer: result.answer as string,
        notFound: result.notFound as boolean,
        sources: result.notFound ? [] : top.map(({ record }) => ({
          recordId: record.id,
          recordTitle: record.title,
        })),
      };
    } catch {
      return null;
    }
  }

  async askAi(question: string, conversationId?: string): Promise<AiAnswer> {
    const bn = HAS_BANGLA.test(question);
    const visible = this.visibleRecords();
    const tokens = question
      .toLowerCase()
      .replace(/[?.,!।]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2);
    const scored = visible
      .map((rec) => {
        const docs = this.documents.filter((d) => d.recordId === rec.id);
        const hay = `${rec.title} ${rec.description} ${rec.category} ${rec.reference ?? ''} ${rec.institution ?? ''} ${docs
          .map((d) => `${d.title ?? ''} ${d.filename}`)
          .join(' ')}`.toLowerCase();
        const hits = tokens.filter((t) => hay.includes(t)).length;
        return { rec, hits };
      })
      .filter((s) => s.hits > 0)
      .sort((a, b) => b.hits - a.hits);
    const asksForCredential = /password|pin|otp|পাসওয়ার্ড|পিন/i.test(question);
    const actorId = this.actorId;
    const online = asksForCredential ? null : await this.askLocalGroq(question, visible);
    if (actorId !== this.actorId) throw new ApiError(409, 'Demo persona changed. Ask again.');

    const convoId = conversationId ?? uid('conv');
    let convo = this.conversations.find((c) => c.id === convoId);
    if (!convo) {
      convo = { id: convoId, title: question.slice(0, 40), messages: [], updatedAt: nowIso() };
      this.conversations.unshift(convo);
    }
    const userMsg: AiMessage = { id: uid('msg'), role: 'user', text: question, createdAt: nowIso() };
    convo.messages.push(userMsg);

    let answer: string;
    let sources: AiAnswer['sources'] = [];
    let notFound = false;
    // Passwords / PINs are never stored — answer that directly, with no source.
    if (asksForCredential) {
      answer = bn
        ? 'AMANA কখনো পাসওয়ার্ড বা পিন সংরক্ষণ করে না — অনুমোদিত কোনো রেকর্ডেই এটা নেই।'
        : 'AMANA never stores passwords or PINs — no permitted record contains one.';
      notFound = true;
    } else if (online) {
      ({ answer, sources, notFound } = online);
    } else if (scored.length === 0) {
      notFound = true;
      answer = bn
        ? 'আমি আপনার অনুমোদিত রেকর্ডে এই বিষয়ে কিছু খুঁজে পাইনি। অন্য কিছু জিজ্ঞেস করুন, অথবা মালিককে রেকর্ডটি শেয়ার করতে বলুন।'
        : 'I could not find anything about this in the records you are allowed to see. Try asking something else, or ask the owner to share the record with you.';
    } else {
      const top = scored.slice(0, 3);
      sources = top.map((s) => ({ recordId: s.rec.id, recordTitle: s.rec.title }));
      const lines = top.map((s) => {
        const docs = this.documents.filter((d) => d.recordId === s.rec.id);
        const docPart = docs.length > 0 ? ` Evidence: ${docs.map((d) => d.title ?? d.filename).join(', ')}.` : ' No evidence is attached yet.';
        return bn
          ? `• ${s.rec.title} — ${s.rec.description}${docPart}`
          : `• ${s.rec.title} — ${s.rec.description}${docPart}`;
      });
      answer = bn
        ? `আপনার অনুমোদিত রেকর্ড থেকে পেয়েছি:\n${lines.join('\n')}`
        : `Here is what I found in the records you are allowed to see:\n${lines.join('\n')}`;
    }
    const asstMsg: AiMessage = {
      id: uid('msg'),
      role: 'assistant',
      text: answer,
      sources: sources.length > 0 ? sources : undefined,
      createdAt: nowIso(),
    };
    convo.messages.push(asstMsg);
    convo.updatedAt = nowIso();
    this.log('ASK_AI', 'ai', 'INFO', undefined, question.slice(0, 60), notFound ? 'Not found' : `Sources: ${sources.map((s) => s.recordTitle).join(', ')}`);
    return { conversationId: convoId, answer, sources, notFound, searchedCount: visible.length };
  }

  async listConversations(): Promise<AiConversation[]> {
    return clone(this.conversations);
  }

  async getConversation(id: string): Promise<AiConversation> {
    const convo = this.conversations.find((c) => c.id === id);
    if (!convo) throw new ApiError(404, 'Conversation not found.');
    return clone(convo);
  }

  // -- Audit & notifications --------------------------------------------------------------------------

  async listAudit(params?: { limit?: number }): Promise<AuditEntry[]> {
    // The owner sees the family audit trail; a member sees only their own.
    const list = this.isOwner
      ? [...this.audit]
      : this.audit.filter((e) => e.actorId === this.actorId);
    return clone(params?.limit ? list.slice(0, params.limit) : list);
  }

  async listNotifications(): Promise<AppNotification[]> {
    return clone(this.notifications);
  }

  async markNotificationRead(id: string): Promise<void> {
    const n = this.notifications.find((x) => x.id === id);
    if (n) n.read = true;
  }

  async markAllNotificationsRead(): Promise<void> {
    this.notifications.forEach((n) => {
      n.read = true;
    });
  }

  // -- Check-in -----------------------------------------------------------------------------------------

  async checkIn(): Promise<CheckInStatus> {
    this.checkInState = {
      ...this.checkInState,
      lastCheckInAt: nowIso(),
      state: 'OK',
      noteEn: 'Checked in just now. A missed check-in only triggers reminders — never an automatic data release.',
      noteBn: 'এইমাত্র চেক-ইন করেছেন। চেক-ইন মিস করলে শুধু রিমাইন্ডার আসে — ডেটা কখনো নিজে থেকে ছেড়ে দেয় না।',
    };
    this.log('CHECK_IN', 'session', 'ALLOWED', undefined, this.actor.name);
    return clone(this.checkInState);
  }

  async getCheckInStatus(): Promise<CheckInStatus> {
    return clone(this.checkInState);
  }

  async simulateMissedCheckin(): Promise<CheckInStatus> {
    this.checkInState = {
      ...this.checkInState,
      state: 'GRACE_PERIOD',
      noteEn: 'Simulated missed check-in (demo): a reminder was sent, the grace period is running, and no data was released. An emergency contact would be notified next — then a human reviews.',
      noteBn: 'ডেমোতে মিস করা চেক-ইন অনুকরণ করা হয়েছে: রিমাইন্ডার গেছে, গ্রেস পিরিয়ড চলছে, কোনো ডেটা ছাড়া হয়নি। এরপর জরুরি যোগাযোগকে জানানো হবে — তারপর একজন মানুষ পর্যালোচনা করবেন।',
    };
    this.log('SIMULATE_MISSED_CHECKIN', 'session', 'INFO', undefined, this.actor.name, 'Demo simulation');
    return clone(this.checkInState);
  }
}

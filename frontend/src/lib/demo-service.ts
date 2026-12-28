// AMANA — Demo-mode service (DEMO MODE ONLY).
//
// Implements the exact same `AmanaApi` interface as the HTTP client, but
// keeps everything in memory, seeded from src/lib/demo-data.ts.
// The frontend never knows which implementation it is talking to — the
// store picks this one in Demo mode and HttpAmanaApi in Live mode.
//
// Rules this file enforces (the same rules the Spring Boot backend must
// enforce — see API_CONTRACT.md):
//   - A family member sees ONLY records with a live VIEW grant (owner sees all).
//   - Download needs DOWNLOAD, upload needs UPLOAD, edit needs EDIT.
//   - Every denied attempt is written to the audit trail.
//   - The AI assistant only searches records the current user may VIEW.
//   - Emergency contacts get notifications, never record access.
//   - Demo OTP is 1234 — accepted here only, never in Live mode.
//   - reset() restores the seed (one-click demo reset).

import { AmanaApi } from './api';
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
  Scenario,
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
    return { ...found, createdAt: '2026-12-01T09:00:00Z' };
  }

  private get isOwner(): boolean {
    return this.actor.role === 'OWNER';
  }

  private memberIdFor(userId: string): string | undefined {
    return this.members.find((m) => m.userId === userId)?.id;
  }

  private livePermission(recordId: string, action: PermissionAction): boolean {
    if (this.isOwner) return true;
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
      throw new ApiError(401, 'Wrong OTP. In Demo mode the OTP is 1234.');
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
    const user = { ...this.actor, ...patch };
    return user;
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
    let list = this.visibleRecords();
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

  // -- Evidence / Vault --------------------------------------------------------------

  async listDocuments(recordId?: string): Promise<EvidenceDocument[]> {
    const docs = recordId
      ? this.documents.filter((d) => d.recordId === recordId)
      : this.documents;
    // A member only sees documents of records they may VIEW.
    const visible = docs.filter((d) => this.livePermission(d.recordId, 'VIEW'));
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
    if (!this.livePermission(doc.recordId, 'VIEW')) {
      return this.deny('VIEW_DOCUMENT', 'document', id, doc.filename, 'No VIEW grant for this document.');
    }
    return clone(doc);
  }

  async downloadDocument(id: string): Promise<Blob> {
    const doc = this.documents.find((d) => d.id === id);
    if (!doc) throw new ApiError(404, 'Document not found.');
    if (!this.livePermission(doc.recordId, 'DOWNLOAD')) {
      return this.deny('DOWNLOAD_DOCUMENT', 'document', id, doc.filename, 'No DOWNLOAD grant for this document.');
    }
    this.log('DOWNLOAD_DOCUMENT', 'document', 'ALLOWED', id, doc.filename);
    // Demo files are metadata only — return a clearly-labelled stand-in.
    const text = `AMANA demo document (synthetic data — not a real file)\n\nFile: ${doc.filename}\nRecord: ${doc.recordId}\nUploaded: ${doc.uploadedAt}\n\nIn Live mode the backend streams the real file after an authorization check.`;
    return new Blob([text], { type: 'text/plain' });
  }

  async deleteDocument(id: string): Promise<void> {
    const doc = this.documents.find((d) => d.id === id);
    if (!doc) throw new ApiError(404, 'Document not found.');
    if (!this.livePermission(doc.recordId, 'EDIT')) {
      return this.deny('DELETE_DOCUMENT', 'document', id, doc.filename, 'No EDIT grant for this document.');
    }
    this.documents = this.documents.filter((d) => d.id !== id);
    this.log('DELETE_DOCUMENT', 'document', 'ALLOWED', id, doc.filename);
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
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can grant permissions.');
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
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can revoke permissions.');
    const perm = this.permissions.find((p) => p.id === id);
    if (!perm) throw new ApiError(404, 'Permission not found.');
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
  ): Promise<AccessRequest> {
    if (!this.isOwner) throw new ApiError(403, 'Only the owner can review access requests.');
    const req = this.accessRequests.find((r) => r.id === id);
    if (!req) throw new ApiError(404, 'Access request not found.');
    req.status = decision;
    req.reviewedBy = this.actorId;
    req.reviewedAt = nowIso();
    if (decision === 'APPROVED') {
      // Time-limited VIEW grant (7 days) — human review, never automatic.
      const until = new Date();
      until.setDate(until.getDate() + 7);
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
    this.log('COMPLETE_TASK', 'task', 'ALLOWED', taskId, task.titleEn, patch.status ?? '');
    return this.getChecklist(scenarioId);
  }

  // -- AI Assistant (permission-aware, demo keyword retrieval) -----------------------------------------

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
        const hay = `${rec.title} ${rec.description} ${rec.category} ${rec.reference ?? ''} ${docs
          .map((d) => d.filename)
          .join(' ')}`.toLowerCase();
        const hits = tokens.filter((t) => hay.includes(t)).length;
        return { rec, hits };
      })
      .filter((s) => s.hits > 0)
      .sort((a, b) => b.hits - a.hits);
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
    if (scored.length === 0) {
      notFound = true;
      answer = bn
        ? 'আমি আপনার অনুমোদিত রেকর্ডে এই বিষয়ে কিছু খুঁজে পাইনি। অন্য কিছু জিজ্ঞেস করুন, অথবা মালিককে রেকর্ডটি শেয়ার করতে বলুন।'
        : 'I could not find anything about this in the records you are allowed to see. Try asking something else, or ask the owner to share the record with you.';
    } else {
      const top = scored.slice(0, 3);
      sources = top.map((s) => ({ recordId: s.rec.id, recordTitle: s.rec.title }));
      const lines = top.map((s) => {
        const docs = this.documents.filter((d) => d.recordId === s.rec.id);
        const docPart = docs.length > 0 ? ` Evidence: ${docs.map((d) => d.filename).join(', ')}.` : ' No evidence is attached yet.';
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
    return { conversationId: convoId, answer, sources, notFound };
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
    const list = [...this.audit];
    return clone(params?.limit ? list.slice(0, params.limit) : list);
  }

  async listNotifications(): Promise<AppNotification[]> {
    return clone(this.notifications);
  }

  async markNotificationRead(id: string): Promise<void> {
    const n = this.notifications.find((x) => x.id === id);
    if (n) n.read = true;
  }

  // -- Check-in -----------------------------------------------------------------------------------------

  async checkIn(): Promise<CheckInStatus> {
    this.checkInState = {
      ...this.checkInState,
      lastCheckInAt: nowIso(),
      state: 'OK',
      noteEn: 'Checked in just now. A missed check-in only triggers reminders — never an automatic data release.',
      noteBn: 'এইমাত্র চেক-ইন করেছেন। চেক-ইন মিস করলে শুধু রিমাইন্ডার আসে — ডেটা কখনো নিজে থেকে ছেড়ে দেওয়া হয় না।',
    };
    this.log('CHECK_IN', 'session', 'ALLOWED', undefined, this.actor.name);
    return clone(this.checkInState);
  }

  async getCheckInStatus(): Promise<CheckInStatus> {
    return clone(this.checkInState);
  }
}

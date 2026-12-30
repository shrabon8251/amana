// AMANA — API layer.
//
// This is the ONLY file in the frontend that calls fetch().
// Every screen and component talks to the backend through the `AmanaApi`
// interface below, so switching between Live mode (HTTP) and Demo mode
// (in-memory, see demo-service.ts) changes one line in the store —
// never the screens.
//
// Base URL: import.meta.env.VITE_API_URL (see .env.example).
// Default: http://localhost:8080. No backend URL is hardcoded here.
// Auth: JWT in the Authorization header. The token is stored in
// localStorage by the store; the API client only reads it via the
// tokenProvider passed to the constructor.
//
// Every method here has exactly one matching endpoint in
// ~/workspace/amana-code/API_CONTRACT.md — except the methods marked
// "Demo-only" below. Those exist in the live app but the contract does
// not (yet) define endpoints for them, so the HTTP client throws a
// clear 501 and the screens gate those controls in Live mode. The Demo
// service implements them fully. See the final alignment report for
// the contract-gap list.

import {
  AccessRequest,
  AccessRequestStatus,
  AiAnswer,
  AiConversation,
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
  LoginInput,
  Permission,
  ReadinessResult,
  Record as AmanaRecord,
  RecordComment,
  RegisterInput,
  Scenario,
  TaskStatus,
  UpdateRecordInput,
  UploadDocumentInput,
  User,
} from './types';

// ---------------------------------------------------------------------------
// The client interface — one method per backend endpoint (plus Demo-only).
// ---------------------------------------------------------------------------

export interface AmanaApi {
  // Auth (UC-01)
  register(input: RegisterInput): Promise<{ user: User; token: string }>;
  login(input: LoginInput): Promise<{ user: User; token: string }>;
  requestOtp(identifier: string): Promise<{ sentTo: string }>;
  verifyOtp(identifier: string, otp: string): Promise<{ user: User; token: string }>;
  getProfile(): Promise<User>;
  updateProfile(patch: Partial<User>): Promise<User>;
  logout(): Promise<void>;

  // Family & invitations (UC-06, UC-11)
  listFamily(): Promise<FamilyMember[]>;
  inviteMember(input: {
    email: string;
    name: string;
    relationship: string;
    role: 'FAMILY' | 'EMERGENCY';
  }): Promise<Invitation>;
  listInvitations(): Promise<Invitation[]>;
  respondInvitation(id: string, accept: boolean): Promise<Invitation>;
  removeMember(id: string): Promise<void>;
  listEmergencyContacts(): Promise<EmergencyContact[]>;
  addEmergencyContact(input: {
    name: string;
    phone: string;
    email?: string;
    relationship: string;
  }): Promise<EmergencyContact>;

  // Records (UC-02)
  listRecords(params?: { category?: string; status?: string }): Promise<AmanaRecord[]>;
  getRecord(id: string): Promise<AmanaRecord>;
  createRecord(input: CreateRecordInput): Promise<AmanaRecord>;
  updateRecord(id: string, patch: UpdateRecordInput): Promise<AmanaRecord>;
  deleteRecord(id: string): Promise<void>;

  // Record comments — Demo-only (no contract endpoint yet).
  listComments(recordId: string): Promise<RecordComment[]>;
  addComment(recordId: string, text: string): Promise<RecordComment>;

  // Evidence / Document Vault (UC-03, UC-12, UC-13)
  listDocuments(recordId?: string): Promise<EvidenceDocument[]>;
  uploadDocument(
    recordId: string,
    file: File,
    meta: UploadDocumentInput,
  ): Promise<EvidenceDocument>;
  getDocument(id: string): Promise<EvidenceDocument>;
  downloadDocument(id: string): Promise<Blob>;
  deleteDocument(id: string): Promise<void>;
  // Link an unlinked vault file to a record — Demo-only (no endpoint yet).
  linkDocument(id: string, recordId: string): Promise<EvidenceDocument>;

  // Permissions (UC-05)
  listPermissions(recordId?: string): Promise<Permission[]>;
  grantPermission(input: GrantPermissionInput): Promise<Permission>;
  revokePermission(id: string): Promise<Permission>;

  // Access requests (UC-14, UC-16)
  listAccessRequests(): Promise<AccessRequest[]>;
  requestAccess(recordId: string, reason: string): Promise<AccessRequest>;
  reviewAccessRequest(
    id: string,
    decision: AccessRequestStatus,
    grantHours?: number,
  ): Promise<AccessRequest>;

  // Readiness (UC-07)
  getReadiness(): Promise<ReadinessResult>;

  // Action Center (UC-08, UC-15)
  listScenarios(): Promise<Scenario[]>;
  getChecklist(scenarioId: string): Promise<Checklist>;
  updateTask(
    scenarioId: string,
    taskId: string,
    patch: { status?: TaskStatus; assigneeId?: string; notes?: string },
  ): Promise<Checklist>;
  // Add / delete task and load-scenario template — Demo-only (no endpoint yet).
  createTask(
    scenarioId: string,
    input: {
      titleEn: string;
      titleBn?: string;
      detailEn?: string;
      detailBn?: string;
      assigneeId?: string;
      dueDate?: string;
    },
  ): Promise<Checklist>;
  deleteTask(scenarioId: string, taskId: string): Promise<Checklist>;
  loadScenarioTemplate(scenarioId: string): Promise<Checklist>;

  // AI Assistant (UC-09)
  askAi(question: string, conversationId?: string): Promise<AiAnswer>;
  listConversations(): Promise<AiConversation[]>;
  getConversation(id: string): Promise<AiConversation>;

  // Audit trail (UC-10) & notifications (F18)
  listAudit(params?: { limit?: number }): Promise<AuditEntry[]>;
  listNotifications(): Promise<AppNotification[]>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(): Promise<void>;

  // Check-in (F17)
  checkIn(): Promise<CheckInStatus>;
  getCheckInStatus(): Promise<CheckInStatus>;
  // Simulate a missed check-in (demo escalation) — Demo-only (no endpoint yet).
  simulateMissedCheckin(): Promise<CheckInStatus>;
}

// ---------------------------------------------------------------------------
// HTTP implementation (Live mode).
// ---------------------------------------------------------------------------

export class HttpAmanaApi implements AmanaApi {
  private baseUrl: string;
  private getToken: () => string | null;

  constructor(baseUrl: string, getToken: () => string | null) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.getToken = getToken;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(options.headers as Record<string, string> | undefined),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, { ...options, headers });
    } catch {
      throw new ApiError(0, 'Backend is not reachable. Is it running?');
    }
    if (res.status === 204) return undefined as T;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(
        res.status,
        (data as { message?: string }).message || `Request failed (${res.status})`,
      );
    }
    return data as T;
  }

  private get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'GET' });
  }

  private post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  private put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
  }

  private del<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' });
  }

  /** Demo-only operations have no contract endpoint yet — fail loudly
   *  instead of silently doing nothing. */
  private notInLive(feature: string): never {
    throw new ApiError(
      501,
      `${feature} is available in Demo mode only — the backend contract has no endpoint for it yet.`,
    );
  }

  // -- Auth ---------------------------------------------------------------
  register(input: RegisterInput) {
    return this.post<{ user: User; token: string }>('/api/auth/register', input);
  }
  login(input: LoginInput) {
    return this.post<{ user: User; token: string }>('/api/auth/login', input);
  }
  requestOtp(identifier: string) {
    return this.post<{ sentTo: string }>('/api/auth/otp/request', { identifier });
  }
  verifyOtp(identifier: string, otp: string) {
    return this.post<{ user: User; token: string }>('/api/auth/otp/verify', {
      identifier,
      otp,
    });
  }
  getProfile() {
    return this.get<User>('/api/auth/me');
  }
  updateProfile(patch: Partial<User>) {
    return this.put<User>('/api/auth/me', patch);
  }
  logout() {
    return this.post<void>('/api/auth/logout');
  }

  // -- Family & invitations -------------------------------------------------
  listFamily() {
    return this.get<FamilyMember[]>('/api/family');
  }
  inviteMember(input: {
    email: string;
    name: string;
    relationship: string;
    role: 'FAMILY' | 'EMERGENCY';
  }) {
    return this.post<Invitation>('/api/family/invitations', input);
  }
  listInvitations() {
    return this.get<Invitation[]>('/api/family/invitations');
  }
  respondInvitation(id: string, accept: boolean) {
    return this.post<Invitation>(`/api/family/invitations/${id}/respond`, {
      accept,
    });
  }
  removeMember(id: string) {
    return this.del<void>(`/api/family/members/${id}`);
  }
  listEmergencyContacts() {
    return this.get<EmergencyContact[]>('/api/family/emergency-contacts');
  }
  addEmergencyContact(input: {
    name: string;
    phone: string;
    email?: string;
    relationship: string;
  }) {
    return this.post<EmergencyContact>('/api/family/emergency-contacts', input);
  }

  // -- Records ---------------------------------------------------------------
  listRecords(params?: { category?: string; status?: string }) {
    const q = new URLSearchParams();
    if (params?.category) q.set('category', params.category);
    if (params?.status) q.set('status', params.status);
    const suffix = q.toString() ? `?${q.toString()}` : '';
    return this.get<AmanaRecord[]>(`/api/records${suffix}`);
  }
  getRecord(id: string) {
    return this.get<AmanaRecord>(`/api/records/${id}`);
  }
  createRecord(input: CreateRecordInput) {
    return this.post<AmanaRecord>('/api/records', input);
  }
  updateRecord(id: string, patch: UpdateRecordInput) {
    return this.put<AmanaRecord>(`/api/records/${id}`, patch);
  }
  deleteRecord(id: string) {
    return this.del<void>(`/api/records/${id}`);
  }

  // -- Record comments (Demo-only) -------------------------------------------
  listComments(): Promise<RecordComment[]> {
    return this.notInLive('Record comments');
  }
  addComment(): Promise<RecordComment> {
    return this.notInLive('Record comments');
  }

  // -- Evidence / Vault -------------------------------------------------------
  listDocuments(recordId?: string) {
    const suffix = recordId ? `?recordId=${encodeURIComponent(recordId)}` : '';
    return this.get<EvidenceDocument[]>(`/api/documents${suffix}`);
  }
  async uploadDocument(
    recordId: string,
    file: File,
    meta: UploadDocumentInput,
  ): Promise<EvidenceDocument> {
    const form = new FormData();
    form.append('file', file);
    if (meta.title) form.append('title', meta.title);
    form.append('filename', meta.filename);
    form.append('mimeType', meta.mimeType);
    form.append('sizeBytes', String(meta.sizeBytes));
    if (meta.expiryDate) form.append('expiryDate', meta.expiryDate);
    return this.request<EvidenceDocument>(
      `/api/records/${recordId}/documents`,
      { method: 'POST', body: form },
    );
  }
  getDocument(id: string) {
    return this.get<EvidenceDocument>(`/api/documents/${id}`);
  }
  async downloadDocument(id: string): Promise<Blob> {
    const token = this.getToken();
    const res = await fetch(`${this.baseUrl}/api/documents/${id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new ApiError(
        res.status,
        (data as { message?: string }).message || 'Download denied.',
      );
    }
    return res.blob();
  }
  deleteDocument(id: string) {
    return this.del<void>(`/api/documents/${id}`);
  }
  linkDocument(): Promise<EvidenceDocument> {
    return this.notInLive('Linking a document to a record');
  }

  // -- Permissions -------------------------------------------------------------
  listPermissions(recordId?: string) {
    const suffix = recordId ? `?recordId=${encodeURIComponent(recordId)}` : '';
    return this.get<Permission[]>(`/api/permissions${suffix}`);
  }
  grantPermission(input: GrantPermissionInput) {
    return this.post<Permission>('/api/permissions', input);
  }
  revokePermission(id: string) {
    return this.post<Permission>(`/api/permissions/${id}/revoke`);
  }

  // -- Access requests ----------------------------------------------------------
  listAccessRequests() {
    return this.get<AccessRequest[]>('/api/access-requests');
  }
  requestAccess(recordId: string, reason: string) {
    return this.post<AccessRequest>('/api/access-requests', { recordId, reason });
  }
  reviewAccessRequest(id: string, decision: AccessRequestStatus, grantHours?: number) {
    return this.post<AccessRequest>(`/api/access-requests/${id}/review`, {
      decision,
      grantHours,
    });
  }

  // -- Readiness ------------------------------------------------------------------
  getReadiness() {
    return this.get<ReadinessResult>('/api/readiness');
  }

  // -- Action Center ----------------------------------------------------------------
  listScenarios() {
    return this.get<Scenario[]>('/api/action-center/scenarios');
  }
  getChecklist(scenarioId: string) {
    return this.get<Checklist>(`/api/action-center/scenarios/${scenarioId}`);
  }
  updateTask(
    scenarioId: string,
    taskId: string,
    patch: { status?: TaskStatus; assigneeId?: string; notes?: string },
  ) {
    return this.put<Checklist>(
      `/api/action-center/scenarios/${scenarioId}/tasks/${taskId}`,
      patch,
    );
  }
  createTask(): Promise<Checklist> {
    return this.notInLive('Adding a task');
  }
  deleteTask(): Promise<Checklist> {
    return this.notInLive('Deleting a task');
  }
  loadScenarioTemplate(): Promise<Checklist> {
    return this.notInLive('Loading a scenario template');
  }

  // -- AI Assistant -------------------------------------------------------------------
  askAi(question: string, conversationId?: string) {
    return this.post<AiAnswer>('/api/ai/chat', { question, conversationId });
  }
  listConversations() {
    return this.get<AiConversation[]>('/api/ai/conversations');
  }
  getConversation(id: string) {
    return this.get<AiConversation>(`/api/ai/conversations/${id}`);
  }

  // -- Audit & notifications -------------------------------------------------------------
  listAudit(params?: { limit?: number }) {
    const suffix = params?.limit ? `?limit=${params.limit}` : '';
    return this.get<AuditEntry[]>(`/api/audit${suffix}`);
  }
  listNotifications() {
    return this.get<AppNotification[]>('/api/notifications');
  }
  markNotificationRead(id: string) {
    return this.post<void>(`/api/notifications/${id}/read`);
  }
  async markAllNotificationsRead(): Promise<void> {
    const notes = await this.listNotifications();
    await Promise.all(notes.filter((n) => !n.read).map((n) => this.markNotificationRead(n.id)));
  }

  // -- Check-in ----------------------------------------------------------------------------
  checkIn() {
    return this.post<CheckInStatus>('/api/check-in');
  }
  getCheckInStatus() {
    return this.get<CheckInStatus>('/api/check-in/status');
  }
  simulateMissedCheckin(): Promise<CheckInStatus> {
    return this.notInLive('Simulating a missed check-in');
  }
}

// ---------------------------------------------------------------------------
// Base URL helper — read once from the environment.
// ---------------------------------------------------------------------------

export function getApiBaseUrl(): string {
  const browserIsLocal = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  return import.meta.env.VITE_API_URL
    || (browserIsLocal ? 'http://localhost:8080' : window.location.origin);
}

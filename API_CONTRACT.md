# AMANA — API Contract (Spring Boot backend)

**Version:** 1.0.0 — 28 December 2026
**Frontend client:** `frontend/src/lib/api.ts` (`AmanaApi` interface + `HttpAmanaApi`)
**Rule:** one endpoint below per client method, same names, same JSON shapes.
If the backend changes a shape, change `api.ts` (and `types.ts`) in the same commit.

## General rules

- **Base URL:** the frontend reads `VITE_API_URL` (default `http://localhost:8080`).
  No backend URL is hardcoded in the frontend.
- **Auth:** `Authorization: Bearer <JWT>` on every endpoint except
  `POST /api/auth/register`, `POST /api/auth/login`,
  `POST /api/auth/otp/request`, `POST /api/auth/otp/verify`.
- **Content type:** `application/json`, except `POST /api/records/{id}/documents`
  (`multipart/form-data`).
- **IDs:** strings (UUIDs recommended). **Dates:** ISO 8601 strings.
- **Error shape (any 4xx/5xx):** `{ "message": "human-readable reason" }`
  - `400` validation error · `401` not signed in / bad OTP · `403` signed in
    but not allowed (this is the permission-denial path — the frontend shows
    "Request access", never the private data) · `404` not found.
- **Permission rule (the most important rule in this document):** the backend
  MUST check record-level permission on every read, download, update and AI
  retrieval. Hiding a button in the frontend is not security. The owner sees
  everything in their family; a family member sees only records with a live
  (not revoked, not expired) grant containing the requested action;
  an emergency contact has NO record access unless explicitly granted.
- **Audit:** every action below that touches a record, document, permission,
  invitation, access request or AI question writes an audit entry
  (`ALLOWED`, `DENIED` or `INFO`) with actor, action, resource and timestamp.
  Denied attempts MUST be logged too.
- **Demo mode never calls this API.** Demo mode runs entirely in-memory
  (`frontend/src/lib/demo-service.ts`). The demo OTP `1234` is accepted by
  the demo service only — the backend must never accept it.

---

## 1. Auth

### POST /api/auth/register
Register a new owner account.
- **Request:** `{ "name": string, "email": string, "phone"?: string, "password": string }`
- **Response 201:** `{ "user": User, "token": string }`
- **Notes:** hash the password (bcrypt/argon2). Never store it in plain text.

### POST /api/auth/login
- **Request:** `{ "email": string, "password": string }`
- **Response 200:** `{ "user": User, "token": string }`
- **Errors:** `401` wrong email/password.

### POST /api/auth/otp/request
Send a one-time code to the given email/phone. OTP verifies login only.
- **Request:** `{ "identifier": string }`
- **Response 200:** `{ "sentTo": string }`
- **Notes:** short-lived OTP, rate-limited, attempt-limited, replay-protected.

### POST /api/auth/otp/verify
- **Request:** `{ "identifier": string, "otp": string }`
- **Response 200:** `{ "user": User, "token": string }`
- **Errors:** `401` wrong/expired OTP.

### GET /api/auth/me
- **Response 200:** `User`

### PUT /api/auth/me
- **Request:** `{ "name"?: string, "phone"?: string, "language"?: "en" | "bn" }`
- **Response 200:** `User`

### POST /api/auth/logout
- **Response 204** (empty). The frontend also clears its stored token.

### User
```json
{
  "id": "u-1",
  "name": "Arif Rahman",
  "email": "arif@example.com",
  "phone": "+880 1712-000001",
  "role": "OWNER",
  "language": "en",
  "createdAt": "2026-12-01T09:00:00Z"
}
```
`role`: `OWNER | FAMILY | EMERGENCY | ADMIN`. `language`: `en | bn`.

---

## 2. Family & invitations

### GET /api/family
List the signed-in user's family members.
- **Response 200:** `FamilyMember[]`

### POST /api/family/invitations
Owner invites a member or emergency contact.
- **Request:** `{ "email": string, "name": string, "relationship": string, "role": "FAMILY" | "EMERGENCY" }`
- **Response 201:** `Invitation`

### GET /api/family/invitations
- **Response 200:** `Invitation[]`

### POST /api/family/invitations/{id}/respond
The invited person accepts or rejects.
- **Request:** `{ "accept": boolean }`
- **Response 200:** `Invitation` (status `ACCEPTED` or `REJECTED`; on accept a `FamilyMember` is created)

### DELETE /api/family/members/{id}
Owner removes a member (soft-remove: `status: "REMOVED"`).
- **Response 204**

### GET /api/family/emergency-contacts
- **Response 200:** `EmergencyContact[]`

### POST /api/family/emergency-contacts
- **Request:** `{ "name": string, "phone": string, "email"?: string, "relationship": string }`
- **Response 201:** `EmergencyContact`
- **Notes:** `notifyConsent: true` means notification only — never record access.

### FamilyMember
```json
{ "id": "m-1", "userId": "u-2", "name": "Sharmin Rahman", "email": "s@example.com",
  "relationship": "Wife", "role": "FAMILY", "status": "ACTIVE", "invitedAt": "2026-12-02T09:00:00Z" }
```

### Invitation
```json
{ "id": "inv-1", "email": "k@example.com", "name": "Karim Uddin", "relationship": "Brother",
  "role": "EMERGENCY", "status": "PENDING", "invitedBy": "u-1", "invitedAt": "2026-12-20T09:00:00Z" }
```

### EmergencyContact
```json
{ "id": "ec-1", "name": "Karim Uddin", "phone": "+880 1812-000004",
  "relationship": "Brother", "notifyConsent": true }
```

---

## 3. Records

### GET /api/records?category=&status=
List records the signed-in user may VIEW (permission-filtered server-side).
- **Query:** `category` (`LAND | FINANCIAL | DEBT | INSURANCE | IDENTITY | CONTACTS | INSTRUCTIONS`), `status` (optional)
- **Response 200:** `Record[]`

### GET /api/records/{id}
- **Response 200:** `Record`
- **Errors:** `403` no VIEW grant (frontend shows the Request-access path) · `404` not found.

### POST /api/records
Owner creates a record.
- **Request:** `{ "category": RecordCategory, "title": string, "description": string, "reference"?: string, "locationHint"?: string, "notes"?: string }`
- **Response 201:** `Record` (new records start with `status: "NEEDS_EVIDENCE"`)

### PUT /api/records/{id}
- **Request:** any subset of the create fields, plus `"status"?: RecordStatus`
- **Response 200:** `Record`
- **Errors:** `403` no EDIT grant.

### DELETE /api/records/{id}
Owner only. Also deletes linked documents and permissions.
- **Response 204**

### Record
```json
{
  "id": "rec-1", "familyId": "fam-1", "createdBy": "u-1", "category": "LAND",
  "title": "Savar plot — 8.5 decimal",
  "description": "Residential plot in Savar, bought 2019.",
  "reference": "Khatian No. 1234, Mouza Savar",
  "locationHint": "Steel almirah, top shelf — green folder",
  "notes": "Mutation application submitted in November 2026.",
  "status": "NEEDS_EVIDENCE",
  "createdAt": "2026-12-01T10:00:00Z", "updatedAt": "2026-12-15T10:00:00Z"
}
```
`status`: `COMPLETE | NEEDS_EVIDENCE | REVIEW_NEEDED | OUTDATED | MISSING`.
Never label a record "legally verified" — the correct values are
`UPLOADED` / `REVIEWED` / `NEEDS_REVIEW` on documents only.

---

## 4. Evidence / Document Vault

### GET /api/documents?recordId=
List documents of records the user may VIEW.
- **Response 200:** `EvidenceDocument[]`

### POST /api/records/{recordId}/documents
Upload a file to a record. `multipart/form-data`:
`file` (binary), `filename`, `mimeType`, `sizeBytes`, `expiryDate?`.
- **Response 201:** `EvidenceDocument`
- **Errors:** `403` no UPLOAD grant. **Notes:** validate type/size (max 10 MB),
  store the file in private storage under a generated name, never trust the
  uploaded filename; never serve it from a public URL.

### GET /api/documents/{id}
- **Response 200:** `EvidenceDocument`
- **Errors:** `403` no VIEW grant.

### GET /api/documents/{id}/download
Stream the file after an authorization check.
- **Response 200:** file bytes (`Content-Disposition: attachment`)
- **Errors:** `403` no DOWNLOAD grant (log the denial).

### DELETE /api/documents/{id}
- **Response 204**
- **Errors:** `403` no EDIT grant on the parent record.

### EvidenceDocument
```json
{
  "id": "doc-1", "recordId": "rec-1", "filename": "Khatian_Savar_Plot.pdf",
  "mimeType": "application/pdf", "sizeBytes": 184320, "uploadedBy": "u-1",
  "uploadedAt": "2026-12-05T09:00:00Z", "expiryDate": "2027-06-30",
  "reviewStatus": "REVIEWED"
}
```
`reviewStatus`: `UPLOADED | REVIEWED | NEEDS_REVIEW | EXPIRED`.

---

## 5. Permissions

### GET /api/permissions?recordId=
- **Response 200:** `Permission[]`
- **Notes:** a non-owner sees only their own grants.

### POST /api/permissions
Owner grants access to one record.
- **Request:** `{ "recordId": string, "memberId": string, "actions": ["VIEW","UPLOAD","EDIT","DOWNLOAD","MANAGE_ACCESS"], "expiresAt"?: "YYYY-MM-DD" }`
- **Response 201:** `Permission`
- **Notes:** replaces any existing live grant for the same member+record.

### POST /api/permissions/{id}/revoke
Owner revokes a grant (sets `revokedAt`; access stops immediately).
- **Response 200:** `Permission`

### Permission
```json
{
  "id": "perm-1", "recordId": "rec-1", "memberId": "m-2", "memberName": "Sharmin Rahman",
  "actions": ["VIEW", "DOWNLOAD"], "grantedBy": "u-1",
  "grantedAt": "2026-12-10T09:00:00Z", "expiresAt": "2027-12-31"
}
```

---

## 6. Access requests

### GET /api/access-requests
Owner sees all; a member sees only their own.
- **Response 200:** `AccessRequest[]`

### POST /api/access-requests
Request access to a record the user cannot see.
- **Request:** `{ "recordId": string, "reason": string }`
- **Response 201:** `AccessRequest` (status `PENDING`)
- **Notes:** the record's content is NOT returned with the request.

### POST /api/access-requests/{id}/review
Owner reviews. Human review only — never automatic.
- **Request:** `{ "decision": "APPROVED" | "DENIED" }`
- **Response 200:** `AccessRequest`
- **Notes:** on `APPROVED`, create a time-limited (7-day) `VIEW` grant and
  set `grantExpiresAt`. On `DENIED`, the record stays blocked.

### AccessRequest
```json
{
  "id": "ar-1", "recordId": "rec-2", "recordTitle": "Jiban Bima life policy",
  "requesterId": "u-3", "requesterName": "Tanvir Rahman",
  "reason": "I need it for the insurance claim.",
  "status": "PENDING", "createdAt": "2026-12-20T09:00:00Z"
}
```

---

## 7. Readiness

### GET /api/readiness
- **Response 200:** `ReadinessResult`
- **Notes:** weights — record coverage 40%, evidence coverage 30%, trusted
  contacts 15%, access & freshness 15% (illustrative; tune after user testing).
  Always include `reasons` with a fix target for each gap.

### ReadinessResult
```json
{
  "score": 72, "coverage": 86, "evidence": 67, "contacts": 100, "accessFreshness": 50,
  "reasons": [
    {
      "code": "NO_EVIDENCE",
      "messageEn": "“Savar plot — 8.5 decimal” has no supporting evidence attached.",
      "messageBn": "“সাভার প্লট — ৮.৫ শতাংশ”-এর কোনো সহায়ক প্রমাণ সংযুক্ত নেই।",
      "fixTarget": "vault",
      "fixLabelEn": "Upload evidence",
      "fixLabelBn": "প্রমাণ আপলোড করুন"
    }
  ]
}
```
`fixTarget`: `records | vault | family | permissions | readiness`.

---

## 8. Action Center

### GET /api/action-center/scenarios
- **Response 200:** `Scenario[]` — the three fixed scenarios:
  `UNAVAILABLE` (owner temporarily unavailable),
  `HOSPITAL` (hospitalisation), `DEATH` (death of the owner).

### GET /api/action-center/scenarios/{scenarioId}
- **Response 200:** `Checklist` — `{ "scenario": Scenario, "tasks": ActionTask[], "progress": 0–100 }`

### PUT /api/action-center/scenarios/{scenarioId}/tasks/{taskId}
- **Request:** `{ "status"?: "TODO" | "DOING" | "DONE", "assigneeId"?: string, "notes"?: string }`
- **Response 200:** the updated `Checklist` (with new `progress`)

### Scenario / ActionTask
```json
{ "id": "UNAVAILABLE", "titleEn": "Owner temporarily unavailable", "titleBn": "মালিক সাময়িক অনুপস্থিত",
  "descriptionEn": "The owner is travelling or unreachable.", "descriptionBn": "মালিক ভ্রমণে বা যোগাযোগের বাইরে।" }
```
```json
{ "id": "task-1", "scenarioId": "UNAVAILABLE", "titleEn": "Call the emergency contact",
  "titleBn": "জরুরি যোগাযোগের নম্বরে কল করুন",
  "detailEn": "Let Karim Uddin know the owner is unreachable.",
  "detailBn": "করিম উদ্দিনকে জানান মালিকের সঙ্গে যোগাযোগ হচ্ছে না।",
  "assigneeId": "m-3", "assigneeName": "Tanvir Rahman", "status": "DOING" }
```

---

## 9. AI Assistant

### POST /api/ai/chat
Ask a question. The backend MUST filter to records the user may VIEW
**before** retrieval — the AI service never receives records the user
cannot read.
- **Request:** `{ "question": string, "conversationId"?: string }`
- **Response 200:** `{ "conversationId": string, "answer": string, "sources": [{ "recordId": string, "recordTitle": string }], "notFound": boolean }`
- **Notes:** when nothing permitted matches, answer honestly in the user's
  language ("I could not find anything about this in the records you are
  allowed to see.") with `notFound: true` and empty `sources`. Never invent
  an answer, never infer ownership, never give legal/financial decisions.

### GET /api/ai/conversations
- **Response 200:** `AiConversation[]` (latest first)

### GET /api/ai/conversations/{id}
- **Response 200:** `AiConversation` — `{ "id", "title", "messages": [{ "id", "role": "user" | "assistant", "text", "sources"?, "createdAt" }], "updatedAt" }`

---

## 10. Audit trail & notifications

### GET /api/audit?limit=
- **Response 200:** `AuditEntry[]` (newest first)
- **Notes:** owner sees the family audit trail; admin sees platform-level entries.

### GET /api/notifications
- **Response 200:** `AppNotification[]`

### POST /api/notifications/{id}/read
- **Response 204**

### AuditEntry
```json
{ "id": "audit-1", "actorId": "u-3", "actorName": "Tanvir Rahman",
  "action": "VIEW_RECORD", "resourceType": "record", "resourceId": "rec-2",
  "resourceTitle": "Jiban Bima life policy", "outcome": "DENIED",
  "detail": "No VIEW grant for this record", "timestamp": "2026-12-14T15:22:00Z" }
```
`outcome`: `ALLOWED | DENIED | INFO`.

### AppNotification
```json
{ "id": "notif-1", "kind": "PERMISSION_CHANGE",
  "titleEn": "Sharmin can now download the Jiban Bima policy",
  "titleBn": "শারমিন এখন জীবন বীমা পলিসি ডাউনলোড করতে পারবেন",
  "bodyEn": "Arif granted VIEW + DOWNLOAD on the Jiban Bima life policy.",
  "bodyBn": "আরিফ জীবন বীমা পলিসিতে VIEW + DOWNLOAD অনুমতি দিয়েছেন।",
  "read": false, "createdAt": "2026-12-10T09:00:00Z", "linkScreen": "permissions" }
```
`kind`: `INVITATION | ACCESS_REQUEST | PERMISSION_CHANGE | EXPIRY_REMINDER | CHECKIN_REMINDER`.

---

## 11. Check-in

### POST /api/check-in
The owner checks in. Resets the reminder cycle.
- **Response 200:** `CheckInStatus`

### GET /api/check-in/status
- **Response 200:** `CheckInStatus`

### CheckInStatus
```json
{ "lastCheckInAt": "2026-12-27T08:00:00Z", "nextReminderAt": "2027-01-03T08:00:00Z",
  "state": "OK",
  "noteEn": "You checked in on 27 Dec. If you miss a check-in, AMANA only sends reminders — it never releases your data automatically.",
  "noteBn": "আপনি ২৭ ডিসেম্বর চেক-ইন করেছেন। চেক-ইন মিস করলে AMANA শুধু রিমাইন্ডার পাঠায় — আপনার ডেটা কখনো নিজে থেকে ছেড়ে দেয় না।" }
```
`state`: `OK | REMINDER_SENT | GRACE_PERIOD | HUMAN_REVIEW`.
**Hard rule:** a missed check-in is only a signal for reminders and human
review. It is never proof of death and never triggers an automatic data release.

---

## Endpoint count

| Group | Endpoints |
|---|---|
| Auth | 7 |
| Family & invitations | 7 |
| Records | 5 |
| Evidence / Vault | 5 |
| Permissions | 3 |
| Access requests | 3 |
| Readiness | 1 |
| Action Center | 3 |
| AI Assistant | 3 |
| Audit & notifications | 3 |
| Check-in | 2 |
| **Total** | **42** |

One endpoint per method in `frontend/src/lib/api.ts` (`AmanaApi`).

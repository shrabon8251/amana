# AMANA backend

Spring Boot 4.1 + Java 25 backend for the **AMANA — Family Asset Intelligence &
Continuity Platform** (SEU CS SPARK 2026). Implements all 42 endpoints of
`../API_CONTRACT.md`, matching `../frontend/src/lib/api.ts` exactly.

## Stack

- Spring Boot 4.1.0, Java 25, Spring Data JPA, Spring Security
- MySQL 8 + Flyway (`V1__init.sql` owns the schema; `hibernate.ddl-auto: none`)
- Spring Cache with **Caffeine** (in-memory — the demo runs on a laptop, and
  the free Render tier has no Redis)
- JWT auth (hand-rolled HS256 — no jjwt, so Jackson 2 never lands on the
  classpath) + BCrypt passwords
- Lombok for boilerplate, Bean Validation on every request body

## Run it (Md's PC)

```powershell
# MySQL 8 on port 3305 (his PC) — create the database once:
#   CREATE DATABASE amana CHARACTER SET utf8mb4;

$env:DB_URL="jdbc:mysql://localhost:3305/amana?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Dhaka"
$env:DB_USER="root"
$env:DB_PASSWORD="your-mysql-password"
$env:JWT_SECRET="at-least-32-characters-long-secret"   # REQUIRED, min 32 chars

mvn spring-boot:run
```

The API listens on `http://localhost:8080`. Environment variables are the
only way secrets reach the app — nothing is hardcoded. `$env:` values last
only in the PowerShell window they were set in; re-set them before each run.

## Environment variables

| Variable | Default | Notes |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3305/amana?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Dhaka` | MySQL 8, port 3305 |
| `DB_USER` | `root` | |
| `DB_PASSWORD` | *(empty)* | |
| `JWT_SECRET` | *(none — app fails fast if missing or < 32 chars)* | HS256 signing key |
| `JWT_EXPIRY_DAYS` | `7` | Token lifetime |
| `AMANA_UPLOAD_DIR` | `./uploads` | Private local file storage (demo). Do not serve this folder directly. |
| `AMANA_CORS_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Comma-separated |
| `AMANA_SEED_DEMO` | `false` | Set `true` once to create a local-test owner `demo@amana.local` / `Demo1234!`, then turn it off again |
| `PORT` | `8080` | |

## How the frontend connects

The frontend (`../frontend`) uses `VITE_API_URL` (default
`http://localhost:8080`). Start the backend first, then in the frontend:

```bash
npm install
npm run dev        # or: VITE_API_URL=http://localhost:8080 npm run dev
```

**Demo Mode vs Live Mode** — Demo Mode is frontend-only (seeded synthetic
family in `frontend/src/lib/demo-service.ts`); it never calls this backend.
Live Mode signs in here and every record, permission and audit entry comes
from MySQL. The frontend's `AmanaApi` client (`frontend/src/lib/api.ts`) is
the only file that calls `fetch()` — 42 methods, one per endpoint.

## Cache design (few DB calls, by design)

| Cache | TTL | Key | Evicted on |
|---|---|---|---|
| `readiness` | 5 min | `familyId` | any record/document/permission/family write in that family |
| `recordList` | 5 min | `userId + category + status + page + size` | record create/update/delete, document upload/delete |
| `permissions` | 10 min | `userId + recordId` | grant / revoke / access-request review |
| `family` | 10 min | `familyId` | member invite/respond/remove, profile update |

- **Keys always include the user/family id** — one member's cached permission
  decision is never served to another member.
- **Writes evict whole caches** (`allEntries = true`) rather than trying to
  track single keys — correctness over granularity at this scale.
- **`GET /api/records/{id}` is deliberately NOT cached**: every single-record
  read must write an audit entry, and a cache hit would skip it. Lists are
  cached; single reads are not.
- **No N+1 anywhere**: permission checks are a single `COUNT` query;
  member record lists are one query for live VIEW record ids + one
  `findVisible` query; readiness is 7 small aggregate queries, never one
  query per row; AI conversations use `@EntityGraph(messages)`.
- Lists paginate with optional `page`/`size` (defaults 0/100, size capped
  at 100); the response stays a plain JSON array, as the frontend expects.

## Security model (server-side, not just the controller)

- **Identity always comes from the verified JWT** (`@AuthenticationPrincipal
  AuthenticatedUser`), never from caller-supplied ids. This fixes the
  prototype's `actorId`/`memberId` trust flaw: a caller cannot impersonate
  another family member.
- **One permission rule** (`PermissionChecker`): the owner sees everything;
  a family member needs a live grant — not revoked, not expired — for the
  requested action (`VIEW` / `UPLOAD` / `EDIT` / `DOWNLOAD` /
  `MANAGE_ACCESS`). Cross-family records return **404**, never 403, so their
  existence does not leak.
- **Audit trail**: every access is logged, including denials. Denial entries
  are written in their own transaction so they commit even though the 403
  rolls the caller's transaction back. A 403 returns `{message}` only —
  never private data — and points the caller at the Request-access path.
- **Documents**: files are stored under a generated UUID name (the uploaded
  filename is never trusted as a path), with a traversal guard on load,
  a 10 MB cap and a MIME whitelist. Uploading evidence flips the record
  `NEEDS_EVIDENCE → REVIEW_NEEDED`.
- **OTP**: 6-digit codes, 5-minute expiry, max 5 verify attempts, max 3
  requests per identifier per 15 minutes. The code is logged at INFO **for
  local testing only** — replace with SMS/email before production. The demo
  OTP `1234` never works (codes are always 6 digits).
- **Check-in** never auto-releases anything: a missed check-in moves the
  family to a grace period and then human review; access is never granted
  automatically.

## Endpoints (42)

| Group | Count | Paths |
|---|---|---|
| Auth | 7 | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/otp/request`, `POST /api/auth/otp/verify`, `GET/PUT /api/auth/me`, `POST /api/auth/logout` |
| Family | 7 | `GET /api/family`, `POST /api/family/invitations`, `POST /api/family/invitations/{id}/respond`, `DELETE /api/family/members/{memberId}`, `GET /api/family/emergency-contacts`, `POST /api/family/emergency-contacts`, `DELETE /api/family/emergency-contacts/{id}` |
| Records | 5 | `GET/POST /api/records`, `GET/PUT/DELETE /api/records/{id}` |
| Vault | 5 | `GET /api/documents`, `POST /api/records/{recordId}/documents`, `GET /api/documents/{id}`, `GET /api/documents/{id}/download`, `DELETE /api/documents/{id}` |
| Permissions | 3 | `GET/POST /api/permissions`, `POST /api/permissions/{id}/revoke` |
| Access requests | 3 | `GET/POST /api/access-requests`, `POST /api/access-requests/{id}/review` |
| Readiness | 1 | `GET /api/readiness` |
| Action Center | 3 | `GET /api/action-center/scenarios`, `GET /api/action-center/scenarios/{scenarioId}`, `PUT /api/action-center/scenarios/{scenarioId}/tasks/{taskId}` |
| AI assistant | 3 | `POST /api/ai/chat`, `GET /api/ai/conversations`, `GET /api/ai/conversations/{id}` |
| Audit + notifications | 3 | `GET /api/audit`, `GET /api/notifications`, `POST /api/notifications/{id}/read` |
| Check-in | 2 | `POST /api/check-in`, `GET /api/check-in/status` |

Error shape everywhere: `{ "message": "..." }` — 400 validation, 401
unauthenticated, 403 denied (request-access path), 404 not found, 500
without leaking internals.

## Tests

```bash
mvn test
```

Runs on H2 (MySQL mode) — no MySQL server needed. Coverage: the permission
matrix (owner 200 / no-grant 403 / revoked 403 / expired 403 / download
needs DOWNLOAD grant / denial audited / cross-family 404 / member cannot
delete), auth + OTP flow, readiness scoring (exact replica of the frontend
`readiness.ts` algorithm, weights 40/30/15/15), record CRUD + error shape,
and a Flyway test that proves `V1__init.sql` migrates cleanly.

## Known limits (honest)

- **Not verified against real MySQL** — the sandbox has no MySQL server.
  `V1__init.sql` is written in portable SQL and proven against H2 in MySQL
  mode, but run `mvn flyway:migrate` (or just start the app) against MySQL
  on the PC before trusting it.
- **Live Mode end-to-end against the frontend is untested** until this
  backend runs on the PC (sign-in → records → permissions). The 42
  endpoints exist only as a contract until then.
- **AI assistant is keyword retrieval only** (no external LLM call) — it
  searches only records the caller may VIEW and answers honestly when it
  finds nothing.
- **No SMS OTP, no email** — OTP codes are logged for local testing; wire a
  real sender before production.

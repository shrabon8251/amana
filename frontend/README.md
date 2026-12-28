# AMANA — Frontend

Family Asset Intelligence & Continuity Platform.
React + Vite + TypeScript + Tailwind CSS.

> "If you are unavailable, can your family find everything?"

## What this is

The AMANA web frontend: landing page, Evidence Map, records, Document
Vault, per-record permissions, Readiness Score, Action Center, a
permission-aware AI assistant, audit trail and settings — in Bangla and
English, with Light/Dark themes.

It connects to the AMANA Spring Boot backend. The full endpoint list the
backend must implement is in `../API_CONTRACT.md` (42 endpoints, one per
method in `src/lib/api.ts`).

## Setup

```bash
cd frontend
npm install
cp .env.example .env   # then set VITE_API_URL to your backend
npm run dev            # http://localhost:5173
```

Build / typecheck:

```bash
npm run build          # tsc + vite build → dist/
npm run typecheck      # tsc only
```

## Demo mode vs Live mode

The header has a **Demo / Live** switch. It changes where data comes from:

| | Demo mode | Live mode |
|---|---|---|
| Data source | In-memory seed (`src/lib/demo-data.ts`) | Spring Boot backend (`VITE_API_URL`) |
| Sign-in | Pick a persona (Arif / Sharmin / Tanvir) + OTP **1234** | Email + password, or real OTP |
| Demo data | Synthetic Rahman family (Savar plot, DPS, Jiban Bima, NID…) | Never loaded — zero hardcoded demo data |
| Reset | One-click reset restores the seed (never touches Live) | Not available |

**Demo data lives ONLY in Demo mode.** `src/lib/demo-data.ts` and
`src/lib/demo-service.ts` are never imported by any Live-mode code path.
Switching modes ends the session, so a Demo persona and a Live account
are never mixed.

The highlighted **DEMO MODE** badge stays in the bottom-left corner on
every screen in Demo mode. Tap it to switch modes or reset the demo.

## How the code is organised

```
src/
  main.tsx            Entry point
  App.tsx             Screen routing (state-based, no router dependency)
  index.css           Tailwind + Light/Dark theme tokens
  lib/
    types.ts          Shared domain types (the contract with the backend)
    api.ts            AmanaApi interface + HttpAmanaApi — the ONLY file
                      that calls fetch(). One method per backend endpoint.
    demo-data.ts      Seeded synthetic family — DEMO MODE ONLY
    demo-service.ts   In-memory AmanaApi implementation for Demo mode,
                      with the same permission enforcement as the backend
    readiness.ts      Readiness score (40/30/15/15) — shared by both modes
    i18n.ts           English + Bangla UI strings
    store.tsx         Mode, theme, language, auth, navigation, toasts;
                      picks DemoAmanaApi or HttpAmanaApi
  components/
    Header.tsx        Logo, Demo/Live switch, theme + language toggles,
                      notifications, user menu (persona switch in Demo)
    Sidebar.tsx       App navigation
    DemoModeBadge.tsx Highlighted DEMO MODE corner badge
    EvidenceMapGraph.tsx  Category → Record → Evidence → People graph
                      (SVG on desktop, vertical tree on phones)
    ReadinessRing.tsx Score donut
    RecordCard.tsx    Record summary card
    PermissionMatrix.tsx  Grant form + active grants list
  screens/            Landing, SignIn, Onboarding, Dashboard,
                      EvidenceMap, Records, RecordDetail, RecordForm,
                      Vault, Family, Permissions, Readiness,
                      ActionCenter, AiAssistant, Activity, Settings
```

## Key rules the code follows

1. **Only `api.ts` calls `fetch()`.** Screens use `useApp().api`.
2. **Permission is enforced by the backend (or the Demo service), never
   by hiding buttons.** A 403 from the API shows the "Request access"
   path — never the private data.
3. **The AI assistant only answers from records the user may VIEW**,
   always names its sources, and says "not found" honestly.
4. **No secrets, no hardcoded credentials, no invented backend URLs.**
   The demo OTP (`1234`) works in Demo mode only.
5. **No auto-release:** a missed check-in only triggers reminders and
   human review. OTP only verifies login.
6. **No legal overclaims:** AMANA organises records; it never verifies
   land ownership and never labels an upload "legally verified".

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080` | Spring Boot backend base URL (Live mode) |

## Backend

See `../API_CONTRACT.md`. The backend is Spring Boot (Java) + MySQL/PostgreSQL
+ private file storage. Start it first, then set `VITE_API_URL` and run the
frontend in Live mode.

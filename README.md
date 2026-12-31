# HR Intelligence — Unified AI HR Platform

> **Current Status:** Milestone 7 (`Final QA, Polish & Handover`) — complete frontend-first interactive demo spanning **32 rendered routes** (`/` entry, `/design-system` HIDS V1.0 preview, 8 Employee Portal routes, 14 HR Workspace routes across L1–L5, and 8 Aggregate-First Executive Dashboard routes) with shared synthetic state and route-aware AI Assistant.

## Product Overview

**HR Intelligence** is a desktop-first, mobile-responsive enterprise HR platform demo built with a frontend-first, mock-backed, backend-ready architecture:

- **Employee Portal (`/employee/*`, 8 routes):** Home, My Profile, Leave & Attendance, Payroll & Benefits (`Demo-Only`), HR Services, Learning & Development, My Requests, and employee-scoped Company Knowledge.
- **HR Workspace (`/hr/*`, 14 routes):** Overview, Employee Directory (`500` synthetic records, L1), 6-page Recruitment Suite (L2: Overview, Jobs, Screening, Candidates, Interviews, Offers), HR Operations & Onboarding/Offboarding handoffs (L3), Talent Management (L4), HR Analytics (L5), Task Center, shared Knowledge Base, and Settings & Permissions.
- **Executive Dashboard (`/executive/*`, 8 routes):** Aggregate-First Overview, Workforce Analytics, Talent Acquisition, Talent & Skills, People & Culture, Labor Cost, Strategic Planning (`Scenario / Demo Modelling`), and sanitized Executive Reports.
- **Global AI Assistant & Notification Center:** Route- and role-aware drawer displaying explicit Type A/B/C capability labels, source badges, RBAC PII guardrails, and modular AI pause controls alongside live cross-workspace notifications.

For full specifications, see [HR_Agent_Antigravity_Development_Brief_V1.0.md](./HR_Agent_Antigravity_Development_Brief_V1.0.md) and the [docs/](./docs/) directory.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents: true`)
- **Language:** TypeScript (`strict: true`)
- **UI & Styling:** React 19, Tailwind CSS v4, `shadcn/ui` (`@base-ui/react`), Recharts, Lucide React
- **Fonts:** `Inter` & `Noto Sans SC` (`next/font/google`)
- **Testing & Quality:** Vitest (`tests/unit` & `tests/e2e`), React Testing Library, ESLint, Prettier

## Prerequisites

- **Node.js:** `>= 22.17.0`
- **Package Manager:** `pnpm` (`12.30.1`, declared in `package.json`)

If `pnpm` is installed in `~/.local/bin`, ensure it is on `PATH`:

```bash
export PATH="$HOME/.local/bin:$PATH"
pnpm --version
```

## Getting Started (Clean Install)

```bash
# 1. Install dependencies
pnpm install

# 2. Start local development server
pnpm dev

# Or verify with a production build + start
pnpm build && pnpm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script              | Description                                                     |
| ------------------- | --------------------------------------------------------------- |
| `pnpm dev`          | Start Next.js development server                                |
| `pnpm build`        | Create production Next.js build (`35` App Router build entries) |
| `pnpm start`        | Start production server (after `pnpm build`)                    |
| `pnpm lint`         | Run ESLint checks                                               |
| `pnpm typecheck`    | Run TypeScript type checking (`tsc --noEmit`)                   |
| `pnpm format`       | Format all files with Prettier                                  |
| `pnpm format:check` | Check Prettier formatting without modifying files               |
| `pnpm test`         | Run unit & component test suites (`tests/unit`)                 |
| `pnpm test:e2e`     | Run Critical User Journeys A–E integration suite (`tests/e2e`)  |
| `pnpm test:watch`   | Run Vitest in interactive watch mode                            |

## Project Structure

```text
HR-Agent/
├── docs/                                         # Product, architecture, API, data, ADRs & roadmap docs
├── public/                                       # Static assets
├── src/
│   ├── app/                                      # Next.js App Router pages, layout & HIDS globals.css
│   ├── components/
│   │   ├── ui/                                   # shadcn/ui base primitives (HIDS tokens)
│   │   ├── layout/                               # Shared shell (Sidebar, Header, Role Switcher, Notifications)
│   │   ├── dashboard/                            # KPI Card & Recharts ChartFrame
│   │   ├── tables/                               # Reusable DataTable wrapper
│   │   ├── forms/                                # FormField wrapper
│   │   └── assistant/                            # Global AI Assistant Drawer
│   ├── modules/
│   │   ├── employee-portal/                      # 8 Employee Portal page views
│   │   ├── employee-management/                  # HR Employee Directory (L1)
│   │   ├── recruitment/                          # 6-page Recruitment Suite (L2)
│   │   ├── hr-operations/                        # HR Overview, Ops, Tasks, Knowledge, Settings
│   │   ├── talent-management/                    # HR Talent Management (L4)
│   │   ├── hr-analytics/                         # HR Analytics (L5)
│   │   └── executive-dashboard/                  # 8 Aggregate-First Executive views
│   ├── services/                                 # Typed service interfaces (sole boundary to demo store)
│   ├── mocks/                                    # Centralized deterministic seed (500 employees) & store
│   ├── types/                                    # Domain TypeScript contracts
│   ├── config/                                   # Role navigation & 30-route metadata registry
│   ├── hooks/                                    # useSyncExternalStore shared subscription hook
│   └── lib/                                      # Deterministic KPI calculators & formatters
├── tests/
│   ├── unit/                                     # 10 unit/module test suites
│   └── e2e/                                      # Journeys A–E end-to-end integration tests
└── HR_Agent_Antigravity_Development_Brief_V1.0.md
```

## Known Limitations & Next Steps

- **In-Memory Session State:** Demo mutations (jobs, candidates, offers, onboarding handoffs, leave requests) live in an in-memory client store (`src/mocks/demo-store.ts`) and reset upon full browser refresh or via `Settings → Reset Data`.
- **Simulated AI & External Side Effects:** AI drafts, resume evidence extraction, offer approvals, and calendar checks use deterministic demo logic (`src/services/assistant-service.ts`). No external emails, calendar invites, or real payroll calls are made.
- **Demo Role Switching:** Switching between Employee, HR, and Executive uses a client Demo Role Switcher without server authentication.
- **Recommended Next Steps:** Connect real REST/GraphQL endpoints behind `src/services/*` per [docs/10_API_SPECIFICATION.md](./docs/10_API_SPECIFICATION.md), introduce server-side OIDC/RBAC enforcement per [docs/08_TECHNICAL_ARCHITECTURE.md](./docs/08_TECHNICAL_ARCHITECTURE.md), and configure a server-side LLM proxy behind `assistantService`.

## Milestone Status

All implementation milestones (**Milestones 0–7**) are documented in [docs/13_PRODUCT_ROADMAP.md](./docs/13_PRODUCT_ROADMAP.md).

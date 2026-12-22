# 08 — Technical Architecture

## Current Demo Stack (Milestone 0 Baseline)

- **Framework:** Next.js 16 (App Router, `src/` directory, Turbopack)
- **Language:** TypeScript (`strict: true`)
- **UI & Styling:** React 19, Tailwind CSS v4, `shadcn/ui`, Lucide React
- **Fonts:** `Inter` (Latin & tabular numerals) + `Noto Sans SC` (Chinese fallback) via `next/font/google`
- **Design System:** HIDS V1.0 centralized CSS custom properties in `src/app/globals.css`
- **Testing & Quality:** Vitest + React Testing Library (`jsdom`), ESLint (`eslint-config-next`), Prettier

## Modular Frontend Layout (`src/`)

- `src/app/` — App Router routes (`/`, `/employee/*`, `/hr/*`, `/executive/*`)
- `src/components/` — Reusable UI primitives (`ui/`), `layout/`, `dashboard/`, `tables/`, `forms/`, `assistant/`
- `src/modules/` — Domain-specific feature UI modules (`employee-management`, `recruitment`, `hr-operations`, `talent-management`, `hr-analytics`)
- `src/services/` — Typed service abstractions mediating all data reads/writes and AI demo helpers
- `src/mocks/` — Synthetic demo dataset and shared in-memory demo store (never imported directly by pages)
- `src/types/` — Domain TypeScript interfaces
- `src/config/` — Role navigation definitions, feature flags, demo constants
- `src/lib/` — Shared utilities, deterministic KPI/funnel calculators, formatters

## Future Production Architecture (Target State)

When transitioning beyond the frontend demo:

1. **API & Application Layer:** Next.js Route Handlers / BFF or dedicated API service implementing `docs/10_API_SPECIFICATION.md`.
2. **Authentication & RBAC:** Enterprise SSO (OIDC/SAML) + server-side role and tenant/org boundary enforcement.
3. **Domain Services (L1–L5) & Workflow Engine:** Persistent transactional workflows, approvals, and audit logging.
4. **Knowledge Retrieval & AI Gateway:** Server-side LLM orchestration with prompt-injection defenses for untrusted documents/resumes.
5. **Enterprise Adapters:** HRIS, ATS, Payroll, Calendar, Email, and Object Storage connectors.

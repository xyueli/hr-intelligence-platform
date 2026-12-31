# 12 — Demo Implementation Plan

## Scope Matrix (Implemented vs Simulated vs Future)

| Capability                       | Demo Implementation (Milestones 1–7)           | Clearly Labelled Simulated Behavior                | Future Production Scope                |
| -------------------------------- | ---------------------------------------------- | -------------------------------------------------- | -------------------------------------- |
| Navigation, Shell, Role Switcher | Interactive UI across 3 workspaces             | Demo Role Switcher (no real auth)                  | OIDC/SAML SSO + server RBAC            |
| Employee Self-Service & Requests | Interactive forms & shared mock store          | Demo payslips, simulated request review            | Real HRIS & Payroll API integration    |
| Recruitment & ATS Flow           | Full 6-page interactive L2 workflow            | Simulated resume parsing/JD draft & offer approval | Real ATS, calendar, e-signature, email |
| HR Operations & Task Center      | Shared task aggregation & onboarding handoff   | Simulated approval transitions                     | BPM/Workflow engine & IT provisioning  |
| Executive Dashboard              | Interactive charts & filters from shared store | Aggregate-first demo data & scenario modeling      | Warehouse/BI data pipeline             |
| Global AI Assistant              | Context-aware drawer with role-scoped actions  | Deterministic mock AI responses                    | Server-side LLM gateway + RAG          |

## Known Limitations (Handover Baseline)

- **Client-Memory Persistence:** All session mutations live in `src/mocks/demo-store.ts` and reset on full page reload or via `/hr/settings`.
- **No Real Authentication or Backend API:** Demo Role Switcher simulates Employee / HR / Executive perspectives on the client; field-level RBAC must be enforced server-side in production.
- **Synthetic Data Only:** All 500 employees, payslips (`@example.com`, `+1-555-01xx`), jobs, and resumes are synthetic fixtures.
- **No External Integrations:** Offer letters, calendar invitations, and wellness/expense claims do not dispatch real emails, e-signatures, or payouts.

## Recommended Next Steps for Productionization

1. Swap `src/services/*` implementations from `@/mocks/demo-store` to authenticated API calls matching `docs/10_API_SPECIFICATION.md`.
2. Persist domain entities in PostgreSQL per `docs/09_DATABASE_DESIGN.md` with server-side RBAC middleware (`docs/08_TECHNICAL_ARCHITECTURE.md`).
3. Connect `assistantService` to a server-side LLM & RAG gateway preserving Type A/B/C boundaries and human approval gates.

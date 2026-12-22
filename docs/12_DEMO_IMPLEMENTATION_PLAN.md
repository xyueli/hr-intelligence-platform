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

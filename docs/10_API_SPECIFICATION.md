# 10 — Future API Specification

> Scope note: In Milestones 0–7, `src/services/` implements these contracts over the in-memory synthetic store. Future backend APIs should preserve these typed contracts.

## Proposed Service & Endpoint Domains

- **Employee & Self-Service:** `GET /api/employees`, `GET /api/employees/:id`, `PATCH /api/employees/:id/profile`, `GET /api/me/payslips`, `GET /api/me/benefits`
- **Leave & Service Requests:** `GET /api/leave/balances`, `POST /api/leave/requests`, `GET /api/requests`, `POST /api/hr-services/requests`
- **Jobs & Recruitment (L2):** `GET/POST /api/jobs`, `PATCH /api/jobs/:id`, `POST /api/resumes/upload`, `POST /api/applications/:id/match`, `GET/POST /api/candidates`, `PATCH /api/applications/:id/stage`
- **Interviews & Offers:** `GET/POST /api/interviews`, `POST /api/interviews/:id/feedback`, `GET/POST /api/offers`, `POST /api/offers/:id/approve`, `POST /api/offers/:id/accept`
- **Operations & Tasks (L3):** `GET /api/tasks`, `PATCH /api/tasks/:id`, `GET /api/operations/onboarding`
- **Knowledge Base:** `GET /api/knowledge/documents` (filtered by caller role visibility), `POST /api/knowledge/documents`
- **Workforce Analytics (L5 / Executive):** `GET /api/analytics/executive/overview`, `GET /api/analytics/workforce`, `GET /api/analytics/recruitment`, `GET /api/analytics/labor-cost` (aggregate-only)
- **AI Assistant:** `POST /api/assistant/query` (receives role + route + scoped context; enforces server-side RBAC)

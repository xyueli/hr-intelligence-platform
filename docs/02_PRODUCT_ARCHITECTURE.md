# 02 — Product Architecture

## Architectural Principle

**Three role-based interfaces + five shared business capability layers + shared data/integration foundation + contextual AI Assistant.**

The three workspaces are not separate applications with duplicated business logic; they are role-specific experiences consuming shared business capabilities and service interfaces.

## Five Business Capability Layers (Implementation Priority: L1 → L2 → L3 → L4 → L5)

| Layer  | Name                            | Scope                                                                              |
| ------ | ------------------------------- | ---------------------------------------------------------------------------------- |
| **L1** | HR Knowledge & Employee Service | Enterprise knowledge, HR policy Q&A, employee directory/profiles, self-service     |
| **L2** | Talent Acquisition              | Requisitions, JDs, resume screening, candidates, interviews, offers                |
| **L3** | HR Workflow Automation          | Onboarding, offboarding, leave, approvals, payroll-related workflows               |
| **L4** | Talent Management               | Skills, learning, performance, career development, promotion, succession           |
| **L5** | Workforce Intelligence          | Workforce analytics, skills forecasting, organization analysis, workforce planning |

## Shared Platform Capabilities

- Global Header with breadcrumb/context, search entry, Notification Center, AI Assistant trigger, and Demo Role Switcher.
- Role-aware collapsible Sidebar (`256px` expanded / `72px` collapsed).
- Global AI Assistant Drawer (`~400px` desktop, `~360px` tablet, full-screen mobile), context-aware to role, page, and selected record.
- Shared Task Center and Knowledge Base.
- Centralized Service & Mock Repository layer (`src/services/` + `src/mocks/`).

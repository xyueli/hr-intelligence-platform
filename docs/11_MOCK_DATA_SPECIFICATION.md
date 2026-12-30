# 11 — Mock Data Specification

> Implemented in **Milestone 2** under `src/types/`, `src/mocks/`, `src/lib/`, and `src/services/`.

## Demo Organization Baseline

- **Fictional Company:** Exactly **500** deterministic synthetic employees (`EMP-0001`–`EMP-0500`) generated with seeded `@faker-js/faker` (`seed: 20261222`, anchor date `2026-12-22`) across 7 departments:
  - `Engineering` (185), `Product` (45), `Sales` (105), `Marketing` (40), `Operations` (65), `HR` (25), `Finance` (35).
- **Primary Demo Personas:**
  - `Alex Chen` (`alex.chen@example.com`, Product) — Employee Portal default user
  - `Maya Lin` (`maya.lin@example.com`, HR) — HR Workspace default operator
- **Data Hygiene:** Strictly fictional identities and `@example.com` emails (`+1-555-01xx` synthetic phones). Zero real PII.

## Consistency & Shared Store Rules

- **Single Source of Truth:** `src/mocks/demo-store.ts` holds the shared in-memory state; UI pages and components must access data exclusively via `src/services/`.
- **Deterministic Calculations:** `src/lib/analytics-calculators.ts` computes HR and Executive metrics dynamically from store arrays.
- **Cross-Workspace State Transitions:**
  - Creating a job updates `recruitmentService.listJobs()` and `recruitmentService.getFunnelSummary()`.
  - Saving a screened candidate creates linked `Candidate` + `ResumeDocument` + `Application` + `MatchingResult` (preserving evidence snippets and uncertainty notes).
  - Advancing an application stage updates Candidate Management and funnel stage counts.
  - Accepting an offer (`recruitmentService.acceptOffer`) transitions the linked application to `Hired` and creates an `OnboardingRecord` in `operationsService` plus an onboarding `TaskItem` in `taskService`.
  - Submitting a leave or HR service request creates a trackable record in Employee `listUnifiedRequests()` and a pending item in HR `taskService.listTasks()`; HR review (`taskService.reviewTask`) updates the employee request status and deducts approved leave balances.

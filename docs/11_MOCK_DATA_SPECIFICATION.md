# 11 — Mock Data Specification

> Scope note: Mock datasets are **not** populated in Milestone 0; they will be implemented in **Milestone 2** under `src/mocks/` and `src/types/`.

## Demo Organization Baseline

- **Fictional Company:** ~500 synthetic employees across 7 departments:
  - Engineering, Product, Sales, Marketing, Operations, HR, Finance.
- **Data Hygiene:** Strictly fictional identities and reserved domains (e.g. `example.com`). Zero real PII, emails, phone numbers, or salary data.

## Consistency & Shared Store Rules

- **Single Source of Truth:** All three workspaces (Employee, HR, Executive) derive KPIs and lists from the same centralized mock repository.
- **Cross-Workspace State Transitions:**
  - Creating a job updates Job Management & Recruitment Overview.
  - Screening & saving a candidate adds a linked candidate + application + matching evidence.
  - Advancing an application stage updates Candidate Management & recruitment funnel metrics.
  - Marking an offer as accepted creates a demo onboarding record/task in HR Operations.
  - Employee leave or HR service submission appears in Employee **My Requests** and HR **Task Center**, and HR simulated approval updates the employee's request status.

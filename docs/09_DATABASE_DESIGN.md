# 09 — Future Database Design

> Scope note: No production database is provisioned in the frontend demo phase. This document preserves the target relational schema and sensitive-field rules.

## Core Entity Groups

1. **Organization & Users:** `organizations`, `users`, `roles`, `role_assignments`, `departments`, `positions`
2. **Employee Lifecycle (L1/L3):** `employees`, `employee_documents`, `onboarding_records`, `offboarding_records`
3. **Talent Acquisition (L2):** `jobs`, `job_requirements`, `candidates`, `resumes`, `applications`, `matching_results`, `matching_evidence`, `interviews`, `interview_feedback`, `offers`
4. **Workflows, Leave & Payroll (L3):** `leave_balances`, `leave_requests`, `hr_service_requests`, `tasks`, `approvals`, `payslips` (encrypted/restricted), `benefits_claims`
5. **Talent & Learning (L4):** `skills`, `employee_skills`, `courses`, `enrollments`, `performance_cycles`
6. **Knowledge & Governance:** `knowledge_documents`, `knowledge_versions`, `audit_events`, `agent_execution_logs`

## Recruitment Relationship Rules

- One `job` → many `applications`.
- One `candidate` → many `applications` (and owns `resumes`).
- `application` links `candidate` + `job` + referenced `resume`.
- `matching_results` are scoped to a specific `(application, job, resume)` tuple.
- `matching_evidence` links each requirement evaluation to a specific source snippet/location in the resume.

## Data Protection & Governance Rules

- Field-level protection for salary, bank account, tax ID, medical/insurance claims, and candidate PII.
- Aggregate-only views for Executive analytics endpoints.
- Immutable `audit_events` for approvals, offer changes, and employment status transitions.
- Data retention/deletion policies and malware/size/type validation for uploaded files.

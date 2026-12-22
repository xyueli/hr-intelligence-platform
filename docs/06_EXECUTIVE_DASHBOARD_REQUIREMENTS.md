# 06 — Executive Dashboard Requirements

## Navigation

1. Executive Overview (`/executive`)
2. Workforce Analytics (`/executive/workforce`)
3. Talent Acquisition (`/executive/recruitment`)
4. Talent & Skills (`/executive/talent`)
5. People & Culture (`/executive/culture`)
6. Labor Cost (`/executive/costs`)
7. Strategic Planning (`/executive/planning`)
8. Reports (`/executive/reports`)

## Aggregate-First Data Access Policy

- All Executive views default to **authorized aggregated metrics, department/period trends, and organizational summaries**.
- Individual employee records, bank/salary details, payslips, detailed performance reviews, and candidate PII are **never exposed** in Executive views or Executive AI Assistant context.
- Strategic Planning views must be explicitly labelled as scenario/demo modelling.
- All executive KPIs derive from the same shared synthetic repository used by Employee and HR workspaces.

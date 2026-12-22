# HR Intelligence Platform --- Antigravity Development Brief

> **Document type:** Agentic Development Specification\
> **Version:** 1.0\
> **Status:** Approved product baseline for frontend demo\
> **Primary goal:** Build a polished, interactive, desktop-first
> frontend demo for an enterprise HR Agent platform.\
> **Implementation strategy:** Frontend-first, mock-backed,
> backend-ready.\
> **Audience:** Business owner / executive reviewing the product
> concept.

------------------------------------------------------------------------

## 0. Instructions to Antigravity

You are the implementation agent for this project. Treat this document
as the source of truth.

### Non-negotiable working rules

1.  **Work in milestones.** Do not implement the entire product in one
    unreviewed pass.
2.  Before each milestone, inspect the repository, create or update an
    implementation plan, list affected files, dependencies, risks, and
    acceptance criteria. Wait for the user to approve the plan if the
    tool offers a plan-review step.
3.  Implement only the current milestone. Do not silently expand scope.
4.  After implementation, run the required checks and browser
    verification. A milestone is not complete merely because code was
    written.
5.  Produce a `walkthrough.md` (or the Antigravity walkthrough artifact)
    for every milestone. Include changed files, exact commands,
    pass/fail results, screenshots, known limitations, and acceptance
    checklist.
6.  If a check fails, diagnose and fix it before declaring completion.
    Never report a test, build, browser check, or screenshot as
    completed unless it was actually run.
7.  Do not replace working features with static mockups. Every visible
    control must have a meaningful action, navigation, state change, or
    a clearly disabled state with an explanation.
8.  Do not introduce AI/Agent functionality just to make the product
    look more "AI-powered". Use ordinary code for deterministic
    operations.
9.  Keep AI capabilities modular and removable. Core business
    functionality must continue to work if an AI capability is disabled
    or replaced.
10. Do not build a production backend, real authentication, payroll
    integration, ATS integration, or live enterprise data integrations
    in this frontend-demo phase.
11. Do not use real personal data. Use synthetic demo data only.
12. Keep documentation aligned with the implementation. If
    implementation changes a requirement, record the decision and
    rationale in `docs/DECISIONS.md` before proceeding.
13. Do not claim a simulated action has contacted a real person, sent a
    real email, booked a real interview, approved real leave, or changed
    a real employee record.
14. Do not commit secrets, API keys, credentials, or private user data.

### Required Antigravity workflow

For each milestone:

1.  Inspect the current repository and existing conventions.
2.  Use `/plan` (or the IDE's implementation-plan feature) to create a
    milestone plan.
3.  Implement the smallest complete vertical slice.
4.  Run lint, type-check, tests, and production build as applicable.
5.  Start the local app.
6.  Use `/browser` to test the actual running app. In Antigravity IDE,
    use the configured Chrome browser subagent; in the Antigravity App,
    use its built-in browser if available.
7.  Verify desktop and narrow/mobile layouts, navigation, primary
    interactions, empty states, and console errors.
8.  Capture screenshots for the milestone.
9.  Write a walkthrough with evidence.
10. Present a concise acceptance report and wait for user approval
    before the next milestone.

**Evidence requirement:** UI milestones must include at least one
desktop screenshot (1440px wide) and one narrow viewport screenshot
(390px wide). The walkthrough must state the actual viewport dimensions
and route tested.

------------------------------------------------------------------------

# 1. Product Vision and Scope

## 1.1 Product name

**HR Intelligence --- Unified AI HR Platform**

## 1.2 Product vision

Build one enterprise HR platform with three role-specific workspaces,
five shared HR business capability layers, and a contextual global AI
Assistant.

The platform should demonstrate how employees access HR services, how HR
teams operate people processes, and how executives understand workforce
performance and make better-informed decisions.

## 1.3 Three role-based workspaces

1.  **Employee Portal** --- employee self-service and personal HR
    information.
2.  **HR Workspace** --- HR operational and people-management workspace.
3.  **Executive Dashboard** --- management-level workforce visibility
    and strategic insights.

The UI is role-based. Users primarily navigate through menus, pages,
forms, tables, filters, dashboards, and task views. **Do not make
natural-language chat the primary product interaction model.**

## 1.4 Five business capability layers

  -----------------------------------------------------------------------
  Layer                   Name                    Scope
  ----------------------- ----------------------- -----------------------
  L1                      HR Knowledge & Employee Enterprise knowledge,
                          Service                 HR policy Q&A, employee
                                                  information and
                                                  self-service

  L2                      Talent Acquisition      Requisitions, job
                                                  descriptions, resumes,
                                                  candidates, interviews
                                                  and offers

  L3                      HR Workflow Automation  Onboarding,
                                                  offboarding, leave,
                                                  approvals,
                                                  payroll-related
                                                  workflows

  L4                      Talent Management       Skills, learning,
                                                  performance, career
                                                  development, promotion
                                                  and succession

  L5                      Workforce Intelligence  Workforce analytics,
                                                  skills forecasting,
                                                  organization analysis
                                                  and workforce planning
  -----------------------------------------------------------------------

The layer order represents implementation priority: **L1 → L2 → L3 → L4
→ L5**. It is not a mandatory runtime sequence. Pages and features may
use more than one layer.

## 1.5 Shared platform capabilities

-   Global Header and role-aware navigation.
-   Global AI Assistant drawer, contextual to the current role and page.
-   Task Center (independent HR Workspace navigation item).
-   Knowledge Base (shared knowledge-management capability).
-   Notification Center.
-   Demo Role Switcher.
-   Shared UI component library.
-   Mock data and service abstraction.
-   Documentation for future backend, data, API, AI and integration
    implementation.

## 1.6 Explicit non-goals for this phase

-   No production backend.
-   No production authentication or authorization.
-   No real employee, candidate, payroll or benefits data.
-   No real email, calendar, ATS, HRIS or payroll integrations.
-   No real approval, hiring, termination, salary or employee-record
    changes.
-   No autonomous candidate rejection, ranking-based hiring decision,
    promotion, performance rating or termination decision.
-   No requirement to implement all AI features as agents.
-   No requirement to fully implement every future module.

All simulated functions must be labelled as demo/simulated where a
reasonable user could mistake them for real enterprise actions.

------------------------------------------------------------------------

# 2. Confirmed Product Architecture

## 2.1 Architecture principle

**Three role-based interfaces + five shared business capability layers +
shared data/integration foundation + contextual AI Assistant.**

The three interfaces are not three separate applications with duplicated
business logic. They are role-specific experiences over shared
capabilities.

The five layers are business capability modules, not five independent
LLMs or microservices.

## 2.2 Role-based experience

### Employee Portal

Confirmed navigation:

1.  Home
2.  My Profile
3.  Leave & Attendance
4.  Payroll & Benefits
5.  HR Services
6.  Learning & Development
7.  My Requests
8.  Company Knowledge
9.  Global AI Assistant (global component, not necessarily a sidebar
    route)

Avoid overlap: - Leave balance and leave application belong to Leave &
Attendance. - Payslips, salary information, insurance and claims belong
to Payroll & Benefits. - HR Services is for general/exceptional requests
such as employment verification letters, contract-copy requests,
personal information updates requiring HR review, general HR enquiries
and workplace support. - My Requests is the single place to track
request status; other pages may show a shortcut or status summary
only. - Company Knowledge is the employee-facing view of shared
knowledge, not the knowledge administration console.

### HR Workspace

Confirmed navigation: - Overview (default landing page; not counted as
one of the five business layers) - Employee Management (L1) -
Recruitment (L2) - HR Operations (L3) - Talent Management (L4) - HR
Analytics (L5) - Task Center (independent top-level navigation item) -
Knowledge Base (shared top-level navigation item) - Global AI
Assistant - Settings & Permissions

HR Workspace navigation choice is **five business modules**, plus
Overview and shared functions.

### Executive Dashboard

Confirmed navigation: 1. Executive Overview 2. Workforce Analytics 3.
Talent Acquisition 4. Talent & Skills 5. People & Culture 6. Labor Cost
7. Strategic Planning 8. Reports 9. Global AI Assistant

Confirmed executive data-access policy: - Aggregate-first. - Default
views show authorized aggregated metrics, trends and organizational
summaries. - Individual employee records, payslips, detailed performance
information and candidate PII are not exposed by default. - The demo
must not imply that executives have unrestricted access to personal
data. - Use balanced operational and strategic focus.

## 2.3 Cross-workspace navigation

Demonstrate coherent business handoffs using mock data: - Candidate
offer accepted in HR Recruitment → onboarding record/task appears in HR
Operations. - Employee sees onboarding information and company policies
in Employee Portal. - Employee leave request appears in My Requests and
HR Task Center. - Recruitment and employee lifecycle data contribute to
aggregate Executive metrics. - Skills and learning information can
contribute to Talent & Skills views.

These are demo state transitions, not real integrations.

------------------------------------------------------------------------

# 3. Design System --- HIDS V1.0

## 3.1 Visual direction

Hybrid: - Linear-inspired clean information architecture and
navigation. - Modern AI SaaS interaction patterns for contextual AI
features. - Stripe-inspired data visualization and analytics
presentation.

Theme: **Light mode**.\
Information density: **Balanced**.\
Desktop-first, responsive down to mobile.

## 3.2 Color tokens

Use CSS variables/design tokens. Do not scatter raw hex values through
components.

``` css
:root {
  --primary: #2563EB;
  --primary-hover: #1D4ED8;
  --primary-light: #EFF6FF;

  --background: #F8FAFC;
  --surface: #FFFFFF;
  --surface-muted: #F9FAFB;

  --text-primary: #111827;
  --text-secondary: #6B7280;
  --text-muted: #9CA3AF;

  --border: #E5E7EB;
  --border-strong: #D1D5DB;

  --success: #16A34A;
  --warning: #D97706;
  --danger: #DC2626;
  --info: #2563EB;
  --ai-accent: #7C3AED;
  --ai-surface: #F5F3FF;

  --sidebar-width: 256px;
  --sidebar-collapsed-width: 72px;
  --header-height: 64px;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
}
```

Semantic color usage: - Success: approved/completed. - Warning:
pending/attention. - Danger: rejected/failed/destructive action. - Info:
informational/processing. - Purple: AI-generated or AI-assisted content
only where useful. - Do not color every card differently. Most cards
remain white with subtle borders.

## 3.3 Typography

-   English: Inter.
-   Chinese fallback: Noto Sans SC.
-   Numeric data: Inter with tabular numerals where appropriate.

  Token          Size Weight   Usage
  ------------ ------ -------- -----------------------
  Display        30px 600      Large dashboard title
  H1             24px 600      Page title
  H2             20px 600      Section heading
  H3             16px 600      Card heading
  Body           14px 400      Main text
  Body Small     13px 400      Table/supporting text
  Caption        12px 400      Metadata

Line-height: headings 1.3--1.4; body 1.5.

## 3.4 Spacing and layout

Use a 4px spacing scale: - 4, 8, 12, 16, 20, 24, 32, 40, 48px.

Desktop baseline: - Sidebar: 256px; collapsed 72px. - Header: 64px. -
Main content padding: 32px on wide desktop, responsive down to 16px. -
Card padding: 20--24px. - Card radius: 12px. - Input height: 40px. -
Button height: 36--40px.

Avoid excessive whitespace and avoid dense, spreadsheet-like layouts.
Use a maximum content width only where it improves readability;
analytics and tables may use the available width.

## 3.5 Shared layout components

### Sidebar

-   Fixed or sticky left navigation.
-   Expanded 256px; collapsed 72px.
-   Brand/logo at top.
-   Grouped navigation with icons and labels.
-   Active item: `#EFF6FF` background, `#2563EB` text/icon.
-   Hover: subtle neutral background.
-   Support nested navigation where needed.
-   Workspaces have different navigation definitions but share the same
    Sidebar component.

### Header

-   64px height.
-   Breadcrumb/current workspace and page context.
-   Search entry.
-   Notification Center.
-   AI Assistant trigger.
-   User avatar/menu.
-   Demo Role Switcher clearly labelled as demo-only.

### Main content

Standard page pattern: 1. Page title and description. 2. Primary
action(s), if any. 3. Optional KPI cards. 4. Main table/chart/content.
5. Secondary content/activity/insights.

## 3.6 Dashboard cards

Types: - KPI Card. - Chart Card. - Activity Card. - Insight Card.

KPI card: - White background. - Subtle border. - 12px radius. - 20px
padding. - Label 12px. - Value 26--30px. - Supporting text 12px. -
Optional trend badge. - Clicking a card navigates to a relevant detail
page only when that behavior is meaningful.

Insight cards may use a subtle AI surface, but must distinguish measured
facts from model-generated interpretation.

## 3.7 Tables

Baseline: - Header height 44px. - Row height around 52px. - Cell padding
12--16px. - Font 13--14px. - Header background `#F9FAFB`. - Subtle row
hover. - Clear empty, loading and error states.

Support as appropriate: - Search. - Filters. - Sort. - Pagination. - Row
selection. - Bulk actions. - Column visibility. - Export.

Do not add every table feature to every table. Only show controls
relevant to that dataset.

## 3.8 Forms

-   Labels 14px, medium weight.
-   Inputs 40px high.
-   8px radius.
-   Clear required markers.
-   Visible validation messages.
-   Focus border uses primary blue.
-   Error state uses danger color.
-   Simple forms use one column; longer forms can use two columns.
-   Use Stepper only for genuinely multi-step workflows.
-   Use Drawer/Modal for contextual edits and confirmations.

AI-generated form content must remain editable by the user. Never make
AI the only way to complete a form.

## 3.9 Global AI Assistant

Use a right-side Drawer: - Desktop width approximately 400px. - Tablet
approximately 360px. - Mobile full-screen. - White surface, subtle left
border. - Header, context indicator, conversation area, suggested
actions and bottom input.

Assistant behavior: - Context-aware to current role/page/selected
record, subject to access checks. - Explain current data or AI
results. - Generate drafts, summaries and suggestions. - Assist with
forms and prepare actions. - Show sources where relevant. - Show
execution status for multi-step tasks. - Never bypass normal business
permissions or approval rules. - Assistant is optional support; primary
workflows remain page-driven.

## 3.10 Common components

Create reusable components for: - Buttons and icon buttons. -
Badges/status indicators. - Cards. - Data tables. - Forms and field
wrappers. - Tabs. - Modal/Dialog. - Drawer/Sheet. - Dropdown menus. -
Tooltips. - Toast notifications. - Empty states. - Skeleton/loading
states. - Error states. - Confirmation dialogs. - AI message and
suggested-action blocks.

Use Lucide icons consistently.

------------------------------------------------------------------------

# 4. Frontend Technology and Project Structure

## 4.1 Recommended stack

-   Next.js with App Router.
-   React.
-   TypeScript (strict mode).
-   Tailwind CSS.
-   shadcn/ui.
-   Lucide React.
-   Recharts.
-   TanStack Table where advanced table behavior is needed.
-   React Hook Form + Zod for forms.
-   Zustand only if cross-page client state genuinely needs it.
-   date-fns for date handling.
-   Sonner for toast notifications.
-   Faker.js for synthetic demo data.
-   Vitest or Jest for unit/component tests.
-   Playwright for end-to-end tests.

Use the package manager and versions generated by the current project
setup. Do not blindly downgrade or overwrite a working repository.

## 4.2 Project structure

Use a modular structure similar to:

``` text
hr-agent-frontend/
├── docs/
│   ├── 01_PRODUCT_VISION.md
│   ├── 02_PRODUCT_ARCHITECTURE.md
│   ├── 03_PRODUCT_SITEMAP.md
│   ├── 04_EMPLOYEE_PORTAL_REQUIREMENTS.md
│   ├── 05_HR_WORKSPACE_REQUIREMENTS.md
│   ├── 06_EXECUTIVE_DASHBOARD_REQUIREMENTS.md
│   ├── 07_AI_CAPABILITY_SPECIFICATION.md
│   ├── 08_TECHNICAL_ARCHITECTURE.md
│   ├── 09_DATABASE_DESIGN.md
│   ├── 10_API_SPECIFICATION.md
│   ├── 11_MOCK_DATA_SPECIFICATION.md
│   ├── 12_DEMO_IMPLEMENTATION_PLAN.md
│   ├── 13_PRODUCT_ROADMAP.md
│   └── DECISIONS.md
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/login/
│   │   ├── employee/
│   │   ├── hr/
│   │   └── executive/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── tables/
│   │   ├── forms/
│   │   └── assistant/
│   ├── modules/
│   │   ├── employee-management/
│   │   ├── recruitment/
│   │   ├── hr-operations/
│   │   ├── talent-management/
│   │   └── hr-analytics/
│   ├── services/
│   ├── mocks/
│   ├── types/
│   ├── config/
│   └── lib/
├── tests/
├── .agents/
│   └── rules/
└── README.md
```

Adapt the structure if the generated Next.js version or existing
repository conventions require a small change. Record the reason.

## 4.3 Route plan

Employee: - `/employee` - `/employee/profile` - `/employee/leave` -
`/employee/payroll` - `/employee/services` - `/employee/learning` -
`/employee/requests` - `/employee/knowledge`

HR: - `/hr` - `/hr/employees` - `/hr/recruitment` -
`/hr/recruitment/jobs` - `/hr/recruitment/screening` -
`/hr/recruitment/candidates` - `/hr/recruitment/interviews` -
`/hr/recruitment/offers` - `/hr/operations` - `/hr/talent` -
`/hr/analytics` - `/hr/tasks` - `/hr/knowledge` - `/hr/settings`

Executive: - `/executive` - `/executive/workforce` -
`/executive/recruitment` - `/executive/talent` - `/executive/culture` -
`/executive/costs` - `/executive/planning` - `/executive/reports`

Not every route needs a deeply implemented page in V1. Routes in the
confirmed sitemap should be accessible and show a coherent page, even if
some use a clearly marked "Preview / Planned" state.

## 4.4 Service abstraction

Pages must not import mock arrays directly.

Use feature services, for example: - `employeeService` -
`recruitmentService` - `operationsService` - `analyticsService` -
`taskService` - `knowledgeService` - `assistantService`

For the demo, services read/write to a centralized mock repository or
mock API layer. Pages consume typed service methods.

Do not implement `createJob()` as a fake return value while leaving the
list unchanged. Mock mutations should update a shared demo store and be
reflected in related pages for the current session. Persistence across
refresh is optional; if local storage is used, document that it is
demo-only and do not store sensitive data.

------------------------------------------------------------------------

# 5. Functional Sitemap and Demo Scope

## 5.1 Employee Portal

Navigation: 1. Home 2. My Profile 3. Leave & Attendance 4. Payroll &
Benefits 5. HR Services 6. Learning & Development 7. My Requests 8.
Company Knowledge 9. Global AI Assistant

Scope: - Home: personal summary, quick services, notifications and
request summary. - My Profile: profile overview and editable demo fields
where appropriate. - Leave & Attendance: leave balance, calendar/list,
apply leave, history, attendance records and correction request. -
Payroll & Benefits: synthetic payslips, salary overview, benefits,
insurance and claims. - HR Services: employment verification letter,
contract-copy request, personal information update request, general HR
enquiry, workplace support. - Learning & Development: course catalog, my
learning, recommendations, skills profile and career development
preview. - My Requests: unified request list with status and detail. -
Company Knowledge: employee-visible policy and handbook browsing/search.

Avoid duplicated functionality: - Leave applications belong to Leave &
Attendance. - Payroll/benefits/claims belong to Payroll & Benefits. - HR
Services is for general/exceptional HR requests. - My Requests is the
unified tracking destination. - Home may show shortcuts and summaries
but does not own the underlying operation.

## 5.2 HR Workspace

Navigation: - Overview (default landing page; not counted as a business
layer). - Employee Management (L1). - Recruitment (L2). - HR Operations
(L3). - Talent Management (L4). - HR Analytics (L5). - Task Center
(independent). - Knowledge Base (shared). - Global AI Assistant. -
Settings & Permissions.

Recruitment has six confirmed pages: 1. Recruitment Overview. 2. Job
Management. 3. Resume Screening. 4. Candidate Management. 5. Interview
Management. 6. Offer Management.

Recruitment Overview: - KPI cards, recruitment funnel, hiring progress,
recruitment tasks. - These are deterministic SQL/mock-data calculations
and **do not require an Agent**.

Job Management: - Create/edit requisitions. - JD generator
(AI-assisted). - JD editor (ordinary form). - Approval state (ordinary
workflow). - Job status and details (ordinary CRUD/state logic). - Job
status changes and job detail display **do not require an Agent**.

Resume Screening: - Resume upload. - Parsing. - Job selection. -
Requirement/evidence matching (initial approach provisional and subject
to later evaluation). - Evidence review. - HR review. -
Interview-question generation. - Use synthetic resumes in the demo.
Preserve evidence/source references. Do not infer absence of a skill
from absence of resume evidence.

Candidate Management: - Candidate directory, search/filter, profile,
pipeline state, notes, communication history. - Ordinary CRUD/state
management by default. - Candidate summary may be an optional
AI-assisted feature. - Candidate stage changes are made by HR or
explicit business workflow, not autonomous model decisions.

Interview Management: - Calendar, scheduling form, interviewer
selection, feedback form and follow-up templates are ordinary software
features. - Interview-question generation and optional feedback
summarization may use AI. - No Agent is required for simple calendar
display, form submission or deterministic conflict checking. - Real
calendar integration is out of scope for the frontend demo.

Offer Management: - Offer creation, details, approval status, tracking
and handoff are ordinary forms/workflows. - Template-based offer-letter
draft is sufficient for the demo. - No AI is required for ordinary offer
status tracking. - No real offer is sent and no real compensation data
is processed.

Other HR modules: - Employee Management: coherent
overview/list/profile/documents/benefits views. - HR Operations:
onboarding, offboarding, leave, approvals, payroll workflow and document
workflow preview. - Talent Management: skills, learning, performance,
career, promotion and succession views. - HR Analytics: workforce,
recruitment, employee, attrition, compensation, planning and insights
views. - Task Center: My Tasks, Pending Approvals, Assigned Tasks,
Completed Tasks. - Knowledge Base: Document Library, HR Policies,
Recruitment Guidelines, Employee Handbook and knowledge management. -
Settings: demo user/role and platform configuration previews.

## 5.3 Executive Dashboard

Navigation: 1. Executive Overview 2. Workforce Analytics 3. Talent
Acquisition 4. Talent & Skills 5. People & Culture 6. Labor Cost 7.
Strategic Planning 8. Reports 9. Global AI Assistant

Confirmed settings: - Aggregate-first data access. - Balanced
operational and strategic focus. - No unrestricted personal
employee/candidate data. - Use synthetic demo data and clear labels.

## 5.4 Cross-workspace shared interactions

Implement demo flows: - HR marks an offer as accepted → a mock
onboarding record/task is created in HR Operations. - Employee submits a
leave request → request appears in My Requests and HR Task Center. - HR
updates candidate/application stage → recruitment overview metrics
update. - Executive aggregate dashboard reads the same mock
recruitment/workforce data. - Knowledge Base content can be searched
from the Employee Portal and HR Workspace, with role-appropriate visible
content.

------------------------------------------------------------------------

# 6. AI vs Traditional Software Classification

This rule is mandatory across the entire product.

  -----------------------------------------------------------------------
  Type                    Definition              Examples
  ----------------------- ----------------------- -----------------------
  A --- Traditional       Deterministic code,     KPI, funnel, job
  Software                queries, forms, state   status, task list,
                          machines, rules         candidate CRUD,
                                                  calendar display,
                                                  approval state

  B --- AI-assisted       A focused LLM/model     JD generation, resume
                          task with defined       extraction, evidence
                          input/output            explanation, interview
                                                  question draft,
                                                  optional summaries

  C --- Agentic Workflow  Multi-step task         Cross-department
                          involving tools, state, onboarding
                          coordination, exception orchestration, complex
                          handling or system      multi-calendar
                          handoffs                coordination
  -----------------------------------------------------------------------

Rules: - Do not add an Agent for KPI calculations, recruitment funnel
calculations, job status, job details, simple reminders, candidate
filters, ordinary forms or status tracking. - Deterministic calculations
must be computed in code, not invented by an LLM. - Keep AI capabilities
behind service interfaces so they can be disabled/replaced without
breaking core business features. - For demo AI interactions, use
deterministic mock responses if no real model API is configured. Clearly
identify mock AI responses. - If a real LLM is integrated, keep API keys
server-side and do not expose secrets in client code. - Do not add a
real LLM integration unless the user explicitly approves its cost and
credentials.

------------------------------------------------------------------------

# 7. Backend and Data Requirements to Preserve in Documentation

The current deliverable is frontend demo, but documentation must record
the future implementation plan.

## 7.1 Future backend architecture

Document a future architecture with: - Frontend web application. -
API/application layer. - Authentication and RBAC. - Modular business
services for L1--L5. - AI capability services. - Workflow/approval
engine. - Shared data layer. - Knowledge retrieval service. -
Integration adapters for HRIS, ATS, payroll, calendar, email and
document storage. - Audit logging and governance.

Do not build these production services in the current phase.

## 7.2 Future data domains

Document entity groups and relationships, not necessarily full
production migrations: - Organization and users. - Departments and
positions. - Employee profiles and documents. - Jobs and job
requirements. - Candidates and resumes. - Applications. - Resume
extraction and matching evidence. - Interviews and feedback. - Offers. -
Tasks and approvals. - Leave and attendance. - Payroll and benefits. -
Skills and learning. - Workforce metrics and reporting. - Knowledge
documents and versions. - Agent execution logs and audit events.

Recruitment relationship rules: - A job has many applications. - A
candidate can have multiple applications. - Application is the
relationship between a candidate and a job. - A resume belongs to a
candidate and can be referenced by an application. - Matching results
are scoped to a specific application/job/resume combination. - Evidence
records link a matching result to a specific job requirement and source
location.

## 7.3 Future API specification

Record proposed endpoints and request/response shapes for: - Employee
profile and self-service. - Leave requests and status. - HR service
requests. - Jobs and requisitions. - Resume upload and extraction
status. - Matching results. - Candidate and application management. -
Interviews and feedback. - Offers and approvals. - Tasks and
notifications. - Knowledge search and document management. - Workforce
analytics and executive reports.

For frontend demo, implement only mock service methods. Do not build a
real API server unless explicitly approved.

## 7.4 Security and governance requirements

Document: - Server-side RBAC and organization/tenant boundaries for
future production. - Aggregate-first executive access. - Field-level
protection for salary, bank, medical and candidate data. - Audit trail
for changes and approvals. - Data retention and deletion policy. -
Secure file storage and upload validation. - Human approval for
consequential employment actions. - No automated hiring rejection,
promotion, performance rating, salary change or termination decision. -
Treat uploaded resumes and documents as untrusted input; defend AI
workflows against prompt injection. - Use synthetic data in the demo.

------------------------------------------------------------------------

# 8. Mock Data and Interaction Requirements

## 8.1 Demo organization

Use one fictional technology company with approximately 500 synthetic
employees.

Use consistent synthetic data across all three workspaces: -
Departments: Engineering, Product, Sales, Marketing, Operations, HR,
Finance. - Synthetic employees and managers. - Synthetic jobs,
candidates and applications. - Synthetic interviews and offers. -
Synthetic leave balances and requests. - Synthetic payroll/benefit
summaries. - Synthetic skills and learning records. - Synthetic
workforce metrics.

Do not use real names/emails/phone numbers from real people. Use
reserved example domains such as `example.com` and clearly fictional
identities.

## 8.2 Data consistency

All dashboards must derive their figures from the same mock data source
or shared mock repository. Do not hardcode conflicting KPI values in
separate components.

Use typed interfaces for each domain.

A mock mutation must update the relevant shared state so the UI reflects
the change: - Creating a job updates Job Management and Recruitment
Overview. - Uploading/adding a candidate updates Candidate Management
and relevant funnel counts. - Changing an application stage updates the
pipeline and funnel. - Creating a leave request updates Employee My
Requests and HR Task Center. - Accepting an offer creates a demo
onboarding handoff.

## 8.3 UI states

Every major page should have: - Default populated state. -
Loading/skeleton state where asynchronous behavior is simulated. - Empty
state. - Error state where appropriate. - Success feedback after a
mutation. - Disabled state with explanation where an action is not
implemented.

No dead buttons. If a feature is future-only, show a clearly labelled
Preview/Coming Soon state rather than a fake successful action.

------------------------------------------------------------------------

# 9. Milestone Development Plan and Acceptance Gates

**Do not skip milestones. Each milestone must pass its acceptance gate
before the next milestone begins.**

## Milestone 0 --- Repository Inspection and Project Setup

Tasks: 1. Inspect the existing workspace before modifying it. 2. Check
Node.js and package-manager availability. 3. Check whether a Next.js
project already exists. 4. Preserve existing files and conventions
unless there is a documented reason to change them. 5. Initialize
Next.js App Router + TypeScript + Tailwind if needed. 6. Configure
linting, formatting and scripts. 7. Add shadcn/ui and required base
components. 8. Add fonts and global design tokens. 9. Create the `docs/`
structure and this specification. 10. Create a README with setup and run
instructions.

Acceptance criteria: - \[ \] App starts locally using documented
command. - \[ \] `npm run lint` (or equivalent package script) passes. -
\[ \] TypeScript check passes. - \[ \] Production build passes. - \[ \]
Design tokens are centralized. - \[ \] No secrets or real personal data
exist in the repository. - \[ \] README setup instructions work from a
clean install. - \[ \] Walkthrough includes commands and results.

Evidence: - Terminal output for lint, type-check and build. - Screenshot
of the running starter app. - List of files created/changed.

## Milestone 1 --- Design System and Shared Application Shell

Tasks: 1. Implement global typography and color tokens. 2. Implement
reusable Button, Card, Badge, Input, Select, Dialog, Drawer, Tabs,
Table, Skeleton, Empty State and Toast components as needed. 3.
Implement shared Header. 4. Implement role-aware Sidebar. 5. Implement
shared WorkspaceLayout. 6. Implement Demo Role Switcher. 7. Implement
Notification Center shell. 8. Implement Global AI Assistant Drawer
shell. 9. Implement responsive behavior.

Acceptance criteria: - \[ \] All three roles can be switched in demo
mode. - \[ \] Each role shows the correct navigation. - \[ \] Sidebar
expands/collapses. - \[ \] Header remains consistent across
workspaces. - \[ \] AI Assistant opens/closes from every workspace. - \[
\] Assistant displays the current role and route context. - \[ \] 1440px
desktop screenshot reviewed. - \[ \] 390px narrow viewport screenshot
reviewed. - \[ \] No horizontal overflow at target viewports. - \[ \] No
browser console errors. - \[ \] Lint, type-check and build pass.

## Milestone 2 --- Mock Data, Types and Service Layer

Tasks: 1. Define TypeScript types for employees, jobs, candidates,
applications, interviews, offers, tasks, leave requests, knowledge
documents and analytics. 2. Create centralized synthetic mock datasets.
3. Implement service interfaces and mock implementations. 4. Implement
shared mock state for demo mutations. 5. Add deterministic KPI/funnel
calculation utilities. 6. Add formatters for dates, currency,
percentages and status labels. 7. Document future API mapping.

Acceptance criteria: - \[ \] UI pages do not import mock arrays
directly. - \[ \] All mock data uses consistent IDs and relationships. -
\[ \] KPI values derive from mock data rather than duplicated hardcoded
values. - \[ \] Mock create/update actions update shared state. - \[ \]
TypeScript strict checks pass. - \[ \] Unit tests cover key calculations
and state transitions. - \[ \] No personally identifying real data is
used.

## Milestone 3 --- HR Workspace

Tasks: 1. Implement HR Overview. 2. Implement Employee Management
overview/list/profile views. 3. Implement Recruitment Overview. 4.
Implement Job Management. 5. Implement Resume Screening UI and demo
processing flow. 6. Implement Candidate Management
table/profile/pipeline. 7. Implement Interview Management
calendar/list/feedback. 8. Implement Offer Management and simulated
approval. 9. Implement HR Operations overview and onboarding/offboarding
previews. 10. Implement Talent Management overview and module previews.
11. Implement HR Analytics overview and charts. 12. Implement
independent Task Center. 13. Implement shared Knowledge Base management
view.

Acceptance criteria: - \[ \] All HR routes are reachable from the
navigation. - \[ \] Recruitment six-page flow is navigable end to end. -
\[ \] Create/edit job form validates required fields. - \[ \] JD
generation is clearly labelled AI-assisted or demo response. - \[ \]
Resume upload validates file type and size on the client for demo
purposes. - \[ \] Resume processing displays progress, success and
failure states. - \[ \] Matching results show evidence and uncertainty;
no unsupported automatic rejection. - \[ \] Candidate stage changes
update shared mock state. - \[ \] Interview scheduling and feedback
forms work with mock data. - \[ \] Offer approval is simulated and
visibly labelled. - \[ \] Offer acceptance creates a mock onboarding
handoff. - \[ \] Task Center aggregates tasks from relevant modules. -
\[ \] Knowledge Base search/filter works against synthetic documents. -
\[ \] Every visible button has a meaningful action or is explicitly
disabled. - \[ \] Browser verification passes on desktop and narrow
viewport. - \[ \] No console errors or uncaught runtime errors. - \[ \]
Lint, type-check, unit tests and build pass.

## Milestone 4 --- Employee Portal

Tasks: 1. Implement Home. 2. Implement My Profile. 3. Implement Leave &
Attendance. 4. Implement Payroll & Benefits. 5. Implement HR Services.
6. Implement Learning & Development. 7. Implement My Requests. 8.
Implement Company Knowledge employee view. 9. Connect global Assistant
context.

Acceptance criteria: - \[ \] All Employee routes are reachable. - \[ \]
Leave balance and history use consistent synthetic data. - \[ \]
Applying for leave creates a mock request. - \[ \] The new request
appears in My Requests and HR Task Center. - \[ \] HR Services requests
create trackable mock requests. - \[ \] Payroll/benefits show synthetic
data and are clearly demo-only. - \[ \] Company Knowledge only shows
employee-visible demo content. - \[ \] Assistant context changes with
the current page. - \[ \] No duplicate ownership of leave, benefits or
request tracking features. - \[ \] Browser checks and screenshots
pass. - \[ \] Lint, type-check, tests and build pass.

## Milestone 5 --- Executive Dashboard

Tasks: 1. Implement Executive Overview. 2. Implement Workforce
Analytics. 3. Implement Talent Acquisition. 4. Implement Talent &
Skills. 5. Implement People & Culture. 6. Implement Labor Cost. 7.
Implement Strategic Planning. 8. Implement Reports. 9. Implement
aggregate-first data views and labels.

Acceptance criteria: - \[ \] All Executive routes are reachable. - \[ \]
Executive metrics derive from shared synthetic datasets. - \[ \] Charts
and KPI definitions are consistent. - \[ \] Executive pages do not
expose individual salary, bank, medical, performance or candidate PII. -
\[ \] Strategic Planning is clearly labelled as scenario/demo
modelling. - \[ \] Reports can be previewed and exported if export is
implemented. - \[ \] Assistant context is executive-specific and
aggregate-first. - \[ \] Browser checks and screenshots pass. - \[ \]
Lint, type-check, tests and build pass.

## Milestone 6 --- Global AI Assistant and Cross-Workspace Demo Flows

Tasks: 1. Complete the shared Assistant Drawer. 2. Implement page-aware
suggested actions. 3. Implement demo responses or approved model
integration. 4. Show AI/automation status without overstating execution.
5. Implement the offer-to-onboarding handoff. 6. Implement employee
request-to-HR-task flow. 7. Ensure role-appropriate views of shared
records. 8. Add clear simulated/preview labels.

Acceptance criteria: - \[ \] Assistant opens from all three
workspaces. - \[ \] Context shown matches current role and page. - \[ \]
Suggested actions are relevant to the current page. - \[ \] Mock
Assistant responses are visibly marked as demo where appropriate. - \[
\] Cross-workspace flows update shared mock state consistently. - \[ \]
No simulated action claims to contact external systems. - \[ \]
Role-specific UI does not expose unauthorized mock fields. - \[ \]
Browser verification covers each end-to-end flow.

## Milestone 7 --- Final QA, Polish and Handover

Tasks: 1. Run full lint, type-check, unit test, e2e test and production
build. 2. Inspect all routes. 3. Test all primary navigation and
buttons. 4. Test form validation and error handling. 5. Test
empty/loading/error/success states. 6. Test 1440px desktop and 390px
mobile layouts. 7. Inspect browser console and failed network requests.
8. Check accessibility basics: labels, keyboard focus, contrast and
semantic structure. 9. Check performance and avoid unnecessary heavy
dependencies. 10. Update README and all technical/product docs. 11.
Create final walkthrough with screenshots and evidence. 12. Provide a
known-limitations list and next-step recommendations.

Acceptance criteria: - \[ \] All milestone acceptance criteria remain
satisfied. - \[ \] No critical or high-severity UI/runtime bugs
remain. - \[ \] All routes load successfully. - \[ \] No dead primary
buttons. - \[ \] No horizontal overflow at target viewports. - \[ \] No
console errors in tested flows. - \[ \] Lint passes. - \[ \] Type-check
passes. - \[ \] Unit tests pass. - \[ \] E2E tests pass for critical
journeys. - \[ \] Production build passes. - \[ \] Final screenshots
included. - \[ \] README setup instructions verified. - \[ \] Final
walkthrough documents exact evidence and remaining limitations.

------------------------------------------------------------------------

# 10. Required Critical User Journeys

These journeys must be implemented and browser-tested.

## Journey A --- HR creates a job and reviews a candidate

1.  Switch to HR Workspace.
2.  Open Recruitment → Job Management.
3.  Create a new job using the form.
4.  Save it as Open or Draft.
5.  Confirm it appears in the job list and Overview metrics.
6.  Open Resume Screening.
7.  Select the job.
8.  Upload a synthetic resume or use a built-in sample resume.
9.  Run the demo parsing/matching flow.
10. Review extracted information and evidence.
11. Save candidate/application.
12. Open Candidate Management and confirm the record exists.

Expected result: job, candidate, application and matching result are
linked consistently in mock state.

## Journey B --- HR schedules an interview and prepares an offer

1.  Open Candidate Management.
2.  Open a candidate application.
3.  Move it to the interview stage through a user action.
4.  Open Interview Management.
5.  Create a mock interview.
6.  Submit structured feedback.
7.  Open Offer Management.
8.  Create a mock offer.
9.  Approve it through the simulated approval flow.
10. Mark it accepted.
11. Confirm an onboarding handoff appears in HR Operations.

Expected result: application/interview/offer states remain consistent;
no real email or calendar event is sent.

## Journey C --- Employee submits a leave request

1.  Switch to Employee Portal.
2.  Open Leave & Attendance.
3.  View the synthetic leave balance.
4.  Submit a leave request.
5.  Confirm success feedback.
6.  Open My Requests and confirm the request is visible.
7.  Switch to HR Workspace → Task Center.
8.  Confirm the corresponding task is visible.
9.  Simulate HR review/approval.
10. Confirm the employee sees the updated status.

Expected result: shared mock state is consistent across both workspaces.

## Journey D --- Executive reviews workforce performance

1.  Switch to Executive Dashboard.
2.  Open Executive Overview.
3.  Review aggregate KPI cards.
4.  Open Workforce Analytics.
5.  Filter by department or period.
6.  Open Talent Acquisition.
7.  Review recruitment funnel and hiring metrics.
8.  Open Labor Cost and review aggregate cost data.
9.  Open Strategic Planning and adjust a scenario input if implemented.
10. Confirm no individual sensitive records are exposed.

Expected result: executive views use the same synthetic source data and
remain aggregate-first.

## Journey E --- Contextual AI Assistant

1.  Open Assistant on an Employee page.
2.  Confirm employee-specific context and suggested actions.
3.  Navigate to HR Resume Screening.
4.  Open Assistant and confirm recruitment context.
5.  Navigate to Executive Workforce Analytics.
6.  Open Assistant and confirm executive/aggregate context.
7.  Confirm the Assistant does not expose data outside the current
    role's access scope.

Expected result: one shared component, role/page-aware behavior,
permission-aware context.

------------------------------------------------------------------------

# 11. Testing and Verification Standard

## 11.1 Required commands

Use the actual package scripts defined in `package.json`. Prefer
standard scripts such as:

``` bash
npm run lint
npx tsc --noEmit
npm run test
npm run test:e2e
npm run build
```

If the project uses pnpm, use the equivalent `pnpm` commands. If a
script does not exist, add it or document why it is not applicable. Do
not report a skipped command as passed.

## 11.2 Browser verification

Use Antigravity's browser capability: - In Antigravity IDE, invoke
`/browser` to use the configured Chrome browser subagent. - In
Antigravity App, use the built-in browser if available. - Open the
actual local development server. - Test the real page and
interactions. - Inspect console errors and failed network requests. -
Capture desktop 1440px and narrow 390px screenshots. - Record the exact
routes and viewport dimensions.

Do not rely only on code inspection or screenshots of static mockups.

## 11.3 Visual verification

For each role: - Sidebar and header alignment. - Page title and content
hierarchy. - Card spacing and typography. - Table density and
overflow. - Chart labels and legends. - Modal/Drawer positioning. -
Assistant Drawer overlap and close behavior. - Responsive behavior. -
Empty/loading/error states.

## 11.4 Accessibility baseline

-   All form inputs have labels.
-   Buttons have accessible names.
-   Interactive controls are keyboard accessible.
-   Focus states are visible.
-   Status is not communicated by color alone.
-   Use semantic headings and landmarks.
-   Check text contrast for primary content.

------------------------------------------------------------------------

# 12. Required Documentation Deliverables

Maintain these documents as the implementation evolves:

  ------------------------------------------------------------------------------
  File                                       Required content
  ------------------------------------------ -----------------------------------
  `01_PRODUCT_VISION.md`                     Product goals, users, business
                                             value

  `02_PRODUCT_ARCHITECTURE.md`               Three workspaces, five layers,
                                             shared services

  `03_PRODUCT_SITEMAP.md`                    Complete navigation and route
                                             inventory

  `04_EMPLOYEE_PORTAL_REQUIREMENTS.md`       Employee page/function requirements

  `05_HR_WORKSPACE_REQUIREMENTS.md`          HR page/function requirements

  `06_EXECUTIVE_DASHBOARD_REQUIREMENTS.md`   Executive pages and aggregate data
                                             policy

  `07_AI_CAPABILITY_SPECIFICATION.md`        Type A/B/C classification and AI
                                             boundaries

  `08_TECHNICAL_ARCHITECTURE.md`             Future backend/service architecture

  `09_DATABASE_DESIGN.md`                    Future entities, relations and
                                             sensitive fields

  `10_API_SPECIFICATION.md`                  Proposed future API contracts

  `11_MOCK_DATA_SPECIFICATION.md`            Synthetic data schemas and
                                             relationships

  `12_DEMO_IMPLEMENTATION_PLAN.md`           Implemented vs simulated vs future
                                             scope

  `13_PRODUCT_ROADMAP.md`                    L1 → L2 → L3 → L4 → L5 roadmap

  `DECISIONS.md`                             Material decisions, date, rationale
                                             and impact
  ------------------------------------------------------------------------------

At the end of every milestone: - Update relevant documents. - Update
README if setup/commands/routes changed. - Produce a walkthrough with
exact verification evidence. - Record unresolved decisions and technical
debt.

------------------------------------------------------------------------

# 13. Definition of Done

A milestone is **DONE** only if all applicable conditions are met:

1.  Required functionality exists.
2.  Acceptance criteria are checked against the actual implementation.
3.  Lint passes.
4.  Type-check passes.
5.  Relevant unit tests pass.
6.  Relevant E2E/browser tests pass.
7.  Production build passes (for milestones where build validation
    applies).
8.  Browser screenshots are captured for UI milestones.
9.  No known critical console/runtime errors remain.
10. Documentation and walkthrough are updated.
11. Any incomplete requirement is explicitly listed as a limitation.
12. The user has reviewed and accepted the milestone.

Use this status vocabulary: - `NOT STARTED` - `IN PROGRESS` -
`BLOCKED` - `READY FOR REVIEW` - `ACCEPTED`

Do not mark a milestone `ACCEPTED` until the user accepts it.

------------------------------------------------------------------------

# 14. First Instruction to Antigravity

Start with **Milestone 0 only**.

Do not immediately build all pages.

First: 1. Inspect the existing workspace. 2. Summarize the current
repository state. 3. Identify missing prerequisites. 4. Propose the
exact Milestone 0 implementation plan. 5. List files to create or
modify. 6. List commands to run. 7. List acceptance checks and evidence
to capture. 8. Wait for approval before making broad changes.

After Milestone 0 is accepted, proceed to Milestone 1. Continue one
milestone at a time.

The final product must be a coherent, polished, interactive HR platform
demo---not a collection of unrelated static dashboard screenshots.

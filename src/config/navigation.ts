export type WorkspaceRole = "employee" | "hr" | "executive";

export type NavIconName =
  | "home"
  | "user"
  | "calendar"
  | "wallet"
  | "headphones"
  | "graduation-cap"
  | "inbox"
  | "book-open"
  | "layout-dashboard"
  | "users"
  | "briefcase"
  | "workflow"
  | "award"
  | "bar-chart"
  | "check-square"
  | "library"
  | "settings"
  | "trending-up"
  | "target"
  | "heart-handshake"
  | "dollar-sign"
  | "compass"
  | "file-text";

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  icon: NavIconName;
  layerTag?: string;
  children?: Omit<NavItemConfig, "icon" | "children">[];
}

export interface NavGroupConfig {
  id: string;
  label: string;
  items: NavItemConfig[];
}

export interface RoleConfig {
  role: WorkspaceRole;
  label: string;
  shortLabel: string;
  defaultRoute: string;
  description: string;
  demoUserName: string;
  demoUserTitle: string;
  demoUserInitials: string;
  accessScope: string;
}

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

export interface RouteMeta {
  path: string;
  role: WorkspaceRole;
  title: string;
  description: string;
  layer: string;
  breadcrumbs: BreadcrumbSegment[];
  plannedCapabilities: string[];
  suggestedPrompts: string[];
}

export const ROLE_CONFIGS: Record<WorkspaceRole, RoleConfig> = {
  employee: {
    role: "employee",
    label: "Employee Portal",
    shortLabel: "Employee",
    defaultRoute: "/employee",
    description: "Self-service workspace for personal HR records, requests, and policies.",
    demoUserName: "Alex Chen",
    demoUserTitle: "Senior Product Designer (Demo)",
    demoUserInitials: "AC",
    accessScope: "Personal self-service & employee-visible policies",
  },
  hr: {
    role: "hr",
    label: "HR Workspace",
    shortLabel: "HR Team",
    defaultRoute: "/hr",
    description: "Operational workspace across L1–L5 HR modules, Task Center, and Knowledge Base.",
    demoUserName: "Maya Lin",
    demoUserTitle: "HR Business Partner (Demo)",
    demoUserInitials: "ML",
    accessScope: "HR operational scope (L1–L5) · Demo permissions",
  },
  executive: {
    role: "executive",
    label: "Executive Dashboard",
    shortLabel: "Executive",
    defaultRoute: "/executive",
    description: "Aggregate-first workforce analytics, talent strategy, and labor cost insights.",
    demoUserName: "Elena Vance",
    demoUserTitle: "VP of People & Strategy (Demo)",
    demoUserInitials: "EV",
    accessScope: "Aggregate-first · Individual PII & payslips restricted",
  },
};

export const WORKSPACE_NAV_GROUPS: Record<WorkspaceRole, NavGroupConfig[]> = {
  employee: [
    {
      id: "emp-core",
      label: "Self-Service",
      items: [
        { id: "emp-home", label: "Home", href: "/employee", icon: "home" },
        { id: "emp-profile", label: "My Profile", href: "/employee/profile", icon: "user" },
        {
          id: "emp-leave",
          label: "Leave & Attendance",
          href: "/employee/leave",
          icon: "calendar",
        },
        {
          id: "emp-payroll",
          label: "Payroll & Benefits",
          href: "/employee/payroll",
          icon: "wallet",
        },
        {
          id: "emp-services",
          label: "HR Services",
          href: "/employee/services",
          icon: "headphones",
        },
      ],
    },
    {
      id: "emp-growth",
      label: "Growth & Knowledge",
      items: [
        {
          id: "emp-learning",
          label: "Learning & Development",
          href: "/employee/learning",
          icon: "graduation-cap",
        },
        {
          id: "emp-requests",
          label: "My Requests",
          href: "/employee/requests",
          icon: "inbox",
        },
        {
          id: "emp-knowledge",
          label: "Company Knowledge",
          href: "/employee/knowledge",
          icon: "book-open",
        },
      ],
    },
  ],
  hr: [
    {
      id: "hr-main",
      label: "Workspace",
      items: [{ id: "hr-overview", label: "Overview", href: "/hr", icon: "layout-dashboard" }],
    },
    {
      id: "hr-modules",
      label: "Business Modules (L1–L5)",
      items: [
        {
          id: "hr-employees",
          label: "Employee Management",
          href: "/hr/employees",
          icon: "users",
          layerTag: "L1",
        },
        {
          id: "hr-recruitment",
          label: "Recruitment",
          href: "/hr/recruitment",
          icon: "briefcase",
          layerTag: "L2",
          children: [
            {
              id: "hr-rec-overview",
              label: "Recruitment Overview",
              href: "/hr/recruitment",
            },
            {
              id: "hr-rec-jobs",
              label: "Job Management",
              href: "/hr/recruitment/jobs",
            },
            {
              id: "hr-rec-screening",
              label: "Resume Screening",
              href: "/hr/recruitment/screening",
            },
            {
              id: "hr-rec-candidates",
              label: "Candidate Management",
              href: "/hr/recruitment/candidates",
            },
            {
              id: "hr-rec-interviews",
              label: "Interview Management",
              href: "/hr/recruitment/interviews",
            },
            {
              id: "hr-rec-offers",
              label: "Offer Management",
              href: "/hr/recruitment/offers",
            },
          ],
        },
        {
          id: "hr-operations",
          label: "HR Operations",
          href: "/hr/operations",
          icon: "workflow",
          layerTag: "L3",
        },
        {
          id: "hr-talent",
          label: "Talent Management",
          href: "/hr/talent",
          icon: "award",
          layerTag: "L4",
        },
        {
          id: "hr-analytics",
          label: "HR Analytics",
          href: "/hr/analytics",
          icon: "bar-chart",
          layerTag: "L5",
        },
      ],
    },
    {
      id: "hr-shared",
      label: "Shared Operations",
      items: [
        { id: "hr-tasks", label: "Task Center", href: "/hr/tasks", icon: "check-square" },
        { id: "hr-knowledge", label: "Knowledge Base", href: "/hr/knowledge", icon: "library" },
        {
          id: "hr-settings",
          label: "Settings & Permissions",
          href: "/hr/settings",
          icon: "settings",
        },
      ],
    },
  ],
  executive: [
    {
      id: "exec-overview",
      label: "Executive Insights",
      items: [
        {
          id: "exec-home",
          label: "Executive Overview",
          href: "/executive",
          icon: "layout-dashboard",
        },
        {
          id: "exec-workforce",
          label: "Workforce Analytics",
          href: "/executive/workforce",
          icon: "trending-up",
        },
        {
          id: "exec-recruitment",
          label: "Talent Acquisition",
          href: "/executive/recruitment",
          icon: "target",
        },
        {
          id: "exec-talent",
          label: "Talent & Skills",
          href: "/executive/talent",
          icon: "award",
        },
      ],
    },
    {
      id: "exec-strategy",
      label: "Organization & Strategy",
      items: [
        {
          id: "exec-culture",
          label: "People & Culture",
          href: "/executive/culture",
          icon: "heart-handshake",
        },
        {
          id: "exec-costs",
          label: "Labor Cost",
          href: "/executive/costs",
          icon: "dollar-sign",
        },
        {
          id: "exec-planning",
          label: "Strategic Planning",
          href: "/executive/planning",
          icon: "compass",
        },
        {
          id: "exec-reports",
          label: "Reports",
          href: "/executive/reports",
          icon: "file-text",
        },
      ],
    },
  ],
};

export const ROUTE_METADATA: Record<string, RouteMeta> = {
  // Employee Portal
  "/employee": {
    path: "/employee",
    role: "employee",
    title: "Employee Home",
    description: "Personal HR overview, quick service shortcuts, and request status summary.",
    layer: "L1 · Employee Portal",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "Home" }],
    plannedCapabilities: [
      "Personal leave balance and upcoming schedule summary",
      "Quick shortcuts to Leave, Payroll, HR Services, and Knowledge",
      "Recent request status summary synced with My Requests",
    ],
    suggestedPrompts: [
      "Summarize my upcoming HR tasks and recent requests",
      "How do I apply for annual leave or request a certificate?",
      "Where can I find the updated remote work policy?",
    ],
  },
  "/employee/profile": {
    path: "/employee/profile",
    role: "employee",
    title: "My Profile",
    description: "View employment details, reporting line, and editable demo contact info.",
    layer: "L1 · Employee Service",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "My Profile" }],
    plannedCapabilities: [
      "Synthetic employee profile header and department assignment",
      "Editable demo emergency contact and work preferences",
      "Direct shortcut to submit formal info update requests",
    ],
    suggestedPrompts: [
      "Which profile fields can I update directly vs via HR review?",
      "Draft an HR request to update my legal name",
      "Explain my employment classification and team structure",
    ],
  },
  "/employee/leave": {
    path: "/employee/leave",
    role: "employee",
    title: "Leave & Attendance",
    description: "Track leave balances, submit leave applications, and view attendance logs.",
    layer: "L3 · Workflow Automation",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "Leave & Attendance" }],
    plannedCapabilities: [
      "Deterministic leave balance breakdown (Annual, Sick, Personal)",
      "Validated leave request form that syncs with My Requests & HR Task Center",
      "Attendance history and correction request submission",
    ],
    suggestedPrompts: [
      "Check how many annual leave days are required for a 5-day trip",
      "Summarize the sick leave documentation policy",
      "Help me draft a leave handover note for my manager",
    ],
  },
  "/employee/payroll": {
    path: "/employee/payroll",
    role: "employee",
    title: "Payroll & Benefits",
    description: "Inspect synthetic payslip breakdowns, benefits coverage, and demo claims.",
    layer: "L3 · Payroll & Benefits",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "Payroll & Benefits" }],
    plannedCapabilities: [
      "Monthly synthetic payslip breakdown clearly labelled demo-only",
      "Benefits plan overview and wellness allowance summary",
      "Mock reimbursement claim history and status preview",
    ],
    suggestedPrompts: [
      "Explain the tax and deduction line items on a standard payslip",
      "What wellness benefits are included in the demo plan?",
      "How do I submit an expense or insurance claim?",
    ],
  },
  "/employee/services": {
    path: "/employee/services",
    role: "employee",
    title: "HR Services",
    description: "Request employment verification letters, contract copies, and workplace support.",
    layer: "L1 · Employee Service",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "HR Services" }],
    plannedCapabilities: [
      "Employment verification & income letter request templates",
      "Contract copy and personal record change workflows",
      "Submitted tickets routed directly to My Requests and HR Task Center",
    ],
    suggestedPrompts: [
      "Draft an employment verification letter request for visa renewal",
      "What is the typical SLA for HR document requests?",
      "Help me categorize a workplace equipment enquiry",
    ],
  },
  "/employee/learning": {
    path: "/employee/learning",
    role: "employee",
    title: "Learning & Development",
    description: "Browse internal courses, active enrollments, skills profile, and career paths.",
    layer: "L4 · Talent Management",
    breadcrumbs: [
      { label: "Employee Portal", href: "/employee" },
      { label: "Learning & Development" },
    ],
    plannedCapabilities: [
      "Active enrollments and completion progress tracking",
      "Filterable enterprise course catalog",
      "Role-aligned skills overview and career development preview",
    ],
    suggestedPrompts: [
      "Recommend courses to strengthen product strategy skills",
      "Summarize my current learning progress this quarter",
      "What skills map to the next seniority level?",
    ],
  },
  "/employee/requests": {
    path: "/employee/requests",
    role: "employee",
    title: "My Requests",
    description: "Single unified destination to track leave, HR service, and correction requests.",
    layer: "L1 · Request Tracking",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "My Requests" }],
    plannedCapabilities: [
      "Unified request table with status filters and timeline detail",
      "Live reflection of leave and HR service submissions",
      "Synced status updates when HR approves or comments in Task Center",
    ],
    suggestedPrompts: [
      "Which of my submitted requests are still pending HR review?",
      "Explain what 'In Review' means for an HR service ticket",
      "Draft a polite follow-up note for an overdue request",
    ],
  },
  "/employee/knowledge": {
    path: "/employee/knowledge",
    role: "employee",
    title: "Company Knowledge",
    description: "Search and browse employee-visible handbooks, leave rules, and HR policies.",
    layer: "L1 · HR Knowledge",
    breadcrumbs: [{ label: "Employee Portal", href: "/employee" }, { label: "Company Knowledge" }],
    plannedCapabilities: [
      "Keyword search and category filtering across employee-visible docs",
      "Structured policy reader with version and effective date metadata",
      "Role-scoped visibility excluding internal HR-only guidelines",
    ],
    suggestedPrompts: [
      "Summarize the hybrid work and core hours policy",
      "What are the parental leave eligibility rules?",
      "Find reimbursement limits for business travel",
    ],
  },

  // HR Workspace
  "/hr": {
    path: "/hr",
    role: "hr",
    title: "HR Workspace Overview",
    description:
      "Operational command center across recruitment, employee lifecycle, and pending tasks.",
    layer: "Platform · HR Overview",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "Overview" }],
    plannedCapabilities: [
      "Deterministic KPI summary derived from shared mock repository",
      "Pending approvals, open requisitions, and onboarding handoffs",
      "Quick launchpad into L1–L5 HR modules and Task Center",
    ],
    suggestedPrompts: [
      "Summarize high-priority HR operations and pending tasks today",
      "Which open requisitions have candidates awaiting review?",
      "Show upcoming onboarding starts across departments",
    ],
  },
  "/hr/employees": {
    path: "/hr/employees",
    role: "hr",
    title: "Employee Management",
    description: "Searchable directory, employee profiles, documents, and benefits overview.",
    layer: "L1 · Employee Management",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "Employee Management" }],
    plannedCapabilities: [
      "Filterable ~500 synthetic employee directory across 7 departments",
      "Tabbed profile drawer/page for job, documents, and benefits",
      "Direct visibility into onboarding status and lifecycle stage",
    ],
    suggestedPrompts: [
      "Summarize department headcount distribution",
      "List employees currently in onboarding status",
      "Draft an onboarding welcome checklist for a new hire",
    ],
  },
  "/hr/recruitment": {
    path: "/hr/recruitment",
    role: "hr",
    title: "Recruitment Overview",
    description: "Deterministic hiring funnel, open requisitions progress, and recruitment tasks.",
    layer: "L2 · Talent Acquisition",
    breadcrumbs: [
      { label: "HR Workspace", href: "/hr" },
      { label: "Recruitment", href: "/hr/recruitment" },
      { label: "Overview" },
    ],
    plannedCapabilities: [
      "Deterministic recruitment funnel metrics computed from mock applications",
      "Open job requisitions progress and bottleneck indicators",
      "Seamless navigation across the 6-page L2 recruitment suite",
    ],
    suggestedPrompts: [
      "Where is the largest drop-off in our current hiring funnel?",
      "Summarize open engineering requisitions and stage counts",
      "Which interviews need structured feedback this week?",
    ],
  },
  "/hr/recruitment/jobs": {
    path: "/hr/recruitment/jobs",
    role: "hr",
    title: "Job Management",
    description: "Create and manage requisitions, edit JDs, and track approval states.",
    layer: "L2 · Talent Acquisition",
    breadcrumbs: [
      { label: "HR Workspace", href: "/hr" },
      { label: "Recruitment", href: "/hr/recruitment" },
      { label: "Job Management" },
    ],
    plannedCapabilities: [
      "Validated create/edit job requisition forms (Open, Draft, Closed)",
      "Optional AI-assisted JD drafting (clearly labelled & user-editable)",
      "Deterministic requisition status updates reflected in Overview",
    ],
    suggestedPrompts: [
      "Draft a structured job description for a Senior Frontend Engineer",
      "Review required vs preferred skills for this requisition",
      "Suggest inclusive wording improvements for a JD",
    ],
  },
  "/hr/recruitment/screening": {
    path: "/hr/recruitment/screening",
    role: "hr",
    title: "Resume Screening",
    description:
      "Upload synthetic resumes, review extracted evidence, and prepare interview questions.",
    layer: "L2 · Talent Acquisition",
    breadcrumbs: [
      { label: "HR Workspace", href: "/hr" },
      { label: "Recruitment", href: "/hr/recruitment" },
      { label: "Resume Screening" },
    ],
    plannedCapabilities: [
      "Client-side file validation and synthetic sample resume selector",
      "Evidence-linked requirement matching with explicit uncertainty notes",
      "Human-in-the-loop candidate save (no autonomous rejection)",
    ],
    suggestedPrompts: [
      "Explain the matching evidence and gaps for this candidate",
      "Generate 5 targeted technical interview questions from the resume",
      "Check which job requirements lack explicit resume evidence",
    ],
  },
  "/hr/recruitment/candidates": {
    path: "/hr/recruitment/candidates",
    role: "hr",
    title: "Candidate Management",
    description: "Candidate directory, pipeline stage tracking, notes, and application history.",
    layer: "L2 · Talent Acquisition",
    breadcrumbs: [
      { label: "HR Workspace", href: "/hr" },
      { label: "Recruitment", href: "/hr/recruitment" },
      { label: "Candidate Management" },
    ],
    plannedCapabilities: [
      "Searchable candidate pipeline table and stage filters",
      "Explicit HR-driven stage transitions synced with funnel metrics",
      "Candidate profile drawer with notes and linked applications",
    ],
    suggestedPrompts: [
      "Summarize candidate pipeline stages and time-in-stage",
      "Prepare an optional neutral summary of candidate notes",
      "List candidates ready to advance to interview scheduling",
    ],
  },
  "/hr/recruitment/interviews": {
    path: "/hr/recruitment/interviews",
    role: "hr",
    title: "Interview Management",
    description: "Schedule interviews, check conflicts deterministically, and collect feedback.",
    layer: "L2 · Talent Acquisition",
    breadcrumbs: [
      { label: "HR Workspace", href: "/hr" },
      { label: "Recruitment", href: "/hr/recruitment" },
      { label: "Interview Management" },
    ],
    plannedCapabilities: [
      "Interview schedule list/calendar and interviewer assignment",
      "Deterministic slot conflict detection and feedback submission form",
      "Optional AI-assisted interview question suggestions",
    ],
    suggestedPrompts: [
      "Draft a structured interviewer scorecard template",
      "Summarize submitted feedback for upcoming hiring debriefs",
      "Generate behavioral follow-up questions for leadership rounds",
    ],
  },
  "/hr/recruitment/offers": {
    path: "/hr/recruitment/offers",
    role: "hr",
    title: "Offer Management",
    description:
      "Prepare offer drafts, simulate approval workflow, and trigger onboarding handoff.",
    layer: "L2 · Talent Acquisition",
    breadcrumbs: [
      { label: "HR Workspace", href: "/hr" },
      { label: "Recruitment", href: "/hr/recruitment" },
      { label: "Offer Management" },
    ],
    plannedCapabilities: [
      "Template-based offer letter preview (clearly marked simulated)",
      "Simulated HR/Manager approval workflow without real compensation processing",
      "Accepting an offer creates a linked onboarding task in HR Operations",
    ],
    suggestedPrompts: [
      "Check required pre-approval steps before issuing a demo offer",
      "Draft a welcome summary to accompany an accepted offer",
      "Verify what onboarding tasks trigger when an offer is accepted",
    ],
  },
  "/hr/operations": {
    path: "/hr/operations",
    role: "hr",
    title: "HR Operations",
    description:
      "Manage onboarding handoffs, offboarding checklists, leave approvals, and payroll previews.",
    layer: "L3 · HR Workflow Automation",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "HR Operations" }],
    plannedCapabilities: [
      "Onboarding queue receiving automated handoffs from accepted offers",
      "Offboarding, leave workflow, and document verification previews",
      "Payroll cycle readiness checklist (demo-only)",
    ],
    suggestedPrompts: [
      "List pending onboarding checklists triggered by recent offers",
      "Summarize open leave and document workflow bottlenecks",
      "Generate a Day-1 IT & HR onboarding reminder template",
    ],
  },
  "/hr/talent": {
    path: "/hr/talent",
    role: "hr",
    title: "Talent Management",
    description:
      "Skills inventory, learning tracking, performance cycles, and succession previews.",
    layer: "L4 · Talent Management",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "Talent Management" }],
    plannedCapabilities: [
      "Organizational skills coverage and training completion summaries",
      "Performance cycle progress and career framework previews",
      "Succession readiness placeholders (human-owned decisions)",
    ],
    suggestedPrompts: [
      "Highlight departments with the largest AI/cloud skill gaps",
      "Summarize learning completion rates across teams",
      "Draft a structured performance calibration agenda for HRBPs",
    ],
  },
  "/hr/analytics": {
    path: "/hr/analytics",
    role: "hr",
    title: "HR Analytics",
    description:
      "Operational charts for headcount, hiring velocity, attrition, and workforce planning.",
    layer: "L5 · Workforce Intelligence",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "HR Analytics" }],
    plannedCapabilities: [
      "Deterministic department headcount, attrition, and hiring charts",
      "Shared calculation utilities synchronized with Executive metrics",
      "Filterable operational cohort views",
    ],
    suggestedPrompts: [
      "Explain the primary drivers of Q4 hiring velocity",
      "Compare voluntary attrition trends across departments",
      "Draft a monthly HR metrics summary for leadership",
    ],
  },
  "/hr/tasks": {
    path: "/hr/tasks",
    role: "hr",
    title: "Task Center",
    description:
      "Unified queue for My Tasks, Pending Approvals, Assigned Tasks, and Completed Tasks.",
    layer: "Platform · Task Center",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "Task Center" }],
    plannedCapabilities: [
      "Aggregated action items from Employee Leave, HR Services, and Recruitment",
      "Simulated approve/reject actions updating employee My Requests",
      "Tab-based filtering across My Tasks and Pending Approvals",
    ],
    suggestedPrompts: [
      "Prioritize pending employee leave and service approvals",
      "Which onboarding tasks are due within the next 48 hours?",
      "Summarize completed HR tasks from this week",
    ],
  },
  "/hr/knowledge": {
    path: "/hr/knowledge",
    role: "hr",
    title: "Knowledge Base",
    description: "Manage HR policies, recruitment guidelines, and employee handbook visibility.",
    layer: "L1 · Knowledge Management",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "Knowledge Base" }],
    plannedCapabilities: [
      "Full library of Employee-visible and HR-internal documents",
      "Search, category filters, and version metadata inspection",
      "Shared policy retrieval backing Employee Company Knowledge",
    ],
    suggestedPrompts: [
      "Which policies are restricted to HR-only visibility?",
      "Review recruitment guideline updates for structured interviews",
      "Draft a policy summary announcement for employees",
    ],
  },
  "/hr/settings": {
    path: "/hr/settings",
    role: "hr",
    title: "Settings & Permissions",
    description: "Demo workspace configuration, role boundary reference, and AI feature toggles.",
    layer: "Platform · Governance",
    breadcrumbs: [{ label: "HR Workspace", href: "/hr" }, { label: "Settings & Permissions" }],
    plannedCapabilities: [
      "Transparent view of demo RBAC rules across Employee, HR, and Executive",
      "Modular AI capability toggle preview (confirming core app resilience)",
      "Demo session reset and synthetic dataset info",
    ],
    suggestedPrompts: [
      "Explain how Executive aggregate-first permissions differ from HR",
      "What happens to core workflows if AI capabilities are disabled?",
      "Summarize data governance rules for uploaded resumes",
    ],
  },

  // Executive Dashboard
  "/executive": {
    path: "/executive",
    role: "executive",
    title: "Executive Overview",
    description:
      "Aggregate-first enterprise workforce KPIs, hiring health, and strategic highlights.",
    layer: "L5 · Executive Overview",
    breadcrumbs: [
      { label: "Executive Dashboard", href: "/executive" },
      { label: "Executive Overview" },
    ],
    plannedCapabilities: [
      "Headcount, attrition, open-role fill rate, and engagement aggregates",
      "Strict exclusion of individual employee PII, payslips, and candidate details",
      "KPI definitions aligned 1:1 with shared synthetic workforce data",
    ],
    suggestedPrompts: [
      "Summarize key workforce health indicators this quarter",
      "Which departments show the highest hiring demand vs attrition?",
      "Draft an executive board summary from aggregate workforce KPIs",
    ],
  },
  "/executive/workforce": {
    path: "/executive/workforce",
    role: "executive",
    title: "Workforce Analytics",
    description: "Organization headcount trends, span of control, and departmental distribution.",
    layer: "L5 · Workforce Analytics",
    breadcrumbs: [
      { label: "Executive Dashboard", href: "/executive" },
      { label: "Workforce Analytics" },
    ],
    plannedCapabilities: [
      "Department and period filters across ~500 synthetic headcount",
      "Retention, tenure, and location mix charts (aggregate-only)",
      "Consistent cohort metrics derived from shared service calculations",
    ],
    suggestedPrompts: [
      "Compare Engineering and Sales headcount growth over the past year",
      "Highlight departmental retention outliers at aggregate level",
      "Summarize organizational span-of-control distribution",
    ],
  },
  "/executive/recruitment": {
    path: "/executive/recruitment",
    role: "executive",
    title: "Talent Acquisition",
    description: "Aggregate hiring funnel, time-to-fill trends, and offer acceptance rates.",
    layer: "L2 / L5 · Executive Hiring",
    breadcrumbs: [
      { label: "Executive Dashboard", href: "/executive" },
      { label: "Talent Acquisition" },
    ],
    plannedCapabilities: [
      "Aggregate requisition fulfillment and funnel conversion metrics",
      "Time-to-fill and offer acceptance rate by department",
      "Zero exposure of individual candidate PII or interview notes",
    ],
    suggestedPrompts: [
      "What is our aggregate offer acceptance rate this quarter?",
      "Which departments face the longest time-to-fill?",
      "Summarize hiring pipeline capacity against Q1 headcount targets",
    ],
  },
  "/executive/talent": {
    path: "/executive/talent",
    role: "executive",
    title: "Talent & Skills",
    description: "Enterprise skill readiness, leadership bench strength, and learning adoption.",
    layer: "L4 / L5 · Talent & Skills",
    breadcrumbs: [
      { label: "Executive Dashboard", href: "/executive" },
      { label: "Talent & Skills" },
    ],
    plannedCapabilities: [
      "Critical capability coverage heatmap across departments",
      "Aggregate learning hours and leadership readiness ratios",
      "No individual performance ratings or private career notes exposed",
    ],
    suggestedPrompts: [
      "Where are the highest-priority enterprise skill gaps?",
      "How has technical training adoption trended across departments?",
      "Summarize succession coverage for critical leadership roles",
    ],
  },
  "/executive/culture": {
    path: "/executive/culture",
    role: "executive",
    title: "People & Culture",
    description: "Aggregate engagement scores, eNPS trends, and retention sentiment summaries.",
    layer: "L5 · People & Culture",
    breadcrumbs: [
      { label: "Executive Dashboard", href: "/executive" },
      { label: "People & Culture" },
    ],
    plannedCapabilities: [
      "Anonymized survey engagement trends by department",
      "Early-tenure retention and internal mobility indicators",
      "Aggregate-only insights protecting respondent anonymity",
    ],
    suggestedPrompts: [
      "Summarize aggregate engagement trends across departments",
      "Compare first-year retention with company average",
      "Identify focus themes for next quarter's culture initiatives",
    ],
  },
  "/executive/costs": {
    path: "/executive/costs",
    role: "executive",
    title: "Labor Cost",
    description:
      "Departmental compensation budgets, variance tracking, and cost-per-hire aggregates.",
    layer: "L5 · Labor Cost",
    breadcrumbs: [{ label: "Executive Dashboard", href: "/executive" }, { label: "Labor Cost" }],
    plannedCapabilities: [
      "Aggregate budget vs actual labor cost by department (synthetic)",
      "Recruiting and training investment ratios",
      "Zero individual salary, bonus, or bank details exposed",
    ],
    suggestedPrompts: [
      "Summarize department labor cost variance against annual budget",
      "Compare cost-per-hire trends across technical vs GTM teams",
      "Highlight key budget drivers for upcoming headcount plans",
    ],
  },
  "/executive/planning": {
    path: "/executive/planning",
    role: "executive",
    title: "Strategic Planning",
    description:
      "Interactive scenario modeling for headcount growth, attrition, and budget impact.",
    layer: "L5 · Scenario Modeling",
    breadcrumbs: [
      { label: "Executive Dashboard", href: "/executive" },
      { label: "Strategic Planning" },
    ],
    plannedCapabilities: [
      "Deterministic what-if sliders clearly labelled as scenario/demo modeling",
      "Projected headcount, hiring load, and aggregate budget impact",
      "Exportable planning summary snapshots",
    ],
    suggestedPrompts: [
      "Model the hiring capacity needed for 15% Engineering growth",
      "Estimate budget impact if attrition drops by 2 percentage points",
      "Explain the key assumptions behind this demo planning scenario",
    ],
  },
  "/executive/reports": {
    path: "/executive/reports",
    role: "executive",
    title: "Executive Reports",
    description: "Curated aggregate board packs, quarterly workforce reviews, and report previews.",
    layer: "L5 · Reporting",
    breadcrumbs: [{ label: "Executive Dashboard", href: "/executive" }, { label: "Reports" }],
    plannedCapabilities: [
      "Standardized quarterly board & leadership workforce report previews",
      "Clearly labelled demo export / download actions",
      "Consistent numbers pulled from shared aggregate metrics",
    ],
    suggestedPrompts: [
      "Generate an executive summary for the Q4 People Review pack",
      "Which metrics belong in the monthly CFO-CHRO alignment report?",
      "Check data freshness and scope disclaimers for board reports",
    ],
  },
};

export function getRoleFromPath(pathname: string): WorkspaceRole {
  if (pathname.startsWith("/hr")) return "hr";
  if (pathname.startsWith("/executive")) return "executive";
  return "employee";
}

export function getRouteMeta(pathname: string, role: WorkspaceRole): RouteMeta {
  const normalized =
    pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const exact = ROUTE_METADATA[normalized];
  if (exact) return exact;

  const roleConfig = ROLE_CONFIGS[role];
  return {
    path: normalized,
    role,
    title: roleConfig.label,
    description: roleConfig.description,
    layer: "Platform",
    breadcrumbs: [{ label: roleConfig.label, href: roleConfig.defaultRoute }],
    plannedCapabilities: ["Unified workspace preview"],
    suggestedPrompts: ["Summarize what capabilities are available in this workspace"],
  };
}

export interface SearchableRouteItem {
  path: string;
  title: string;
  description: string;
  layer: string;
}

export function getAllRoutesForRole(role: WorkspaceRole): SearchableRouteItem[] {
  return Object.values(ROUTE_METADATA)
    .filter((item) => item.role === role)
    .map((item) => ({
      path: item.path,
      title: item.title,
      description: item.description,
      layer: item.layer,
    }));
}

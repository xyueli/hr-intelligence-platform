import { fakerEN as faker } from "@faker-js/faker";
import {
  DEPARTMENTS,
  type BenefitPlan,
  type Candidate,
  type Course,
  type DepartmentName,
  type Employee,
  type EmploymentStatus,
  type HrServiceRequest,
  type Interview,
  type JobRequisition,
  type KnowledgeDocument,
  type LeaveBalance,
  type LeaveRequest,
  type MatchingResult,
  type Offer,
  type OffboardingRecord,
  type OnboardingRecord,
  type PayslipSummary,
  type ResumeDocument,
  type TaskItem,
  type Application,
} from "@/types";

export const DEMO_ANCHOR_DATE = "2026-12-22";

export const DEPARTMENT_HEADCOUNT_PLAN: Record<DepartmentName, number> = {
  Engineering: 185,
  Product: 45,
  Sales: 105,
  Marketing: 40,
  Operations: 65,
  HR: 25,
  Finance: 35,
};

export const DEPARTMENT_BUDGETS_USD: Record<DepartmentName, number> = {
  Engineering: 29_500_000,
  Product: 7_200_000,
  Sales: 14_200_000,
  Marketing: 5_400_000,
  Operations: 7_100_000,
  HR: 3_250_000,
  Finance: 4_850_000,
};

const ROLE_TITLES_BY_DEPT: Record<DepartmentName, string[]> = {
  Engineering: [
    "Software Engineer",
    "Senior Software Engineer",
    "Staff Engineer",
    "Frontend Engineer",
    "Platform Engineer",
    "QA Automation Engineer",
  ],
  Product: ["Product Manager", "Senior Product Designer", "UX Researcher", "Group Product Manager"],
  Sales: ["Account Executive", "Enterprise AE", "Solutions Consultant", "Sales Development Rep"],
  Marketing: ["Product Marketing Manager", "Demand Gen Specialist", "Content Strategist"],
  Operations: ["People Operations Specialist", "IT Support Engineer", "Workplace Coordinator"],
  HR: ["HR Business Partner", "Technical Recruiter", "Talent Development Lead", "HR Specialist"],
  Finance: ["FP&A Analyst", "Senior Accountant", "Payroll Operations Lead"],
};

const SKILLS_BY_DEPT: Record<DepartmentName, string[]> = {
  Engineering: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Cloud Architecture"],
  Product: [
    "Product Strategy",
    "Design Systems",
    "User Research",
    "Roadmapping",
    "Experimentation",
  ],
  Sales: ["Enterprise Sales", "Pipeline Management", "Negotiation", "Account Planning"],
  Marketing: ["Lifecycle Marketing", "B2B Positioning", "Analytics", "Content Strategy"],
  Operations: ["Process Automation", "Vendor Management", "IT Provisioning", "SLA Governance"],
  HR: ["Talent Acquisition", "Employee Relations", "Compensation Modeling", "HRIS Workflows"],
  Finance: ["Financial Modeling", "Budget Variance", "Payroll Compliance", "Forecasting"],
};

const LOCATIONS = ["San Francisco", "New York", "Austin", "Seattle", "Remote (US)"];

const SALARY_BASE_BY_DEPT: Record<DepartmentName, number> = {
  Engineering: 152_000,
  Product: 148_000,
  Sales: 128_000,
  Marketing: 122_000,
  Operations: 102_000,
  HR: 118_000,
  Finance: 126_000,
};

export interface DemoStoreState {
  currentEmployeeId: string;
  aiAssistEnabled: boolean;
  employees: Employee[];
  leaveBalances: Record<string, LeaveBalance>;
  leaveRequests: LeaveRequest[];
  hrServiceRequests: HrServiceRequest[];
  payslips: PayslipSummary[];
  benefitPlans: BenefitPlan[];
  courses: Course[];
  jobs: JobRequisition[];
  resumes: ResumeDocument[];
  candidates: Candidate[];
  applications: Application[];
  matchingResults: MatchingResult[];
  interviews: Interview[];
  offers: Offer[];
  tasks: TaskItem[];
  onboardingRecords: OnboardingRecord[];
  offboardingRecords: OffboardingRecord[];
  knowledgeDocuments: KnowledgeDocument[];
}

function pad(num: number, width: number): string {
  return String(num).padStart(width, "0");
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad(month, 2)}-${pad(day, 2)}`;
}

export function createInitialDemoState(): DemoStoreState {
  faker.seed(20261222);
  faker.setDefaultRefDate(new Date("2026-12-22T09:00:00Z"));

  const employees: Employee[] = [];
  let empCounter = 1;

  // Deterministic department leads created first per department
  const departmentLeads = new Map<DepartmentName, { id: string; name: string }>();

  for (const dept of DEPARTMENTS) {
    const count = DEPARTMENT_HEADCOUNT_PLAN[dept];
    for (let i = 0; i < count; i += 1) {
      const id = `EMP-${pad(empCounter, 4)}`;
      const employeeCode = `HRI-${pad(1000 + empCounter, 4)}`;
      const isEmployeeDemoUser = dept === "Product" && i === 0;
      const isHrDemoUser = dept === "HR" && i === 0;

      let fullName = faker.person.fullName();
      let emailSlug = fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.|\.$/g, "");
      let roleTitle = faker.helpers.arrayElement(ROLE_TITLES_BY_DEPT[dept]);

      if (isEmployeeDemoUser) {
        fullName = "Alex Chen";
        emailSlug = "alex.chen";
        roleTitle = "Senior Product Designer";
      } else if (isHrDemoUser) {
        fullName = "Maya Lin";
        emailSlug = "maya.lin";
        roleTitle = "HR Business Partner";
      }

      const email = `${emailSlug}.${empCounter}@example.com`;
      const finalEmail = isEmployeeDemoUser
        ? "alex.chen@example.com"
        : isHrDemoUser
          ? "maya.lin@example.com"
          : email;

      let status: EmploymentStatus = "Active";
      if (!isEmployeeDemoUser && !isHrDemoUser) {
        const roll = empCounter % 50;
        if (roll === 3) status = "Onboarding";
        else if (roll === 17) status = "On Leave";
        else if (roll === 41) status = "Offboarding";
      }

      const hireYear = status === "Onboarding" ? 2026 : 2020 + (empCounter % 6);
      const hireMonth = status === "Onboarding" ? 12 : 1 + (empCounter % 11);
      const hireDay = 1 + (empCounter % 26);
      const levelNum = 3 + (empCounter % 5);

      const baseSalary =
        SALARY_BASE_BY_DEPT[dept] + (levelNum - 4) * 14_000 + ((empCounter % 7) - 3) * 2_500;

      const lead = departmentLeads.get(dept);
      const managerId = lead ? lead.id : null;
      const managerName = lead ? lead.name : null;

      const employee: Employee = {
        id,
        employeeCode,
        fullName,
        email: finalEmail,
        department: dept,
        roleTitle,
        level: `L${levelNum}`,
        location: LOCATIONS[empCounter % LOCATIONS.length],
        managerId,
        managerName,
        hireDate: toIsoDate(hireYear, hireMonth, hireDay),
        status,
        employmentType: empCounter % 25 === 0 ? "Contract" : "Full-time",
        phone: `+1-555-01${pad(empCounter % 100, 2)}`,
        annualBaseSalaryUsd: baseSalary,
        performanceBand:
          empCounter % 5 === 0 ? "Exceeds" : empCounter % 9 === 0 ? "Developing" : "Meets",
        engagementScore: 72 + (empCounter % 25),
        skills: faker.helpers.arrayElements(SKILLS_BY_DEPT[dept], 3),
      };

      if (!lead && i === 0) {
        departmentLeads.set(dept, { id, name: fullName });
      }

      employees.push(employee);
      empCounter += 1;
    }
  }

  const alex = employees.find((e) => e.email === "alex.chen@example.com") ?? employees[0];
  const maya = employees.find((e) => e.email === "maya.lin@example.com") ?? employees[1];

  const jobs: JobRequisition[] = [
    {
      id: "REQ-101",
      code: "JR-2026-101",
      title: "Senior Frontend Engineer (Design Systems)",
      department: "Engineering",
      location: "San Francisco",
      employmentType: "Full-time",
      headcountTarget: 2,
      hiringManagerId: alex.id,
      hiringManagerName: alex.fullName,
      status: "Open",
      approvalState: "Approved",
      summary:
        "Lead shared UI component architecture, accessibility standards, and performance optimization across enterprise web workflows.",
      requirements: [
        "5+ years of TypeScript and React production experience",
        "Design system tokens and WCAG accessibility expertise",
        "Next.js App Router and state management proficiency",
      ],
      preferredSkills: ["Tailwind CSS", "Vitest", "Playwright"],
      createdAt: "2026-11-12",
    },
    {
      id: "REQ-102",
      code: "JR-2026-102",
      title: "Staff Platform Engineer",
      department: "Engineering",
      location: "Remote (US)",
      employmentType: "Full-time",
      headcountTarget: 1,
      hiringManagerId: employees[2].id,
      hiringManagerName: employees[2].fullName,
      status: "Open",
      approvalState: "Approved",
      summary:
        "Architect scalable service boundaries, observability pipelines, and reliable data layers for enterprise HR workflows.",
      requirements: [
        "7+ years backend or platform architecture experience",
        "Distributed systems, PostgreSQL, and API contract governance",
        "Security & RBAC enforcement experience",
      ],
      preferredSkills: ["Node.js", "OpenTelemetry", "Kubernetes"],
      createdAt: "2026-11-18",
    },
    {
      id: "REQ-103",
      code: "JR-2026-103",
      title: "Enterprise Account Executive",
      department: "Sales",
      location: "New York",
      employmentType: "Full-time",
      headcountTarget: 2,
      hiringManagerId: employees[240].id,
      hiringManagerName: employees[240].fullName,
      status: "Open",
      approvalState: "Approved",
      summary:
        "Drive mid-market and enterprise customer acquisition across North America with consultative solution selling.",
      requirements: [
        "5+ years B2B SaaS closing experience",
        "Consistent quota attainment above $1.2M ARR",
        "Executive stakeholder communication skills",
      ],
      preferredSkills: ["HR Tech", "MEDDPICC"],
      createdAt: "2026-11-24",
    },
    {
      id: "REQ-104",
      code: "JR-2026-104",
      title: "Senior Product Manager — Workforce Analytics",
      department: "Product",
      location: "San Francisco",
      employmentType: "Full-time",
      headcountTarget: 1,
      hiringManagerId: alex.id,
      hiringManagerName: alex.fullName,
      status: "Open",
      approvalState: "Approved",
      summary:
        "Own executive analytics, scenario planning, and ethical AI governance experiences across L5 capabilities.",
      requirements: [
        "4+ years B2B analytics or enterprise SaaS product management",
        "Strong data modeling and KPI definition rigor",
        "Cross-functional execution with design and engineering",
      ],
      preferredSkills: ["SQL", "Workforce Planning"],
      createdAt: "2026-12-01",
    },
    {
      id: "REQ-105",
      code: "JR-2026-105",
      title: "People Operations Specialist",
      department: "Operations",
      location: "Austin",
      employmentType: "Full-time",
      headcountTarget: 1,
      hiringManagerId: maya.id,
      hiringManagerName: maya.fullName,
      status: "Open",
      approvalState: "Approved",
      summary:
        "Coordinate onboarding workflows, employee documentation, and compliance checklists across US hubs.",
      requirements: [
        "3+ years HR operations or onboarding coordination",
        "Experience with HRIS workflow audits and SLAs",
      ],
      preferredSkills: ["Onboarding Automation", "Compliance"],
      createdAt: "2026-12-05",
    },
    {
      id: "REQ-106",
      code: "JR-2026-106",
      title: "Lifecycle Marketing Lead",
      department: "Marketing",
      location: "Seattle",
      employmentType: "Full-time",
      headcountTarget: 1,
      hiringManagerId: employees[340].id,
      hiringManagerName: employees[340].fullName,
      status: "Draft",
      approvalState: "Draft",
      summary:
        "Design automated customer education, onboarding nurture campaigns, and executive event communications.",
      requirements: [
        "4+ years B2B lifecycle or growth marketing",
        "Attribution modeling and CRM campaign workflows",
      ],
      preferredSkills: ["Marketo", "Product Launches"],
      createdAt: "2026-12-10",
      isAiDrafted: true,
    },
    {
      id: "REQ-107",
      code: "JR-2026-107",
      title: "FP&A Manager — Workforce Budgeting",
      department: "Finance",
      location: "New York",
      employmentType: "Full-time",
      headcountTarget: 1,
      hiringManagerId: employees[470].id,
      hiringManagerName: employees[470].fullName,
      status: "Closed",
      approvalState: "Approved",
      summary: "Partner with People leadership on annual headcount and compensation planning.",
      requirements: [
        "5+ years FP&A experience in SaaS",
        "Headcount and compensation variance modeling",
      ],
      preferredSkills: ["Adaptive Insights"],
      createdAt: "2026-10-15",
    },
  ];

  const candidateSpecs: Array<{
    name: string;
    title: string;
    years: number;
    skills: string[];
    source: Candidate["source"];
    edu: string;
    jobId: string;
    stage: Application["stage"];
  }> = [
    {
      name: "Jordan Taylor",
      title: "Senior Frontend Engineer",
      years: 6,
      skills: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Design Systems"],
      source: "Inbound",
      edu: "B.S. Computer Science, UC Davis",
      jobId: "REQ-101",
      stage: "Offer",
    },
    {
      name: "Priya Nair",
      title: "Staff UI Architect",
      years: 8,
      skills: ["TypeScript", "React", "Accessibility", "Vitest", "Next.js"],
      source: "Referral",
      edu: "M.S. Human-Computer Interaction, Georgia Tech",
      jobId: "REQ-101",
      stage: "Interview",
    },
    {
      name: "Liam O'Connor",
      title: "Frontend Developer",
      years: 4,
      skills: ["React", "TypeScript", "CSS Modules"],
      source: "Sourced",
      edu: "B.S. Software Engineering, RIT",
      jobId: "REQ-101",
      stage: "Screening",
    },
    {
      name: "Sofia Martinez",
      title: "Platform Infrastructure Engineer",
      years: 8,
      skills: ["Node.js", "PostgreSQL", "Kubernetes", "API Security", "RBAC"],
      source: "Referral",
      edu: "M.S. Computer Science, UT Austin",
      jobId: "REQ-102",
      stage: "Interview",
    },
    {
      name: "Marcus Bennett",
      title: "Senior Backend Engineer",
      years: 6,
      skills: ["Node.js", "PostgreSQL", "Distributed Systems"],
      source: "Inbound",
      edu: "B.S. Computer Engineering, Purdue",
      jobId: "REQ-102",
      stage: "Screening",
    },
    {
      name: "Hannah Kim",
      title: "Enterprise Account Executive",
      years: 7,
      skills: ["Enterprise Sales", "MEDDPICC", "Executive Negotiation"],
      source: "Inbound",
      edu: "B.A. Economics, NYU",
      jobId: "REQ-103",
      stage: "Offer",
    },
    {
      name: "Devon Brooks",
      title: "Mid-Market Account Executive",
      years: 5,
      skills: ["Enterprise Sales", "Pipeline Management", "HR Tech"],
      source: "Sourced",
      edu: "B.S. Business Administration, Indiana University",
      jobId: "REQ-103",
      stage: "Interview",
    },
    {
      name: "Nadia Al-Mansoor",
      title: "Lead Analytics Product Manager",
      years: 6,
      skills: ["Product Strategy", "SQL", "Workforce Planning", "KPI Modeling"],
      source: "Referral",
      edu: "MBA, University of Michigan",
      jobId: "REQ-104",
      stage: "Screening",
    },
    {
      name: "Ethan Gallagher",
      title: "People Operations Coordinator",
      years: 4,
      skills: ["Onboarding Automation", "HRIS Workflows", "Compliance"],
      source: "Inbound",
      edu: "B.S. Human Resource Management, Penn State",
      jobId: "REQ-105",
      stage: "Applied",
    },
    {
      name: "Claire Dubois",
      title: "Senior FP&A Partner",
      years: 7,
      skills: ["Financial Modeling", "Budget Variance", "Forecasting"],
      source: "Agency",
      edu: "B.S. Finance, Boston College",
      jobId: "REQ-107",
      stage: "Hired",
    },
    {
      name: "Noah Takahashi",
      title: "Design Systems Engineer",
      years: 5,
      skills: ["React", "TypeScript", "Playwright", "Tailwind CSS"],
      source: "Inbound",
      edu: "B.S. Computer Science, University of Washington",
      jobId: "REQ-101",
      stage: "Applied",
    },
    {
      name: "Rachel Greenwald",
      title: "Solutions Account Executive",
      years: 4,
      skills: ["Account Planning", "B2B SaaS"],
      source: "Inbound",
      edu: "B.A. Communications, UCSB",
      jobId: "REQ-103",
      stage: "Withdrawn",
    },
  ];

  const candidates: Candidate[] = [];
  const resumes: ResumeDocument[] = [];
  const applications: Application[] = [];
  const matchingResults: MatchingResult[] = [];

  candidateSpecs.forEach((spec, idx) => {
    const seq = idx + 1;
    const candId = `CAND-${200 + seq}`;
    const resId = `RES-${300 + seq}`;
    const appId = `APP-${400 + seq}`;
    const matchId = `MATCH-${500 + seq}`;
    const slug = spec.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.|\.$/g, "");

    resumes.push({
      id: resId,
      candidateId: candId,
      fileName: `${slug}-resume.pdf`,
      fileSizeKb: 185 + seq * 12,
      uploadedAt: toIsoDate(2026, 12, Math.min(20, 2 + seq)),
      rawText: `${spec.name} — ${spec.title} (${spec.years} years experience). Core capabilities: ${spec.skills.join(", ")}. Education: ${spec.edu}.`,
      extractedSkills: spec.skills,
      yearsExperience: spec.years,
      educationSummary: spec.edu,
    });

    candidates.push({
      id: candId,
      fullName: spec.name,
      email: `${slug}@example.com`,
      location: LOCATIONS[seq % LOCATIONS.length],
      currentTitle: spec.title,
      yearsExperience: spec.years,
      source: spec.source,
      primaryResumeId: resId,
      notes: [`Initial profile imported from synthetic demo pool (${spec.source}).`],
      createdAt: toIsoDate(2026, 12, Math.min(20, 2 + seq)),
    });

    const job = jobs.find((j) => j.id === spec.jobId) ?? jobs[0];
    const evidence = job.requirements.map((req, reqIdx) => {
      const matchedSkill = spec.skills.find((skill) =>
        req.toLowerCase().includes(skill.toLowerCase().split(" ")[0] ?? "")
      );
      if (matchedSkill) {
        return {
          id: `${matchId}-EV-${reqIdx + 1}`,
          requirement: req,
          status: "Matched" as const,
          sourceSnippet: `Demonstrated ${matchedSkill} across ${spec.years} years as ${spec.title}.`,
          sourceSection: "Experience & Skills Summary",
        };
      }
      if (reqIdx === 1 && spec.years >= 5) {
        return {
          id: `${matchId}-EV-${reqIdx + 1}`,
          requirement: req,
          status: "Partial" as const,
          sourceSnippet: `Resume notes ${spec.title} responsibilities (${spec.years} yrs), partial requirement alignment.`,
          sourceSection: "Work History",
          uncertaintyNote: "Confirm depth of specific domain practice during technical interview.",
        };
      }
      return {
        id: `${matchId}-EV-${reqIdx + 1}`,
        requirement: req,
        status: "No Evidence Found" as const,
        sourceSnippet: "Not explicitly stated in uploaded synthetic resume text.",
        sourceSection: "Full Document Scan",
        uncertaintyNote:
          "Absence of resume evidence does not confirm absence of skill; verify directly with candidate.",
      };
    });

    const matchedCount = evidence.filter((e) => e.status === "Matched").length;
    const totalReq = evidence.length;
    const alignmentBand =
      matchedCount >= Math.ceil(totalReq * 0.66)
        ? "Strong Alignment"
        : matchedCount >= 1
          ? "Moderate Alignment"
          : "Needs Review";

    matchingResults.push({
      id: matchId,
      applicationId: appId,
      jobId: job.id,
      resumeId: resId,
      alignmentBand,
      matchedCount,
      totalRequirements: totalReq,
      evidence,
      generatedAt: toIsoDate(2026, 12, Math.min(21, 3 + seq)),
      isDemoAi: true,
    });

    applications.push({
      id: appId,
      jobId: job.id,
      candidateId: candId,
      resumeId: resId,
      stage: spec.stage,
      appliedAt: toIsoDate(2026, 12, Math.min(20, 2 + seq)),
      updatedAt: toIsoDate(2026, 12, 21),
      lastReviewerName: maya.fullName,
      matchingResultId: matchId,
    });
  });

  const interviews: Interview[] = [
    {
      id: "INT-601",
      applicationId: "APP-402",
      jobId: "REQ-101",
      candidateId: "CAND-202",
      roundTitle: "Architecture & Accessibility Deep Dive",
      scheduledDate: "2026-12-23",
      startTime: "10:00",
      durationMinutes: 60,
      interviewerIds: [alex.id, employees[3].id],
      interviewerNames: [alex.fullName, employees[3].fullName],
      locationOrLink: "Virtual Room A (Demo)",
      status: "Scheduled",
    },
    {
      id: "INT-602",
      applicationId: "APP-404",
      jobId: "REQ-102",
      candidateId: "CAND-204",
      roundTitle: "Distributed Systems Panel",
      scheduledDate: "2026-12-24",
      startTime: "14:00",
      durationMinutes: 60,
      interviewerIds: [employees[2].id],
      interviewerNames: [employees[2].fullName],
      locationOrLink: "Virtual Room B (Demo)",
      status: "Scheduled",
    },
    {
      id: "INT-603",
      applicationId: "APP-401",
      jobId: "REQ-101",
      candidateId: "CAND-201",
      roundTitle: "Design Systems Technical Round",
      scheduledDate: "2026-12-18",
      startTime: "11:00",
      durationMinutes: 45,
      interviewerIds: [alex.id],
      interviewerNames: [alex.fullName],
      locationOrLink: "Virtual Room A (Demo)",
      status: "Completed",
      feedback: {
        id: "FB-1",
        interviewId: "INT-603",
        interviewerName: alex.fullName,
        submittedAt: "2026-12-18",
        technicalScore: 5,
        collaborationScore: 5,
        recommendation: "Strong Hire",
        notes: "Strong token architecture mastery and clear accessibility instincts.",
      },
    },
  ];

  const offers: Offer[] = [
    {
      id: "OFF-701",
      applicationId: "APP-401",
      jobId: "REQ-101",
      candidateId: "CAND-201",
      roleTitle: "Senior Frontend Engineer (Design Systems)",
      department: "Engineering",
      proposedStartDate: "2027-01-18",
      baseSalaryBandLabel: "$160,000 – $172,000 (Demo Band L5)",
      signingBonusLabel: "$10,000 (Demo)",
      approvalStatus: "Approved",
      approvedBy: maya.fullName,
      isSimulated: true,
    },
    {
      id: "OFF-702",
      applicationId: "APP-406",
      jobId: "REQ-103",
      candidateId: "CAND-206",
      roleTitle: "Enterprise Account Executive",
      department: "Sales",
      proposedStartDate: "2027-01-25",
      baseSalaryBandLabel: "$135,000 Base / $270,000 OTE (Demo Band)",
      approvalStatus: "Pending Approval",
      isSimulated: true,
    },
    {
      id: "OFF-703",
      applicationId: "APP-410",
      jobId: "REQ-107",
      candidateId: "CAND-210",
      roleTitle: "FP&A Manager — Workforce Budgeting",
      department: "Finance",
      proposedStartDate: "2027-01-05",
      baseSalaryBandLabel: "$145,000 (Demo Band L5)",
      approvalStatus: "Accepted",
      approvedBy: maya.fullName,
      acceptedAt: "2026-12-15",
      linkedOnboardingId: "ONB-901",
      isSimulated: true,
    },
  ];

  const onboardingRecords: OnboardingRecord[] = [
    {
      id: "ONB-901",
      candidateId: "CAND-210",
      employeeName: "Claire Dubois",
      roleTitle: "FP&A Manager — Workforce Budgeting",
      department: "Finance",
      startDate: "2027-01-05",
      buddyName: employees[470].fullName,
      status: "Day 1 Ready",
      checklistCompleted: 5,
      checklistTotal: 6,
      sourceOfferId: "OFF-703",
      isDemoHandoff: true,
    },
    {
      id: "ONB-902",
      employeeName: employees[2].fullName,
      roleTitle: employees[2].roleTitle,
      department: employees[2].department,
      startDate: "2026-12-28",
      buddyName: maya.fullName,
      status: "In Progress",
      checklistCompleted: 4,
      checklistTotal: 6,
      isDemoHandoff: false,
    },
  ];

  const offboardingRecords: OffboardingRecord[] = [
    {
      id: "OFFB-951",
      employeeId: employees[40].id,
      employeeName: employees[40].fullName,
      department: employees[40].department,
      lastWorkingDay: "2026-12-31",
      status: "Checklist Active",
      checklistCompleted: 3,
      checklistTotal: 5,
    },
  ];

  const leaveBalances: Record<string, LeaveBalance> = {
    [alex.id]: {
      employeeId: alex.id,
      year: 2026,
      annualTotal: 20,
      annualUsed: 6,
      annualRemaining: 14,
      sickTotal: 10,
      sickUsed: 1,
      sickRemaining: 9,
      personalTotal: 5,
      personalUsed: 1,
      personalRemaining: 4,
    },
  };

  const leaveRequests: LeaveRequest[] = [
    {
      id: "LR-801",
      employeeId: alex.id,
      employeeName: alex.fullName,
      department: alex.department,
      leaveType: "Annual",
      startDate: "2027-01-14",
      endDate: "2027-01-15",
      days: 2,
      reason: "Family winter travel (demo request)",
      status: "Pending",
      submittedAt: "2026-12-20",
      linkedTaskId: "TASK-901",
    },
    {
      id: "LR-802",
      employeeId: alex.id,
      employeeName: alex.fullName,
      department: alex.department,
      leaveType: "Sick",
      startDate: "2026-11-12",
      endDate: "2026-11-12",
      days: 1,
      reason: "Dental appointment recovery",
      status: "Approved",
      submittedAt: "2026-11-11",
      reviewerNote: "Approved by manager (demo)",
    },
  ];

  const hrServiceRequests: HrServiceRequest[] = [
    {
      id: "SR-851",
      employeeId: alex.id,
      employeeName: alex.fullName,
      department: alex.department,
      category: "Employment Verification",
      subject: "Employment verification letter for apartment lease",
      details: "Requesting standard bilingual employment confirmation PDF (demo).",
      status: "In Review",
      submittedAt: "2026-12-19",
      updatedAt: "2026-12-20",
      linkedTaskId: "TASK-902",
    },
    {
      id: "SR-852",
      employeeId: alex.id,
      employeeName: alex.fullName,
      department: alex.department,
      category: "Workplace Support",
      subject: "Ergonomic monitor arm request",
      details: "Home-office setup ergonomic accessory request.",
      status: "Approved",
      submittedAt: "2026-11-28",
      updatedAt: "2026-11-30",
      resolutionNote: "Dispatched to San Francisco hub pickup locker (demo).",
    },
  ];

  const tasks: TaskItem[] = [
    {
      id: "TASK-901",
      title: "Review Leave Request: Alex Chen (2 days Annual)",
      description: "Annual leave requested for 2027-01-14 to 2027-01-15.",
      category: "Leave Approval",
      status: "Pending",
      priority: "High",
      assigneeName: maya.fullName,
      requesterName: alex.fullName,
      dueDate: "2026-12-24",
      createdAt: "2026-12-20",
      sourceModule: "Employee Leave",
      linkedEntityId: "LR-801",
      linkedEntityType: "leave_request",
    },
    {
      id: "TASK-902",
      title: "Issue Verification Letter: Alex Chen",
      description: "Prepare standard employment verification PDF for lease application.",
      category: "HR Service",
      status: "In Progress",
      priority: "Medium",
      assigneeName: maya.fullName,
      requesterName: alex.fullName,
      dueDate: "2026-12-23",
      createdAt: "2026-12-19",
      sourceModule: "HR Services",
      linkedEntityId: "SR-851",
      linkedEntityType: "service_request",
    },
    {
      id: "TASK-903",
      title: "Complete Day-1 Onboarding Setup: Claire Dubois",
      description:
        "Verify laptop provisioning and finance orientation checklist before 2027-01-05.",
      category: "Onboarding",
      status: "Pending",
      priority: "High",
      assigneeName: maya.fullName,
      requesterName: "Offer Handoff (OFF-703)",
      dueDate: "2026-12-30",
      createdAt: "2026-12-15",
      sourceModule: "Offer Handoff",
      linkedEntityId: "ONB-901",
      linkedEntityType: "onboarding",
    },
    {
      id: "TASK-904",
      title: "Finalize Q4 Structured Interview Rubric Audit",
      description: "Review interview scorecard completion rate for open Engineering requisitions.",
      category: "Compliance",
      status: "Completed",
      priority: "Low",
      assigneeName: maya.fullName,
      dueDate: "2026-12-18",
      createdAt: "2026-12-10",
      sourceModule: "Recruitment",
    },
  ];

  const payslips: PayslipSummary[] = [
    "2026-12",
    "2026-11",
    "2026-10",
    "2026-09",
    "2026-08",
    "2026-07",
  ].map((ym, idx) => {
    const monthlyGross = Math.round(alex.annualBaseSalaryUsd / 12);
    const tax = Math.round(monthlyGross * 0.24);
    const benefits = 420;
    return {
      id: `PAY-${100 + idx}`,
      employeeId: alex.id,
      periodLabel: ym,
      payDate: `${ym}-28`,
      grossPayUsd: monthlyGross,
      taxWithheldUsd: tax,
      benefitsDeductionUsd: benefits,
      netPayUsd: monthlyGross - tax - benefits,
      isDemoOnly: true,
    };
  });

  const benefitPlans: BenefitPlan[] = [
    {
      id: "BEN-1",
      name: "Premier PPO Medical & Dental (Demo)",
      category: "Health",
      coverageSummary: "90% in-network medical, dental, and vision coverage for employee + family.",
      monthlyEmployerContributionUsd: 840,
      status: "Enrolled",
    },
    {
      id: "BEN-2",
      name: "401(k) Match Plan (Demo)",
      category: "Retirement",
      coverageSummary: "100% match up to 4% of eligible base compensation.",
      monthlyEmployerContributionUsd: 480,
      status: "Enrolled",
    },
    {
      id: "BEN-3",
      name: "Flexible Wellness & Ergonomics Stipend",
      category: "Wellness",
      coverageSummary:
        "$1,200 annual reimbursement for fitness, mental health, or workspace setup.",
      monthlyEmployerContributionUsd: 100,
      status: "Enrolled",
    },
    {
      id: "BEN-4",
      name: "Supplemental Life & Disability",
      category: "Insurance",
      coverageSummary: "2x annual base coverage with optional supplemental election.",
      monthlyEmployerContributionUsd: 65,
      status: "Eligible",
    },
  ];

  const courses: Course[] = [
    {
      id: "CRS-1",
      title: "Designing Accessible Enterprise Systems",
      category: "Product & Design",
      durationHours: 6,
      level: "Intermediate",
      skillsCovered: ["Design Systems", "WCAG Accessibility"],
      enrollmentStatus: "In Progress",
      progressPercent: 65,
    },
    {
      id: "CRS-2",
      title: "Strategic Product Storytelling for Executives",
      category: "Leadership",
      durationHours: 4,
      level: "Advanced",
      skillsCovered: ["Product Strategy", "Executive Communication"],
      enrollmentStatus: "Completed",
      progressPercent: 100,
    },
    {
      id: "CRS-3",
      title: "Human-in-the-Loop AI Governance Basics",
      category: "AI & Ethics",
      durationHours: 3,
      level: "Foundation",
      skillsCovered: ["AI Governance", "Privacy Hygiene"],
      enrollmentStatus: "Not Started",
      progressPercent: 0,
    },
    {
      id: "CRS-4",
      title: "Data-Driven Workforce & Experimentation Design",
      category: "Analytics",
      durationHours: 5,
      level: "Intermediate",
      skillsCovered: ["Experimentation", "KPI Modeling"],
      enrollmentStatus: "Not Started",
      progressPercent: 0,
    },
  ];

  const knowledgeDocuments: KnowledgeDocument[] = [
    {
      id: "KB-101",
      title: "Hybrid Work & Core Collaboration Hours Policy",
      category: "HR Policy",
      visibility: "employee",
      version: "v2.4",
      updatedAt: "2026-11-15",
      summary:
        "Guidelines on flexible workdays, core overlap hours (10:00–15:00 local), and remote stipends.",
      content:
        "Full-time employees in hybrid hubs collaborate on-site Tuesday through Thursday while maintaining flexible Mondays and Fridays. Core collaboration hours are 10:00 AM to 3:00 PM local time.",
      tags: ["hybrid", "remote", "schedule"],
    },
    {
      id: "KB-102",
      title: "Annual, Sick & Parental Leave Handbook",
      category: "Handbook",
      visibility: "employee",
      version: "v3.1",
      updatedAt: "2026-12-01",
      summary:
        "Accrual rates, carryover caps, sick leave documentation rules, and parental leave support.",
      content:
        "Employees accrue 20 days of annual paid leave per calendar year, plus 10 paid sick days and 5 personal days. Sick leave under 3 consecutive days does not require a medical note.",
      tags: ["leave", "annual", "sick", "parental"],
    },
    {
      id: "KB-103",
      title: "Employee Benefits & Wellness Reimbursement Guide",
      category: "Benefits",
      visibility: "employee",
      version: "v2.0",
      updatedAt: "2026-10-20",
      summary:
        "How to enroll in PPO medical, 401(k) matching, and claim the $1,200 wellness allowance.",
      content:
        "Eligible employees can submit wellness receipts under Payroll & Benefits claims. Annual allowance resets every January 1 and covers ergonomic equipment, fitness memberships, and mindfulness apps.",
      tags: ["benefits", "wellness", "reimbursement"],
    },
    {
      id: "KB-104",
      title: "Employment Verification & HR Service SLAs",
      category: "HR Policy",
      visibility: "employee",
      version: "v1.6",
      updatedAt: "2026-11-02",
      summary:
        "Standard turnaround times for employment verification letters, contract copies, and record updates.",
      content:
        "Standard employment verification letters are processed within 2 business days via HR Services. Contract copy requests and legal name updates require HR review and tracking in My Requests.",
      tags: ["verification", "sla", "documents"],
    },
    {
      id: "KB-105",
      title: "Structured Interview & Fair Hiring Guidelines",
      category: "Recruitment Guidelines",
      visibility: "hr",
      version: "v4.0",
      updatedAt: "2026-12-05",
      summary:
        "Mandatory evidence-based evaluation rules, anti-bias rubric, and human approval policy.",
      content:
        "All hiring decisions require structured interviewer feedback and explicit human approval. AI-assisted resume matching may only highlight evidence and gaps and must never automatically reject candidates.",
      tags: ["recruitment", "interviews", "ai-governance"],
    },
    {
      id: "KB-106",
      title: "Offer Approval & Onboarding Handoff SOP",
      category: "Operations SOP",
      visibility: "hr",
      version: "v2.2",
      updatedAt: "2026-12-08",
      summary:
        "Internal HR procedure for compensation band verification, simulated offer approval, and Day-1 handoff.",
      content:
        "Once an offer receives HRBP and Hiring Manager approval and is marked Accepted by the candidate, People Operations initiates IT provisioning, buddy assignment, and Day-1 readiness checklists.",
      tags: ["offer", "onboarding", "sop"],
    },
  ];

  return {
    currentEmployeeId: alex.id,
    aiAssistEnabled: true,
    employees,
    leaveBalances,
    leaveRequests,
    hrServiceRequests,
    payslips,
    benefitPlans,
    courses,
    jobs,
    resumes,
    candidates,
    applications,
    matchingResults,
    interviews,
    offers,
    tasks,
    onboardingRecords,
    offboardingRecords,
    knowledgeDocuments,
  };
}

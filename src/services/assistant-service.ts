import { formatCurrencyUsd } from "@/lib/formatters";
import { analyticsService } from "@/services/analytics-service";
import { employeeService } from "@/services/employee-service";
import { knowledgeService } from "@/services/knowledge-service";
import { operationsService } from "@/services/operations-service";
import { recruitmentService } from "@/services/recruitment-service";
import { taskService } from "@/services/task-service";
import type {
  AssistantContext,
  AssistantResponse,
  DepartmentName,
  MatchingEvidence,
} from "@/types";

const EXECUTIVE_PII_PATTERN =
  /\b(alex|jordan|priya|sarah|maya|claire|salary of|payslip|bank account|home address|personal email|phone number|candidate name|resume text|individual rating)\b/i;

const EMPLOYEE_RESTRICTED_PATTERN =
  /\b(offer approval sop|fair hiring guideline|other employee|team salaries|everyone's salary|candidate pipeline|screen resume|internal hr sop|hr-only)\b/i;

/**
 * Modular Type B/C AI service abstraction.
 * Uses deterministic, route-aware demo responses when no server-side LLM integration is configured.
 * Core business workflows continue operating cleanly if this service is disabled or replaced.
 */
export const assistantService = {
  generateJobDescriptionDraft(input: {
    title: string;
    department: DepartmentName;
    levelHint?: string;
  }): {
    summary: string;
    requirements: string[];
    preferredSkills: string[];
    isDemoAi: true;
  } {
    const levelText = input.levelHint ? `${input.levelHint} ` : "";
    return {
      summary: `[Demo AI Draft] We are seeking a ${levelText}${input.title} to join our ${input.department} organization, partnering across product, engineering, and operations to deliver measurable outcomes.`,
      requirements: [
        `4+ years of proven experience in ${input.department} (${input.title} scope)`,
        "Strong structured communication and cross-functional collaboration",
        "Track record of delivering reliable, measurable results in fast-paced teams",
      ],
      preferredSkills: [input.department, "Workflow Automation", "Data Literacy"],
      isDemoAi: true,
    };
  },

  evaluateResumeEvidence(input: { resumeText: string; jobRequirements: string[] }): {
    evidence: MatchingEvidence[];
    extractedSkills: string[];
    isDemoAi: true;
  } {
    const lowerText = input.resumeText.toLowerCase();
    const commonKeywords = [
      "typescript",
      "react",
      "next.js",
      "node.js",
      "postgresql",
      "tailwind",
      "design systems",
      "accessibility",
      "vitest",
      "playwright",
      "sql",
      "python",
      "hris",
      "compliance",
    ];

    const extractedSkills = commonKeywords.filter((kw) => lowerText.includes(kw));

    const evidence: MatchingEvidence[] = input.jobRequirements.map((req, idx) => {
      const tokens = req
        .toLowerCase()
        .split(/[^a-z0-9.+]+/)
        .filter((t) => t.length >= 4);
      const matchedTokens = tokens.filter((t) => lowerText.includes(t));

      if (matchedTokens.length >= 2) {
        return {
          id: `demo-ev-${idx + 1}`,
          requirement: req,
          status: "Matched",
          sourceSnippet: `Matched resume keywords: ${matchedTokens.slice(0, 3).join(", ")}.`,
          sourceSection: "Uploaded Resume Text",
        };
      }
      if (matchedTokens.length === 1) {
        return {
          id: `demo-ev-${idx + 1}`,
          requirement: req,
          status: "Partial",
          sourceSnippet: `Partial keyword reference ("${matchedTokens[0]}") found in resume text.`,
          sourceSection: "Uploaded Resume Text",
          uncertaintyNote: "Confirm depth and production scope during structured interview.",
        };
      }
      return {
        id: `demo-ev-${idx + 1}`,
        requirement: req,
        status: "No Evidence Found",
        sourceSnippet: "No direct mention detected in uploaded resume text.",
        sourceSection: "Full Text Review",
        uncertaintyNote:
          "Lack of explicit resume evidence does not establish absence of skill; verify with candidate.",
      };
    });

    return {
      evidence,
      extractedSkills: extractedSkills.length > 0 ? extractedSkills : ["General Domain Experience"],
      isDemoAi: true,
    };
  },

  generateInterviewQuestions(input: { jobTitle: string; gaps: string[] }): {
    questions: string[];
    isDemoAi: true;
  } {
    const gapQuestion =
      input.gaps.length > 0
        ? `Walk us through a project demonstrating "${input.gaps[0]}", where your resume had limited detail.`
        : `Describe the most complex trade-off you handled as a ${input.jobTitle}.`;

    return {
      questions: [
        gapQuestion,
        `How do you validate quality and edge cases when delivering work for ${input.jobTitle}?`,
        "Tell us about a disagreement with a cross-functional partner and how you resolved it constructively.",
      ],
      isDemoAi: true,
    };
  },

  askAssistant(context: AssistantContext, prompt: string): AssistantResponse {
    const trimmed = prompt.trim();

    if (!operationsService.isAiEnabled()) {
      return {
        id: `resp-paused-${context.route}`,
        role: context.role,
        route: context.route,
        capabilityType: "Type A",
        answer: `[AI Paused · Deterministic Mode] Demo AI assistance is currently paused in HR Settings & Permissions. Core forms, approvals, and deterministic calculations on ${context.pageTitle} remain fully operational.`,
        sources: ["Modular AI Governance (HR Settings)"],
        disclaimer: "AI helpers paused · Deterministic workflows unaffected",
        isDemoAi: true,
      };
    }

    if (context.role === "executive") {
      if (EXECUTIVE_PII_PATTERN.test(trimmed)) {
        return {
          id: `resp-exec-guard-${context.route}`,
          role: "executive",
          route: context.route,
          capabilityType: "Type A",
          answer: `[Demo AI · Aggregate-First] Access Boundary Enforced: Individual employee salaries, payslips, personal leave notes, and candidate PII cannot be disclosed in Executive Dashboard mode. Please ask for departmental totals, funnel conversion, or scenario projections instead.`,
          sources: ["RBAC & Aggregate-First Policy"],
          disclaimer: "Simulated demo response · Individual PII blocked by policy",
          isDemoAi: true,
        };
      }

      const overview = analyticsService.getExecutiveOverview();
      const laborCosts = analyticsService.getLaborCostAggregates();
      const talentAgg = analyticsService.getTalentAndSkillsAggregate();
      const cultureAgg = analyticsService.getCultureAndEngagementAggregate();

      if (context.route === "/executive/workforce") {
        const eng = overview.departmentBreakdown.find((d) => d.department === "Engineering");
        return {
          id: `resp-exec-workforce`,
          role: "executive",
          route: context.route,
          capabilityType: "Type B",
          answer: `[Demo AI · Aggregate-First] On Workforce Analytics (${context.route}): total workforce stands at ${overview.totalHeadcount} (${overview.activeHeadcount} active, ${overview.onboardingCount} onboarding, ${overview.monthlyAttritionRatePct}% attrition indicator). Largest cohort is Engineering (${eng?.headcount ?? 0} headcount, ${eng?.openPositions ?? 0} open roles). Regarding "${trimmed}", metrics remain department-aggregated.`,
          sources: ["Department Workforce Summaries", "Aggregate Headcount Ledger"],
          disclaimer: "Simulated demo response · Aggregate-first policy enforced",
          isDemoAi: true,
        };
      }

      if (context.route === "/executive/costs") {
        const totalProjected = laborCosts.reduce((s, r) => s + r.projectedAnnualSpendUsd, 0);
        return {
          id: `resp-exec-costs`,
          role: "executive",
          route: context.route,
          capabilityType: "Type B",
          answer: `[Demo AI · Aggregate-First] On Labor Cost (${context.route}): annual planned labor budget is ${formatCurrencyUsd(overview.totalAnnualLaborBudgetUsd, true)} vs ${formatCurrencyUsd(totalProjected, true)} projected burdened spend across 7 departments. Regarding "${trimmed}", individual employee compensation is never exposed in Executive mode.`,
          sources: ["Departmental Labor Budget Rollup"],
          disclaimer: "Simulated demo response · Individual salaries excluded",
          isDemoAi: true,
        };
      }

      if (context.route === "/executive/planning") {
        return {
          id: `resp-exec-planning`,
          role: "executive",
          route: context.route,
          capabilityType: "Type B",
          answer: `[Demo AI · Aggregate-First] On Strategic Planning (${context.route}): scenario projections model hiring volume and budget deltas from your current ${overview.totalHeadcount} workforce baseline. Regarding "${trimmed}", adjustments are labelled Scenario / Demo Modelling only and do not mutate live HR requisitions.`,
          sources: ["Scenario Projection Engine (Demo)"],
          disclaimer: "Simulated demo response · Hypothetical modelling only",
          isDemoAi: true,
        };
      }

      if (context.route === "/executive/talent" || context.route === "/executive/culture") {
        const exceeds = talentAgg.performanceBands.find((b) => b.band === "Exceeds");
        return {
          id: `resp-exec-talent-culture`,
          role: "executive",
          route: context.route,
          capabilityType: "Type B",
          answer: `[Demo AI · Aggregate-First] On ${context.pageTitle} (${context.route}): aggregate engagement averages ${cultureAgg.avgEngagementScore}/100, Exceeds calibration share is ${exceeds?.sharePct ?? 0}%, and L4 course completion averages ${talentAgg.courseAdoption.avgCompletionPct}%. Regarding "${trimmed}", individual ratings and leave notes stay hidden.`,
          sources: ["Aggregate Talent & Culture Summaries"],
          disclaimer: "Simulated demo response · Aggregate-first policy enforced",
          isDemoAi: true,
        };
      }

      return {
        id: `resp-exec-${context.route}`,
        role: "executive",
        route: context.route,
        capabilityType: "Type B",
        answer: `[Demo AI · Aggregate-First] Based on ${overview.totalHeadcount} total employees (${overview.activeHeadcount} active, ${overview.onboardingCount} onboarding), organization-wide engagement averages ${overview.avgEngagementScore}/100 with ${overview.openRequisitionsCount} open requisitions and ${overview.offerAcceptanceRatePct}% offer acceptance. Regarding "${trimmed}", no individual employee PII or salary records are exposed in Executive mode.`,
        sources: ["Aggregate Workforce Metrics", "Recruitment Funnel Summary"],
        disclaimer: "Simulated demo response · Aggregate-first policy enforced",
        isDemoAi: true,
      };
    }

    if (context.role === "hr") {
      const funnel = recruitmentService.getFunnelSummary();
      const pendingTasks = taskService.listTasks({ status: "Pending" });
      const opsSummary = operationsService.getOperationsSummary();
      const docs = knowledgeService.listDocuments({ role: "hr" });

      if (context.route === "/hr/recruitment/screening") {
        return {
          id: `resp-hr-screening`,
          role: "hr",
          route: context.route,
          capabilityType: "Type B",
          answer: `[Demo AI · HR Recruitment Scope] On Resume Screening (${context.route}): ${funnel.totalOpenJobs} open requisitions and ${funnel.activeCandidates} active candidates are in pipeline. Evidence matching highlights matched snippets and explicit uncertainty notes — AI never auto-rejects candidates; human HR review decides advancement. Regarding "${trimmed}", select a role and run parsing to inspect structured evidence.`,
          sources: ["L2 Recruitment Store", "Fair Hiring & Evidence Policy (KB-105)"],
          disclaimer: "Simulated demo response · No autonomous candidate rejection",
          isDemoAi: true,
        };
      }

      if (context.route === "/hr/recruitment/offers" || context.route === "/hr/operations") {
        return {
          id: `resp-hr-offers-ops`,
          role: "hr",
          route: context.route,
          capabilityType: "Type C",
          answer: `[Demo AI · HR Operations Scope] On ${context.pageTitle} (${context.route}): ${funnel.offersPendingOrApproved} offer(s) are pending/approved, ${funnel.offersAccepted} accepted, and ${opsSummary.onboardingActive} onboarding record(s) (${opsSummary.demoOfferHandoffs} via accepted-offer handoff) are active. Regarding "${trimmed}", offer approvals and Day-1 handoffs remain simulated with explicit human confirmation.`,
          sources: ["Offer Management", "Onboarding Handoff Ledger (L3)"],
          disclaimer: "Simulated demo response · No external emails or signatures sent",
          isDemoAi: true,
        };
      }

      if (context.route === "/hr/tasks") {
        return {
          id: `resp-hr-tasks`,
          role: "hr",
          route: context.route,
          capabilityType: "Type A",
          answer: `[Demo AI · HR Task Center] On HR Task Center (${context.route}): there are ${pendingTasks.length} pending approval task(s) (${opsSummary.pendingLeaveApprovals} leave/service reviews). Approving or rejecting a task immediately syncs the linked status back to Employee My Requests. Regarding "${trimmed}", use the table actions to record your human review decision.`,
          sources: ["HR Task Center Queue", "Cross-Workspace Sync Store"],
          disclaimer: "Simulated demo response · Human HR decision required",
          isDemoAi: true,
        };
      }

      return {
        id: `resp-hr-${context.route}`,
        role: "hr",
        route: context.route,
        capabilityType: "Type B",
        answer: `[Demo AI · HR Operational Context] On ${context.pageTitle} (${context.route}): there are currently ${funnel.totalOpenJobs} open requisitions, ${funnel.activeCandidates} active candidates, ${pendingTasks.length} pending HR tasks, and ${docs.length} policy/SOP documents available. For "${trimmed}", human HR review remains required for any approval or hiring decision.`,
        sources: ["Shared HR Store", "HR Knowledge Base (incl. Internal SOPs)"],
        disclaimer: "Simulated demo response · Human approval required for consequential actions",
        isDemoAi: true,
      };
    }

    const emp = employeeService.getCurrentEmployee();
    if (EMPLOYEE_RESTRICTED_PATTERN.test(trimmed)) {
      return {
        id: `resp-emp-guard-${context.route}`,
        role: "employee",
        route: context.route,
        capabilityType: "Type A",
        answer: `[Demo AI · Employee Self-Service] Access Boundary Enforced: Employee Portal is strictly scoped to your personal self-service records (${emp.fullName}) and employee-visible policies. Internal HR SOPs, candidate screening data, and other employees' compensation records are restricted.`,
        sources: ["Employee Self-Service RBAC"],
        disclaimer: "Simulated demo response · Restricted scope enforced",
        isDemoAi: true,
      };
    }

    const balance = employeeService.getLeaveBalance(emp.id);
    const requests = employeeService.listUnifiedRequests(emp.id);
    const pendingRequests = requests.filter(
      (r) => r.status === "Pending" || r.status === "In Review"
    );
    const docs = knowledgeService.listDocuments({ role: "employee" });

    if (context.route === "/employee/leave" || context.route === "/employee/requests") {
      return {
        id: `resp-emp-leave-req`,
        role: "employee",
        route: context.route,
        capabilityType: "Type B",
        answer: `[Demo AI · Employee Self-Service] Hello ${emp.fullName}. On ${context.pageTitle} (${context.route}): you currently have ${balance.annualRemaining}/${balance.annualTotal} annual, ${balance.sickRemaining}/${balance.sickTotal} sick, and ${balance.personalRemaining}/${balance.personalTotal} personal days remaining, with ${requests.length} total tracked requests (${pendingRequests.length} awaiting HR review). Regarding "${trimmed}", submit requests via the page form to route them to HR Task Center.`,
        sources: ["Personal Leave Balance", "My Requests & HR Task Sync"],
        disclaimer: "Simulated demo response · Employee self-service scope only",
        isDemoAi: true,
      };
    }

    if (context.route === "/employee/payroll") {
      const latestPayslip = employeeService.listPayslips(emp.id)[0];
      const plans = employeeService.listBenefitPlans().filter((p) => p.status === "Enrolled");
      return {
        id: `resp-emp-payroll`,
        role: "employee",
        route: context.route,
        capabilityType: "Type B",
        answer: `[Demo AI · Employee Self-Service] On Payroll & Benefits (${context.route}): your latest synthetic statement (${latestPayslip?.periodLabel ?? "N/A"}) shows ${latestPayslip ? formatCurrencyUsd(latestPayslip.netPayUsd) : "—"} demo net pay and ${plans.length} enrolled benefit plan(s). Regarding "${trimmed}", all payroll figures are synthetic demo-only examples.`,
        sources: ["Synthetic Payslips (Demo-Only)", "Benefits Plans"],
        disclaimer: "Simulated demo response · Demo-only payroll data",
        isDemoAi: true,
      };
    }

    return {
      id: `resp-emp-${context.route}`,
      role: "employee",
      route: context.route,
      capabilityType: "Type B",
      answer: `[Demo AI · Employee Self-Service] Hello ${emp.fullName}. On ${context.pageTitle}: you have ${balance.annualRemaining} annual leave days remaining, ${requests.length} tracked request(s) in My Requests, and ${docs.length} employee-visible company knowledge policies. Regarding "${trimmed}", use the page forms to submit requests (the assistant does not submit or approve records on its own).`,
      sources: ["Personal Leave Balance", "My Requests", "Company Knowledge (Employee-Visible)"],
      disclaimer: "Simulated demo response · Employee self-service scope only",
      isDemoAi: true,
    };
  },
};

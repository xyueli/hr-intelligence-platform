import { analyticsService } from "@/services/analytics-service";
import { employeeService } from "@/services/employee-service";
import { knowledgeService } from "@/services/knowledge-service";
import { recruitmentService } from "@/services/recruitment-service";
import { taskService } from "@/services/task-service";
import type {
  AssistantContext,
  AssistantResponse,
  DepartmentName,
  MatchingEvidence,
} from "@/types";

/**
 * Modular Type B/C AI service abstraction.
 * Uses deterministic demo responses when no server-side LLM integration is configured.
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

    if (context.role === "executive") {
      const overview = analyticsService.getExecutiveOverview();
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
      const pendingTasks = taskService.listTasks({ status: "Pending" }).length;
      const docs = knowledgeService.listDocuments({ role: "hr" }).length;
      return {
        id: `resp-hr-${context.route}`,
        role: "hr",
        route: context.route,
        capabilityType: "Type B",
        answer: `[Demo AI · HR Operational Context] On ${context.pageTitle} (${context.route}): there are currently ${funnel.totalOpenJobs} open requisitions, ${funnel.activeCandidates} active candidates, ${pendingTasks} pending HR tasks, and ${docs} policy/SOP documents available. For "${trimmed}", human HR review remains required for any approval or hiring decision.`,
        sources: ["Shared HR Store", "HR Knowledge Base (incl. Internal SOPs)"],
        disclaimer: "Simulated demo response · Human approval required for consequential actions",
        isDemoAi: true,
      };
    }

    const emp = employeeService.getCurrentEmployee();
    const balance = employeeService.getLeaveBalance(emp.id);
    const requests = employeeService.listUnifiedRequests(emp.id);
    const docs = knowledgeService.listDocuments({ role: "employee" });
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

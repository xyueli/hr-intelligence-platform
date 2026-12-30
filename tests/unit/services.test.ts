import { beforeEach, describe, expect, it } from "vitest";
import { resetDemoStore } from "@/mocks/demo-store";
import {
  analyticsService,
  assistantService,
  employeeService,
  knowledgeService,
  operationsService,
  recruitmentService,
  taskService,
} from "@/services";

describe("Milestone 2 shared mock store & service layer", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("maintains synthetic @example.com hygiene across all 500 employees and candidates", () => {
    const employees = employeeService.listEmployees();
    expect(employees).toHaveLength(500);
    for (const emp of employees) {
      expect(emp.email).toMatch(/@example\.com$/);
      expect(emp.phone).toMatch(/^\+1-555-01\d{2}$/);
    }

    const apps = recruitmentService.listEnrichedApplications();
    expect(apps.length).toBeGreaterThan(0);
    for (const item of apps) {
      expect(item.candidate.email).toMatch(/@example\.com$/);
      expect(item.application.jobId).toBe(item.job.id);
      expect(item.application.candidateId).toBe(item.candidate.id);
    }
  });

  it("updates jobs and recruitment funnel metrics when creating a job or advancing a stage", () => {
    const beforeFunnel = recruitmentService.getFunnelSummary();
    const created = recruitmentService.createJob({
      title: "Staff AI Governance Engineer",
      department: "Engineering",
      location: "Remote (US)",
      employmentType: "Full-time",
      headcountTarget: 2,
      hiringManagerId: "EMP-0001",
      status: "Open",
      summary: "Lead safety and auditability across enterprise HR tooling.",
      requirements: ["TypeScript", "Security & RBAC"],
    });

    expect(created.ok).toBe(true);
    const afterJobFunnel = recruitmentService.getFunnelSummary();
    expect(afterJobFunnel.totalOpenJobs).toBe(beforeFunnel.totalOpenJobs + 1);
    expect(afterJobFunnel.totalOpenHeadcount).toBe(beforeFunnel.totalOpenHeadcount + 2);

    const screeningApps = recruitmentService.listEnrichedApplications({ stage: "Screening" });
    expect(screeningApps.length).toBeGreaterThan(0);
    const targetApp = screeningApps[0].application;
    const beforeInterviewCount =
      afterJobFunnel.stages.find((s) => s.stage === "Interview")?.count ?? 0;

    recruitmentService.updateApplicationStage(targetApp.id, "Interview", "Moved for panel");
    const afterStageFunnel = recruitmentService.getFunnelSummary();
    const afterInterviewCount =
      afterStageFunnel.stages.find((s) => s.stage === "Interview")?.count ?? 0;
    expect(afterInterviewCount).toBe(beforeInterviewCount + 1);
  });

  it("links screened candidate, resume, application, and matching evidence with uncertainty notes", () => {
    const matchEval = assistantService.evaluateResumeEvidence({
      resumeText: "Experienced TypeScript and React engineer building design systems.",
      jobRequirements: [
        "5+ years of TypeScript and React production experience",
        "Kubernetes cluster administration",
      ],
    });

    const saved = recruitmentService.saveScreenedCandidate({
      fullName: "Taylor Morgan",
      email: "taylor.morgan@example.com",
      location: "Austin",
      currentTitle: "Senior UI Engineer",
      yearsExperience: 6,
      jobId: "REQ-101",
      fileName: "taylor-morgan.pdf",
      fileSizeKb: 240,
      rawText: "Experienced TypeScript and React engineer building design systems.",
      extractedSkills: matchEval.extractedSkills,
      educationSummary: "B.S. Computer Science",
      evidence: matchEval.evidence,
    });

    expect(saved.ok).toBe(true);
    const enriched = recruitmentService.listEnrichedApplications({
      search: "Taylor Morgan",
    });
    expect(enriched).toHaveLength(1);
    expect(enriched[0].matchingResult?.evidence).toHaveLength(2);
    const missingEvidence = enriched[0].matchingResult?.evidence.find(
      (e) => e.status === "No Evidence Found"
    );
    expect(missingEvidence?.uncertaintyNote).toMatch(/does not establish absence/i);
  });

  it("detects deterministic interview conflicts and creates onboarding handoff on offer acceptance", () => {
    const alex = employeeService.getCurrentEmployee();
    const alexConflict = recruitmentService.scheduleInterview({
      applicationId: "APP-404",
      roundTitle: "Conflicting Slot",
      scheduledDate: "2026-12-23",
      startTime: "10:00",
      durationMinutes: 60,
      interviewerIds: [alex.id],
      locationOrLink: "Room C",
    });
    expect(alexConflict.ok).toBe(false);
    expect(alexConflict.error).toMatch(/Scheduling conflict/i);

    const beforeOnboardingCount = operationsService.listOnboardingRecords().length;
    const accepted = recruitmentService.acceptOffer("OFF-701");
    expect(accepted.ok).toBe(true);
    expect(operationsService.listOnboardingRecords().length).toBe(beforeOnboardingCount + 1);
    expect(
      operationsService.listOnboardingRecords().some((r) => r.sourceOfferId === "OFF-701")
    ).toBe(true);
    expect(
      taskService
        .listTasks()
        .some((t) => t.sourceModule === "Offer Handoff" && t.title.includes("Jordan Taylor"))
    ).toBe(true);
  });

  it("syncs employee leave submission to My Requests and HR Task Center, and reflects HR approval", () => {
    const initialBalance = employeeService.getLeaveBalance();
    const submitRes = employeeService.submitLeaveRequest({
      leaveType: "Annual",
      startDate: "2027-02-10",
      endDate: "2027-02-12",
      days: 3,
      reason: "Spring trip",
    });

    expect(submitRes.ok).toBe(true);
    const linkedTaskId = submitRes.data?.linkedTaskId;
    expect(linkedTaskId).toBeTruthy();

    const employeeRequests = employeeService.listUnifiedRequests();
    expect(
      employeeRequests.some((r) => r.id === submitRes.data?.id && r.status === "Pending")
    ).toBe(true);
    expect(
      taskService.listTasks().some((t) => t.id === linkedTaskId && t.status === "Pending")
    ).toBe(true);

    const reviewRes = taskService.reviewTask({
      taskId: linkedTaskId as string,
      status: "Completed",
      note: "Approved by HR",
    });
    expect(reviewRes.ok).toBe(true);

    const updatedRequests = employeeService.listUnifiedRequests();
    expect(
      updatedRequests.some((r) => r.id === submitRes.data?.id && r.status === "Approved")
    ).toBe(true);

    const updatedBalance = employeeService.getLeaveBalance();
    expect(updatedBalance.annualRemaining).toBe(initialBalance.annualRemaining - 3);
  });

  it("enforces role visibility in Knowledge Base and aggregate-only Executive Analytics", () => {
    const empDocs = knowledgeService.listDocuments({ role: "employee" });
    const hrDocs = knowledgeService.listDocuments({ role: "hr" });
    expect(empDocs.every((d) => d.visibility === "employee")).toBe(true);
    expect(hrDocs.length).toBeGreaterThan(empDocs.length);

    const overview = analyticsService.getExecutiveOverview();
    const serialized = JSON.stringify(overview);
    expect(serialized).not.toContain("@example.com");
    expect(serialized).not.toContain("annualBaseSalaryUsd");

    const execReply = assistantService.askAssistant(
      { role: "executive", route: "/executive", pageTitle: "Executive Overview" },
      "Summarize workforce"
    );
    expect(execReply.isDemoAi).toBe(true);
    expect(execReply.answer).toContain("Aggregate-First");
  });
});

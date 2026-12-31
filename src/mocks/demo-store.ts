import { DEMO_ANCHOR_DATE, createInitialDemoState, type DemoStoreState } from "@/mocks/seed";
import type {
  Application,
  ApplicationStage,
  Candidate,
  DepartmentName,
  Employee,
  HrServiceCategory,
  HrServiceRequest,
  Interview,
  InterviewFeedback,
  JobRequisition,
  JobStatus,
  KnowledgeDocument,
  LeaveRequest,
  LeaveType,
  MatchingEvidence,
  MatchingResult,
  Offer,
  OnboardingRecord,
  ResumeDocument,
  TaskItem,
  TaskStatus,
} from "@/types";

type StoreListener = () => void;

let state: DemoStoreState = createInitialDemoState();
let storeRevision = 0;
const listeners = new Set<StoreListener>();

function emitChange() {
  storeRevision += 1;
  for (const listener of listeners) {
    listener();
  }
}

export function getDemoState(): DemoStoreState {
  return state;
}

export function getDemoRevision(): number {
  return storeRevision;
}

export function subscribeDemoStore(listener: StoreListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetDemoStore(): DemoStoreState {
  state = createInitialDemoState();
  emitChange();
  return state;
}

export function mutateSetAiAssistEnabled(enabled: boolean): boolean {
  state = {
    ...state,
    aiAssistEnabled: enabled,
  };
  emitChange();
  return state.aiAssistEnabled;
}

function nextSequentialId(prefix: string, existingIds: string[], startOffset = 100): string {
  let max = startOffset;
  for (const id of existingIds) {
    const match = id.match(/(\d+)$/);
    if (match) {
      const val = Number(match[1]);
      if (val > max) max = val;
    }
  }
  return `${prefix}-${max + 1}`;
}

export function mutateUpdateEmployeeProfile(
  employeeId: string,
  updates: Partial<Pick<Employee, "location" | "phone" | "skills">>
): Employee | null {
  const target = state.employees.find((emp) => emp.id === employeeId);
  if (!target) return null;

  const updated: Employee = {
    ...target,
    ...updates,
    skills: updates.skills ? [...updates.skills] : target.skills,
  };

  state = {
    ...state,
    employees: state.employees.map((emp) => (emp.id === employeeId ? updated : emp)),
  };
  emitChange();
  return updated;
}

export function mutateSubmitLeaveRequest(input: {
  employeeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
}): { request: LeaveRequest; task: TaskItem } {
  const employee = state.employees.find((e) => e.id === input.employeeId) ?? state.employees[0];
  const requestId = nextSequentialId(
    "LR",
    state.leaveRequests.map((r) => r.id),
    800
  );
  const taskId = nextSequentialId(
    "TASK",
    state.tasks.map((t) => t.id),
    900
  );

  const request: LeaveRequest = {
    id: requestId,
    employeeId: employee.id,
    employeeName: employee.fullName,
    department: employee.department,
    leaveType: input.leaveType,
    startDate: input.startDate,
    endDate: input.endDate,
    days: input.days,
    reason: input.reason,
    status: "Pending",
    submittedAt: DEMO_ANCHOR_DATE,
    linkedTaskId: taskId,
  };

  const task: TaskItem = {
    id: taskId,
    title: `Review Leave Request: ${employee.fullName} (${input.days}d ${input.leaveType})`,
    description: `${input.leaveType} leave from ${input.startDate} to ${input.endDate}. Reason: ${input.reason}`,
    category: "Leave Approval",
    status: "Pending",
    priority: "High",
    assigneeName: "Maya Lin",
    requesterName: employee.fullName,
    dueDate: input.startDate,
    createdAt: DEMO_ANCHOR_DATE,
    sourceModule: "Employee Leave",
    linkedEntityId: requestId,
    linkedEntityType: "leave_request",
  };

  state = {
    ...state,
    leaveRequests: [request, ...state.leaveRequests],
    tasks: [task, ...state.tasks],
  };
  emitChange();
  return { request, task };
}

export function mutateSubmitHrServiceRequest(input: {
  employeeId: string;
  category: HrServiceCategory;
  subject: string;
  details: string;
}): { request: HrServiceRequest; task: TaskItem } {
  const employee = state.employees.find((e) => e.id === input.employeeId) ?? state.employees[0];
  const requestId = nextSequentialId(
    "SR",
    state.hrServiceRequests.map((r) => r.id),
    850
  );
  const taskId = nextSequentialId(
    "TASK",
    state.tasks.map((t) => t.id),
    900
  );

  const request: HrServiceRequest = {
    id: requestId,
    employeeId: employee.id,
    employeeName: employee.fullName,
    department: employee.department,
    category: input.category,
    subject: input.subject,
    details: input.details,
    status: "Pending",
    submittedAt: DEMO_ANCHOR_DATE,
    updatedAt: DEMO_ANCHOR_DATE,
    linkedTaskId: taskId,
  };

  const task: TaskItem = {
    id: taskId,
    title: `HR Service (${input.category}): ${employee.fullName}`,
    description: input.subject,
    category: "HR Service",
    status: "Pending",
    priority: "Medium",
    assigneeName: "Maya Lin",
    requesterName: employee.fullName,
    dueDate: DEMO_ANCHOR_DATE,
    createdAt: DEMO_ANCHOR_DATE,
    sourceModule: "HR Services",
    linkedEntityId: requestId,
    linkedEntityType: "service_request",
  };

  state = {
    ...state,
    hrServiceRequests: [request, ...state.hrServiceRequests],
    tasks: [task, ...state.tasks],
  };
  emitChange();
  return { request, task };
}

export function mutateReviewTask(input: {
  taskId: string;
  status: TaskStatus;
  note?: string;
}): TaskItem | null {
  const task = state.tasks.find((t) => t.id === input.taskId);
  if (!task) return null;

  const updatedTask: TaskItem = {
    ...task,
    status: input.status,
  };

  let leaveRequests = state.leaveRequests;
  let hrServiceRequests = state.hrServiceRequests;
  let leaveBalances = state.leaveBalances;

  if (task.linkedEntityType === "leave_request" && task.linkedEntityId) {
    const mappedStatus =
      input.status === "Completed"
        ? "Approved"
        : input.status === "Rejected"
          ? "Rejected"
          : input.status === "In Progress"
            ? "In Review"
            : "Pending";

    const targetReq = leaveRequests.find((lr) => lr.id === task.linkedEntityId);
    const wasAlreadyApproved = targetReq?.status === "Approved";

    leaveRequests = leaveRequests.map((lr) =>
      lr.id === task.linkedEntityId
        ? {
            ...lr,
            status: mappedStatus,
            reviewerNote:
              input.note ?? lr.reviewerNote ?? `Marked ${mappedStatus} in Task Center (demo)`,
          }
        : lr
    );

    if (
      targetReq &&
      mappedStatus === "Approved" &&
      !wasAlreadyApproved &&
      leaveBalances[targetReq.employeeId]
    ) {
      const bal = leaveBalances[targetReq.employeeId];
      if (targetReq.leaveType === "Annual") {
        const annualUsed = bal.annualUsed + targetReq.days;
        leaveBalances = {
          ...leaveBalances,
          [targetReq.employeeId]: {
            ...bal,
            annualUsed,
            annualRemaining: Math.max(0, bal.annualTotal - annualUsed),
          },
        };
      } else if (targetReq.leaveType === "Sick") {
        const sickUsed = bal.sickUsed + targetReq.days;
        leaveBalances = {
          ...leaveBalances,
          [targetReq.employeeId]: {
            ...bal,
            sickUsed,
            sickRemaining: Math.max(0, bal.sickTotal - sickUsed),
          },
        };
      } else if (targetReq.leaveType === "Personal") {
        const personalUsed = bal.personalUsed + targetReq.days;
        leaveBalances = {
          ...leaveBalances,
          [targetReq.employeeId]: {
            ...bal,
            personalUsed,
            personalRemaining: Math.max(0, bal.personalTotal - personalUsed),
          },
        };
      }
    }
  }

  if (task.linkedEntityType === "service_request" && task.linkedEntityId) {
    const mappedStatus =
      input.status === "Completed"
        ? "Approved"
        : input.status === "Rejected"
          ? "Rejected"
          : input.status === "In Progress"
            ? "In Review"
            : "Pending";

    hrServiceRequests = hrServiceRequests.map((sr) =>
      sr.id === task.linkedEntityId
        ? {
            ...sr,
            status: mappedStatus,
            updatedAt: DEMO_ANCHOR_DATE,
            resolutionNote: input.note ?? sr.resolutionNote ?? `Updated to ${mappedStatus} (demo)`,
          }
        : sr
    );
  }

  state = {
    ...state,
    tasks: state.tasks.map((t) => (t.id === input.taskId ? updatedTask : t)),
    leaveRequests,
    hrServiceRequests,
    leaveBalances,
  };
  emitChange();
  return updatedTask;
}

export function mutateCreateJob(input: {
  title: string;
  department: DepartmentName;
  location: string;
  employmentType: "Full-time" | "Contract";
  headcountTarget: number;
  hiringManagerId: string;
  status: JobStatus;
  summary: string;
  requirements: string[];
  preferredSkills?: string[];
  isAiDrafted?: boolean;
}): JobRequisition {
  const id = nextSequentialId(
    "REQ",
    state.jobs.map((j) => j.id),
    100
  );
  const manager = state.employees.find((e) => e.id === input.hiringManagerId) ?? state.employees[0];
  const job: JobRequisition = {
    id,
    code: `JR-2026-${id.replace("REQ-", "")}`,
    title: input.title,
    department: input.department,
    location: input.location,
    employmentType: input.employmentType,
    headcountTarget: input.headcountTarget,
    hiringManagerId: manager.id,
    hiringManagerName: manager.fullName,
    status: input.status,
    approvalState: input.status === "Draft" ? "Draft" : "Approved",
    summary: input.summary,
    requirements: input.requirements,
    preferredSkills: input.preferredSkills ?? [],
    createdAt: DEMO_ANCHOR_DATE,
    isAiDrafted: input.isAiDrafted,
  };

  state = {
    ...state,
    jobs: [job, ...state.jobs],
  };
  emitChange();
  return job;
}

export function mutateUpdateJobStatus(jobId: string, status: JobStatus): JobRequisition | null {
  const target = state.jobs.find((j) => j.id === jobId);
  if (!target) return null;
  const updated: JobRequisition = {
    ...target,
    status,
    approvalState: status === "Draft" ? "Draft" : "Approved",
  };
  state = {
    ...state,
    jobs: state.jobs.map((j) => (j.id === jobId ? updated : j)),
  };
  emitChange();
  return updated;
}

export function mutateSaveScreenedCandidate(input: {
  fullName: string;
  email: string;
  location: string;
  currentTitle: string;
  yearsExperience: number;
  jobId: string;
  fileName: string;
  fileSizeKb: number;
  rawText: string;
  extractedSkills: string[];
  educationSummary: string;
  evidence: MatchingEvidence[];
}): {
  candidate: Candidate;
  resume: ResumeDocument;
  application: Application;
  matchingResult: MatchingResult;
} {
  const candId = nextSequentialId(
    "CAND",
    state.candidates.map((c) => c.id),
    200
  );
  const resId = nextSequentialId(
    "RES",
    state.resumes.map((r) => r.id),
    300
  );
  const appId = nextSequentialId(
    "APP",
    state.applications.map((a) => a.id),
    400
  );
  const matchId = nextSequentialId(
    "MATCH",
    state.matchingResults.map((m) => m.id),
    500
  );

  const resume: ResumeDocument = {
    id: resId,
    candidateId: candId,
    fileName: input.fileName,
    fileSizeKb: input.fileSizeKb,
    uploadedAt: DEMO_ANCHOR_DATE,
    rawText: input.rawText,
    extractedSkills: input.extractedSkills,
    yearsExperience: input.yearsExperience,
    educationSummary: input.educationSummary,
  };

  const candidate: Candidate = {
    id: candId,
    fullName: input.fullName,
    email: input.email,
    location: input.location,
    currentTitle: input.currentTitle,
    yearsExperience: input.yearsExperience,
    source: "Inbound",
    primaryResumeId: resId,
    notes: ["Saved from Resume Screening workflow (demo)."],
    createdAt: DEMO_ANCHOR_DATE,
  };

  const matchedCount = input.evidence.filter((e) => e.status === "Matched").length;
  const totalReq = input.evidence.length || 1;
  const alignmentBand =
    matchedCount >= Math.ceil(totalReq * 0.66)
      ? "Strong Alignment"
      : matchedCount >= 1
        ? "Moderate Alignment"
        : "Needs Review";

  const matchingResult: MatchingResult = {
    id: matchId,
    applicationId: appId,
    jobId: input.jobId,
    resumeId: resId,
    alignmentBand,
    matchedCount,
    totalRequirements: input.evidence.length,
    evidence: input.evidence,
    generatedAt: DEMO_ANCHOR_DATE,
    isDemoAi: true,
  };

  const application: Application = {
    id: appId,
    jobId: input.jobId,
    candidateId: candId,
    resumeId: resId,
    stage: "Screening",
    appliedAt: DEMO_ANCHOR_DATE,
    updatedAt: DEMO_ANCHOR_DATE,
    lastReviewerName: "Maya Lin",
    matchingResultId: matchId,
  };

  state = {
    ...state,
    resumes: [resume, ...state.resumes],
    candidates: [candidate, ...state.candidates],
    matchingResults: [matchingResult, ...state.matchingResults],
    applications: [application, ...state.applications],
  };
  emitChange();
  return { candidate, resume, application, matchingResult };
}

export function mutateUpdateApplicationStage(
  applicationId: string,
  stage: ApplicationStage,
  note?: string
): Application | null {
  const target = state.applications.find((a) => a.id === applicationId);
  if (!target) return null;

  const updated: Application = {
    ...target,
    stage,
    updatedAt: DEMO_ANCHOR_DATE,
    lastReviewerName: "Maya Lin",
  };

  const candidates = note
    ? state.candidates.map((c) =>
        c.id === target.candidateId ? { ...c, notes: [...c.notes, note] } : c
      )
    : state.candidates;

  state = {
    ...state,
    applications: state.applications.map((a) => (a.id === applicationId ? updated : a)),
    candidates,
  };
  emitChange();
  return updated;
}

export function mutateScheduleInterview(input: {
  applicationId: string;
  roundTitle: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  interviewerIds: string[];
  locationOrLink: string;
}): { ok: true; interview: Interview } | { ok: false; conflictReason: string } {
  const app = state.applications.find((a) => a.id === input.applicationId);
  if (!app) {
    return { ok: false, conflictReason: "Application not found." };
  }

  // Deterministic conflict check: same date + startTime + overlapping interviewer
  const conflict = state.interviews.find(
    (existing) =>
      existing.status === "Scheduled" &&
      existing.scheduledDate === input.scheduledDate &&
      existing.startTime === input.startTime &&
      existing.interviewerIds.some((id) => input.interviewerIds.includes(id))
  );

  if (conflict) {
    return {
      ok: false,
      conflictReason: `Scheduling conflict: an interviewer already has "${conflict.roundTitle}" at ${input.scheduledDate} ${input.startTime}.`,
    };
  }

  const interviewers = input.interviewerIds
    .map((id) => state.employees.find((e) => e.id === id))
    .filter((e): e is Employee => Boolean(e));

  const id = nextSequentialId(
    "INT",
    state.interviews.map((i) => i.id),
    600
  );

  const interview: Interview = {
    id,
    applicationId: app.id,
    jobId: app.jobId,
    candidateId: app.candidateId,
    roundTitle: input.roundTitle,
    scheduledDate: input.scheduledDate,
    startTime: input.startTime,
    durationMinutes: input.durationMinutes,
    interviewerIds: interviewers.map((i) => i.id),
    interviewerNames: interviewers.length > 0 ? interviewers.map((i) => i.fullName) : ["Alex Chen"],
    locationOrLink: input.locationOrLink,
    status: "Scheduled",
  };

  state = {
    ...state,
    interviews: [interview, ...state.interviews],
    applications: state.applications.map((a) =>
      a.id === app.id && (a.stage === "Applied" || a.stage === "Screening")
        ? { ...a, stage: "Interview", updatedAt: DEMO_ANCHOR_DATE }
        : a
    ),
  };
  emitChange();
  return { ok: true, interview };
}

export function mutateSubmitInterviewFeedback(input: {
  interviewId: string;
  interviewerName: string;
  technicalScore: number;
  collaborationScore: number;
  recommendation: InterviewFeedback["recommendation"];
  notes: string;
}): Interview | null {
  const target = state.interviews.find((i) => i.id === input.interviewId);
  if (!target) return null;

  const feedback: InterviewFeedback = {
    id: `FB-${target.id}`,
    interviewId: target.id,
    interviewerName: input.interviewerName,
    submittedAt: DEMO_ANCHOR_DATE,
    technicalScore: input.technicalScore,
    collaborationScore: input.collaborationScore,
    recommendation: input.recommendation,
    notes: input.notes,
  };

  const updated: Interview = {
    ...target,
    status: "Completed",
    feedback,
  };

  state = {
    ...state,
    interviews: state.interviews.map((i) => (i.id === input.interviewId ? updated : i)),
  };
  emitChange();
  return updated;
}

export function mutateCreateOffer(input: {
  applicationId: string;
  proposedStartDate: string;
  baseSalaryBandLabel: string;
  signingBonusLabel?: string;
}): Offer | null {
  const app = state.applications.find((a) => a.id === input.applicationId);
  if (!app) return null;
  const job = state.jobs.find((j) => j.id === app.jobId);
  if (!job) return null;

  const id = nextSequentialId(
    "OFF",
    state.offers.map((o) => o.id),
    700
  );

  const offer: Offer = {
    id,
    applicationId: app.id,
    jobId: job.id,
    candidateId: app.candidateId,
    roleTitle: job.title,
    department: job.department,
    proposedStartDate: input.proposedStartDate,
    baseSalaryBandLabel: input.baseSalaryBandLabel,
    signingBonusLabel: input.signingBonusLabel,
    approvalStatus: "Pending Approval",
    isSimulated: true,
  };

  state = {
    ...state,
    offers: [offer, ...state.offers],
    applications: state.applications.map((a) =>
      a.id === app.id ? { ...a, stage: "Offer", updatedAt: DEMO_ANCHOR_DATE } : a
    ),
  };
  emitChange();
  return offer;
}

export function mutateApproveOffer(offerId: string, approverName = "Maya Lin"): Offer | null {
  const target = state.offers.find((o) => o.id === offerId);
  if (!target) return null;
  const updated: Offer = {
    ...target,
    approvalStatus: "Approved",
    approvedBy: approverName,
  };
  state = {
    ...state,
    offers: state.offers.map((o) => (o.id === offerId ? updated : o)),
  };
  emitChange();
  return updated;
}

export function mutateAcceptOffer(offerId: string): {
  offer: Offer;
  onboardingRecord: OnboardingRecord;
  task: TaskItem;
} | null {
  const target = state.offers.find((o) => o.id === offerId);
  if (!target) return null;

  const candidate = state.candidates.find((c) => c.id === target.candidateId);
  const onboardingId =
    target.linkedOnboardingId ??
    nextSequentialId(
      "ONB",
      state.onboardingRecords.map((r) => r.id),
      900
    );
  const taskId = nextSequentialId(
    "TASK",
    state.tasks.map((t) => t.id),
    900
  );

  const onboardingRecord: OnboardingRecord = {
    id: onboardingId,
    candidateId: target.candidateId,
    employeeName: candidate?.fullName ?? "New Hire (Demo)",
    roleTitle: target.roleTitle,
    department: target.department,
    startDate: target.proposedStartDate,
    buddyName: "Maya Lin",
    status: "Pre-boarding",
    checklistCompleted: 1,
    checklistTotal: 6,
    sourceOfferId: target.id,
    isDemoHandoff: true,
  };

  const task: TaskItem = {
    id: taskId,
    title: `Onboarding Handoff: ${onboardingRecord.employeeName} (${target.roleTitle})`,
    description: `Triggered from accepted demo offer ${target.id}. Start date: ${target.proposedStartDate}.`,
    category: "Onboarding",
    status: "Pending",
    priority: "High",
    assigneeName: "Maya Lin",
    requesterName: `Offer Handoff (${target.id})`,
    dueDate: target.proposedStartDate,
    createdAt: DEMO_ANCHOR_DATE,
    sourceModule: "Offer Handoff",
    linkedEntityId: onboardingId,
    linkedEntityType: "onboarding",
  };

  const updatedOffer: Offer = {
    ...target,
    approvalStatus: "Accepted",
    acceptedAt: DEMO_ANCHOR_DATE,
    linkedOnboardingId: onboardingId,
  };

  const hasExistingOnboarding = state.onboardingRecords.some((r) => r.id === onboardingId);

  state = {
    ...state,
    offers: state.offers.map((o) => (o.id === offerId ? updatedOffer : o)),
    applications: state.applications.map((a) =>
      a.id === target.applicationId ? { ...a, stage: "Hired", updatedAt: DEMO_ANCHOR_DATE } : a
    ),
    onboardingRecords: hasExistingOnboarding
      ? state.onboardingRecords
      : [onboardingRecord, ...state.onboardingRecords],
    tasks: hasExistingOnboarding ? state.tasks : [task, ...state.tasks],
  };
  emitChange();
  return { offer: updatedOffer, onboardingRecord, task };
}

export function mutateUpdateCourseProgress(courseId: string, progressPercent: number): boolean {
  const target = state.courses.find((c) => c.id === courseId);
  if (!target) return false;
  const clamped = Math.max(0, Math.min(100, progressPercent));
  const enrollmentStatus =
    clamped === 100 ? "Completed" : clamped > 0 ? "In Progress" : "Not Started";
  state = {
    ...state,
    courses: state.courses.map((c) =>
      c.id === courseId ? { ...c, progressPercent: clamped, enrollmentStatus } : c
    ),
  };
  emitChange();
  return true;
}

export function mutateCreateKnowledgeDocument(
  input: Omit<KnowledgeDocument, "id" | "updatedAt">
): KnowledgeDocument {
  const id = nextSequentialId(
    "KB",
    state.knowledgeDocuments.map((d) => d.id),
    100
  );
  const doc: KnowledgeDocument = {
    ...input,
    id,
    updatedAt: DEMO_ANCHOR_DATE,
  };
  state = {
    ...state,
    knowledgeDocuments: [doc, ...state.knowledgeDocuments],
  };
  emitChange();
  return doc;
}

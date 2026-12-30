import { calculateRecruitmentFunnel } from "@/lib/analytics-calculators";
import {
  getDemoState,
  mutateAcceptOffer,
  mutateApproveOffer,
  mutateCreateJob,
  mutateCreateOffer,
  mutateSaveScreenedCandidate,
  mutateScheduleInterview,
  mutateSubmitInterviewFeedback,
  mutateUpdateApplicationStage,
  mutateUpdateJobStatus,
  subscribeDemoStore,
} from "@/mocks/demo-store";
import type {
  Application,
  ApplicationStage,
  Candidate,
  DepartmentName,
  DemoActionResult,
  Interview,
  InterviewFeedback,
  JobRequisition,
  JobStatus,
  MatchingEvidence,
  MatchingResult,
  Offer,
  OnboardingRecord,
  RecruitmentFunnelSummary,
  ResumeDocument,
} from "@/types";

export interface EnrichedApplication {
  application: Application;
  candidate: Candidate;
  job: JobRequisition;
  resume?: ResumeDocument;
  matchingResult?: MatchingResult;
}

export const recruitmentService = {
  subscribe: subscribeDemoStore,

  getFunnelSummary(): RecruitmentFunnelSummary {
    const state = getDemoState();
    return calculateRecruitmentFunnel(
      state.jobs,
      state.applications,
      state.interviews,
      state.offers
    );
  },

  listJobs(filter?: {
    status?: JobStatus | "All";
    department?: DepartmentName | "All";
  }): JobRequisition[] {
    return getDemoState().jobs.filter((job) => {
      if (filter?.status && filter.status !== "All" && job.status !== filter.status) return false;
      if (
        filter?.department &&
        filter.department !== "All" &&
        job.department !== filter.department
      ) {
        return false;
      }
      return true;
    });
  },

  getJobById(jobId: string): JobRequisition | null {
    return getDemoState().jobs.find((j) => j.id === jobId) ?? null;
  },

  createJob(input: {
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
  }): DemoActionResult<JobRequisition> {
    if (!input.title.trim() || !input.summary.trim() || input.requirements.length === 0) {
      return {
        ok: false,
        error: "Job title, summary, and at least one requirement are required.",
        message: "Job validation failed.",
        isSimulated: true,
      };
    }

    const job = mutateCreateJob(input);
    return {
      ok: true,
      data: job,
      message: `Job requisition "${job.title}" created (${job.status}).`,
      isSimulated: true,
    };
  },

  updateJobStatus(jobId: string, status: JobStatus): DemoActionResult<JobRequisition> {
    const updated = mutateUpdateJobStatus(jobId, status);
    if (!updated) {
      return {
        ok: false,
        error: "Job not found.",
        message: "Unable to update job status.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: updated,
      message: `Job status updated to ${status}.`,
      isSimulated: true,
    };
  },

  listEnrichedApplications(filter?: {
    jobId?: string;
    stage?: ApplicationStage | "All";
    search?: string;
  }): EnrichedApplication[] {
    const state = getDemoState();
    const query = filter?.search?.trim().toLowerCase() ?? "";

    const results: EnrichedApplication[] = [];
    for (const application of state.applications) {
      if (filter?.jobId && application.jobId !== filter.jobId) continue;
      if (filter?.stage && filter.stage !== "All" && application.stage !== filter.stage) continue;

      const candidate = state.candidates.find((c) => c.id === application.candidateId);
      const job = state.jobs.find((j) => j.id === application.jobId);
      if (!candidate || !job) continue;

      if (query) {
        const hay =
          `${candidate.fullName} ${candidate.email} ${candidate.currentTitle} ${job.title}`.toLowerCase();
        if (!hay.includes(query)) continue;
      }

      const resume = state.resumes.find((r) => r.id === application.resumeId);
      const matchingResult = state.matchingResults.find(
        (m) => m.id === application.matchingResultId
      );
      results.push({ application, candidate, job, resume, matchingResult });
    }
    return results;
  },

  saveScreenedCandidate(input: {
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
  }): DemoActionResult<{
    candidate: Candidate;
    application: Application;
    matchingResult: MatchingResult;
  }> {
    const result = mutateSaveScreenedCandidate(input);
    return {
      ok: true,
      data: {
        candidate: result.candidate,
        application: result.application,
        matchingResult: result.matchingResult,
      },
      message: `Saved ${result.candidate.fullName} to Candidate Management (Screening stage).`,
      isSimulated: true,
    };
  },

  updateApplicationStage(
    applicationId: string,
    stage: ApplicationStage,
    note?: string
  ): DemoActionResult<Application> {
    const updated = mutateUpdateApplicationStage(applicationId, stage, note);
    if (!updated) {
      return {
        ok: false,
        error: "Application not found.",
        message: "Failed to update application stage.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: updated,
      message: `Application moved to ${stage}.`,
      isSimulated: true,
    };
  },

  listInterviews(): Array<Interview & { candidateName: string; jobTitle: string }> {
    const state = getDemoState();
    return state.interviews.map((interview) => {
      const candidate = state.candidates.find((c) => c.id === interview.candidateId);
      const job = state.jobs.find((j) => j.id === interview.jobId);
      return {
        ...interview,
        candidateName: candidate?.fullName ?? "Candidate",
        jobTitle: job?.title ?? "Role",
      };
    });
  },

  scheduleInterview(input: {
    applicationId: string;
    roundTitle: string;
    scheduledDate: string;
    startTime: string;
    durationMinutes: number;
    interviewerIds: string[];
    locationOrLink: string;
  }): DemoActionResult<Interview> {
    const res = mutateScheduleInterview(input);
    if (!res.ok) {
      return {
        ok: false,
        error: res.conflictReason,
        message: res.conflictReason,
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: res.interview,
      message: `Scheduled "${res.interview.roundTitle}" on ${res.interview.scheduledDate} at ${res.interview.startTime} (demo).`,
      isSimulated: true,
    };
  },

  submitInterviewFeedback(input: {
    interviewId: string;
    interviewerName: string;
    technicalScore: number;
    collaborationScore: number;
    recommendation: InterviewFeedback["recommendation"];
    notes: string;
  }): DemoActionResult<Interview> {
    const updated = mutateSubmitInterviewFeedback(input);
    if (!updated) {
      return {
        ok: false,
        error: "Interview not found.",
        message: "Unable to submit feedback.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: updated,
      message: "Interview feedback recorded.",
      isSimulated: true,
    };
  },

  listOffers(): Array<Offer & { candidateName: string }> {
    const state = getDemoState();
    return state.offers.map((offer) => {
      const candidate = state.candidates.find((c) => c.id === offer.candidateId);
      return {
        ...offer,
        candidateName: candidate?.fullName ?? "Candidate",
      };
    });
  },

  createOffer(input: {
    applicationId: string;
    proposedStartDate: string;
    baseSalaryBandLabel: string;
    signingBonusLabel?: string;
  }): DemoActionResult<Offer> {
    const offer = mutateCreateOffer(input);
    if (!offer) {
      return {
        ok: false,
        error: "Linked application or job not found.",
        message: "Unable to create offer.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: offer,
      message: "Simulated offer created and queued for approval.",
      isSimulated: true,
    };
  },

  approveOffer(offerId: string, approverName?: string): DemoActionResult<Offer> {
    const offer = mutateApproveOffer(offerId, approverName);
    if (!offer) {
      return {
        ok: false,
        error: "Offer not found.",
        message: "Unable to approve offer.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: offer,
      message: "Simulated offer approved (no external letter sent).",
      isSimulated: true,
    };
  },

  acceptOffer(
    offerId: string
  ): DemoActionResult<{ offer: Offer; onboardingRecord: OnboardingRecord }> {
    const result = mutateAcceptOffer(offerId);
    if (!result) {
      return {
        ok: false,
        error: "Offer not found.",
        message: "Unable to accept offer.",
        isSimulated: true,
      };
    }
    return {
      ok: true,
      data: { offer: result.offer, onboardingRecord: result.onboardingRecord },
      message: `Demo offer accepted. Onboarding handoff ${result.onboardingRecord.id} created in HR Operations.`,
      isSimulated: true,
    };
  },
};

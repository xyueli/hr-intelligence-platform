import type { DepartmentName } from "@/types/common";

export type JobStatus = "Open" | "Draft" | "Paused" | "Closed";

export type JobApprovalState = "Approved" | "Pending Approval" | "Draft";

export interface JobRequisition {
  id: string;
  code: string;
  title: string;
  department: DepartmentName;
  location: string;
  employmentType: "Full-time" | "Contract";
  headcountTarget: number;
  hiringManagerId: string;
  hiringManagerName: string;
  status: JobStatus;
  approvalState: JobApprovalState;
  summary: string;
  requirements: string[];
  preferredSkills: string[];
  createdAt: string;
  isAiDrafted?: boolean;
}

export type ApplicationStage =
  "Applied" | "Screening" | "Interview" | "Offer" | "Hired" | "Withdrawn";

export interface ResumeDocument {
  id: string;
  candidateId: string;
  fileName: string;
  fileSizeKb: number;
  uploadedAt: string;
  rawText: string;
  extractedSkills: string[];
  yearsExperience: number;
  educationSummary: string;
}

export type CandidateSource = "Referral" | "Inbound" | "Sourced" | "Agency";

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  location: string;
  currentTitle: string;
  yearsExperience: number;
  source: CandidateSource;
  primaryResumeId: string;
  notes: string[];
  createdAt: string;
}

export interface MatchingEvidence {
  id: string;
  requirement: string;
  status: "Matched" | "Partial" | "No Evidence Found";
  sourceSnippet: string;
  sourceSection: string;
  uncertaintyNote?: string;
}

export interface MatchingResult {
  id: string;
  applicationId: string;
  jobId: string;
  resumeId: string;
  alignmentBand: "Strong Alignment" | "Moderate Alignment" | "Needs Review";
  matchedCount: number;
  totalRequirements: number;
  evidence: MatchingEvidence[];
  generatedAt: string;
  isDemoAi: true;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  resumeId: string;
  stage: ApplicationStage;
  appliedAt: string;
  updatedAt: string;
  lastReviewerName?: string;
  matchingResultId?: string;
}

export type InterviewStatus = "Scheduled" | "Completed" | "Cancelled";

export type InterviewRecommendation = "Strong Hire" | "Hire" | "Mixed" | "No Hire";

export interface InterviewFeedback {
  id: string;
  interviewId: string;
  interviewerName: string;
  submittedAt: string;
  technicalScore: number;
  collaborationScore: number;
  recommendation: InterviewRecommendation;
  notes: string;
}

export interface Interview {
  id: string;
  applicationId: string;
  jobId: string;
  candidateId: string;
  roundTitle: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  interviewerIds: string[];
  interviewerNames: string[];
  locationOrLink: string;
  status: InterviewStatus;
  feedback?: InterviewFeedback;
}

export type OfferApprovalStatus =
  "Draft" | "Pending Approval" | "Approved" | "Accepted" | "Declined";

export interface Offer {
  id: string;
  applicationId: string;
  jobId: string;
  candidateId: string;
  roleTitle: string;
  department: DepartmentName;
  proposedStartDate: string;
  baseSalaryBandLabel: string;
  signingBonusLabel?: string;
  approvalStatus: OfferApprovalStatus;
  approvedBy?: string;
  acceptedAt?: string;
  linkedOnboardingId?: string;
  isSimulated: true;
}

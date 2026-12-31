import type { DepartmentName } from "@/types/common";

export interface DepartmentWorkforceSummary {
  department: DepartmentName;
  headcount: number;
  activeCount: number;
  onboardingCount: number;
  onLeaveCount: number;
  avgTenureYears: number;
  attritionRatePct: number;
  avgEngagementScore: number;
  openPositions: number;
}

export interface RecruitmentFunnelStageCount {
  stage: "Applied" | "Screening" | "Interview" | "Offer" | "Hired";
  count: number;
  conversionFromPrevPct: number;
}

export interface RecruitmentFunnelSummary {
  totalOpenJobs: number;
  totalOpenHeadcount: number;
  totalApplications: number;
  activeCandidates: number;
  interviewsScheduled: number;
  offersPendingOrApproved: number;
  offersAccepted: number;
  offerAcceptanceRatePct: number;
  avgTimeToFillDays: number;
  stages: RecruitmentFunnelStageCount[];
}

export interface LaborCostAggregate {
  department: DepartmentName;
  headcount: number;
  annualBudgetUsd: number;
  projectedAnnualSpendUsd: number;
  varianceUsd: number;
  variancePct: number;
  avgCostPerEmployeeUsd: number;
}

export interface ExecutiveOverviewMetrics {
  totalHeadcount: number;
  activeHeadcount: number;
  onboardingCount: number;
  monthlyAttritionRatePct: number;
  openRequisitionsCount: number;
  offerAcceptanceRatePct: number;
  avgEngagementScore: number;
  totalAnnualLaborBudgetUsd: number;
  departmentBreakdown: DepartmentWorkforceSummary[];
  recruitmentFunnel: RecruitmentFunnelSummary;
  dataClassification: "Aggregate-Only · No Individual PII";
}

export interface PlanningScenarioInput {
  headcountGrowthPct: number;
  targetAttritionPct: number;
  recruitingEfficiencyBoostPct: number;
}

export interface PlanningScenarioProjection {
  currentHeadcount: number;
  projectedHeadcount: number;
  projectedHiresNeeded: number;
  estimatedAnnualBudgetDeltaUsd: number;
  estimatedMonthsToTarget: number;
  isDemoScenario: true;
}

export interface PerformanceDistributionItem {
  band: "Exceeds" | "Meets" | "Developing";
  count: number;
  sharePct: number;
}

export interface SkillCoverageAggregate {
  skill: string;
  employeeCount: number;
  coveragePct: number;
}

export interface CourseAdoptionAggregate {
  totalCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  avgCompletionPct: number;
}

export interface TalentSkillsAggregate {
  totalEmployees: number;
  performanceBands: PerformanceDistributionItem[];
  topSkills: SkillCoverageAggregate[];
  courseAdoption: CourseAdoptionAggregate;
  dataClassification: "Aggregate-Only · No Individual Ratings";
}

export interface TenureDistributionBand {
  band: "< 1 yr" | "1–3 yrs" | "3–5 yrs" | "5+ yrs";
  count: number;
  sharePct: number;
}

export interface CultureEngagementAggregate {
  totalEmployees: number;
  avgEngagementScore: number;
  avgAttritionPct: number;
  tenureBands: TenureDistributionBand[];
  pendingLeaveCount: number;
  approvedLeaveDays: number;
  departmentPulse: DepartmentWorkforceSummary[];
  dataClassification: "Aggregate-Only · No Individual PII";
}

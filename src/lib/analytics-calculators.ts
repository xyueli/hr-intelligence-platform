import { differenceInDays } from "date-fns";
import { DEMO_ANCHOR_DATE, DEPARTMENT_BUDGETS_USD, type DemoStoreState } from "@/mocks/seed";
import {
  DEPARTMENTS,
  type Application,
  type Course,
  type CultureEngagementAggregate,
  type DepartmentName,
  type DepartmentWorkforceSummary,
  type Employee,
  type ExecutiveOverviewMetrics,
  type Interview,
  type JobRequisition,
  type LaborCostAggregate,
  type LeaveRequest,
  type Offer,
  type PerformanceDistributionItem,
  type PlanningScenarioInput,
  type PlanningScenarioProjection,
  type RecruitmentFunnelStageCount,
  type RecruitmentFunnelSummary,
  type TalentSkillsAggregate,
  type TenureDistributionBand,
} from "@/types";

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function calculateDepartmentWorkforceSummaries(
  employees: Employee[],
  jobs: JobRequisition[],
  anchorDate = DEMO_ANCHOR_DATE
): DepartmentWorkforceSummary[] {
  const anchor = new Date(`${anchorDate}T00:00:00Z`);

  return DEPARTMENTS.map((dept) => {
    const deptEmployees = employees.filter((e) => e.department === dept);
    const headcount = deptEmployees.length;
    const activeCount = deptEmployees.filter((e) => e.status === "Active").length;
    const onboardingCount = deptEmployees.filter((e) => e.status === "Onboarding").length;
    const onLeaveCount = deptEmployees.filter((e) => e.status === "On Leave").length;
    const offboardingOrExited = deptEmployees.filter(
      (e) => e.status === "Offboarding" || e.status === "Exited"
    ).length;

    const totalTenureYears = deptEmployees.reduce((sum, emp) => {
      const hire = new Date(`${emp.hireDate}T00:00:00Z`);
      const days = Math.max(0, differenceInDays(anchor, hire));
      return sum + days / 365.25;
    }, 0);

    const avgTenureYears = headcount > 0 ? roundOneDecimal(totalTenureYears / headcount) : 0;
    const attritionRatePct =
      headcount > 0 ? roundOneDecimal((offboardingOrExited / headcount) * 100) : 0;

    const totalEngagement = deptEmployees.reduce((sum, emp) => sum + emp.engagementScore, 0);
    const avgEngagementScore = headcount > 0 ? roundOneDecimal(totalEngagement / headcount) : 0;

    const openPositions = jobs
      .filter((j) => j.department === dept && j.status === "Open")
      .reduce((sum, j) => sum + j.headcountTarget, 0);

    return {
      department: dept,
      headcount,
      activeCount,
      onboardingCount,
      onLeaveCount,
      avgTenureYears,
      attritionRatePct,
      avgEngagementScore,
      openPositions,
    };
  });
}

export function calculateRecruitmentFunnel(
  jobs: JobRequisition[],
  applications: Application[],
  interviews: Interview[],
  offers: Offer[]
): RecruitmentFunnelSummary {
  const openJobs = jobs.filter((j) => j.status === "Open");
  const totalOpenJobs = openJobs.length;
  const totalOpenHeadcount = openJobs.reduce((sum, j) => sum + j.headcountTarget, 0);

  const nonWithdrawn = applications.filter((a) => a.stage !== "Withdrawn");
  const totalApplications = nonWithdrawn.length;
  const activeCandidates = nonWithdrawn.filter((a) => a.stage !== "Hired").length;

  const reachedHired = nonWithdrawn.filter((a) => a.stage === "Hired").length;
  const reachedOffer = nonWithdrawn.filter(
    (a) => a.stage === "Offer" || a.stage === "Hired"
  ).length;
  const reachedInterview = nonWithdrawn.filter(
    (a) => a.stage === "Interview" || a.stage === "Offer" || a.stage === "Hired"
  ).length;
  const reachedScreening = nonWithdrawn.filter(
    (a) =>
      a.stage === "Screening" ||
      a.stage === "Interview" ||
      a.stage === "Offer" ||
      a.stage === "Hired"
  ).length;

  const stageCounts: Array<{ stage: RecruitmentFunnelStageCount["stage"]; count: number }> = [
    { stage: "Applied", count: totalApplications },
    { stage: "Screening", count: reachedScreening },
    { stage: "Interview", count: reachedInterview },
    { stage: "Offer", count: reachedOffer },
    { stage: "Hired", count: reachedHired },
  ];

  const stages: RecruitmentFunnelStageCount[] = stageCounts.map((item, idx) => {
    if (idx === 0) {
      return {
        stage: item.stage,
        count: item.count,
        conversionFromPrevPct: item.count > 0 ? 100 : 0,
      };
    }
    const prevCount = stageCounts[idx - 1].count;
    return {
      stage: item.stage,
      count: item.count,
      conversionFromPrevPct: prevCount > 0 ? roundOneDecimal((item.count / prevCount) * 100) : 0,
    };
  });

  const interviewsScheduled = interviews.filter((i) => i.status === "Scheduled").length;
  const offersPendingOrApproved = offers.filter(
    (o) => o.approvalStatus === "Pending Approval" || o.approvalStatus === "Approved"
  ).length;
  const offersAccepted = offers.filter((o) => o.approvalStatus === "Accepted").length;
  const decidedOffers = offers.filter(
    (o) => o.approvalStatus === "Accepted" || o.approvalStatus === "Declined"
  ).length;
  const offerAcceptanceRatePct =
    decidedOffers > 0 ? roundOneDecimal((offersAccepted / decidedOffers) * 100) : 0;

  const hiredApps = nonWithdrawn.filter((a) => a.stage === "Hired");
  const avgTimeToFillDays =
    hiredApps.length > 0
      ? Math.round(
          hiredApps.reduce((sum, app) => {
            const start = new Date(`${app.appliedAt}T00:00:00Z`);
            const end = new Date(`${app.updatedAt}T00:00:00Z`);
            return sum + Math.max(14, differenceInDays(end, start));
          }, 0) / hiredApps.length
        )
      : 32;

  return {
    totalOpenJobs,
    totalOpenHeadcount,
    totalApplications,
    activeCandidates,
    interviewsScheduled,
    offersPendingOrApproved,
    offersAccepted,
    offerAcceptanceRatePct,
    avgTimeToFillDays,
    stages,
  };
}

const BENEFITS_BURDEN_MULTIPLIER = 1.18;

export function calculateLaborCostAggregates(
  employees: Employee[],
  budgets: Record<DepartmentName, number> = DEPARTMENT_BUDGETS_USD
): LaborCostAggregate[] {
  return DEPARTMENTS.map((dept) => {
    const deptEmployees = employees.filter((e) => e.department === dept);
    const headcount = deptEmployees.length;
    const baseTotal = deptEmployees.reduce((sum, emp) => sum + emp.annualBaseSalaryUsd, 0);
    const projectedAnnualSpendUsd = Math.round(baseTotal * BENEFITS_BURDEN_MULTIPLIER);
    const annualBudgetUsd = budgets[dept];
    const varianceUsd = projectedAnnualSpendUsd - annualBudgetUsd;
    const variancePct =
      annualBudgetUsd > 0 ? roundOneDecimal((varianceUsd / annualBudgetUsd) * 100) : 0;
    const avgCostPerEmployeeUsd =
      headcount > 0 ? Math.round(projectedAnnualSpendUsd / headcount) : 0;

    return {
      department: dept,
      headcount,
      annualBudgetUsd,
      projectedAnnualSpendUsd,
      varianceUsd,
      variancePct,
      avgCostPerEmployeeUsd,
    };
  });
}

export function calculateExecutiveOverview(
  state: DemoStoreState,
  budgets: Record<DepartmentName, number> = DEPARTMENT_BUDGETS_USD
): ExecutiveOverviewMetrics {
  const departmentBreakdown = calculateDepartmentWorkforceSummaries(state.employees, state.jobs);
  const recruitmentFunnel = calculateRecruitmentFunnel(
    state.jobs,
    state.applications,
    state.interviews,
    state.offers
  );
  const laborCosts = calculateLaborCostAggregates(state.employees, budgets);

  const totalHeadcount = state.employees.length;
  const activeHeadcount = state.employees.filter((e) => e.status === "Active").length;
  const onboardingCount = state.employees.filter((e) => e.status === "Onboarding").length;
  const offboardingOrExited = state.employees.filter(
    (e) => e.status === "Offboarding" || e.status === "Exited"
  ).length;
  const monthlyAttritionRatePct =
    totalHeadcount > 0 ? roundOneDecimal((offboardingOrExited / totalHeadcount) * 100) : 0;

  const avgEngagementScore =
    totalHeadcount > 0
      ? roundOneDecimal(
          state.employees.reduce((sum, emp) => sum + emp.engagementScore, 0) / totalHeadcount
        )
      : 0;

  const totalAnnualLaborBudgetUsd = laborCosts.reduce((sum, item) => sum + item.annualBudgetUsd, 0);

  return {
    totalHeadcount,
    activeHeadcount,
    onboardingCount,
    monthlyAttritionRatePct,
    openRequisitionsCount: recruitmentFunnel.totalOpenJobs,
    offerAcceptanceRatePct: recruitmentFunnel.offerAcceptanceRatePct,
    avgEngagementScore,
    totalAnnualLaborBudgetUsd,
    departmentBreakdown,
    recruitmentFunnel,
    dataClassification: "Aggregate-Only · No Individual PII",
  };
}

export function calculatePlanningScenario(
  currentHeadcount: number,
  currentAnnualSpendUsd: number,
  input: PlanningScenarioInput
): PlanningScenarioProjection {
  const growthFactor = 1 + input.headcountGrowthPct / 100;
  const projectedHeadcount = Math.max(0, Math.round(currentHeadcount * growthFactor));
  const netGrowthHires = Math.max(0, projectedHeadcount - currentHeadcount);
  const backfillHires = Math.round(currentHeadcount * (input.targetAttritionPct / 100));
  const projectedHiresNeeded = netGrowthHires + backfillHires;

  const avgCost = currentHeadcount > 0 ? currentAnnualSpendUsd / currentHeadcount : 135_000;
  const estimatedAnnualBudgetDeltaUsd = Math.round(
    (projectedHeadcount - currentHeadcount) * avgCost
  );

  const baseHiringPacePerMonth = Math.max(
    4,
    Math.round(10 * (1 + input.recruitingEfficiencyBoostPct / 100))
  );
  const estimatedMonthsToTarget =
    projectedHiresNeeded > 0
      ? Math.max(1, Math.ceil(projectedHiresNeeded / baseHiringPacePerMonth))
      : 0;

  return {
    currentHeadcount,
    projectedHeadcount,
    projectedHiresNeeded,
    estimatedAnnualBudgetDeltaUsd,
    estimatedMonthsToTarget,
    isDemoScenario: true,
  };
}

export function calculateTalentSkillsAggregate(
  employees: Employee[],
  courses: Course[],
  department?: DepartmentName | "All"
): TalentSkillsAggregate {
  const cohort =
    department && department !== "All"
      ? employees.filter((e) => e.department === department)
      : employees;
  const totalEmployees = cohort.length;

  const bandOrder: PerformanceDistributionItem["band"][] = ["Exceeds", "Meets", "Developing"];
  const performanceBands: PerformanceDistributionItem[] = bandOrder.map((band) => {
    const count = cohort.filter((e) => e.performanceBand === band).length;
    return {
      band,
      count,
      sharePct: totalEmployees > 0 ? roundOneDecimal((count / totalEmployees) * 100) : 0,
    };
  });

  const skillMap = new Map<string, number>();
  for (const emp of cohort) {
    for (const skill of emp.skills) {
      skillMap.set(skill, (skillMap.get(skill) ?? 0) + 1);
    }
  }

  const topSkills = [...skillMap.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([skill, employeeCount]) => ({
      skill,
      employeeCount,
      coveragePct: totalEmployees > 0 ? roundOneDecimal((employeeCount / totalEmployees) * 100) : 0,
    }));

  const completedCourses = courses.filter((c) => c.enrollmentStatus === "Completed").length;
  const inProgressCourses = courses.filter((c) => c.enrollmentStatus === "In Progress").length;
  const avgCompletionPct =
    courses.length > 0
      ? Math.round(courses.reduce((sum, c) => sum + c.progressPercent, 0) / courses.length)
      : 0;

  return {
    totalEmployees,
    performanceBands,
    topSkills,
    courseAdoption: {
      totalCourses: courses.length,
      completedCourses,
      inProgressCourses,
      avgCompletionPct,
    },
    dataClassification: "Aggregate-Only · No Individual Ratings",
  };
}

export function calculateCultureEngagementAggregate(
  employees: Employee[],
  jobs: JobRequisition[],
  leaveRequests: LeaveRequest[],
  department?: DepartmentName | "All",
  anchorDate = DEMO_ANCHOR_DATE
): CultureEngagementAggregate {
  const cohort =
    department && department !== "All"
      ? employees.filter((e) => e.department === department)
      : employees;
  const totalEmployees = cohort.length;

  const avgEngagementScore =
    totalEmployees > 0
      ? roundOneDecimal(cohort.reduce((sum, emp) => sum + emp.engagementScore, 0) / totalEmployees)
      : 0;

  const offboardingOrExited = cohort.filter(
    (e) => e.status === "Offboarding" || e.status === "Exited"
  ).length;
  const avgAttritionPct =
    totalEmployees > 0 ? roundOneDecimal((offboardingOrExited / totalEmployees) * 100) : 0;

  const anchor = new Date(`${anchorDate}T00:00:00Z`);
  const counts: Record<TenureDistributionBand["band"], number> = {
    "< 1 yr": 0,
    "1–3 yrs": 0,
    "3–5 yrs": 0,
    "5+ yrs": 0,
  };

  for (const emp of cohort) {
    const years =
      Math.max(0, differenceInDays(anchor, new Date(`${emp.hireDate}T00:00:00Z`))) / 365.25;
    if (years < 1) counts["< 1 yr"] += 1;
    else if (years < 3) counts["1–3 yrs"] += 1;
    else if (years < 5) counts["3–5 yrs"] += 1;
    else counts["5+ yrs"] += 1;
  }

  const tenureBands: TenureDistributionBand[] = (
    ["< 1 yr", "1–3 yrs", "3–5 yrs", "5+ yrs"] as const
  ).map((band) => ({
    band,
    count: counts[band],
    sharePct: totalEmployees > 0 ? roundOneDecimal((counts[band] / totalEmployees) * 100) : 0,
  }));

  const scopedLeaves =
    department && department !== "All"
      ? leaveRequests.filter((r) => r.department === department)
      : leaveRequests;
  const pendingLeaveCount = scopedLeaves.filter(
    (r) => r.status === "Pending" || r.status === "In Review"
  ).length;
  const approvedLeaveDays = scopedLeaves
    .filter((r) => r.status === "Approved")
    .reduce((sum, r) => sum + r.days, 0);

  const allPulse = calculateDepartmentWorkforceSummaries(employees, jobs, anchorDate);
  const departmentPulse =
    department && department !== "All"
      ? allPulse.filter((d) => d.department === department)
      : allPulse;

  return {
    totalEmployees,
    avgEngagementScore,
    avgAttritionPct,
    tenureBands,
    pendingLeaveCount,
    approvedLeaveDays,
    departmentPulse,
    dataClassification: "Aggregate-Only · No Individual PII",
  };
}

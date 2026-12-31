import {
  calculateCultureEngagementAggregate,
  calculateDepartmentWorkforceSummaries,
  calculateExecutiveOverview,
  calculateLaborCostAggregates,
  calculatePlanningScenario,
  calculateRecruitmentFunnel,
  calculateTalentSkillsAggregate,
} from "@/lib/analytics-calculators";
import { getDemoState, subscribeDemoStore } from "@/mocks/demo-store";
import type {
  CultureEngagementAggregate,
  DepartmentName,
  DepartmentWorkforceSummary,
  ExecutiveOverviewMetrics,
  LaborCostAggregate,
  PlanningScenarioInput,
  PlanningScenarioProjection,
  RecruitmentFunnelSummary,
  TalentSkillsAggregate,
} from "@/types";

/**
 * Aggregate-first analytics service.
 * Executive endpoints intentionally omit individual employee salaries, emails, performance ratings, and candidate PII.
 */
export const analyticsService = {
  subscribe: subscribeDemoStore,

  getExecutiveOverview(): ExecutiveOverviewMetrics {
    return calculateExecutiveOverview(getDemoState());
  },

  getDepartmentWorkforce(department?: DepartmentName | "All"): DepartmentWorkforceSummary[] {
    const state = getDemoState();
    const all = calculateDepartmentWorkforceSummaries(state.employees, state.jobs);
    if (!department || department === "All") return all;
    return all.filter((d) => d.department === department);
  },

  getRecruitmentFunnel(): RecruitmentFunnelSummary {
    const state = getDemoState();
    return calculateRecruitmentFunnel(
      state.jobs,
      state.applications,
      state.interviews,
      state.offers
    );
  },

  getLaborCostAggregates(department?: DepartmentName | "All"): LaborCostAggregate[] {
    const all = calculateLaborCostAggregates(getDemoState().employees);
    if (!department || department === "All") return all;
    return all.filter((item) => item.department === department);
  },

  runPlanningScenario(input: PlanningScenarioInput): PlanningScenarioProjection {
    const overview = calculateExecutiveOverview(getDemoState());
    const laborCosts = calculateLaborCostAggregates(getDemoState().employees);
    const totalCurrentSpend = laborCosts.reduce(
      (sum, item) => sum + item.projectedAnnualSpendUsd,
      0
    );
    return calculatePlanningScenario(overview.totalHeadcount, totalCurrentSpend, input);
  },

  getTalentAndSkillsAggregate(department?: DepartmentName | "All"): TalentSkillsAggregate {
    const state = getDemoState();
    return calculateTalentSkillsAggregate(state.employees, state.courses, department);
  },

  getCultureAndEngagementAggregate(
    department?: DepartmentName | "All"
  ): CultureEngagementAggregate {
    const state = getDemoState();
    return calculateCultureEngagementAggregate(
      state.employees,
      state.jobs,
      state.leaveRequests,
      department
    );
  },
};

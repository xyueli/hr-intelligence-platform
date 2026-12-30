import { describe, expect, it } from "vitest";
import {
  calculateDepartmentWorkforceSummaries,
  calculateExecutiveOverview,
  calculateLaborCostAggregates,
  calculatePlanningScenario,
  calculateRecruitmentFunnel,
} from "@/lib/analytics-calculators";
import { createInitialDemoState } from "@/mocks/seed";

describe("deterministic analytics calculators", () => {
  it("computes department summaries summing to 500 synthetic employees across 7 departments", () => {
    const state = createInitialDemoState();
    const deptSummaries = calculateDepartmentWorkforceSummaries(state.employees, state.jobs);

    expect(deptSummaries).toHaveLength(7);
    const totalHeadcount = deptSummaries.reduce((sum, d) => sum + d.headcount, 0);
    expect(totalHeadcount).toBe(500);
    expect(deptSummaries.find((d) => d.department === "Engineering")?.headcount).toBe(185);
    expect(deptSummaries.find((d) => d.department === "Product")?.headcount).toBe(45);
  });

  it("computes monotonic recruitment funnel counts and conversions", () => {
    const state = createInitialDemoState();
    const funnel = calculateRecruitmentFunnel(
      state.jobs,
      state.applications,
      state.interviews,
      state.offers
    );

    expect(funnel.totalOpenJobs).toBe(5);
    expect(funnel.stages).toHaveLength(5);
    for (let i = 1; i < funnel.stages.length; i += 1) {
      expect(funnel.stages[i].count).toBeLessThanOrEqual(funnel.stages[i - 1].count);
    }
    expect(funnel.offerAcceptanceRatePct).toBe(100);
  });

  it("computes aggregate labor costs and executive overview without exposing individual PII", () => {
    const state = createInitialDemoState();
    const costs = calculateLaborCostAggregates(state.employees);
    const overview = calculateExecutiveOverview(state);

    expect(costs).toHaveLength(7);
    expect(overview.totalHeadcount).toBe(500);
    expect(overview.dataClassification).toBe("Aggregate-Only · No Individual PII");
    expect(overview.openRequisitionsCount).toBe(overview.recruitmentFunnel.totalOpenJobs);
  });

  it("computes deterministic strategic planning scenario projections", () => {
    const projection = calculatePlanningScenario(500, 70_000_000, {
      headcountGrowthPct: 10,
      targetAttritionPct: 6,
      recruitingEfficiencyBoostPct: 20,
    });

    expect(projection.projectedHeadcount).toBe(550);
    expect(projection.projectedHiresNeeded).toBe(80);
    expect(projection.estimatedAnnualBudgetDeltaUsd).toBe(7_000_000);
    expect(projection.estimatedMonthsToTarget).toBeGreaterThan(0);
    expect(projection.isDemoScenario).toBe(true);
  });
});

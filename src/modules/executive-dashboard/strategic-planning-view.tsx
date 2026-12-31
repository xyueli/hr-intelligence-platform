"use client";

import * as React from "react";
import { CompassIcon, DollarSignIcon, InfoIcon, TrendingUpIcon, UsersIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { FormField } from "@/components/forms/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatCurrencyUsd } from "@/lib/formatters";
import { analyticsService } from "@/services";
import type { PlanningScenarioInput } from "@/types";

const PRESETS: Array<{ label: string; input: PlanningScenarioInput }> = [
  {
    label: "Baseline (+8% Growth)",
    input: { headcountGrowthPct: 8, targetAttritionPct: 10, recruitingEfficiencyBoostPct: 15 },
  },
  {
    label: "Expansion (+20% Growth)",
    input: { headcountGrowthPct: 20, targetAttritionPct: 12, recruitingEfficiencyBoostPct: 25 },
  },
  {
    label: "Retention Focus (5% Attrition)",
    input: { headcountGrowthPct: 6, targetAttritionPct: 5, recruitingEfficiencyBoostPct: 10 },
  },
];

export function StrategicPlanningView() {
  useDemoRevision();
  const [growthPct, setGrowthPct] = React.useState(8);
  const [attritionPct, setAttritionPct] = React.useState(10);
  const [efficiencyPct, setEfficiencyPct] = React.useState(15);

  const safeGrowth = Number.isFinite(growthPct) ? Math.min(50, Math.max(-20, growthPct)) : 0;
  const safeAttrition = Number.isFinite(attritionPct) ? Math.min(35, Math.max(0, attritionPct)) : 0;
  const safeEfficiency = Number.isFinite(efficiencyPct)
    ? Math.min(100, Math.max(-30, efficiencyPct))
    : 0;

  const projection = analyticsService.runPlanningScenario({
    headcountGrowthPct: safeGrowth,
    targetAttritionPct: safeAttrition,
    recruitingEfficiencyBoostPct: safeEfficiency,
  });

  const applyPreset = (preset: PlanningScenarioInput) => {
    setGrowthPct(preset.headcountGrowthPct);
    setAttritionPct(preset.targetAttritionPct);
    setEfficiencyPct(preset.recruitingEfficiencyBoostPct);
  };

  const chartData = [
    { label: "Current Headcount", headcount: projection.currentHeadcount },
    { label: "Projected Headcount", headcount: projection.projectedHeadcount },
    { label: "Total Hires Needed", headcount: projection.projectedHiresNeeded },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">L5 · Strategic Planning</Badge>
          <Badge variant="warning">Scenario / Demo Modelling</Badge>
        </div>
        <h1 className="hids-h1 text-text-primary">Strategic Planning</h1>
        <p className="mt-1 hids-body text-text-secondary">
          Model hypothetical headcount expansion, attrition backfill, and recruiting velocity
          scenarios against current aggregate workforce baselines.
        </p>
      </div>

      {/* Explicit Scenario Notice */}
      <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning-surface p-4 text-sm text-text-primary">
        <InfoIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <div>
          <span className="font-semibold">Scenario / Demo Modelling Only:</span> Adjustments below
          compute hypothetical 12-month hiring and labor budget deltas without modifying live HR or
          employee records.
        </div>
      </div>

      {/* Projection KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Projected Headcount"
          value={formatCount(projection.projectedHeadcount)}
          supportingText={`From current ${formatCount(projection.currentHeadcount)} employees`}
          trend={{
            label: `${safeGrowth >= 0 ? "+" : ""}${safeGrowth}% Target`,
            direction: safeGrowth > 0 ? "up" : safeGrowth < 0 ? "down" : "neutral",
          }}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Total Hires Needed"
          value={formatCount(projection.projectedHiresNeeded)}
          supportingText="Includes net growth + attrition backfill"
          icon={<TrendingUpIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Annual Budget Delta"
          value={formatCurrencyUsd(projection.estimatedAnnualBudgetDeltaUsd, true)}
          supportingText="Based on avg burdened cost per employee"
          icon={<DollarSignIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Est. Months to Target"
          value={`${projection.estimatedMonthsToTarget} mos`}
          supportingText={`With ${safeEfficiency}% recruiting velocity delta`}
          icon={<CompassIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Scenario Inputs</CardTitle>
            <CardDescription>
              Pick a preset or tune assumptions to test capacity and budget sensitivity.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => applyPreset(preset.input)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            <FormField
              id="plan-growth"
              label="Target Headcount Growth (%)"
              hint="Range: -20% to +50%"
            >
              <Input
                id="plan-growth"
                type="number"
                min={-20}
                max={50}
                value={growthPct}
                onChange={(e) => setGrowthPct(Number(e.target.value))}
              />
            </FormField>

            <FormField
              id="plan-attrition"
              label="Assumed Annual Attrition (%)"
              hint="Range: 0% to 35% (drives backfill demand)"
            >
              <Input
                id="plan-attrition"
                type="number"
                min={0}
                max={35}
                value={attritionPct}
                onChange={(e) => setAttritionPct(Number(e.target.value))}
              />
            </FormField>

            <FormField
              id="plan-efficiency"
              label="Recruiting Velocity Boost (%)"
              hint="Range: -30% to +100% hiring pace impact"
            >
              <Input
                id="plan-efficiency"
                type="number"
                min={-30}
                max={100}
                value={efficiencyPct}
                onChange={(e) => setEfficiencyPct(Number(e.target.value))}
              />
            </FormField>
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          <ChartFrame
            title="Scenario Headcount & Hiring Requirement Comparison"
            description="Illustrative projection comparing baseline workforce, target headcount, and required hires."
            heightClassName="h-80"
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-muted)" }}
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius-md)",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="headcount"
                  name="Headcount / Hires"
                  fill="var(--chart-1)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </div>
      </div>
    </div>
  );
}

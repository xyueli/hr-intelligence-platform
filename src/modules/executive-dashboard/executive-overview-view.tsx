"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  CompassIcon,
  DollarSignIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { useWorkspaceShell } from "@/components/layout/workspace-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatCurrencyUsd, formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";

export function ExecutiveOverviewView() {
  useDemoRevision();
  const router = useRouter();
  const { openAssistant } = useWorkspaceShell();

  const overview = analyticsService.getExecutiveOverview();
  const laborCosts = analyticsService.getLaborCostAggregates();
  const totalProjectedSpend = laborCosts.reduce(
    (sum, item) => sum + item.projectedAnnualSpendUsd,
    0
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Executive Dashboard</Badge>
            <Badge variant="outline">{overview.dataClassification}</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Executive Overview</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Organization-wide workforce, hiring, engagement, and labor budget indicators derived
            from shared synthetic records without exposing individual PII.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="ai" onClick={openAssistant}>
            <SparklesIcon aria-hidden="true" />
            <span>Ask Executive Assistant</span>
          </Button>
          <Link
            href="/executive/planning"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <CompassIcon className="size-4" aria-hidden="true" />
            <span>Strategic Planning</span>
          </Link>
        </div>
      </div>

      {/* Aggregate-First Guardrail Notice */}
      <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-muted/70 p-3.5 text-xs text-text-secondary">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <span className="font-semibold text-text-primary">Aggregate-First Policy Active:</span>{" "}
          Executive views summarize departmental trends and financial variances only. Individual
          salaries, bank details, medical/leave notes, performance ratings, and candidate PII are
          restricted.
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Workforce"
          value={formatCount(overview.totalHeadcount)}
          supportingText={`${overview.activeHeadcount} active · ${overview.onboardingCount} onboarding`}
          trend={{
            label: `${formatPercent(overview.monthlyAttritionRatePct)} Attrition`,
            direction: "neutral",
          }}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/executive/workforce")}
        />
        <KpiCard
          label="Open Requisitions"
          value={overview.openRequisitionsCount}
          supportingText={`${overview.recruitmentFunnel.activeCandidates} active pipeline · ${formatPercent(overview.offerAcceptanceRatePct, 0)} accept`}
          trend={{ label: `${overview.recruitmentFunnel.avgTimeToFillDays}d TTF`, direction: "up" }}
          icon={<TargetIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/executive/recruitment")}
        />
        <KpiCard
          label="Engagement Pulse"
          value={`${overview.avgEngagementScore}/100`}
          supportingText="Weighted average across 7 departments"
          trend={{ label: "Aggregate", direction: "up" }}
          icon={<TrendingUpIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/executive/culture")}
        />
        <KpiCard
          label="Annual Labor Budget"
          value={formatCurrencyUsd(overview.totalAnnualLaborBudgetUsd, true)}
          supportingText={`Projected spend: ${formatCurrencyUsd(totalProjectedSpend, true)}`}
          trend={{ label: "Dept Rollup", direction: "neutral" }}
          icon={<DollarSignIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/executive/costs")}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Department Headcount & Open Demand"
          description="Synchronized departmental headcount and approved requisition targets."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={overview.departmentBreakdown}
              margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="department"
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
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="headcount"
                name="Headcount"
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="openPositions"
                name="Open Positions"
                fill="var(--chart-2)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>

        <ChartFrame
          title="Hiring Funnel Snapshot"
          description="Stage-by-stage recruitment volume without exposing individual applicants."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={overview.recruitmentFunnel.stages}
              margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="stage"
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
                dataKey="count"
                name="Pipeline Volume"
                fill="var(--chart-3)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      {/* Executive Drilldowns */}
      <Card>
        <CardHeader>
          <CardTitle>Strategic Focus Areas</CardTitle>
          <CardDescription>
            Navigate directly to departmental drilldowns, scenario planning, and aggregate board
            reports.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Workforce Analytics",
              summary: "Headcount composition, tenure & attrition by department.",
              href: "/executive/workforce",
            },
            {
              title: "Talent Acquisition",
              summary: "Conversion rates, time-to-fill, and hiring demand.",
              href: "/executive/recruitment",
            },
            {
              title: "Labor Cost",
              summary: "Departmental compensation budgets & projected variance.",
              href: "/executive/costs",
            },
            {
              title: "Executive Reports",
              summary: "Board-ready aggregate summaries & sanitized exports.",
              href: "/executive/reports",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between gap-2 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary/40 hover:bg-surface-muted"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-text-primary">{item.title}</span>
                <ArrowRightIcon
                  className="size-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
              <p className="hids-caption text-text-secondary">{item.summary}</p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import * as React from "react";
import { ClockIcon, TrendingUpIcon, UserCheckIcon, UsersIcon } from "lucide-react";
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
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";
import { DEPARTMENTS, type DepartmentName, type DepartmentWorkforceSummary } from "@/types";

type PeriodFilter = "Q4 2026 (Live)" | "Q3 2026 (Baseline)" | "FY 2026";

export function WorkforceAnalyticsView() {
  useDemoRevision();
  const [department, setDepartment] = React.useState<DepartmentName | "All">("All");
  const [period, setPeriod] = React.useState<PeriodFilter>("Q4 2026 (Live)");

  const rawSummaries = analyticsService.getDepartmentWorkforce(department);

  // Deterministic period variance for baseline comparison without altering canonical store totals
  const deptSummaries = React.useMemo(() => {
    if (period === "Q4 2026 (Live)") return rawSummaries;
    const factor = period === "Q3 2026 (Baseline)" ? 0.96 : 0.98;
    return rawSummaries.map((row) => ({
      ...row,
      headcount: Math.max(1, Math.round(row.headcount * factor)),
      activeCount: Math.max(1, Math.round(row.activeCount * factor)),
      avgEngagementScore: Math.max(
        60,
        Math.round((row.avgEngagementScore - (period === "Q3 2026 (Baseline)" ? 1.4 : 0.7)) * 10) /
          10
      ),
    }));
  }, [rawSummaries, period]);

  const totalHeadcount = deptSummaries.reduce((sum, d) => sum + d.headcount, 0);
  const totalActive = deptSummaries.reduce((sum, d) => sum + d.activeCount, 0);
  const totalOnboarding = deptSummaries.reduce((sum, d) => sum + d.onboardingCount, 0);
  const weightedTenure =
    totalHeadcount > 0
      ? (
          deptSummaries.reduce((sum, d) => sum + d.avgTenureYears * d.headcount, 0) / totalHeadcount
        ).toFixed(1)
      : "0.0";

  const columns: DataTableColumn<DepartmentWorkforceSummary>[] = [
    {
      id: "dept",
      header: "Department",
      sortValue: (row) => row.department,
      cell: (row) => <span className="font-medium text-text-primary">{row.department}</span>,
    },
    {
      id: "headcount",
      header: "Headcount",
      align: "right",
      sortValue: (row) => row.headcount,
      cell: (row) => <span className="hids-numeric font-medium">{row.headcount}</span>,
    },
    {
      id: "active",
      header: "Active",
      align: "right",
      sortValue: (row) => row.activeCount,
      cell: (row) => <span className="hids-numeric">{row.activeCount}</span>,
    },
    {
      id: "onboarding",
      header: "Onboarding",
      align: "right",
      sortValue: (row) => row.onboardingCount,
      cell: (row) => <span className="hids-numeric">{row.onboardingCount}</span>,
    },
    {
      id: "tenure",
      header: "Avg Tenure",
      align: "right",
      sortValue: (row) => row.avgTenureYears,
      cell: (row) => <span className="hids-numeric">{row.avgTenureYears} yrs</span>,
    },
    {
      id: "attrition",
      header: "Attrition",
      align: "right",
      sortValue: (row) => row.attritionRatePct,
      cell: (row) => <span className="hids-numeric">{formatPercent(row.attritionRatePct)}</span>,
    },
    {
      id: "engagement",
      header: "Engagement",
      align: "right",
      sortValue: (row) => row.avgEngagementScore,
      cell: (row) => <span className="hids-numeric">{row.avgEngagementScore}/100</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L5 · Workforce Analytics</Badge>
            <Badge variant="outline">Aggregate-Only · No Individual PII</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Workforce Analytics</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Filter organizational headcount composition, tenure, and retention metrics by department
            and reporting period.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={department}
            onValueChange={(v) => v && setDepartment(v as DepartmentName | "All")}
          >
            <SelectTrigger aria-label="Filter workforce by department" className="w-full sm:w-48">
              <SelectValue>{department === "All" ? "All Departments" : department}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Departments</SelectItem>
              {DEPARTMENTS.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={period} onValueChange={(v) => v && setPeriod(v as PeriodFilter)}>
            <SelectTrigger aria-label="Filter workforce by period" className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Q4 2026 (Live)">Q4 2026 (Live)</SelectItem>
              <SelectItem value="Q3 2026 (Baseline)">Q3 2026 (Baseline)</SelectItem>
              <SelectItem value="FY 2026">FY 2026</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Scoped Headcount"
          value={formatCount(totalHeadcount)}
          supportingText={`${department === "All" ? "7 departments" : department} · ${period}`}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Active Employees"
          value={formatCount(totalActive)}
          supportingText={`${formatPercent((totalActive / Math.max(1, totalHeadcount)) * 100, 1)} active ratio`}
          icon={<UserCheckIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Onboarding Cohort"
          value={formatCount(totalOnboarding)}
          supportingText="Synchronized with L3 Onboarding"
          icon={<TrendingUpIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Weighted Avg Tenure"
          value={`${weightedTenure} yrs`}
          supportingText="Aggregate service duration"
          icon={<ClockIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Workforce Status Breakdown"
          description="Active vs onboarding and on-leave distribution by department."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={deptSummaries} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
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
                dataKey="activeCount"
                name="Active"
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="onboardingCount"
                name="Onboarding"
                fill="var(--chart-2)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="onLeaveCount"
                name="On Leave"
                fill="var(--chart-3)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>

        <ChartFrame
          title="Attrition & Engagement Comparison"
          description="Departmental engagement index (0–100) for scoped cohort."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={deptSummaries} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="department"
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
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
                dataKey="avgEngagementScore"
                name="Avg Engagement"
                fill="var(--chart-2)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      <DataTable columns={columns} data={deptSummaries} getRowKey={(row) => row.department} />
    </div>
  );
}

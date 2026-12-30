"use client";

import * as React from "react";
import { BarChart3Icon, DollarSignIcon, TrendingUpIcon, UsersIcon } from "lucide-react";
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
import { formatCount, formatCurrencyUsd, formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";
import { DEPARTMENTS, type DepartmentName, type DepartmentWorkforceSummary } from "@/types";

export function HrAnalyticsView() {
  useDemoRevision();
  const [department, setDepartment] = React.useState<DepartmentName | "All">("All");

  const overview = analyticsService.getExecutiveOverview();
  const deptSummaries = analyticsService.getDepartmentWorkforce(department);
  const laborCosts = analyticsService.getLaborCostAggregates(department);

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
      id: "openPositions",
      header: "Open Positions",
      align: "right",
      sortValue: (row) => row.openPositions,
      cell: (row) => <span className="hids-numeric">{row.openPositions}</span>,
    },
    {
      id: "avgTenure",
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

  const totalDeptHeadcount = deptSummaries.reduce((sum, d) => sum + d.headcount, 0);
  const totalBudget = laborCosts.reduce((sum, d) => sum + d.annualBudgetUsd, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L5 · Workforce Intelligence</Badge>
            <Badge variant="outline">Synchronized with Executive Metrics</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">HR Analytics</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Operational workforce, recruitment, attrition, and labor-budget metrics computed
            deterministically from shared store state.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={department}
            onValueChange={(v) => v && setDepartment(v as DepartmentName | "All")}
          >
            <SelectTrigger aria-label="Filter analytics by department">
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
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Filtered Headcount"
          value={formatCount(totalDeptHeadcount)}
          supportingText={department === "All" ? "Across 7 departments" : `${department} cohort`}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Attrition Indicator"
          value={formatPercent(overview.monthlyAttritionRatePct)}
          supportingText="Offboarding + exited ratio"
          icon={<TrendingUpIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Offer Acceptance"
          value={formatPercent(overview.offerAcceptanceRatePct, 0)}
          supportingText="Decided offers accepted"
          icon={<BarChart3Icon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Annual Labor Budget"
          value={formatCurrencyUsd(totalBudget, true)}
          supportingText="Synthetic planning baseline"
          icon={<DollarSignIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Headcount vs Open Positions"
          description="Departmental workforce distribution and active requisition targets."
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
          title="Labor Budget vs Projected Spend"
          description="Aggregated compensation + benefits burden compared against annual budgets."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={laborCosts} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="department"
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `$${Math.round(v / 1_000_000)}M`}
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val) => formatCurrencyUsd(Number(val))}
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
                dataKey="annualBudgetUsd"
                name="Budget"
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="projectedAnnualSpendUsd"
                name="Projected Spend"
                fill="var(--chart-3)"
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

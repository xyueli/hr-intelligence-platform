"use client";

import * as React from "react";
import { CalendarDaysIcon, HeartHandshakeIcon, TrendingDownIcon, UsersIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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
import { formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";
import { DEPARTMENTS, type DepartmentName, type DepartmentWorkforceSummary } from "@/types";

export function PeopleCultureView() {
  useDemoRevision();
  const [department, setDepartment] = React.useState<DepartmentName | "All">("All");
  const culture = analyticsService.getCultureAndEngagementAggregate(department);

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
      cell: (row) => <span className="hids-numeric">{row.headcount}</span>,
    },
    {
      id: "tenure",
      header: "Avg Tenure",
      align: "right",
      sortValue: (row) => row.avgTenureYears,
      cell: (row) => <span className="hids-numeric">{row.avgTenureYears} yrs</span>,
    },
    {
      id: "engagement",
      header: "Engagement",
      align: "right",
      sortValue: (row) => row.avgEngagementScore,
      cell: (row) => <span className="hids-numeric font-medium">{row.avgEngagementScore}/100</span>,
    },
    {
      id: "attrition",
      header: "Attrition",
      align: "right",
      sortValue: (row) => row.attritionRatePct,
      cell: (row) => <span className="hids-numeric">{formatPercent(row.attritionRatePct)}</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L5 · People &amp; Culture</Badge>
            <Badge variant="outline">{culture.dataClassification}</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">People &amp; Culture</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Track engagement pulse scores, organizational tenure distribution, retention risk, and
            aggregate leave utilization without exposing personal notes or individual records.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={department}
            onValueChange={(v) => v && setDepartment(v as DepartmentName | "All")}
          >
            <SelectTrigger aria-label="Filter culture metrics by department">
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

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Engagement Score"
          value={`${culture.avgEngagementScore}/100`}
          supportingText={`${culture.totalEmployees} employees in cohort`}
          trend={{ label: "Aggregate Pulse", direction: "up" }}
          icon={<HeartHandshakeIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Attrition Indicator"
          value={formatPercent(culture.avgAttritionPct)}
          supportingText="Offboarding + exited proportion"
          icon={<TrendingDownIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Approved Leave (Agg)"
          value={`${culture.approvedLeaveDays} days`}
          supportingText={`${culture.pendingLeaveCount} pending review(s) (counts only)`}
          icon={<CalendarDaysIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="3+ Year Tenure Share"
          value={formatPercent(
            culture.tenureBands
              .filter((b) => b.band === "3–5 yrs" || b.band === "5+ yrs")
              .reduce((sum, b) => sum + b.sharePct, 0)
          )}
          supportingText="Experienced organizational core"
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Tenure Distribution"
          description="Organizational tenure cohorts across active & synthetic workforce records."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={culture.tenureBands} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="band"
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
              <Bar dataKey="count" name="Employees" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>

        <ChartFrame
          title="Department Engagement Pulse"
          description="Aggregated engagement score (0–100) by department."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={culture.departmentPulse}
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
                name="Engagement Score"
                fill="var(--chart-2)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      <DataTable
        columns={columns}
        data={culture.departmentPulse}
        getRowKey={(row) => row.department}
      />
    </div>
  );
}

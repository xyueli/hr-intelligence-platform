"use client";

import * as React from "react";
import { AwardIcon, BookOpenIcon, GraduationCapIcon, UsersIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { DEPARTMENTS, type DepartmentName } from "@/types";

export function TalentSkillsView() {
  useDemoRevision();
  const [department, setDepartment] = React.useState<DepartmentName | "All">("All");
  const aggregate = analyticsService.getTalentAndSkillsAggregate(department);

  const exceedsBand = aggregate.performanceBands.find((b) => b.band === "Exceeds");
  const topSkill = aggregate.topSkills[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L4 · Talent &amp; Skills</Badge>
            <Badge variant="outline">{aggregate.dataClassification}</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Talent &amp; Skills</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Organizational capability coverage, aggregate calibration distributions, and enterprise
            learning adoption without exposing individual performance reviews.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={department}
            onValueChange={(v) => v && setDepartment(v as DepartmentName | "All")}
          >
            <SelectTrigger aria-label="Filter talent aggregates by department">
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
          label="Analyzed Cohort"
          value={formatCount(aggregate.totalEmployees)}
          supportingText={department === "All" ? "Organization-wide" : `${department} cohort`}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Exceeds Band Share"
          value={formatPercent(exceedsBand?.sharePct ?? 0)}
          supportingText={`${exceedsBand?.count ?? 0} cohort records (aggregated)`}
          icon={<AwardIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Top Organization Skill"
          value={topSkill?.skill ?? "—"}
          supportingText={
            topSkill ? `${topSkill.employeeCount} employees (${topSkill.coveragePct}%)` : "No data"
          }
          icon={<GraduationCapIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Course Completion"
          value={`${aggregate.courseAdoption.avgCompletionPct}%`}
          supportingText={`${aggregate.courseAdoption.completedCourses}/${aggregate.courseAdoption.totalCourses} catalog courses completed`}
          icon={<BookOpenIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Top Organizational Skills Coverage"
          description="Employee count across highest-prevalence capabilities in scoped cohort."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={aggregate.topSkills}
              margin={{ top: 8, right: 16, left: 0, bottom: 20 }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="skill"
                tick={{ fill: "var(--text-secondary)", fontSize: 10 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                interval={0}
                angle={-15}
                textAnchor="end"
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
                dataKey="employeeCount"
                name="Employees Tagged"
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>

        <ChartFrame
          title="Calibration Band Distribution (Aggregate Only)"
          description="Macro performance band proportions without individual employee ratings."
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={aggregate.performanceBands}
              margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
            >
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
              <Bar dataKey="count" name="Headcount" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      {/* Distribution Summary Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Calibration &amp; Learning Summary</CardTitle>
          <CardDescription>
            Human-owned calibration proportions paired with live L4 learning adoption metrics.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {aggregate.performanceBands.map((item) => (
            <div
              key={item.band}
              className="flex items-center justify-between rounded-lg border border-border bg-surface-muted/50 p-4"
            >
              <div>
                <div className="text-sm font-semibold text-text-primary">{item.band}</div>
                <div className="text-xs text-text-secondary">{item.count} employees</div>
              </div>
              <Badge variant="neutral" className="hids-numeric">
                {formatPercent(item.sharePct)}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

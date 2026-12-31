"use client";

import { BriefcaseIcon, CheckCircle2Icon, ClockIcon, TargetIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";
import type { DepartmentWorkforceSummary, RecruitmentFunnelStageCount } from "@/types";

export function TalentAcquisitionView() {
  useDemoRevision();
  const funnel = analyticsService.getRecruitmentFunnel();
  const departments = analyticsService.getDepartmentWorkforce();

  const stageColumns: DataTableColumn<RecruitmentFunnelStageCount>[] = [
    {
      id: "stage",
      header: "Pipeline Stage",
      cell: (row) => <span className="font-medium text-text-primary">{row.stage}</span>,
    },
    {
      id: "count",
      header: "Aggregate Volume",
      align: "right",
      cell: (row) => <span className="hids-numeric font-medium">{row.count}</span>,
    },
    {
      id: "conversion",
      header: "Stage Conversion",
      align: "right",
      cell: (row) => (
        <span className="hids-numeric">{formatPercent(row.conversionFromPrevPct)}</span>
      ),
    },
  ];

  const demandColumns: DataTableColumn<DepartmentWorkforceSummary>[] = [
    {
      id: "dept",
      header: "Department",
      sortValue: (row) => row.department,
      cell: (row) => <span className="font-medium text-text-primary">{row.department}</span>,
    },
    {
      id: "headcount",
      header: "Current Headcount",
      align: "right",
      sortValue: (row) => row.headcount,
      cell: (row) => <span className="hids-numeric">{row.headcount}</span>,
    },
    {
      id: "openPositions",
      header: "Open Targets",
      align: "right",
      sortValue: (row) => row.openPositions,
      cell: (row) => <span className="hids-numeric font-semibold">{row.openPositions}</span>,
    },
    {
      id: "growthPct",
      header: "Expansion Ratio",
      align: "right",
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">
          {formatPercent((row.openPositions / Math.max(1, row.headcount)) * 100)}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">L2 / L5 · Talent Acquisition</Badge>
          <Badge variant="outline">Aggregate Funnel · No Candidate PII</Badge>
        </div>
        <h1 className="hids-h1 text-text-primary">Talent Acquisition</h1>
        <p className="mt-1 hids-body text-text-secondary">
          Executive hiring velocity, pipeline conversion, offer acceptance rate, and departmental
          demand synchronized with HR Recruitment.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Open Requisitions"
          value={funnel.totalOpenJobs}
          supportingText={`${funnel.totalOpenHeadcount} approved headcount targets`}
          icon={<BriefcaseIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Active Pipeline"
          value={funnel.activeCandidates}
          supportingText={`${funnel.interviewsScheduled} interviews scheduled`}
          icon={<TargetIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Offer Acceptance Rate"
          value={formatPercent(funnel.offerAcceptanceRatePct, 0)}
          supportingText={`${funnel.offersAccepted} offers accepted`}
          trend={{ label: "Aggregate", direction: "up" }}
          icon={<CheckCircle2Icon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Avg Time to Fill"
          value={`${funnel.avgTimeToFillDays} days`}
          supportingText="From application to hired status"
          icon={<ClockIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartFrame
            title="Recruitment Pipeline Volume"
            description="Cumulative applicant progression across L2 stages."
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={funnel.stages} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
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
                <Bar dataKey="count" name="Volume" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </div>

        <div className="lg:col-span-2">
          <DataTable columns={stageColumns} data={funnel.stages} getRowKey={(row) => row.stage} />
        </div>
      </div>

      <DataTable columns={demandColumns} data={departments} getRowKey={(row) => row.department} />
    </div>
  );
}

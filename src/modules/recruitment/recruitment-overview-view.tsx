"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckCircle2Icon,
  FileCheck2Icon,
  FileSearchIcon,
  UsersIcon,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, formatPercent, getStatusTone } from "@/lib/formatters";
import { recruitmentService } from "@/services";
import type { JobRequisition } from "@/types";

const recruitmentSteps = [
  { label: "1. Jobs", href: "/hr/recruitment/jobs", icon: BriefcaseIcon },
  { label: "2. Screening", href: "/hr/recruitment/screening", icon: FileSearchIcon },
  { label: "3. Candidates", href: "/hr/recruitment/candidates", icon: UsersIcon },
  { label: "4. Interviews", href: "/hr/recruitment/interviews", icon: CalendarIcon },
  { label: "5. Offers", href: "/hr/recruitment/offers", icon: FileCheck2Icon },
];

export function RecruitmentOverviewView() {
  useDemoRevision();
  const router = useRouter();

  const funnel = recruitmentService.getFunnelSummary();
  const jobs = recruitmentService.listJobs();

  const jobColumns: DataTableColumn<JobRequisition>[] = [
    {
      id: "title",
      header: "Requisition",
      sortValue: (row) => row.title,
      cell: (row) => (
        <div className="min-w-48">
          <div className="font-medium text-text-primary">{row.title}</div>
          <div className="text-xs text-text-secondary">
            {row.code} · {row.department} · {row.location}
          </div>
        </div>
      ),
    },
    {
      id: "headcount",
      header: "Target",
      align: "right",
      sortValue: (row) => row.headcountTarget,
      cell: (row) => <span className="hids-numeric font-medium">{row.headcountTarget}</span>,
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => <StatusIndicator label={row.status} tone={getStatusTone(row.status)} />,
    },
    {
      id: "created",
      header: "Created",
      sortValue: (row) => row.createdAt,
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">{formatDate(row.createdAt)}</span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L2 · Talent Acquisition</Badge>
            <Badge variant="outline">Deterministic Funnel Metrics</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Recruitment Overview</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Live funnel metrics and requisition progress computed directly from shared applications,
            interviews, and offers.
          </p>
        </div>

        <Link
          href="/hr/recruitment/jobs"
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
        >
          <BriefcaseIcon className="size-4" aria-hidden="true" />
          <span>Create / Manage Jobs</span>
        </Link>
      </div>

      {/* Deterministic KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Open Requisitions"
          value={funnel.totalOpenJobs}
          supportingText={`${funnel.totalOpenHeadcount} open headcount target`}
          icon={<BriefcaseIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/recruitment/jobs")}
        />
        <KpiCard
          label="Active Candidates"
          value={funnel.activeCandidates}
          supportingText={`${funnel.totalApplications} total applications`}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/recruitment/candidates")}
        />
        <KpiCard
          label="Scheduled Interviews"
          value={funnel.interviewsScheduled}
          supportingText={`Avg ${funnel.avgTimeToFillDays}d time-to-fill`}
          icon={<CalendarIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/recruitment/interviews")}
        />
        <KpiCard
          label="Offers Accepted"
          value={funnel.offersAccepted}
          supportingText={`${formatPercent(funnel.offerAcceptanceRatePct, 0)} acceptance rate`}
          trend={{ label: `${funnel.offersPendingOrApproved} Active`, direction: "up" }}
          icon={<CheckCircle2Icon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/recruitment/offers")}
        />
      </div>

      {/* Funnel Chart + Workflow Steps */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartFrame
            title="Recruitment Pipeline Funnel"
            description="Deterministic stage progression across active non-withdrawn applications."
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={funnel.stages} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="stage"
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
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
                  name="Applications"
                  fill="var(--chart-1)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>6-Page Recruitment Flow</CardTitle>
            <CardDescription>Navigate directly across L2 stages.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {recruitmentSteps.map((step) => {
              const Icon = step.icon;
              return (
                <Link
                  key={step.href}
                  href={step.href}
                  className="flex items-center justify-between rounded-md border border-border bg-surface-muted px-3.5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-primary/40 hover:bg-primary-light/40 hover:text-primary"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    <span>{step.label}</span>
                  </span>
                  <ArrowRightIcon className="size-3.5 text-text-muted" aria-hidden="true" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Requisitions Table */}
      <DataTable
        columns={jobColumns}
        data={jobs}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Filter requisitions..."
        searchFilter={(row, q) =>
          row.title.toLowerCase().includes(q) ||
          row.department.toLowerCase().includes(q) ||
          row.code.toLowerCase().includes(q)
        }
      />
    </div>
  );
}

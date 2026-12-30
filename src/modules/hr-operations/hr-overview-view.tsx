"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircle2Icon,
  CheckSquareIcon,
  SparklesIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import { useWorkspaceShell } from "@/components/layout/workspace-layout";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatDate, getStatusTone } from "@/lib/formatters";
import { analyticsService, operationsService, recruitmentService, taskService } from "@/services";

export function HrOverviewView() {
  useDemoRevision();
  const router = useRouter();
  const { openAssistant } = useWorkspaceShell();

  const overview = analyticsService.getExecutiveOverview();
  const funnel = recruitmentService.getFunnelSummary();
  const opsSummary = operationsService.getOperationsSummary();
  const pendingTasks = taskService.listTasks({ status: "Pending" });
  const onboardingRecords = operationsService.listOnboardingRecords().slice(0, 3);

  const handleQuickApprove = (taskId: string) => {
    const res = taskService.reviewTask({
      taskId,
      status: "Completed",
      note: "Approved from HR Overview quick queue (demo).",
    });
    if (res.ok) {
      toast.success("Task completed", { description: res.message });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">HR Workspace</Badge>
            <Badge variant="outline">Shared Mock Repository</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">HR Workspace Overview</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Deterministic operational snapshot across workforce, talent acquisition, onboarding, and
            pending approvals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="ai" onClick={openAssistant}>
            <SparklesIcon aria-hidden="true" />
            <span>Ask HR Assistant</span>
          </Button>
          <Link
            href="/hr/recruitment/jobs"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <BriefcaseIcon className="size-4" aria-hidden="true" />
            <span>Manage Jobs</span>
          </Link>
        </div>
      </div>

      {/* Deterministic KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Workforce"
          value={formatCount(overview.totalHeadcount)}
          supportingText={`${overview.activeHeadcount} active · ${overview.onboardingCount} onboarding`}
          trend={{ label: "7 Depts", direction: "neutral" }}
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/employees")}
        />
        <KpiCard
          label="Open Requisitions"
          value={funnel.totalOpenJobs}
          supportingText={`${funnel.totalOpenHeadcount} target hires · ${funnel.activeCandidates} active candidates`}
          trend={{ label: `${funnel.offersAccepted} Accepted`, direction: "up" }}
          icon={<BriefcaseIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/recruitment")}
        />
        <KpiCard
          label="Pending HR Tasks"
          value={pendingTasks.length}
          supportingText={`${opsSummary.pendingLeaveApprovals} leave / service reviews`}
          trend={{
            label: pendingTasks.length > 0 ? "Needs Action" : "Clear",
            direction: pendingTasks.length > 0 ? "neutral" : "up",
          }}
          icon={<CheckSquareIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/tasks")}
        />
        <KpiCard
          label="Active Onboarding"
          value={opsSummary.onboardingActive}
          supportingText={`${opsSummary.demoOfferHandoffs} from accepted offers`}
          trend={{ label: "L3 Ops", direction: "up" }}
          icon={<UserPlusIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/hr/operations")}
        />
      </div>

      {/* Funnel Snapshot + Pending Queue */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle>Recruitment Funnel (Type A)</CardTitle>
              <CardDescription>Computed deterministically from live applications.</CardDescription>
            </div>
            <Link
              href="/hr/recruitment"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Details</span>
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {funnel.stages.map((stage) => {
              const maxCount = Math.max(1, funnel.stages[0]?.count ?? 1);
              const widthPct = Math.max(8, Math.round((stage.count / maxCount) * 100));
              return (
                <div key={stage.stage} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-text-primary">{stage.stage}</span>
                    <span className="hids-numeric text-text-secondary">
                      {stage.count} ({stage.conversionFromPrevPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle>Pending Tasks &amp; Approvals</CardTitle>
              <CardDescription>
                Aggregated from Employee Leave, HR Services, and Offer Handoffs.
              </CardDescription>
            </div>
            <Link
              href="/hr/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Task Center</span>
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {pendingTasks.length === 0 ? (
              <div className="rounded-md border border-border bg-surface-muted p-4 text-center text-xs text-text-secondary">
                All pending HR tasks have been reviewed in this demo session.
              </div>
            ) : (
              pendingTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-border bg-surface-muted p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-medium text-text-primary">
                        {task.title}
                      </span>
                      <StatusIndicator label={task.priority} tone={getStatusTone(task.status)} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-text-secondary">
                      {task.sourceModule} · Due {formatDate(task.dueDate)}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickApprove(task.id)}
                  >
                    <CheckCircle2Icon className="size-3.5 text-success" aria-hidden="true" />
                    <span>Complete</span>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Onboarding Handoffs */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2">
          <div>
            <CardTitle>Recent Onboarding &amp; Handoffs</CardTitle>
            <CardDescription>
              Accepted offers in Recruitment automatically queue Day-1 onboarding records here.
            </CardDescription>
          </div>
          <Link
            href="/hr/operations"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <span>Open HR Operations</span>
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {onboardingRecords.map((record) => (
            <div
              key={record.id}
              className="flex flex-col justify-between gap-2 rounded-md border border-border bg-surface-muted p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-text-primary">
                    {record.employeeName}
                  </div>
                  <div className="text-xs text-text-secondary">
                    {record.roleTitle} · {record.department}
                  </div>
                </div>
                <StatusIndicator label={record.status} tone={getStatusTone(record.status)} />
              </div>
              <div className="flex items-center justify-between text-xs text-text-secondary">
                <span>Start {formatDate(record.startDate)}</span>
                <span className="hids-numeric">
                  Checklist {record.checklistCompleted}/{record.checklistTotal}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

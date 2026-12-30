"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarClockIcon,
  ClipboardCheckIcon,
  SparklesIcon,
  UserMinusIcon,
  UserPlusIcon,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService, operationsService } from "@/services";

export function HrOperationsView() {
  useDemoRevision();
  const [activeTab, setActiveTab] = React.useState("onboarding");

  const summary = operationsService.getOperationsSummary();
  const onboardingRecords = operationsService.listOnboardingRecords();
  const offboardingRecords = operationsService.listOffboardingRecords();
  const leaveRequests = employeeService.listLeaveRequests();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L3 · HR Workflow Automation</Badge>
            <Badge variant="outline">Offer Handoffs &amp; Lifecycle</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">HR Operations</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Track Day-1 onboarding records (including accepted-offer handoffs), offboarding
            checklists, leave workflows, and payroll cycle previews.
          </p>
        </div>

        <Link
          href="/hr/tasks"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
        >
          <span>Open Task Center</span>
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Onboarding"
          value={summary.onboardingActive}
          supportingText="Pre-boarding & Day 1 checklists"
          icon={<UserPlusIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Offer Handoffs"
          value={summary.demoOfferHandoffs}
          supportingText="Auto-created from accepted offers"
          trend={{ label: "L2 → L3 Sync", direction: "up" }}
          icon={<SparklesIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Active Offboarding"
          value={summary.offboardingActive}
          supportingText="Exit checklists in progress"
          icon={<UserMinusIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Pending Leave Approvals"
          value={summary.pendingLeaveApprovals}
          supportingText="Synced with Employee Portal"
          icon={<CalendarClockIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="onboarding">Onboarding ({onboardingRecords.length})</TabsTrigger>
          <TabsTrigger value="offboarding">Offboarding ({offboardingRecords.length})</TabsTrigger>
          <TabsTrigger value="leave">Leave Workflows ({leaveRequests.length})</TabsTrigger>
          <TabsTrigger value="payroll">Payroll Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="onboarding" className="mt-4 grid gap-4 md:grid-cols-2">
          {onboardingRecords.map((record) => (
            <Card key={record.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusIndicator label={record.status} tone={getStatusTone(record.status)} />
                    {record.isDemoHandoff && (
                      <Badge variant="ai">Offer Handoff ({record.sourceOfferId})</Badge>
                    )}
                  </div>
                  <span className="font-mono text-xs text-text-muted">{record.id}</span>
                </div>
                <CardTitle className="mt-1">{record.employeeName}</CardTitle>
                <CardDescription>
                  {record.roleTitle} · {record.department}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs text-text-secondary">
                <div className="flex justify-between">
                  <span>Proposed Start Date</span>
                  <span className="hids-numeric font-medium text-text-primary">
                    {formatDate(record.startDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Assigned Buddy</span>
                  <span className="font-medium text-text-primary">{record.buddyName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Checklist Progress</span>
                  <span className="hids-numeric font-medium text-text-primary">
                    {record.checklistCompleted} / {record.checklistTotal} steps
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="offboarding" className="mt-4 grid gap-4 md:grid-cols-2">
          {offboardingRecords.map((record) => (
            <Card key={record.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <StatusIndicator label={record.status} tone={getStatusTone(record.status)} />
                  <span className="font-mono text-xs text-text-muted">{record.id}</span>
                </div>
                <CardTitle className="mt-1">{record.employeeName}</CardTitle>
                <CardDescription>{record.department} Department</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs text-text-secondary">
                <div className="flex justify-between">
                  <span>Last Working Day</span>
                  <span className="hids-numeric font-medium text-text-primary">
                    {formatDate(record.lastWorkingDay)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Exit Checklist</span>
                  <span className="hids-numeric font-medium text-text-primary">
                    {record.checklistCompleted} / {record.checklistTotal} completed
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="leave" className="mt-4 flex flex-col gap-3">
          {leaveRequests.map((req) => (
            <Card key={req.id} size="sm">
              <CardContent className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-text-primary">
                      {req.employeeName} — {req.leaveType} Leave ({req.days}d)
                    </span>
                    <StatusIndicator label={req.status} tone={getStatusTone(req.status)} />
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {formatDate(req.startDate)} to {formatDate(req.endDate)} · {req.reason}
                  </p>
                </div>
                <Link
                  href="/hr/tasks"
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-border-strong bg-surface px-3 text-xs font-medium text-text-primary hover:bg-surface-muted"
                >
                  <span>Review in Task Center</span>
                </Link>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="payroll" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ClipboardCheckIcon className="size-4 text-primary" aria-hidden="true" />
                  <CardTitle>Monthly Payroll Cycle Readiness (Demo Preview)</CardTitle>
                </div>
                <Badge variant="neutral">Simulated · No Live Payroll</Badge>
              </div>
              <CardDescription>
                Synthetic pre-cutoff checklist preview; no real bank or tax filings are triggered.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-md border border-border bg-surface-muted p-3.5">
                <div className="font-semibold text-text-primary">1. Leave Cutoff Sync</div>
                <p className="mt-1 text-text-secondary">
                  {summary.pendingLeaveApprovals} pending leave request(s) awaiting HR review.
                </p>
              </div>
              <div className="rounded-md border border-border bg-surface-muted p-3.5">
                <div className="font-semibold text-text-primary">2. New Hire Roster</div>
                <p className="mt-1 text-text-secondary">
                  {summary.onboardingActive} active onboarding record(s) staged for payroll setup.
                </p>
              </div>
              <div className="rounded-md border border-border bg-surface-muted p-3.5">
                <div className="font-semibold text-text-primary">3. Variance Audit</div>
                <p className="mt-1 text-text-secondary">
                  Demo-only check complete. Real payroll integration deferred to production phase.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

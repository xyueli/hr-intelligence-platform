"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  GraduationCapIcon,
  HeadphonesIcon,
  InboxIcon,
  SparklesIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { useWorkspaceShell } from "@/components/layout/workspace-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCurrencyUsd, formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService, knowledgeService } from "@/services";

export function EmployeeHomeView() {
  useDemoRevision();
  const router = useRouter();
  const { openAssistant } = useWorkspaceShell();

  const employee = employeeService.getCurrentEmployee();
  const balance = employeeService.getLeaveBalance(employee.id);
  const requests = employeeService.listUnifiedRequests(employee.id);
  const openRequests = requests.filter(
    (req) => req.status === "Pending" || req.status === "In Review"
  );
  const courses = employeeService.listCourses();
  const activeCourses = courses.filter((c) => c.enrollmentStatus === "In Progress");
  const completedCourses = courses.filter((c) => c.enrollmentStatus === "Completed");
  const latestPayslip = employeeService.listPayslips(employee.id)[0];
  const visiblePolicies = knowledgeService.listDocuments({ role: "employee" });

  const shortcuts = [
    {
      title: "Apply for Leave",
      description: `${balance.annualRemaining} annual & ${balance.sickRemaining} sick days available`,
      href: "/employee/leave",
      icon: CalendarIcon,
    },
    {
      title: "Payroll & Benefits",
      description: latestPayslip
        ? `Latest demo net pay (${latestPayslip.periodLabel})`
        : "Synthetic payslips & plans",
      href: "/employee/payroll",
      icon: WalletIcon,
    },
    {
      title: "Request HR Service",
      description: "Verification letters, contract copies, and workplace support",
      href: "/employee/services",
      icon: HeadphonesIcon,
    },
    {
      title: "My Profile",
      description: `${employee.location} · Update demo phone & skills`,
      href: "/employee/profile",
      icon: UserIcon,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Employee Portal</Badge>
            <Badge variant="outline">
              {employee.employeeCode} · {employee.department}
            </Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Welcome back, {employee.fullName}</h1>
          <p className="mt-1 hids-body text-text-secondary">
            {employee.roleTitle} · Manager: {employee.managerName ?? "Executive Office"}. Track
            balances, requests, and company policies in one workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="ai" onClick={openAssistant}>
            <SparklesIcon aria-hidden="true" />
            <span>Ask Employee Assistant</span>
          </Button>
          <Link
            href="/employee/leave"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <CalendarIcon className="size-4" aria-hidden="true" />
            <span>Request Leave</span>
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Annual Leave Remaining"
          value={`${balance.annualRemaining} days`}
          supportingText={`${balance.annualUsed} of ${balance.annualTotal} used · ${balance.sickRemaining} sick left`}
          trend={{ label: `${balance.year} Balance`, direction: "neutral" }}
          icon={<CalendarIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/employee/leave")}
        />
        <KpiCard
          label="Tracked Requests"
          value={requests.length}
          supportingText={`${openRequests.length} awaiting HR review · Synced with Task Center`}
          trend={{
            label: openRequests.length > 0 ? `${openRequests.length} Active` : "All Resolved",
            direction: openRequests.length > 0 ? "neutral" : "up",
          }}
          icon={<InboxIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/employee/requests")}
        />
        <KpiCard
          label="Latest Payslip (Demo)"
          value={latestPayslip ? formatCurrencyUsd(latestPayslip.netPayUsd) : "—"}
          supportingText={
            latestPayslip
              ? `Period ${latestPayslip.periodLabel} · Synthetic demo statement`
              : "No statements"
          }
          trend={{ label: "Demo Only", direction: "neutral" }}
          icon={<WalletIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/employee/payroll")}
        />
        <KpiCard
          label="Learning Progress"
          value={`${completedCourses.length}/${courses.length}`}
          supportingText={`${activeCourses.length} in progress · ${employee.skills.length} profile skills`}
          trend={{ label: "L4 Growth", direction: "up" }}
          icon={<GraduationCapIcon className="size-4" aria-hidden="true" />}
          onClick={() => router.push("/employee/learning")}
        />
      </div>

      {/* Quick Shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle>Self-Service Shortcuts</CardTitle>
          <CardDescription>
            Each workflow lives in its dedicated workspace page with single-owner navigation.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            return (
              <Link
                key={shortcut.href}
                href={shortcut.href}
                className="group flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary/40 hover:bg-surface-muted"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-md bg-primary-light text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <ArrowRightIcon
                    className="size-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <div className="text-sm font-semibold text-text-primary">{shortcut.title}</div>
                  <p className="mt-1 hids-caption text-text-secondary">{shortcut.description}</p>
                </div>
              </Link>
            );
          })}
        </CardContent>
      </Card>

      {/* Request Status Preview + Employee Policies */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle>Recent Request Status</CardTitle>
              <CardDescription>
                Live preview of your latest requests; view full history and notes in My Requests.
              </CardDescription>
            </div>
            <Link
              href="/employee/requests"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>My Requests</span>
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {requests.length === 0 ? (
              <EmptyState
                title="No submitted requests"
                description="Use Leave & Attendance or HR Services to create your first tracked request."
              />
            ) : (
              requests.slice(0, 3).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-surface-muted/50 p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-text-primary">{req.title}</span>
                      <Badge variant="neutral">{req.categoryLabel}</Badge>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-text-secondary">
                      {req.id} · Submitted {formatDate(req.submittedAt)}
                      {req.linkedTaskId ? ` · HR Ref ${req.linkedTaskId}` : ""}
                    </div>
                  </div>
                  <StatusIndicator label={req.status} tone={getStatusTone(req.status)} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle>Company Knowledge Highlights</CardTitle>
              <CardDescription>Employee-visible handbooks and policy guides.</CardDescription>
            </div>
            <Link
              href="/employee/knowledge"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Browse All</span>
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {visiblePolicies.slice(0, 4).map((doc) => (
              <Link
                key={doc.id}
                href="/employee/knowledge"
                className="flex items-start gap-2.5 rounded-lg border border-border p-3 transition-colors hover:bg-surface-muted"
              >
                <BookOpenIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-text-primary">{doc.title}</div>
                  <div className="mt-0.5 text-xs text-text-secondary">
                    {doc.category} · {doc.version}
                  </div>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

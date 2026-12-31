"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarCheck2Icon,
  CalendarPlusIcon,
  CheckCircle2Icon,
  ClockIcon,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import type { LeaveRequest, LeaveType } from "@/types";

interface AttendanceLogEntry {
  id: string;
  date: string;
  workMode: "On-site" | "Remote";
  checkIn: string;
  checkOut: string;
  hoursWorked: string;
  status: "On Time" | "Flexible" | "Needs Correction";
}

const SYNTHETIC_ATTENDANCE_LOGS: AttendanceLogEntry[] = [
  {
    id: "ATT-206",
    date: "2026-12-22",
    workMode: "On-site",
    checkIn: "09:12",
    checkOut: "18:04",
    hoursWorked: "8.2h",
    status: "On Time",
  },
  {
    id: "ATT-205",
    date: "2026-12-21",
    workMode: "Remote",
    checkIn: "09:05",
    checkOut: "17:48",
    hoursWorked: "8.0h",
    status: "On Time",
  },
  {
    id: "ATT-204",
    date: "2026-12-18",
    workMode: "Remote",
    checkIn: "09:42",
    checkOut: "18:15",
    hoursWorked: "7.8h",
    status: "Flexible",
  },
  {
    id: "ATT-203",
    date: "2026-12-17",
    workMode: "On-site",
    checkIn: "09:08",
    checkOut: "—",
    hoursWorked: "Incomplete",
    status: "Needs Correction",
  },
  {
    id: "ATT-202",
    date: "2026-12-16",
    workMode: "On-site",
    checkIn: "09:01",
    checkOut: "17:55",
    hoursWorked: "8.1h",
    status: "On Time",
  },
];

function computeInclusiveDays(start: string, end: string): number {
  if (!start || !end) return 1;
  const startDate = new Date(`${start}T00:00:00`);
  const endDate = new Date(`${end}T00:00:00`);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return 1;
  const diff = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 0;
}

export function LeaveAttendanceView() {
  useDemoRevision();
  const employee = employeeService.getCurrentEmployee();
  const balance = employeeService.getLeaveBalance(employee.id);
  const leaveRequests = employeeService.listLeaveRequests(employee.id);

  const [leaveType, setLeaveType] = React.useState<LeaveType>("Annual");
  const [startDate, setStartDate] = React.useState("2027-02-10");
  const [endDate, setEndDate] = React.useState("2027-02-12");
  const [days, setDays] = React.useState("3");
  const [reason, setReason] = React.useState("");
  const [formError, setFormError] = React.useState("");
  const [lastCreatedId, setLastCreatedId] = React.useState<string | null>(null);

  const [correctionOpen, setCorrectionOpen] = React.useState(false);
  const [correctionDate, setCorrectionDate] = React.useState("2026-12-17");
  const [correctionNote, setCorrectionNote] = React.useState(
    "Badge reader missed evening tap-out at 18:05 local time."
  );
  const [correctionError, setCorrectionError] = React.useState("");

  const handleDateChange = (nextStart: string, nextEnd: string) => {
    setStartDate(nextStart);
    setEndDate(nextEnd);
    const computed = computeInclusiveDays(nextStart, nextEnd);
    if (computed > 0) {
      setDays(String(computed));
    }
  };

  const getAvailableDaysForType = (type: LeaveType): number | null => {
    if (type === "Annual") return balance.annualRemaining;
    if (type === "Sick") return balance.sickRemaining;
    if (type === "Personal") return balance.personalRemaining;
    return null;
  };

  const handleSubmitLeave = (event: React.FormEvent) => {
    event.preventDefault();
    const numericDays = Number(days);

    if (!startDate || !endDate) {
      setFormError("Start and end dates are required.");
      return;
    }
    if (endDate < startDate) {
      setFormError("End date cannot be earlier than start date.");
      return;
    }
    if (!Number.isFinite(numericDays) || numericDays <= 0) {
      setFormError("Day count must be a positive number.");
      return;
    }
    const available = getAvailableDaysForType(leaveType);
    if (available !== null && numericDays > available) {
      setFormError(
        `Requested ${numericDays} day(s) exceeds your remaining ${leaveType} leave balance (${available} days).`
      );
      return;
    }
    if (!reason.trim()) {
      setFormError("Please enter a brief reason or handover note.");
      return;
    }

    const res = employeeService.submitLeaveRequest({
      employeeId: employee.id,
      leaveType,
      startDate,
      endDate,
      days: numericDays,
      reason: reason.trim(),
    });

    if (!res.ok || !res.data) {
      setFormError(res.error ?? "Unable to submit leave request.");
      return;
    }

    setFormError("");
    setReason("");
    setLastCreatedId(res.data.id);
    toast.success("Leave request submitted", {
      description: `${res.data.id} synced to My Requests and HR Task Center (${res.data.linkedTaskId}).`,
    });
  };

  const handleCorrectionSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!correctionDate || !correctionNote.trim()) {
      setCorrectionError("Date and correction explanation are required.");
      return;
    }

    const res = employeeService.submitHrServiceRequest({
      employeeId: employee.id,
      category: "General Enquiry",
      subject: `Attendance Correction (${correctionDate})`,
      details: correctionNote.trim(),
    });

    if (res.ok && res.data) {
      setCorrectionError("");
      setCorrectionOpen(false);
      toast.success("Attendance correction submitted", {
        description: `Ticket ${res.data.id} routed to My Requests and HR Task Center.`,
      });
    } else {
      setCorrectionError(res.error ?? "Unable to submit correction.");
    }
  };

  const leaveColumns: DataTableColumn<LeaveRequest>[] = [
    {
      id: "id",
      header: "Request",
      sortValue: (row) => row.id,
      cell: (row) => (
        <div>
          <div className="font-medium text-text-primary">{row.id}</div>
          <div className="text-xs text-text-secondary">{row.leaveType} Leave</div>
        </div>
      ),
    },
    {
      id: "dates",
      header: "Dates & Days",
      sortValue: (row) => row.startDate,
      cell: (row) => (
        <div>
          <div className="text-text-primary">
            {formatDate(row.startDate)} → {formatDate(row.endDate)}
          </div>
          <div className="text-xs text-text-secondary">
            {row.days} {row.days === 1 ? "day" : "days"} · Submitted {formatDate(row.submittedAt)}
          </div>
        </div>
      ),
    },
    {
      id: "reason",
      header: "Reason & HR Note",
      cell: (row) => (
        <div className="max-w-xs">
          <div className="text-text-primary">{row.reason}</div>
          {row.reviewerNote && (
            <div className="mt-0.5 text-xs text-text-secondary">HR: {row.reviewerNote}</div>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => <StatusIndicator label={row.status} tone={getStatusTone(row.status)} />,
    },
  ];

  const attendanceColumns: DataTableColumn<AttendanceLogEntry>[] = [
    {
      id: "date",
      header: "Date",
      sortValue: (row) => row.date,
      cell: (row) => <span className="font-medium text-text-primary">{formatDate(row.date)}</span>,
    },
    {
      id: "mode",
      header: "Work Mode",
      cell: (row) => <Badge variant="neutral">{row.workMode}</Badge>,
    },
    {
      id: "clock",
      header: "Check-in / Check-out",
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">
          {row.checkIn} — {row.checkOut}
        </span>
      ),
    },
    {
      id: "hours",
      header: "Hours",
      cell: (row) => <span className="hids-numeric text-text-primary">{row.hoursWorked}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <StatusIndicator
          label={row.status}
          tone={
            row.status === "Needs Correction"
              ? "warning"
              : row.status === "Flexible"
                ? "info"
                : "success"
          }
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L3 · Leave & Attendance</Badge>
            <Badge variant="outline">Synced with HR Task Center</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Leave & Attendance</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Check synthetic leave balances, submit new leave applications, and inspect recent
            attendance logs.
          </p>
        </div>

        <Link
          href="/employee/requests"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
        >
          <span>View in My Requests</span>
          <ArrowRightIcon className="size-4 text-primary" aria-hidden="true" />
        </Link>
      </div>

      {/* Deterministic Balance KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Annual Leave Remaining"
          value={`${balance.annualRemaining} days`}
          supportingText={`${balance.annualUsed} used of ${balance.annualTotal} total (${balance.year})`}
          icon={<CalendarCheck2Icon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Sick Leave Remaining"
          value={`${balance.sickRemaining} days`}
          supportingText={`${balance.sickUsed} used of ${balance.sickTotal} total`}
          icon={<ClockIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Personal Leave Remaining"
          value={`${balance.personalRemaining} days`}
          supportingText={`${balance.personalUsed} used of ${balance.personalTotal} total`}
          icon={<CalendarPlusIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      {/* Application Form + History */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Apply for Leave</CardTitle>
            <CardDescription>
              Submitting creates a tracked record in My Requests and routes an approval task to HR
              Task Center.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitLeave} className="flex flex-col gap-4" noValidate>
              <FormField id="leave-type" label="Leave Type" required>
                <Select value={leaveType} onValueChange={(v) => setLeaveType(v as LeaveType)}>
                  <SelectTrigger id="leave-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Annual">
                      Annual ({balance.annualRemaining} days left)
                    </SelectItem>
                    <SelectItem value="Sick">Sick ({balance.sickRemaining} days left)</SelectItem>
                    <SelectItem value="Personal">
                      Personal ({balance.personalRemaining} days left)
                    </SelectItem>
                    <SelectItem value="Parental">Parental (Policy Review)</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField id="leave-start" label="Start Date" required>
                  <Input
                    id="leave-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => handleDateChange(e.target.value, endDate)}
                  />
                </FormField>
                <FormField id="leave-end" label="End Date" required>
                  <Input
                    id="leave-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => handleDateChange(startDate, e.target.value)}
                  />
                </FormField>
              </div>

              <FormField
                id="leave-days"
                label="Working Days"
                required
                hint="Auto-calculated from date range; adjust for weekends or half-day equivalents."
              >
                <Input
                  id="leave-days"
                  type="number"
                  min={1}
                  max={30}
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </FormField>

              <FormField id="leave-reason" label="Reason & Handover Note" required>
                <Textarea
                  id="leave-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Family trip — design handoff covered by Elena."
                  aria-invalid={Boolean(formError) || undefined}
                />
              </FormField>

              {formError && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {formError}
                </p>
              )}

              {lastCreatedId && (
                <div className="flex items-start gap-2 rounded-md border border-success/30 bg-success-surface p-3 text-xs text-text-primary">
                  <CheckCircle2Icon
                    className="mt-0.5 size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-semibold">Submitted {lastCreatedId}</div>
                    <p className="mt-0.5 text-text-secondary">
                      Visible in{" "}
                      <Link
                        href="/employee/requests"
                        className="font-medium text-primary underline"
                      >
                        My Requests
                      </Link>{" "}
                      and HR Task Center for approval.
                    </p>
                  </div>
                </div>
              )}

              <Button type="submit">
                <CalendarPlusIcon aria-hidden="true" />
                <span>Submit Leave Request</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <Tabs defaultValue="history">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TabsList>
                <TabsTrigger value="history">Leave History ({leaveRequests.length})</TabsTrigger>
                <TabsTrigger value="attendance">
                  Attendance Logs ({SYNTHETIC_ATTENDANCE_LOGS.length})
                </TabsTrigger>
              </TabsList>

              <Dialog open={correctionOpen} onOpenChange={setCorrectionOpen}>
                <DialogTrigger render={<Button type="button" size="sm" variant="outline" />}>
                  <ClockIcon aria-hidden="true" />
                  <span>Request Attendance Correction</span>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Request Attendance Correction</DialogTitle>
                    <DialogDescription>
                      Creates a trackable attendance correction ticket in My Requests & HR Task
                      Center.
                    </DialogDescription>
                  </DialogHeader>
                  <form
                    onSubmit={handleCorrectionSubmit}
                    className="flex flex-col gap-4"
                    noValidate
                  >
                    <FormField id="corr-date" label="Attendance Date" required>
                      <Input
                        id="corr-date"
                        type="date"
                        value={correctionDate}
                        onChange={(e) => setCorrectionDate(e.target.value)}
                      />
                    </FormField>
                    <FormField id="corr-note" label="Explanation" required>
                      <Textarea
                        id="corr-note"
                        rows={3}
                        value={correctionNote}
                        onChange={(e) => setCorrectionNote(e.target.value)}
                      />
                    </FormField>
                    {correctionError && (
                      <p role="alert" className="text-xs font-medium text-danger">
                        {correctionError}
                      </p>
                    )}
                    <DialogFooter>
                      <DialogClose render={<Button type="button" variant="outline" />}>
                        Cancel
                      </DialogClose>
                      <Button type="submit">Submit Correction</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <TabsContent value="history">
              <DataTable
                columns={leaveColumns}
                data={leaveRequests}
                getRowKey={(row) => row.id}
                emptyTitle="No leave requests yet"
                emptyDescription="Submit a leave application on the left to start tracking."
              />
            </TabsContent>

            <TabsContent value="attendance">
              <DataTable
                columns={attendanceColumns}
                data={SYNTHETIC_ATTENDANCE_LOGS}
                getRowKey={(row) => row.id}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

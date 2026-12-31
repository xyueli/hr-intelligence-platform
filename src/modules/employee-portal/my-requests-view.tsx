"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarIcon, EyeIcon, HeadphonesIcon } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import type { RequestStatus, UnifiedEmployeeRequest } from "@/types";

export function MyRequestsView() {
  useDemoRevision();
  const employee = employeeService.getCurrentEmployee();
  const allRequests = employeeService.listUnifiedRequests(employee.id);

  const [statusTab, setStatusTab] = React.useState<"All" | RequestStatus>("All");
  const [kindFilter, setKindFilter] = React.useState<"all" | "leave" | "hr-service">("all");
  const [selectedRequest, setSelectedRequest] = React.useState<UnifiedEmployeeRequest | null>(null);

  const counts = {
    All: allRequests.length,
    Pending: allRequests.filter((r) => r.status === "Pending").length,
    "In Review": allRequests.filter((r) => r.status === "In Review").length,
    Approved: allRequests.filter((r) => r.status === "Approved").length,
    Rejected: allRequests.filter((r) => r.status === "Rejected").length,
  };

  const filteredRequests = allRequests.filter((req) => {
    if (statusTab !== "All" && req.status !== statusTab) return false;
    if (kindFilter !== "all" && req.kind !== kindFilter) return false;
    return true;
  });

  const columns: DataTableColumn<UnifiedEmployeeRequest>[] = [
    {
      id: "id",
      header: "Request ID",
      sortValue: (row) => row.id,
      cell: (row) => (
        <div>
          <div className="font-medium text-text-primary">{row.id}</div>
          <div className="text-xs text-text-muted">
            {row.linkedTaskId ? `Task ${row.linkedTaskId}` : "Self-service"}
          </div>
        </div>
      ),
    },
    {
      id: "title",
      header: "Request & Summary",
      sortValue: (row) => row.title,
      cell: (row) => (
        <div className="min-w-52">
          <div className="font-medium text-text-primary">{row.title}</div>
          <div className="mt-0.5 line-clamp-1 text-xs text-text-secondary">{row.summary}</div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      sortValue: (row) => row.categoryLabel,
      cell: (row) => <Badge variant="neutral">{row.categoryLabel}</Badge>,
    },
    {
      id: "submittedAt",
      header: "Submitted",
      sortValue: (row) => row.submittedAt,
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">{formatDate(row.submittedAt)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => <StatusIndicator label={row.status} tone={getStatusTone(row.status)} />,
    },
    {
      id: "inspect",
      header: "Details",
      align: "right",
      cell: (row) => (
        <Button type="button" size="xs" variant="outline" onClick={() => setSelectedRequest(row)}>
          <EyeIcon aria-hidden="true" />
          <span>View</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L1 · Request Tracking</Badge>
            <Badge variant="outline">Single Unified Destination</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">My Requests</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Track every leave application and HR service ticket in one place. Statuses sync
            immediately with HR Task Center reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/employee/leave"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
          >
            <CalendarIcon className="size-4 text-primary" aria-hidden="true" />
            <span>New Leave Request</span>
          </Link>
          <Link
            href="/employee/services"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <HeadphonesIcon className="size-4" aria-hidden="true" />
            <span>New HR Service Ticket</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs
          value={statusTab}
          onValueChange={(value) => {
            if (value) setStatusTab(value as "All" | RequestStatus);
          }}
        >
          <TabsList>
            <TabsTrigger value="All">All ({counts.All})</TabsTrigger>
            <TabsTrigger value="Pending">Pending ({counts.Pending})</TabsTrigger>
            <TabsTrigger value="In Review">In Review ({counts["In Review"]})</TabsTrigger>
            <TabsTrigger value="Approved">Approved ({counts.Approved})</TabsTrigger>
            <TabsTrigger value="Rejected">Rejected ({counts.Rejected})</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select
          value={kindFilter}
          onValueChange={(v) => setKindFilter(v as "all" | "leave" | "hr-service")}
        >
          <SelectTrigger aria-label="Filter by request source" className="w-full sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="leave">Leave & Attendance</SelectItem>
            <SelectItem value="hr-service">HR Services</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredRequests}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search by ID, title, category, or summary..."
        searchFilter={(row, q) =>
          row.id.toLowerCase().includes(q) ||
          row.title.toLowerCase().includes(q) ||
          row.summary.toLowerCase().includes(q) ||
          row.categoryLabel.toLowerCase().includes(q)
        }
        emptyTitle="No matching requests"
        emptyDescription="Submit a request from Leave & Attendance or HR Services to track it here."
      />

      {/* Detail Drawer */}
      <Drawer
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => {
          if (!open) setSelectedRequest(null);
        }}
      >
        <DrawerContent side="right">
          {selectedRequest && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{selectedRequest.id}</Badge>
                  <Badge variant="secondary">{selectedRequest.categoryLabel}</Badge>
                </div>
                <DrawerTitle>{selectedRequest.title}</DrawerTitle>
                <DrawerDescription>
                  Submitted {formatDate(selectedRequest.submittedAt)}
                  {selectedRequest.linkedTaskId
                    ? ` · Linked HR Task: ${selectedRequest.linkedTaskId}`
                    : ""}
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-border bg-surface-muted/60 p-3">
                  <span className="text-text-secondary">Current Status</span>
                  <StatusIndicator
                    label={selectedRequest.status}
                    tone={getStatusTone(selectedRequest.status)}
                  />
                </div>

                <div>
                  <div className="mb-1 text-xs font-semibold tracking-wide text-text-secondary uppercase">
                    Request Details
                  </div>
                  <p className="rounded-lg border border-border bg-surface p-3 leading-relaxed text-text-primary">
                    {selectedRequest.summary}
                  </p>
                </div>

                <div>
                  <div className="mb-1 text-xs font-semibold tracking-wide text-text-secondary uppercase">
                    HR Reviewer / Resolution Note
                  </div>
                  <p className="rounded-lg border border-border bg-surface-muted/50 p-3 leading-relaxed text-text-secondary">
                    {selectedRequest.note ??
                      "Pending review in HR Task Center. Updates made by HR will appear here immediately."}
                  </p>
                </div>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

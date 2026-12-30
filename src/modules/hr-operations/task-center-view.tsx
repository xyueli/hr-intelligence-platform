"use client";

import * as React from "react";
import { CheckCircle2Icon, XCircleIcon } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { taskService } from "@/services";
import type { TaskItem, TaskStatus } from "@/types";

export function TaskCenterView() {
  useDemoRevision();
  const [statusTab, setStatusTab] = React.useState<TaskStatus | "All">("Pending");

  const allTasks = taskService.listTasks();
  const filteredTasks = taskService.listTasks({ status: statusTab });

  const counts = {
    Pending: allTasks.filter((t) => t.status === "Pending").length,
    "In Progress": allTasks.filter((t) => t.status === "In Progress").length,
    Completed: allTasks.filter((t) => t.status === "Completed").length,
    All: allTasks.length,
  };

  const handleReview = (task: TaskItem, nextStatus: TaskStatus) => {
    const res = taskService.reviewTask({
      taskId: task.id,
      status: nextStatus,
      note: `Reviewed in HR Task Center as ${nextStatus} (demo).`,
    });
    if (res.ok) {
      toast.success(
        nextStatus === "Completed" ? "Task approved / completed" : `Task marked ${nextStatus}`,
        { description: res.message }
      );
    }
  };

  const columns: DataTableColumn<TaskItem>[] = [
    {
      id: "title",
      header: "Task & Source",
      sortValue: (row) => row.title,
      cell: (row) => (
        <div className="min-w-48">
          <div className="font-medium text-text-primary">{row.title}</div>
          <div className="mt-0.5 text-xs text-text-secondary">{row.description}</div>
        </div>
      ),
    },
    {
      id: "source",
      header: "Source Module",
      sortValue: (row) => row.sourceModule,
      cell: (row) => <Badge variant="neutral">{row.sourceModule}</Badge>,
    },
    {
      id: "dueDate",
      header: "Due Date",
      sortValue: (row) => row.dueDate,
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">{formatDate(row.dueDate)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => <StatusIndicator label={row.status} tone={getStatusTone(row.status)} />,
    },
    {
      id: "actions",
      header: "Demo Actions",
      align: "right",
      cell: (row) => {
        const isFinal = row.status === "Completed" || row.status === "Rejected";
        if (isFinal) {
          return <span className="text-xs text-text-muted">Reviewed</span>;
        }
        return (
          <div className="flex justify-end gap-1.5">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => handleReview(row, "Completed")}
            >
              <CheckCircle2Icon className="text-success" aria-hidden="true" />
              <span>Approve</span>
            </Button>
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => handleReview(row, "Rejected")}
            >
              <XCircleIcon className="text-danger" aria-hidden="true" />
              <span>Reject</span>
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Platform · Task Center</Badge>
            <Badge variant="outline">Cross-Workspace Synced</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">HR Task Center</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Review employee leave requests, HR service tickets, and onboarding handoffs. Actions
            immediately sync with Employee My Requests.
          </p>
        </div>
      </div>

      <Tabs
        value={statusTab}
        onValueChange={(value) => {
          if (value) setStatusTab(value as TaskStatus | "All");
        }}
      >
        <TabsList>
          <TabsTrigger value="Pending">Pending ({counts.Pending})</TabsTrigger>
          <TabsTrigger value="In Progress">In Progress ({counts["In Progress"]})</TabsTrigger>
          <TabsTrigger value="Completed">Completed ({counts.Completed})</TabsTrigger>
          <TabsTrigger value="All">All Tasks ({counts.All})</TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={filteredTasks}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search tasks by title or requester..."
        searchFilter={(row, q) =>
          row.title.toLowerCase().includes(q) ||
          row.description.toLowerCase().includes(q) ||
          (row.requesterName?.toLowerCase().includes(q) ?? false)
        }
        emptyTitle="No tasks in this queue"
        emptyDescription="Switch tabs or submit a leave/offer handoff to populate this view."
      />
    </div>
  );
}

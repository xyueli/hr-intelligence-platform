"use client";

import * as React from "react";
import { PlusIcon, SparklesIcon } from "lucide-react";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { toast } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { assistantService, employeeService, recruitmentService } from "@/services";
import { DEPARTMENTS, type DepartmentName, type JobRequisition, type JobStatus } from "@/types";

export function JobManagementView() {
  useDemoRevision();
  const [statusFilter, setStatusFilter] = React.useState<JobStatus | "All">("All");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [selectedJob, setSelectedJob] = React.useState<JobRequisition | null>(null);

  // Create form state
  const [title, setTitle] = React.useState("");
  const [department, setDepartment] = React.useState<DepartmentName>("Engineering");
  const [location, setLocation] = React.useState("San Francisco");
  const [employmentType, setEmploymentType] = React.useState<"Full-time" | "Contract">("Full-time");
  const [headcountTarget, setHeadcountTarget] = React.useState("1");
  const [jobStatus, setJobStatus] = React.useState<JobStatus>("Open");
  const [summary, setSummary] = React.useState("");
  const [requirementsText, setRequirementsText] = React.useState("");
  const [isAiDrafted, setIsAiDrafted] = React.useState(false);
  const [formError, setFormError] = React.useState("");

  const jobs = recruitmentService.listJobs({ status: statusFilter });
  const currentUser = employeeService.getCurrentEmployee();

  const handleGenerateAiDraft = () => {
    const draftTitle = title.trim() || "Senior Product Engineer";
    if (!title.trim()) setTitle(draftTitle);
    const draft = assistantService.generateJobDescriptionDraft({
      title: draftTitle,
      department,
    });
    setSummary(draft.summary);
    setRequirementsText(draft.requirements.join("\n"));
    setIsAiDrafted(true);
    toast.info("Demo AI draft generated", {
      description: "Review and edit the generated summary and requirements before saving.",
    });
  };

  const handleCreateSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedReqs = requirementsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const headcount = Number(headcountTarget);

    if (
      !title.trim() ||
      !summary.trim() ||
      parsedReqs.length === 0 ||
      !Number.isFinite(headcount) ||
      headcount < 1
    ) {
      setFormError(
        "Title, summary, at least 1 requirement, and valid headcount (>= 1) are required."
      );
      return;
    }

    const res = recruitmentService.createJob({
      title: title.trim(),
      department,
      location: location.trim() || "Remote (US)",
      employmentType,
      headcountTarget: headcount,
      hiringManagerId: currentUser.id,
      status: jobStatus,
      summary: summary.trim(),
      requirements: parsedReqs,
      isAiDrafted,
    });

    if (res.ok && res.data) {
      toast.success("Job requisition created", { description: res.message });
      setFormError("");
      setTitle("");
      setSummary("");
      setRequirementsText("");
      setIsAiDrafted(false);
      setCreateOpen(false);
    } else {
      setFormError(res.error ?? "Failed to create job.");
    }
  };

  const handleStatusChange = (job: JobRequisition, nextStatus: JobStatus) => {
    const res = recruitmentService.updateJobStatus(job.id, nextStatus);
    if (res.ok) {
      toast.success("Job status updated", { description: res.message });
      if (selectedJob?.id === job.id && res.data) {
        setSelectedJob(res.data);
      }
    }
  };

  const columns: DataTableColumn<JobRequisition>[] = [
    {
      id: "title",
      header: "Requisition",
      sortValue: (row) => row.title,
      cell: (row) => (
        <div className="min-w-52">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-text-primary">{row.title}</span>
            {row.isAiDrafted && <Badge variant="ai">AI-Assisted JD</Badge>}
          </div>
          <div className="text-xs text-text-secondary">
            {row.code} · {row.department} · {row.location}
          </div>
        </div>
      ),
    },
    {
      id: "headcount",
      header: "Openings",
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
      id: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="flex justify-end gap-1.5">
          {row.status !== "Open" && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => handleStatusChange(row, "Open")}
            >
              Publish Open
            </Button>
          )}
          {row.status === "Open" && (
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => handleStatusChange(row, "Closed")}
            >
              Close
            </Button>
          )}
          <Button type="button" size="xs" variant="outline" onClick={() => setSelectedJob(row)}>
            Details
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L2 · Job Management</Badge>
            <Badge variant="outline">Requisitions &amp; JD Editor</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Job Management</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Create requisitions, optionally generate an editable AI-assisted JD draft, and manage
            open status.
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button type="button" />}>
            <PlusIcon aria-hidden="true" />
            <span>Create Job</span>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>Create Job Requisition</DialogTitle>
                <DialogDescription>
                  Complete required fields or start from an editable demo AI draft.
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-center justify-between rounded-md border border-ai-accent/20 bg-ai-surface px-3.5 py-2.5">
                <div className="text-xs text-text-primary">
                  <span className="font-semibold">Optional AI JD Draft (Demo):</span>{" "}
                  <span className="text-text-secondary">All generated text stays editable.</span>
                </div>
                <Button type="button" size="xs" variant="ai" onClick={handleGenerateAiDraft}>
                  <SparklesIcon aria-hidden="true" />
                  <span>Generate Draft</span>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField id="job-title" label="Job Title" required>
                  <Input
                    id="job-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Senior TypeScript Engineer"
                  />
                </FormField>

                <FormField id="job-dept" label="Department" required>
                  <Select
                    value={department}
                    onValueChange={(v) => v && setDepartment(v as DepartmentName)}
                  >
                    <SelectTrigger id="job-dept">
                      <SelectValue>{department}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField id="job-location" label="Location" required>
                  <Input
                    id="job-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-2">
                  <FormField id="job-hc" label="Headcount" required>
                    <Input
                      id="job-hc"
                      type="number"
                      min={1}
                      max={20}
                      value={headcountTarget}
                      onChange={(e) => setHeadcountTarget(e.target.value)}
                    />
                  </FormField>
                  <FormField id="job-status" label="Initial Status" required>
                    <Select
                      value={jobStatus}
                      onValueChange={(v) => v && setJobStatus(v as JobStatus)}
                    >
                      <SelectTrigger id="job-status">
                        <SelectValue>{jobStatus}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="Draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>
              </div>

              <FormField id="job-emp-type" label="Employment Type">
                <Select
                  value={employmentType}
                  onValueChange={(v) => v && setEmploymentType(v as "Full-time" | "Contract")}
                >
                  <SelectTrigger id="job-emp-type">
                    <SelectValue>{employmentType}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <FormField id="job-summary" label="Role Summary" required>
                <Textarea
                  id="job-summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe the role scope and impact..."
                />
              </FormField>

              <FormField
                id="job-reqs"
                label="Requirements (one per line)"
                required
                error={formError || undefined}
              >
                <Textarea
                  id="job-reqs"
                  value={requirementsText}
                  onChange={(e) => setRequirementsText(e.target.value)}
                  placeholder="5+ years React & TypeScript&#10;Design systems experience"
                />
              </FormField>

              <DialogFooter>
                <DialogClose render={<Button type="button" variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button type="submit">Save Requisition</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        columns={columns}
        data={jobs}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search job title, code, or department..."
        searchFilter={(row, q) =>
          row.title.toLowerCase().includes(q) ||
          row.code.toLowerCase().includes(q) ||
          row.department.toLowerCase().includes(q)
        }
        toolbarExtra={
          <div className="w-36">
            <Select
              value={statusFilter}
              onValueChange={(v) => v && setStatusFilter(v as JobStatus | "All")}
            >
              <SelectTrigger size="sm" aria-label="Filter job status">
                <SelectValue>{statusFilter === "All" ? "All Statuses" : statusFilter}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Paused">Paused</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Drawer open={Boolean(selectedJob)} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DrawerContent side="right">
          {selectedJob && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusIndicator
                    label={selectedJob.status}
                    tone={getStatusTone(selectedJob.status)}
                  />
                  <Badge variant="outline">{selectedJob.code}</Badge>
                </div>
                <DrawerTitle className="mt-1">{selectedJob.title}</DrawerTitle>
                <DrawerDescription>
                  {selectedJob.department} · {selectedJob.location} · Created{" "}
                  {formatDate(selectedJob.createdAt)}
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6 text-sm">
                <div>
                  <h3 className="font-semibold text-text-primary">Role Summary</h3>
                  <p className="mt-1 text-text-secondary">{selectedJob.summary}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">Requirements</h3>
                  <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-4 text-text-secondary">
                    {selectedJob.requirements.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

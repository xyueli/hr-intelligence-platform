"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon, CalendarIcon, MessageSquarePlusIcon, PlusIcon } from "lucide-react";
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
import { employeeService, recruitmentService } from "@/services";
import type { Interview, InterviewFeedback } from "@/types";

type EnrichedInterview = Interview & { candidateName: string; jobTitle: string };

export function InterviewManagementView() {
  useDemoRevision();
  const [scheduleOpen, setScheduleOpen] = React.useState(false);
  const [feedbackInterview, setFeedbackInterview] = React.useState<EnrichedInterview | null>(null);

  const applications = recruitmentService
    .listEnrichedApplications()
    .filter((a) => a.application.stage !== "Hired" && a.application.stage !== "Withdrawn");
  const interviewers = employeeService.listEmployees().slice(0, 12);
  const interviews = recruitmentService.listInterviews();

  // Schedule form
  const [applicationId, setApplicationId] = React.useState(applications[0]?.application.id ?? "");
  const [roundTitle, setRoundTitle] = React.useState("Technical & Collaboration Panel");
  const [scheduledDate, setScheduledDate] = React.useState("2026-12-26");
  const [startTime, setStartTime] = React.useState("14:00");
  const [interviewerId, setInterviewerId] = React.useState(interviewers[0]?.id ?? "");
  const [locationOrLink, setLocationOrLink] = React.useState("Virtual Room C (Demo)");
  const [scheduleError, setScheduleError] = React.useState("");

  // Feedback form
  const [technicalScore, setTechnicalScore] = React.useState("4");
  const [collaborationScore, setCollaborationScore] = React.useState("5");
  const [recommendation, setRecommendation] =
    React.useState<InterviewFeedback["recommendation"]>("Hire");
  const [feedbackNotes, setFeedbackNotes] = React.useState("");
  const [feedbackError, setFeedbackError] = React.useState("");

  const handleSchedule = (event: React.FormEvent) => {
    event.preventDefault();
    if (!applicationId || !roundTitle.trim() || !scheduledDate || !startTime) {
      setScheduleError("Application, round title, date, and start time are required.");
      return;
    }

    const res = recruitmentService.scheduleInterview({
      applicationId,
      roundTitle: roundTitle.trim(),
      scheduledDate,
      startTime,
      durationMinutes: 60,
      interviewerIds: interviewerId ? [interviewerId] : [],
      locationOrLink: locationOrLink.trim() || "Virtual Room (Demo)",
    });

    if (!res.ok) {
      setScheduleError(res.error ?? "Failed to schedule interview.");
      return;
    }

    setScheduleError("");
    setScheduleOpen(false);
    toast.success("Demo interview scheduled", { description: res.message });
  };

  const handleFeedbackSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!feedbackInterview || !feedbackNotes.trim()) {
      setFeedbackError("Structured feedback notes are required.");
      return;
    }

    const res = recruitmentService.submitInterviewFeedback({
      interviewId: feedbackInterview.id,
      interviewerName: feedbackInterview.interviewerNames[0] ?? "Maya Lin",
      technicalScore: Number(technicalScore) || 4,
      collaborationScore: Number(collaborationScore) || 4,
      recommendation,
      notes: feedbackNotes.trim(),
    });

    if (res.ok) {
      toast.success("Interview feedback recorded");
      setFeedbackError("");
      setFeedbackNotes("");
      setFeedbackInterview(null);
    }
  };

  const selectedAppItem = applications.find((a) => a.application.id === applicationId);
  const selectedInterviewer = interviewers.find((i) => i.id === interviewerId);

  const columns: DataTableColumn<EnrichedInterview>[] = [
    {
      id: "candidate",
      header: "Candidate & Round",
      sortValue: (row) => row.candidateName,
      cell: (row) => (
        <div className="min-w-48">
          <div className="font-medium text-text-primary">{row.candidateName}</div>
          <div className="text-xs text-text-secondary">
            {row.roundTitle} · {row.jobTitle}
          </div>
        </div>
      ),
    },
    {
      id: "when",
      header: "Schedule (Demo)",
      sortValue: (row) => `${row.scheduledDate} ${row.startTime}`,
      cell: (row) => (
        <div className="text-xs">
          <div className="hids-numeric font-medium text-text-primary">
            {formatDate(row.scheduledDate)} · {row.startTime}
          </div>
          <div className="text-text-secondary">{row.locationOrLink}</div>
        </div>
      ),
    },
    {
      id: "interviewers",
      header: "Interviewers",
      cell: (row) => <span className="text-text-secondary">{row.interviewerNames.join(", ")}</span>,
    },
    {
      id: "status",
      header: "Status",
      sortValue: (row) => row.status,
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusIndicator label={row.status} tone={getStatusTone(row.status)} />
          {row.feedback && (
            <StatusIndicator
              label={row.feedback.recommendation}
              tone={getStatusTone(row.feedback.recommendation)}
            />
          )}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Feedback",
      align: "right",
      cell: (row) =>
        row.feedback ? (
          <span className="text-xs text-text-muted">Submitted</span>
        ) : (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => {
              setFeedbackInterview(row);
              setFeedbackNotes("");
              setFeedbackError("");
            }}
          >
            <MessageSquarePlusIcon aria-hidden="true" />
            <span>Add Feedback</span>
          </Button>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L2 · Interview Management</Badge>
            <Badge variant="outline">Deterministic Conflict Checks (No Live Calendar)</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Interview Management</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Schedule interviews with automatic interviewer slot conflict detection and record
            structured feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/hr/recruitment/offers"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
          >
            <span>Offer Management</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>

          <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
            <DialogTrigger render={<Button type="button" />}>
              <PlusIcon aria-hidden="true" />
              <span>Schedule Interview</span>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <form onSubmit={handleSchedule} className="flex flex-col gap-4">
                <DialogHeader>
                  <DialogTitle>Schedule Demo Interview</DialogTitle>
                  <DialogDescription>
                    Checks deterministic interviewer/time collisions without sending real calendar
                    invites.
                  </DialogDescription>
                </DialogHeader>

                <FormField id="int-app" label="Candidate Application" required>
                  <Select value={applicationId} onValueChange={(v) => v && setApplicationId(v)}>
                    <SelectTrigger id="int-app">
                      <SelectValue>
                        {selectedAppItem
                          ? `${selectedAppItem.candidate.fullName} — ${selectedAppItem.job.title}`
                          : "Select candidate"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {applications.map((item) => (
                        <SelectItem key={item.application.id} value={item.application.id}>
                          {item.candidate.fullName} — {item.job.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField id="int-round" label="Interview Round" required>
                  <Input
                    id="int-round"
                    value={roundTitle}
                    onChange={(e) => setRoundTitle(e.target.value)}
                  />
                </FormField>

                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField id="int-date" label="Date" required>
                    <Input
                      id="int-date"
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                    />
                  </FormField>
                  <FormField id="int-time" label="Start Time" required>
                    <Input
                      id="int-time"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </FormField>
                </div>

                <FormField id="int-interviewer" label="Lead Interviewer" required>
                  <Select value={interviewerId} onValueChange={(v) => v && setInterviewerId(v)}>
                    <SelectTrigger id="int-interviewer">
                      <SelectValue>
                        {selectedInterviewer
                          ? `${selectedInterviewer.fullName} (${selectedInterviewer.department})`
                          : "Select interviewer"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {interviewers.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.fullName} ({emp.department})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField
                  id="int-loc"
                  label="Meeting Room / Link (Demo)"
                  error={scheduleError || undefined}
                >
                  <Input
                    id="int-loc"
                    value={locationOrLink}
                    onChange={(e) => setLocationOrLink(e.target.value)}
                  />
                </FormField>

                <DialogFooter>
                  <DialogClose render={<Button type="button" variant="outline" />}>
                    Cancel
                  </DialogClose>
                  <Button type="submit">
                    <CalendarIcon aria-hidden="true" />
                    <span>Confirm Schedule</span>
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={interviews}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search candidate, round, or interviewer..."
        searchFilter={(row, q) =>
          row.candidateName.toLowerCase().includes(q) ||
          row.roundTitle.toLowerCase().includes(q) ||
          row.interviewerNames.join(" ").toLowerCase().includes(q)
        }
      />

      {/* Structured Feedback Dialog */}
      <Dialog
        open={Boolean(feedbackInterview)}
        onOpenChange={(open) => !open && setFeedbackInterview(null)}
      >
        <DialogContent className="sm:max-w-lg">
          {feedbackInterview && (
            <form onSubmit={handleFeedbackSubmit} className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>Submit Structured Feedback</DialogTitle>
                <DialogDescription>
                  {feedbackInterview.candidateName} · {feedbackInterview.roundTitle}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-3 sm:grid-cols-3">
                <FormField id="fb-tech" label="Technical (1–5)">
                  <Select value={technicalScore} onValueChange={(v) => v && setTechnicalScore(v)}>
                    <SelectTrigger id="fb-tech">
                      <SelectValue>{technicalScore}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {["1", "2", "3", "4", "5"].map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField id="fb-collab" label="Collaboration (1–5)">
                  <Select
                    value={collaborationScore}
                    onValueChange={(v) => v && setCollaborationScore(v)}
                  >
                    <SelectTrigger id="fb-collab">
                      <SelectValue>{collaborationScore}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {["1", "2", "3", "4", "5"].map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField id="fb-rec" label="Recommendation">
                  <Select
                    value={recommendation}
                    onValueChange={(v) =>
                      v && setRecommendation(v as InterviewFeedback["recommendation"])
                    }
                  >
                    <SelectTrigger id="fb-rec">
                      <SelectValue>{recommendation}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Strong Hire">Strong Hire</SelectItem>
                      <SelectItem value="Hire">Hire</SelectItem>
                      <SelectItem value="Mixed">Mixed</SelectItem>
                      <SelectItem value="No Hire">No Hire</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              <FormField
                id="fb-notes"
                label="Structured Evaluation Notes"
                required
                error={feedbackError || undefined}
              >
                <Textarea
                  id="fb-notes"
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  placeholder="Cite specific strengths, signal observed, and areas to probe..."
                />
              </FormField>

              <DialogFooter>
                <DialogClose render={<Button type="button" variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button type="submit">Submit Feedback</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

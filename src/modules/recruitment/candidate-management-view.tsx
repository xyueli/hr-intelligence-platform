"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { recruitmentService, type EnrichedApplication } from "@/services";
import type { ApplicationStage } from "@/types";

const STAGES: Array<ApplicationStage | "All"> = [
  "All",
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Hired",
  "Withdrawn",
];

export function CandidateManagementView() {
  useDemoRevision();
  const [stageTab, setStageTab] = React.useState<ApplicationStage | "All">("All");
  const [selectedAppId, setSelectedAppId] = React.useState<string | null>(null);
  const [nextStage, setNextStage] = React.useState<ApplicationStage>("Interview");
  const [stageNote, setStageNote] = React.useState("");

  const allApps = recruitmentService.listEnrichedApplications();
  const filteredApps = recruitmentService.listEnrichedApplications({ stage: stageTab });
  const selectedItem = selectedAppId
    ? (allApps.find((item) => item.application.id === selectedAppId) ?? null)
    : null;

  const openDrawer = (item: EnrichedApplication) => {
    setSelectedAppId(item.application.id);
    setNextStage(item.application.stage);
    setStageNote("");
  };

  const handleStageUpdate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedItem) return;
    const res = recruitmentService.updateApplicationStage(
      selectedItem.application.id,
      nextStage,
      stageNote.trim() || undefined
    );
    if (res.ok) {
      toast.success("Candidate stage updated", { description: res.message });
      setStageNote("");
    }
  };

  const columns: DataTableColumn<EnrichedApplication>[] = [
    {
      id: "candidate",
      header: "Candidate",
      sortValue: (row) => row.candidate.fullName,
      cell: (row) => (
        <div className="min-w-44">
          <div className="font-medium text-text-primary">{row.candidate.fullName}</div>
          <div className="text-xs text-text-secondary">
            {row.candidate.currentTitle} · {row.candidate.email}
          </div>
        </div>
      ),
    },
    {
      id: "job",
      header: "Requisition",
      sortValue: (row) => row.job.title,
      cell: (row) => (
        <div className="min-w-44">
          <div className="text-text-primary">{row.job.title}</div>
          <div className="text-xs text-text-secondary">{row.job.department}</div>
        </div>
      ),
    },
    {
      id: "alignment",
      header: "Evidence Match",
      cell: (row) =>
        row.matchingResult ? (
          <StatusIndicator
            label={row.matchingResult.alignmentBand}
            tone={getStatusTone(row.matchingResult.alignmentBand)}
          />
        ) : (
          <span className="text-xs text-text-muted">Not screened</span>
        ),
    },
    {
      id: "stage",
      header: "Pipeline Stage",
      sortValue: (row) => row.application.stage,
      cell: (row) => (
        <StatusIndicator
          label={row.application.stage}
          tone={getStatusTone(row.application.stage)}
        />
      ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <Button type="button" size="xs" variant="outline" onClick={() => openDrawer(row)}>
          Review
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L2 · Candidate Management</Badge>
            <Badge variant="outline">Human-Driven Stage Transitions</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Candidate Management</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Review applications, inspect resume evidence, and explicitly advance candidates across
            pipeline stages.
          </p>
        </div>

        <Link
          href="/hr/recruitment/interviews"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
        >
          <span>Interview Management</span>
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <Tabs value={stageTab} onValueChange={(v) => v && setStageTab(v as ApplicationStage | "All")}>
        <TabsList>
          {STAGES.map((stage) => {
            const count =
              stage === "All"
                ? allApps.length
                : allApps.filter((a) => a.application.stage === stage).length;
            return (
              <TabsTrigger key={stage} value={stage}>
                {stage} ({count})
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={filteredApps}
        getRowKey={(row) => row.application.id}
        searchable
        searchPlaceholder="Search candidate name, email, or job..."
        searchFilter={(row, q) =>
          row.candidate.fullName.toLowerCase().includes(q) ||
          row.candidate.email.toLowerCase().includes(q) ||
          row.job.title.toLowerCase().includes(q)
        }
        emptyTitle="No candidates in this stage"
        emptyDescription="Screen a synthetic resume or switch stage filters."
      />

      {/* Candidate Application Detail Drawer */}
      <Drawer open={Boolean(selectedItem)} onOpenChange={(open) => !open && setSelectedAppId(null)}>
        <DrawerContent side="right">
          {selectedItem && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusIndicator
                    label={selectedItem.application.stage}
                    tone={getStatusTone(selectedItem.application.stage)}
                  />
                  <Badge variant="outline">{selectedItem.candidate.source}</Badge>
                </div>
                <DrawerTitle className="mt-1">{selectedItem.candidate.fullName}</DrawerTitle>
                <DrawerDescription>
                  {selectedItem.job.title} · Applied{" "}
                  {formatDate(selectedItem.application.appliedAt)}
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6 text-xs">
                {/* Explicit HR Stage Transition Form */}
                <form
                  onSubmit={handleStageUpdate}
                  className="flex flex-col gap-3 rounded-md border border-border bg-surface-muted p-4"
                >
                  <div className="font-semibold text-text-primary">
                    Move Pipeline Stage (Human Action)
                  </div>
                  <FormField id="cand-stage" label="Target Stage">
                    <Select
                      value={nextStage}
                      onValueChange={(v) => v && setNextStage(v as ApplicationStage)}
                    >
                      <SelectTrigger id="cand-stage">
                        <SelectValue>{nextStage}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {STAGES.filter((s) => s !== "All").map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField id="cand-note" label="Review Note (Optional)">
                    <Input
                      id="cand-note"
                      value={stageNote}
                      onChange={(e) => setStageNote(e.target.value)}
                      placeholder="Add HR review note..."
                    />
                  </FormField>
                  <Button type="submit" size="sm">
                    <CheckIcon aria-hidden="true" />
                    <span>Update Stage</span>
                  </Button>
                </form>

                {/* Resume & Skills */}
                <div>
                  <div className="mb-1.5 font-semibold text-text-secondary uppercase">
                    Resume Summary
                  </div>
                  <p className="rounded-md border border-border bg-surface p-3 text-text-primary">
                    {selectedItem.resume?.rawText ?? "No resume text attached."}
                  </p>
                  {selectedItem.resume && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedItem.resume.extractedSkills.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Evidence */}
                {selectedItem.matchingResult && (
                  <div className="flex flex-col gap-2">
                    <div className="font-semibold text-text-secondary uppercase">
                      Matching Evidence ({selectedItem.matchingResult.alignmentBand})
                    </div>
                    {selectedItem.matchingResult.evidence.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-md border border-border bg-surface-muted p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-text-primary">{ev.requirement}</span>
                          <StatusIndicator label={ev.status} tone={getStatusTone(ev.status)} />
                        </div>
                        <p className="mt-1 text-text-secondary">{ev.sourceSnippet}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Notes */}
                <div className="flex flex-col gap-1.5">
                  <div className="font-semibold text-text-secondary uppercase">Notes</div>
                  {selectedItem.candidate.notes.map((note, idx) => (
                    <div
                      key={`${selectedItem.candidate.id}-n-${idx}`}
                      className="rounded-md border border-border bg-surface p-2.5 text-text-secondary"
                    >
                      {note}
                    </div>
                  ))}
                </div>
              </div>

              <DrawerFooter>
                <Link
                  href="/hr/recruitment/interviews"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-border-strong bg-surface px-3.5 text-xs font-medium text-text-primary hover:bg-surface-muted"
                >
                  Schedule Interview
                </Link>
                <Button type="button" variant="outline" onClick={() => setSelectedAppId(null)}>
                  Close
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

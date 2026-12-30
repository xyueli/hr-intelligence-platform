"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  FileCheck2Icon,
  PlusIcon,
  ShieldAlertIcon,
} from "lucide-react";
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
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { recruitmentService } from "@/services";
import type { Offer } from "@/types";

type EnrichedOffer = Offer & { candidateName: string };

export function OfferManagementView() {
  useDemoRevision();
  const [createOpen, setCreateOpen] = React.useState(false);
  const [lastHandoffId, setLastHandoffId] = React.useState<string | null>(null);

  const eligibleApps = recruitmentService
    .listEnrichedApplications()
    .filter((a) => a.application.stage !== "Hired" && a.application.stage !== "Withdrawn");
  const offers = recruitmentService.listOffers();

  const [applicationId, setApplicationId] = React.useState(eligibleApps[0]?.application.id ?? "");
  const [proposedStartDate, setProposedStartDate] = React.useState("2027-02-01");
  const [baseSalaryBandLabel, setBaseSalaryBandLabel] = React.useState(
    "$155,000 – $168,000 (Demo Band L5)"
  );
  const [signingBonusLabel, setSigningBonusLabel] = React.useState("$8,000 (Demo)");
  const [formError, setFormError] = React.useState("");

  const selectedApp = eligibleApps.find((a) => a.application.id === applicationId);

  const handleCreateOffer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!applicationId || !proposedStartDate || !baseSalaryBandLabel.trim()) {
      setFormError("Application, proposed start date, and demo compensation band are required.");
      return;
    }

    const res = recruitmentService.createOffer({
      applicationId,
      proposedStartDate,
      baseSalaryBandLabel: baseSalaryBandLabel.trim(),
      signingBonusLabel: signingBonusLabel.trim() || undefined,
    });

    if (res.ok) {
      toast.success("Simulated offer drafted", { description: res.message });
      setFormError("");
      setCreateOpen(false);
    } else {
      setFormError(res.error ?? "Unable to create offer.");
    }
  };

  const handleApprove = (offer: EnrichedOffer) => {
    const res = recruitmentService.approveOffer(offer.id);
    if (res.ok) {
      toast.success("Offer approved (Simulated)", { description: res.message });
    }
  };

  const handleAccept = (offer: EnrichedOffer) => {
    const res = recruitmentService.acceptOffer(offer.id);
    if (res.ok && res.data) {
      setLastHandoffId(res.data.onboardingRecord.id);
      toast.success("Offer accepted — Onboarding handoff created", {
        description: res.message,
      });
    }
  };

  const columns: DataTableColumn<EnrichedOffer>[] = [
    {
      id: "candidate",
      header: "Candidate & Role",
      sortValue: (row) => row.candidateName,
      cell: (row) => (
        <div className="min-w-48">
          <div className="font-medium text-text-primary">{row.candidateName}</div>
          <div className="text-xs text-text-secondary">
            {row.roleTitle} · {row.department}
          </div>
        </div>
      ),
    },
    {
      id: "comp",
      header: "Demo Band",
      cell: (row) => (
        <div className="text-xs">
          <div className="text-text-primary">{row.baseSalaryBandLabel}</div>
          {row.signingBonusLabel && (
            <div className="text-text-secondary">Signing: {row.signingBonusLabel}</div>
          )}
        </div>
      ),
    },
    {
      id: "start",
      header: "Start Date",
      sortValue: (row) => row.proposedStartDate,
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">
          {formatDate(row.proposedStartDate)}
        </span>
      ),
    },
    {
      id: "status",
      header: "Approval Status",
      sortValue: (row) => row.approvalStatus,
      cell: (row) => (
        <StatusIndicator label={row.approvalStatus} tone={getStatusTone(row.approvalStatus)} />
      ),
    },
    {
      id: "actions",
      header: "Simulated Workflow",
      align: "right",
      cell: (row) => {
        if (row.approvalStatus === "Pending Approval" || row.approvalStatus === "Draft") {
          return (
            <Button type="button" size="xs" variant="outline" onClick={() => handleApprove(row)}>
              <CheckCircle2Icon className="text-primary" aria-hidden="true" />
              <span>Approve (Simulated)</span>
            </Button>
          );
        }
        if (row.approvalStatus === "Approved") {
          return (
            <Button type="button" size="xs" onClick={() => handleAccept(row)}>
              <FileCheck2Icon aria-hidden="true" />
              <span>Mark Accepted</span>
            </Button>
          );
        }
        return (
          <Link href="/hr/operations" className="text-xs font-medium text-primary hover:underline">
            Onboarding ({row.linkedOnboardingId ?? "Synced"})
          </Link>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L2 · Offer Management</Badge>
            <Badge variant="warning">Simulated Approval · No Real Offer Sent</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Offer Management</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Prepare template offers, run simulated approvals, and hand off accepted offers directly
            to HR Operations onboarding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/hr/operations"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
          >
            <span>HR Operations</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button type="button" />}>
              <PlusIcon aria-hidden="true" />
              <span>Create Offer</span>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <form onSubmit={handleCreateOffer} className="flex flex-col gap-4">
                <DialogHeader>
                  <DialogTitle>Create Simulated Offer</DialogTitle>
                  <DialogDescription>
                    No real compensation payroll record or external candidate email is sent.
                  </DialogDescription>
                </DialogHeader>

                <FormField id="off-app" label="Candidate Application" required>
                  <Select value={applicationId} onValueChange={(v) => v && setApplicationId(v)}>
                    <SelectTrigger id="off-app">
                      <SelectValue>
                        {selectedApp
                          ? `${selectedApp.candidate.fullName} — ${selectedApp.job.title}`
                          : "Select application"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {eligibleApps.map((item) => (
                        <SelectItem key={item.application.id} value={item.application.id}>
                          {item.candidate.fullName} — {item.job.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField id="off-start" label="Proposed Start Date" required>
                  <Input
                    id="off-start"
                    type="date"
                    value={proposedStartDate}
                    onChange={(e) => setProposedStartDate(e.target.value)}
                  />
                </FormField>

                <FormField id="off-band" label="Synthetic Compensation Band" required>
                  <Input
                    id="off-band"
                    value={baseSalaryBandLabel}
                    onChange={(e) => setBaseSalaryBandLabel(e.target.value)}
                  />
                </FormField>

                <FormField
                  id="off-bonus"
                  label="Signing Bonus (Demo Optional)"
                  error={formError || undefined}
                >
                  <Input
                    id="off-bonus"
                    value={signingBonusLabel}
                    onChange={(e) => setSigningBonusLabel(e.target.value)}
                  />
                </FormField>

                <DialogFooter>
                  <DialogClose render={<Button type="button" variant="outline" />}>
                    Cancel
                  </DialogClose>
                  <Button type="submit">Create Simulated Offer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Simulated Guardrail Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-surface px-4 py-3 text-xs text-text-primary">
        <div className="flex items-center gap-2">
          <ShieldAlertIcon className="size-4 shrink-0 text-warning" aria-hidden="true" />
          <span>
            <strong>Demo Simulation Notice:</strong> Offer approvals and acceptance transitions are
            simulated locally. Accepting an offer triggers an onboarding handoff in HR Operations.
          </span>
        </div>
        {lastHandoffId && (
          <Link href="/hr/operations" className="font-semibold text-primary hover:underline">
            Inspect Handoff {lastHandoffId} in HR Operations →
          </Link>
        )}
      </div>

      <DataTable
        columns={columns}
        data={offers}
        getRowKey={(row) => row.id}
        searchable
        searchPlaceholder="Search candidate or role..."
        searchFilter={(row, q) =>
          row.candidateName.toLowerCase().includes(q) || row.roleTitle.toLowerCase().includes(q)
        }
      />
    </div>
  );
}

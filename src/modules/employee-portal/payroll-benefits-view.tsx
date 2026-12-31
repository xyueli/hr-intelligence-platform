"use client";

import * as React from "react";
import Link from "next/link";
import {
  DollarSignIcon,
  EyeIcon,
  HeartHandshakeIcon,
  InfoIcon,
  ReceiptIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { FormField } from "@/components/forms/form-field";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCurrencyUsd, formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import type { PayslipSummary } from "@/types";

export function PayrollBenefitsView() {
  useDemoRevision();
  const employee = employeeService.getCurrentEmployee();
  const payslips = employeeService.listPayslips(employee.id);
  const benefitPlans = employeeService.listBenefitPlans();
  const latestPayslip = payslips[0];
  const enrolledBenefits = benefitPlans.filter((b) => b.status === "Enrolled");
  const totalEmployerMonthlyBenefit = enrolledBenefits.reduce(
    (sum, plan) => sum + plan.monthlyEmployerContributionUsd,
    0
  );

  const [selectedPayslip, setSelectedPayslip] = React.useState<PayslipSummary | null>(null);
  const [claimTitle, setClaimTitle] = React.useState("");
  const [claimAmount, setClaimAmount] = React.useState("120");
  const [claimNote, setClaimNote] = React.useState("");
  const [claimError, setClaimError] = React.useState("");

  const handleClaimSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(claimAmount);
    if (
      !claimTitle.trim() ||
      !claimNote.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setClaimError("Claim title, positive USD amount, and receipt summary are required.");
      return;
    }
    if (numericAmount > 1200) {
      setClaimError("Demo wellness claim cannot exceed the $1,200 annual allowance.");
      return;
    }

    const res = employeeService.submitHrServiceRequest({
      employeeId: employee.id,
      category: "General Enquiry",
      subject: `[Demo Wellness Claim] ${claimTitle.trim()} ($${numericAmount})`,
      details: claimNote.trim(),
    });

    if (res.ok && res.data) {
      setClaimError("");
      setClaimTitle("");
      setClaimNote("");
      toast.success("Demo reimbursement claim submitted", {
        description: `Ticket ${res.data.id} synced to My Requests and HR Task Center.`,
      });
    } else {
      setClaimError(res.error ?? "Unable to submit claim.");
    }
  };

  const columns: DataTableColumn<PayslipSummary>[] = [
    {
      id: "period",
      header: "Pay Period",
      sortValue: (row) => row.periodLabel,
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-text-primary">{row.periodLabel}</span>
          <Badge variant="neutral">Demo Only</Badge>
        </div>
      ),
    },
    {
      id: "payDate",
      header: "Pay Date",
      sortValue: (row) => row.payDate,
      cell: (row) => <span className="text-text-secondary">{formatDate(row.payDate)}</span>,
    },
    {
      id: "gross",
      header: "Gross Pay",
      align: "right",
      sortValue: (row) => row.grossPayUsd,
      cell: (row) => (
        <span className="hids-numeric text-text-primary">{formatCurrencyUsd(row.grossPayUsd)}</span>
      ),
    },
    {
      id: "deductions",
      header: "Tax & Benefits",
      align: "right",
      cell: (row) => (
        <span className="hids-numeric text-text-secondary">
          -{formatCurrencyUsd(row.taxWithheldUsd + row.benefitsDeductionUsd)}
        </span>
      ),
    },
    {
      id: "net",
      header: "Net Pay (Synthetic)",
      align: "right",
      sortValue: (row) => row.netPayUsd,
      cell: (row) => (
        <span className="hids-numeric font-semibold text-text-primary">
          {formatCurrencyUsd(row.netPayUsd)}
        </span>
      ),
    },
    {
      id: "action",
      header: "Breakdown",
      align: "right",
      cell: (row) => (
        <Button type="button" size="xs" variant="outline" onClick={() => setSelectedPayslip(row)}>
          <EyeIcon aria-hidden="true" />
          <span>Inspect</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L3 · Payroll & Benefits</Badge>
            <Badge variant="warning">Synthetic Demo-Only Data</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Payroll & Benefits</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Review synthetic monthly payslip statements, active benefits plans, and wellness
            reimbursement previews.
          </p>
        </div>
      </div>

      {/* Explicit Demo-Only Banner */}
      <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning-surface p-4 text-sm text-text-primary">
        <InfoIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <div>
          <span className="font-semibold">Demo-Only Payroll & Compensation Notice:</span> All salary
          figures, tax withholdings, bank statements, and claims shown on this page are fabricated
          synthetic figures for interactive preview only. No live payroll or banking integration is
          connected.
        </div>
      </div>

      {/* Compensation KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Annual Base (Synthetic)"
          value={formatCurrencyUsd(employee.annualBaseSalaryUsd)}
          supportingText={`${employee.employmentType} · Level ${employee.level}`}
          trend={{ label: "Demo Only", direction: "neutral" }}
          icon={<DollarSignIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Latest Monthly Net Pay"
          value={latestPayslip ? formatCurrencyUsd(latestPayslip.netPayUsd) : "—"}
          supportingText={
            latestPayslip ? `Paid ${formatDate(latestPayslip.payDate)}` : "No payslips"
          }
          icon={<ReceiptIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Enrolled Benefit Plans"
          value={enrolledBenefits.length}
          supportingText={`${formatCurrencyUsd(totalEmployerMonthlyBenefit)}/mo employer contribution`}
          icon={<HeartHandshakeIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Wellness Stipend Cap"
          value="$1,200 / yr"
          supportingText="Includes ergonomic setup & fitness"
          icon={<ShieldCheckIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <Tabs defaultValue="payslips">
        <TabsList>
          <TabsTrigger value="payslips">Synthetic Payslips ({payslips.length})</TabsTrigger>
          <TabsTrigger value="benefits">Benefits & Insurance ({benefitPlans.length})</TabsTrigger>
          <TabsTrigger value="claims">Wellness Reimbursement Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="payslips">
          <DataTable
            columns={columns}
            data={payslips}
            getRowKey={(row) => row.id}
            emptyTitle="No synthetic payslips"
            emptyDescription="Switch roles or reset demo data to restore synthetic statements."
          />
        </TabsContent>

        <TabsContent value="benefits">
          <div className="grid gap-4 md:grid-cols-2">
            {benefitPlans.map((plan) => (
              <Card key={plan.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div>
                    <Badge variant="neutral" className="mb-1.5">
                      {plan.category}
                    </Badge>
                    <CardTitle>{plan.name}</CardTitle>
                  </div>
                  <StatusIndicator label={plan.status} tone={getStatusTone(plan.status)} />
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="text-sm text-text-secondary">{plan.coverageSummary}</p>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-text-muted">Monthly Employer Contribution (Demo)</span>
                    <span className="hids-numeric font-semibold text-text-primary">
                      {formatCurrencyUsd(plan.monthlyEmployerContributionUsd)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="claims">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Submit Demo Wellness Claim</CardTitle>
              <CardDescription>
                Submits a demo reimbursement ticket routed to{" "}
                <Link href="/employee/requests" className="font-medium text-primary underline">
                  My Requests
                </Link>{" "}
                and HR Task Center. No real payout occurs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleClaimSubmit} className="flex flex-col gap-4" noValidate>
                <div className="grid gap-3 sm:grid-cols-3">
                  <FormField
                    id="claim-title"
                    label="Expense Item"
                    required
                    className="sm:col-span-2"
                  >
                    <Input
                      id="claim-title"
                      value={claimTitle}
                      onChange={(e) => setClaimTitle(e.target.value)}
                      placeholder="e.g. Ergonomic desk chair or gym pass"
                    />
                  </FormField>
                  <FormField id="claim-amount" label="Amount (USD)" required>
                    <Input
                      id="claim-amount"
                      type="number"
                      min={1}
                      max={1200}
                      value={claimAmount}
                      onChange={(e) => setClaimAmount(e.target.value)}
                    />
                  </FormField>
                </div>
                <FormField id="claim-note" label="Receipt & Description (Demo)" required>
                  <Textarea
                    id="claim-note"
                    rows={3}
                    value={claimNote}
                    onChange={(e) => setClaimNote(e.target.value)}
                    placeholder="Briefly describe the receipt date and eligible wellness category."
                  />
                </FormField>

                {claimError && (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {claimError}
                  </p>
                )}

                <div className="flex justify-end">
                  <Button type="submit">Submit Demo Claim</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payslip Breakdown Drawer */}
      <Drawer
        open={Boolean(selectedPayslip)}
        onOpenChange={(open) => {
          if (!open) setSelectedPayslip(null);
        }}
      >
        <DrawerContent side="right">
          {selectedPayslip && (
            <>
              <DrawerHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="warning">Demo-Only Statement</Badge>
                  <Badge variant="neutral">{selectedPayslip.id}</Badge>
                </div>
                <DrawerTitle>Payslip — {selectedPayslip.periodLabel}</DrawerTitle>
                <DrawerDescription>
                  Pay Date: {formatDate(selectedPayslip.payDate)} · {employee.fullName} (
                  {employee.employeeCode})
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4 text-sm">
                <div className="rounded-lg border border-border bg-surface-muted/60 p-4">
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-text-secondary">Gross Monthly Base (Synthetic)</span>
                    <span className="hids-numeric font-medium text-text-primary">
                      {formatCurrencyUsd(selectedPayslip.grossPayUsd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-text-secondary">Estimated Tax Withholding</span>
                    <span className="hids-numeric text-danger">
                      -{formatCurrencyUsd(selectedPayslip.taxWithheldUsd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-text-secondary">Benefits & Retirement Deduction</span>
                    <span className="hids-numeric text-danger">
                      -{formatCurrencyUsd(selectedPayslip.benefitsDeductionUsd)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-border pt-3 text-base font-semibold">
                    <span className="text-text-primary">Net Pay (Demo)</span>
                    <span className="hids-numeric text-primary">
                      {formatCurrencyUsd(selectedPayslip.netPayUsd)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-text-muted">
                  Synthetic demo breakdown for illustrative display only. Direct deposit and PDF tax
                  exports are intentionally omitted in demo mode.
                </p>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

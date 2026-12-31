"use client";

import * as React from "react";
import { DownloadIcon, EyeIcon, FileTextIcon, ShieldCheckIcon } from "lucide-react";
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
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatCount, formatCurrencyUsd, formatPercent } from "@/lib/formatters";
import { analyticsService } from "@/services";

type ReportId = "workforce-pack" | "hiring-brief" | "labor-variance" | "culture-pulse";

interface ExecutiveReportSpec {
  id: ReportId;
  title: string;
  cadence: string;
  audience: string;
  summary: string;
}

const REPORT_CATALOG: ExecutiveReportSpec[] = [
  {
    id: "workforce-pack",
    title: "Board Workforce Composition Pack",
    cadence: "Quarterly · Q4 2026",
    audience: "Board & Executive Leadership",
    summary: "Departmental headcount, onboarding ratios, average tenure, and attrition rollups.",
  },
  {
    id: "hiring-brief",
    title: "Talent Acquisition Funnel Brief",
    cadence: "Monthly · Dec 2026",
    audience: "VP of People & Dept Heads",
    summary:
      "Open requisitions, stage-to-stage pipeline counts, time-to-fill, and offer acceptance.",
  },
  {
    id: "labor-variance",
    title: "Labor Budget & Variance Summary",
    cadence: "Quarterly · FY 2026",
    audience: "CFO & People Strategy",
    summary: "Department annual budgets, burdened spend projections, and variance percentages.",
  },
  {
    id: "culture-pulse",
    title: "People & Culture Retention Pulse",
    cadence: "Quarterly · Q4 2026",
    audience: "Executive Leadership",
    summary: "Engagement scores, tenure cohorts, and aggregated leave utilization counts.",
  },
];

function triggerClientDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ExecutiveReportsView() {
  useDemoRevision();
  const [previewReport, setPreviewReport] = React.useState<ExecutiveReportSpec | null>(null);

  const overview = analyticsService.getExecutiveOverview();
  const departments = analyticsService.getDepartmentWorkforce();
  const laborCosts = analyticsService.getLaborCostAggregates();
  const culture = analyticsService.getCultureAndEngagementAggregate();

  const buildReportPayload = (id: ReportId) => {
    if (id === "workforce-pack") {
      return {
        classification: "Aggregate-Only · No Individual PII",
        totalHeadcount: overview.totalHeadcount,
        activeHeadcount: overview.activeHeadcount,
        departments,
      };
    }
    if (id === "hiring-brief") {
      return {
        classification: "Aggregate-Only · No Candidate PII",
        funnel: overview.recruitmentFunnel,
      };
    }
    if (id === "labor-variance") {
      return {
        classification: "Aggregate-Only · No Individual Salaries",
        totalBudgetUsd: overview.totalAnnualLaborBudgetUsd,
        departments: laborCosts,
      };
    }
    return {
      classification: "Aggregate-Only · No Individual PII",
      avgEngagementScore: culture.avgEngagementScore,
      tenureBands: culture.tenureBands,
      approvedLeaveDays: culture.approvedLeaveDays,
    };
  };

  const handleExportJson = (report: ExecutiveReportSpec) => {
    const payload = buildReportPayload(report.id);
    triggerClientDownload(
      `${report.id}-aggregate-demo.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    toast.success("Aggregate JSON exported", {
      description: `${report.title} downloaded (sanitized demo aggregates only).`,
    });
  };

  const handleExportCsv = (report: ExecutiveReportSpec) => {
    let csv = "";
    if (report.id === "labor-variance") {
      csv = [
        "Department,Headcount,AnnualBudgetUSD,ProjectedSpendUSD,VariancePct",
        ...laborCosts.map(
          (r) =>
            `${r.department},${r.headcount},${r.annualBudgetUsd},${r.projectedAnnualSpendUsd},${r.variancePct}`
        ),
      ].join("\n");
    } else if (report.id === "hiring-brief") {
      csv = [
        "Stage,Volume,ConversionFromPrevPct",
        ...overview.recruitmentFunnel.stages.map(
          (s) => `${s.stage},${s.count},${s.conversionFromPrevPct}`
        ),
      ].join("\n");
    } else {
      csv = [
        "Department,Headcount,Active,Onboarding,AvgTenureYrs,AttritionPct,EngagementScore",
        ...departments.map(
          (d) =>
            `${d.department},${d.headcount},${d.activeCount},${d.onboardingCount},${d.avgTenureYears},${d.attritionRatePct},${d.avgEngagementScore}`
        ),
      ].join("\n");
    }

    triggerClientDownload(`${report.id}-aggregate-demo.csv`, csv, "text/csv;charset=utf-8");
    toast.success("Aggregate CSV exported", {
      description: `${report.title} exported with zero PII fields.`,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L5 · Executive Reports</Badge>
            <Badge variant="outline">Sanitized Aggregate Exports Only</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Executive Reports</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Preview and export department-level executive briefs generated directly from shared
            synthetic aggregates.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-3 py-1.5 text-xs text-text-secondary">
          <ShieldCheckIcon className="size-3.5 text-primary" aria-hidden="true" />
          <span>Individual PII, payslips, and resumes are excluded from all exports</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {REPORT_CATALOG.map((report) => (
          <Card key={report.id}>
            <CardHeader>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <Badge variant="neutral">{report.cadence}</Badge>
                <Badge variant="outline">{report.audience}</Badge>
              </div>
              <CardTitle className="flex items-center gap-2">
                <FileTextIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{report.title}</span>
              </CardTitle>
              <CardDescription>{report.summary}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPreviewReport(report)}
              >
                <EyeIcon aria-hidden="true" />
                <span>Preview Report</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => handleExportCsv(report)}
              >
                <DownloadIcon aria-hidden="true" />
                <span>Export CSV</span>
              </Button>
              <Button type="button" size="sm" onClick={() => handleExportJson(report)}>
                <DownloadIcon aria-hidden="true" />
                <span>Export JSON</span>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Report Preview Drawer */}
      <Drawer
        open={Boolean(previewReport)}
        onOpenChange={(open) => {
          if (!open) setPreviewReport(null);
        }}
      >
        <DrawerContent side="right">
          {previewReport && (
            <>
              <DrawerHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">Aggregate Preview</Badge>
                  <Badge variant="neutral">{previewReport.cadence}</Badge>
                </div>
                <DrawerTitle>{previewReport.title}</DrawerTitle>
                <DrawerDescription>{previewReport.summary}</DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4 text-sm">
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-muted/60 p-3 text-xs">
                  <div>
                    <div className="text-text-muted">Total Headcount</div>
                    <div className="mt-0.5 text-base font-semibold text-text-primary">
                      {formatCount(overview.totalHeadcount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-text-muted">Open Requisitions</div>
                    <div className="mt-0.5 text-base font-semibold text-text-primary">
                      {overview.openRequisitionsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-text-muted">Avg Engagement</div>
                    <div className="mt-0.5 text-base font-semibold text-text-primary">
                      {overview.avgEngagementScore}/100
                    </div>
                  </div>
                  <div>
                    <div className="text-text-muted">Annual Budget</div>
                    <div className="mt-0.5 text-base font-semibold text-text-primary">
                      {formatCurrencyUsd(overview.totalAnnualLaborBudgetUsd, true)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
                    Departmental Snapshot (Sanitized)
                  </div>
                  <div className="flex flex-col gap-2">
                    {laborCosts.map((row) => (
                      <div
                        key={row.department}
                        className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-text-primary">
                          {row.department} ({row.headcount})
                        </span>
                        <span className="hids-numeric text-text-secondary">
                          {formatCurrencyUsd(row.projectedAnnualSpendUsd, true)} (
                          {row.variancePct >= 0 ? "+" : ""}
                          {formatPercent(row.variancePct)})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

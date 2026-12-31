"use client";

import { RotateCcwIcon, ShieldCheckIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { operationsService } from "@/services";

export function SettingsView() {
  useDemoRevision();
  const aiAssistEnabled = operationsService.isAiEnabled();

  const handleResetDemo = () => {
    operationsService.resetDemoData();
    toast.success("Demo repository reset", {
      description: "Restored initial 500 synthetic employees, jobs, candidates, and tasks.",
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">Platform · Governance</Badge>
          <Badge variant="outline">Demo Configuration</Badge>
        </div>
        <h1 className="hids-h1 text-text-primary">Settings &amp; Permissions</h1>
        <p className="mt-1 hids-body text-text-secondary">
          Review role-based access boundaries, modular AI toggles, and reset session demo state.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 text-primary" aria-hidden="true" />
              <CardTitle>Role Access Policy Matrix (Demo RBAC)</CardTitle>
            </div>
            <CardDescription>
              Each workspace enforces strict field and visibility scopes over shared services.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-xs">
            <div className="rounded-md border border-border bg-surface-muted p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-text-primary">Employee Portal</span>
                <StatusIndicator label="Self-Service Scope" tone="info" />
              </div>
              <p className="mt-1 text-text-secondary">
                Accesses own profile, leave balances, demo payslips, personal requests, and
                employee-visible Knowledge Base articles only.
              </p>
            </div>
            <div className="rounded-md border border-border bg-surface-muted p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-text-primary">HR Workspace</span>
                <StatusIndicator label="Operational Scope (L1–L5)" tone="success" />
              </div>
              <p className="mt-1 text-text-secondary">
                Operates recruitment pipelines, employee directory, task approvals, onboarding
                handoffs, and internal HR SOP documents.
              </p>
            </div>
            <div className="rounded-md border border-border bg-surface-muted p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-text-primary">Executive Dashboard</span>
                <StatusIndicator label="Aggregate-First Policy" tone="ai" />
              </div>
              <p className="mt-1 text-text-secondary">
                Views aggregated department headcount, funnel conversion, and labor budgets.
                Individual salaries, bank details, and candidate PII are never exposed.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <SparklesIcon className="size-4 text-ai-accent" aria-hidden="true" />
              <CardTitle>Modular AI &amp; Demo Session Controls</CardTitle>
            </div>
            <CardDescription>
              Core deterministic HR workflows continue operating even if AI features are disabled.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-surface-muted p-4">
              <div>
                <div className="text-sm font-medium text-text-primary">
                  Demo AI Assistance (Type B/C)
                </div>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Controls optional JD drafting and resume evidence helper labels.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={aiAssistEnabled ? "ai" : "outline"}
                onClick={() => {
                  const next = operationsService.setAiEnabled(!aiAssistEnabled);
                  toast.info(next ? "Demo AI helpers enabled" : "Demo AI helpers paused", {
                    description: "All deterministic HR workflows remain fully operational.",
                  });
                }}
              >
                {aiAssistEnabled ? "Enabled" : "Disabled"}
              </Button>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-surface-muted p-4">
              <div>
                <div className="text-sm font-medium text-text-primary">Reset Shared Demo Store</div>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Clears session-created jobs, candidates, offers, and leave approvals.
                </p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={handleResetDemo}>
                <RotateCcwIcon aria-hidden="true" />
                <span>Reset Data</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

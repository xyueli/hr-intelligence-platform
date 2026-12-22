import { CheckCircle2, Layers, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-4 py-12 sm:px-8">
      <Card className="border border-border bg-card shadow-xs">
        <CardHeader className="gap-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="bg-primary-light text-primary">
              Milestone 0 Baseline
            </Badge>
            <Badge variant="outline">HIDS V1.0</Badge>
          </div>
          <CardTitle>
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
              HR Intelligence — Unified AI HR Platform
            </h1>
          </CardTitle>
          <CardDescription className="text-sm text-text-secondary">
            Repository initialized with Next.js App Router, strict TypeScript, Tailwind CSS,
            shadcn/ui, HIDS design tokens, and baseline documentation.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4 pt-6 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-surface-muted p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary">
              <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
              <span>Design System</span>
            </div>
            <p className="text-xs text-text-secondary">
              Centralized light-mode CSS tokens, Inter &amp; Noto Sans SC typography, and shadcn/ui
              primitives.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-muted p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary">
              <Layers className="size-4 text-primary" aria-hidden="true" />
              <span>Modular Structure</span>
            </div>
            <p className="text-xs text-text-secondary">
              Prepared workspace directories for shared shell, L1–L5 modules, services, mocks, and
              tests.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-muted p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary">
              <ShieldCheck className="size-4 text-ai-accent" aria-hidden="true" />
              <span>Scope Guardrails</span>
            </div>
            <p className="text-xs text-text-secondary">
              Starter shell only. Business workspaces and mock data begin in Milestones 1 and 2.
            </p>
          </div>
        </CardContent>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 pt-4">
          <span className="text-xs text-text-muted">
            Next milestone: Milestone 1 — Design System &amp; Shared Application Shell
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled
            title="Available from Milestone 1"
          >
            Workspaces Coming in Milestone 1
          </Button>
        </div>
      </Card>
    </main>
  );
}

import Link from "next/link";
import { ArrowRightIcon, CheckCircle2, Layers, PaletteIcon, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-4 py-12 sm:px-8">
      <Card>
        <CardHeader className="gap-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Stage 1 — Design System Ready</Badge>
            <Badge variant="outline">HIDS V1.0</Badge>
          </div>
          <CardTitle>
            <h1 className="hids-h1 text-text-primary">HR Intelligence — Unified AI HR Platform</h1>
          </CardTitle>
          <CardDescription>
            HIDS V1.0 centralized tokens, typography, and interactive base UI components are ready
            for inspection before building the multi-workspace application shell.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4 pt-2 sm:grid-cols-3">
          <div className="rounded-md border border-border bg-surface-muted p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary">
              <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
              <span>Design Tokens</span>
            </div>
            <p className="hids-caption text-text-secondary">
              Centralized light-mode palette, Inter &amp; Noto Sans SC, spacing, radius, and
              shadows.
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface-muted p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary">
              <Layers className="size-4 text-primary" aria-hidden="true" />
              <span>UI Component Kit</span>
            </div>
            <p className="hids-caption text-text-secondary">
              Buttons, Form Controls, KPI Cards, Badges, DataTable, Dialog, Drawer, Tabs &amp;
              Toasts.
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface-muted p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-text-primary">
              <ShieldCheck className="size-4 text-ai-accent" aria-hidden="true" />
              <span>Stage 1 Scope</span>
            </div>
            <p className="hids-caption text-text-secondary">
              Design System &amp; Preview only. Business workspaces begin in the next stage.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <span className="hids-caption text-text-muted">
            Inspect all component states at /design-system
          </span>
          <Link
            href="/design-system"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <PaletteIcon className="size-4" aria-hidden="true" />
            <span>Open Design System Preview</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}

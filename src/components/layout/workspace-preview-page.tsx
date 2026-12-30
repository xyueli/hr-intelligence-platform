"use client";

import Link from "next/link";
import { ArrowRightIcon, CheckCircle2Icon, CompassIcon, SparklesIcon } from "lucide-react";
import { useWorkspaceShell } from "@/components/layout/workspace-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import {
  ROLE_CONFIGS,
  getAllRoutesForRole,
  getRouteMeta,
  type WorkspaceRole,
} from "@/config/navigation";

export interface WorkspacePreviewPageProps {
  route: string;
  role: WorkspaceRole;
}

export function WorkspacePreviewPage({ route, role }: WorkspacePreviewPageProps) {
  const { openAssistant } = useWorkspaceShell();
  const roleConfig = ROLE_CONFIGS[role];
  const meta = getRouteMeta(route, role);
  const siblingRoutes = getAllRoutesForRole(role)
    .filter((item) => item.path !== meta.path)
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{roleConfig.label}</Badge>
            <Badge variant="outline">{meta.layer}</Badge>
            <StatusIndicator label="Shell Preview" tone="info" />
          </div>
          <h1 className="hids-h1 text-text-primary">{meta.title}</h1>
          <p className="max-w-2xl hids-body text-text-secondary">{meta.description}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button type="button" variant="ai" onClick={openAssistant}>
            <SparklesIcon aria-hidden="true" />
            <span>Ask AI Assistant</span>
          </Button>
          <Link
            href="/design-system"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
          >
            <span>UI Components</span>
          </Link>
        </div>
      </div>

      {/* Planned Scope & Access Summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Planned Module Capabilities</CardTitle>
            <CardDescription>
              This route is active in the Stage 2 navigation shell; business features and shared
              synthetic state will be populated in subsequent milestones.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {meta.plannedCapabilities.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-md border border-border bg-surface-muted p-3"
              >
                <CheckCircle2Icon
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="hids-body-sm text-text-primary">{item}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CompassIcon className="size-4 text-primary" aria-hidden="true" />
              <CardTitle>Route &amp; Access Context</CardTitle>
            </div>
            <CardDescription>
              Current shell state reflected across header and assistant.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-xs">
            <div className="rounded-md border border-border bg-surface-muted p-3">
              <div className="text-text-secondary">Active Route</div>
              <div className="mt-0.5 font-mono font-medium text-text-primary">{meta.path}</div>
            </div>
            <div className="rounded-md border border-border bg-surface-muted p-3">
              <div className="text-text-secondary">Demo Persona</div>
              <div className="mt-0.5 font-medium text-text-primary">
                {roleConfig.demoUserName} · {roleConfig.demoUserTitle}
              </div>
            </div>
            <div className="rounded-md border border-border bg-surface-muted p-3">
              <div className="text-text-secondary">Data Access Policy</div>
              <div className="mt-0.5 font-medium text-text-primary">{roleConfig.accessScope}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Sibling Navigation */}
      <Card>
        <CardHeader>
          <CardTitle>Explore Other {roleConfig.label} Routes</CardTitle>
          <CardDescription>
            Verify menu highlighting, dynamic breadcrumbs, and page-aware AI Assistant context.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {siblingRoutes.map((sibling) => (
            <Link
              key={sibling.path}
              href={sibling.path}
              className="group flex flex-col justify-between gap-2 rounded-md border border-border bg-surface-muted p-3.5 transition-colors hover:border-primary/40 hover:bg-primary-light/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-text-primary group-hover:text-primary">
                    {sibling.title}
                  </span>
                  <ArrowRightIcon
                    className="size-3.5 shrink-0 text-text-muted group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                  {sibling.description}
                </p>
              </div>
              <span className="font-mono text-[11px] text-text-muted">{sibling.path}</span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

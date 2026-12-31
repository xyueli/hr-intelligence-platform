import Link from "next/link";
import { ArrowRightIcon, BriefcaseIcon, PaletteIcon, TrendingUpIcon, UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const workspaceCards = [
  {
    role: "Employee Portal",
    href: "/employee",
    badge: "8 Routes",
    icon: UserIcon,
    description:
      "Self-service workspace for personal profile, leave, payroll summaries, HR services, learning, requests, and company knowledge.",
  },
  {
    role: "HR Workspace",
    href: "/hr",
    badge: "14 Routes · L1–L5",
    icon: BriefcaseIcon,
    description:
      "Operational command center covering Employee Management, 6-page Recruitment flow, HR Operations, Talent, Analytics, Task Center, and Knowledge Base.",
  },
  {
    role: "Executive Dashboard",
    href: "/executive",
    badge: "8 Routes · Aggregate-First",
    icon: TrendingUpIcon,
    description:
      "Aggregate-first workforce analytics, talent acquisition, skills readiness, culture, labor cost, strategic planning, and board reports.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-4 py-12 sm:px-8">
      <Card>
        <CardHeader className="gap-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Interactive Platform Demo · 30 Routes</Badge>
            <Badge variant="outline">HIDS V1.0</Badge>
          </div>
          <CardTitle>
            <h1 className="hids-h1 text-text-primary">HR Intelligence — Unified AI HR Platform</h1>
          </CardTitle>
          <CardDescription>
            Select one of the three role-based demo workspaces below to explore Employee
            Self-Service, HR Operations (L1–L5), Aggregate-First Executive Analytics, and the
            Contextual AI Assistant.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4 pt-2 md:grid-cols-3">
          {workspaceCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface-muted p-5 transition-colors hover:border-primary/40 hover:bg-primary-light/30"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-9 items-center justify-center rounded-md bg-surface text-primary shadow-xs">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <Badge variant="neutral">{item.badge}</Badge>
                  </div>
                  <div>
                    <h2 className="hids-h3 text-text-primary group-hover:text-primary">
                      {item.role}
                    </h2>
                    <p className="mt-1.5 hids-body-sm text-text-secondary">{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                  <span>Enter {item.role}</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <span className="hids-caption text-text-muted">
            Demo environment · Switch roles anytime from the global header
          </span>
          <Link
            href="/design-system"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
          >
            <PaletteIcon className="size-4" aria-hidden="true" />
            <span>Open Design System Preview</span>
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}

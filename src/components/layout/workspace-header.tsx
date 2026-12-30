"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRightIcon,
  MenuIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import { NotificationCenter } from "@/components/layout/notification-center";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ROLE_CONFIGS,
  getAllRoutesForRole,
  getRouteMeta,
  type WorkspaceRole,
} from "@/config/navigation";

export interface WorkspaceHeaderProps {
  role: WorkspaceRole;
  onOpenMobileMenu: () => void;
  onOpenAssistant: () => void;
}

export function WorkspaceHeader({ role, onOpenMobileMenu, onOpenAssistant }: WorkspaceHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const roleConfig = ROLE_CONFIGS[role];
  const routeMeta = getRouteMeta(pathname, role);
  const searchableRoutes = React.useMemo(() => getAllRoutesForRole(role), [role]);

  const filteredRoutes = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchableRoutes;
    return searchableRoutes.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [searchableRoutes, searchQuery]);

  const handleRoleChange = (nextRole: string | null) => {
    if (!nextRole) return;
    if (nextRole === "employee" || nextRole === "hr" || nextRole === "executive") {
      router.push(ROLE_CONFIGS[nextRole].defaultRoute);
    }
  };

  return (
    <>
      <header
        data-slot="workspace-header"
        className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 md:px-6"
      >
        {/* Left: Mobile menu + Dynamic Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="md:hidden"
          >
            <MenuIcon className="size-4" aria-hidden="true" />
          </Button>

          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            {routeMeta.breadcrumbs.map((crumb, index) => {
              const isLast = index === routeMeta.breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 && (
                    <ChevronRightIcon
                      className="hidden size-3.5 shrink-0 text-text-muted sm:inline"
                      aria-hidden="true"
                    />
                  )}
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="hidden truncate text-text-secondary transition-colors hover:text-text-primary sm:inline"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={
                        isLast
                          ? "truncate font-semibold text-text-primary"
                          : "hidden truncate text-text-secondary sm:inline"
                      }
                      aria-current={isLast ? "page" : undefined}
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Right: Search + Demo Role Switcher + Notifications + AI Assistant + Persona */}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSearchOpen(true)}
            aria-label="Search workspace pages"
            className="h-8 gap-1.5 px-2.5 text-text-secondary"
          >
            <SearchIcon className="size-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Quick Jump</span>
          </Button>

          {/* Demo Role Switcher */}
          <div className="flex items-center gap-1.5">
            <span className="hidden text-[11px] font-medium text-text-muted xl:inline">
              Demo Role:
            </span>
            <Select value={role} onValueChange={handleRoleChange}>
              <SelectTrigger
                aria-label="Demo Role Switcher"
                size="sm"
                className="h-8 w-[112px] sm:w-[168px]"
              >
                <SelectValue>
                  <span className="sm:hidden">{roleConfig.shortLabel}</span>
                  <span className="hidden sm:inline">{roleConfig.label}</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Employee Portal</SelectItem>
                <SelectItem value="hr">HR Workspace</SelectItem>
                <SelectItem value="executive">Executive Dashboard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <NotificationCenter role={role} />

          <Button
            type="button"
            variant="ai"
            size="sm"
            onClick={onOpenAssistant}
            aria-label="Open Global AI Assistant"
            className="h-8 px-2.5 sm:px-3"
          >
            <SparklesIcon className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">AI Assistant</span>
          </Button>

          {/* Demo User Badge */}
          <div
            className="hidden items-center gap-2 border-l border-border pl-2.5 lg:flex"
            title={`${roleConfig.demoUserName} — ${roleConfig.demoUserTitle}`}
          >
            <div className="flex size-7 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
              {roleConfig.demoUserInitials}
            </div>
            <div className="leading-tight">
              <div className="text-xs font-medium text-text-primary">{roleConfig.demoUserName}</div>
              <div className="text-[10px] text-text-muted">Demo Mode</div>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Route Search Dialog */}
      <Dialog
        open={searchOpen}
        onOpenChange={(next) => {
          setSearchOpen(next);
          if (!next) setSearchQuery("");
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Quick Jump — {roleConfig.label}</DialogTitle>
            <DialogDescription>
              Search and navigate pages available in the current demo role.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Search ${roleConfig.shortLabel} pages...`}
              aria-label="Filter workspace pages"
              autoFocus
            />
            <div className="max-h-72 divide-y divide-border overflow-y-auto rounded-md border border-border">
              {filteredRoutes.length === 0 ? (
                <div className="p-4 text-center text-xs text-text-secondary">
                  No matching pages in {roleConfig.label}.
                </div>
              ) : (
                filteredRoutes.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(item.path);
                    }}
                    className="flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-muted cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-text-primary">{item.title}</div>
                      <div className="truncate text-xs text-text-secondary">{item.description}</div>
                    </div>
                    <Badge variant="neutral" className="shrink-0">
                      {item.layer.split("·")[0]?.trim() || "Page"}
                    </Badge>
                  </button>
                ))
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
              <ShieldCheckIcon className="size-3.5 text-primary" aria-hidden="true" />
              <span>Scope: {roleConfig.accessScope}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

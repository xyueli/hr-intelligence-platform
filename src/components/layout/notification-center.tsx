"use client";

import * as React from "react";
import { BellIcon, CheckCheckIcon, InfoIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type WorkspaceRole } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface DemoNotification {
  id: string;
  role: WorkspaceRole | "all";
  title: string;
  summary: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: DemoNotification[] = [
  {
    id: "notif-1",
    role: "all",
    title: "Shell Preview Active",
    summary: "Role switcher, breadcrumb, and AI Assistant context are active across all routes.",
    time: "Just now",
    read: false,
  },
  {
    id: "notif-2",
    role: "hr",
    title: "L2 Recruitment Suite Ready",
    summary: "Six recruitment pages are wired in the HR navigation tree for Milestone 3.",
    time: "10m ago",
    read: false,
  },
  {
    id: "notif-3",
    role: "employee",
    title: "Employee Portal Preview",
    summary: "Requests and Leave pages are mapped cleanly with single-owner navigation.",
    time: "25m ago",
    read: false,
  },
  {
    id: "notif-4",
    role: "executive",
    title: "Aggregate-First Guardrail",
    summary: "Executive views exclude personal employee PII and payslips by policy.",
    time: "1h ago",
    read: true,
  },
];

export function NotificationCenter({ role }: { role: WorkspaceRole }) {
  const [open, setOpen] = React.useState(false);
  const [notifications, setNotifications] =
    React.useState<DemoNotification[]>(INITIAL_NOTIFICATIONS);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const visibleItems = React.useMemo(
    () => notifications.filter((item) => item.role === "all" || item.role === role),
    [notifications, role]
  );

  const unreadCount = visibleItems.filter((item) => !item.read).length;

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.role === "all" || item.role === role ? { ...item, read: true } : item
      )
    );
  };

  const toggleItemRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: !item.read } : item))
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="relative text-text-secondary hover:text-text-primary"
      >
        <BellIcon className="size-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 flex size-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground"
          >
            {unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label="Notification Center"
          className="fixed top-16 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-lg border border-border bg-surface shadow-lg sm:absolute sm:top-10 sm:right-0 sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-text-primary">Notifications</span>
              <Badge variant="neutral">Demo</Badge>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary-hover disabled:cursor-not-allowed disabled:text-text-muted cursor-pointer"
            >
              <CheckCheckIcon className="size-3.5" aria-hidden="true" />
              <span>Mark all read</span>
            </button>
          </div>

          <div className="max-h-80 divide-y divide-border overflow-y-auto">
            {visibleItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItemRead(item.id)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted cursor-pointer",
                  !item.read && "bg-primary-light/35"
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    item.read ? "bg-border-strong" : "bg-primary"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-text-primary">
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-text-muted">{item.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary">{item.summary}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-border bg-surface-muted px-4 py-2.5 text-[11px] text-text-secondary">
            <InfoIcon className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
            <span>Click any notification to toggle read status (demo state).</span>
          </div>
        </div>
      )}
    </div>
  );
}

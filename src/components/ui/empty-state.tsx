import * as React from "react";
import { InboxIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

/**
 * Reusable HIDS empty state container for tables, lists, and panels with no records.
 */
function EmptyState({ title, description, icon, action, className, ...props }: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface-muted px-6 py-10 text-center",
        className
      )}
      {...props}
    >
      <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-border bg-surface text-text-secondary shadow-xs">
        {icon ?? <InboxIcon className="size-5" aria-hidden="true" />}
      </div>
      <h3 className="hids-h3 text-text-primary">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md hids-body-sm text-text-secondary">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export { EmptyState };

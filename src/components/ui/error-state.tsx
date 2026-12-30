import * as React from "react";
import { AlertTriangleIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: React.ReactNode;
}

/**
 * Reusable HIDS error state container with optional retry callback.
 */
function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  retryLabel = "Try again",
  action,
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-danger/25 bg-danger-surface px-6 py-8 text-center",
        className
      )}
      {...props}
    >
      <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-danger/20 bg-surface text-danger shadow-xs">
        <AlertTriangleIcon className="size-5" aria-hidden="true" />
      </div>
      <h3 className="hids-h3 text-text-primary">{title}</h3>
      <p className="mt-1 max-w-md hids-body-sm text-text-secondary">{description}</p>
      {(onRetry || action) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {onRetry && (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <RotateCcwIcon aria-hidden="true" />
              {retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

export { ErrorState };

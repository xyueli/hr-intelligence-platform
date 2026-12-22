import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  ClockIcon,
  InfoIcon,
  SparklesIcon,
  XCircleIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const statusIndicatorVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        success: "border-success/20 bg-success-surface text-success",
        warning: "border-warning/20 bg-warning-surface text-warning",
        danger: "border-danger/20 bg-danger-surface text-danger",
        info: "border-info/20 bg-info-surface text-info",
        ai: "border-ai-accent/20 bg-ai-surface text-ai-accent",
        neutral: "border-border bg-surface-muted text-text-secondary",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

const dotColorMap: Record<NonNullable<StatusIndicatorProps["tone"]>, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  ai: "bg-ai-accent",
  neutral: "bg-text-muted",
};

const iconMap: Record<
  NonNullable<StatusIndicatorProps["tone"]>,
  React.ComponentType<{ className?: string }>
> = {
  success: CheckCircle2Icon,
  warning: ClockIcon,
  danger: XCircleIcon,
  info: InfoIcon,
  ai: SparklesIcon,
  neutral: AlertCircleIcon,
};

export interface StatusIndicatorProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof statusIndicatorVariants> {
  label: string;
  showIcon?: boolean;
}

/**
 * Accessible status indicator that pairs color with a distinct icon or dot plus text label.
 */
function StatusIndicator({
  label,
  tone = "neutral",
  showIcon = true,
  className,
  ...props
}: StatusIndicatorProps) {
  const resolvedTone = tone ?? "neutral";
  const Icon = iconMap[resolvedTone];

  return (
    <span
      data-slot="status-indicator"
      data-tone={resolvedTone}
      className={cn(statusIndicatorVariants({ tone: resolvedTone }), className)}
      {...props}
    >
      {showIcon ? (
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span
          className={cn("size-1.5 shrink-0 rounded-full", dotColorMap[resolvedTone])}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}

export { StatusIndicator, statusIndicatorVariants };

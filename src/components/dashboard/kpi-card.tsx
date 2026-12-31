import * as React from "react";
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface KpiCardProps {
  label: string;
  value: string | number;
  supportingText?: string;
  trend?: {
    label: string;
    direction: "up" | "down" | "neutral";
  };
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  active?: boolean;
  className?: string;
}

const trendBadgeVariantMap: Record<"up" | "down" | "neutral", "success" | "danger" | "neutral"> = {
  up: "success",
  down: "danger",
  neutral: "neutral",
};

const trendIconMap: Record<
  "up" | "down" | "neutral",
  React.ComponentType<{ className?: string }>
> = {
  up: TrendingUpIcon,
  down: TrendingDownIcon,
  neutral: MinusIcon,
};

/**
 * HIDS KPI Card following Section 3.6 specification (white surface, 12px radius, 20px padding, tabular numerals).
 */
function KpiCard({
  label,
  value,
  supportingText,
  trend,
  icon,
  onClick,
  disabled = false,
  active = false,
  className,
}: KpiCardProps) {
  const TrendIcon = trend ? trendIconMap[trend.direction] : null;
  const isClickable = Boolean(onClick) && !disabled;

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="hids-caption font-medium text-text-secondary">{label}</span>
        {icon && (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-muted text-text-secondary">
            {icon}
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="hids-display hids-numeric whitespace-nowrap text-text-primary">
          {value}
        </span>
        {trend && TrendIcon && (
          <Badge variant={trendBadgeVariantMap[trend.direction]}>
            <TrendIcon aria-hidden="true" />
            <span>{trend.label}</span>
          </Badge>
        )}
      </div>

      {supportingText && <p className="mt-2 hids-caption text-text-secondary">{supportingText}</p>}
    </>
  );

  const baseClassName = cn(
    "flex w-full flex-col rounded-lg border border-border bg-surface p-5 text-left shadow-xs transition-colors",
    isClickable &&
      "cursor-pointer hover:border-border-strong focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none",
    active && "border-primary bg-primary-light/30",
    disabled && "cursor-not-allowed opacity-60",
    className
  );

  if (onClick) {
    return (
      <button
        type="button"
        data-slot="kpi-card"
        disabled={disabled}
        onClick={onClick}
        aria-pressed={active || undefined}
        className={baseClassName}
      >
        {content}
      </button>
    );
  }

  return (
    <div data-slot="kpi-card" className={baseClassName}>
      {content}
    </div>
  );
}

export { KpiCard };

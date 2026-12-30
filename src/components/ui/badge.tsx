import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-primary-light text-primary border-primary/15",
        neutral: "bg-surface-muted text-text-secondary border-border",
        outline: "border-border-strong bg-surface text-text-primary",
        success: "bg-success-surface text-success border-success/20",
        warning: "bg-warning-surface text-warning border-warning/20",
        danger: "bg-danger-surface text-danger border-danger/20",
        info: "bg-info-surface text-info border-info/20",
        ai: "bg-ai-surface text-ai-accent border-ai-accent/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export type BadgeProps = useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

function Badge({ className, variant = "default", render, ...props }: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };

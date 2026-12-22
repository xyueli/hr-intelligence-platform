import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors outline-none select-none cursor-pointer focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary-hover active:bg-primary-hover",
        secondary:
          "border-border bg-surface-muted text-text-primary hover:bg-border/60 active:bg-border",
        outline:
          "border-border-strong bg-surface text-text-primary shadow-xs hover:bg-surface-muted hover:border-text-muted active:bg-border/50",
        ghost:
          "text-text-secondary hover:bg-surface-muted hover:text-text-primary active:bg-border/50",
        destructive:
          "bg-danger text-primary-foreground shadow-xs hover:bg-danger/90 focus-visible:border-danger focus-visible:ring-danger/20",
        ai: "border-ai-accent/25 bg-ai-surface text-ai-accent hover:bg-ai-accent/15 focus-visible:border-ai-accent focus-visible:ring-ai-accent/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-7 gap-1 px-2 text-xs",
        sm: "h-8 gap-1.5 px-3 text-xs",
        default: "h-9 gap-2 px-3.5 text-sm",
        lg: "h-10 gap-2 px-4 text-sm",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-loading={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Loader2Icon className="animate-spin" aria-hidden="true" />}
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };

import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-md border border-border-strong bg-surface px-3 py-2.5 text-sm text-text-primary shadow-xs transition-colors outline-none placeholder:text-text-muted hover:border-text-muted focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-text-muted aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/15",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };

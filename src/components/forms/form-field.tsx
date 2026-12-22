import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * HIDS Form Field wrapper providing consistent 14px medium labels, required indicator, helper hint, and error state.
 */
function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  disabled = false,
  className,
  children,
}: FormFieldProps) {
  return (
    <div data-slot="form-field" className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className={cn("text-sm font-medium text-text-primary", disabled && "text-text-muted")}
      >
        <span>{label}</span>
        {required && (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="hids-caption text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="hids-caption text-text-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export { FormField };

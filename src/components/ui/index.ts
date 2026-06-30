"use client";

import { forwardRef } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

// ============================================================
// BADGE
// ============================================================

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-slate-100 text-slate-700",
        primary: "bg-mdb-100 text-mdb-700",
        success: "bg-success-50 text-success-700",
        warning: "bg-warning-50 text-warning-700",
        danger: "bg-danger-50 text-danger-700",
        navy: "bg-navy-100 text-navy-800",
        purple: "bg-purple-100 text-purple-700",
        orange: "bg-orange-100 text-orange-700",
        indigo: "bg-indigo-100 text-indigo-700",
        yellow: "bg-yellow-100 text-yellow-700",
        blue: "bg-blue-100 text-blue-700",
        emerald: "bg-emerald-100 text-emerald-700",
        red: "bg-red-100 text-red-700",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

interface MDBBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function MDBBadge({ className, variant, dot, children, ...props }: MDBBadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

// ============================================================
// SELECT
// ============================================================

export interface MDBSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
  wrapperClassName?: string;
  placeholder?: string;
}

export const MDBSelect = forwardRef<HTMLSelectElement, MDBSelectProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      error,
      hint,
      isRequired,
      placeholder,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label className="text-sm font-medium text-slate-700" htmlFor={props.id}>
            {label}
            {isRequired && (
              <span className="ml-1 text-danger-500" aria-hidden="true">*</span>
            )}
          </label>
        )}

        <select
          ref={ref}
          className={cn(
            "flex h-9 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900",
            "transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-mdb-500 focus:border-mdb-500",
            "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400",
            error
              ? "border-danger-400"
              : "border-slate-200 hover:border-slate-300",
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children}
        </select>

        {error && (
          <p className="flex items-center gap-1.5 text-xs text-danger-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}
        {!error && hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
    );
  }
);

MDBSelect.displayName = "MDBSelect";

// ============================================================
// TEXTAREA
// ============================================================

export interface MDBTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
  wrapperClassName?: string;
}

export const MDBTextarea = forwardRef<HTMLTextAreaElement, MDBTextareaProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      error,
      hint,
      isRequired,
      rows = 3,
      ...props
    },
    ref
  ) => {
    return (
      <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label className="text-sm font-medium text-slate-700" htmlFor={props.id}>
            {label}
            {isRequired && (
              <span className="ml-1 text-danger-500" aria-hidden="true">*</span>
            )}
          </label>
        )}

        <textarea
          ref={ref}
          rows={rows}
          className={cn(
            "flex w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900",
            "placeholder:text-slate-400 resize-y min-h-[80px]",
            "transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-mdb-500 focus:border-mdb-500",
            "disabled:cursor-not-allowed disabled:bg-slate-50",
            error
              ? "border-danger-400"
              : "border-slate-200 hover:border-slate-300",
            className
          )}
          {...props}
        />

        {error && (
          <p className="flex items-center gap-1.5 text-xs text-danger-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}
        {!error && hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
    );
  }
);

MDBTextarea.displayName = "MDBTextarea";

// ============================================================
// CHECKBOX
// ============================================================

export interface MDBCheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
  wrapperClassName?: string;
}

export const MDBCheckbox = forwardRef<HTMLInputElement, MDBCheckboxProps>(
  ({ className, wrapperClassName, label, description, error, ...props }, ref) => {
    return (
      <div className={cn("flex gap-3", wrapperClassName)}>
        <div className="flex h-5 items-center">
          <input
            ref={ref}
            type="checkbox"
            className={cn(
              "h-4 w-4 rounded border-slate-300 text-mdb-600",
              "focus:ring-2 focus:ring-mdb-500 focus:ring-offset-1",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "cursor-pointer",
              className
            )}
            {...props}
          />
        </div>
        {(label || description) && (
          <div className="flex flex-col gap-0.5">
            {label && (
              <label
                htmlFor={props.id}
                className="text-sm font-medium text-slate-700 cursor-pointer"
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-xs text-slate-500">{description}</p>
            )}
            {error && (
              <p className="text-xs text-danger-600">{error}</p>
            )}
          </div>
        )}
      </div>
    );
  }
);

MDBCheckbox.displayName = "MDBCheckbox";

// ============================================================
// DIVIDER
// ============================================================

export function MDBDivider({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  if (label) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <div className="flex-1 border-t border-slate-200" />
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        <div className="flex-1 border-t border-slate-200" />
      </div>
    );
  }
  return <hr className={cn("border-slate-200", className)} />;
}

// ============================================================
// SKELETON
// ============================================================

export function MDBSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-slate-100",
        className
      )}
    />
  );
}

// ============================================================
// STAT CARD
// ============================================================

interface MDBStatCardProps {
  label: string;
  value: string | number;
  change?: { value: number; label: string };
  icon?: React.ReactNode;
  color?: "blue" | "green" | "orange" | "purple" | "red";
  className?: string;
}

const STAT_COLORS = {
  blue: { bg: "bg-mdb-50", icon: "text-mdb-600", border: "border-mdb-100" },
  green: { bg: "bg-success-50", icon: "text-success-600", border: "border-success-100" },
  orange: { bg: "bg-warning-50", icon: "text-warning-600", border: "border-warning-100" },
  purple: { bg: "bg-purple-50", icon: "text-purple-600", border: "border-purple-100" },
  red: { bg: "bg-danger-50", icon: "text-danger-600", border: "border-danger-100" },
};

export function MDBStatCard({
  label,
  value,
  change,
  icon,
  color = "blue",
  className,
}: MDBStatCardProps) {
  const colors = STAT_COLORS[color];
  const isPositive = change && change.value > 0;
  const isNegative = change && change.value < 0;

  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-5 shadow-card",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
          {change && (
            <p
              className={cn(
                "mt-1 text-xs font-medium",
                isPositive && "text-success-600",
                isNegative && "text-danger-600",
                !isPositive && !isNegative && "text-slate-500"
              )}
            >
              {isPositive && "+"}
              {change.value}% {change.label}
            </p>
          )}
        </div>
        {icon && (
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg border",
              colors.bg,
              colors.border,
              colors.icon,
              "[&>svg]:h-5 [&>svg]:w-5"
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

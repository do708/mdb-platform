"use client";

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "rounded-lg font-medium text-sm",
    "transition-all duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mdb-500 focus-visible:ring-offset-2",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
    "select-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-mdb-600 text-white",
          "hover:bg-mdb-700 active:bg-mdb-800",
          "shadow-sm hover:shadow",
        ],
        secondary: [
          "bg-white text-slate-700 border border-slate-200",
          "hover:bg-slate-50 hover:border-slate-300 active:bg-slate-100",
          "shadow-sm",
        ],
        ghost: [
          "text-slate-600",
          "hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200",
        ],
        danger: [
          "bg-danger-600 text-white",
          "hover:bg-danger-700 active:bg-danger-800",
          "shadow-sm",
        ],
        "danger-ghost": [
          "text-danger-600",
          "hover:bg-danger-50 hover:text-danger-700 active:bg-danger-100",
        ],
        success: [
          "bg-success-600 text-white",
          "hover:bg-success-700 active:bg-success-700",
          "shadow-sm",
        ],
        link: [
          "text-mdb-600 underline-offset-4",
          "hover:underline hover:text-mdb-700",
          "h-auto p-0",
        ],
        navy: [
          "bg-navy-900 text-white",
          "hover:bg-navy-950 active:bg-navy-950",
          "shadow-sm",
        ],
      },
      size: {
        xs: "h-7 px-2.5 text-xs",
        sm: "h-8 px-3 text-sm",
        md: "h-9 px-4 text-sm",
        lg: "h-10 px-5 text-base",
        xl: "h-12 px-6 text-base",
        icon: "h-9 w-9 p-0",
        "icon-sm": "h-8 w-8 p-0",
        "icon-xs": "h-7 w-7 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface MDBButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const MDBButton = forwardRef<HTMLButtonElement, MDBButtonProps>(
  (
    {
      className,
      variant,
      size,
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          buttonVariants({ variant, size }),
          fullWidth && "w-full",
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {loadingText ?? children}
          </>
        ) : (
          <>
            {leftIcon && (
              <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{leftIcon}</span>
            )}
            {children}
            {rightIcon && (
              <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{rightIcon}</span>
            )}
          </>
        )}
      </button>
    );
  }
);

MDBButton.displayName = "MDBButton";

export { MDBButton, buttonVariants };

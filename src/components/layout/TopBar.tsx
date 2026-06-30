"use client";

import { Bell, Search } from "lucide-react";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { cn } from "@/lib/utils";

interface TopBarProps {
  title?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: React.ReactNode;
  className?: string;
}

export function TopBar({ title, breadcrumbs, actions, className }: TopBarProps) {
  return (
    <header
      className={cn(
        "flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6",
        className
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav className="flex items-center gap-1.5 text-sm">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-slate-300">/</span>}
                {crumb.href && i < breadcrumbs.length - 1 ? (
                  <a
                    href={crumb.href}
                    className="text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span
                    className={cn(
                      i === breadcrumbs.length - 1
                        ? "font-semibold text-slate-900"
                        : "text-slate-500"
                    )}
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        ) : title ? (
          <h1 className="text-lg font-semibold text-slate-900 truncate">{title}</h1>
        ) : null}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {actions}
        <MDBButton variant="ghost" size="icon" aria-label="Meldingen">
          <Bell className="h-4 w-4" />
        </MDBButton>
      </div>
    </header>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: { label: string; variant?: "default" | "primary" | "success" | "warning" | "danger" };
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  badge,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {badge && (
            <MDBBadge variant={badge.variant}>{badge.label}</MDBBadge>
          )}
        </div>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {actions && <div className="shrink-0 flex items-center gap-2">{actions}</div>}
    </div>
  );
}

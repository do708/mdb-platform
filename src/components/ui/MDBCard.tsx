import { cn } from "@/lib/utils";

interface MDBCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  bordered?: boolean;
  elevated?: boolean;
}

function MDBCard({
  className,
  padding = "md",
  bordered = true,
  elevated = false,
  children,
  ...props
}: MDBCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl bg-white",
        bordered && "border border-slate-200",
        elevated ? "shadow-card-md" : "shadow-card",
        {
          "p-0": padding === "none",
          "p-4": padding === "sm",
          "p-6": padding === "md",
          "p-8": padding === "lg",
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface MDBCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  border?: boolean;
}

function MDBCardHeader({
  className,
  title,
  description,
  action,
  border = false,
  children,
  ...props
}: MDBCardHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4",
        border && "border-b border-slate-200 pb-4 mb-4",
        className
      )}
      {...props}
    >
      <div className="min-w-0 flex-1">
        {title && (
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        )}
        {description && (
          <p className="mt-0.5 text-sm text-slate-500">{description}</p>
        )}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function MDBCardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("", className)} {...props}>
      {children}
    </div>
  );
}

function MDBCardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 border-t border-slate-200 pt-4 mt-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { MDBCard, MDBCardHeader, MDBCardContent, MDBCardFooter };

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, parseISO, isValid } from "date-fns";
import { nl } from "date-fns/locale";

// ============================================================
// CLASS NAMES
// ============================================================

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ============================================================
// DATE FORMATTING
// ============================================================

export function formatDate(
  date: Date | string | null | undefined,
  pattern = "dd-MM-yyyy"
): string {
  if (!date) return "—";
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "—";
  return format(d, pattern, { locale: nl });
}

export function formatDateTime(
  date: Date | string | null | undefined
): string {
  return formatDate(date, "dd-MM-yyyy HH:mm");
}

export function formatRelative(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "—";
  return formatDistanceToNow(d, { addSuffix: true, locale: nl });
}

export function formatDateInput(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "";
  return format(d, "yyyy-MM-dd");
}

// ============================================================
// NUMBER FORMATTING
// ============================================================

export function formatCurrency(
  amount: number | null | undefined,
  currency = "EUR"
): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 0
): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("nl-NL", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// ============================================================
// STRING UTILITIES
// ============================================================

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}…`;
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// ============================================================
// STATUS HELPERS
// ============================================================

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Concept",
  NEW_REQUEST: "Nieuwe aanvraag",
  CONTACT_MADE: "Contact opgenomen",
  APPOINTMENT_PLANNED: "Afspraak gepland",
  WAITING_FOR_CLIENT: "Wachten op klant",
  SCHEDULED: "Gepland",
  IN_PROGRESS: "In uitvoering",
  WERKBON_MISSING: "Werkbon ontbreekt",
  WERKBON_RECEIVED: "Werkbon ontvangen",
  READY_FOR_INVOICE: "Gereed voor factuur",
  INVOICED: "Gefactureerd",
  PAID: "Betaald",
  CANCELLED: "Geannuleerd",
  // Overige
  SUBMITTED: "Ingediend",
  COMPLETED: "Voltooid",
  APPROVED: "Goedgekeurd",
  CONFIRMED: "Bevestigd",
  SHIPPED: "Verzonden",
  DELIVERED: "Afgeleverd",
  TODO: "Te doen",
  REVIEW: "Review",
  DONE: "Klaar",
  PENDING: "In behandeling",
  REJECTED: "Afgewezen",
  ARCHIVED: "Gearchiveerd",
};

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  NEW_REQUEST: "bg-blue-100 text-blue-700",
  CONTACT_MADE: "bg-cyan-100 text-cyan-700",
  APPOINTMENT_PLANNED: "bg-violet-100 text-violet-700",
  WAITING_FOR_CLIENT: "bg-orange-100 text-orange-700",
  SCHEDULED: "bg-purple-100 text-purple-700",
  IN_PROGRESS: "bg-yellow-100 text-yellow-700",
  WERKBON_MISSING: "bg-red-100 text-red-700",
  WERKBON_RECEIVED: "bg-emerald-100 text-emerald-700",
  READY_FOR_INVOICE: "bg-teal-100 text-teal-700",
  INVOICED: "bg-indigo-100 text-indigo-700",
  PAID: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-orange-100 text-orange-700",
  DELIVERED: "bg-green-100 text-green-700",
  TODO: "bg-slate-100 text-slate-700",
  REVIEW: "bg-purple-100 text-purple-700",
  DONE: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  REJECTED: "bg-red-100 text-red-700",
};

export const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-600",
  NORMAL: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

// ============================================================
// MISC
// ============================================================

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function objectToQueryString(params: Record<string, unknown>): string {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
}

export const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Laag",
  NORMAL: "Normaal",
  HIGH: "Hoog",
  URGENT: "Urgent",
};

export const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  NORMAL: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};

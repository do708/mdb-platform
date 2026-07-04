export type { UserRole, SessionUser } from "./auth";

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ApiResponse<T = void> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; details?: Record<string, string[]> };

export type SortDirection = "asc" | "desc";

export type FilterOperator =
  | "eq"
  | "neq"
  | "contains"
  | "startsWith"
  | "gte"
  | "lte";

export interface TableFilter {
  field: string;
  operator: FilterOperator;
  value: string | number | boolean;
}

export interface TableSort {
  field: string;
  direction: SortDirection;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
  filters?: TableFilter[];
  sort?: TableSort;
}

export type WorkOrderStatus =
  | "DRAFT"
  | "NEW_REQUEST"
  | "CONTACT_MADE"
  | "APPOINTMENT_PLANNED"
  | "WAITING_FOR_CLIENT"
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "WERKBON_MISSING"
  | "WERKBON_RECEIVED"
  | "READY_FOR_INVOICE"
  | "INVOICED"
  | "PAID"
  | "CANCELLED";

export type PackingSlipStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type FormStatus =
  | "DRAFT"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "APPROVED"
  | "ARCHIVED";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" | "CANCELLED";

export type Priority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export type ExpenseStatus = "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED" | "PAID";

export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface FormField {
  id: string;
  label: string;
  type: "text" | "number" | "select" | "checkbox" | "textarea" | "date" | "email" | "phone";
  required?: boolean;
  options?: string[];
  placeholder?: string;
  helpText?: string;
  defaultValue?: string | number | boolean;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
}

export interface CustomerFormSchema {
  sections: FormSection[];
}

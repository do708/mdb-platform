import type { UserRole } from "@/types/auth";

export function hasRole(userRoles: UserRole[], ...roles: UserRole[]): boolean {
  return roles.some((role) => userRoles.includes(role));
}

export function isAdmin(roles: UserRole[]): boolean {
  return roles.includes("ROLE_ADMIN");
}

export function isOffice(roles: UserRole[]): boolean {
  return hasRole(roles, "ROLE_ADMIN", "ROLE_OFFICE");
}

export function isEngineer(roles: UserRole[]): boolean {
  return roles.includes("ROLE_ENGINEER");
}

export function canManageUsers(roles: UserRole[]): boolean {
  return isAdmin(roles);
}

export function canApproveWorkOrders(roles: UserRole[]): boolean {
  return hasRole(roles, "ROLE_ADMIN", "ROLE_OFFICE");
}

export function canViewAllWorkOrders(roles: UserRole[]): boolean {
  return hasRole(roles, "ROLE_ADMIN", "ROLE_OFFICE");
}

export function canDeleteRecords(roles: UserRole[]): boolean {
  return isAdmin(roles);
}

export function canExportPDF(roles: UserRole[]): boolean {
  return hasRole(roles, "ROLE_ADMIN", "ROLE_OFFICE");
}

export function canManageCustomers(roles: UserRole[]): boolean {
  return hasRole(roles, "ROLE_ADMIN", "ROLE_OFFICE");
}

export function canAccessSettings(roles: UserRole[]): boolean {
  return isAdmin(roles);
}

export type Permission =
  | "manage_users"
  | "approve_workorders"
  | "view_all_workorders"
  | "delete_records"
  | "export_pdf"
  | "manage_customers"
  | "access_settings";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ROLE_ADMIN: [
    "manage_users",
    "approve_workorders",
    "view_all_workorders",
    "delete_records",
    "export_pdf",
    "manage_customers",
    "access_settings",
  ],
  ROLE_OFFICE: [
    "approve_workorders",
    "view_all_workorders",
    "export_pdf",
    "manage_customers",
  ],
  ROLE_ENGINEER: [],
};

export function hasPermission(
  roles: UserRole[],
  permission: Permission
): boolean {
  return roles.some((role) =>
    ROLE_PERMISSIONS[role]?.includes(permission)
  );
}

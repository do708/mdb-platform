export type UserRole = "ROLE_ADMIN" | "ROLE_OFFICE" | "ROLE_ENGINEER";

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  roles: UserRole[];
  jobTitle?: string | null;
}

declare module "next-auth" {
  interface Session {
    user: SessionUser;
  }

  interface User {
    roles?: UserRole[];
    jobTitle?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    roles?: UserRole[];
    jobTitle?: string | null;
  }
}

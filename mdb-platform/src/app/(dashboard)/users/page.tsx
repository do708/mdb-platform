import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { UsersClient } from "./UsersClient";
import { isAdmin } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Gebruikers" };

export default async function UsersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isAdmin(session.user.roles as UserRole[])) redirect("/dashboard");

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: { name: "asc" },
      include: {
        roles: { include: { role: true } },
      },
    }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Gebruikers" }]} />
      <div className="page-body">
        <UsersClient
          initialUsers={users}
          roles={roles}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}

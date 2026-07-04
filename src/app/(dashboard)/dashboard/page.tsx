import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { OfficeDashboard } from "./OfficeDashboard";
import { EngineerDashboard } from "./EngineerDashboard";
import { hasRole } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const roles = session.user.roles as UserRole[];
  const isEngineer = hasRole(roles, "ROLE_ENGINEER") && !hasRole(roles, "ROLE_ADMIN") && !hasRole(roles, "ROLE_OFFICE");

  // Haal werkbonnen op per status
  const workOrderCounts = await prisma.workOrder.groupBy({
    by: ["status"],
    _count: { id: true },
  }).catch(() => []);

  const countMap: Record<string, number> = {};
  for (const item of workOrderCounts) {
    countMap[item.status] = item._count.id;
  }

  // Werkbonnen zonder werkbon (al X dagen IN_PROGRESS)
  const tweedagenGeleden = new Date();
  tweedagenGeleden.setDate(tweedagenGeleden.getDate() - 2);

  const teOudInProgress = await prisma.workOrder.findMany({
    where: {
      OR: [
        { status: "IN_PROGRESS", updatedAt: { lt: tweedagenGeleden } },
        { status: "WERKBON_MISSING" },
      ],
    },
    select: {
      id: true,
      formNumber: true,
      projectName: true,
      projectAddress: true,
      scheduledDate: true,
      updatedAt: true,
      customer: { select: { displayName: true } },
      engineers: { select: { engineer: { select: { name: true } } } },
    },
    orderBy: { updatedAt: "asc" },
    take: 10,
  }).catch(() => []);

  // Recente werkbonnen
  const recenteWerkbonnen = await prisma.workOrder.findMany({
    select: {
      id: true,
      formNumber: true,
      projectName: true,
      status: true,
      scheduledDate: true,
      createdAt: true,
      customer: { select: { displayName: true } },
      engineers: { select: { engineer: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  }).catch(() => []);

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Dashboard" }]} />
      <div className="page-body">
        {isEngineer ? (
          <EngineerDashboard
            userName={session.user.name ?? ""}
            recenteWerkbonnen={recenteWerkbonnen}
          />
        ) : (
          <OfficeDashboard
            userName={session.user.name ?? ""}
            countMap={countMap}
            teOudInProgress={teOudInProgress}
            recenteWerkbonnen={recenteWerkbonnen}
          />
        )}
      </div>
    </div>
  );
}

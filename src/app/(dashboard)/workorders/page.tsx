import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar, PageHeader } from "@/components/layout/TopBar";
import { WorkOrdersClient } from "./WorkOrdersClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Werkbonnen" };

export default async function WorkOrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const roles = session.user.roles as UserRole[];
  const canSeeAll = isOffice(roles);

  const where = canSeeAll
    ? {}
    : {
        OR: [
          { createdById: session.user.id },
          { engineers: { some: { userId: session.user.id } } },
        ],
      };

  const [workOrders, customers] = await Promise.all([
    prisma.workOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        customer: { select: { id: true, code: true, displayName: true } },
        createdBy: { select: { id: true, name: true } },
        engineers: {
          include: { user: { select: { id: true, name: true } } },
        },
      },
    }),
    prisma.customer.findMany({
      where: { isActive: true },
      orderBy: { displayName: "asc" },
      select: { id: true, code: true, displayName: true },
    }),
  ]);

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Werkbonnen" }]} />
      <div className="page-body">
        <WorkOrdersClient
          initialData={workOrders}
          customers={customers}
          canSeeAll={canSeeAll}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}

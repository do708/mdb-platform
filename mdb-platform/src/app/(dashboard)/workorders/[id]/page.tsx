import { auth } from "@/lib/auth/config";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { WorkOrderDetailClient } from "./WorkOrderDetailClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const wo = await prisma.workOrder.findUnique({ where: { id }, select: { orderNumber: true } });
  return { title: wo?.orderNumber ?? "Werkbon" };
}

export default async function WorkOrderDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const roles = session.user.roles as UserRole[];
  const canSeeAll = isOffice(roles);

  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
    include: {
      customer: { include: { profile: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      engineers: {
        include: { user: { select: { id: true, name: true, email: true, jobTitle: true } } },
        orderBy: { isPrimary: "desc" },
      },
      hours: { orderBy: { date: "asc" } },
      hardware: { orderBy: { createdAt: "asc" } },
      materials: { orderBy: { createdAt: "asc" } },
      attachments: { orderBy: { createdAt: "asc" } },
      photos: { orderBy: { sortOrder: "asc" } },
      tasks: {
        orderBy: { createdAt: "desc" },
        include: { assignedTo: { select: { id: true, name: true } } },
      },
      internalNotes: {
        orderBy: { createdAt: "desc" },
        include: { createdBy: { select: { id: true, name: true } } },
      },
      auditLog: {
        orderBy: { createdAt: "desc" },
        take: 25,
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  if (!workOrder) notFound();

  if (!canSeeAll) {
    const hasAccess =
      workOrder.createdById === session.user.id ||
      workOrder.engineers.some((e) => e.userId === session.user.id);
    if (!hasAccess) redirect("/workorders");
  }

  const engineers = await prisma.user.findMany({
    where: {
      isActive: true,
      roles: { some: { role: { name: { in: ["ROLE_ENGINEER", "ROLE_ADMIN"] } } } },
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, jobTitle: true },
  });

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "Werkbonnen", href: "/workorders" },
          { label: workOrder.orderNumber },
        ]}
      />
      <div className="page-body">
        <WorkOrderDetailClient
          workOrder={workOrder}
          engineers={engineers}
          currentUserId={session.user.id}
          canManage={canSeeAll}
        />
      </div>
    </div>
  );
}

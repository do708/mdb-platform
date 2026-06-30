import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { LeaveClient } from "./LeaveClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Verlofaanvragen" };

export default async function LeavePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const roles = session.user.roles as UserRole[];
  const canSeeAll = isOffice(roles);

  const [requests, engineers] = await Promise.all([
    prisma.leaveRequest.findMany({
      where: canSeeAll ? {} : { createdById: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        createdBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    }),
    canSeeAll
      ? prisma.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } })
      : Promise.resolve([]),
  ]);

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Verlofaanvragen" }]} />
      <div className="page-body">
        <LeaveClient
          initialRequests={requests}
          engineers={engineers}
          canSeeAll={canSeeAll}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}

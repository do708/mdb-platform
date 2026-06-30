import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { PackingSlipsClient } from "./PackingSlipsClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pakbonnen" };

export default async function PackingSlipsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const roles = session.user.roles as UserRole[];
  const canSeeAll = isOffice(roles);

  const [packingSlips, customers] = await Promise.all([
    prisma.packingSlip.findMany({
      where: canSeeAll ? {} : { createdById: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        customer: { select: { id: true, code: true, displayName: true } },
        createdBy: { select: { id: true, name: true } },
        items: { select: { id: true } },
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
      <TopBar breadcrumbs={[{ label: "Pakbonnen" }]} />
      <div className="page-body">
        <PackingSlipsClient
          initialData={packingSlips}
          customers={customers}
          canSeeAll={canSeeAll}
        />
      </div>
    </div>
  );
}

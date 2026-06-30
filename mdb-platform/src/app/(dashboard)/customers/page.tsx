import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { CustomersClient } from "./CustomersClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Klanten" };

export default async function CustomersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isOffice(session.user.roles as UserRole[])) redirect("/dashboard");

  const customers = await prisma.customer.findMany({
    orderBy: { displayName: "asc" },
    include: {
      profile: { select: { profileType: true } },
      _count: { select: { workOrders: true, packingSlips: true } },
    },
  });

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Klanten" }]} />
      <div className="page-body">
        <CustomersClient initialData={customers} />
      </div>
    </div>
  );
}

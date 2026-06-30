import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { ExpensesClient } from "./ExpensesClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Declaraties" };

export default async function ExpensesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const roles = session.user.roles as UserRole[];
  const canSeeAll = isOffice(roles);

  const expenses = await prisma.expenseClaim.findMany({
    where: canSeeAll ? {} : { createdById: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      createdBy: { select: { id: true, name: true } },
      items: true,
    },
  });

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Declaraties" }]} />
      <div className="page-body">
        <ExpensesClient initialExpenses={expenses} canSeeAll={canSeeAll} currentUserId={session.user.id} />
      </div>
    </div>
  );
}

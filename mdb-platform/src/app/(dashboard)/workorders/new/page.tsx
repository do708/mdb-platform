import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { NewWorkOrderForm } from "./NewWorkOrderForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nieuwe werkbon" };

export default async function NewWorkOrderPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [customers, engineers] = await Promise.all([
    prisma.customer.findMany({
      where: { isActive: true },
      orderBy: { displayName: "asc" },
      include: { profile: true },
    }),
    prisma.user.findMany({
      where: {
        isActive: true,
        roles: { some: { role: { name: { in: ["ROLE_ENGINEER", "ROLE_ADMIN"] } } } },
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, jobTitle: true },
    }),
  ]);

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "Werkbonnen", href: "/workorders" },
          { label: "Nieuwe werkbon" },
        ]}
      />
      <div className="page-body">
        <NewWorkOrderForm
          customers={customers}
          engineers={engineers}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}

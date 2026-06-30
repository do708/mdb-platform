import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { InspectionClient } from "./InspectionClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Werkplekinspectie" };

export default async function InspectionPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const inspections = await prisma.workplaceInspection.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { createdBy: { select: { id: true, name: true } } },
  });

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Werkplekinspectie" }]} />
      <div className="page-body">
        <InspectionClient initialInspections={inspections} currentUserId={session.user.id} />
      </div>
    </div>
  );
}

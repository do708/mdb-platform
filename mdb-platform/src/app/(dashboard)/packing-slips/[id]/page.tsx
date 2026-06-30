import { auth } from "@/lib/auth/config";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { PackingSlipDetailClient } from "./PackingSlipDetailClient";
import type { Metadata } from "next";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const ps = await prisma.packingSlip.findUnique({ where: { id }, select: { slipNumber: true } });
  return { title: ps?.slipNumber ?? "Pakbon" };
}

export default async function PackingSlipDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const packingSlip = await prisma.packingSlip.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, code: true, displayName: true, address: true, city: true } },
      createdBy: { select: { id: true, name: true } },
      items: { orderBy: { sortOrder: "asc" } },
      attachments: { orderBy: { createdAt: "asc" } },
      auditLog: {
        orderBy: { createdAt: "desc" },
        take: 15,
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  if (!packingSlip) notFound();

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "Pakbonnen", href: "/packing-slips" },
          { label: packingSlip.slipNumber },
        ]}
      />
      <div className="page-body">
        <PackingSlipDetailClient packingSlip={packingSlip} currentUserId={session.user.id} />
      </div>
    </div>
  );
}

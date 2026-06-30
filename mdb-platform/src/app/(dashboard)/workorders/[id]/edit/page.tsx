import { auth } from "@/lib/auth/config";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { EditWorkOrderForm } from "./EditWorkOrderForm";
import type { Metadata } from "next";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const wo = await prisma.workOrder.findUnique({ where: { id }, select: { orderNumber: true } });
  return { title: `Bewerken — ${wo?.orderNumber ?? "Werkbon"}` };
}

export default async function EditWorkOrderPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const workOrder = await prisma.workOrder.findUnique({
    where: { id },
    include: {
      customer: { include: { profile: true } },
      engineers: { include: { user: { select: { id: true, name: true } } } },
      hours: true,
      hardware: true,
      materials: true,
    },
  });

  if (!workOrder) notFound();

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
          { label: workOrder.orderNumber, href: `/workorders/${id}` },
          { label: "Bewerken" },
        ]}
      />
      <div className="page-body">
        <EditWorkOrderForm
          workOrder={workOrder}
          customers={customers}
          engineers={engineers}
        />
      </div>
    </div>
  );
}

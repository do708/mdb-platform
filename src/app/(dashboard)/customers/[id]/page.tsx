import { auth } from "@/lib/auth/config";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { CustomerDetailClient } from "./CustomerDetailClient";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = await prisma.customer.findUnique({ where: { id }, select: { displayName: true } });
  return { title: c?.displayName ?? "Klant" };
}

export default async function CustomerDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isOffice(session.user.roles as UserRole[])) redirect("/dashboard");

  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      profile: true,
      workOrders: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true, orderNumber: true, projectName: true,
          status: true, priority: true, scheduledDate: true, createdAt: true,
        },
      },
      packingSlips: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true, slipNumber: true, projectName: true,
          status: true, createdAt: true,
        },
      },
      _count: { select: { workOrders: true, packingSlips: true } },
    },
  });

  if (!customer) notFound();

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "Klanten", href: "/customers" },
          { label: customer.displayName },
        ]}
      />
      <div className="page-body">
        <CustomerDetailClient customer={customer} />
      </div>
    </div>
  );
}

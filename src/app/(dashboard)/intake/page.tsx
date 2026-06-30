import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { IntakeClient } from "./IntakeClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "PLUS Intake" };

export default async function IntakePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const forms = await prisma.intakeForm.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "PLUS Intake" }]} />
      <div className="page-body">
        <IntakeClient initialForms={forms} currentUserId={session.user.id} />
      </div>
    </div>
  );
}

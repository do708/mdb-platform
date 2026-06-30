import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { TasksClient } from "./TasksClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Taken" };

export default async function TasksPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [tasks, engineers] = await Promise.all([
    prisma.task.findMany({
      orderBy: [{ status: "asc" }, { priority: "desc" }, { dueDate: "asc" }],
      include: {
        assignedTo: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        workOrder: { select: { id: true, orderNumber: true } },
      },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Taken" }]} />
      <div className="page-body">
        <TasksClient
          initialTasks={tasks}
          engineers={engineers}
          currentUserId={session.user.id}
        />
      </div>
    </div>
  );
}

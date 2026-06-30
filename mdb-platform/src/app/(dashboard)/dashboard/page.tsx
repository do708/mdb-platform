import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar, PageHeader } from "@/components/layout/TopBar";
import { MDBCard } from "@/components/ui/MDBCard";
import { MDBStatCard } from "@/components/ui/MDBComponents";
import {
  ClipboardList,
  Package,
  CheckSquare,
  Clock,
  AlertCircle,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { formatDate, formatRelative, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { cn } from "@/lib/utils";

async function getDashboardData(userId: string, roles: UserRole[]) {
  const canSeeAll = isOffice(roles);

  const workOrderWhere = canSeeAll
    ? {}
    : {
        OR: [
          { createdById: userId },
          { engineers: { some: { userId } } },
        ],
      };

  const [
    totalWorkOrders,
    openWorkOrders,
    completedThisMonth,
    urgentWorkOrders,
    totalPackingSlips,
    openTasks,
    recentWorkOrders,
    myOpenTasks,
  ] = await Promise.all([
    prisma.workOrder.count({ where: workOrderWhere }),
    prisma.workOrder.count({
      where: {
        ...workOrderWhere,
        status: { in: ["DRAFT", "SUBMITTED", "SCHEDULED", "IN_PROGRESS"] },
      },
    }),
    prisma.workOrder.count({
      where: {
        ...workOrderWhere,
        status: "COMPLETED",
        completedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
    prisma.workOrder.count({
      where: { ...workOrderWhere, priority: "URGENT" },
    }),
    prisma.packingSlip.count(
      canSeeAll ? {} : { where: { createdById: userId } }
    ),
    prisma.task.count({
      where: {
        assignedToId: userId,
        status: { notIn: ["DONE", "CANCELLED"] },
      },
    }),
    prisma.workOrder.findMany({
      where: workOrderWhere,
      orderBy: { updatedAt: "desc" },
      take: 8,
      include: {
        customer: { select: { code: true, displayName: true } },
        engineers: {
          take: 1,
          include: { user: { select: { name: true } } },
        },
      },
    }),
    prisma.task.findMany({
      where: {
        assignedToId: userId,
        status: { notIn: ["DONE", "CANCELLED"] },
      },
      orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
      take: 5,
    }),
  ]);

  return {
    totalWorkOrders,
    openWorkOrders,
    completedThisMonth,
    urgentWorkOrders,
    totalPackingSlips,
    openTasks,
    recentWorkOrders,
    myOpenTasks,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getDashboardData(
    session.user.id,
    session.user.roles as UserRole[]
  );
  const canSeeAll = isOffice(session.user.roles as UserRole[]);

  return (
    <div>
      <TopBar
        breadcrumbs={[{ label: "Dashboard" }]}
      />

      <div className="page-body">
        <PageHeader
          title={`Goedendag, ${session.user.name?.split(" ")[0] ?? "gebruiker"}`}
          description={
            canSeeAll
              ? "Overzicht van alle actieve werkbonnen en activiteiten"
              : "Uw persoonlijk overzicht"
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <MDBStatCard
            label="Open werkbonnen"
            value={data.openWorkOrders}
            icon={<ClipboardList />}
            color="blue"
          />
          <MDBStatCard
            label="Voltooid deze maand"
            value={data.completedThisMonth}
            icon={<TrendingUp />}
            color="green"
          />
          <MDBStatCard
            label="Pakbonnen"
            value={data.totalPackingSlips}
            icon={<Package />}
            color="purple"
          />
          <MDBStatCard
            label="Openstaande taken"
            value={data.openTasks}
            icon={<CheckSquare />}
            color={data.openTasks > 5 ? "orange" : "blue"}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Recent Work Orders */}
          <MDBCard padding="none" className="xl:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {canSeeAll ? "Recente werkbonnen" : "Mijn werkbonnen"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Laatste activiteit
                </p>
              </div>
              <a
                href="/workorders"
                className="text-xs font-medium text-mdb-600 hover:text-mdb-700"
              >
                Alle werkbonnen →
              </a>
            </div>
            <div className="divide-y divide-slate-100">
              {data.recentWorkOrders.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-slate-400">
                  Geen werkbonnen gevonden
                </div>
              ) : (
                data.recentWorkOrders.map((wo) => (
                  <a
                    key={wo.id}
                    href={`/workorders/${wo.id}`}
                    className="flex items-center gap-4 px-6 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-xs font-bold text-navy-700">
                      {wo.customer.code}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-900 truncate">
                          {wo.orderNumber}
                        </span>
                        <MDBBadge
                          className={cn(
                            "shrink-0",
                            STATUS_COLORS[wo.status] ?? "bg-slate-100 text-slate-700"
                          )}
                        >
                          {STATUS_LABELS[wo.status] ?? wo.status}
                        </MDBBadge>
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {wo.projectName} · {wo.customer.displayName}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xs text-slate-400">
                        {formatRelative(wo.updatedAt)}
                      </div>
                      {wo.scheduledDate && (
                        <div className="text-xs text-slate-400 flex items-center gap-1 justify-end mt-0.5">
                          <Calendar className="h-3 w-3" />
                          {formatDate(wo.scheduledDate)}
                        </div>
                      )}
                    </div>
                  </a>
                ))
              )}
            </div>
          </MDBCard>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            {/* My Tasks */}
            <MDBCard padding="none">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h2 className="text-base font-semibold text-slate-900">Mijn taken</h2>
                <a
                  href="/tasks"
                  className="text-xs font-medium text-mdb-600 hover:text-mdb-700"
                >
                  Alle taken →
                </a>
              </div>
              <div className="divide-y divide-slate-100">
                {data.myOpenTasks.length === 0 ? (
                  <div className="px-5 py-8 text-center text-sm text-slate-400">
                    Geen openstaande taken
                  </div>
                ) : (
                  data.myOpenTasks.map((task) => (
                    <div key={task.id} className="flex items-start gap-3 px-5 py-3">
                      <div
                        className={cn(
                          "mt-0.5 h-2 w-2 shrink-0 rounded-full",
                          task.priority === "URGENT" ? "bg-danger-500" :
                          task.priority === "HIGH" ? "bg-warning-500" :
                          "bg-slate-300"
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {task.title}
                        </p>
                        {task.dueDate && (
                          <p className={cn(
                            "text-xs mt-0.5 flex items-center gap-1",
                            new Date(task.dueDate) < new Date()
                              ? "text-danger-600"
                              : "text-slate-400"
                          )}>
                            <Clock className="h-3 w-3" />
                            {formatDate(task.dueDate)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </MDBCard>

            {/* Alerts */}
            {data.urgentWorkOrders > 0 && (
              <div className="flex items-center gap-3 rounded-xl border border-danger-200 bg-danger-50 px-4 py-3">
                <AlertCircle className="h-5 w-5 text-danger-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-danger-800">
                    {data.urgentWorkOrders} urgente{" "}
                    {data.urgentWorkOrders === 1 ? "werkbon" : "werkbonnen"}
                  </p>
                  <p className="text-xs text-danger-600">Directe aandacht vereist</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

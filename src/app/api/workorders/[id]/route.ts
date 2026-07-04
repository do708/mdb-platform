import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { updateWorkOrderSchema } from "@/lib/validations/workorder";
import { createAuditLog } from "@/lib/db/audit";
import { isOffice, isAdmin } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const { id } = await params;
    const roles = session.user.roles as UserRole[];
    const canSeeAll = isOffice(roles);

    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
      include: {
        customer: {
          include: { profile: true },
        },
        createdBy: { select: { id: true, name: true, email: true } },
        engineers: {
          include: {
            user: { select: { id: true, name: true, email: true, jobTitle: true } },
          },
        },
        hours: { orderBy: { date: "asc" } },
        hardware: { orderBy: { createdAt: "asc" } },
        materials: { orderBy: { createdAt: "asc" } },
        attachments: { orderBy: { createdAt: "asc" } },
        photos: { orderBy: { sortOrder: "asc" } },
        tasks: {
          where: { status: { notIn: ["DONE", "CANCELLED"] } },
          orderBy: { createdAt: "desc" },
          include: { assignedTo: { select: { id: true, name: true } } },
        },
        internalNotes: {
          orderBy: { createdAt: "desc" },
          include: { createdBy: { select: { id: true, name: true } } },
        },
        auditLog: {
          orderBy: { createdAt: "desc" },
          take: 20,
          include: { user: { select: { id: true, name: true } } },
        },
        revisions: {
          orderBy: { revisionNumber: "asc" },
          select: { id: true, orderNumber: true, revisionNumber: true, createdAt: true },
        },
      },
    });

    if (!workOrder) {
      return NextResponse.json({ success: false, error: "Werkbon niet gevonden" }, { status: 404 });
    }

    // Access check for engineers
    if (!canSeeAll) {
      const hasAccess =
        workOrder.createdById === session.user.id ||
        workOrder.engineers.some((e) => e.userId === session.user.id);

      if (!hasAccess) {
        return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });
      }
    }

    return NextResponse.json({ success: true, data: workOrder });
  } catch (error) {
    console.error("GET /api/workorders/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateWorkOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.workOrder.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Werkbon niet gevonden" }, { status: 404 });
    }

    const data = parsed.data;
    const roles = session.user.roles as UserRole[];

    // Status transition validation
    if (data.status) {
      const ADMIN_ONLY_STATUSES = ["APPROVED", "INVOICED"];
      if (ADMIN_ONLY_STATUSES.includes(data.status) && !isOffice(roles)) {
        return NextResponse.json(
          { success: false, error: "Onvoldoende rechten voor deze statuswijziging" },
          { status: 403 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Update engineers if provided
      if (data.engineerIds !== undefined) {
        await tx.workOrderEngineer.deleteMany({ where: { workOrderId: id } });
        if (data.engineerIds.length > 0) {
          await tx.workOrderEngineer.createMany({
            data: data.engineerIds.map((userId, i) => ({
              workOrderId: id,
              userId,
              isPrimary: i === 0,
            })),
          });
        }
      }

      // Update hours if provided
      if (data.hours !== undefined) {
        await tx.workOrderHours.deleteMany({ where: { workOrderId: id } });
        if (data.hours.length > 0) {
          await tx.workOrderHours.createMany({
            data: data.hours.map((h) => ({
              workOrderId: id,
              date: new Date(h.date),
              startTime: h.startTime,
              endTime: h.endTime,
              hoursWorked: h.hoursWorked,
              travelTime: h.travelTime,
              kilometers: h.kilometers,
              hotel: h.hotel,
              hotelCost: h.hotelCost,
              notes: h.notes,
              engineerId: h.engineerId,
            })),
          });
        }
      }

      // Update hardware
      if (data.hardware !== undefined) {
        await tx.workOrderHardware.deleteMany({ where: { workOrderId: id } });
        if (data.hardware.length > 0) {
          await tx.workOrderHardware.createMany({
            data: data.hardware.map((hw) => ({
              workOrderId: id,
              name: hw.name,
              brand: hw.brand,
              model: hw.model,
              serialNumber: hw.serialNumber,
              quantity: hw.quantity,
              location: hw.location,
              notes: hw.notes,
              isInstalled: hw.isInstalled,
              isReplaced: hw.isReplaced,
            })),
          });
        }
      }

      // Update materials
      if (data.materials !== undefined) {
        await tx.workOrderMaterial.deleteMany({ where: { workOrderId: id } });
        if (data.materials.length > 0) {
          await tx.workOrderMaterial.createMany({
            data: data.materials.map((m) => ({
              workOrderId: id,
              name: m.name,
              articleCode: m.articleCode,
              quantity: m.quantity,
              unit: m.unit,
              notes: m.notes,
              fromStock: m.fromStock,
            })),
          });
        }
      }

      // Update main record
      const completedAt =
        data.status === "COMPLETED" && !existing.completedAt ? new Date() : existing.completedAt;

      const wo = await tx.workOrder.update({
        where: { id },
        data: {
          ...(data.projectName && { projectName: data.projectName }),
          ...(data.projectLocation !== undefined && { projectLocation: data.projectLocation }),
          ...(data.projectAddress !== undefined && { projectAddress: data.projectAddress }),
          ...(data.projectCity !== undefined && { projectCity: data.projectCity }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.scheduledDate !== undefined && {
            scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
          }),
          ...(data.contactName !== undefined && { contactName: data.contactName }),
          ...(data.contactPhone !== undefined && { contactPhone: data.contactPhone }),
          ...(data.contactEmail !== undefined && { contactEmail: data.contactEmail || null }),
          ...(data.priority && { priority: data.priority }),
          ...(data.status && { status: data.status }),
          ...(data.formData !== undefined && { formData: data.formData as object }),
          ...(data.hasExtraWork !== undefined && { hasExtraWork: data.hasExtraWork }),
          ...(data.extraWorkDescription !== undefined && {
            extraWorkDescription: data.extraWorkDescription,
          }),
          ...(data.clientSignature !== undefined && { clientSignature: data.clientSignature }),
          ...(data.engineerSignature !== undefined && { engineerSignature: data.engineerSignature }),
          ...(data.clientSignature && !existing.signedAt && { signedAt: new Date() }),
          completedAt,
          lastSavedAt: new Date(),
        },
      });

      return wo;
    });

    await createAuditLog({
      userId: session.user.id,
      action: "UPDATE",
      entityType: "WorkOrder",
      entityId: id,
      workOrderId: id,
      description: data.status
        ? `Status gewijzigd naar ${data.status}`
        : "Werkbon bijgewerkt",
      oldData: { status: existing.status },
      newData: { status: data.status ?? existing.status },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/workorders/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.workOrder.findUnique({
      where: { id },
      select: { orderNumber: true, createdById: true },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Werkbon niet gevonden" }, { status: 404 });
    }

    // Admins/office mogen alles verwijderen, engineers alleen hun eigen werkbonnen
    const roles = session.user.roles as UserRole[];
    const isAdminOrOffice = isAdmin(roles) || isOffice(roles);
    const isOwnWorkOrder = existing.createdById === session.user.id;
    if (!isAdminOrOffice && !isOwnWorkOrder) {
      return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });
    }

    await prisma.workOrder.delete({ where: { id } });

    await createAuditLog({
      userId: session.user.id,
      action: "DELETE",
      entityType: "WorkOrder",
      entityId: id,
      description: `Werkbon ${existing.orderNumber} verwijderd`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/workorders/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

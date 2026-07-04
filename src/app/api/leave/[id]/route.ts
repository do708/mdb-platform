import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { isOffice } from "@/lib/auth/permissions";
import { createAuditLog } from "@/lib/db/audit";
import { z } from "zod";
import type { UserRole } from "@/types/auth";

interface RouteParams { params: Promise<{ id: string }> }

const updateSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "CANCELLED"]),
  rejectedReason: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const roles = session.user.roles as UserRole[];

    // Only office/admin can approve/reject, anyone can cancel their own
    if (parsed.data.status !== "CANCELLED" && !isOffice(roles)) {
      return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });
    }

    const existing = await prisma.leaveRequest.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: "Niet gevonden" }, { status: 404 });

    if (parsed.data.status === "CANCELLED" && existing.createdById !== session.user.id && !isOffice(roles)) {
      return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.status === "APPROVED" && { approvedById: session.user.id, approvedAt: new Date() }),
        ...(parsed.data.rejectedReason && { rejectedReason: parsed.data.rejectedReason }),
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    });

    await createAuditLog({
      userId: session.user.id,
      action: "UPDATE",
      entityType: "LeaveRequest",
      entityId: id,
      leaveId: id,
      description: `Verlofaanvraag ${parsed.data.status.toLowerCase()}`,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/leave/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;

    const existing = await prisma.leaveRequest.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: "Niet gevonden" }, { status: 404 });

    await prisma.leaveRequest.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/leave/[id]:", error);
    return NextResponse.json({ success: false, error: "Serverfout" }, { status: 500 });
  }
}

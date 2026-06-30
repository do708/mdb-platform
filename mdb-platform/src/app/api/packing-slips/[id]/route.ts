import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { createAuditLog } from "@/lib/db/audit";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string }> }

const updateSchema = z.object({
  status: z.enum(["DRAFT", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  projectName: z.string().optional(),
  deliveryDate: z.string().nullable().optional(),
  deliveryAddress: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const slip = await prisma.packingSlip.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: { select: { id: true, name: true } },
        items: { orderBy: { sortOrder: "asc" } },
        attachments: true,
      },
    });

    if (!slip) return NextResponse.json({ success: false, error: "Niet gevonden" }, { status: 404 });
    return NextResponse.json({ success: true, data: slip });
  } catch (error) {
    console.error("GET /api/packing-slips/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const updated = await prisma.packingSlip.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.deliveryDate !== undefined && {
          deliveryDate: parsed.data.deliveryDate ? new Date(parsed.data.deliveryDate) : null,
        }),
      },
    });

    await createAuditLog({
      userId: session.user.id,
      action: "UPDATE",
      entityType: "PackingSlip",
      entityId: id,
      packingSlipId: id,
      description: parsed.data.status ? `Status gewijzigd naar ${parsed.data.status}` : "Pakbon bijgewerkt",
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/packing-slips/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    await prisma.packingSlip.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/packing-slips/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

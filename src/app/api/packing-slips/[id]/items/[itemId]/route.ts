import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string; itemId: string }> }

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  articleCode: z.string().optional(),
  quantity: z.number().min(0).optional(),
  unit: z.string().optional(),
  serialNumber: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  isChecked: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { itemId } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const item = await prisma.packingSlipItem.update({
      where: { id: itemId },
      data: parsed.data,
    });

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error("PATCH /api/packing-slips/[id]/items/[itemId]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { itemId } = await params;
    await prisma.packingSlipItem.delete({ where: { id: itemId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/packing-slips/[id]/items/[itemId]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

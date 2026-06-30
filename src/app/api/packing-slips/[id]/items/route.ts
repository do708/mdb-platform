import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string }> }

const createItemSchema = z.object({
  name: z.string().min(1),
  articleCode: z.string().optional(),
  quantity: z.number().min(0),
  unit: z.string().default("pcs"),
  serialNumber: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const items = await prisma.packingSlipItem.findMany({
      where: { packingSlipId: id },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("GET /api/packing-slips/[id]/items:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();
    const parsed = createItemSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    // Get max sort order
    const maxOrder = await prisma.packingSlipItem.aggregate({
      where: { packingSlipId: id },
      _max: { sortOrder: true },
    });

    const item = await prisma.packingSlipItem.create({
      data: {
        packingSlipId: id,
        name: parsed.data.name,
        articleCode: parsed.data.articleCode,
        quantity: parsed.data.quantity,
        unit: parsed.data.unit,
        serialNumber: parsed.data.serialNumber,
        notes: parsed.data.notes,
        sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
      },
    });

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error("POST /api/packing-slips/[id]/items:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

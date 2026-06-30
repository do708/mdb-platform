import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { getPackingSlipNumber } from "@/lib/db/sequences";
import { createAuditLog } from "@/lib/db/audit";
import { z } from "zod";

const createSchema = z.object({
  customerId: z.string().min(1, "Klant is verplicht"),
  projectName: z.string().min(1, "Projectnaam is verplicht"),
  projectNumber: z.string().optional(),
  deliveryDate: z.string().optional(),
  deliveryAddress: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    name: z.string().min(1),
    articleCode: z.string().optional(),
    quantity: z.number().min(0),
    unit: z.string().default("pcs"),
    serialNumber: z.string().optional(),
    notes: z.string().optional(),
  })).default([]),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("customerId");
    const status = searchParams.get("status");

    const slips = await prisma.packingSlip.findMany({
      where: {
        ...(customerId ? { customerId } : {}),
        ...(status ? { status: status as string } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        customer: { select: { id: true, code: true, displayName: true } },
        createdBy: { select: { id: true, name: true } },
        items: true,
      },
    });

    return NextResponse.json({ success: true, data: slips });
  } catch (error) {
    console.error("GET /api/packing-slips:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const { customerId, projectName, projectNumber, deliveryDate, deliveryAddress, notes, items } = parsed.data;

    const customer = await prisma.customer.findUnique({ where: { id: customerId }, select: { code: true } });
    if (!customer) return NextResponse.json({ success: false, error: "Klant niet gevonden" }, { status: 404 });

    const slipNumber = await getPackingSlipNumber(customer.code);

    const slip = await prisma.$transaction(async (tx) => {
      const s = await tx.packingSlip.create({
        data: {
          slipNumber,
          customerId,
          createdById: session.user.id,
          status: "DRAFT",
          projectName,
          projectNumber,
          deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
          deliveryAddress,
          notes,
        },
      });

      if (items.length > 0) {
        await tx.packingSlipItem.createMany({
          data: items.map((item, i) => ({
            packingSlipId: s.id,
            name: item.name,
            articleCode: item.articleCode,
            quantity: item.quantity,
            unit: item.unit,
            serialNumber: item.serialNumber,
            notes: item.notes,
            sortOrder: i,
          })),
        });
      }

      return s;
    });

    await createAuditLog({
      userId: session.user.id,
      action: "CREATE",
      entityType: "PackingSlip",
      entityId: slip.id,
      packingSlipId: slip.id,
      description: `Pakbon ${slipNumber} aangemaakt`,
    });

    return NextResponse.json({ success: true, data: slip }, { status: 201 });
  } catch (error) {
    console.error("POST /api/packing-slips:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

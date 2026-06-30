import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { getIntakeNumber } from "@/lib/db/sequences";
import { z } from "zod";

const createSchema = z.object({
  formType: z.string().min(1),
  siteName: z.string().min(1),
  siteAddress: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
  formData: z.record(z.unknown()).default({}),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const forms = await prisma.intakeForm.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: forms });
  } catch (error) {
    console.error("GET /api/intake:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const formNumber = await getIntakeNumber();

    const form = await prisma.intakeForm.create({
      data: {
        formNumber,
        createdById: session.user.id,
        status: "DRAFT",
        formType: parsed.data.formType,
        siteName: parsed.data.siteName,
        siteAddress: parsed.data.siteAddress,
        contactName: parsed.data.contactName,
        contactPhone: parsed.data.contactPhone,
        notes: parsed.data.notes,
        formData: parsed.data.formData as object,
      },
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: form }, { status: 201 });
  } catch (error) {
    console.error("POST /api/intake:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

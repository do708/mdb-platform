import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { getInspectionNumber } from "@/lib/db/sequences";
import { z } from "zod";

export const maxDuration = 30;
export const dynamic = "force-dynamic";

const createSchema = z.object({
  location: z.string().min(1),
  department: z.string().optional(),
  inspectorName: z.string().optional(),
  inspectionDate: z.string().optional(),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("LOW"),
  formData: z.record(z.unknown()).default({}),
  findings: z.string().optional(),
  actions: z.string().optional(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const inspections = await prisma.workplaceInspection.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: inspections });
  } catch (error) {
    console.error("GET /api/inspection:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const formNumber = await getInspectionNumber();

    const inspection = await prisma.workplaceInspection.create({
      data: {
        formNumber,
        createdById: session.user.id,
        status: "DRAFT",
        location: parsed.data.location,
        department: parsed.data.department,
        inspectorName: parsed.data.inspectorName,
        inspectionDate: parsed.data.inspectionDate ? new Date(parsed.data.inspectionDate) : new Date(),
        riskLevel: parsed.data.riskLevel,
        formData: parsed.data.formData as object,
        findings: parsed.data.findings,
        actions: parsed.data.actions,
      },
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: inspection }, { status: 201 });
  } catch (error) {
    console.error("POST /api/inspection:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

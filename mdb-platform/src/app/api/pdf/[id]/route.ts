import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { generateWorkOrderPDF } from "@/lib/pdf/generateWorkOrderPDF";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const { id } = await params;

    const workOrder = await prisma.workOrder.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            displayName: true,
            address: true,
            city: true,
            phone: true,
            email: true,
          },
        },
        createdBy: { select: { name: true } },
        engineers: {
          include: { user: { select: { name: true } } },
          orderBy: { isPrimary: "desc" },
        },
        hours: { orderBy: { date: "asc" } },
        hardware: true,
        materials: true,
      },
    });

    if (!workOrder) {
      return NextResponse.json({ success: false, error: "Werkbon niet gevonden" }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const pdfBuffer = await generateWorkOrderPDF(
      {
        orderNumber: workOrder.orderNumber,
        projectName: workOrder.projectName,
        projectLocation: workOrder.projectLocation,
        projectAddress: workOrder.projectAddress,
        projectCity: workOrder.projectCity,
        description: workOrder.description,
        scheduledDate: workOrder.scheduledDate,
        completedAt: workOrder.completedAt,
        status: workOrder.status,
        contactName: workOrder.contactName,
        contactPhone: workOrder.contactPhone,
        contactEmail: workOrder.contactEmail,
        clientSignature: workOrder.clientSignature,
        engineerSignature: workOrder.engineerSignature,
        signedAt: workOrder.signedAt,
        hasExtraWork: workOrder.hasExtraWork,
        extraWorkDescription: workOrder.extraWorkDescription,
        customer: workOrder.customer,
        createdBy: workOrder.createdBy,
        engineers: workOrder.engineers,
        hours: workOrder.hours.map((h) => ({
          date: h.date,
          hoursWorked: Number(h.hoursWorked),
          travelTime: Number(h.travelTime),
          kilometers: Number(h.kilometers),
          hotel: h.hotel,
          notes: h.notes,
        })),
        hardware: workOrder.hardware,
        materials: workOrder.materials.map((m) => ({
          name: m.name,
          articleCode: m.articleCode,
          quantity: Number(m.quantity),
          unit: m.unit,
        })),
        createdAt: workOrder.createdAt,
      },
      appUrl
    );

    const filename = `${workOrder.orderNumber}-${workOrder.projectName.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`;

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch (error) {
    console.error("POST /api/pdf/[id]:", error);
    return NextResponse.json(
      { success: false, error: "PDF genereren mislukt" },
      { status: 500 }
    );
  }
}

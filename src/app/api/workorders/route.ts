import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { createWorkOrderSchema } from "@/lib/validations/workorder";
import { getWorkOrderNumber } from "@/lib/db/sequences";
import { createAuditLog } from "@/lib/db/audit";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const roles = session.user.roles as UserRole[];
    const canSeeAll = isOffice(roles);

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = Math.min(parseInt(searchParams.get("pageSize") ?? "25"), 100);
    const status = searchParams.get("status");
    const customerId = searchParams.get("customerId");
    const search = searchParams.get("search");

    const where = {
      ...(canSeeAll
        ? {}
        : {
            OR: [
              { createdById: session.user.id },
              { engineers: { some: { userId: session.user.id } } },
            ],
          }),
      ...(status ? { status: status as string } : {}),
      ...(customerId ? { customerId } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: "insensitive" as const } },
              { projectName: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.workOrder.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          customer: { select: { id: true, code: true, displayName: true } },
          createdBy: { select: { id: true, name: true } },
          engineers: {
            include: { user: { select: { id: true, name: true } } },
          },
        },
      }),
      prisma.workOrder.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error("GET /api/workorders:", error);
    return NextResponse.json(
      { success: false, error: "Interne serverfout" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createWorkOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validatiefout",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Get customer to determine prefix
    const customer = await prisma.customer.findUnique({
      where: { id: data.customerId },
      select: { code: true },
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, error: "Klant niet gevonden" },
        { status: 404 }
      );
    }

    const orderNumber = await getWorkOrderNumber(customer.code);

    const workOrder = await prisma.$transaction(async (tx) => {
      const wo = await tx.workOrder.create({
        data: {
          orderNumber,
          customerId: data.customerId,
          createdById: session.user.id,
          status: "DRAFT",
          priority: data.priority,
          projectName: data.projectName,
          projectLocation: data.projectLocation,
          projectAddress: data.projectAddress,
          projectCity: data.projectCity,
          description: data.description,
          scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : undefined,
          contactName: data.contactName,
          contactPhone: data.contactPhone,
          contactEmail: data.contactEmail || undefined,
          formData: data.formData as object,
          hasExtraWork: data.hasExtraWork,
          extraWorkDescription: data.extraWorkDescription,
          isDraft: true,
        },
      });

      // Assign engineers
      if (data.engineerIds.length > 0) {
        await tx.workOrderEngineer.createMany({
          data: data.engineerIds.map((userId, i) => ({
            workOrderId: wo.id,
            userId,
            isPrimary: i === 0,
          })),
        });
      }

      // Create hours entries
      if (data.hours.length > 0) {
        await tx.workOrderHours.createMany({
          data: data.hours.map((h) => ({
            workOrderId: wo.id,
            date: h.date ? new Date(h.date) : new Date(),
            startTime: h.startTime || null,
            endTime: h.endTime || null,
            hoursWorked: h.hoursWorked ?? 0,
            travelTime: h.travelTime ?? 0,
            kilometers: h.kilometers ?? 0,
            hotel: h.hotel ?? false,
            hotelCost: h.hotelCost ?? null,
            betaaldParkeren: h.betaaldParkeren ?? false,
            parkerenBedrag: h.parkerenBedrag ?? null,
            notes: h.notes || null,
            engineerId: h.engineerId || null,
          })),
        });
      }

      // Create hardware entries
      if (data.hardware.length > 0) {
        await tx.workOrderHardware.createMany({
          data: data.hardware.map((hw) => ({
            workOrderId: wo.id,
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

      // Create materials
      if (data.materials.length > 0) {
        await tx.workOrderMaterial.createMany({
          data: data.materials.map((m) => ({
            workOrderId: wo.id,
            name: m.name,
            articleCode: m.articleCode,
            quantity: m.quantity,
            unit: m.unit,
            notes: m.notes,
            fromStock: m.fromStock,
          })),
        });
      }

      return wo;
    });

    await createAuditLog({
      userId: session.user.id,
      action: "CREATE",
      entityType: "WorkOrder",
      entityId: workOrder.id,
      workOrderId: workOrder.id,
      description: `Werkbon ${orderNumber} aangemaakt`,
      newData: { orderNumber, customerId: data.customerId },
    });

    return NextResponse.json(
      { success: true, data: workOrder },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/workorders:", error);
    return NextResponse.json(
      { success: false, error: "Interne serverfout" },
      { status: 500 }
    );
  }
}

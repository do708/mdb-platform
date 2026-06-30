import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { isOffice, isAdmin } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string }> }

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  displayName: z.string().min(1).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().optional(),
  vatNumber: z.string().optional(),
  kvkNumber: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        profile: true,
        workOrders: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: { id: true, orderNumber: true, projectName: true, status: true, createdAt: true },
        },
        packingSlips: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: { id: true, slipNumber: true, projectName: true, status: true, createdAt: true },
        },
        _count: { select: { workOrders: true, packingSlips: true } },
      },
    });

    if (!customer) return NextResponse.json({ success: false, error: "Klant niet gevonden" }, { status: 404 });
    return NextResponse.json({ success: true, data: customer });
  } catch (error) {
    console.error("GET /api/customers/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isOffice(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...parsed.data,
        email: parsed.data.email || undefined,
        contactEmail: parsed.data.contactEmail || undefined,
      },
    });

    return NextResponse.json({ success: true, data: customer });
  } catch (error) {
    console.error("PATCH /api/customers/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isAdmin(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const { id } = await params;
    await prisma.customer.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/customers/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

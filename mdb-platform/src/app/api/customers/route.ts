import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { isOffice } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1).max(10),
  displayName: z.string().min(1),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().default("NL"),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().optional(),
  vatNumber: z.string().optional(),
  kvkNumber: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const active = searchParams.get("active");

    const customers = await prisma.customer.findMany({
      where: {
        ...(active !== null ? { isActive: active === "true" } : {}),
        ...(search ? {
          OR: [
            { displayName: { contains: search, mode: "insensitive" } },
            { code: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
      orderBy: { displayName: "asc" },
      include: {
        profile: { select: { profileType: true, requiresSignature: true } },
        _count: { select: { workOrders: true, packingSlips: true } },
      },
    });

    return NextResponse.json({ success: true, data: customers });
  } catch (error) {
    console.error("GET /api/customers:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isOffice(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const existing = await prisma.customer.findUnique({ where: { code: parsed.data.code } });
    if (existing) return NextResponse.json({ success: false, error: "Klantcode is al in gebruik" }, { status: 409 });

    const customer = await prisma.customer.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || undefined,
        contactEmail: parsed.data.contactEmail || undefined,
      },
    });

    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (error) {
    console.error("POST /api/customers:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

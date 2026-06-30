import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { isAdmin } from "@/lib/auth/permissions";
import { createAuditLog } from "@/lib/db/audit";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { UserRole } from "@/types/auth";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  jobTitle: z.string().optional(),
  phone: z.string().optional(),
  roleIds: z.array(z.string()).min(1),
  isActive: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const roleFilter = searchParams.get("role");

    const users = await prisma.user.findMany({
      where: roleFilter
        ? { roles: { some: { role: { name: roleFilter } } } }
        : undefined,
      orderBy: { name: "asc" },
      include: {
        roles: { include: { role: true } },
      },
    });

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    console.error("GET /api/users:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isAdmin(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const { name, email, password, jobTitle, phone, roleIds, isActive } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ success: false, error: "E-mailadres is al in gebruik" }, { status: 409 });

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: { name, email, password: hashedPassword, jobTitle, phone, isActive },
      });
      await tx.userRole.createMany({
        data: roleIds.map((roleId) => ({ userId: u.id, roleId })),
      });
      return u;
    });

    await createAuditLog({
      userId: session.user.id,
      action: "CREATE",
      entityType: "User",
      entityId: user.id,
      description: `Gebruiker ${email} aangemaakt`,
    });

    return NextResponse.json({ success: true, data: { id: user.id, email: user.email, name: user.name } }, { status: 201 });
  } catch (error) {
    console.error("POST /api/users:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

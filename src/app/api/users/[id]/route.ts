import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { isAdmin } from "@/lib/auth/permissions";
import { createAuditLog } from "@/lib/db/audit";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { UserRole } from "@/types/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional().or(z.literal("")),
  jobTitle: z.string().optional(),
  phone: z.string().optional(),
  roleIds: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const roles = session.user.roles as UserRole[];
    const { id } = await params;
    const isSelf = session.user.id === id;

    if (!isAdmin(roles) && !isSelf) {
      return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const data = parsed.data;

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.jobTitle !== undefined) updateData.jobTitle = data.jobTitle;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.isActive !== undefined && isAdmin(roles)) updateData.isActive = data.isActive;
    if (data.password) updateData.password = await bcrypt.hash(data.password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({ where: { id }, data: updateData });

      if (data.roleIds && isAdmin(roles)) {
        await tx.userRole.deleteMany({ where: { userId: id } });
        await tx.userRole.createMany({
          data: data.roleIds.map((roleId) => ({ userId: id, roleId })),
        });
      }

      return u;
    });

    await createAuditLog({
      userId: session.user.id,
      action: "UPDATE",
      entityType: "User",
      entityId: id,
      description: `Gebruiker ${user.email} bijgewerkt`,
    });

    return NextResponse.json({ success: true, data: { id: user.id } });
  } catch (error) {
    console.error("PATCH /api/users/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isAdmin(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const { id } = await params;
    if (id === session.user.id) return NextResponse.json({ success: false, error: "U kunt uzelf niet verwijderen" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { id }, select: { email: true } });
    if (!user) return NextResponse.json({ success: false, error: "Gebruiker niet gevonden" }, { status: 404 });

    // Verwijder gerelateerde records eerst
    await prisma.$transaction([
      prisma.userRole.deleteMany({ where: { userId: id } }),
      prisma.session.deleteMany({ where: { userId: id } }),
      prisma.workOrderEngineer.deleteMany({ where: { engineerId: id } }),
      prisma.user.delete({ where: { id } }),
    ]);

    await createAuditLog({
      userId: session.user.id,
      action: "DELETE",
      entityType: "User",
      entityId: id,
      description: `Gebruiker ${user.email} verwijderd`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/users/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

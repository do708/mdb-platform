import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { isAdmin } from "@/lib/auth/permissions";
import { z } from "zod";
import type { UserRole } from "@/types/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const settings = await prisma.setting.findMany({ orderBy: [{ group: "asc" }, { key: "asc" }] });
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error("GET /api/settings:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isAdmin(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const body = await req.json();
    const parsed = z.object({ key: z.string(), value: z.string() }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const setting = await prisma.setting.update({
      where: { key: parsed.data.key },
      data: { value: parsed.data.value },
    });

    return NextResponse.json({ success: true, data: setting });
  } catch (error) {
    console.error("PATCH /api/settings:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });
    if (!isAdmin(session.user.roles as UserRole[])) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    const body = await req.json();
    const updates = z.array(z.object({ key: z.string(), value: z.string() })).safeParse(body);
    if (!updates.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const results = await Promise.all(
      updates.data.map((u) =>
        prisma.setting.upsert({
          where: { key: u.key },
          update: { value: u.value },
          create: { key: u.key, value: u.value },
        })
      )
    );

    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    console.error("PUT /api/settings:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

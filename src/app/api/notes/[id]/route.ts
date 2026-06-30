import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string }> }

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  isPinned: z.boolean().optional(),
  isPrivate: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
});

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const note = await prisma.internalNote.update({
      where: { id },
      data: parsed.data,
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: note });
  } catch (error) {
    console.error("PATCH /api/notes/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;
    const note = await prisma.internalNote.findUnique({ where: { id }, select: { createdById: true } });
    if (!note) return NextResponse.json({ success: false, error: "Niet gevonden" }, { status: 404 });
    if (note.createdById !== session.user.id) return NextResponse.json({ success: false, error: "Geen toegang" }, { status: 403 });

    await prisma.internalNote.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/notes/[id]:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

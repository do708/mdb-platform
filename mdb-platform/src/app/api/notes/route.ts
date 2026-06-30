import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  isPinned: z.boolean().default(false),
  isPrivate: z.boolean().default(false),
  workOrderId: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workOrderId = searchParams.get("workOrderId");

    const notes = await prisma.internalNote.findMany({
      where: {
        ...(workOrderId ? { workOrderId } : {}),
        OR: [{ isPrivate: false }, { createdById: session.user.id }],
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: notes });
  } catch (error) {
    console.error("GET /api/notes:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout" }, { status: 400 });

    const note = await prisma.internalNote.create({
      data: { ...parsed.data, createdById: session.user.id },
      include: { createdBy: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ success: true, data: note }, { status: 201 });
  } catch (error) {
    console.error("POST /api/notes:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

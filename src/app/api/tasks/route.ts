import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  assignedToId: z.string().optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  dueDate: z.string().optional(),
  workOrderId: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const assignedToId = searchParams.get("assignedToId");
    const workOrderId = searchParams.get("workOrderId");
    const status = searchParams.get("status");

    const tasks = await prisma.task.findMany({
      where: {
        ...(assignedToId ? { assignedToId } : {}),
        ...(workOrderId ? { workOrderId } : {}),
        ...(status ? { status: status as string } : {}),
      },
      orderBy: [{ status: "asc" }, { priority: "desc" }, { dueDate: "asc" }],
      include: {
        assignedTo: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        workOrder: { select: { id: true, orderNumber: true } },
      },
    });

    return NextResponse.json({ success: true, data: tasks });
  } catch (error) {
    console.error("GET /api/tasks:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Validatiefout", details: parsed.error.flatten().fieldErrors }, { status: 400 });

    const task = await prisma.task.create({
      data: {
        ...parsed.data,
        createdById: session.user.id,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
        status: "TODO",
      },
      include: {
        assignedTo: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        workOrder: { select: { id: true, orderNumber: true } },
      },
    });

    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

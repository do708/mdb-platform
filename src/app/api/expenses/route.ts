import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { getExpenseNumber } from "@/lib/db/sequences";
import { z } from "zod";

const createSchema = z.object({
  description: z.string().min(1),
  claimDate: z.string(),
  currency: z.string().default("EUR"),
  totalAmount: z.number().min(0),
  notes: z.string().optional(),
  items: z.array(z.object({
    category: z.string().min(1),
    description: z.string().min(1),
    amount: z.number().min(0),
    date: z.string(),
    notes: z.string().optional(),
  })),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const expenses = await prisma.expenseClaim.findMany({
      where: {
        ...(status ? { status: status as string } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        createdBy: { select: { id: true, name: true } },
        items: true,
      },
    });

    return NextResponse.json({ success: true, data: expenses });
  } catch (error) {
    console.error("GET /api/expenses:", error);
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

    const claimNumber = await getExpenseNumber();

    const expense = await prisma.$transaction(async (tx) => {
      const e = await tx.expenseClaim.create({
        data: {
          claimNumber,
          createdById: session.user.id,
          status: "DRAFT",
          description: parsed.data.description,
          claimDate: new Date(parsed.data.claimDate),
          totalAmount: parsed.data.totalAmount,
          currency: parsed.data.currency,
          notes: parsed.data.notes,
        },
      });

      if (parsed.data.items.length > 0) {
        await tx.expenseItem.createMany({
          data: parsed.data.items.map((item) => ({
            expenseClaimId: e.id,
            category: item.category,
            description: item.description,
            amount: item.amount,
            date: new Date(item.date),
            notes: item.notes,
          })),
        });
      }

      return e;
    });

    return NextResponse.json({ success: true, data: expense }, { status: 201 });
  } catch (error) {
    console.error("POST /api/expenses:", error);
    return NextResponse.json({ success: false, error: "Interne serverfout" }, { status: 500 });
  }
}

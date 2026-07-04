import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";

interface RouteParams { params: Promise<{ id: string }> }

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ success: false, error: "Niet ingelogd" }, { status: 401 });

    const { id } = await params;

    const expense = await prisma.expenseClaim.findUnique({ where: { id }, select: { createdById: true } });
    if (!expense) return NextResponse.json({ success: false, error: "Niet gevonden" }, { status: 404 });

    await prisma.expenseItem.deleteMany({ where: { expenseClaimId: id } });
    await prisma.expenseClaim.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/expenses/[id]:", error);
    return NextResponse.json({ success: false, error: "Serverfout" }, { status: 500 });
  }
}

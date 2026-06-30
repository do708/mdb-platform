import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { NotesClient } from "./NotesClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Interne notities" };

export default async function NotesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const notes = await prisma.internalNote.findMany({
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Interne notities" }]} />
      <div className="page-body">
        <NotesClient initialNotes={notes} currentUserId={session.user.id} />
      </div>
    </div>
  );
}

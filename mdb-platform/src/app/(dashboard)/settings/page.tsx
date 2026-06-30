import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { TopBar } from "@/components/layout/TopBar";
import { SettingsClient } from "./SettingsClient";
import { isAdmin } from "@/lib/auth/permissions";
import type { UserRole } from "@/types/auth";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Instellingen" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isAdmin(session.user.roles as UserRole[])) redirect("/dashboard");

  const settings = await prisma.setting.findMany({ orderBy: [{ group: "asc" }, { key: "asc" }] });

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Instellingen" }]} />
      <div className="page-body">
        <SettingsClient initialSettings={settings} />
      </div>
    </div>
  );
}

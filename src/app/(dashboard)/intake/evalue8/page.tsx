import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { EValue8Form } from "./EValue8Form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "eValue8 Opleverdocument" };

export default async function EValue8Page() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "Werkbonnen", href: "/workorders" }, { label: "eValue8 Opleverdocument" }]} />
      <div className="page-body">
        <EValue8Form currentUserName={session.user.name ?? ""} />
      </div>
    </div>
  );
}

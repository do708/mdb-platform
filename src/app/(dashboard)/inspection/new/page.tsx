import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { WerkplekInspectieForm } from "./WerkplekInspectieForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Werkplekinspectie" };

export default async function WerkplekInspectiePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "Werkplekinspectie", href: "/inspection" },
          { label: "Nieuwe inspectie" },
        ]}
      />
      <div className="page-body">
        <WerkplekInspectieForm currentUserName={session.user.name ?? ""} />
      </div>
    </div>
  );
}

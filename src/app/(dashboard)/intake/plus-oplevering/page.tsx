import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { PLUSOpLeveringForm } from "./PLUSOpLeveringForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "PLUS Oplevering" };

export default async function PLUSOpLeveringPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "PLUS Intake", href: "/intake" },
          { label: "Nieuwe oplevering" },
        ]}
      />
      <div className="page-body">
        <PLUSOpLeveringForm currentUserName={session.user.name ?? ""} />
      </div>
    </div>
  );
}

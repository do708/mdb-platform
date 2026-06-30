import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { PLUSIntakeForm } from "./PLUSIntakeForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "PLUS Intake — Plaatsbepalingen" };

export default async function PLUSIntakePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div>
      <TopBar
        breadcrumbs={[
          { label: "PLUS Intake", href: "/intake" },
          { label: "Nieuwe plaatsbepaling" },
        ]}
      />
      <div className="page-body">
        <PLUSIntakeForm currentUserName={session.user.name ?? ""} />
      </div>
    </div>
  );
}

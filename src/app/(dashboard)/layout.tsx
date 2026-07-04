import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { MobileDashboardLayout } from "@/components/layout/MobileDashboardLayout";
import type { UserRole } from "@/types/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <MobileDashboardLayout
      userRoles={session.user.roles as UserRole[]}
      userName={session.user.name}
      userEmail={session.user.email}
    >
      {children}
    </MobileDashboardLayout>
  );
}

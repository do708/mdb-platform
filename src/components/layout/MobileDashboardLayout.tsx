"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import type { UserRole } from "@/types/auth";

interface MobileDashboardLayoutProps {
  userRoles: UserRole[];
  userName?: string | null;
  userEmail?: string | null;
  children: React.ReactNode;
}

export function MobileDashboardLayout({
  userRoles,
  userName,
  userEmail,
  children,
}: MobileDashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar userRoles={userRoles} userName={userName} userEmail={userEmail} />
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 md:hidden transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar userRoles={userRoles} userName={userName} userEmail={userEmail} />
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto focus:outline-none">
        {/* Mobile topbar met hamburger */}
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="bg-white rounded-lg px-2 py-1">
            <img src="/mdb-logo.png" alt="MDB Networks" className="h-7 w-auto object-contain" />
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}

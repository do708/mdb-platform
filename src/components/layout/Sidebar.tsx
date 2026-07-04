"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  FileInput,
  Shield,
  Receipt,
  CalendarDays,
  StickyNote,
  CheckSquare,
  Users,
  Building2,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import type { UserRole } from "@/types/auth";
import { hasRole } from "@/lib/auth/permissions";

interface NavSubItem {
  href: string;
  label: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles?: UserRole[];
  hideForRoles?: UserRole[];
  badge?: number;
  children?: NavSubItem[];
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard />,
  },
  {
    href: "/workorders",
    label: "Werkbonnen",
    icon: <ClipboardList />,
    children: [
      { href: "/workorders", label: "Werkbon algemeen" },
      { href: "/intake/plus", label: "PLUS Intake" },
      { href: "/intake/plus-oplevering", label: "PLUS Oplevering" },
      { href: "/intake/evalue8", label: "eValue8 Oplevering" },
      { href: "/inspection/new", label: "Werkplek inspectie" },
    ],
  },
  {
    href: "/packing-slips",
    label: "Pakbonnen",
    icon: <Package />,
    hideForRoles: ["ROLE_ENGINEER"],
  },
  {
    href: "/intake",
    label: "Alle intakeformulieren",
    icon: <FileInput />,
    hideForRoles: ["ROLE_ENGINEER"],
  },
  {
    href: "/inspection",
    label: "Werkplekinspectie",
    icon: <Shield />,
    hideForRoles: ["ROLE_ENGINEER"],
  },
  {
    href: "/expenses",
    label: "Declaraties",
    icon: <Receipt />,
  },
  {
    href: "/leave",
    label: "Verlofaanvragen",
    icon: <CalendarDays />,
  },
  {
    href: "/notes",
    label: "Interne notities",
    icon: <StickyNote />,
    hideForRoles: ["ROLE_ENGINEER"],
  },
  {
    href: "/tasks",
    label: "Taken",
    icon: <CheckSquare />,
    hideForRoles: ["ROLE_ENGINEER"],
  },
  {
    href: "/users",
    label: "Gebruikers",
    icon: <Users />,
    roles: ["ROLE_ADMIN"],
  },
  {
    href: "/customers",
    label: "Klanten",
    icon: <Building2 />,
    roles: ["ROLE_ADMIN", "ROLE_OFFICE"],
  },
  {
    href: "/settings",
    label: "Instellingen",
    icon: <Settings />,
    roles: ["ROLE_ADMIN"],
  },
];

interface SidebarProps {
  userRoles: UserRole[];
  userName?: string | null;
  userEmail?: string | null;
}

export function Sidebar({ userRoles, userName, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>(["/workorders"]);

  const isEngineer = userRoles.includes("ROLE_ENGINEER") &&
    !userRoles.includes("ROLE_ADMIN") &&
    !userRoles.includes("ROLE_OFFICE");

  const visibleItems = NAV_ITEMS.filter((item) => {
    // Verberg als hideForRoles gezet is en gebruiker die rol heeft
    if (item.hideForRoles && hasRole(userRoles, ...item.hideForRoles)) return false;
    // Verberg als roles gezet is maar gebruiker die rol niet heeft
    if (item.roles && !hasRole(userRoles, ...item.roles)) return false;
    return true;
  });

  const toggleExpand = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    );
  };

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-navy-800 transition-all duration-200 ease-in-out",
        "bg-gradient-to-b from-navy-950 via-navy-950 to-navy-900",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center justify-between border-b border-[#f5e642]/30 bg-white",
        collapsed ? "h-16 px-2 justify-center" : "h-16 px-4"
      )}>
        {!collapsed && (
          <>
            <img
              src="/mdb-logo.png"
              alt="MDB Networks"
              className="h-10 w-auto object-contain"
            />
            <button
              onClick={() => setCollapsed(true)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </>
        )}
        {collapsed && (
          <img src="/mdb-logo.png" alt="MDB" className="h-8 w-auto object-contain" />
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="flex flex-col gap-0.5">
          {visibleItems.map((item) => {
            const hasChildren = isEngineer && item.children && item.children.length > 0;
            const isExpanded = expandedItems.includes(item.href);
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const isChildActive = item.children?.some(
              (c) => pathname === c.href || pathname.startsWith(c.href)
            );

            return (
              <li key={item.href}>
                {hasChildren ? (
                  <>
                    {/* Parent item met expand toggle */}
                    <button
                      onClick={() => toggleExpand(item.href)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                        (isActive || isChildActive)
                          ? "bg-gradient-to-r from-[#e8187a] to-[#b5005e] text-white shadow-sm"
                          : "text-navy-300 hover:bg-navy-800 hover:text-white"
                      )}
                    >
                      <span className={cn(
                        "shrink-0 [&>svg]:h-4 [&>svg]:w-4",
                        (isActive || isChildActive) ? "text-white" : "text-navy-400"
                      )}>
                        {item.icon}
                      </span>
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{item.label}</span>
                          <ChevronDown className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            isExpanded && "rotate-180"
                          )} />
                        </>
                      )}
                    </button>

                    {/* Sub-items */}
                    {!collapsed && isExpanded && (
                      <ul className="mt-0.5 ml-4 pl-3 border-l border-navy-800 space-y-0.5">
                        {item.children!.map((child) => {
                          const childActive = pathname === child.href ||
                            (child.href !== "/workorders" && pathname.startsWith(child.href));
                          return (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                className={cn(
                                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all duration-150",
                                  childActive
                                    ? "bg-navy-800 text-white font-medium border-l-2 border-[#f5e642]"
                                    : "text-navy-400 hover:bg-navy-800 hover:text-white"
                                )}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
                                {child.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 group",
                      isActive
                        ? "bg-gradient-to-r from-[#e8187a] to-[#b5005e] text-white shadow-sm"
                        : "text-navy-300 hover:bg-navy-800 hover:text-white"
                    )}
                  >
                    <span className={cn(
                      "shrink-0 [&>svg]:h-4 [&>svg]:w-4",
                      isActive ? "text-white" : "text-navy-400 group-hover:text-white"
                    )}>
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}
                    {!collapsed && item.badge !== undefined && item.badge > 0 && (
                      <span className="ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-mdb-500 px-1.5 text-xs font-bold text-white">
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    )}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User section */}
      <div className="border-t border-[#f5e642]/20 p-3">
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="flex w-full items-center justify-center rounded-lg p-2 text-navy-400 hover:bg-navy-800 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8187a] text-xs font-bold text-white">
                {userName
                  ?.split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase() ?? "?"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">
                  {userName ?? "Gebruiker"}
                </div>
                <div className="text-xs text-navy-400 truncate">{userEmail}</div>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-navy-400 hover:bg-navy-800 hover:text-white transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Uitloggen
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

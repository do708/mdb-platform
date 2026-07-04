"use client";

import Link from "next/link";
import { AlertTriangle, Clock, CheckCircle2, FileText, Euro, CreditCard, ArrowRight, ClipboardList, Receipt, CalendarDays, Shield } from "lucide-react";
import { STATUS_LABELS, STATUS_COLORS, cn, formatDate } from "@/lib/utils";
import { MDBBadge } from "@/components/ui/MDBComponents";

const WORKFLOW_STATUSSEN = [
  { key: "NEW_REQUEST",         label: "Nieuwe aanvraag",     icon: "📩", color: "bg-blue-50 border-blue-200 text-blue-800",    alert: false },
  { key: "CONTACT_MADE",        label: "Contact opgenomen",   icon: "📞", color: "bg-cyan-50 border-cyan-200 text-cyan-800",     alert: false },
  { key: "APPOINTMENT_PLANNED", label: "Afspraak gepland",    icon: "📅", color: "bg-violet-50 border-violet-200 text-violet-800", alert: false },
  { key: "WAITING_FOR_CLIENT",  label: "Wachten op klant",    icon: "⏳", color: "bg-orange-50 border-orange-200 text-orange-800", alert: false },
  { key: "SCHEDULED",           label: "Gepland",             icon: "🚛", color: "bg-purple-50 border-purple-200 text-purple-800", alert: false },
  { key: "IN_PROGRESS",         label: "In uitvoering",       icon: "🔧", color: "bg-yellow-50 border-yellow-200 text-yellow-800", alert: false },
  { key: "WERKBON_MISSING",     label: "Werkbon ontbreekt",   icon: "📝", color: "bg-red-50 border-red-300 text-red-800",       alert: true },
  { key: "WERKBON_RECEIVED",    label: "Werkbon ontvangen",   icon: "✅", color: "bg-emerald-50 border-emerald-200 text-emerald-800", alert: false },
  { key: "READY_FOR_INVOICE",   label: "Gereed voor factuur", icon: "💰", color: "bg-teal-50 border-teal-200 text-teal-800",    alert: false },
  { key: "INVOICED",            label: "Gefactureerd",        icon: "📤", color: "bg-indigo-50 border-indigo-200 text-indigo-800", alert: false },
  { key: "PAID",                label: "Betaald",             icon: "💳", color: "bg-green-50 border-green-200 text-green-800", alert: false },
];

interface WorkOrder {
  id: string;
  formNumber: string;
  projectName: string;
  status: string;
  scheduledDate: Date | null;
  createdAt: Date;
  customer: { displayName: string };
  engineers: { engineer: { name: string | null } }[];
}

interface TeOud {
  id: string;
  formNumber: string;
  projectName: string;
  projectAddress: string | null;
  scheduledDate: Date | null;
  updatedAt: Date;
  customer: { displayName: string };
  engineers: { engineer: { name: string | null } }[];
}

interface OfficeDashboardProps {
  userName: string;
  countMap: Record<string, number>;
  teOudInProgress: TeOud[];
  recenteWerkbonnen: WorkOrder[];
}

export function OfficeDashboard({ userName, countMap, teOudInProgress, recenteWerkbonnen }: OfficeDashboardProps) {
  const totaalOpen = Object.entries(countMap)
    .filter(([k]) => !["INVOICED", "PAID", "DRAFT"].includes(k))
    .reduce((s, [, v]) => s + v, 0);

  const vandaag = new Date();
  const dagNummer = vandaag.getDay();
  const dagen = ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Goedemorgen{userName ? `, ${userName.split(" ")[0]}` : ""}! 👋
          </h1>
          <p className="text-slate-500 mt-1">
            {dagen[dagNummer]} {vandaag.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/workorders/new" className="flex items-center gap-2 rounded-xl bg-mdb-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-mdb-700 transition-colors">
          + Nieuwe werkbon
        </Link>
      </div>

      {/* Alert: werkbonnen te oud */}
      {teOudInProgress.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2.5 mb-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
            <p className="text-sm font-bold text-red-800">
              {teOudInProgress.length} werkbon{teOudInProgress.length > 1 ? "nen" : ""} al 2+ dagen "In uitvoering" — werkbon ontbreekt?
            </p>
          </div>
          <div className="space-y-2">
            {teOudInProgress.map((wo) => (
              <Link key={wo.id} href={`/workorders/${wo.id}`}
                className="flex items-center justify-between rounded-lg bg-white border border-red-200 px-3 py-2 hover:bg-red-50 transition-colors">
                <div>
                  <span className="text-sm font-semibold text-slate-800">{wo.formNumber}</span>
                  <span className="text-sm text-slate-500 ml-2">{wo.projectName}</span>
                  <span className="text-xs text-slate-400 ml-2">— {wo.customer.displayName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600">{wo.engineers.map(e => e.engineer.name?.split(" ")[0]).join(", ")}</span>
                  <ArrowRight className="h-4 w-4 text-red-400" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Status overzicht grid */}
      <div>
        <h2 className="text-base font-semibold text-slate-700 mb-3">Open opdrachten — in één oogopslag</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {WORKFLOW_STATUSSEN.map((s) => {
            const count = countMap[s.key] ?? 0;
            return (
              <Link key={s.key} href={`/workorders?status=${s.key}`}
                className={cn(
                  "rounded-xl border p-4 transition-all hover:shadow-md",
                  s.color,
                  s.alert && count > 0 ? "ring-2 ring-red-400 ring-offset-1" : ""
                )}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{s.icon}</span>
                  {s.alert && count > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">!</span>
                  )}
                </div>
                <div className="text-3xl font-bold mb-1">{count}</div>
                <div className="text-xs font-medium leading-tight">{s.label}</div>
              </Link>
            );
          })}

          {/* Concept */}
          <Link href="/workorders?status=DRAFT"
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:shadow-md transition-all">
            <div className="text-2xl mb-2">📋</div>
            <div className="text-3xl font-bold text-slate-600 mb-1">{countMap["DRAFT"] ?? 0}</div>
            <div className="text-xs font-medium text-slate-600">Concept</div>
          </Link>
        </div>
      </div>

      {/* Snelle links */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link href="/workorders" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 transition-colors">
          <ClipboardList className="h-5 w-5 text-[#e8187a] shrink-0" />
          <span className="text-sm font-medium text-slate-700">Werkbonnen</span>
        </Link>
        <Link href="/expenses" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 transition-colors">
          <Receipt className="h-5 w-5 text-[#e8187a] shrink-0" />
          <span className="text-sm font-medium text-slate-700">Declaraties</span>
        </Link>
        <Link href="/leave" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 transition-colors">
          <CalendarDays className="h-5 w-5 text-[#e8187a] shrink-0" />
          <span className="text-sm font-medium text-slate-700">Verlofaanvragen</span>
        </Link>
        <Link href="/inspection" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 transition-colors">
          <Shield className="h-5 w-5 text-[#e8187a] shrink-0" />
          <span className="text-sm font-medium text-slate-700">Inspecties</span>
        </Link>
      </div>

      {/* Recente werkbonnen tabel */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-700">Recente werkbonnen</h2>
          <Link href="/workorders" className="text-sm text-mdb-600 hover:underline flex items-center gap-1">
            Alle werkbonnen <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Nummer</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Project</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase hidden sm:table-cell">Klant</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Monteur</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase hidden sm:table-cell">Datum</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recenteWerkbonnen.map((wo) => (
                  <tr key={wo.id} className="hover:bg-slate-50/50">
                    <td className="px-4 py-2.5">
                      <Link href={`/workorders/${wo.id}`} className="font-mono text-sm font-semibold text-mdb-600 hover:underline">
                        {wo.formNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-slate-800 font-medium max-w-[180px] truncate">{wo.projectName}</td>
                    <td className="px-3 py-2.5 text-slate-500 hidden sm:table-cell">{wo.customer.displayName}</td>
                    <td className="px-3 py-2.5 text-slate-500 hidden md:table-cell">
                      {wo.engineers.map(e => e.engineer.name?.split(" ")[0]).join(", ") || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-slate-400 text-xs hidden sm:table-cell">
                      {wo.scheduledDate ? formatDate(wo.scheduledDate) : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_COLORS[wo.status] ?? "bg-slate-100 text-slate-700")}>
                        {STATUS_LABELS[wo.status] ?? wo.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

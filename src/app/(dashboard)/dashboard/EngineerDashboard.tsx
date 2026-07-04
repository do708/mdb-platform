"use client";

import Link from "next/link";
import { ClipboardList, Plus, ArrowRight, Receipt, CalendarDays, FileSearch, ClipboardCheck } from "lucide-react";
import { STATUS_LABELS, STATUS_COLORS, cn, formatDate } from "@/lib/utils";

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

export function EngineerDashboard({ userName, recenteWerkbonnen }: { userName: string; recenteWerkbonnen: WorkOrder[] }) {
  const vandaag = new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Hoi{userName ? ` ${userName.split(" ")[0]}` : ""}! 👋
        </h1>
        <p className="text-slate-500 mt-1">
          {vandaag.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Snelle acties */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/workorders/new"
          className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#e8187a] to-[#b5005e] p-5 text-white hover:opacity-90 transition-opacity">
          <Plus className="h-7 w-7" />
          <span className="text-sm font-semibold">Nieuwe werkbon</span>
        </Link>
        <Link href="/intake/evalue8"
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-slate-700 hover:bg-slate-50 transition-colors">
          <ClipboardCheck className="h-7 w-7 text-[#e8187a]" />
          <span className="text-sm font-semibold text-center leading-tight">eValue8 Oplevering</span>
        </Link>
        <Link href="/intake/plus"
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-slate-700 hover:bg-slate-50 transition-colors">
          <FileSearch className="h-7 w-7 text-navy-600" />
          <span className="text-sm font-semibold">PLUS Intake</span>
        </Link>
        <Link href="/intake/plus-oplevering"
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-slate-700 hover:bg-slate-50 transition-colors">
          <ClipboardList className="h-7 w-7 text-navy-600" />
          <span className="text-sm font-semibold">PLUS Oplevering</span>
        </Link>
      </div>

      {/* Overzicht links */}
      <div className="grid grid-cols-3 gap-2">
        <Link href="/workorders"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-600 hover:bg-slate-50 transition-colors">
          <ClipboardList className="h-5 w-5 text-slate-400" />
          <span className="text-xs font-medium text-center">Mijn werkbonnen</span>
        </Link>
        <Link href="/expenses"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-600 hover:bg-slate-50 transition-colors">
          <Receipt className="h-5 w-5 text-slate-400" />
          <span className="text-xs font-medium text-center">Declaraties</span>
        </Link>
        <Link href="/leave"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-600 hover:bg-slate-50 transition-colors">
          <CalendarDays className="h-5 w-5 text-slate-400" />
          <span className="text-xs font-medium text-center">Verlofaanvragen</span>
        </Link>
      </div>

      {/* Recente werkbonnen */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-700">Recente werkbonnen</h2>
          <Link href="/workorders" className="text-sm text-[#e8187a] flex items-center gap-1">
            Alle <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="space-y-2">
          {recenteWerkbonnen.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Nog geen werkbonnen</p>
          ) : (
            recenteWerkbonnen.slice(0, 6).map((wo) => (
              <Link key={wo.id} href={`/workorders/${wo.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50 transition-colors">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-[#e8187a]">{wo.formNumber}</span>
                    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", STATUS_COLORS[wo.status] ?? "bg-slate-100 text-slate-700")}>
                      {STATUS_LABELS[wo.status] ?? wo.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 mt-0.5 truncate">{wo.projectName}</p>
                  <p className="text-xs text-slate-400">{wo.customer.displayName} {wo.scheduledDate ? `· ${formatDate(wo.scheduledDate)}` : ""}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 shrink-0 ml-2" />
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { formatDateTime } from "@/lib/utils";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { History, User } from "lucide-react";

interface AuditEntry {
  id: string;
  action: string;
  description: string | null;
  createdAt: Date;
  user: { id: string; name: string | null } | null;
}

interface WorkOrderHistoryProps {
  entries: AuditEntry[];
}

const ACTION_ICONS: Record<string, string> = {
  CREATE: "🟢",
  UPDATE: "🔵",
  DELETE: "🔴",
  STATUS_CHANGE: "🟡",
  LOGIN: "👤",
  EXPORT: "📄",
};

export function WorkOrderHistory({ entries }: WorkOrderHistoryProps) {
  return (
    <MDBCard padding="none">
      <div className="border-b border-slate-200 px-5 py-4">
        <MDBCardHeader
          title="Geschiedenis"
          description="Alle wijzigingen en activiteiten"
        />
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <History className="h-8 w-8 text-slate-200" />
          <p className="text-sm text-slate-400">Geen geschiedenis beschikbaar</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-start gap-3 px-5 py-3.5">
              <div className="mt-0.5 text-base leading-none">
                {ACTION_ICONS[entry.action] ?? "⚪"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <MDBBadge variant="default" className="text-xs">
                    {entry.action}
                  </MDBBadge>
                  {entry.user?.name && (
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <User className="h-3 w-3" />
                      {entry.user.name}
                    </span>
                  )}
                </div>
                {entry.description && (
                  <p className="mt-0.5 text-sm text-slate-700">{entry.description}</p>
                )}
                <p className="mt-0.5 text-xs text-slate-400">
                  {formatDateTime(entry.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </MDBCard>
  );
}

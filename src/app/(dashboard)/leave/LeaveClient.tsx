"use client";

import { useState, useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search, Check, X, Calendar, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { MDBTable } from "@/components/ui/MDBTable";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect, MDBBadge } from "@/components/ui/MDBComponents";
import { MDBModal } from "@/components/ui/MDBModal";
import { MDBTextarea } from "@/components/ui/MDBComponents";
import { PageHeader } from "@/components/layout/TopBar";
import { formatDate, cn } from "@/lib/utils";
import type { LeaveStatus } from "@/types";
import { useRouter } from "next/navigation";

const LEAVE_TYPES = ["Vakantie", "Ziekte", "Persoonlijk verlof", "Training", "Overig"] as const;

const createSchema = z.object({
  leaveType: z.string().min(1, "Type is verplicht"),
  startDate: z.string().min(1, "Startdatum is verplicht"),
  endDate: z.string().min(1, "Einddatum is verplicht"),
  reason: z.string().optional(),
});

type CreateLeaveData = z.infer<typeof createSchema>;

interface LeaveRow {
  id: string;
  requestNumber: string;
  leaveType: string;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  status: LeaveStatus;
  reason: string | null;
  createdAt: Date;
  createdBy: { id: string; name: string | null };
  approvedBy: { id: string; name: string | null } | null;
}

const STATUS_LEAVE_COLORS: Record<LeaveStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-slate-100 text-slate-700",
};

const STATUS_LEAVE_LABELS: Record<LeaveStatus, string> = {
  PENDING: "In behandeling", APPROVED: "Goedgekeurd", REJECTED: "Afgewezen", CANCELLED: "Geannuleerd",
};

interface LeaveClientProps {
  initialRequests: LeaveRow[];
  engineers: { id: string; name: string | null }[];
  canSeeAll: boolean;
  currentUserId: string;
}

export function LeaveClient({ initialRequests, canSeeAll }: LeaveClientProps) {
  const router = useRouter();
  const [requests, setRequests] = useState(initialRequests);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | "">("");
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deleteRequest = async (id: string) => {
    if (!confirm("Verlofaanvraag verwijderen?")) return;
    try {
      const res = await fetch(`/api/leave/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRequests(prev => prev.filter(r => r.id !== id));
        toast.success("Verlofaanvraag verwijderd");
      } else {
        toast.error("Verwijderen mislukt");
      }
    } catch { toast.error("Verbindingsfout"); }
  };

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<CreateLeaveData>({
    resolver: zodResolver(createSchema),
  });

  const startDate = watch("startDate");
  const endDate = watch("endDate");
  const totalDays = startDate && endDate
    ? Math.max(0, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1)
    : 0;

  const filtered = useMemo(() => requests.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!r.requestNumber.toLowerCase().includes(q) && !(r.createdBy.name ?? "").toLowerCase().includes(q)) return false;
    }
    return true;
  }), [requests, search, statusFilter]);

  const createRequest = async (data: CreateLeaveData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, totalDays }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Verlofaanvraag ingediend");
      setRequests((r) => [result.data, ...r]);
      setShowNew(false);
      reset();
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsSubmitting(false); }
  };

  const updateStatus = async (id: string, status: LeaveStatus) => {
    try {
      const res = await fetch(`/api/leave/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error("Statuswijziging mislukt"); return; }
      setRequests((r) => r.map((x) => x.id === id ? { ...x, status } : x));
      toast.success(status === "APPROVED" ? "Verlof goedgekeurd" : "Verlof afgewezen");
    } catch { toast.error("Verbindingsfout"); }
  };

  const columns: ColumnDef<LeaveRow, unknown>[] = [
    {
      accessorKey: "requestNumber",
      header: "Aanvraagnummer",
      cell: ({ row }) => <span className="font-mono text-sm font-semibold text-navy-800">{row.original.requestNumber}</span>,
    },
    ...(canSeeAll ? [{
      accessorKey: "createdBy" as const,
      header: "Aanvrager",
      cell: ({ row }: { row: { original: LeaveRow } }) => <span className="text-sm font-medium">{row.original.createdBy.name ?? "—"}</span>,
    }] : []),
    {
      accessorKey: "leaveType",
      header: "Type verlof",
      cell: ({ row }) => <MDBBadge variant="navy">{row.original.leaveType}</MDBBadge>,
    },
    {
      id: "period",
      header: "Periode",
      cell: ({ row }) => (
        <div className="text-sm text-slate-700">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formatDate(row.original.startDate)} – {formatDate(row.original.endDate)}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">{Number(row.original.totalDays).toFixed(1)} dag(en)</div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <MDBBadge className={cn(STATUS_LEAVE_COLORS[row.original.status])}>
          {STATUS_LEAVE_LABELS[row.original.status]}
        </MDBBadge>
      ),
    },
    ...(canSeeAll ? [{
      id: "actions" as const,
      header: "",
      cell: ({ row }: { row: { original: LeaveRow } }) => (
        row.original.status === "PENDING" ? (
          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
            <MDBButton variant="success" size="xs" leftIcon={<Check />} onClick={() => updateStatus(row.original.id, "APPROVED")}>
              Goedkeuren
            </MDBButton>
            <MDBButton variant="danger-ghost" size="xs" leftIcon={<X />} onClick={() => updateStatus(row.original.id, "REJECTED")}>
              Afwijzen
            </MDBButton>
          </div>
        ) : null
      ),
    }] : []),
    {
      id: "delete",
      header: "",
      cell: ({ row }: { row: { original: LeaveRow } }) => (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); deleteRequest(row.original.id); }}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Verwijderen"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  const pendingCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Verlofaanvragen"
        description={`${filtered.length} aanvragen${pendingCount > 0 ? ` · ${pendingCount} wachtend op goedkeuring` : ""}`}
        actions={<MDBButton leftIcon={<Plus />} onClick={() => setShowNew(true)}>Verlof aanvragen</MDBButton>}
      />

      <div className="flex flex-wrap gap-3">
        {canSeeAll && (
          <MDBInput placeholder="Zoeken..." leftIcon={<Search />} value={search} onChange={(e) => setSearch(e.target.value)} wrapperClassName="w-64" />
        )}
        <MDBSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as LeaveStatus | "")} wrapperClassName="w-44" placeholder="Alle statussen">
          <option value="PENDING">In behandeling</option>
          <option value="APPROVED">Goedgekeurd</option>
          <option value="REJECTED">Afgewezen</option>
          <option value="CANCELLED">Geannuleerd</option>
        </MDBSelect>
      </div>

      <MDBTable data={filtered} columns={columns} emptyMessage="Geen verlofaanvragen gevonden" />

      <MDBModal
        isOpen={showNew}
        onClose={() => { setShowNew(false); reset(); }}
        title="Verlof aanvragen"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowNew(false)}>Annuleren</MDBButton>
            <MDBButton onClick={handleSubmit(createRequest)} isLoading={isSubmitting}>Indienen</MDBButton>
          </>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <MDBSelect label="Type verlof" isRequired error={errors.leaveType?.message} {...register("leaveType")} placeholder="Selecteer type...">
            {LEAVE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </MDBSelect>
          <div className="grid grid-cols-2 gap-3">
            <MDBInput label="Startdatum" type="date" isRequired error={errors.startDate?.message} {...register("startDate")} />
            <MDBInput label="Einddatum" type="date" isRequired error={errors.endDate?.message} {...register("endDate")} />
          </div>
          {totalDays > 0 && (
            <div className="rounded-lg bg-mdb-50 border border-mdb-100 px-4 py-2.5 text-sm text-mdb-700">
              <strong>{totalDays}</strong> werkdag{totalDays !== 1 ? "en" : ""} verlof aangevraagd
            </div>
          )}
          <MDBTextarea label="Reden (optioneel)" rows={3} placeholder="Toelichting op uw verlofaanvraag..." {...register("reason")} />
        </form>
      </MDBModal>
    </div>
  );
}

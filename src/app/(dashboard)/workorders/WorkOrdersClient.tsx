"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search, Trash2 } from "lucide-react";
import { MDBTable } from "@/components/ui/MDBTable";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect } from "@/components/ui/MDBComponents";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { PageHeader } from "@/components/layout/TopBar";
import {
  formatDate,
  STATUS_LABELS,
  STATUS_COLORS,
  cn,
} from "@/lib/utils";
import toast from "react-hot-toast";
import type { WorkOrderStatus } from "@/types";

interface WorkOrderRow {
  id: string;
  orderNumber: string;
  status: WorkOrderStatus;
  priority: Priority;
  projectName: string;
  scheduledDate: Date | null;
  createdAt: Date;
  customer: { id: string; code: string; displayName: string };
  createdBy: { id: string; name: string | null };
  engineers: { user: { id: string; name: string | null } }[];
}

interface WorkOrdersClientProps {
  initialData: WorkOrderRow[];
  customers: { id: string; code: string; displayName: string }[];
  canSeeAll: boolean;
  currentUserId: string;
}

const STATUS_OPTIONS: WorkOrderStatus[] = [
  "DRAFT", "NEW_REQUEST", "CONTACT_MADE", "APPOINTMENT_PLANNED", "WAITING_FOR_CLIENT",
  "SCHEDULED", "IN_PROGRESS", "WERKBON_MISSING", "WERKBON_RECEIVED",
  "READY_FOR_INVOICE", "INVOICED", "PAID", "CANCELLED",
];

export function WorkOrdersClient({
  initialData,
  customers,
  canSeeAll,
}: WorkOrdersClientProps) {
  const router = useRouter();
  const [workOrders, setWorkOrders] = useState(initialData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<WorkOrderStatus | "">("");
  const [customerFilter, setCustomerFilter] = useState("");

  const deleteWorkOrder = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Werkbon verwijderen?")) return;
    try {
      const res = await fetch(`/api/workorders/${id}`, { method: "DELETE" });
      if (res.ok) {
        setWorkOrders(prev => prev.filter(wo => wo.id !== id));
        toast.success("Werkbon verwijderd");
      } else {
        toast.error("Verwijderen mislukt");
      }
    } catch { toast.error("Verbindingsfout"); }
  };

  const filtered = useMemo(() => {
    return workOrders.filter((wo) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !wo.orderNumber.toLowerCase().includes(q) &&
          !wo.projectName.toLowerCase().includes(q) &&
          !wo.customer.displayName.toLowerCase().includes(q)
        ) return false;
      }
      if (statusFilter && wo.status !== statusFilter) return false;
      if (customerFilter && wo.customer.id !== customerFilter) return false;
      return true;
    });
  }, [workOrders, search, statusFilter, customerFilter]);

  const columns: ColumnDef<WorkOrderRow, unknown>[] = [
    {
      accessorKey: "orderNumber",
      header: "Werkbonnummer",
      size: 160,
      cell: ({ row }) => (
        <span className="font-mono text-sm font-semibold text-navy-800">
          {row.original.orderNumber}
        </span>
      ),
    },
    {
      accessorKey: "customer.displayName",
      header: "Klant",
      size: 160,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-10 items-center justify-center rounded bg-navy-100 text-xs font-bold text-navy-700">
            {row.original.customer.code}
          </span>
          <span className="text-sm text-slate-700">{row.original.customer.displayName}</span>
        </div>
      ),
    },
    {
      accessorKey: "projectName",
      header: "Project",
      cell: ({ row }) => (
        <span className="text-sm text-slate-800 font-medium">{row.original.projectName}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      size: 140,
      cell: ({ row }) => (
        <MDBBadge className={cn(STATUS_COLORS[row.original.status])}>
          {STATUS_LABELS[row.original.status] ?? row.original.status}
        </MDBBadge>
      ),
    },

    {
      accessorKey: "engineers",
      header: "Monteur(s)",
      size: 160,
      cell: ({ row }) => {
        const engineers = row.original.engineers;
        if (engineers.length === 0) return <span className="text-slate-400">—</span>;
        return (
          <div className="flex items-center gap-1">
            {engineers.slice(0, 2).map((e) => (
              <span
                key={e.user.id}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-700"
                title={e.user.name ?? ""}
              >
                {e.user.name?.charAt(0) ?? "?"}
              </span>
            ))}
            {engineers.length > 2 && (
              <span className="text-xs text-slate-500">+{engineers.length - 2}</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "scheduledDate",
      header: "Gepland",
      size: 110,
      cell: ({ row }) => (
        <span className="text-sm text-slate-500">
          {formatDate(row.original.scheduledDate)}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Aangemaakt",
      size: 110,
      cell: ({ row }) => (
        <span className="text-sm text-slate-400">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "delete",
      header: "",
      size: 40,
      cell: ({ row }) => (
        <button
          type="button"
          onClick={(e) => deleteWorkOrder(row.original.id, e)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Verwijderen"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  const activeFilters = [statusFilter, customerFilter].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Werkbonnen"
        description={`${filtered.length} ${filtered.length === 1 ? "werkbon" : "werkbonnen"}`}
        actions={
          <MDBButton
            leftIcon={<Plus />}
            onClick={() => router.push("/workorders/new")}
          >
            Nieuwe werkbon
          </MDBButton>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <MDBInput
          placeholder="Zoeken op nummer, project of klant..."
          leftIcon={<Search />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          wrapperClassName="w-72"
        />

        <MDBSelect
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as WorkOrderStatus | "")}
          wrapperClassName="w-44"
          placeholder="Alle statussen"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </MDBSelect>

        {canSeeAll && (
          <MDBSelect
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            wrapperClassName="w-44"
            placeholder="Alle klanten"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.displayName}</option>
            ))}
          </MDBSelect>
        )}

        {activeFilters > 0 && (
          <MDBButton
            variant="ghost"
            size="sm"
            onClick={() => {
              setStatusFilter("");
              setCustomerFilter("");
              setSearch("");
            }}
          >
            Filters wissen ({activeFilters})
          </MDBButton>
        )}
      </div>

      {/* Table */}
      <MDBTable
        data={filtered}
        columns={columns}
        emptyMessage="Geen werkbonnen gevonden"
        onRowClick={(row) => router.push(`/workorders/${row.id}`)}
      />
    </div>
  );
}

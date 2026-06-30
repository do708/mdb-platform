"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";
import { MDBTable } from "@/components/ui/MDBTable";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect } from "@/components/ui/MDBComponents";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { MDBModal } from "@/components/ui/MDBModal";
import { PageHeader } from "@/components/layout/TopBar";
import { MDBCard } from "@/components/ui/MDBCard";
import { MDBInput as I } from "@/components/ui/MDBInput";
import toast from "react-hot-toast";
import { formatDate, STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";
import type { PackingSlipStatus } from "@/types";

interface PackingSlipRow {
  id: string;
  slipNumber: string;
  status: PackingSlipStatus;
  projectName: string;
  deliveryDate: Date | null;
  createdAt: Date;
  customer: { id: string; code: string; displayName: string };
  createdBy: { id: string; name: string | null };
  items: { id: string }[];
}

interface PackingSlipsClientProps {
  initialData: PackingSlipRow[];
  customers: { id: string; code: string; displayName: string }[];
  canSeeAll: boolean;
}

export function PackingSlipsClient({ initialData, customers, canSeeAll }: PackingSlipsClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PackingSlipStatus | "">("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newData, setNewData] = useState({ customerId: "", projectName: "", projectNumber: "" });
  const [isCreating, setIsCreating] = useState(false);

  const filtered = useMemo(() => initialData.filter((ps) => {
    if (search) {
      const q = search.toLowerCase();
      if (!ps.slipNumber.toLowerCase().includes(q) && !ps.projectName.toLowerCase().includes(q)) return false;
    }
    if (statusFilter && ps.status !== statusFilter) return false;
    if (customerFilter && ps.customer.id !== customerFilter) return false;
    return true;
  }), [initialData, search, statusFilter, customerFilter]);

  const createNew = async () => {
    if (!newData.customerId || !newData.projectName) {
      toast.error("Klant en projectnaam zijn verplicht");
      return;
    }
    setIsCreating(true);
    try {
      const res = await fetch("/api/packing-slips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newData),
      });
      const result = await res.json();
      if (!res.ok || !result.success) { toast.error(result.error ?? "Fout"); return; }
      toast.success("Pakbon aangemaakt");
      setShowNew(false);
      router.push(`/packing-slips/${result.data.id}`);
    } catch { toast.error("Verbindingsfout"); }
    finally { setIsCreating(false); }
  };

  const columns: ColumnDef<PackingSlipRow, unknown>[] = [
    {
      accessorKey: "slipNumber",
      header: "Pakbonnummer",
      cell: ({ row }) => (
        <span className="font-mono text-sm font-semibold text-navy-800">{row.original.slipNumber}</span>
      ),
    },
    {
      accessorKey: "customer.displayName",
      header: "Klant",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-10 items-center justify-center rounded bg-navy-100 text-xs font-bold text-navy-700">{row.original.customer.code}</span>
          <span className="text-sm">{row.original.customer.displayName}</span>
        </div>
      ),
    },
    {
      accessorKey: "projectName",
      header: "Project",
      cell: ({ row }) => <span className="text-sm font-medium">{row.original.projectName}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <MDBBadge className={cn(STATUS_COLORS[row.original.status])}>
          {STATUS_LABELS[row.original.status] ?? row.original.status}
        </MDBBadge>
      ),
    },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => (
        <span className="text-sm text-slate-600">{row.original.items.length}</span>
      ),
    },
    {
      accessorKey: "deliveryDate",
      header: "Leverdatum",
      cell: ({ row }) => <span className="text-sm text-slate-500">{formatDate(row.original.deliveryDate)}</span>,
    },
    {
      accessorKey: "createdAt",
      header: "Aangemaakt",
      cell: ({ row }) => <span className="text-sm text-slate-400">{formatDate(row.original.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Pakbonnen"
        description={`${filtered.length} pakbonnen`}
        actions={
          <MDBButton leftIcon={<Plus />} onClick={() => setShowNew(true)}>
            Nieuwe pakbon
          </MDBButton>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <MDBInput
          placeholder="Zoeken..."
          leftIcon={<Search />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          wrapperClassName="w-64"
        />
        <MDBSelect
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as PackingSlipStatus | "")}
          wrapperClassName="w-44"
          placeholder="Alle statussen"
        >
          <option value="DRAFT">Concept</option>
          <option value="CONFIRMED">Bevestigd</option>
          <option value="SHIPPED">Verzonden</option>
          <option value="DELIVERED">Afgeleverd</option>
          <option value="CANCELLED">Geannuleerd</option>
        </MDBSelect>
        {canSeeAll && (
          <MDBSelect
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            wrapperClassName="w-44"
            placeholder="Alle klanten"
          >
            {customers.map((c) => <option key={c.id} value={c.id}>{c.displayName}</option>)}
          </MDBSelect>
        )}
      </div>

      <MDBTable
        data={filtered}
        columns={columns}
        emptyMessage="Geen pakbonnen gevonden"
        onRowClick={(row) => router.push(`/packing-slips/${row.id}`)}
      />

      <MDBModal
        isOpen={showNew}
        onClose={() => setShowNew(false)}
        title="Nieuwe pakbon"
        footer={
          <>
            <MDBButton variant="secondary" onClick={() => setShowNew(false)}>Annuleren</MDBButton>
            <MDBButton onClick={createNew} isLoading={isCreating}>Aanmaken</MDBButton>
          </>
        }
      >
        <div className="space-y-4">
          <MDBSelect
            label="Klant"
            isRequired
            placeholder="Selecteer klant..."
            value={newData.customerId}
            onChange={(e) => setNewData((d) => ({ ...d, customerId: e.target.value }))}
          >
            {customers.map((c) => <option key={c.id} value={c.id}>{c.displayName}</option>)}
          </MDBSelect>
          <I
            label="Projectnaam"
            isRequired
            placeholder="Naam van het project"
            value={newData.projectName}
            onChange={(e) => setNewData((d) => ({ ...d, projectName: e.target.value }))}
          />
          <I
            label="Projectnummer (optioneel)"
            placeholder="Intern projectnummer"
            value={newData.projectNumber}
            onChange={(e) => setNewData((d) => ({ ...d, projectNumber: e.target.value }))}
          />
        </div>
      </MDBModal>
    </div>
  );
}

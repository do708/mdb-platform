"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Search, Building2 } from "lucide-react";
import { MDBTable } from "@/components/ui/MDBTable";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { PageHeader } from "@/components/layout/TopBar";

interface CustomerRow {
  id: string;
  code: string;
  displayName: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  isActive: boolean;
  profile: { profileType: string } | null;
  _count: { workOrders: number; packingSlips: number };
}

interface CustomersClientProps {
  initialData: CustomerRow[];
}

export function CustomersClient({ initialData }: CustomersClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => initialData.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.displayName.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || (c.city ?? "").toLowerCase().includes(q);
  }), [initialData, search]);

  const columns: ColumnDef<CustomerRow, unknown>[] = [
    {
      id: "customer",
      header: "Klant",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-100">
            <span className="text-xs font-bold text-navy-700">{row.original.code}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{row.original.displayName}</p>
            {row.original.email && <p className="text-xs text-slate-400">{row.original.email}</p>}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "profile.profileType",
      header: "Profieltype",
      cell: ({ row }) => (
        <span className="text-sm text-slate-600">{row.original.profile?.profileType ?? "—"}</span>
      ),
    },
    {
      accessorKey: "city",
      header: "Stad",
      cell: ({ row }) => <span className="text-sm text-slate-600">{row.original.city ?? "—"}</span>,
    },
    {
      accessorKey: "phone",
      header: "Telefoon",
      cell: ({ row }) => <span className="text-sm text-slate-600">{row.original.phone ?? "—"}</span>,
    },
    {
      id: "stats",
      header: "Werkbonnen",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <MDBBadge variant="primary">{row.original._count.workOrders} WB</MDBBadge>
          <MDBBadge variant="default">{row.original._count.packingSlips} PAK</MDBBadge>
        </div>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <MDBBadge variant={row.original.isActive ? "success" : "default"}>
          {row.original.isActive ? "Actief" : "Inactief"}
        </MDBBadge>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Klanten"
        description={`${filtered.length} klantprofielen`}
      />

      <MDBInput
        placeholder="Zoeken op naam, code of stad..."
        leftIcon={<Search />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        wrapperClassName="w-72"
      />

      <MDBTable
        data={filtered}
        columns={columns}
        emptyMessage="Geen klanten gevonden"
        onRowClick={(row) => router.push(`/customers/${row.id}`)}
      />
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";
import { MDBTable } from "@/components/ui/MDBTable";
import { MDBButton } from "@/components/ui/MDBButton";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBBadge } from "@/components/ui/MDBComponents";
import { PageHeader } from "@/components/layout/TopBar";
import { formatDate, STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";
import type { FormStatus, RiskLevel } from "@/types";
import { useRouter } from "next/navigation";

const createSchema = z.object({
  location: z.string().min(1, "Locatie is verplicht"),
  department: z.string().optional(),
  inspectorName: z.string().optional(),
  inspectionDate: z.string().optional(),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("LOW"),
});

type CreateInspectionData = z.infer<typeof createSchema>;

const RISK_COLORS: Record<RiskLevel, string> = {
  LOW: "bg-green-100 text-green-700",
  MEDIUM: "bg-yellow-100 text-yellow-700",
  HIGH: "bg-orange-100 text-orange-700",
  CRITICAL: "bg-red-100 text-red-700",
};

const RISK_LABELS: Record<RiskLevel, string> = {
  LOW: "Laag", MEDIUM: "Gemiddeld", HIGH: "Hoog", CRITICAL: "Kritiek",
};

interface InspectionRow {
  id: string;
  formNumber: string;
  location: string;
  department: string | null;
  status: FormStatus;
  riskLevel: RiskLevel;
  inspectionDate: Date;
  createdAt: Date;
  createdBy: { id: string; name: string | null };
}

interface InspectionClientProps {
  initialInspections: InspectionRow[];
  currentUserId: string;
}

export function InspectionClient({ initialInspections }: InspectionClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => initialInspections.filter((i) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return i.location.toLowerCase().includes(q) || i.formNumber.toLowerCase().includes(q);
  }), [initialInspections, search]);

  const columns: ColumnDef<InspectionRow, unknown>[] = [
    {
      accessorKey: "formNumber",
      header: "Formuliernummer",
      cell: ({ row }) => <span className="font-mono text-sm font-semibold text-navy-800">{row.original.formNumber}</span>,
    },
    {
      accessorKey: "location",
      header: "Locatie",
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-slate-800">{row.original.location}</p>
          {row.original.department && <p className="text-xs text-slate-400">{row.original.department}</p>}
        </div>
      ),
    },
    {
      accessorKey: "riskLevel",
      header: "Risiconiveau",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          {(row.original.riskLevel === "HIGH" || row.original.riskLevel === "CRITICAL") && (
            <AlertTriangle className="h-3.5 w-3.5 text-orange-500" />
          )}
          <MDBBadge className={RISK_COLORS[row.original.riskLevel]}>
            {RISK_LABELS[row.original.riskLevel]}
          </MDBBadge>
        </div>
      ),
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
      accessorKey: "inspectionDate",
      header: "Inspectiedatum",
      cell: ({ row }) => <span className="text-sm text-slate-500">{formatDate(row.original.inspectionDate)}</span>,
    },
    {
      accessorKey: "createdBy",
      header: "Inspecteur",
      cell: ({ row }) => <span className="text-sm text-slate-600">{row.original.createdBy.name ?? "—"}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Werkplekinspectie"
        description={`${filtered.length} inspecties`}
        actions={<MDBButton leftIcon={<Plus />} onClick={() => router.push("/inspection/new")}>Nieuwe inspectie</MDBButton>}
      />

      <MDBInput placeholder="Zoeken op locatie of nummer..." leftIcon={<Search />} value={search} onChange={(e) => setSearch(e.target.value)} wrapperClassName="w-72" />

      <MDBTable data={filtered} columns={columns} emptyMessage="Geen inspecties gevonden" />
    </div>
  );
}
